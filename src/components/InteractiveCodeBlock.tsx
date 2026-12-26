import { LoaderCircle, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ExampleBlock } from '../lib/content-types';
import { runExample, warmUp } from '../runtime/client';
import { Highlighted } from './Code';
import { CodeOutput, type OutputLine, type RunResult } from './CodeOutput';
import { CopyButton } from './CopyButton';

type Lang = 'ts' | 'js';

const noop = () => () => {};
/** False in prerendered HTML until React takes over, so nothing typed or clicked early is lost. */
const useReady = () => useSyncExternalStore(noop, () => true, () => false);

/** An editable example that runs the published package and prints its real output below. */
export function InteractiveCodeBlock({ example }: { example: ExampleBlock }) {
  const [lang, setLang] = useState<Lang>('ts');
  const original = lang === 'js' && example.js ? example.js : example.code;
  const [code, setCode] = useState(original);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'running'>('idle');
  const [result, setResult] = useState<RunResult | null>(null);
  const [ranCode, setRanCode] = useState('');
  const ready = useReady();
  const runId = useRef(0);
  const edited = code !== original;
  const busy = phase !== 'idle';

  const run = useCallback(async (source: string) => {
    const id = ++runId.current;
    const lines: OutputLine[] = [];
    let truncated = false;
    setPhase('loading');
    await runExample(source, (event) => {
      if (id !== runId.current) return;
      if (event.type === 'started') setPhase('running');
      else if (event.type === 'log') lines.push({ level: event.level, parts: event.parts });
      else if (event.type === 'truncated') truncated = true;
      // Results replace the previous ones only when there is something to show, so re-runs do not flicker.
      if (event.type === 'log' || event.type === 'done') {
        const done = event.type === 'done' ? event : null;
        setRanCode(source);
        setResult({ lines: [...lines], truncated, finished: !!done, ms: done?.ms ?? 0, engine: done?.engine ?? '', error: done?.error });
      }
    });
    if (id === runId.current) setPhase('idle');
  }, []);

  useEffect(() => {
    if (example.auto) void run(example.code);
  }, [example, run]);
  useEffect(() => () => void runId.current++, []);

  const reset = (next: Lang = lang) => {
    runId.current++;
    setPhase('idle');
    setLang(next);
    setCode(next === 'js' && example.js ? example.js : example.code);
    setResult(null);
  };
  const warm = () => void warmUp().catch(() => {});
  const name = example.title ?? 'Example';

  return (
    <section
      aria-label={name}
      data-example={example.id}
      className="overflow-hidden rounded-md border bg-surface has-[textarea:focus]:border-accent"
      onPointerEnter={warm}
      onFocus={warm}
    >
      <header className="flex min-h-10 items-center gap-2 border-b pl-4.5 pr-1.5 text-[13px]">
        <span className="min-w-0 flex-1 truncate text-fg-2">{name}</span>
        {example.js ? (
          <div role="group" aria-label="Language" className="flex gap-1">
            {(['ts', 'js'] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => lang !== l && reset(l)}
                className="rounded px-2 py-1 text-fg-3 hover:text-fg aria-pressed:bg-raised aria-pressed:text-fg"
              >
                {l === 'ts' ? 'TypeScript' : 'JavaScript'}
              </button>
            ))}
          </div>
        ) : null}
        <CopyButton text={code} />
      </header>

      <div className="overflow-x-auto">
        <div className="editor code">
          <pre aria-hidden><code><Highlighted code={`${code}\n`} lang={lang} /></code></pre>
          <textarea
            aria-label={`${name}, editable code`}
            value={code}
            readOnly={!ready}
            rows={1}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                if (!busy) void run(code);
              }
            }}
          />
        </div>
      </div>

      <div className="flex min-h-12 flex-wrap items-center gap-3 border-t px-3 py-2">
        <button
          type="button"
          onClick={() => void run(code)}
          disabled={!ready}
          aria-disabled={busy}
          className={`inline-flex h-8 items-center gap-2 rounded bg-accent px-3 text-sm font-semibold text-accent-ink hover:brightness-110 ${busy ? 'pointer-events-none opacity-70' : ''}`}
        >
          {busy ? <LoaderCircle size={14} className="spin" aria-hidden /> : <Play size={13} fill="currentColor" aria-hidden />}
          Run Code
        </button>
        {(edited || result) && (
          <button type="button" onClick={() => reset()} className="inline-flex h-8 items-center gap-1.5 rounded px-2 text-sm text-fg-2 hover:bg-raised hover:text-fg">
            <RotateCcw size={13} aria-hidden /> Reset
          </button>
        )}
        <span role="status" className="ml-auto text-xs text-fg-3">
          {phase === 'loading' ? 'Loading radiocarbon…' : phase === 'running' ? 'Running…' : ''}
        </span>
      </div>

      {result && <CodeOutput result={result} stale={result.finished && ranCode !== code} />}
    </section>
  );
}
