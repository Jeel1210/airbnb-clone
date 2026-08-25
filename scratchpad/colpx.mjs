import { PNG } from 'pngjs'; import fs from 'node:fs';
const v=process.argv[2], y=+process.argv[3], x0=+process.argv[4], x1=+process.argv[5];
const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${v}.png`));
const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${v}.png`));
for(let x=x0;x<x1;x++){const i=(y*a.width+x)*4;const j=(y*b.width+x)*4;
console.log(String(x).padStart(4), `ref ${a.data[i]},${a.data[i+1]},${a.data[i+2]}`.padEnd(20), `loc ${b.data[j]},${b.data[j+1]},${b.data[j+2]}`);}
