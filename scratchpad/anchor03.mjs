import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('http://localhost:3000', { waitUntil:'networkidle' });
console.log(await p.evaluate(() => {
  const o=[];
  const find = t => [...document.querySelectorAll('button,span,div,h2,p')].find(e=>e.textContent.trim()===t);
  for (const t of ['How reviews work','Overall rating','Guest favourite']) {
    const e=find(t); const r=e.getBoundingClientRect();
    o.push(`${t}: doc=${(r.top+scrollY).toFixed(1)} h=${r.height.toFixed(1)}`);
  }
  const chip=[...document.querySelectorAll('span')].find(e=>/^Comfort/.test(e.textContent.trim()));
  o.push('chip1: doc='+(chip.getBoundingClientRect().top+scrollY).toFixed(1));
  return o.join('\n');
}));
await b.close();
