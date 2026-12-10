// Full-page captures of live project sites, used for the scrolling previews.
// Usage: node scripts/capture-full.mjs [name,name]
// Scrolls each page slowly first so scroll-triggered animations and lazy images
// have run, hides overlays (cookie banners, chat bubbles), then captures the whole
// page and writes WebP files to public/shots/<name>-full.webp (+ -full-m.webp).
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
const only = process.argv[2]?.split(',');
const sites = [
  ['prism', 'https://sophiagiraudo.github.io/prism-ai-intelligence/'],
  ['isotherm', 'https://sophiagiraudo.github.io/isotherm-heat-response/'],
  ['congenia', 'https://congeniaingenieria.com.ar/'],
  ['sahade', 'https://sahade-hotel.eon.ar/'],
  ['creacion-urbana', 'https://sophiagiraudo.github.io/creacion-urbana/'],
  ['kairos', 'https://kairos.instawp.xyz/'],
  ['searchmas', 'https://searchmas.ai/'],
].filter(([n]) => !only || only.includes(n));

const hideOverlays = () => {
  for (const el of document.querySelectorAll('body *')) if (el.shadowRoot || (el.tagName === 'IFRAME' && getComputedStyle(el).position === 'fixed')) el.style.setProperty('display', 'none', 'important');
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    const r = el.getBoundingClientRect();
    if (r.top > 120 || /cookie|chat|whats|consent|feedback|comment|preload|loader/i.test(String(el.className) + el.id)) el.style.setProperty('display', 'none', 'important');
  }
};

fs.mkdirSync('raw/full', { recursive: true });
const browser = await chromium.launch();
for (const [name, url] of sites) {
  for (const [tag, vp, scale, outW, maxH] of [
    ['d', { width: 1440, height: 900 }, 1, 1280, 7200],
    ['m', { width: 390, height: 844 }, 2, 520, 5200],
  ]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: scale, reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.waitForTimeout(6000);
      for (const t of ['Rechazar', 'Saltar', 'Reject', 'Aceptar todas']) {
        const b = page.getByRole('button', { name: t, exact: true });
        if (await b.count()) { await b.first().click({ timeout: 2000 }).catch(() => {}); break; }
      }
      // walk down the page so reveal-on-scroll content and lazy images appear
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += Math.round(vp.height * 0.6)) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(350);
      }
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1500);
      await page.evaluate(hideOverlays);
      const raw = `raw/full/${name}-${tag}.png`;
      await page.screenshot({ path: raw, fullPage: true });
      const img = sharp(raw);
      const m = await img.metadata();
      const w = m.width, cropH = Math.min(m.height, Math.round((maxH * w) / outW));
      await sharp(raw).extract({ left: 0, top: 0, width: w, height: cropH }).resize({ width: outW }).webp({ quality: 70 })
        .toFile(`public/shots/${name}-full${tag === 'm' ? '-m' : ''}.webp`);
      console.log(name, tag, 'ok', m.width, 'x', m.height, '→ crop', cropH);
    } catch (e) { console.log(name, tag, 'ERROR', e.message.split('\n')[0]); }
    await ctx.close();
  }
}
await browser.close();
