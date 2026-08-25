/**
 * Render a generated SVG to PNG and PDF, and validate it with real text metrics.
 *
 * The estimator in lib.mjs wraps text on an assumed advance width; this is where
 * that assumption is checked against the browser's actual layout, so "no clipped
 * text" is an assertion rather than an impression. The PDF is produced from the
 * same DOM, so its text stays vector and readable at any zoom.
 */
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const [svgPath, outBase, scaleArg] = process.argv.slice(2);
const scale = Number(scaleArg ?? 2);
const svg = fs.readFileSync(svgPath, "utf8");
const w = Number(svg.match(/width="(\d+)"/)[1]);
const h = Number(svg.match(/height="(\d+)"/)[1]);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
await page.setContent(
  `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}svg{display:block}</style>${svg}`,
  { waitUntil: "load" },
);
await page.evaluate(() => document.fonts.ready);

const report = await page.evaluate(() => {
  const over = [];
  for (const t of document.querySelectorAll("text[data-maxw]")) {
    const max = Number(t.getAttribute("data-maxw"));
    const len = t.getComputedTextLength();
    if (len > max + 0.5) over.push({ text: t.textContent.slice(0, 60), len: Math.round(len), max });
  }
  // Painted position, not the local box: a rotated band label has a local
  // getBBox() that sits at negative coordinates and would false-positive here.
  const frame = document.querySelector("svg").getBoundingClientRect();
  const outside = [];
  for (const t of document.querySelectorAll("text")) {
    const b = t.getBoundingClientRect();
    if (b.left < frame.left - 1 || b.top < frame.top - 1 || b.right > frame.right + 1 || b.bottom > frame.bottom + 1)
      outside.push({ text: t.textContent.slice(0, 40), x: Math.round(b.left - frame.left), y: Math.round(b.top - frame.top), w: Math.round(b.width) });
  }
  return { over, outside };
});

await page.screenshot({ path: `${outBase}.png`, fullPage: false });
await page.pdf({
  path: `${outBase}.pdf`,
  width: `${w / 96}in`,
  height: `${h / 96}in`,
  printBackground: true,
  pageRanges: "1",
});
await browser.close();

const png = fs.statSync(`${outBase}.png`).size, pdf = fs.statSync(`${outBase}.pdf`).size;
console.log(`${path.basename(outBase)}: ${w}x${h} @${scale}x -> png ${(png / 1024).toFixed(0)}KB, pdf ${(pdf / 1024).toFixed(0)}KB`);
if (report.over.length) {
  console.log(`  TEXT OVERFLOW (${report.over.length}):`);
  for (const o of report.over) console.log(`    ${o.len} > ${o.max}  "${o.text}"`);
}
if (report.outside.length) {
  console.log(`  OUTSIDE CANVAS (${report.outside.length}):`);
  for (const o of report.outside) console.log(`    (${o.x},${o.y}) w${o.w}  "${o.text}"`);
}
if (!report.over.length && !report.outside.length) console.log("  validation: 0 overflowing runs, 0 runs outside the canvas");
else process.exitCode = 1;
