import { PNG } from 'pngjs';
import fs from 'node:fs';
const [hex, out] = process.argv.slice(2);
const N = 48, S = 8;
const png = new PNG({ width: N*S, height: N*S });
for (let p = 0; p < N*N; p++) {
  const nib = parseInt(hex[p>>2], 16);
  const on = (nib >> (3 - (p & 3))) & 1;
  const x = p % N, y = (p / N) | 0;
  for (let dy=0; dy<S; dy++) for (let dx=0; dx<S; dx++) {
    const i = (((y*S+dy)*N*S) + (x*S+dx)) * 4;
    const v = on ? 20 : 255;
    png.data[i]=v; png.data[i+1]=v; png.data[i+2]=v; png.data[i+3]=255;
  }
}
fs.writeFileSync(out, PNG.sync.write(png));
