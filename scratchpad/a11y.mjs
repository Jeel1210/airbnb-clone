import { chromium } from "@playwright/test";
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1440,height:900}, deviceScaleFactor:1 });
const errs=[]; p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
await p.goto("http://localhost:3000",{waitUntil:"networkidle"});
const desc = () => p.evaluate(() => {
  const a=document.activeElement; if(!a) return "none";
  return `${a.tagName.toLowerCase()}${a.getAttribute("aria-label")?`[${a.getAttribute("aria-label")}]`:""}:${(a.textContent||"").trim().slice(0,34)}`;
});
const ring = () => p.evaluate(()=>{const cs=getComputedStyle(document.activeElement);
  return `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} off:${cs.outlineOffset}`;});

console.log("=== LISTING: first 14 tab stops (order + focus ring) ===");
for(let i=0;i<14;i++){ await p.keyboard.press("Tab"); console.log(String(i+1).padStart(2), (await desc()).padEnd(52), await ring()); }

console.log("\n=== LISTING: semantics ===");
console.log(await p.evaluate(()=>{
  const q=(s)=>[...document.querySelectorAll(s)];
  const imgs=q("img");
  const noAlt=imgs.filter(i=>i.getAttribute("alt")===null);
  const emptyAlt=imgs.filter(i=>i.getAttribute("alt")==="");
  const clickableDivs=q('div[onclick], div[role="button"], span[role="button"]');
  const btns=q("button");
  const unlabelled=btns.filter(x=>!(x.getAttribute("aria-label")||x.textContent.trim()));
  const links=q("a").filter(a=>!(a.getAttribute("aria-label")||a.textContent.trim()));
  const h=q("h1,h2,h3,h4").map(x=>x.tagName+":"+x.textContent.trim().slice(0,30));
  return JSON.stringify({images:imgs.length,missingAlt:noAlt.length,emptyAlt:emptyAlt.length,
    buttons:btns.length,unlabelledButtons:unlabelled.map(x=>x.outerHTML.slice(0,60)),
    unlabelledLinks:links.length, clickableNonButtons:clickableDivs.length,
    landmarks:q("header,nav,main,footer,section[aria-label],aside").map(x=>x.tagName.toLowerCase()),
    headings:h},null,1);
}));

console.log("\n=== PHOTO TOUR ===");
await p.getByRole("button",{name:"Show all photos"}).click();
await p.getByRole("dialog",{name:"Photo tour"}).waitFor();
console.log("dialog attrs:", await p.evaluate(()=>{const d=document.querySelector('[role=dialog][aria-label="Photo tour"]');
  return JSON.stringify({role:d.getAttribute("role"),modal:d.getAttribute("aria-modal"),label:d.getAttribute("aria-label")});}));
console.log("focus on open:", await desc());
console.log("body scroll lock:", await p.evaluate(()=>{const cs=getComputedStyle(document.body);
  return JSON.stringify({overflow:cs.overflow, position:cs.position, paddingRight:cs.paddingRight, scrollY:window.scrollY});}));
// focus trap: tab 60 times, assert we never leave the dialog
let escaped=0, seen=new Set();
for(let i=0;i<60;i++){ await p.keyboard.press("Tab");
  const inside=await p.evaluate(()=>!!document.activeElement.closest('[role=dialog][aria-label="Photo tour"]'));
  if(!inside) escaped++; seen.add(await desc()); }
console.log(`focus trap: ${escaped} escapes in 60 Tabs; ${seen.size} distinct stops`);
let esc2=0;
for(let i=0;i<8;i++){ await p.keyboard.press("Shift+Tab");
  if(!(await p.evaluate(()=>!!document.activeElement.closest('[role=dialog][aria-label="Photo tour"]')))) esc2++; }
console.log("shift+tab escapes in 8:", esc2);

console.log("\n=== LIGHTBOX ===");
await p.getByRole("button",{name:/photo 1 of 43$/}).click();
await p.getByRole("dialog",{name:"Photo viewer"}).waitFor();
console.log("focus on open:", await desc());
console.log("body scroll lock:", await p.evaluate(()=>getComputedStyle(document.body).overflow));
console.log("live region:", await p.evaluate(()=>{const l=document.querySelector('[aria-live]');
  return l?`${l.getAttribute("aria-live")} "${l.textContent.trim()}"`:"none";}));
let e3=0; const stops=[];
for(let i=0;i<10;i++){ await p.keyboard.press("Tab");
  if(!(await p.evaluate(()=>!!document.activeElement.closest('[role=dialog][aria-label="Photo viewer"]')))) e3++;
  stops.push(await desc()); }
console.log(`focus trap: ${e3} escapes in 10 Tabs`); console.log("stops:", [...new Set(stops)].join(" | "));
console.log("disabled prev focusable?", await p.evaluate(()=>{const b=document.querySelector('[aria-label="Previous photo"]');
  return JSON.stringify({disabled:b.disabled, ariaDisabled:b.getAttribute("aria-disabled"), tabIndex:b.tabIndex});}));
await p.keyboard.press("Escape"); await p.waitForTimeout(400);
console.log("after Esc 1 — tour open:", await p.getByRole("dialog",{name:"Photo tour"}).isVisible(), "focus:", await desc());
await p.keyboard.press("Escape"); await p.waitForTimeout(400);
console.log("after Esc 2 — focus:", await desc(), "| body overflow:", await p.evaluate(()=>getComputedStyle(document.body).overflow));
console.log("\nconsole errors:", errs.length, errs.slice(0,5));
await b.close();
