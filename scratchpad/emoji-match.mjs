/** Identify the reference review-tag emoji by rendering candidates locally and
 *  scoring them against the 03 baseline tiles. Measurement only — no reference code. */
import { chromium } from "@playwright/test";
import { PNG } from "pngjs";
import fs from "node:fs";

const CANDIDATES = ("🛋️ ✅ 🛁 🛀 🪣 🧺 🎁 🧴 🧼 🧽 🧻 🖼️ 🪞 🚿 🧖 ♨️ 🏺 🪥 🧹 🧯 🛢️ 🪟 🌸 💐 🕯️ 📸 🗝️ 🔑 🏠 🛏️ 🚪 🪴 🌿 🍽️ ☕ 🥂 🎨 🧳 🗺️ 📍 ⭐ 💎 🏊 🌊 🌴 🧊 🪑 🖥️ 📺 🧯 🚰 🫧 🪒 🧴 🎀 🌷 🏵️ 🪅 🥇 🏆 🔔 📷 🖌️ 🪆 🧸 🛎️ 🗄️ 🪟 🧯 🥤 🍵 🫖 🪔 🕰️ 🪩 🎐 🧿 🪟").split(/\s+/);

const size = Number(process.argv[2] ?? 16);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 900, height: 40 * CANDIDATES.length + 40 }, deviceScaleFactor: 2 });
await p.setContent(`<style>body{margin:0;background:#fff}
 div{height:40px;font-size:${size}px;line-height:40px;padding-left:10px;font-family:"Apple Color Emoji"}</style>` +
  CANDIDATES.map((e) => `<div>${e}</div>`).join(""));
await p.evaluate(() => document.fonts.ready);
const buf = await p.screenshot();
await b.close();
const raw = PNG.sync.read(buf);
// The reference baselines were captured at DPR 2 and stored at DPR 1, so box-downsample
// the DPR-2 candidate render the same way before comparing.
const cand = new PNG({ width: raw.width / 2, height: raw.height / 2 });
for (let y = 0; y < cand.height; y++) for (let x = 0; x < cand.width; x++) {
  const d = (cand.width * y + x) << 2;
  for (let c = 0; c < 3; c++) {
    let s = 0;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) s += raw.data[((raw.width * (2 * y + j) + 2 * x + i) << 2) + c];
    cand.data[d + c] = Math.round(s / 4);
  }
  cand.data[d + 3] = 255;
}
const ref = PNG.sync.read(fs.readFileSync("docs/reference/screenshots/03-listing-lower.png"));

const TILE = 24;
const lefts = [160, 307, 459, 600, 755, 917, 1081, 1238];
const names = ["Comfort", "Accuracy", "Hot tub", "Condition", "Hospitality", "Cleanliness", "Amenities", "Decor"];

const grab = (png, x0, y0) => {
  const t = new Float64Array(TILE * TILE * 3);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const s = (png.width * (y0 + y) + x0 + x) << 2, d = (y * TILE + x) * 3;
    t[d] = png.data[s]; t[d + 1] = png.data[s + 1]; t[d + 2] = png.data[s + 2];
  }
  return t;
};
const ssd = (a, c) => { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - c[i]; s += d * d; } return s; };

lefts.forEach((L, i) => {
  const target = grab(ref, L + 14, 386);
  const scored = CANDIDATES.map((e, j) => {
    let best = Infinity;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const s = ssd(target, grab(cand, 10 + dx, j * 40 + 8 + dy));
      if (s < best) best = s;
    }
    return { e, best };
  }).sort((a, c) => a.best - c.best).slice(0, 4);
  console.log(names[i].padEnd(13), scored.map((s) => `${s.e} ${Math.round(s.best / 1000)}k`).join("   "));
});
