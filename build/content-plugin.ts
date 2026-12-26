/**
 * Turns content/*.md into typed data. The UI never sees Markdown, and the content never sees React.
 *
 * Fences: ```ts run [throws] [auto] title="…"   runnable example
 *         ```js alt                               JavaScript version of the example just above it
 *         ```sig                                  method signatures
 *         any other language                      static, highlighted code
 */
import { Marked, type Token, type Tokens } from 'marked';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import type { Block, DocPage, SearchEntry } from '../src/lib/content-types';

const dir = resolve('content');
const slugify = (s: string) =>
  s.toLowerCase().replace(/<[^>]+>|`/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const plain = (html: string) =>
  html.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

let tables = 0;
let base = '/';
const marked = new Marked({
  renderer: {
    table(token) {
      const cell = (c: Tokens.TableCell, tag: string) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`;
      return `<div class="table-wrap" tabindex="0" role="region" aria-label="Table ${++tables}: ${token.header.map((c) => plain(c.text)).join(', ')}"><table><thead><tr>${token.header.map((c) => cell(c, 'th')).join('')}</tr></thead><tbody>${token.rows
        .map((r) => `<tr>${r.map((c) => cell(c, 'td')).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
    },
    link({ href, title, tokens }) {
      const ext = /^https?:/.test(href) ? ' target="_blank" rel="noreferrer"' : '';
      return `<a href="${href.startsWith('/') ? base + href.slice(1) : href}"${title ? ` title="${title}"` : ''}${ext}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
});

function parsePage(file: string): DocPage {
  const raw = readFileSync(resolve(dir, file), 'utf8').replaceAll('\r\n', '\n');
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) throw new Error(`${file}: missing front matter`);
  const meta = Object.fromEntries(fm[1]!.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  const slug = file.replace(/^docs\/\d+-|\.md$/g, '');
  const blocks: Block[] = [];
  const seen = new Set<string>();
  tables = 0;
  let examples = 0;
  let pending: Token[] = [];
  const flush = () => {
    if (pending.length) blocks.push({ type: 'html', html: marked.parser(pending) });
    pending = [];
  };
  for (const token of marked.lexer(raw.slice(fm[0].length))) {
    if (token.type === 'heading') {
      flush();
      const h = token as Tokens.Heading;
      const html = marked.parseInline(h.text) as string;
      const id = slugify(html);
      if (seen.has(id)) throw new Error(`${file}: duplicate heading id "${id}"`);
      seen.add(id);
      blocks.push({ type: 'heading', depth: h.depth, id, html, text: plain(html) });
    } else if (token.type === 'code') {
      flush();
      const c = token as Tokens.Code;
      const [lang = 'text', ...flags] = (c.lang ?? '').match(/(?:[^\s"]|"[^"]*")+/g) ?? [];
      const title = flags.find((f) => f.startsWith('title='))?.slice(7, -1);
      if (flags.includes('alt')) {
        const prev = blocks.at(-1);
        if (prev?.type !== 'example') throw new Error(`${file}: "alt" fence without an example above it`);
        prev.js = c.text;
      } else if (flags.includes('run')) {
        blocks.push({
          type: 'example',
          id: `${slug}-${++examples}`,
          code: c.text,
          title,
          auto: flags.includes('auto') || undefined,
          throws: flags.includes('throws') || undefined,
        });
      } else {
        blocks.push({ type: 'code', lang, code: c.text, title });
      }
    } else if (token.type !== 'space') {
      pending.push(token);
    }
  }
  flush();
  return { slug, title: meta.title!, description: meta.description!, group: meta.group ?? '', blocks };
}

function searchEntries(pages: DocPage[]): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const page of pages) {
    let entry: SearchEntry = { url: `/docs/${page.slug}`, page: page.title, title: page.title, text: `${page.description} ` };
    out.push(entry);
    for (const b of page.blocks) {
      if (b.type === 'heading') {
        entry = { url: `/docs/${page.slug}#${b.id}`, page: page.title, title: b.text, text: '' };
        out.push(entry);
      } else entry.text += `${b.type === 'html' ? plain(b.html) : b.code} `;
    }
  }
  return out;
}

export function contentPlugin(): Plugin {
  const ids = ['virtual:nav', 'virtual:docs', 'virtual:home', 'virtual:search'];
  const docs = () =>
    readdirSync(resolve(dir, 'docs')).filter((f) => f.endsWith('.md')).sort().map((f) => parsePage(`docs/${f}`));
  return {
    name: 'radiocarbon-content',
    configResolved: (config) => void (base = config.base),
    resolveId: (id) => (ids.includes(id) ? `\0${id}` : undefined),
    load(id) {
      // Titles only, so the shell does not pull every guide into the first download.
      if (id === '\0virtual:nav') return `export default ${JSON.stringify(docs().map(({ slug, title, group }) => ({ slug, title, group })))}`;
      if (id === '\0virtual:docs') return `export default ${JSON.stringify(docs())}`;
      if (id === '\0virtual:home') return `export default ${JSON.stringify(parsePage('home.md'))}`;
      if (id === '\0virtual:search') return `export default ${JSON.stringify(searchEntries(docs()))}`;
    },
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('all', (_e, f) => {
        if (!f.endsWith('.md')) return;
        for (const id of ids) {
          const mod = server.moduleGraph.getModuleById(`\0${id}`);
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
