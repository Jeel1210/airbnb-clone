/** Identify which catalogued photos fill a region of a baseline capture. */
import fs from "node:fs";
import { PNG } from "pngjs";

const [view, X, Y, W, H] = [process.argv[2], ...process.argv.slice(3, 7).map(Number)];
const base = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${view}.png`));

const G = 8;
function sigFromRegion(png, x0, y0, w, h) {
  const s = [];
  for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let y = ((gy * h) / G) | 0; y < (((gy + 1) * h) / G) | 0; y++)
      for (let x = ((gx * w) / G) | 0; x < (((gx + 1) * w) / G) | 0; x++) {
        const i = ((y0 + y) * png.width + (x0 + x)) * 4;
        r += png.data[i]; g += png.data[i + 1]; b += png.data[i + 2]; n++;
      }
    s.push(r / n, g / n, b / n);
  }
  return s;
}
const target = sigFromRegion(base, X, Y, W, H);

// index -> uuid, from the authoritative photo source
const src = fs.readFileSync("src/data/photos.ts", "utf8");
const ids = [...src.matchAll(/index:\s*(\d+),[\s\S]{0,200}?id:\s*"([0-9a-f-]{36})"/g)]
  .map(m => ({ index: +m[1], id: m[2] }));

const scored = ids.map(({ index, id }) => {
  const t = PNG.sync.read(fs.readFileSync(`scratchpad/thumbs/${id}.png`));
  // Centre-crop the thumbnail to the region's aspect ratio, matching object-fit: cover.
  const ar = W / H;
  let cw = t.width, ch = Math.round(t.width / ar);
  if (ch > t.height) { ch = t.height; cw = Math.round(t.height * ar); }
  const sig = sigFromRegion(t, ((t.width - cw) / 2) | 0, ((t.height - ch) / 2) | 0, cw, ch);
  let d = 0;
  for (let i = 0; i < sig.length; i++) d += (sig[i] - target[i]) ** 2;
  return { index, id, d: Math.sqrt(d / sig.length) };
}).sort((a, b) => a.d - b.d);

for (const s of scored.slice(0, 4)) console.log(`  photo ${String(s.index).padStart(2)}  dist ${s.d.toFixed(1)}  ${s.id}`);
