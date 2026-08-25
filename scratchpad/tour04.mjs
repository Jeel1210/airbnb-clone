import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import fs from "node:fs";
const base = PNG.sync.read(fs.readFileSync("docs/reference/screenshots/04-photo-tour.png"));
const b = await chromium.launch();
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
  const buf = await p.screenshot({ fullPage: false });
  const img = PNG.sync.read(buf);
  const d = new PNG({ width: img.width, height: img.height });
  const n = pixelmatch(base.data, img.data, d.data, img.width, img.height, { threshold: 0.1 });
  console.log(`hv-photo ${off ? "OFF" : "ON "}: ${n}px ${(n / (img.width * img.height) * 100).toFixed(3)}%`);
  await p.close();
}
await b.close();
