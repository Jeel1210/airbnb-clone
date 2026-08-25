import { chromium } from "@playwright/test";
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto("http://localhost:3000",{waitUntil:"networkidle"});
console.log(await p.evaluate(()=>{
  const out={insideLabelledControl:0,orphan:[],nonEmptyAlt:[]};
  for(const i of document.querySelectorAll("img")){
    const alt=i.getAttribute("alt");
    if(alt) { out.nonEmptyAlt.push(alt.slice(0,60)); continue; }
    const c=i.closest("button,a,[role=button]");
    const named=c && (c.getAttribute("aria-label")||c.textContent.trim());
    if(named) out.insideLabelledControl++; else out.orphan.push(i.getAttribute("src").slice(0,70));
  }
  return JSON.stringify(out,null,1);
}));
await b.close();
