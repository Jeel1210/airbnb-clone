/** Stack baseline / local / diff crops of one region into a single PNG for inspection.
 *  node scratchpad/crop.mjs <view> <x> <y> <w> <h> [out] [scale] */
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const [view, X, Y, W, H] = [process.argv[2], ...process.argv.slice(3, 7).map(Number)];
const out = process.argv[7] ?? `scratchpad/crop.png`;
const S = Number(process.argv[8] ?? 2);

const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${view}.png`));
const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${view}.png`));
const d = new PNG({ width: a.width, height: a.height });
pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.1 });

const GAP = 6;
const panel = { w: W * S, h: H * S };
const png = new PNG({ width: panel.w, height: panel.h * 3 + GAP * 2 });
png.data.fill(0);
const srcs = [a, b, d];
for (let p = 0; p < 3; p++) {
  const src = srcs[p], oy = p * (panel.h + GAP);
  for (let y = 0; y < panel.h; y++) {
    for (let x = 0; x < panel.w; x++) {
      const sx = X + ((x / S) | 0), sy = Y + ((y / S) | 0);
      const si = (sy * src.width + sx) * 4, di = ((oy + y) * png.width + x) * 4;
      if (sx >= src.width || sy >= src.height) continue;
      png.data[di] = src.data[si]; png.data[di+1] = src.data[si+1];
      png.data[di+2] = src.data[si+2]; png.data[di+3] = 255;
    }
  }
}
fs.writeFileSync(out, PNG.sync.write(png));
console.log(`${out} — top: reference, middle: local, bottom: diff  (region ${X},${Y} ${W}x${H} @${S}x)`);
