// Renders the Open Graph card (public/og.png) from original typographic artwork.
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
const f = (p) => 'file:///' + path.resolve(p).split(path.sep).join('/');
const html = `<!doctype html><html><head><style>
@font-face{font-family:G;src:url(${f('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:S;font-style:italic;src:url(${f('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')}) format('woff2')}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#ecebe7;color:#0f0f0e;font-family:G;padding:56px 64px;display:flex;flex-direction:column;position:relative;overflow:hidden}
.top{display:flex;justify-content:space-between;font-size:20px;color:#4f4e49}
h1{font-size:76px;font-weight:560;letter-spacing:-.045em;line-height:.98;margin-top:56px}
h1 em{font-family:S;font-weight:400;color:#b8310d;font-size:1.06em}
.wm{position:absolute;left:52px;bottom:-62px;font-size:330px;font-weight:640;letter-spacing:-.075em;line-height:1}
.wm b{color:#ff4a1c;font-weight:640}
.ghost{position:absolute;right:-40px;top:120px;font-size:300px;font-weight:640;letter-spacing:-.07em;color:#ff4a1c;filter:blur(40px);opacity:.35}
</style></head><body><div class="ghost">ai</div><div class="top"><span>Independent Design Studio &amp; Innovation Lab</span><span>Sofía Giraudo · Córdoba, AR</span></div>
<h1>Where design <em>meets</em><br>engineering.</h1><div class="wm">senvais<b>.</b></div></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
fs.mkdirSync('raw', { recursive: true }); fs.writeFileSync('raw/og.html', html);
await p.goto(f('raw/og.html'), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.screenshot({ path: 'public/og.png' });
await b.close();
console.log('og.png written');
