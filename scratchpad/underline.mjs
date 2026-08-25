/** Scan the sub-nav band of a baseline (or local capture) for dark horizontal runs.
 *  node scratchpad/underline.mjs <view> [ref|loc] */
import fs from "node:fs";
import { PNG } from "pngjs";
const view = process.argv[2];
const which = process.argv[3] ?? "ref";
const file = which === "ref"
  ? `docs/reference/screenshots/${view}.png`
  : `tests/visual/output/${view}.png`;
const p = PNG.sync.read(fs.readFileSync(file));
const at = (x, y) => {
  const i = (p.width * y + x) << 2;
  return [p.data[i], p.data[i + 1], p.data[i + 2]];
};
for (let y = 0; y < 72; y++) {
  const runs = [];
  let start = -1;
  for (let x = 150; x < 500; x++) {
    const [r, g, b] = at(x, y);
    const dark = r < 140 && g < 140 && b < 140;
    if (dark && start < 0) start = x;
    if (!dark && start >= 0) { runs.push([start, x - 1, x - start]); start = -1; }
  }
  if (start >= 0) runs.push([start, 499, 500 - start]);
  const long = runs.filter((r) => r[2] >= 12);
  if (long.length) console.log(y, JSON.stringify(long), at(long[0][0] + 2, y).join(","));
}
