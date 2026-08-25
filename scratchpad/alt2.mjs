import { chromium } from "@playwright/test";
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto("http://localhost:3000",{waitUntil:"networkidle"});
console.log(await p.evaluate(()=>{
  const rows=[];
  for(const i of document.querySelectorAll("img")){
    if(i.getAttribute("alt")) continue;
    if(i.closest("button,a,[role=button]")) continue;
    let n=i, ctx="?";
    while(n){ const h=n.querySelector? n.querySelector("h1,h2,h3"):null;
      if(h){ctx=h.textContent.trim().slice(0,40);break;} n=n.parentElement; }
    rows.push(`${ctx}  ::  ${i.parentElement.tagName}.${i.parentElement.className.slice(0,30)}  ${i.width}x${i.height}`);
  }
  return rows.join("\n");
}));
await b.close();
