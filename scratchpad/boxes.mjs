import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1 });
await p.goto("http://localhost:3000", { waitUntil:"networkidle" });
const list = async (sel) => p.$$eval(sel, els => els.map(e => {
  const r = e.getBoundingClientRect();
  return `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,34)}" [${r.x.toFixed(0)},${r.y.toFixed(0)},${r.width.toFixed(1)},${r.height.toFixed(1)}] center ${(r.x+r.width/2).toFixed(0)},${(r.y+r.height/2).toFixed(0)}`;
}));
console.log("--- page (scrollY 0) ---");
(await list("button, a")).forEach(s=>console.log(" ", s));
await p.evaluate(()=>window.scrollTo({top:1206,behavior:"instant"}));
await p.waitForTimeout(300);
console.log("--- scrollY 1206, reservation only ---");
(await list("aside button, aside a")).forEach(s=>console.log(" ", s));
await b.close();
