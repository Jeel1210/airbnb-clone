import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000");
await p.waitForLoadState("networkidle");
await p.getByRole("button", { name: "Show all photos" }).click();
await p.getByRole("dialog", { name: "Photo tour" }).waitFor();
await p.waitForTimeout(300);
console.log(await p.evaluate(() => {
  const el = document.querySelector(".hv-photo");
  const a = getComputedStyle(el, "::after");
  const img = el.querySelector("img");
  return { after: { content: a.content, opacity: a.opacity, bg: a.backgroundColor, pos: a.position, w: a.width, h: a.height },
           imgOpacity: img && getComputedStyle(img).opacity,
           elBg: getComputedStyle(el).backgroundColor,
           hovered: el.matches(":hover") };
}));
await b.close();
