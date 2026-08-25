import { chromium } from '@playwright/test';
const [lo, hi] = [process.argv[2]||2200, process.argv[3]||4200].map(Number);
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('http://localhost:3000', { waitUntil:'networkidle' });
console.log(await p.evaluate(([lo,hi]) => {
  const o=[], seen=new Set();
  const walk=(el,d)=>{ const r=el.getBoundingClientRect(); const top=r.top+scrollY;
    if(r.height>20 && top>lo && top<hi && r.width>300){
      const k=Math.round(top)+'/'+Math.round(r.height)+'/'+Math.round(r.width);
      if(!seen.has(k)){seen.add(k);
        o.push(`${' '.repeat(d)}${el.tagName} ${top.toFixed(1)} h=${r.height.toFixed(1)} w=${r.width.toFixed(0)} | ${el.textContent.trim().replace(/\s+/g,' ').slice(0,44)}`);}}
    if(d<9)[...el.children].forEach(c=>walk(c,d+1)); };
  walk(document.body,0); return o.slice(0,60).join('\n');
}, [lo,hi]));
await b.close();
