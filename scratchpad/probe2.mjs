import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/");
await p.evaluate(() => document.fonts.ready);
await p.waitForLoadState("networkidle");
const out = await p.evaluate(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect();
    return { y: +b.y.toFixed(2), h: +b.height.toFixed(2), bottom: +b.bottom.toFixed(2) }; };
  const all = [...document.querySelectorAll("*")];
  const banner = all.filter(e => e.tagName === "DIV" && e.textContent.trim().startsWith("Some info has been automatically")).pop();
  const c = getComputedStyle(banner);
  const h2 = all.find(e => e.tagName === "H2" && e.textContent.includes("sleep"));
  return { banner: r(banner), bannerStyle: { padding: c.padding, lineHeight: c.lineHeight, fontSize: c.fontSize },
    sleepH2: r(h2) };
});
console.log(JSON.stringify(out, null, 2));
await b.close();
