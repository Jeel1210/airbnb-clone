import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('http://localhost:3000', { waitUntil:'networkidle' });
console.log(await p.evaluate(() => {
  const el=document.getElementById('description-body'); const r=el.getBoundingClientRect(); const s=getComputedStyle(el);
  const col=el.parentElement.getBoundingClientRect();
  return `P w=${r.width.toFixed(2)} h=${r.height.toFixed(1)} doc=${(r.top+scrollY).toFixed(1)} fs=${s.fontSize} lh=${s.lineHeight} ls=${s.letterSpacing} ff=${s.fontFamily.slice(0,40)}\ncol w=${col.width.toFixed(2)} left=${col.left.toFixed(1)}`;
}));
await b.close();
