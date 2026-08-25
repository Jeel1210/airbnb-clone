/**
 * Real-cursor hover verification of the LOCAL build (Phase 5 §2).
 *
 * Uses page.mouse.move() — genuine CDP mouse input, which sets :hover. A
 * synthetic mouseover/pointerover DOM event would not, and was not used.
 *
 *   node scratchpad/hoverlocal.mjs
 */
import { chromium } from "playwright";
import { PNG } from "pngjs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

function stats(buf) {
  const png = PNG.sync.read(buf);
  const hist = new Map();
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    const k = `${png.data[i]},${png.data[i + 1]},${png.data[i + 2]}`;
    hist.set(k, (hist.get(k) ?? 0) + 1);
    r += png.data[i]; g += png.data[i + 1]; b += png.data[i + 2]; n++;
  }
  const [mode, count] = [...hist.entries()].sort((a, c) => c[1] - a[1])[0];
  return { mode, modePct: (count / n) * 100, mean: [r / n, g / n, b / n], lum: (0.2126 * r + 0.7152 * g + 0.0722 * b) / n };
}

const results = [];
async function probe(page, name, locator, expect) {
  const el = typeof locator === "string" ? page.locator(locator).first() : locator;
  let box = null;
  try {
    await el.scrollIntoViewIfNeeded({ timeout: 5000 });
    // <html> carries scroll-behavior: smooth; wait for the scroll to settle,
    // otherwise the box is read mid-flight.
    let prev = null;
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(120);
      const b2 = await el.boundingBox({ timeout: 5000 });
      if (prev && b2 && Math.abs(b2.y - prev.y) < 0.5) { box = b2; break; }
      prev = b2;
    }
    box ??= prev;
  } catch (e) { results.push({ name, verdict: `ERROR ${e.message.split("\n")[0]}` }); return; }
  if (box && (box.y < 0 || box.y + box.height > 900)) { results.push({ name, verdict: `OFFSCREEN y=${box.y}` }); return; }
  if (!box) { results.push({ name, verdict: "NOT FOUND" }); return; }
  const clip = { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) };
  await page.mouse.move(4, 4);
  await page.waitForTimeout(400);
  const rest = stats(await page.screenshot({ clip }));
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  await page.waitForTimeout(500);
  const hov = stats(await page.screenshot({ clip }));
  await page.mouse.move(4, 4);
  await page.waitForTimeout(400);
  const back = stats(await page.screenshot({ clip }));
  results.push({
    name, expect,
    restMode: rest.mode, hoverMode: hov.mode, recovered: back.mode === rest.mode,
    ratio: (hov.lum / rest.lum).toFixed(4),
    restLum: rest.lum.toFixed(2), hoverLum: hov.lum.toFixed(2),
  });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
await page.goto(BASE);
await page.evaluate(() => document.fonts.ready);
await page.waitForLoadState("networkidle");

await probe(page, "header globe", page.getByRole("button", { name: "Choose a language and region" }), "242,242,242 -> 235,235,235");
await probe(page, "header menu", page.getByRole("button", { name: "Main navigation menu" }), "242,242,242 -> 235,235,235");
await probe(page, "Become a host", page.getByRole("link", { name: "Become a host" }), "255 -> 247,247,247");
await probe(page, "Share", page.getByRole("button", { name: "Share" }), "255 -> 242,242,242");
await probe(page, "Save", page.getByRole("button", { name: "Save" }), "255 -> 242,242,242");
await probe(page, "hero tile 1", page.getByRole("button", { name: /^View photo \d+ of 43$/ }).first(), "x0.8975");
await probe(page, "Show all photos", page.getByRole("button", { name: "Show all photos" }), "no change");
await probe(page, "Claim", page.getByRole("button", { name: "Claim" }), "247 -> 242,242,242");
await probe(page, "Reserve (card)", page.getByRole("button", { name: "Reserve" }).last(), "no change");
await probe(page, "Reserve (sub-nav)", page.getByRole("button", { name: "Reserve" }).first(), "UNMEASURED on reference");
await probe(page, "Terms apply", page.getByRole("link", { name: /Terms apply/ }), "no change");

// Photo Tour
await page.getByRole("button", { name: "Show all photos" }).click();
await page.getByRole("dialog", { name: "Photo tour" }).waitFor();
await page.waitForTimeout(500);
const tour = page.getByRole("dialog", { name: "Photo tour" });
for (const n of ["Back to listing", "Share", "Save"]) {
  const l = tour.getByRole("button", { name: n }).first();
  if (await l.count()) await probe(page, `tour: ${n}`, l, "transparent -> 242,242,242");
}
await probe(page, "tour tile", tour.getByRole("button", { name: /photo 1 of 43$/ }).first(), "x0.9");
const rail = tour.locator(".hv-photo").last();
if (await rail.count()) await probe(page, "tour rail thumb", rail, "x0.903");

// Lightbox
await tour.getByRole("button", { name: /photo 1 of 43$/ }).first().click();
await page.getByRole("dialog", { name: "Photo viewer" }).waitFor();
await page.waitForTimeout(500);
const lb = page.getByRole("dialog", { name: "Photo viewer" });
for (const b of await lb.getByRole("button").all()) {
  const label = await b.getAttribute("aria-label");
  const dis = await b.isDisabled();
  await probe(page, `lightbox: ${label}${dis ? " (disabled)" : ""}`, b, dis ? "no change (disabled)" : "255 -> 242 or 247");
}

await browser.close();
for (const r of results) console.log(JSON.stringify(r));
