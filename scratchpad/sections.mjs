import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });

const txt = (s) => p.locator(s).first().innerText().catch(() => null);

// --- MEET YOUR HOST -----------------------------------------------------
const host = await p.evaluate(() => {
  const h2 = [...document.querySelectorAll("h2")].find((h) => h.textContent.trim() === "Meet your host");
  const sec = h2.closest("section");
  const imgs = [...sec.querySelectorAll("img")].map((i) => {
    const r = i.getBoundingClientRect();
    const m = decodeURIComponent(i.getAttribute("src") || "").match(/\/images\/(.+?\.(jpe?g|png|webp))/);
    return `${m ? m[1] : i.getAttribute("src")}@${Math.round(r.width)}x${Math.round(r.height)}`;
  });
  const initials = [...sec.querySelectorAll("li > span[aria-hidden]")].map((s) => s.textContent.trim() + ":" + getComputedStyle(s).color);
  const dl = sec.querySelector("dl");
  return {
    text: sec.innerText.replace(/\n+/g, " | "),
    imgs, initials,
    dlPadLeft: getComputedStyle(dl).paddingLeft,
    coHosts: sec.querySelectorAll("ul li").length,
    svgs: sec.querySelectorAll("svg").length,
    button: sec.querySelector("button")?.textContent.trim(),
  };
});
console.log("=== MEET YOUR HOST");
console.log(host.text);
console.log("imgs:", host.imgs.join(" "));
console.log("initial avatars:", host.initials.join(" "), "| dl padding-left:", host.dlPadLeft, "| li count:", host.coHosts, "| svgs:", host.svgs, "| button:", host.button);

// --- MORE STAYS NEARBY --------------------------------------------------
const stays = await p.evaluate(() => {
  const h2 = [...document.querySelectorAll("h2")].find((h) => /More stays/i.test(h.textContent));
  if (!h2) return null;
  const sec = h2.closest("section") ?? h2.parentElement;
  const cards = [...sec.querySelectorAll("a,li,article")].filter((n) => n.querySelector("img"));
  return {
    heading: h2.textContent.trim(),
    cardCount: cards.length,
    firstCard: cards[0] ? cards[0].innerText.replace(/\n+/g, " / ") : null,
    cardBox: cards[0] ? (({ width, height }) => [Math.round(width), Math.round(height)])(cards[0].getBoundingClientRect()) : null,
    imgRadius: cards[0] ? getComputedStyle(cards[0].querySelector("img")).borderRadius : null,
    hearts: sec.innerHTML.match(/heart/gi)?.length ?? 0,
    indicator: [...sec.querySelectorAll("*")].map((n) => n.childElementCount === 0 ? n.textContent.trim() : "").filter((t) => /^\d+\s*\/\s*\d+$/.test(t)),
    buttons: [...sec.querySelectorAll("button")].map((btn) => `${btn.getAttribute("aria-label") ?? btn.textContent.trim()}${btn.disabled ? "[disabled]" : ""}`),
  };
});
console.log("\n=== MORE STAYS NEARBY");
console.log(JSON.stringify(stays, null, 1));

// --- LOCATION ------------------------------------------------------------
const loc = await p.evaluate(() => {
  const sec = document.getElementById("location");
  const map = sec.querySelector('[role="img"]');
  const r = map.getBoundingClientRect();
  const cs = getComputedStyle(map);
  return {
    text: sec.innerText.replace(/\n+/g, " | ").slice(0, 400),
    mapLabel: map.getAttribute("aria-label"),
    mapBox: [Math.round(r.width), Math.round(r.height)],
    radius: cs.borderRadius, overflow: cs.overflow, bg: cs.backgroundColor,
    controls: [...map.querySelectorAll("button")].map((btn) => btn.getAttribute("aria-label") ?? btn.textContent.trim()),
    layers: map.children.length,
    marker: (() => { const m = [...map.querySelectorAll("span,div")].find((n) => Math.round(n.getBoundingClientRect().width) === 56); const q = m?.getBoundingClientRect(); return q ? [Math.round(q.x - r.x), Math.round(q.y - r.y), Math.round(q.width), Math.round(q.height)] : null; })(),
    showMore: sec.querySelector("button:last-of-type")?.textContent.trim(),
  };
});
console.log("\n=== LOCATION");
console.log(JSON.stringify(loc, null, 1));
await b.close();
