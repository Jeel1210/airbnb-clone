import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
await p.getByRole("button", { name: "Show all photos" }).first().click();
await p.waitForTimeout(500);
await p.addStyleTag({content:"*,*::before,*::after{animation:none!important;transition:none!important}"});
await p.getByRole("button", { name: /photo 1 of 43$/ }).click();
await p.waitForTimeout(700);
await p.mouse.move(0, 0);
for (const name of ["Previous photo", "Next photo"]) {
  const el = p.getByRole("button", { name });
  const box = await el.boundingBox();
  const info = await el.evaluate((n) => {
    const cs = getComputedStyle(n);
    const r = n.getBoundingClientRect();
    const pr = n.parentElement.getBoundingClientRect();
    const pcs = getComputedStyle(n.parentElement);
    return {
      rect: [r.x, r.y, r.width, r.height],
      parentRect: [pr.x, pr.y, pr.width, pr.height],
      parentTop: pcs.top,
      transform: cs.transform,
      border: cs.border,
      opacity: cs.opacity,
      bg: cs.backgroundColor,
      disabled: n.disabled,
    };
  });
  console.log(name, JSON.stringify({ box, ...info }, null, 1));
}
await b.close();
