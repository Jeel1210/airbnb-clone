/** Recover the scrollY of a baseline capture by sweeping the local page. */
import { chromium } from "@playwright/test";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import fs from "node:fs";

const views = ["02-listing-middle", "03-listing-lower"];
const base = Object.fromEntries(views.map(v =>
  [v, PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${v}.png`))]));

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/");
await p.addStyleTag({ content: `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}` });
await p.evaluate(() => document.fonts.ready);
await p.waitForLoadState("networkidle");
// Force every lazy image to decode before sweeping, or a shot mid-load scores badly.
await p.evaluate(() => { document.querySelectorAll("img").forEach(i => { i.loading = "eager"; }); });
await p.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 700) {
    window.scrollTo({ top: y, behavior: "instant" });
    await new Promise(r => setTimeout(r, 120));
  }
});
await p.waitForLoadState("networkidle");
const maxY = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);

async function score(y, view) {
  await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await p.waitForTimeout(30);
  const buf = await p.screenshot({ fullPage: false });
  const l = PNG.sync.read(buf), a = base[view];
  const d = new PNG({ width: a.width, height: a.height });
  return pixelmatch(a.data, l.data, d.data, a.width, a.height, { threshold: 0.1 });
}

for (const view of views) {
  let best = { y: 0, px: Infinity };
  for (let y = 0; y <= maxY; y += 60) {
    const px = await score(y, view);
    if (px < best.px) best = { y, px };
  }
  const lo = Math.max(0, best.y - 60), hi = Math.min(maxY, best.y + 60);
  for (let y = lo; y <= hi; y += 2) {
    const px = await score(y, view);
    if (px < best.px) best = { y, px };
  }
  console.log(`${view}: scrollY=${best.y}  ${(best.px / (1440 * 900) * 100).toFixed(3)}%`);
}
await b.close();
