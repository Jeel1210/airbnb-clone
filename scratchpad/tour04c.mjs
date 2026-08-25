import { chromium } from "playwright";
import { PNG } from "pngjs";
const b = await chromium.launch();
const out = {};
for (const mode of ["on", "off"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
  await p.goto("http://localhost:3000");
  await p.addStyleTag({ content: `*,*::before,*::after{animation:none!important;transition:none!important}` });
  if (mode === "off") await p.addStyleTag({ content: `.hv-photo::after{display:none!important}` });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForLoadState("networkidle");
  await p.getByRole("button", { name: "Show all photos" }).click();
  await p.getByRole("dialog", { name: "Photo tour" }).waitFor();
  await p.waitForTimeout(300);
  const png = PNG.sync.read(await p.screenshot({ fullPage: false }));
  const pts = [[800, 460], [900, 470], [1000, 500], [300, 200]];
  out[mode] = pts.map(([x, y]) => { const i = (y * png.width + x) * 4; return `${png.data[i]},${png.data[i+1]},${png.data[i+2]}`; });
  await p.close();
}
await b.close();
console.log("on ", out.on.join("  "));
console.log("off", out.off.join("  "));
