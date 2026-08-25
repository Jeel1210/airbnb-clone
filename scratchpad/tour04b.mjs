import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import fs from "node:fs";
const b = await chromium.launch();
const shots = {};
for (const off of [false, true]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
  await p.goto("http://localhost:3000");
  await p.addStyleTag({ content: `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}` });
  if (off) await p.addStyleTag({ content: `.hv-photo::after{display:none!important}` });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForLoadState("networkidle");
  await p.getByRole("button", { name: "Show all photos" }).click();
  await p.getByRole("dialog", { name: "Photo tour" }).waitFor();
  await p.waitForTimeout(300);
  shots[off ? "off" : "on"] = PNG.sync.read(await p.screenshot({ fullPage: false }));
  await p.close();
}
await b.close();
const { on, off } = shots;
const d = new PNG({ width: on.width, height: on.height });
const n = pixelmatch(off.data, on.data, d.data, on.width, on.height, { threshold: 0 });
fs.writeFileSync("scratchpad/tour04-onoff.diff.png", PNG.sync.write(d));
console.log(`ON vs OFF: ${n}px`);
// bounding boxes of change, by 8px grid
const CELL = 16, cols = Math.ceil(on.width / CELL);
const grid = new Map();
for (let y = 0; y < on.height; y++) for (let x = 0; x < on.width; x++) {
  const i = (y * on.width + x) * 4;
  if (d.data[i] > 200 && d.data[i + 2] < 100) {
    const k = `${(y / CELL | 0)},${(x / CELL | 0)}`;
    grid.set(k, (grid.get(k) ?? 0) + 1);
  }
}
const top = [...grid.entries()].sort((a, c) => c[1] - a[1]).slice(0, 15);
console.log(top.map(([k, v]) => { const [r, c] = k.split(","); return `(${c * CELL},${r * CELL}) ${v}px`; }).join("  "));
