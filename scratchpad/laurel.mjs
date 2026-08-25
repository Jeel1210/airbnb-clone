import { chromium } from "@playwright/test";
import fs from "node:fs";
import { PNG } from "pngjs";

const svg = fs.readFileSync("scratchpad/laurel.svg", "utf8");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 120, height: 60 }, deviceScaleFactor: 1 });
await p.setContent(`<body style="margin:0;background:#fff;color:#222">
 <div style="display:flex;align-items:center;padding:12px 8px">
   ${svg}<span style="transform:scaleX(-1);display:inline-flex">${svg}</span>
 </div></body>`);
await p.screenshot({ path: "scratchpad/laurel-raw.png" });
await b.close();

// Magnify 8x nearest-neighbour so the true 22px rasterisation is legible.
const src = PNG.sync.read(fs.readFileSync("scratchpad/laurel-raw.png"));
const S = 8, out = new PNG({ width: src.width * S, height: src.height * S });
for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) {
  const si = (((y / S) | 0) * src.width + ((x / S) | 0)) * 4, di = (y * out.width + x) * 4;
  out.data[di] = src.data[si]; out.data[di+1] = src.data[si+1];
  out.data[di+2] = src.data[si+2]; out.data[di+3] = 255;
}
fs.writeFileSync("scratchpad/laurel.png", PNG.sync.write(out));
