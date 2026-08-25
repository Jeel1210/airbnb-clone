/** Find horizontal rules & ink rows in a box of a PNG.
 *  node scratchpad/hlines.mjs <png> x0 x1 y0 y1 [minrun] */
import fs from "node:fs"; import { PNG } from "pngjs";
const f=process.argv[2]; const [x0,x1,y0,y1]=process.argv.slice(3,7).map(Number);
const MIN=Number(process.argv[7]??60);
const p=PNG.sync.read(fs.readFileSync(f));
for(let y=y0;y<=y1;y++){
  let n=0,first=-1,last=-1;
  for(let x=x0;x<=x1;x++){
    const i=(y*p.width+x)*4;
    const [r,g,b]=[p.data[i],p.data[i+1],p.data[i+2]];
    if(r<250||g<250||b<250){n++; if(first<0)first=x; last=x;}
  }
  if(n>=MIN) console.log(`y=${y} ink=${n} x=${first}..${last}`);
}
