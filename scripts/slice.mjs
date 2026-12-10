// Slices a tall screenshot into viewable parts: node scripts/slice.mjs file sliceHeight scale
import sharp from 'sharp';
const [f, h = 1800, s = 0.6] = process.argv.slice(2);
const m = await sharp(f).metadata();
let i = 0;
for (let y = 0; y < m.height; y += +h, i++) {
  await sharp(f).extract({ left: 0, top: y, width: m.width, height: Math.min(+h, m.height - y) }).resize({ width: Math.round(m.width * s) }).toFile(f.replace('.png', `_${i}.jpg`));
}
console.log(i);
