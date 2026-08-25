/** Phase 5 §3 — measure the rendered box of every Lightbox photo in the clone.
 *  node scratchpad/lbgeom.mjs */
import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await p.goto(process.env.BASE_URL ?? "http://localhost:3000");
await p.evaluate(() => document.fonts.ready);
await p.waitForLoadState("networkidle");
await p.getByRole("button", { name: "Show all photos" }).click();
await p.getByRole("dialog", { name: "Photo tour" }).waitFor();
await p.getByRole("button", { name: /photo 1 of 43$/ }).first().click();
await p.getByRole("dialog", { name: "Photo viewer" }).waitFor();

const rows = [];
for (let i = 1; i <= 43; i++) {
  await p.waitForFunction((n) => {
    const img = document.querySelector(`img[alt$="photo ${n} of 43"]`);
    return !!img && img.complete && img.naturalWidth > 0;
  }, i);
  await p.waitForTimeout(60);
  rows.push(await p.evaluate((n) => {
    const img = document.querySelector(`img[alt$="photo ${n} of 43"]`);
    const r = img.getBoundingClientRect();
    return { i: n, alt: img.getAttribute("alt"), nw: img.naturalWidth, nh: img.naturalHeight,
      x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
  }, i));
  if (i < 43) await p.keyboard.press("ArrowRight");
}
await b.close();

const four3 = (r) => Math.abs(r.nw / r.nh - 4 / 3) < 0.01;
const odd = rows.filter((r) => !four3(r));
console.log(`43 photos; ${odd.length} non-4:3 -> indices [${odd.map((r) => r.i).join(", ")}]`);
for (const r of odd) console.log(JSON.stringify(r));
console.log("--- one 4:3 for contrast ---");
console.log(JSON.stringify(rows.find(four3)));
const uniq = new Map();
for (const r of rows.filter(four3)) uniq.set(`${r.x},${r.y},${r.w},${r.h}`, (uniq.get(`${r.x},${r.y},${r.w},${r.h}`) ?? 0) + 1);
console.log("distinct 4:3 boxes:", [...uniq.entries()]);
console.log("distinct natural sizes:", [...new Set(rows.map((r) => `${r.nw}x${r.nh}`))].join(" "));
