import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });

const tops = await p.evaluate(() =>
  ["photos", "amenities", "reviews", "location"].map((id) => {
    const el = document.getElementById(id);
    return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : null;
  }));
console.log("section doc tops:", JSON.stringify(tops));

const probe = async (y) => {
  await p.evaluate((yy) => window.scrollTo(0, yy), y);
  await p.waitForTimeout(60);
  return p.evaluate(() => {
    const nav = [...document.querySelectorAll("nav")].find((n) => n.textContent.includes("Photos"));
    const links = [...nav.querySelectorAll("a")];
    const cur = links.map((a) => a.getAttribute("aria-current") === "true");
    const i = cur.indexOf(true);
    const bars = links.flatMap((a) => [...a.querySelectorAll("span")]).map((s) => {
      const r = s.getBoundingClientRect();
      return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
    });
    const holder = nav.closest("div[style]")?.parentElement ?? nav.parentElement;
    const bar = nav.getBoundingClientRect();
    return {
      active: i, label: i >= 0 ? links[i].textContent.trim() : null,
      nActive: cur.filter(Boolean).length,
      bars, navTop: Math.round(bar.top),
      tabIndex: links.map((a) => a.tabIndex).join(","),
    };
  });
};

for (const y of [0, 600, 626, 627, 628, 700, 1197, 1854, 1900, 2727, 2897, 4000, 4079, 4200, 9999]) {
  const r = await probe(y);
  console.log(String(y).padStart(5), "active", r.active, (r.label ?? "-").padEnd(10), "n=" + r.nActive, "navTop", String(r.navTop).padStart(4), "tabIdx", r.tabIndex, "bar", JSON.stringify(r.bars));
}
await b.close();
