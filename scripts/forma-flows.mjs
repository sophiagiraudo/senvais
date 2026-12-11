// Records FORMA prototype flows from the public Figma prototype link as MP4 + WebM (390×844 @2x).
// Frames come from the CDP screencast and are resampled to a steady 30 fps.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const FILE = 'YQAov1gDAVQSAN8jTDwh94';
const FFMPEG = process.env.FFMPEG;
const OUT = 'raw/forma-video';
const W = 390, H = 844, FPS = 30;

const flows = {
  onboarding: { start: '1-2792', steps: [['wait', 1600], ['click', 195, 750], ['wait', 1900], ['click', 195, 778], ['wait', 1900], ['click', 195, 778], ['wait', 1800], ['scroll', 360], ['wait', 900], ['scroll', -360], ['wait', 1200]] },
  home: { start: '1-1553', steps: [['wait', 1400], ['scroll', 320], ['wait', 700], ['scroll', -320], ['wait', 700], ['click', 150, 782], ['wait', 1600], ['scroll', 250], ['wait', 600], ['click', 195, 596], ['wait', 1800], ['click', 46, 82], ['wait', 1300], ['click', 330, 782], ['wait', 1600], ['scroll', 300], ['wait', 900], ['scroll', -300], ['wait', 1000]] },
  goals: { start: '1-877', steps: [['wait', 1400], ['click', 195, 477], ['wait', 1600], ['scroll', 420], ['wait', 900], ['scroll', -420], ['wait', 500], ['click', 46, 82], ['wait', 1400], ['click', 344, 84], ['wait', 1700], ['click', 195, 796], ['wait', 2200], ['click', 195, 714], ['wait', 1900]] },
  simulator: { start: '1-1704', steps: [['wait', 1500], ['click', 240, 814], ['wait', 1600], ['click', 152, 814], ['wait', 1600], ['click', 64, 814], ['wait', 1600], ['click', 326, 814], ['wait', 1500], ['click', 344, 82], ['wait', 2200], ['click', 195, 778], ['wait', 1300]] },
};
const only = process.argv[2]?.split(',');
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });

for (const [name, flow] of Object.entries(flows)) {
  if (only && !only.includes(name)) continue;
  const pg = await ctx.newPage();
  await pg.goto(`https://www.figma.com/proto/${FILE}/?node-id=${flow.start}&starting-point-node-id=${flow.start}&scaling=min-zoom&hide-ui=1&content-scaling=fixed&hotspot-hints=0`, { waitUntil: 'domcontentloaded' });
  await pg.waitForTimeout(9000);
  const no = pg.getByRole('button', { name: /do not allow/i }); if (await no.count()) await no.first().click().catch(() => {});
  const hideToast = () => pg.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      if (el.children.length === 0 && /hardware acceleration/i.test(el.textContent || '')) {
        let n = el; while (n.parentElement && n.parentElement !== document.body && getComputedStyle(n).position !== 'fixed' && !/toast/i.test(n.className)) n = n.parentElement;
        n.style.display = 'none';
      }
    }
  });
  await hideToast();
  await pg.mouse.move(W / 2, H / 2);
  await pg.waitForTimeout(800);

  const cdp = await ctx.newCDPSession(pg);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    frames.push({ t: f.metadata.timestamp, data: f.data });
    await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  for (const s of flow.steps) {
    if (s[0] === 'wait') await pg.waitForTimeout(s[1]);
    if (s[0] === 'click') { await pg.mouse.move(s[1], s[2], { steps: 8 }); await pg.mouse.click(s[1], s[2]); await hideToast(); }
    if (s[0] === 'scroll') { const n = 14; for (let i = 0; i < n; i++) { await pg.mouse.wheel(0, s[1] / n); await pg.waitForTimeout(28); } }
  }
  const t1 = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  await pg.waitForTimeout(300);
  await pg.close();

  // The screencast only sends a frame when the screen changes (about 6–8 fps during transitions).
  // Each raw frame is held until just before the next one, then the two are blended over a short
  // window, so transitions read smoothly without long fades during pauses.
  const dir = path.join(OUT, `_${name}`);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const start = frames[0].t, total = t1 - t0;
  const BLEND = 0;
  const list = [];
  frames.forEach((f, i) => {
    const file = `${String(i).padStart(5, '0')}.jpg`;
    fs.writeFileSync(path.join(dir, file), Buffer.from(f.data, 'base64'));
    const t = f.t - start, next = i + 1 < frames.length ? frames[i + 1].t - start : total;
    const gap = next - t;
    if (BLEND > 0 && gap > BLEND * 1.5) { list.push([file, gap - BLEND]); list.push([file, BLEND]); } else list.push([file, gap]);
  });
  // "hold" entries are written twice so the blend only happens over the last BLEND seconds
  const concat = list.map(([f, d]) => `file '${f}'\nduration ${Math.max(d, 0.001).toFixed(4)}`).join('\n') + `\nfile '${list.at(-1)[0]}'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), concat);
  const k = Math.round(total * FPS);
  const src = ['-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', `fps=${FPS},scale=${W * 2}:${H * 2}:flags=lanczos,format=yuv420p`, '-fps_mode', 'cfr'];
  execFileSync(FFMPEG, [...src, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-movflags', '+faststart', '-an', path.join(OUT, `forma-${name}.mp4`)], { stdio: 'ignore' });
  execFileSync(FFMPEG, [...src, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '34', '-row-mt', '1', '-an', path.join(OUT, `forma-${name}.webm`)], { stdio: 'ignore' });
  console.log(name, frames.length, 'raw frames,', k, 'out frames');
}
await b.close();
