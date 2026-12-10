// Screenshots of dark mode and blueprint view.
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://localhost:4321/senvais/';
const b = await chromium.launch();
for (const [name, w, path, init] of [
  ['dark-home', 1440, '', { 'senvais-theme': 'dark' }],
  ['bp-home', 1440, '', { 'senvais-blueprint': '1' }],
  ['bp-dark-case', 1440, 'work/isotherm/', { 'senvais-blueprint': '1', 'senvais-theme': 'dark' }],
  ['bp-mobile', 390, 'es/', { 'senvais-blueprint': '1' }],
  ['dark-mobile-case', 390, 'es/work/congenia/', { 'senvais-theme': 'dark' }],
]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 } });
  await ctx.addInitScript((kv) => { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); }, init);
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(2200);
  await p.mouse.move(w * 0.6, 420);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `qa/${name}.png` });
  if (name === 'bp-home') { await p.mouse.wheel(0, 2200); await p.waitForTimeout(1500); await p.mouse.move(700, 500); await p.screenshot({ path: 'qa/bp-home-2.png' }); }
  await ctx.close();
}
await b.close();
