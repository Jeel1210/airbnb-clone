import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('http://localhost:3000', { waitUntil:'networkidle' });
console.log(await p.evaluate(() => {
  const out=[];
  const cs=el=>getComputedStyle(el);
  const sec=[...document.querySelectorAll('section')].find(s=>/^Things to know/.test(s.textContent.trim()));
  const r=sec.getBoundingClientRect();
  out.push(`TTK top=${(r.top+scrollY).toFixed(1)} h=${r.height.toFixed(1)} pad=${cs(sec).padding}`);
  const h2=sec.querySelector('h2'); const hr=h2.getBoundingClientRect();
  out.push(`H2 top=${(hr.top+scrollY).toFixed(1)} h=${hr.height.toFixed(1)} mb=${cs(h2).marginBottom} fs=${cs(h2).fontSize} lh=${cs(h2).lineHeight}`);
  const grid=sec.querySelector('h2 + div'); const gr=grid.getBoundingClientRect();
  const g=cs(grid);
  out.push(`GRID top=${(gr.top+scrollY).toFixed(1)} h=${gr.height.toFixed(1)} cols=${g.gridTemplateColumns} colGap=${g.columnGap} mt=${g.marginTop}`);
  [...grid.children].forEach((col,i)=>{
    const cr=col.getBoundingClientRect();
    out.push(` col${i} h=${cr.height.toFixed(1)} n=${col.children.length}`);
    const walk=(el,d)=>{
      const s=cs(el), b=el.getBoundingClientRect();
      out.push(`${'  '.repeat(d+2)}[${d}] ${el.tagName} h=${b.height.toFixed(1)} mt=${s.marginTop} mb=${s.marginBottom} fs=${parseFloat(s.fontSize)} lh=${s.lineHeight} gap=${s.rowGap} | ${el.textContent.trim().replace(/\s+/g,' ').slice(0,40)}`);
    };
    [...col.children].forEach(c=>{ walk(c,0); if(c.tagName==='DIV'&&c.children.length) [...c.children].forEach(cc=>walk(cc,1)); });
  });
  return out.join('\n');
}));
await b.close();
