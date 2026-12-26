/** Writes one HTML file per route, so pages have content and metadata before any script runs. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { render, routes } from '../dist-ssr/entry-server.js';

const template = readFileSync('dist/index.html', 'utf8');
const HEAD_TAG = /<title>.*?<\/title>|<meta (?:name="(?:description|twitter:[^"]*)"|property="og:[^"]*")[^>]*>|<link rel="canonical"[^>]*>/gs;

async function page(path) {
  let html = await render(path);
  // React hoists metadata only when it renders the whole document; here it stays in place, so move it.
  const head = html.match(HEAD_TAG) ?? [];
  html = html.replace(HEAD_TAG, '');
  if (!head.some((t) => t.startsWith('<title>'))) throw new Error(`No title rendered for ${path}`);
  return template.replace('<!--app-head-->', () => head.join('\n    ')).replace('<!--app-html-->', () => html);
}
function write(file, html) {
  mkdirSync(dirname(`dist/${file}`), { recursive: true });
  writeFileSync(`dist/${file}`, html);
}

for (const path of routes) {
  const html = await page(path);
  if (path === '/') write('index.html', html);
  else write(`${path.slice(1)}.html`, html);
  if (path === '/api') write('api/index.html', html);
}
const first = await page('/docs/introduction');
write('docs.html', first);
write('docs/index.html', first);
write('404.html', await page('/404'));

const site = process.env.VITE_SITE_URL?.replace(/\/$/, '');
write('robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
if (site) {
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${site}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
}
rmSync('dist-ssr', { recursive: true });
console.log(`Prerendered ${routes.length} pages`);
