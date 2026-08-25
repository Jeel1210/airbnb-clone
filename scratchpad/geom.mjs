import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('http://localhost:3000', { waitUntil:'networkidle' });
const out = await p.evaluate(() => {
  const res = [];
  const walk = (el, depth) => {
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    if (top > 700 && top < 1700 && r.height > 0) {
      const txt = [...el.childNodes].some(n => n.nodeType===3 && n.textContent.trim());
      res.push({ tag: el.tagName.toLowerCase(), top: +top.toFixed(1), h: +r.height.toFixed(1),
                 w: +r.width.toFixed(1), t: txt ? el.textContent.trim().slice(0,32) : '' });
    }
    if (depth < 12) [...el.children].forEach(c => walk(c, depth+1));
  };
  walk(document.body, 0);
  return res;
});
console.log(out.map(o=>`${o.top}\t+${o.h}\tw${o.w}\t${o.tag}\t${o.t}`).join('\n'));
await b.close();
