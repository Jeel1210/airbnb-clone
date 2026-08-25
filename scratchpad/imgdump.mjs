/** List every image the local listing page renders, in DOM order. */
import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
const list = await p.evaluate(() =>
  [...document.images].map((i) => {
    const u = new URL(i.currentSrc || i.src, location.href);
    const raw = u.searchParams.get("url") || u.pathname;
    return decodeURIComponent(raw).split("/").pop();
  }),
);
console.log(list.length, JSON.stringify(list));
await b.close();
