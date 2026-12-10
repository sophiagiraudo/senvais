// Captures public screenshots of live project sites in a logged-out browser.
// Usage: node scripts/capture.mjs [outDir]. Overlays (cookie banners, chat bubbles,
// review widgets) are hidden so the interface itself is visible.
import { chromium } from 'playwright';
import fs from 'node:fs';
const out = process.argv[2] || 'raw';
fs.mkdirSync(out, { recursive: true });
const only = process.argv[3]?.split(',');
const sites = [
  ['congenia', 'https://congeniaingenieria.com.ar/'],
  ['sahade', 'https://sahade-hotel.eon.ar/'],
  ['creacion-urbana', 'https://sophiagiraudo.github.io/creacion-urbana/'],
  ['kairos', 'https://kairos.instawp.xyz/'],
  ['searchmas', 'https://searchmas.ai/'],
  ['prism', 'https://sophiagiraudo.github.io/prism-ai-intelligence/'],
  ['isotherm', 'https://sophiagiraudo.github.io/isotherm-heat-response/'],
].filter(([n]) => !only || only.includes(n));
const hideOverlays = () => {
  for (const el of document.querySelectorAll('body *')) if (el.shadowRoot || (el.tagName === 'IFRAME' && getComputedStyle(el).position === 'fixed')) el.style.setProperty('display', 'none', 'important');
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect(); const z = parseInt(getComputedStyle(el).zIndex) || 0;
    if (z > 50 && r.width < 460 && r.height < 360 && r.right > innerWidth - 40 && r.bottom > innerHeight - 140) el.style.setProperty('display', 'none', 'important');
  }
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    const r = el.getBoundingClientRect();
    if (r.top > 120 || /cookie|chat|whats|consent|feedback|comment/i.test(el.className + el.id)) el.style.setProperty('display', 'none', 'important');
  }
};
const browser = await chromium.launch();
for (const [name, url] of sites) {
  for (const [tag, vp] of [['d', { width: 1440, height: 900 }], ['m', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: tag === 'm' ? 2 : 1 });
    const page = await ctx.newPage();
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.waitForTimeout(7000);
      for (const t of ['Rechazar', 'Saltar', 'Reject', 'Aceptar todas']) {
        const b = page.getByRole('button', { name: t, exact: true });
        if (await b.count()) { await b.first().click({ timeout: 2000 }).catch(() => {}); break; }
      }
      await page.waitForTimeout(800);
      await page.evaluate(hideOverlays);
      await page.screenshot({ path: `${out}/${name}-${tag}.png` });
      if (tag === 'd') {
        await page.mouse.wheel(0, 1100); await page.waitForTimeout(2500);
        await page.evaluate(hideOverlays);
        await page.screenshot({ path: `${out}/${name}-d2.png` });
      }
      console.log(name, tag, 'ok');
    } catch (e) { console.log(name, tag, 'ERROR', e.message.split('\n')[0]); }
    await ctx.close();
  }
}
await browser.close();
