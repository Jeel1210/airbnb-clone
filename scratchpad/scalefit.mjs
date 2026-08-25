/** Recover the scale factor between two captures of the same element by
 *  resampling the rest image about a centre and scoring against the hover image.
 *  node scratchpad/scalefit.mjs <rest.png> <hover.png> <cx> <cy> [lo] [hi] [step]
 *  cx,cy are the transform origin in REGION pixel coordinates. */
import fs from "node:fs"; import { PNG } from "pngjs";
const rest = PNG.sync.read(fs.readFileSync(process.argv[2]));
const hov  = PNG.sync.read(fs.readFileSync(process.argv[3]));
const [cx, cy] = [Number(process.argv[4]), Number(process.argv[5])];
const lo = Number(process.argv[6] ?? 1.0), hi = Number(process.argv[7] ?? 1.15), step = Number(process.argv[8] ?? 0.002);
const W = rest.width, H = rest.height;
// Skip the drawn mouse cursor: ignore a generous box around the centre.
const skip = (x, y) => Math.abs(x - cx) < 60 && y > cy - 10 && y < cy + 90;
const score = (s) => {
  let sum = 0, n = 0;
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) {
    if (skip(x, y)) continue;
    const sx = Math.round(cx + (x - cx) / s), sy = Math.round(cy + (y - cy) / s);
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const i = (sy * W + sx) * 4, j = (y * W + x) * 4;
    for (let c = 0; c < 3; c++) { const d = rest.data[i+c] - hov.data[j+c]; sum += d * d; }
    n += 3;
  }
  return sum / n;
};
let best = null;
for (let s = lo; s <= hi + 1e-9; s += step) {
  const v = score(s);
  if (!best || v < best.v) best = { s: +s.toFixed(4), v };
}
console.log(`best scale ${best.s}  (mean sq err ${best.v.toFixed(1)})`);
for (const s of [1.0, 1.02, 1.04, 1.05, 1.06, 1.08, 1.1]) console.log(`  s=${s.toFixed(3)}  mse ${score(s).toFixed(1)}`);
