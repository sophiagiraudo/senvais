// PRISM compare view with an example selection, captured from the live site.
import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [tag, vp, dsf] of [['d', { width: 1440, height: 900 }, 1], ['m', { width: 390, height: 844 }, 2]]) {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: dsf });
  await p.goto('https://sophiagiraudo.github.io/prism-ai-intelligence/#/compare', { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: /mid-priced/i }).first().click();
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: `raw/prism-compare-${tag}.png` });
  console.log(tag, p.url());
  await p.close();
}
await b.close();
