import { PNG } from 'pngjs'; import fs from 'node:fs';
const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${process.argv[2]}.png`));
const y = +process.argv[3];
let s='';
for (let x=0;x<1440;x+=20){const i=(y*a.width+x)*4;s+=`${x}:${a.data[i]},${a.data[i+1]},${a.data[i+2]} `;}
console.log(s);
