import fs from 'node:fs';
import { PNG } from 'pngjs';
const [file, y0, y1, x0, x1] = process.argv.slice(2);
const p = PNG.sync.read(fs.readFileSync(file));
const out=[];
for (let x = +x0; x < +x1; x++) {
  let ink = 0, min = 255;
  for (let y = +y0; y < +y1; y++) {
    const i = (p.width * y + x) << 2;
    const l = (p.data[i] + p.data[i+1] + p.data[i+2]) / 3;
    if (l < 250) ink++;
    if (l < min) min = Math.round(l);
  }
  if (ink) out.push(`${x}:${ink}/${min}`);
}
console.log(out.join(' '));
