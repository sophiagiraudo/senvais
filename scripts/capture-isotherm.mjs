// ISOTHERM plan (with a plan created) and dark map, captured from the live site.
import { chromium } from 'playwright';
const I = 'https://sophiagiraudo.github.io/isotherm-heat-response/';
const b = await chromium.launch();
let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(I + 'planner', { waitUntil: 'networkidle' });
await p.getByRole('button', { name: /create a plan/i }).first().click();
await p.waitForTimeout(2000);
await p.screenshot({ path: 'raw/isotherm-plan-d.png' }); await p.close();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
p = await ctx.newPage();
await p.goto(I + 'atlas', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
console.log('bg', await p.evaluate(() => getComputedStyle(document.body).backgroundColor));
await p.screenshot({ path: 'raw/isotherm-dark-d.png' });
await b.close();
