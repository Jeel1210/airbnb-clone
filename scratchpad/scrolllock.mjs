import { chromium } from "@playwright/test";
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto("http://localhost:3000",{waitUntil:"networkidle"});
const st=()=>p.evaluate(()=>({body:document.body.scrollTop,html:document.documentElement.scrollTop,win:window.scrollY,
  bodyOv:getComputedStyle(document.body).overflow, htmlOv:getComputedStyle(document.documentElement).overflow}));
await p.mouse.wheel(0,600); await p.waitForTimeout(400);
console.log("page scrolled to:", JSON.stringify(await st()));
await p.getByRole("button",{name:"Show all photos"}).click();
await p.getByRole("dialog",{name:"Photo tour"}).waitFor(); await p.waitForTimeout(400);
const before=await st(); console.log("tour open:", JSON.stringify(before));
await p.mouse.move(720,450); await p.mouse.wheel(0,900); await p.waitForTimeout(500);
console.log("after wheel over tour:", JSON.stringify(await st()));
await p.getByRole("button",{name:/photo 1 of 43$/}).click(); await p.waitForTimeout(400);
await p.mouse.wheel(0,900); await p.waitForTimeout(500);
console.log("after wheel over lightbox:", JSON.stringify(await st()));
await p.keyboard.press("Escape"); await p.waitForTimeout(400);
await p.keyboard.press("Escape"); await p.waitForTimeout(600);
console.log("after both closed:", JSON.stringify(await st()));
await b.close();
