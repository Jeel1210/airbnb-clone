import { chromium } from '@playwright/test';
const b = await chromium.launch({headless:false});
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1, colorScheme:'light' });
await p.goto('https://airbnb-clone-umber-two.vercel.app/', { waitUntil:'networkidle', timeout:60000 });
console.log(await p.evaluate(()=>{
  const o=[];
  o.push('docH='+document.documentElement.scrollHeight+' bodyW='+document.body.getBoundingClientRect().width);
  o.push('hasTTK='+document.body.innerText.includes('Things to know'));
  [...document.querySelectorAll('h1,h2,h3')].forEach(h=>o.push(h.tagName+' '+(h.getBoundingClientRect().top+scrollY).toFixed(0)+' '+h.textContent.trim().slice(0,40)));
  return o.join('\n');
}));
await b.close();
