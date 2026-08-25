/** Compare two same-size PNG captures of one region (rest vs hover) and report
 *  the changed bounding box plus the mean colour on each side inside it.
 *  node scratchpad/hdiff.mjs <rest.png> <hover.png> [tol]
 *  Captures come from Chrome's zoom action (JPEG-encoded upstream), so `tol`
 *  suppresses codec noise; only runs of genuinely different pixels survive. */
import fs from "node:fs";
import { PNG } from "pngjs";
const [A, B] = [process.argv[2], process.argv[3]];
const TOL = Number(process.argv[4] ?? 8);
const a = PNG.sync.read(fs.readFileSync(A));
const b = PNG.sync.read(fs.readFileSync(B));
if (a.width !== b.width || a.height !== b.height) { console.log("size mismatch"); process.exit(1); }
let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
let sa = [0,0,0], sb = [0,0,0];
for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
  const i = (y * a.width + x) * 4;
  const d = Math.max(Math.abs(a.data[i]-b.data[i]), Math.abs(a.data[i+1]-b.data[i+1]), Math.abs(a.data[i+2]-b.data[i+2]));
  if (d <= TOL) continue;
  n++; if (x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y;
  for (let c = 0; c < 3; c++) { sa[c]+=a.data[i+c]; sb[c]+=b.data[i+c]; }
}
const tot = a.width * a.height;
console.log(`${A.split("/").pop()} -> ${B.split("/").pop()}  ${a.width}x${a.height}`);
if (!n) { console.log(`  NO CHANGE (tol ${TOL})`); process.exit(0); }
console.log(`  changed ${n}px (${(n/tot*100).toFixed(2)}%)  bbox [${x0},${y0},${x1-x0+1},${y1-y0+1}]`);
console.log(`  mean rest  rgb(${sa.map(v=>Math.round(v/n)).join(",")})`);
console.log(`  mean hover rgb(${sb.map(v=>Math.round(v/n)).join(",")})`);
