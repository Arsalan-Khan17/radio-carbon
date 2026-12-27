/**
 * Page side of example execution.
 *
 *   page ── MessagePort ── sandboxed iframe (opaque origin, no network) ── fresh Worker per run
 *
 * The iframe has no access to the site's DOM, storage or cookies, and its CSP blocks all requests.
 * The page fetches the runtime script and hands it over as text, so the frame never needs to load it.
 */
import { modulesUrl, runnerUrl } from 'virtual:runtime';
import type { HostRequest, WorkerEvent } from './protocol';

export const TIME_LIMIT_MS = 5000;

const FRAME = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:"><script>
addEventListener('message', function init(e) {
  removeEventListener('message', init);
  const port = e.ports[0], url = URL.createObjectURL(new Blob([e.data], { type: 'text/javascript' }));
  let spare = null, active = null;
  const spawn = () => { const w = new Worker(url); w.onerror = (x) => { x.preventDefault(); if (w === active) port.postMessage({ type: 'done', ms: 0, engine: '', error: { name: 'Error', message: x.message || 'The example runtime failed to start.' } }); }; return w; };
  port.onmessage = ({ data }) => {
    if (active) { active.terminate(); active = null; }
    if (data.type === 'kill') return;
    const w = active = spare || spawn();
    spare = null;
    w.onmessage = (m) => {
      if (w !== active) return;
      port.postMessage(m.data);
      if (m.data.type === 'done') { w.terminate(); active = null; spare = spare || spawn(); }
    };
    w.postMessage(data.request);
  };
  spare = spawn();
  port.postMessage({ type: 'ready' });
});
</script>`;

let host: Promise<MessagePort> | null = null;

async function start(): Promise<MessagePort> {
  const response = await fetch(runnerUrl);
  if (!response.ok) throw new Error(`Could not load the example runtime (HTTP ${response.status}).`);
  const source = await response.text();
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.title = 'Example runtime';
  frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
  frame.srcdoc = FRAME;
  await new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    document.body.append(frame);
  });
  const { port1, port2 } = new MessageChannel();
  await new Promise<void>((resolve) => {
    port1.onmessage = () => resolve();
    frame.contentWindow!.postMessage(source, '*', [port2]);
  });
  return port1;
}

/** Loads the runtime ahead of the first run. A failure is reported by the run itself. */
export function warmUp(): Promise<MessagePort> {
  host ??= start().catch((e: unknown) => {
    host = null;
    throw e;
  });
  return host;
}

const moduleCache = new Map<string, Promise<string | null>>();

function loadModule(specifier: string): Promise<string | null> {
  let source = moduleCache.get(specifier);
  if (!source) {
    source = fetch(`${modulesUrl}${specifier.slice('radiocarbon/'.length)}.js`).then(async (r) => {
      const text = r.ok ? await r.text() : '';
      // Static hosts may answer unknown paths with an HTML page.
      return text && !text.trimStart().startsWith('<') ? text : null;
    });
    source.catch(() => moduleCache.delete(specifier));
    moduleCache.set(specifier, source);
  }
  return source;
}

async function collectModules(code: string): Promise<Record<string, string | null>> {
  const ids = new Set([...code.matchAll(/['"](radiocarbon\/(?:locales\/[\w@-]+|data\/tz))['"]/g)].map((m) => m[1]!));
  return Object.fromEntries(await Promise.all([...ids].map(async (id) => [id, await loadModule(id)] as const)));
}

let cancelActive: (() => void) | null = null;

/** Runs `code`, streaming events. Starting a run stops the one in progress. */
export async function runExample(code: string, onEvent: (event: WorkerEvent) => void): Promise<void> {
  cancelActive?.();
  let cancelled = false;
  const fail = (message: string, name = 'Error') => onEvent({ type: 'done', ms: 0, engine: '', error: { name, message } });
  cancelActive = () => {
    cancelled = true;
    fail('Another example was started.', 'Stopped');
  };
  let port: MessagePort;
  let modules: Record<string, string | null>;
  try {
    [port, modules] = await Promise.all([warmUp(), collectModules(code)]);
  } catch (e) {
    if (!cancelled) {
      cancelActive = null;
      fail(e instanceof Error ? e.message : String(e), 'Could not run');
    }
    return;
  }
  if (cancelled) return;
  await new Promise<void>((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      clearTimeout(timer);
      port.onmessage = null;
      cancelActive = null;
      resolve();
    };
    cancelActive = () => {
      finish();
      fail('Another example was started.', 'Stopped');
    };
    port.onmessage = ({ data }: MessageEvent<WorkerEvent>) => {
      if (data.type === 'started') {
        timer = setTimeout(() => {
          port.postMessage({ type: 'kill' } satisfies HostRequest);
          finish();
          fail(`The example was still running after ${TIME_LIMIT_MS / 1000} seconds.`, 'Stopped');
        }, TIME_LIMIT_MS);
      }
      if (data.type === 'done') finish();
      onEvent(data);
    };
    port.postMessage({ type: 'run', request: { type: 'run', code, modules } } satisfies HostRequest);
  });
}
