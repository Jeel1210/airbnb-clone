/** Column ink profile with darkness threshold. node scratchpad/colink.mjs <png> x0 x1 y0 y1 [dark=170] */
import fs from "node:fs"; import { PNG } from "pngjs";
const f=process.argv[2]; const [x0,x1,y0,y1]=process.argv.slice(3,7).map(Number);
const D=Number(process.argv[7]??170);
const p=PNG.sync.read(fs.readFileSync(f));
const cols=[];
for(let x=x0;x<=x1;x++){let n=0;
  for(let y=y0;y<=y1;y++){const i=(y*p.width+x)*4;if(p.data[i]<D&&p.data[i+1]<D&&p.data[i+2]<D)n++;}
  cols.push(n);}
let first=-1,last=-1;
cols.forEach((n,i)=>{if(n>0){if(first<0)first=i;last=i;}});
// glyph runs
const runs=[];let s=-1;
cols.forEach((n,i)=>{if(n>0&&s<0)s=i;if(n===0&&s>=0){runs.push([s+x0,i-1+x0]);s=-1;}});
if(s>=0)runs.push([s+x0,cols.length-1+x0]);
console.log(`${f.split("/").pop()} x${x0}-${x1} y${y0}-${y1}: ink ${first+x0}..${last+x0} (w=${last-first+1})`);
console.log("  runs:", runs.map(([a,b])=>`${a}-${b}`).join(" "));
