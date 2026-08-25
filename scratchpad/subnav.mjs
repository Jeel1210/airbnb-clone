/** Phase 5 §4 — sub-nav threshold, instantaneous scrolling.
 *  node scratchpad/subnav.mjs */
import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await p.goto(process.env.BASE_URL ?? "http://localhost:3000");
await p.evaluate(() => document.fonts.ready);
await p.waitForLoadState("networkidle");

const read = () => p.evaluate(() => {
  const el = [...document.querySelectorAll("div")].find((d) => {
    const s = getComputedStyle(d);
    return s.position === "fixed" && d.getBoundingClientRect().height === 67 && s.zIndex === "45";
  });
  const s = getComputedStyle(el);
  return { scrollY: window.scrollY, transform: s.transform, opacity: s.opacity,
    borderBottom: s.borderBottomWidth + " " + s.borderBottomStyle + " " + s.borderBottomColor,
    zIndex: s.zIndex, height: el.getBoundingClientRect().height, width: el.getBoundingClientRect().width,
    ariaHidden: el.getAttribute("aria-hidden"), transition: s.transitionDuration,
    tabbable: [...el.querySelectorAll("a,button")].every((n) => n.tabIndex === (s.opacity === "1" ? 0 : -1)) };
});

for (const y of [0, 626, 627, 628, 629, 700, 628, 627, 626]) {
  await p.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
  await p.waitForTimeout(500); // let the 0.25s transition finish
  const r = await read();
  console.log(`y=${String(y).padStart(4)} -> ${JSON.stringify(r)}`);
}

// Flicker / oscillation: sample every animation frame while crossing the
// threshold repeatedly, and count state changes.
await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
await p.waitForTimeout(400);
const flick = await p.evaluate(async () => {
  const el = [...document.querySelectorAll("div")].find((d) => {
    const s = getComputedStyle(d);
    return s.position === "fixed" && d.getBoundingClientRect().height === 67 && s.zIndex === "45";
  });
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const bad = [];
  let settleFrames = 0;
  // Cross the threshold 30 times in both directions.
  for (let i = 0; i < 60; i++) {
    const y = i % 2 ? 628 : 627;
    window.scrollTo({ top: y, behavior: "instant" });
    // Let React commit, then require the state to be STABLE for 3 frames — an
    // oscillating implementation would keep flipping here.
    let f = 0;
    for (; f < 10; f++) {
      await frame();
      if (el.getAttribute("aria-hidden") === (y >= 628 ? "false" : "true")) break;
    }
    settleFrames = Math.max(settleFrames, f + 1);
    const states = [];
    for (let k = 0; k < 3; k++) { await frame(); states.push(el.getAttribute("aria-hidden")); }
    const want = y >= 628 ? "false" : "true";
    if (states.some((v) => v !== want)) bad.push(`y=${y} -> ${states.join(",")} (want ${want})`);
  }
  return { crossings: 60, wrongAfterSettle: bad.length, examples: bad.slice(0, 5), worstSettleFrames: settleFrames };
});
console.log("frame-by-frame across the threshold:", JSON.stringify(flick));
await b.close();
