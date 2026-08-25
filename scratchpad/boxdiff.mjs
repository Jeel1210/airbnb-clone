/** Mismatch inside an arbitrary box. node scratchpad/boxdiff.mjs <view> x y w h [threshold] */
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
const [view,X,Y,W,H] = [process.argv[2], ...process.argv.slice(3,7).map(Number)];
const T = Number(process.argv[7] ?? 0.1);
const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${view}.png`));
const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${view}.png`));
const d = new PNG({width:a.width,height:a.height});
pixelmatch(a.data,b.data,d.data,a.width,a.height,{threshold:T});
let n=0;
const rows=new Map();
for(let y=Y;y<Y+H;y++)for(let x=X;x<X+W;x++){
  const i=(y*a.width+x)*4;
  if(d.data[i]>200&&d.data[i+1]<100){n++;rows.set(y,(rows.get(y)??0)+1);}
}
console.log(`${view} [${X},${Y},${W},${H}] thr=${T}: ${n}px (${(n/(W*H)*100).toFixed(2)}% of box)`);
const top=[...rows.entries()].sort((p,q)=>q[1]-p[1]).slice(0,14).sort((p,q)=>p[0]-q[0]);
console.log("worst rows y:count →", top.map(([y,c])=>`${y}:${c}`).join("  "));
