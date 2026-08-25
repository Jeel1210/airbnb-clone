/** Trace the extent of a flat fill colour per row — recovers a pill's box and
 *  corner radius from a capture. node scratchpad/pillshape.mjs <png> r g b [tol] */
import fs from "node:fs"; import { PNG } from "pngjs";
const p = PNG.sync.read(fs.readFileSync(process.argv[2]));
const [R,G,B] = process.argv.slice(3,6).map(Number);
const TOL = Number(process.argv[6] ?? 2);
for (let y = 0; y < p.height; y++) {
  let lo = -1, hi = -1, n = 0;
  for (let x = 0; x < p.width; x++) {
    const i = (y*p.width+x)*4;
    if (Math.abs(p.data[i]-R)<=TOL && Math.abs(p.data[i+1]-G)<=TOL && Math.abs(p.data[i+2]-B)<=TOL) {
      if (lo < 0) lo = x; hi = x; n++;
    }
  }
  if (n > 0) console.log(`  y=${String(y).padStart(3)}  x ${String(lo).padStart(3)}..${String(hi).padStart(3)}  n=${n}`);
}
