/** Mean RGB inside a box — robust to JPEG noise when comparing capture states.
 *  node scratchpad/meanbox.mjs x0 y0 x1 y1 <png...> */
import fs from "node:fs"; import { PNG } from "pngjs";
const [X0,Y0,X1,Y1] = process.argv.slice(2,6).map(Number);
for (const f of process.argv.slice(6)) {
  const p = PNG.sync.read(fs.readFileSync(f));
  let s=[0,0,0], n=0;
  for (let y=Y0;y<Y1;y++) for (let x=X0;x<X1;x++){ const i=(y*p.width+x)*4; for(let c=0;c<3;c++) s[c]+=p.data[i+c]; n++; }
  const m = s.map(v=>v/n);
  console.log(`  ${f.split("/").pop().padEnd(18)} mean rgb(${m.map(v=>v.toFixed(1)).join(", ")})  lum ${(0.299*m[0]+0.587*m[1]+0.114*m[2]).toFixed(2)}`);
}
