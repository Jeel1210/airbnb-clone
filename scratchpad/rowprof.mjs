import { PNG } from 'pngjs'; import fs from 'node:fs';
const [view, x0, x1, y0, y1] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5], +process.argv[6]];
const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${view}.png`));
const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${view}.png`));
const mean = (img,y) => { let s=0; for(let x=x0;x<x1;x++){const i=(y*img.width+x)*4; s+=(img.data[i]+img.data[i+1]+img.data[i+2])/3;} return s/(x1-x0); };
for (let y=y0;y<y1;y++) console.log(String(y).padStart(3), mean(a,y).toFixed(1).padStart(6), mean(b,y).toFixed(1).padStart(6));
