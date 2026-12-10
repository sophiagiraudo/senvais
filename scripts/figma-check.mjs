// Checks whether each Figma link opens for a logged-out visitor. Screenshots go to raw/ for review only.
import { chromium } from 'playwright';
const links = {
  'cruz-roja': 'https://www.figma.com/design/P7NV75xLjgbhDSlOsUYvqg/Cruz-Roja?t=8jF3qunwimd3QbM2-1',
  docapoint: 'https://www.figma.com/design/2fUNJTgyYcWfwda80L1tBv/Docappoint-final?node-id=0-1&t=8jF3qunwimd3QbM2-1',
  impulsa: 'https://www.figma.com/design/jWucEfJcZAG8oQf88mZFNW/IMPULSA-SOPHIA?t=8jF3qunwimd3QbM2-1',
  peusso: 'https://www.figma.com/proto/RQt0Kriq2KO31qH5D1iRLE/Peusso---Home?node-id=0-1&t=vFw3zuhB6XFeB9Qs-1',
};
const b = await chromium.launch();
for (const [k, u] of Object.entries(links)) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  try { const r = await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(15000);
    await p.screenshot({ path: `raw/figma-${k}.png` });
    const txt = (await p.evaluate(() => document.body.innerText)).slice(0, 200).replace(/\s+/g, ' ');
    console.log(k, r?.status(), p.url().slice(0, 80), '|', await p.title(), '|', txt);
  } catch (e) { console.log(k, 'ERR', e.message.split('\n')[0]); }
  await p.close();
}
await b.close();
