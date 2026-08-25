import fs from 'node:fs';
import { PNG } from 'pngjs';
const [file, x0, x1, y0, y1] = process.argv.slice(2);
const p = PNG.sync.read(fs.readFileSync(file));
for (let y = +y0; y < +y1; y++) {
  let ink = 0, min = 255;
  for (let x = +x0; x < +x1; x++) {
    const i = (p.width * y + x) << 2;
    const l = (p.data[i] + p.data[i+1] + p.data[i+2]) / 3;
    if (l < 250) ink++;
    if (l < min) min = Math.round(l);
  }
  console.log(String(y).padStart(4), String(ink).padStart(4), 'min', String(min).padStart(3), '#'.repeat(Math.min(60, Math.round(ink/8))));
}
