// Captures the live PRISM and ISOTHERM views (public GitHub Pages deployments).
import { chromium } from 'playwright';
const P = 'https://sophiagiraudo.github.io/prism-ai-intelligence/';
const I = 'https://sophiagiraudo.github.io/isotherm-heat-response/';
const shots = [
  ['prism-explore', P + '#/explore'], ['prism-compare', P + '#/compare'], ['prism-decide', P + '#/decide'],
  ['prism-costs', P + '#/costs'], ['prism-method', P + '#/method'],
  ['isotherm-map', I + 'atlas'], ['isotherm-plan', I + 'planner'], ['isotherm-centres', I + 'sites'],
];
const b = await chromium.launch();
for (const [n, u] of shots) for (const [tag, vp] of [['d', { width: 1440, height: 900 }], ['m', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: tag === 'm' ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto(u, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `raw/${n}-${tag}.png` }); console.log(n, tag, p.url());
  await ctx.close();
}
await b.close();
