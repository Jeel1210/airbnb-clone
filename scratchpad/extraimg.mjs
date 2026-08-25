import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
const info = await p.evaluate(() => {
  const imgs = [...document.images];
  const last = imgs[imgs.length - 1];
  const path = (el) => { const a = []; let n = el; while (n && n !== document.body) { a.unshift(n.tagName + (n.className && typeof n.className === "string" ? "." + n.className.split(" ")[0] : "")); n = n.parentElement; } return a.join(">"); };
  const r = last.getBoundingClientRect();
  return { src: last.getAttribute("src")?.slice(0, 40), box: [r.x, r.y, r.width, r.height], path: path(last).slice(-200), n: imgs.length };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
