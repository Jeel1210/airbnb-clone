import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
const info = await p.evaluate(() => {
  const imgs = [...document.images];
  const last = imgs[imgs.length - 1];
  const chain = [];
  let n = last;
  while (n && n !== document.documentElement) {
    const c = getComputedStyle(n);
    chain.push({
      tag: n.tagName,
      cls: (typeof n.className === "string" ? n.className : "").slice(0, 40),
      id: n.id,
      display: c.display, visibility: c.visibility, opacity: c.opacity,
      pos: c.position, z: c.zIndex, clip: c.clipPath, overflow: c.overflow,
      ariaHidden: n.getAttribute("aria-hidden"), hidden: n.hidden,
      inert: n.hasAttribute("inert"),
      role: n.getAttribute("role"),
    });
    n = n.parentElement;
  }
  return { src: last.getAttribute("src")?.slice(0, 60), alt: last.alt, chain };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
