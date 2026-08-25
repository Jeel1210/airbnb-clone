/** Find the non-white bounding box inside the Lightbox image band (y 88..812). */
import fs from "node:fs";
import { PNG } from "pngjs";
const band = { y0: 88, y1: 812 };
function box(p) {
  const png = PNG.sync.read(fs.readFileSync(p));
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = band.y0; y < band.y1; y++) for (let x = 80; x < png.width - 80; x++) {
    const i = (y * png.width + x) * 4;
    const nonWhite = png.data[i] < 246 || png.data[i+1] < 246 || png.data[i+2] < 246;
    if (nonWhite) { if (x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  }
  return { x: x0, y: y0, w: x1-x0+1, h: y1-y0+1, right: x1+1, bottom: y1+1 };
}
for (const v of ["05-lightbox-first","06-lightbox-middle","07-lightbox-last"]) {
  const r = box(`docs/reference/screenshots/${v}.png`);
  const l = box(`tests/visual/output/${v}.png`);
  console.log(v);
  console.log(`  ref   x=${r.x} y=${r.y} w=${r.w} h=${r.h} right=${r.right} bottom=${r.bottom}`);
  console.log(`  local x=${l.x} y=${l.y} w=${l.w} h=${l.h} right=${l.right} bottom=${l.bottom}`);
  console.log(`  delta dx=${l.x-r.x} dy=${l.y-r.y} dw=${l.w-r.w} dh=${l.h-r.h}`);
}
