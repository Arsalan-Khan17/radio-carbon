/** Renders public/og.png. Run it again after changing the logo or the headline. */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const font = (p) => `url(data:font/woff2;base64,${readFileSync(`node_modules/${p}`).toString('base64')})`;
const W = 1200, H = 190, SPAN = 9;
const points = Array.from({ length: 241 }, (_, i) => `${(i / 240) * W},${(1 - 2 ** (-(i / 240) * SPAN)) * H}`).join(' ');
const lines = Array.from({ length: SPAN - 1 }, (_, i) => `<line x1="${((i + 1) / SPAN) * W}" x2="${((i + 1) / SPAN) * W}" y1="${(1 - 2 ** -(i + 1)) * H}" y2="${H}" stroke="#474a42"/>`).join('');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
@font-face{font-family:H;src:${font('@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2')};font-weight:100 900}
@font-face{font-family:M;src:${font('@fontsource/commit-mono/files/commit-mono-latin-600-normal.woff2')}}
*{margin:0;box-sizing:border-box}body{background:#161715;color:#eeebe3;font-family:H;height:630px;position:relative;overflow:hidden}
main{padding:72px 80px}.logo{display:flex;align-items:center;gap:20px;font-size:36px;font-weight:600}.mark{display:flex;align-items:center;gap:5px;font-size:50px}
.n{font:600 21px/1 M;display:flex;flex-direction:column;gap:10px;text-align:right}.n b{color:#c2dc55}.n i{font-style:normal;color:#8f8e84}
h1{font-size:88px;line-height:1.02;letter-spacing:-.035em;font-weight:600;margin-top:52px}p{font-size:29px;color:#b3b1a7;margin-top:24px}
svg{position:absolute;bottom:0;left:0}</style>
<main><div class="logo"><span class="mark"><span class="n"><b>14</b><i>6</i></span>C</span>Radiocarbon</div><h1>The Carbon date API,<br>in JavaScript</h1><p>Documentation with examples you can run</p></main>
<svg width="${W}" height="${H}">${lines}<polyline points="${points}" fill="none" stroke="#c2dc55" stroke-width="3"/></svg>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
