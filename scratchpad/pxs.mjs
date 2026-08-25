/** Print pixel values at given x,y points in a PNG. node scratchpad/pxs.mjs <png> x,y x,y ... */
import fs from "node:fs"; import { PNG } from "pngjs";
const p = PNG.sync.read(fs.readFileSync(process.argv[2]));
for (const arg of process.argv.slice(3)) {
  const [x, y] = arg.split(",").map(Number);
  const i = (y * p.width + x) * 4;
  console.log(`  (${x},${y}) rgb(${p.data[i]},${p.data[i+1]},${p.data[i+2]})`);
}
