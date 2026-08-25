import fs from 'node:fs';
import { PNG } from 'pngjs';
const file = process.argv[2];
const p = PNG.sync.read(fs.readFileSync(file));
for (const spec of process.argv.slice(3)) {
  const [x,y] = spec.split(',').map(Number);
  const i = (p.width*y+x)<<2;
  console.log(spec, `rgb(${p.data[i]},${p.data[i+1]},${p.data[i+2]})`);
}
