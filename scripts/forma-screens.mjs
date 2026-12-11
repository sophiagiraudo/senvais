// Captures every FORMA hi-fi screen from the public Figma prototype link (390×844 @2x) into raw/forma-screens.
import { chromium } from 'playwright';
import fs from 'node:fs';
const FILE = 'YQAov1gDAVQSAN8jTDwh94';
const screens = {
  A01: '1-2792', A01b: '1-2825', A01c: '1-2887', A02: '1-1553', A03: '1-1996', A03b: '1-2131',
  A04: '1-877', A04b: '1-2209', A04c: '1-2295', O2: '1-2952', A04d: '1-2378', A04f: '1-2418', A04e: '1-2487', A04g: '11-6508',
  A05: '1-1704', O1: '1-2939', A05b: '10-2177', A05c: '10-2327', A05d: '10-2477', A06: '1-2604', A06b: '1-2714',
};
const only = process.argv[2]?.split(',');
fs.mkdirSync('raw/forma-screens', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
for (const [code, id] of Object.entries(screens)) {
  if (only && !only.includes(code)) continue;
  const pg = await ctx.newPage();
  await pg.goto(`https://www.figma.com/proto/${FILE}/?node-id=${id}&starting-point-node-id=${id}&scaling=min-zoom&hide-ui=1&content-scaling=fixed`, { waitUntil: 'domcontentloaded' });
  await pg.waitForTimeout(9000);
  await pg.addStyleTag({ content: '[class*="toast"],[class*="cookie"],[id*="cookie"],[class*="banner"]{display:none!important}' }).catch(() => {});
  const no = pg.getByRole('button', { name: /do not allow/i }); if (await no.count()) await no.first().click().catch(() => {});
  await pg.evaluate(() => {
    // Figma's "enable hardware acceleration" toast: remove the fixed box that holds it
    for (const el of document.querySelectorAll('body *')) {
      if (el.children.length === 0 && /hardware acceleration/i.test(el.textContent || '')) {
        let n = el; while (n.parentElement && n.parentElement !== document.body && getComputedStyle(n).position !== 'fixed' && !/toast/i.test(n.className)) n = n.parentElement;
        n.style.display = 'none';
      }
    }
  });
  await pg.mouse.move(-10, -10);
  await pg.waitForTimeout(1200);
  await pg.screenshot({ path: `raw/forma-screens/${code}.png` });
  console.log('ok', code);
  await pg.close();
}
await b.close();
