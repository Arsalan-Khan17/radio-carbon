import { packageVersion } from 'virtual:runtime';
import type { LogLevel, Part, RunFailure } from '../runtime/protocol';

export interface OutputLine {
  level: LogLevel;
  parts: Part[];
}

export interface RunResult {
  lines: OutputLine[];
  truncated: boolean;
  finished: boolean;
  ms: number;
  engine: string;
  error?: RunFailure;
}

const kindClass: Record<Part['kind'], string> = {
  text: '',
  string: 't-str',
  number: 't-num',
  boolean: 't-key',
  nullish: 'text-fg-3',
  object: '',
};
const levelClass: Partial<Record<LogLevel, string>> = { warn: 'text-warn', error: 'text-danger' };

export function CodeOutput({ result, stale }: { result: RunResult; stale: boolean }) {
  const { lines, error, finished } = result;
  return (
    <div className="output-in border-t" role="group" aria-label="Output">
      <div className={`code max-h-96 overflow-auto px-4.5 py-3.5 ${stale ? 'opacity-60' : ''}`} tabIndex={0} aria-label="Program output">
        {lines.map((line, i) => (
          <div key={i} className={`min-h-[1.7em] whitespace-pre-wrap [overflow-wrap:anywhere] ${levelClass[line.level] ?? 'text-fg'}`}>
            {line.parts.map((p, j) => (
              <span key={j} dir="auto" className={levelClass[line.level] ? '' : kindClass[p.kind]}>{j ? ' ' : ''}{p.text}</span>
            ))}
          </div>
        ))}
        {result.truncated && <div className="text-fg-3">Output stopped after {lines.length} lines.</div>}
        {finished && !lines.length && !error && <div className="text-fg-3">Finished without printing anything.</div>}
        {error && (
          <div className={`${lines.length ? 'mt-3' : ''} rounded-sm bg-danger-wash px-3 py-2 font-mono text-danger`}>
            <span className="font-semibold">{error.name}</span>
            {error.line && <span> on line {error.line}</span>}
            <div className="whitespace-pre-wrap text-fg [overflow-wrap:anywhere]">{error.message}</div>
            {error.code && <div className="text-fg-3">code: {error.code}</div>}
          </div>
        )}
      </div>
      {finished && result.engine && (
        <p className="border-t px-4.5 py-1.5 text-xs text-fg-3">
          {stale
            ? 'Code changed since this run.'
            : `radiocarbon ${packageVersion}, ${result.engine === 'native' ? 'native Temporal' : result.engine}, ${result.ms < 1 ? 'under 1' : Math.round(result.ms)} ms`}
        </p>
      )}
    </div>
  );
}
