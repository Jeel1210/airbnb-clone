/** Dump every leaf text element of the local listing page: text -> geometry.
 *  Written for the Phase 11 global sizing audit. */
import fs from "node:fs";
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
await p.evaluate(() => window.scrollTo(0, 0));
const data = await p.evaluate(() => {
  const out = {};
  for (const el of document.querySelectorAll("body *")) {
    if (el.children.length) continue;
    const t = (el.textContent || "").trim().replace(/\s+/g, " ");
    if (!t || t.length > 60) continue;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const c = getComputedStyle(el);
    if (out[t]) continue;
    out[t] = [
      Math.round((r.x - 160) * 10) / 10,
      Math.round((r.y + scrollY) * 10) / 10,
      Math.round(r.width * 10) / 10,
      Math.round(r.height * 10) / 10,
      parseFloat(c.fontSize),
      parseInt(c.fontWeight),
      Math.round(parseFloat(c.lineHeight) * 10) / 10 || 0,
    ];
  }
  return out;
});
fs.writeFileSync("scratchpad/leaf-local.json", JSON.stringify(data));
console.log(Object.keys(data).length, "entries");
await b.close();
