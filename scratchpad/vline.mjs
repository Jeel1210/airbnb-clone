/** vertical rule finder: node scratchpad/vline.mjs <png> x0 x1 y0 y1 [minrun] */
import fs from "node:fs"; import { PNG } from "pngjs";
const f=process.argv[2]; const [x0,x1,y0,y1]=process.argv.slice(3,7).map(Number);
const MIN=Number(process.argv[7]??20);
const p=PNG.sync.read(fs.readFileSync(f));
for(let x=x0;x<=x1;x++){let n=0,first=-1,last=-1,sum=0;
 for(let y=y0;y<=y1;y++){const i=(y*p.width+x)*4;const v=p.data[i];
  if(v<250){n++;sum+=v;if(first<0)first=y;last=y;}}
 if(n>=MIN)console.log(`x=${x} ink=${n} y=${first}..${last} mean=${(sum/n).toFixed(0)}`);}
