import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/");
await p.evaluate(() => document.fonts.ready);
await p.waitForLoadState("networkidle");
console.log(await p.evaluate(() => {
  const out = [];
  const walk = (el) => { for (const c of el.children) { walk(c); } };
  document.querySelectorAll("h1,h2,h3,button,section,aside").forEach(e => {
    const r = e.getBoundingClientRect();
    const t = (e.textContent||"").trim().slice(0,48).replace(/\s+/g," ");
    if (r.height > 0) out.push(`${e.tagName.padEnd(7)} y=${Math.round(r.y+window.scrollY).toString().padStart(5)} h=${Math.round(r.height).toString().padStart(4)}  ${t}`);
  });
  out.push("docHeight=" + document.documentElement.scrollHeight);
  return out.join("\n");
}));
await b.close();
