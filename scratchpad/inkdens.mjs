/** ink density: node scratchpad/inkdens.mjs <png> x0 x1 y0 y1 [dark=200] */
import fs from "node:fs"; import { PNG } from "pngjs";
const f=process.argv[2]; const [x0,x1,y0,y1]=process.argv.slice(3,7).map(Number);
const D=Number(process.argv[7]??200);
const p=PNG.sync.read(fs.readFileSync(f));
let n=0,sum=0,cnt=0;
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y*p.width+x)*4;const v=p.data[i];if(v<D){n++;sum+=v;}cnt++;}
console.log(`${f.split("/").pop()} [${x0}-${x1},${y0}-${y1}] dark=${n} (${(n/(x1-x0+1)).toFixed(2)}/col) meanDark=${(sum/Math.max(n,1)).toFixed(1)}`);
