/** Recover the 2D translation between two captures of the same element.
 *  node scratchpad/shiftfit.mjs <a.png> <b.png> [range] */
import fs from "node:fs"; import { PNG } from "pngjs";
const a = PNG.sync.read(fs.readFileSync(process.argv[2]));
const b = PNG.sync.read(fs.readFileSync(process.argv[3]));
const R = Number(process.argv[4] ?? 24);
const W = a.width, H = a.height;
const score = (dx, dy) => {
  let s = 0, n = 0;
  for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) {
    const i = ((y + dy) * W + (x + dx)) * 4, j = (y * W + x) * 4;
    for (let c = 0; c < 3; c++) { const d = a.data[i+c] - b.data[j+c]; s += d * d; }
    n += 3;
  }
  return s / n;
};
let best = null;
for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
  const v = score(dx, dy);
  if (!best || v < best.v) best = { dx, dy, v };
}
console.log(`best shift dx=${best.dx} dy=${best.dy}  mse ${best.v.toFixed(1)}   (identity mse ${score(0,0).toFixed(1)})`);
