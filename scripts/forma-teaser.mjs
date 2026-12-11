// Renders the FORMA marketing loop for the home card: hi-fi screens in tilted columns, scrolling in a seamless loop.
// Frame-by-frame (deterministic), piped into ffmpeg. Needs raw/forma-screens (forma-screens.mjs) and env FFMPEG.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const FFMPEG = process.env.FFMPEG;
const W = 1600, H = 1000, FPS = 30, SECS = Number(process.argv[3] || 18);
const OUT = 'raw/forma-video';
const cols = [['A04', 'A01', 'A05c'], ['A02', 'A04c', 'A06'], ['A01b', 'A03', 'A05'], ['A04b', 'A05d', 'A01c'], ['A03b', 'A04d', 'A02']];
const PW = 300, PH = Math.round(PW * 844 / 390), GAP = 44, PITCH = PH + GAP;
const src = (c) => 'file:///' + path.resolve('raw/forma-screens', c + '.png').replace(/\\/g, '/');
const html = `<!doctype html><html><head><style>
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:radial-gradient(120% 95% at 50% 0%,#2f4a3c,#13261d 62%,#0d1b14)}
.stage{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotateX(38deg) rotateZ(-24deg) scale(.84);display:flex;gap:${GAP}px;transform-style:preserve-3d}
.col{display:flex;flex-direction:column;gap:${GAP}px;will-change:transform}
.col img{width:${PW}px;height:${PH}px;border-radius:38px;box-shadow:0 0 0 7px #0e1d16,0 40px 70px -20px rgb(0 0 0/.6);display:block}
.vig{position:absolute;inset:0;background:radial-gradient(85% 80% at 50% 50%,transparent 55%,rgb(9 20 14/.75));pointer-events:none}
</style></head><body><div class="stage">${cols.map((c) => `<div class="col">${[...c, ...c, ...c, ...c].map((s) => `<img src="${src(s)}">`).join('')}</div>`).join('')}</div><div class="vig"></div>
<script>window.setT=(p)=>{document.querySelectorAll('.col').forEach((c,i)=>{const d=${PITCH * 3};const y=i%2?-d+p*d:-p*d;c.style.transform='translateY('+(y-${PITCH}*1.2)+'px)'})}</script></body></html>`;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync('raw/teaser.html', html);
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.goto('file:///' + path.resolve('raw/teaser.html').replace(/\\/g, '/'));
await pg.waitForLoadState('load');
if (process.argv[2] === 'still') { await pg.evaluate(() => window.setT(0.3)); await pg.screenshot({ path: 'raw/teaser-still.png' }); await b.close(); process.exit(0); }
const N = FPS * SECS;
const ff = spawn(FFMPEG, ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-preset', 'slow', '-movflags', '+faststart', '-vf', 'scale=1280:-2:in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv', `${OUT}/forma-teaser.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let f = 0; f < N; f++) {
  await pg.evaluate((p) => window.setT(p), f / N);
  const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await b.close();
