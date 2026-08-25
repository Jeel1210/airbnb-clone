import fs from "node:fs"; import { PNG } from "pngjs";
const f=process.argv[2]; const [x0,x1,y0,y1]=process.argv.slice(3,7).map(Number);
const p=PNG.sync.read(fs.readFileSync(f));
const hist=new Map();let min=255;
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y*p.width+x)*4;const v=p.data[i];if(v<min)min=v;hist.set(v,(hist.get(v)??0)+1);}
const low=[...hist.entries()].filter(([v])=>v<190).sort((a,b)=>a[0]-b[0]).slice(0,8);
console.log(`${f.split("/").pop()} [${x0}-${x1},${y0}-${y1}] min=${min} lowest:`, low.map(([v,c])=>`${v}x${c}`).join(" "));
