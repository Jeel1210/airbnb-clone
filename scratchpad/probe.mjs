import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('http://localhost:3000', { waitUntil:'networkidle' });
const out = await p.evaluate(() => [...document.querySelectorAll('img')].map(i => {
  const r = i.getBoundingClientRect();
  const m = (i.currentSrc||'').match(/(?:url=)?([^/?&]+\.(?:jpe?g|png|webp|svg))/i);
  return { f: m ? decodeURIComponent(m[1]) : '?', css: [Math.round(r.width), Math.round(r.height)],
           nat: [i.naturalWidth, i.naturalHeight], w: ((i.currentSrc||'').match(/[?&]w=(\d+)/)||[])[1]||'-' };
}));
console.log(out.map(o=>`${o.f} css=${o.css} nat=${o.nat} w=${o.w}`).join('\n'));
await b.close();
