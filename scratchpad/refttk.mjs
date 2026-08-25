import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('https://airbnb-clone-umber-two.vercel.app/', { waitUntil:'networkidle', timeout:60000 });
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
await p.waitForTimeout(1500);
await p.evaluate(()=>window.scrollTo(0,0));
await p.waitForTimeout(500);
const info = await p.evaluate(() => {
  const secs=[...document.querySelectorAll('section,div')].filter(e=>/^Things to know/.test(e.textContent.trim()));
  const sec=secs[secs.length-1];
  const grid=[...sec.querySelectorAll('div')].find(d=>getComputedStyle(d).display==='grid'&&getComputedStyle(d).gridTemplateColumns.split(' ').length===3);
  const r = sec.getBoundingClientRect();
  return {
    sec:{top:r.top+scrollY,h:r.height,w:r.width},
    icons:[...grid.children].map(c=>{const bb=c.children[0].getBoundingClientRect();return {x:bb.left,y:bb.top+scrollY,w:bb.width,h:bb.height};}),
  };
});
console.log(JSON.stringify(info,null,1));
for (let i=0;i<info.icons.length;i++){
  const ic = info.icons[i];
  await p.setViewportSize({width:1440,height:900});
  await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}), Math.round(ic.y)-100);
  await p.waitForTimeout(200);
  const sy = await p.evaluate(()=>window.scrollY);
  await p.screenshot({ path:`scratchpad/ref-ttk-icon${i}.png`, clip:{x:ic.x-2,y:ic.y-sy-2,width:28,height:28}, scale:'css' });
}
await b.close();
