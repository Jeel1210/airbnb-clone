import { PNG } from 'pngjs'; import fs from 'node:fs';
const [v,y,x0,x1]=[process.argv[2],+process.argv[3],+process.argv[4],+process.argv[5]];
for (const [tag,f] of [['ref',`docs/reference/screenshots/${v}.png`],['loc',`tests/visual/output/${v}.png`]]) {
  if(!fs.existsSync(f)){console.log(tag,'missing');continue}
  const p=PNG.sync.read(fs.readFileSync(f)); const out=[];
  let cur=null,start=x0;
  for(let x=x0;x<x1;x++){const i=(y*p.width+x)*4;const g=p.data[i];
    if(cur===null){cur=g;start=x} else if(Math.abs(g-cur)>6){out.push(`${start}-${x-1}:${cur}`);cur=g;start=x}}
  out.push(`${start}-${x1-1}:${cur}`);
  console.log(tag,'y'+y,out.join(' '));
}
