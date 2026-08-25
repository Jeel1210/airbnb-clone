import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/");
await p.evaluate(() => document.fonts.ready);
await p.waitForLoadState("networkidle");
console.log(await p.evaluate(() => {
  const out = [];
  const chip = [...document.querySelectorAll("span")].find(s => s.textContent.trim().startsWith("Comfort"));
  if (chip) { const r = chip.getBoundingClientRect(); out.push(`chip1 pageY=${(r.y+scrollY).toFixed(2)} x=${r.x.toFixed(2)} w=${r.width.toFixed(2)} h=${r.height.toFixed(2)}`); }
  const grid = document.querySelector('[data-ratings-grid]');
  [...document.querySelectorAll("h2,h3")].forEach(e => {
    const r = e.getBoundingClientRect();
    out.push(`${e.tagName} pageY=${(r.y+scrollY).toFixed(2)} ${(e.textContent||"").trim().slice(0,40)}`);
  });
  return out.join("\n");
}));
await b.close();
