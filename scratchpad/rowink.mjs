/** node scratchpad/rowink.mjs <a.png> <b.png> x0 y0 x1 y1 — per-row ink (255-v summed) */
import fs from "node:fs"; import { PNG } from "pngjs";
const [fa,fb,x0,y0,x1,y1]=[process.argv[2],process.argv[3],...process.argv.slice(4,8).map(Number)];
const A=PNG.sync.read(fs.readFileSync(fa)), B=PNG.sync.read(fs.readFileSync(fb));
const prof=(p)=>{const r=[];for(let y=y0;y<=y1;y++){let s=0;for(let x=x0;x<=x1;x++){const i=(y*p.width+x)*4;s+=255-Math.min(p.data[i],p.data[i+1],p.data[i+2]);}r.push(s);}return r;};
const a=prof(A),b=prof(B);
for(let k=0;k<a.length;k++) if(a[k]||b[k]) console.log(String(y0+k).padStart(4), String(a[k]).padStart(6), String(b[k]).padStart(6));
const cen=(r)=>{let n=0,d=0;r.forEach((v,k)=>{n+=v*(y0+k);d+=v;});return (n/d).toFixed(2);};
console.log("centroid ref",cen(a),"local",cen(b),"  total ref",a.reduce((x,y)=>x+y,0),"local",b.reduce((x,y)=>x+y,0));
