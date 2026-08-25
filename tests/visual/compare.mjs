#!/usr/bin/env node
/**
 * Diff local captures against reference baselines with pixelmatch.
 *
 *   node tests/visual/compare.mjs [view-name ...]
 *
 * baseline: docs/reference/screenshots/<view>.png   (captured from the reference)
 * local:    tests/visual/output/<view>.png          (captured by capture.spec.ts)
 * diff:     tests/visual/output/<view>.diff.png
 *
 * Both sides must come from the fixed environment: 1440x900, DPR 1, light, animations off.
 * A dimension mismatch is an environment bug — fix that before reading any pixels.
 *
 * LOW-CONTRAST PASS (Phase 5). pixelmatch at threshold 0.1 has a blind spot that
 * matters for this design: it does not flag ANY grey lighter than about #dddddd
 * against white. Measured, one pixel each way:
 *
 *     #efefef vs #fff   t=0.1 -> 0    t=0 -> 1     (map placeholder)
 *     #f7f7f7 vs #fff   t=0.1 -> 0    t=0 -> 1     (--color-bg-muted)
 *     #f2f2f2 vs #fff   t=0.1 -> 0    t=0 -> 1     (--color-bg-control)
 *     #ebebeb vs #fff   t=0.1 -> 0    t=0 -> 1     (--color-border-hairline)
 *     #dddddd vs #fff   t=0.1 -> 1    t=0 -> 1     (--color-border-card)
 *
 * So a MISSING hairline rule, a missing muted panel, a missing disabled-control
 * fill or a missing light shadow all score exactly zero. This already bit us
 * once: a blind scroll-offset sweep for 03-listing-lower converged on ~3466,
 * where the local page showed "Where you'll be" against a baseline showing
 * Reviews — the rgb(239,239,239) map placeholder against white did not register,
 * so a whole-screen misalignment scored LOW.
 *
 * The fix is a second pass, not a different threshold: the primary number stays
 * at 0.1 so it remains comparable with every earlier report, and alongside it we
 * report the pixels that differ but are invisible to it. Those are written to
 * <view>.lowcontrast.png and clustered so the output is a place to look rather
 * than another percentage.
 */
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const BASELINE_DIR = "docs/reference/screenshots";
const OUTPUT_DIR = "tests/visual/output";
const THRESHOLD = 0.1;

/**
 * A pixel counts as a low-contrast MISS when the two images differ by at least
 * this many levels in some channel and pixelmatch at THRESHOLD did not flag it.
 * 3 is deliberately above JPEG/WebP codec noise (which is +/-1..2) and well
 * below any deliberate surface difference in this design; the smallest one that
 * matters is #f7f7f7 vs #ffffff, a delta of 8.
 */
const MISS_DELTA = 3;

/**
 * Photographic noise would swamp the low-contrast pass: JPEG/WebP recompression
 * moves most pixels of a photo by 3+ levels, which is 400k+ pixels per Lightbox
 * view and tells us nothing. The discriminator is chroma, not position: every
 * surface this pass exists to protect — page white, `--color-bg-muted`,
 * `--color-bg-control`, the hairline and card borders, the map placeholder, the
 * disabled-control fill, text antialiasing — is exactly NEUTRAL grey, while
 * photographic pixels almost never are. Requiring both images to be neutral at
 * the pixel removes 97-99.8% of the photo noise and leaves the design surfaces.
 */
const isNeutral = (data, i) =>
  Math.max(
    Math.abs(data[i] - data[i + 1]),
    Math.abs(data[i + 1] - data[i + 2]),
    Math.abs(data[i] - data[i + 2]),
  ) <= 1;

/** Cluster a boolean mask into boxes so the report names places, not counts. */
function cluster(mask, width, height, cell = 16) {
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const grid = new Int32Array(cols * rows);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x]) grid[((y / cell) | 0) * cols + ((x / cell) | 0)]++;
    }
  }
  const seen = new Uint8Array(cols * rows);
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const start = r * cols + c;
      if (seen[start] || grid[start] === 0) continue;
      const stack = [start];
      seen[start] = 1;
      let px = 0, x0 = c, x1 = c, y0 = r, y1 = r;
      while (stack.length) {
        const k = stack.pop();
        const kr = (k / cols) | 0, kc = k % cols;
        px += grid[k];
        if (kc < x0) x0 = kc;
        if (kc > x1) x1 = kc;
        if (kr < y0) y0 = kr;
        if (kr > y1) y1 = kr;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = kr + dr, nc = kc + dc;
            if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
            const n = nr * cols + nc;
            if (!seen[n] && grid[n] > 0) { seen[n] = 1; stack.push(n); }
          }
        }
      }
      out.push({ px, x: x0 * cell, y: y0 * cell, w: (x1 - x0 + 1) * cell, h: (y1 - y0 + 1) * cell });
    }
  }
  return out.sort((p, q) => q.px - p.px);
}

const views = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.existsSync(OUTPUT_DIR)
    ? fs.readdirSync(OUTPUT_DIR).filter((f) => f.endsWith(".png") && !f.endsWith(".diff.png") && !f.endsWith(".lowcontrast.png")).map((f) => f.replace(/\.png$/, ""))
    : [];

if (views.length === 0) {
  console.error("No local captures found. Run `npm run visual:capture` first.");
  process.exit(1);
}

let failed = false;

for (const view of views) {
  const basePath = path.join(BASELINE_DIR, `${view}.png`);
  const localPath = path.join(OUTPUT_DIR, `${view}.png`);

  if (!fs.existsSync(basePath)) {
    console.log(`SKIP  ${view} — no baseline at ${basePath}`);
    continue;
  }

  const a = PNG.sync.read(fs.readFileSync(basePath));
  const b = PNG.sync.read(fs.readFileSync(localPath));

  if (a.width !== b.width || a.height !== b.height) {
    console.error(`FAIL  ${view} — dimension mismatch ${a.width}x${a.height} vs ${b.width}x${b.height}; capture environment differs.`);
    failed = true;
    continue;
  }

  const diff = new PNG({ width: a.width, height: a.height });
  const mismatched = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: THRESHOLD });
  const ratio = mismatched / (a.width * a.height);
  const diffPath = path.join(OUTPUT_DIR, `${view}.diff.png`);
  fs.writeFileSync(diffPath, PNG.sync.write(diff));

  const pct = (ratio * 100).toFixed(3);
  const verdict = ratio < 0.001 ? "PASS " : ratio < 0.01 ? "WARN " : "FAIL ";
  if (verdict === "FAIL ") failed = true;
  console.log(`${verdict} ${view} — ${pct}% mismatched (${mismatched}px) → ${diffPath}`);

  // Low-contrast pass: real differences THRESHOLD cannot see.
  const mask = new Uint8Array(a.width * a.height);
  let missed = 0;
  const low = new PNG({ width: a.width, height: a.height });
  for (let i = 0, p = 0; i < a.data.length; i += 4, p++) {
    const flagged = diff.data[i] > 200 && diff.data[i + 2] < 100;
    const delta = Math.max(
      Math.abs(a.data[i] - b.data[i]),
      Math.abs(a.data[i + 1] - b.data[i + 1]),
      Math.abs(a.data[i + 2] - b.data[i + 2]),
    );
    const miss =
      !flagged && delta >= MISS_DELTA && isNeutral(a.data, i) && isNeutral(b.data, i);
    if (miss) { mask[p] = 1; missed++; }
    // Faded baseline underneath so the highlights have context.
    const fade = 255 - (255 - a.data[i]) * 0.15;
    low.data[i] = miss ? 255 : fade;
    low.data[i + 1] = miss ? 0 : fade;
    low.data[i + 2] = miss ? 255 : fade;
    low.data[i + 3] = 255;
  }
  if (missed > 0) {
    const lowPath = path.join(OUTPUT_DIR, `${view}.lowcontrast.png`);
    fs.writeFileSync(lowPath, PNG.sync.write(low));
    const boxes = cluster(mask, a.width, a.height).slice(0, 5);
    console.log(
      `      low-contrast: ${(missed / (a.width * a.height) * 100).toFixed(3)}% (${missed}px) neutral-grey differences invisible at threshold ${THRESHOLD} → ${lowPath}`,
    );
    for (const c of boxes) console.log(`        ${String(c.px).padStart(7)}px  [${c.x},${c.y},${c.w},${c.h}]`);
  } else {
    console.log(`      low-contrast: none above ${MISS_DELTA} levels`);
  }
}

process.exit(failed ? 1 : 0);
