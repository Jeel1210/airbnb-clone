import fs from "node:fs"; import { PNG } from "pngjs";
const px=(p,x,y)=>{const i=(y*p.width+x)*4;return [p.data[i],p.data[i+1],p.data[i+2]].join(",");};
for (const [v,label] of [["05-lightbox-first","05"],["07-lightbox-last","07"]]) {
  const R=PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${v}.png`));
  const L=PNG.sync.read(fs.readFileSync(`tests/visual/output/${v}.png`));
  for (const [cx,name] of [[40,"prev"],[1400,"next"]]) {
    // control painted box: cx-20 .. cx+20, y 430..470 ; ring sample at extreme left/right/top/bottom
    const pts=[[cx-20,450],[cx+19,450],[cx,430],[cx,469]];
    const s=(p)=>pts.map(([x,y])=>`(${x},${y})=${px(p,x,y)}`).join("  ");
    console.log(`${label} ${name}\n  ref   ${s(R)}\n  local ${s(L)}`);
  }
}
