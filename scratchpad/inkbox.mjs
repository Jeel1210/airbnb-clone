/** node scratchpad/inkbox.mjs <png> x0 y0 x1 y1 — min value + count of non-white px */
import fs from "node:fs"; import { PNG } from "pngjs";
const [f,x0,y0,x1,y1]=[process.argv[2],...process.argv.slice(3,7).map(Number)];
const p=PNG.sync.read(fs.readFileSync(f));
let min=255,n=0,minAt=null;
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y*p.width+x)*4;const v=Math.min(p.data[i],p.data[i+1],p.data[i+2]);if(v<254)n++;if(v<min){min=v;minAt=[x,y];}}
console.log(`${f}  [${x0},${y0}]..[${x1},${y1}]  nonwhite=${n}  min=${min} at ${minAt}`);
