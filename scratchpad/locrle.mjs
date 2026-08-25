/** node scratchpad/locrle.mjs [N] — alpha-RLE of the six ratings-category icons on localhost. */
import { chromium } from "@playwright/test";
const N = +(process.argv[2] ?? 40);
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1 });
await p.goto("http://localhost:3000/");
await p.evaluate(()=>document.fonts.ready);
const out = await p.evaluate(async (N)=>{
  const sec=document.querySelector('#reviews');
  const grid=[...sec.querySelectorAll(':scope > div')].find(d=>getComputedStyle(d).display==='grid');
  const svgs=[...grid.children].slice(1).map(c=>c.querySelector('svg'));
  const res=[];
  for(const sv of svgs){
    const s=sv.cloneNode(true); s.setAttribute('width',N); s.setAttribute('height',N);
    s.setAttribute('xmlns','http://www.w3.org/2000/svg');
    const u=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'}));
    const im=new Image(); await new Promise(r=>{im.onload=r;im.src=u});
    const cv=document.createElement('canvas'); cv.width=N; cv.height=N;
    const x=cv.getContext('2d'); x.drawImage(im,0,0,N,N);
    const d=x.getImageData(0,0,N,N).data; const r=[]; let cur=0,len=0;
    for(let q=0;q<N*N;q++){const v=d[q*4+3]>110?1:0; if(v===cur)len++; else {r.push(len);cur=v;len=1}}
    r.push(len); res.push(r.join(','));
  }
  return res;
}, N);
out.forEach((r,i)=>console.log(i+' '+r));
await b.close();
