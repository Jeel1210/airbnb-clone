import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
const views = ["01-listing-top","02-listing-middle","03-listing-lower","04-photo-tour","05-lightbox-first","06-lightbox-middle","07-lightbox-last"];
for (const v of views) {
  const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${v}.png`));
  const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${v}.png`));
  const d = new PNG({ width: a.width, height: a.height });
  pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.1 });
  const neutral = (data, i) => Math.max(Math.abs(data[i]-data[i+1]), Math.abs(data[i+1]-data[i+2]), Math.abs(data[i]-data[i+2])) <= 1;
  let raw = 0, neu = 0, neuLight = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const flagged = d.data[i] > 200 && d.data[i+2] < 100;
    if (flagged) continue;
    const delta = Math.max(Math.abs(a.data[i]-b.data[i]), Math.abs(a.data[i+1]-b.data[i+1]), Math.abs(a.data[i+2]-b.data[i+2]));
    if (delta < 3) continue;
    raw++;
    if (neutral(a.data,i) && neutral(b.data,i)) { neu++; if (a.data[i] >= 200 && b.data[i] >= 200) neuLight++; }
  }
  console.log(v.padEnd(20), "raw", String(raw).padStart(7), " neutral", String(neu).padStart(7), " neutral+light", String(neuLight).padStart(7));
}
