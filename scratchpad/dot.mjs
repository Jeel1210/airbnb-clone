import fs from "node:fs"; import { PNG } from "pngjs";
const v = "02-listing-middle";
const ref = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${v}.png`));
const loc = PNG.sync.read(fs.readFileSync(`tests/visual/output/${v}.png`));
const box = (p, x0, x1, y0, y1, label) => {
  const rows = [];
  for (let y = y0; y <= y1; y++) {
    let s = "";
    for (let x = x0; x <= x1; x++) { const i = (y*p.width+x)*4; const g = p.data[i]; s += g > 245 ? "." : g > 200 ? "-" : g > 140 ? "+" : "#"; }
    rows.push(String(y).padStart(3) + " " + s);
  }
  console.log(label); console.log(rows.join("\n"));
};
box(ref, 1096, 1105, 37, 48, "REF middot (x1096-1105)");
box(loc, 1072, 1082, 35, 47, "LOC dot (x1072-1082)");
box(ref, 1056, 1069, 36, 48, "REF star (x1056-1069)");
