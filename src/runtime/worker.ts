/**
 * Runs one example. Bundled with the published radiocarbon package into a single script, started in a
 * fresh Worker for every run, so nothing (test clocks, locales, macros) leaks between examples.
 */
import * as radiocarbon from 'radiocarbon';
import * as testing from 'radiocarbon/testing';
import { transform } from 'sucrase';
import { toPart } from './inspect';
import type { LogLevel, RunFailure, WorkerEvent, WorkerRequest } from './protocol';

const scope = self as unknown as {
  postMessage(e: WorkerEvent): void;
  addEventListener(type: string, fn: (e: never) => void): void;
};
const MAX_LOGS = 300;
const SOURCE = 'example.ts';
const AsyncFunction = (async () => {}).constructor as new (...args: string[]) => (...args: unknown[]) => Promise<void>;

let logs = 0;
let failure: RunFailure | undefined;

for (const level of ['log', 'info', 'warn', 'error', 'debug', 'table', 'dir'] as const) {
  (console as unknown as Record<string, unknown>)[level] = (...args: unknown[]) => {
    if (logs++ === MAX_LOGS) scope.postMessage({ type: 'truncated' });
    if (logs > MAX_LOGS) return;
    const out: LogLevel = level === 'table' || level === 'dir' ? 'log' : level;
    scope.postMessage({ type: 'log', level: out, parts: args.map(toPart) });
  };
}

// Keep the run open while timers are pending, so callbacks can still print.
const pending = new Set<number>();
let onIdle: (() => void) | null = null;
const settle = (id: number) => {
  pending.delete(id);
  if (!pending.size) onIdle?.();
};
const g = globalThis as unknown as Record<string, (...args: never[]) => unknown>;
const realSetTimeout = setTimeout as unknown as (fn: () => void, ms?: number) => number;
const realClearTimeout = clearTimeout as unknown as (id: number) => void;
const realSetInterval = setInterval as unknown as (fn: () => void, ms?: number) => number;
const realClearInterval = clearInterval as unknown as (id: number) => void;
g.setTimeout = (fn: (...a: unknown[]) => void, ms?: number, ...args: unknown[]) => {
  const id = realSetTimeout(() => {
    try {
      fn(...args);
    } catch (e) {
      failure ??= describe(e);
    }
    realSetTimeout(() => settle(id));
  }, ms);
  pending.add(id);
  return id;
};
g.setInterval = (fn: (...a: unknown[]) => void, ms?: number, ...args: unknown[]) => {
  const id = realSetInterval(() => fn(...args), ms);
  pending.add(id);
  return id;
};
g.clearTimeout = g.clearInterval = (id: number) => {
  realClearTimeout(id);
  realClearInterval(id);
  settle(id);
};

const stackLine = (e: unknown) => {
  const m = String((e as Error)?.stack ?? '').match(/example\.ts:(\d+)/);
  return m ? Number(m[1]) : undefined;
};
// Engines disagree on how many lines the Function constructor adds, so measure it.
let offset: number | undefined;
try {
  new Function(`throw new Error()\n//# sourceURL=${SOURCE}`)();
} catch (e) {
  const line = stackLine(e);
  offset = line === undefined ? undefined : line - 1;
}

function describe(e: unknown): RunFailure {
  if (!(e instanceof Error)) return { name: 'Uncaught', message: toPart(e).text };
  const line = stackLine(e);
  return {
    name: e.name,
    message: e.message,
    code: e instanceof radiocarbon.CarbonError ? e.code : undefined,
    line: line !== undefined && offset !== undefined && line > offset ? line - offset : undefined,
  };
}

scope.addEventListener('unhandledrejection', ((e: PromiseRejectionEvent) => {
  e.preventDefault();
  failure ??= describe(e.reason);
}) as (e: never) => void);

function compile(code: string): string {
  try {
    return transform(code, { transforms: ['typescript', 'imports'], disableESTransforms: true, filePath: SOURCE }).code;
  } catch (e) {
    const raw = (e as Error).message;
    const at = raw.match(/\((\d+):(\d+)\)\s*$/);
    const error: RunFailure = {
      name: 'SyntaxError',
      message: raw.replace(/^Error transforming [^:]+: /, '').replace(/\s*\(\d+:\d+\)\s*$/, ''),
      line: at ? Number(at[1]) : undefined,
    };
    throw error;
  }
}

async function run({ code, modules }: WorkerRequest): Promise<number> {
  const js = compile(code);
  const loaded = new Set<string>();
  const require = (id: string) => {
    if (id === 'radiocarbon') return radiocarbon;
    if (id === 'radiocarbon/testing') return testing;
    const source = modules[id];
    if (typeof source !== 'string') throw new Error(`Cannot find module '${id}'. Examples can import radiocarbon and its sub-paths.`);
    if (!loaded.has(id)) {
      loaded.add(id);
      new Function(source.replace(/^export \{\};?$/m, '').replace(/^\/\/# sourceMappingURL.*$/m, ''))();
    }
    return {};
  };
  const main = new AsyncFunction('require', 'exports', 'module', `${js}\n//# sourceURL=${SOURCE}`);
  const start = performance.now();
  const module = { exports: {} };
  await main(require, module.exports, module);
  const ms = performance.now() - start;
  // Unhandled rejections are reported in a later task than the one that caused them.
  await new Promise<void>((r) => realSetTimeout(r, 10));
  if (pending.size) await new Promise<void>((r) => (onIdle = r));
  return ms;
}

scope.addEventListener('message', (async (event: MessageEvent<WorkerRequest>) => {
  scope.postMessage({ type: 'started' });
  let ms = 0;
  try {
    ms = await run(event.data);
  } catch (e) {
    failure ??= e instanceof Error ? describe(e) : isFailure(e) ? e : describe(e);
  }
  scope.postMessage({ type: 'done', ms, engine: radiocarbon.engineName(), error: failure });
}) as unknown as (e: never) => void);

function isFailure(e: unknown): e is RunFailure {
  return typeof e === 'object' && e !== null && (e as RunFailure).name === 'SyntaxError' && 'message' in e;
}

scope.postMessage({ type: 'ready' });
