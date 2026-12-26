/** Static checks of the prerendered HTML: metadata, headings, ids, internal links and anchors. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const failures = [];
const walk = (dir, prefix = '') => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? (/^(assets|runtime)$/.test(d.name) ? [] : walk(`${dir}/${d.name}`, `${prefix}/${d.name}`)) : d.name.endsWith('.html') ? [`${prefix}/${d.name}`] : []));
const pages = new Map();
for (const file of walk('dist')) {
  const html = readFileSync(`dist${file}`, 'utf8');
  const path = file.replace(/\/index\.html$|\.html$/, '') || '/';
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const count = (re) => (html.match(re) ?? []).length;
  if (count(/<title>/g) !== 1 || count(/<meta name="description"/g) !== 1) failures.push(`${file}: title or description missing or repeated`);
  if (html.indexOf('<title>') > html.indexOf('</head>')) failures.push(`${file}: title is outside <head>`);
  if (count(/<h1/g) !== 1) failures.push(`${file}: ${count(/<h1/g)} h1 elements`);
  if (new Set(ids).size !== ids.length) failures.push(`${file}: duplicate ids ${ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5)}`);
  if (/<!--app-/.test(html)) failures.push(`${file}: unfilled template`);
  pages.set(path, { ids: new Set(ids), links: [...html.matchAll(/<a [^>]*?href="([^"]+)"/g)].map((m) => m[1]) });
}
let links = 0;
const external = new Set();
for (const [from, { links: hrefs }] of pages) {
  for (const href of hrefs) {
    links++;
    if (/^https?:/.test(href)) { external.add(href); continue; }
    const [path, hash] = href.split('#');
    const target = pages.get(path || from);
    if (!target) failures.push(`${from}: broken link ${href}`);
    else if (hash && !target.ids.has(decodeURIComponent(hash))) failures.push(`${from}: broken anchor ${href}`);
  }
}
if (!existsSync('dist/og.png')) failures.push('dist/og.png is missing');
if (process.argv.includes('--external')) {
  await Promise.all([...external].map(async (url) => {
    const r = await fetch(url, { headers: { 'user-agent': 'docs-link-check' } }).catch((e) => ({ status: e.message }));
    // npmjs.com answers automated clients with 403.
    if (r.status !== 200 && !(r.status === 403 && url.includes('npmjs.com'))) failures.push(`external ${url}: ${r.status}`);
  }));
}
if (failures.length) {
  console.error(`HTML: ${failures.length} failures\n${failures.slice(0, 40).join('\n')}`);
  process.exit(1);
}
console.log(`HTML: ${pages.size} files, ${links} links${process.argv.includes('--external') ? `, ${external.size} external URLs` : ''}`);
