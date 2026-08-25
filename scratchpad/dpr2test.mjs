import { chromium } from "@playwright/test";
import fs from "node:fs"; import { PNG } from "pngjs"; import pixelmatch from "pixelmatch";
const b = await chromium.launch();
async function shot(dsf, out, scrollY) {
  const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:dsf, colorScheme:"light" });
  await p.goto("http://localhost:3000",{waitUntil:"networkidle"});
  await p.addStyleTag({content:`*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}`});
  await p.evaluate(()=>document.fonts.ready); await p.waitForLoadState("networkidle");
  await p.mouse.move(0,0);
  await p.evaluate((y)=>window.scrollTo({top:y,behavior:"instant"}), scrollY);
  await p.waitForTimeout(200);
  const buf = await p.screenshot({ fullPage:false });
  let img = PNG.sync.read(buf);
  if (dsf === 2) {
    const o = new PNG({width:1440,height:900});
    for (let y=0;y<900;y++) for (let x=0;x<1440;x++) {
      const d=o.data, oi=(y*1440+x)*4;
      for (let c=0;c<4;c++){
        let s=0; for(let dy=0;dy<2;dy++) for(let dx=0;dx<2;dx++) s+=img.data[(((2*y+dy)*img.width)+(2*x+dx))*4+c];
        d[oi+c]=Math.round(s/4);
      }
    }
    img=o;
  }
  fs.writeFileSync(out, PNG.sync.write(img));
  await p.close();
  return img;
}
const base = PNG.sync.read(fs.readFileSync("docs/reference/screenshots/02-listing-middle.png"));
for (const dsf of [1,2]) {
  const img = await shot(dsf, `scratchpad/02-dsf${dsf}.png`, 1206);
  const d = new PNG({width:1440,height:900});
  const n = pixelmatch(base.data, img.data, d.data, 1440, 900, {threshold:0.1});
  console.log(`dsf=${dsf}  mismatch ${n}px  ${(n/(1440*900)*100).toFixed(3)}%`);
}
await b.close();
