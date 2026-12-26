/** A small console-style formatter. Honours Node's inspect hook, which radiocarbon implements. */
import type { Part, ValueKind } from './protocol';

const HOOK = Symbol.for('nodejs.util.inspect.custom');
const WIDTH = 76;
const MAX_ITEMS = 100;

const quote = (s: string) => (s.includes("'") && !s.includes('"') ? JSON.stringify(s) : `'${s.replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n')}'`);

function wrap(open: string, items: string[], close: string, depth: number, spaced: boolean): string {
  if (!items.length) return open + close;
  const pad = spaced ? ' ' : '';
  const line = `${open}${pad}${items.join(', ')}${pad}${close}`;
  if (line.length + depth * 2 <= WIDTH && !line.includes('\n')) return line;
  const indent = '  '.repeat(depth + 1);
  return `${open}\n${indent}${items.join(`,\n${indent}`)}\n${'  '.repeat(depth)}${close}`;
}

export function inspect(value: unknown, depth = 0, seen: object[] = []): string {
  if (typeof value === 'string') return quote(value);
  if (typeof value === 'bigint') return `${value}n`;
  if (Object.is(value, -0)) return '-0';
  if (typeof value === 'function') {
    const isClass = /^class\b/.test(Function.prototype.toString.call(value));
    return `[${isClass ? 'class' : 'Function'} ${value.name || '(anonymous)'}]`;
  }
  if (value === null || typeof value !== 'object') return String(value);
  if (seen.includes(value)) return '[Circular]';

  const hook = (value as Record<symbol, unknown>)[HOOK];
  if (typeof hook === 'function') {
    const out: unknown = hook.call(value, 2 - depth, { depth: 2 - depth }, inspect);
    if (out !== value) return typeof out === 'string' ? out : inspect(out, depth, [...seen, value]);
  }
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
  if (value instanceof RegExp) return String(value);

  const name = (Object.getPrototypeOf(value) as object | null)?.constructor?.name ?? '[Object: null prototype]';
  if (/^Temporal\./.test((value as Record<symbol, string>)[Symbol.toStringTag] ?? '')) {
    return `${(value as Record<symbol, string>)[Symbol.toStringTag]} ${String(value)}`;
  }
  if (depth > 3) return Array.isArray(value) ? '[Array]' : `[${name}]`;

  const inner = [...seen, value];
  const sub = (v: unknown) => inspect(v, depth + 1, inner);
  const cap = (items: string[], total: number) => (total > MAX_ITEMS ? [...items, `… ${total - MAX_ITEMS} more`] : items);

  if (Array.isArray(value)) return wrap('[', cap(value.slice(0, MAX_ITEMS).map(sub), value.length), ']', depth, false);
  if (value instanceof Set) return `Set(${value.size}) ${wrap('{', cap([...value].slice(0, MAX_ITEMS).map(sub), value.size), '}', depth, true)}`;
  if (value instanceof Map) {
    return `Map(${value.size}) ${wrap('{', cap([...value].slice(0, MAX_ITEMS).map(([k, v]) => `${sub(k)} => ${sub(v)}`), value.size), '}', depth, true)}`;
  }
  // Class instances: leave out underscore-prefixed internals, which only add noise in a small panel.
  const keys = Object.keys(value).filter((k) => name === 'Object' || !k.startsWith('_'));
  const items = keys.slice(0, MAX_ITEMS).map((k) => `${/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(k) ? k : quote(k)}: ${sub((value as Record<string, unknown>)[k])}`);
  return (name === 'Object' ? '' : `${name} `) + wrap('{', cap(items, keys.length), '}', depth, true);
}

export function toPart(value: unknown): Part {
  if (typeof value === 'string') return { text: value, kind: 'text' };
  const kind: ValueKind =
    typeof value === 'number' || typeof value === 'bigint' ? 'number' : typeof value === 'boolean' ? 'boolean' : value == null ? 'nullish' : 'object';
  return { text: inspect(value), kind };
}
