// QA: screenshots at several widths, horizontal-overflow check, console errors, broken internal links.
// Usage: node scripts/qa.mjs [baseUrl] [outDir] [pages,comma] [widths,comma] [theme]
import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.argv[2] || 'http://localhost:4321/senvais/';
const out = process.argv[3] || 'qa';
const pages = (process.argv[4] || ',work/,work/prism/,studio/,lab/,about/,es/,es/work/isotherm/').split(',');
const widths = (process.argv[5] || '1440,768,390').split(',').map(Number);
const theme = process.argv[6] || 'light';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
let problems = 0;
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, colorScheme: theme });
  for (const p of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const res = await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1600);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const name = `${(p || 'home').replace(/\//g, '_')}-${w}${theme === 'dark' ? '-dark' : ''}`;
    // scroll through to trigger reveals, then full-page shot
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: 'instant' }); });
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    if (res.status() !== 200 || over > 0 || errors.length) { problems++; console.log('PROBLEM', name, res.status(), 'overflow', over, errors.slice(0, 3)); }
    await page.close();
  }
  await ctx.close();
}
// internal links
const ctx = await b.newContext();
const page = await ctx.newPage();
const seen = new Set(), queue = [base, base + 'es/'];
while (queue.length) {
  const u = queue.shift(); if (seen.has(u)) continue; seen.add(u);
  const r = await page.goto(u); if (!r || r.status() !== 200) { problems++; console.log('BROKEN', u, r?.status()); continue; }
  const links = await page.$$eval('a[href]', (as) => as.map((a) => a.href));
  for (const l of links) { const clean = l.split('#')[0].split('?')[0]; if (clean.startsWith(base) && !seen.has(clean)) queue.push(clean); }
}
console.log('internal pages crawled:', seen.size, 'problems:', problems);
await b.close();
