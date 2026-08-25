import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('http://localhost:3000', { waitUntil:'networkidle' });
console.log(await p.evaluate(() => {
  const o=[];
  [...document.querySelectorAll('h1,h2,h3')].forEach(h=>{const r=h.getBoundingClientRect();
   o.push(`${h.tagName} top=${(r.top+scrollY).toFixed(1)} h=${r.height.toFixed(1)} "${h.textContent.trim().slice(0,40)}"`);});
  o.push('scrollHeight='+document.documentElement.scrollHeight);
  return o.join('\n');
}));
await b.close();
