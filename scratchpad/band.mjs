import fs from "node:fs"; import { PNG } from "pngjs"; import pixelmatch from "pixelmatch";
for (const v of ["01-listing-top","02-listing-middle","03-listing-lower","04-photo-tour","05-lightbox-first","06-lightbox-middle","07-lightbox-last"]) {
  const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${v}.png`));
  const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${v}.png`));
  const d = new PNG({ width: a.width, height: a.height });
  const tot = pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.1 });
  let band = 0;
  for (let y = 0; y < 7; y++) for (let x = 0; x < a.width; x++) { const i = (y*a.width+x)*4; if (d.data[i] === 255 && d.data[i+1] < 200) band++; }
  console.log(v.padEnd(20), "total", String(tot).padStart(6), "rows0-6", String(band).padStart(5), ((band/tot)*100).toFixed(1)+"% of diff");
}
