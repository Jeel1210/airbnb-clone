/** Dump the local sub-nav active-indicator geometry at a list of scroll offsets. */
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
for (const y of [0, 600, 628, 1197, 1800, 1930, 2400, 2897, 3500, 4150, 4300, 5000]) {
  await p.evaluate((v) => window.scrollTo(0, v), y);
  await p.waitForTimeout(120);
  const out = await p.evaluate(() => {
    const nav = [...document.querySelectorAll("nav")].find((n) => n.textContent.includes("Photos"));
    const items = [...nav.children];
    const act = items.findIndex((a) => a.getAttribute("aria-current"));
    const bar = items[act]?.querySelector("span");
    const r = bar?.getBoundingClientRect();
    const ids = ["photos", "amenities", "reviews", "location"].map((id) => {
      const el = document.getElementById(id);
      return el ? Math.round(el.getBoundingClientRect().top + scrollY) : null;
    });
    return { act, label: items[act]?.textContent, bar: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, ids };
  });
  console.log(y, JSON.stringify(out));
}
await b.close();
