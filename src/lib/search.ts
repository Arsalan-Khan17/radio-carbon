import type { SearchEntry } from './content-types';

export interface SearchHit {
  url: string;
  title: string;
  context: string;
  kind: 'guide' | 'api';
  snippet?: string;
}

interface Indexed extends SearchHit {
  key: string;
  body: string;
  text: string;
}

let index: Promise<Indexed[]> | null = null;

/** The index is a separate chunk, fetched the first time search opens. */
export function loadIndex(): Promise<Indexed[]> {
  index ??= Promise.all([import('virtual:search'), import('../generated/api-search')]).then(([docs, api]) => [
    ...docs.default.map((e: SearchEntry): Indexed => ({
      url: e.url,
      title: e.title,
      context: e.title === e.page ? 'Guide' : e.page,
      kind: 'guide',
      key: e.title.toLowerCase(),
      body: `${e.page} ${e.text}`.toLowerCase(),
      text: e.text,
    })),
    ...api.default.map(([name, slug, id, context]): Indexed => ({
      url: `/api/${slug}#${id}`,
      title: name,
      context,
      kind: 'api',
      key: name.toLowerCase(),
      body: context.toLowerCase(),
      text: '',
    })),
  ]);
  index.catch(() => (index = null));
  return index;
}

function score(e: Indexed, terms: string[]): number {
  let total = 0;
  for (const t of terms) {
    const at = e.key.indexOf(t);
    if (e.key === t) total += 100;
    else if (at === 0) total += 60 - Math.min(20, e.key.length - t.length);
    else if (at > 0) total += /[a-z0-9]/.test(e.key[at - 1]!) ? 22 : 38;
    else if (e.body.includes(t)) total += e.kind === 'guide' ? 12 : 4;
    else return 0;
  }
  return total + (e.kind === 'guide' ? 30 : 0);
}

export function search(entries: Indexed[], query: string, limit = 24): SearchHit[] {
  const terms = query.toLowerCase().replace(/[().]/g, ' ').split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return entries
    .map((e) => ({ e, s: score(e, terms) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.e.title.length - b.e.title.length)
    .slice(0, limit)
    .map(({ e }) => {
      const at = Math.min(...terms.map((t) => e.text.toLowerCase().indexOf(t)).filter((i) => i >= 0));
      const from = Number.isFinite(at) ? Math.max(0, at - 36) : 0;
      return { url: e.url, title: e.title, context: e.context, kind: e.kind, snippet: e.text ? `${from ? '…' : ''}${e.text.slice(from, from + 110)}` : undefined };
    });
}
