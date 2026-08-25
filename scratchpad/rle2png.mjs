/** node scratchpad/rle2png.mjs <N> <rle> <out.png> [scale] */
import { PNG } from 'pngjs'; import fs from 'node:fs';
const N=+process.argv[2], r=process.argv[3].split(',').map(Number), out=process.argv[4], S=+(process.argv[5]??8);
const px=new Uint8Array(N*N); let p=0,v=0;
for(const len of r){ if(v) px.fill(1,p,p+len); p+=len; v^=1; }
const img=new PNG({width:N*S,height:N*S});
for(let y=0;y<N*S;y++)for(let x=0;x<N*S;x++){const i=(y*N*S+x)*4;const on=px[Math.floor(y/S)*N+Math.floor(x/S)];
img.data[i]=img.data[i+1]=img.data[i+2]=on?34:255;img.data[i+3]=255;}
fs.writeFileSync(out,PNG.sync.write(img));
