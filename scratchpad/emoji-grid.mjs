import { chromium } from "@playwright/test";
import { PNG } from "pngjs";
import fs from "node:fs";
const list = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 40 * list.length, height: 40 }, deviceScaleFactor: 1 });
await p.setContent(`<style>body{margin:0;background:#fff;display:flex}
 span{width:40px;height:40px;font-size:16px;line-height:40px;text-align:center;font-family:"Apple Color Emoji"}</style>` +
  list.map((e) => `<span>${e}</span>`).join(""));
await p.evaluate(() => document.fonts.ready);
const buf = await p.screenshot();
await b.close();
const c = PNG.sync.read(buf);
const S = 10, T = 24;
const out = new PNG({ width: (T * S + 8) * list.length, height: T * S });
out.data.fill(255);
list.forEach((_, i) => {
  for (let y = 0; y < T * S; y++) for (let x = 0; x < T * S; x++) {
    const sx = i * 40 + 8 + Math.floor(x / S), sy = 8 + Math.floor(y / S);
    const si = (c.width * sy + sx) << 2, di = (out.width * y + i * (T * S + 8) + x) << 2;
    out.data[di] = c.data[si]; out.data[di+1] = c.data[si+1]; out.data[di+2] = c.data[si+2]; out.data[di+3] = 255;
  }
});
fs.writeFileSync("scratchpad/c-emoji-cand.png", PNG.sync.write(out));
console.log("ok", list.join(" "));
