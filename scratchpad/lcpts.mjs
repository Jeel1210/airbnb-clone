/** List the neutral-grey low-contrast misses inside a box.
 *  node scratchpad/lcpts.mjs <view> x0 y0 x1 y1 [max] */
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
const [v, x0, y0, x1, y1] = [process.argv[2], ...process.argv.slice(3, 7).map(Number)];
const MAX = Number(process.argv[7] ?? 40);
const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${v}.png`));
const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${v}.png`));
const d = new PNG({ width: a.width, height: a.height });
pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.1 });
const neutral = (t, i) => Math.max(Math.abs(t[i]-t[i+1]), Math.abs(t[i+1]-t[i+2]), Math.abs(t[i]-t[i+2])) <= 1;
const rows = new Map();
let n = 0;
for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
  const i = (y * a.width + x) * 4;
  if (d.data[i] > 200 && d.data[i+2] < 100) continue;
  const delta = Math.max(Math.abs(a.data[i]-b.data[i]), Math.abs(a.data[i+1]-b.data[i+1]), Math.abs(a.data[i+2]-b.data[i+2]));
  if (delta < 3 || !neutral(a.data,i) || !neutral(b.data,i)) continue;
  n++;
  const k = `y=${y}`;
  if (!rows.has(k)) rows.set(k, []);
  rows.get(k).push(`x${x}:${a.data[i]}->${b.data[i]}`);
}
console.log(`${n} misses in [${x0},${y0}]..[${x1},${y1}]`);
let c = 0;
for (const [k, list] of rows) { if (c++ >= MAX) break; console.log(k.padEnd(7), list.slice(0, 14).join(" "), list.length > 14 ? `(+${list.length-14})` : ""); }
