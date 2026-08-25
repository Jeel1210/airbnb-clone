import { chromium } from "playwright";
import { PNG } from "pngjs";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000");
await p.waitForLoadState("networkidle");
await p.getByRole("button", { name: "Show all photos" }).click();
await p.getByRole("dialog", { name: "Photo tour" }).waitFor();
await p.waitForTimeout(400);
const pt = [800, 460];
const read = async (tag) => {
  const png = PNG.sync.read(await p.screenshot());
  const i = (pt[1] * png.width + pt[0]) * 4;
  console.log(tag, png.data[i], png.data[i+1], png.data[i+2],
    "| anyHover:", await p.evaluate(() => [...document.querySelectorAll(".hv-photo")].filter(e => e.matches(":hover")).length));
};
await read("as-is       ");
await p.addStyleTag({ content: `.hv-photo::after{display:none!important}` });
await p.waitForTimeout(200);
await read("after hidden");
await b.close();
