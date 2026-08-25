import fs from "node:fs"; import { PNG } from "pngjs";
const which = process.argv[2] ?? "ref";
const v = "02-listing-middle";
const p = PNG.sync.read(fs.readFileSync(which === "ref" ? `docs/reference/screenshots/${v}.png` : `tests/visual/output/${v}.png`));
// column ink profile for the two text rows of the price block
for (const [label, y0, y1] of [["line1", 16, 32], ["line2", 33, 52]]) {
  const cols = [];
  for (let x = 1000; x < 1200; x++) {
    let ink = 0, top = 99, bot = -1;
    for (let y = y0; y <= y1; y++) {
      const i = (y * p.width + x) * 4;
      if (p.data[i] < 170) { ink++; if (y < top) top = y; if (y > bot) bot = y; }
    }
    cols.push(ink ? { x, ink, top, bot } : null);
  }
  const runs = [];
  let cur = null;
  for (const c of cols) {
    if (c) { if (!cur) cur = { x0: c.x, x1: c.x, top: c.top, bot: c.bot }; else { cur.x1 = c.x; cur.top = Math.min(cur.top, c.top); cur.bot = Math.max(cur.bot, c.bot); } }
    else if (cur) { runs.push(cur); cur = null; }
  }
  if (cur) runs.push(cur);
  console.log(which, label, runs.map(r => `${r.x0}-${r.x1}(w${r.x1-r.x0+1},y${r.top}-${r.bot})`).join(" "));
}
