// Turns raw captures into WebP assets in public/shots (two widths each).
// Origin of every file is recorded in docs/assets.md.
import sharp from 'sharp';
import fs from 'node:fs';
const map = {
  'prism-overview': 'raw/prism-d.png', 'prism-explore': 'raw/prism-explore-d.png', 'prism-decide': 'raw/prism-decide-d.png',
  'prism-costs': 'raw/prism-costs-d.png', 'prism-method': 'raw/prism-method-d.png', 'prism-compare': 'raw/prism-compare-d.png',
  'prism-mobile': 'raw/prism-m.png', 'prism-compare-mobile': 'raw/prism-compare-m.png',
  'isotherm-today': 'raw/isotherm-d.png', 'isotherm-map': 'raw/isotherm-map-d.png', 'isotherm-plan': 'raw/isotherm-plan-d.png',
  'isotherm-centres': 'raw/isotherm-centres-d.png', 'isotherm-dark': 'raw/isotherm-dark-d.png', 'isotherm-mobile': 'raw/isotherm-m.png',
  'congenia': 'raw/congenia-d.png', 'congenia-2': 'raw/congenia-d2.png', 'congenia-mobile': 'raw/congenia-m.png',
  'sahade': 'raw/sahade-d.png', 'sahade-2': 'raw/sahade-d2.png', 'sahade-mobile': 'raw/sahade-m.png',
  'creacion-urbana': 'raw/creacion-urbana-d.png', 'creacion-urbana-2': 'raw/creacion-urbana-d2.png', 'creacion-urbana-mobile': 'raw/creacion-urbana-m.png',
  'kairos': 'raw/kairos-d.png', 'kairos-2': 'raw/kairos-d2.png', 'kairos-mobile': 'raw/kairos-m.png',
  'searchmas': 'raw/searchmas-d.png', 'searchmas-2': 'raw/searchmas-d2.png', 'searchmas-mobile': 'raw/searchmas-m.png',
  'peusso': ['raw/figma-peusso.png', { left: 0, top: 0, width: 1440, height: 830 }],
};
fs.mkdirSync('public/shots', { recursive: true });
for (const [name, src] of Object.entries(map)) {
  const [file, crop] = Array.isArray(src) ? src : [src];
  const mobile = name.endsWith('mobile');
  for (const w of mobile ? [400, 780] : [800, 1600]) {
    let img = sharp(file); if (crop) img = img.extract(crop);
    // mobile captures: keep the first screen only (390x844 ratio)
    if (mobile) { const m = await sharp(file).metadata(); img = sharp(file).extract({ left: 0, top: 0, width: m.width, height: Math.min(m.height, Math.round(m.width * 844 / 390)) }); }
    await img.resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public/shots/${name}-${w}.webp`);
  }
}
console.log('done', Object.keys(map).length);
