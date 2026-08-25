/** Sweep a narrow scrollY range for one baseline. node scratchpad/sweep.mjs <view> <lo> <hi> [step] */
import { chromium } from "@playwright/test";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import fs from "node:fs";
const [view, lo, hi, step] = [process.argv[2], +process.argv[3], +process.argv[4], +(process.argv[5] ?? 1)];
const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${view}.png`));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000/");
await p.addStyleTag({ content: `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}` });
await p.evaluate(() => document.fonts.ready);
await p.waitForLoadState("networkidle");
await p.evaluate(() => { document.querySelectorAll("img").forEach(i => { i.loading = "eager"; }); });
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 100)); } });
await p.waitForLoadState("networkidle");
for (let y = lo; y <= hi; y += step) {
  await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await p.waitForTimeout(40);
  const l = PNG.sync.read(await p.screenshot());
  const d = new PNG({ width: a.width, height: a.height });
  const px = pixelmatch(a.data, l.data, d.data, a.width, a.height, { threshold: 0.1 });
  console.log(y, (px / (1440 * 900) * 100).toFixed(3) + "%");
}
await b.close();
