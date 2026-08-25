import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1 });
await p.goto("http://localhost:3000");
await p.waitForLoadState("networkidle");
const l = p.getByRole("button", { name: "Reserve" });
console.log("count", await l.count());
for (const e of await l.all()) console.log(JSON.stringify(await e.textContent()), await e.boundingBox());
await b.close();
