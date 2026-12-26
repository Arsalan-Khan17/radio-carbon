/**
 * Browser tests for the production build (run `npm run build` first).
 *   node scripts/test-site.mjs [chromium|firefox|webkit] [behaviour | pages:1/2 | pages:2/2]
 * Parts are independent, so `npm test` runs them at the same time.
 * Every page and every runnable example is exercised through the real UI. Outputs are written to
 * test-results/outputs-<browser>.txt for review.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import * as playwright from 'playwright';
import { preview } from 'vite';

const browserName = process.argv[2] ?? 'chromium';
const part = process.argv[3] ?? 'all';
const [, shard = 1, shards = 1] = (part.match(/^pages:(\d)\/(\d)$/) ?? []).map(Number);
const label = `${browserName} ${part}`;
// The same problem on many pages is reported once, with the pages it was found on.
const failures = new Map();
const fail = (where, what) => failures.set(what, [...(failures.get(what) ?? []), where]);
const server = await preview({ preview: { port: 4310 + 10 * ['chromium', 'firefox', 'webkit'].indexOf(browserName) + (part === 'behaviour' ? 0 : shard) }, logLevel: 'error' });
const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
const browser = await playwright[browserName].launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
context.setDefaultTimeout(10_000);
context.setDefaultNavigationTimeout(30_000); // the first load includes browser start-up

const walk = (dir, prefix = '') => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? (/^(assets|runtime)$/.test(d.name) ? [] : walk(`${dir}/${d.name}`, `${prefix}/${d.name}`)) : d.name.endsWith('.html') ? [`${prefix}/${d.name}`] : []));
const routes = walk('dist').filter((f) => !/404|\/docs\/index|\/api\/index|^\/docs\.html/.test(f)).map((f) => (f === '/index.html' ? '/' : f.replace(/\.html$/, '')));

const outputs = [];
let examples = 0;

async function open(path, options) {
  const page = options ? await (await browser.newContext(options)).newPage() : await context.newPage();
  page.on('console', (m) => m.type() === 'error' && !/Content.Security.Policy/.test(m.text()) && fail(path, `console: ${m.text().slice(0, 300)}`));
  page.on('pageerror', (e) => fail(path, `page error: ${e.message.slice(0, 300)}`));
  await page.goto(origin + path, { waitUntil: 'load' });
  // Hydrated: React has attached to the page and enabled the examples.
  await page.waitForFunction(() => Object.keys(document.querySelector('main h1') ?? {}).some((k) => k.startsWith('__react')) && !document.querySelector('[data-example] button:disabled'));
  return page;
}
const settled = (box) => box.locator('[role=status]').last().filter({ hasText: /^$/ }).waitFor({ state: 'attached', timeout: 15000 });
async function run(box) {
  await box.getByRole('button', { name: 'Run Code' }).click();
  await box.getByLabel('Program output').waitFor({ timeout: 15000 });
  await settled(box);
}

async function checkPage(path) {
  const page = await open(path);
  // Landing page examples live in tabs.
  const tabs = path === '/' ? await page.getByRole('tab').all() : [];
  const runAll = async (boxes) => {
    for (const box of boxes) {
      const id = await box.getAttribute('data-example');
      const title = await box.getAttribute('aria-label');
      const variants = (await box.getByRole('button', { name: 'JavaScript' }).count()) ? ['TypeScript', 'JavaScript'] : [''];
      let first;
      for (const v of variants) {
        if (v) await box.getByRole('button', { name: v }).click();
        await run(box);
        const text = await box.getByLabel('Program output').innerText();
        const threw = (await box.locator('.bg-danger-wash').count()) > 0;
        const mayThrow = expectedThrows.has(id);
        if (threw !== mayThrow) fail(id, threw ? `unexpected error: ${text}` : 'expected an error');
        first ??= text;
        if (v === 'JavaScript' && text !== first) fail(id, `JavaScript output differs:\n${text}\n--\n${first}`);
        examples++;
        outputs.push(`### ${id} ${title} ${v}\n${text}\n`);
      }
    }
  };
  if (tabs.length) {
    await runAll([page.locator('[data-example]').first()]);
    for (const tab of tabs) {
      await tab.click();
      await runAll([page.locator('[role=tabpanel]:not([hidden]) [data-example]')]);
    }
  } else await runAll(await page.locator('[data-example]').all());

  if (browserName === 'chromium') {
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    for (const theme of ['dark', 'light']) {
      await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
      const found = await page.evaluate(() => axe.run(document, { resultTypes: ['violations'] }).then((r) => r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].html.slice(0, 160)} ${v.nodes[0].any[0]?.message ?? ''}`)));
      for (const v of found) fail(path, `axe ${theme}: ${v}`);
    }
    for (const width of [360, 768, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) fail(path, `scrolls sideways by ${over}px at ${width}px`);
    }
  }
  await page.close();
}

const expectedThrows = new Set();
for (const f of ['home.md', ...readdirSync('content/docs').map((n) => `docs/${n}`)]) {
  let n = 0;
  for (const m of readFileSync(`content/${f}`, 'utf8').matchAll(/^```ts run([^\n]*)$/gm)) {
    n++;
    if (/\bthrows\b/.test(m[1])) expectedThrows.add(`${f.replace(/^docs\/\d+-|\.md$/g, '')}-${n}`);
  }
}

/* ------------------------------------------------------------------ behaviour */
const expect = (ok, what) => ok || fail('behaviour', what);
const editor = (page) => page.locator('[data-example]').first();
const behaviour = {
  async editing() {
    const page = await open('/docs/introduction');
    const box = editor(page);
    const area = box.locator('textarea');
    const original = await area.inputValue();
    expect(!(await box.getByLabel('Program output').count()), 'output is hidden before the first run');
    await area.fill("import { Carbon } from 'radiocarbon';\nconsole.log(Carbon.parse('2030-05-01').addDay().toDateString(), 1, null, { a: [true] });");
    await area.press('Control+Enter');
    await box.getByText('2030-05-02').waitFor();
    expect((await box.getByLabel('Program output').innerText()).trim() === '2030-05-02 1 null { a: [true] }', `formatting: ${await box.getByLabel('Program output').innerText()}`);
    await area.press('End');
    await area.pressSequentially(' ');
    await box.getByText('Code changed since this run.').waitFor();
    await box.getByRole('button', { name: 'Reset' }).click();
    expect((await area.inputValue()) === original, 'reset restores the code');
    expect(!(await box.getByLabel('Program output').count()), 'reset hides the output');
    await area.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.tagName === 'BUTTON'), 'Tab leaves the editor');
    await page.close();
  },
  async errors() {
    const page = await open('/docs/introduction');
    const box = editor(page);
    const area = box.locator('textarea');
    const cases = [
      ['const x = ;', /SyntaxError on line 1/],
      // WebKit stack traces do not carry the line.
      ["console.log('before');\nnull.x;", browserName === 'webkit' ? /before[\s\S]*TypeError/ : /before[\s\S]*TypeError on line 2/],
      ["import x from 'lodash';\nx();", /Cannot find module 'lodash'/],
      ["import 'radiocarbon/locales/nope';", /Cannot find module 'radiocarbon\/locales\/nope'/],
      ["setTimeout(() => console.log('later'), 50);\nconsole.log('now');", /now\s+later/],
      ["Promise.reject(new Error('lost'));", /Error[\s\S]*lost/],
      ["setTimeout(() => { throw new Error('in timer') }, 5);", /in timer/],
      ['for (let i = 0; i < 1000; i++) console.log(i);', /Output stopped after 300 lines/],
      ['const a = 1;', /Finished without printing anything/],
      ["console.log(typeof document, typeof localStorage);\nawait fetch('https://example.com/').then(() => console.log('LEAK'), () => console.log('blocked'));", /undefined undefined\s+blocked/],
      ["await fetch('" + origin + "/').then(() => console.log('LEAK'), () => console.log('blocked'));", /blocked/],
    ];
    for (const [code, want] of cases) {
      await area.fill(code);
      await run(box);
      const text = await box.getByLabel('Program output').innerText();
      expect(want.test(text), `${JSON.stringify(code)} printed ${JSON.stringify(text)}`);
    }
    page.removeAllListeners('console');
    await page.close();
  },
  async infiniteLoop() {
    const page = await open('/docs/introduction');
    const box = editor(page);
    await box.locator('textarea').fill('while (true) {}');
    await box.getByRole('button', { name: 'Run Code' }).click();
    await box.getByText('still running after 5 seconds').waitFor({ timeout: 12000 });
    await box.getByRole('button', { name: 'Reset' }).click();
    await run(box);
    expect((await box.getByLabel('Program output').innerText()).includes('2 weeks after'), 'runs again after a stopped loop');
    await page.close();
  },
  async isolationBetweenRuns() {
    const page = await open('/docs/testing');
    const boxes = page.locator('[data-example]');
    await boxes.nth(0).locator('textarea').fill("import { Carbon } from 'radiocarbon';\nCarbon.setTestNow('2001-01-01');\nCarbon.setLocale('en');\nglobalThis.leak = 1;\nconsole.log(Carbon.now().year());");
    await run(boxes.nth(0));
    await boxes.nth(1).locator('textarea').fill("import { Carbon } from 'radiocarbon';\nconsole.log(Carbon.now().year(), globalThis.leak);");
    await run(boxes.nth(1));
    const text = await boxes.nth(1).getByLabel('Program output').innerText();
    expect(text.trim() === `${new Date().getFullYear()} undefined`, `state leaked: ${text}`);
    // Starting a second run while another is busy stops the first one.
    await boxes.nth(0).locator('textarea').fill('while (true) {}');
    await boxes.nth(0).getByRole('button', { name: 'Run Code' }).click();
    await page.waitForTimeout(300);
    await run(boxes.nth(1));
    await boxes.nth(0).getByText('Another example was started.').waitFor();
    await page.close();
  },
  async search() {
    const page = await open('/');
    await page.keyboard.press('Control+k');
    const input = page.getByRole('combobox');
    await input.waitFor();
    for (const [query, first] of [['addMonthNoOverflow', 'addMonthNoOverflow'], ['timezone', /time ?zone/i], ['month overflow', 'Month overflow'], ['diffForHumans', 'diffForHumans'], ['overflow', /overflow$/]]) {
      await input.fill(query);
      const hit = page.getByRole('option').first();
      await hit.waitFor();
      const title = await hit.locator('span').first().innerText();
      expect(typeof first === 'string' ? title === first : first.test(title), `search "${query}" starts with "${title}"`);
    }
    await input.fill('month overflow');
    await page.keyboard.press('ArrowDown');
    expect((await page.locator('[role=option][aria-selected=true]').getAttribute('id')) === 'search-hit-1', 'arrow keys move the selection');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/docs/arithmetic#month-overflow');
    await page.waitForFunction(() => Math.abs(document.getElementById('month-overflow')?.getBoundingClientRect().top - 88) < 40, null, { timeout: 5000 }).catch(() => fail('behaviour', 'search scrolls to the section'));
    await page.keyboard.press('Control+k');
    await input.fill('zzzzqq');
    await page.getByText('Nothing matches').waitFor();
    await page.keyboard.press('Escape');
    expect(!(await input.isVisible()), 'Escape closes search');
    await page.close();
  },
  async themeAndCopy() {
    const page = browserName === 'chromium' ? await open('/docs/installation', { permissions: ['clipboard-read', 'clipboard-write'] }) : await open('/docs/installation');
    await page.getByRole('button', { name: /theme/ }).click();
    expect(await page.evaluate(() => document.documentElement.dataset.theme === 'light'), 'theme toggles');
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.dataset.theme === 'light'), 'theme is remembered');
    if (browserName === 'chromium') {
      await page.getByRole('button', { name: 'Copy code' }).first().click();
      expect((await page.evaluate(() => navigator.clipboard.readText())) === 'npm install radiocarbon', 'copy button');
    }
    await page.close();
  },
  async mobileNavigation() {
    const page = await open('/docs/introduction', { viewport: { width: 375, height: 760 } });
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('dialog', { name: 'Navigation' }).getByRole('link', { name: 'Periods', exact: true }).click();
    await page.waitForURL('**/docs/periods');
    await page.getByRole('heading', { level: 1, name: 'Periods' }).waitFor();
    expect(!(await page.getByRole('dialog', { name: 'Navigation' }).isVisible()), 'drawer closes');
    expect((await page.title()).startsWith('Periods'), 'title follows navigation');
    await page.close();
  },
  async apiFilter() {
    const page = await open('/api/carbon');
    await page.getByPlaceholder('Filter by name').fill('diffForHumans');
    await page.waitForFunction(() => document.querySelectorAll('main h2').length < 4);
    await page.locator('#diffForHumans').waitFor();
    await page.goto(`${origin}/api/carbon#addMonthNoOverflow`);
    await page.locator('#addMonthNoOverflow').waitFor();
    await page.close();
  },
  async notFound() {
    const page = await open('/docs/introduction');
    await page.evaluate(() => { history.pushState({}, '', '/docs/nope'); dispatchEvent(new PopStateEvent('popstate')); });
    await page.getByRole('heading', { name: 'This page does not exist' }).waitFor();
    await page.close();
  },
};

// The Carbon reference is by far the largest page, so it starts first.
routes.sort((a, b) => Number(b === '/api/carbon') - Number(a === '/api/carbon'));
const queue = [
  ...(part === 'behaviour' ? [] : routes.filter((_, i) => i % shards === shard - 1).map((r) => [r, () => checkPage(r)])),
  ...(part.startsWith('pages') ? [] : Object.entries(behaviour).map(([n, f]) => [`behaviour/${n}`, f])),
];
// The slow stop-a-loop test goes first so it overlaps with everything else.
queue.sort((a, b) => Number(b[0].includes('infinite')) - Number(a[0].includes('infinite')));
const total = queue.length;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    try {
      await job[1]();
    } catch (e) {
      fail(job[0], e.message.split('\n').slice(0, 3).join(' '));
    }
  }
}));

mkdirSync('test-results', { recursive: true });
if (outputs.length) writeFileSync(`test-results/outputs-${label.replace(/\W+/g, '-')}.txt`, outputs.sort().join('\n'));
await browser.close();
await server.close();
if (failures.size) {
  console.error(`${label}: ${failures.size} distinct failures`);
  for (const [what, where] of failures) console.error(`- ${what}\n    ${[...new Set(where)].slice(0, 3).join(', ')}${where.length > 3 ? ` and ${where.length - 3} more` : ''}`);
  process.exit(1);
}
console.log(`${label}: ${total} jobs passed, ${examples} example runs, ${Math.round(performance.now() / 1000)} s`);
process.exit(0);
