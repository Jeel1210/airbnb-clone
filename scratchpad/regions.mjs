/**
 * Cluster a pixelmatch diff into labelled regions so a diff can be read as a
 * ranked fix list instead of a single percentage.
 *
 *   node scratchpad/regions.mjs <view> [cell] [topN]
 */
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const view = process.argv[2];
const CELL = Number(process.argv[3] ?? 8);
const TOP = Number(process.argv[4] ?? 25);

const a = PNG.sync.read(fs.readFileSync(`docs/reference/screenshots/${view}.png`));
const b = PNG.sync.read(fs.readFileSync(`tests/visual/output/${view}.png`));
const diff = new PNG({ width: a.width, height: a.height });
const total = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });

const cols = Math.ceil(a.width / CELL);
const rows = Math.ceil(a.height / CELL);
const grid = new Int32Array(cols * rows);
for (let y = 0; y < a.height; y++) {
  for (let x = 0; x < a.width; x++) {
    const i = (y * a.width + x) * 4;
    // pixelmatch paints differing pixels red/yellow, identical ones as faded grey.
    if (diff.data[i] > 200 && diff.data[i + 2] < 100) grid[(y / CELL | 0) * cols + (x / CELL | 0)]++;
  }
}

// Flood-fill occupied cells (8-connected) into clusters.
const MIN_CELL = Math.max(2, (CELL * CELL) / 16);
const seen = new Uint8Array(cols * rows);
const clusters = [];
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const start = r * cols + c;
    if (seen[start] || grid[start] < MIN_CELL) continue;
    const stack = [start];
    seen[start] = 1;
    let px = 0, x0 = c, x1 = c, y0 = r, y1 = r, cells = 0;
    while (stack.length) {
      const k = stack.pop();
      const kr = (k / cols) | 0, kc = k % cols;
      px += grid[k]; cells++;
      if (kc < x0) x0 = kc; if (kc > x1) x1 = kc;
      if (kr < y0) y0 = kr; if (kr > y1) y1 = kr;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = kr + dr, nc = kc + dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
        const n = nr * cols + nc;
        if (!seen[n] && grid[n] >= MIN_CELL) { seen[n] = 1; stack.push(n); }
      }
    }
    clusters.push({ px, cells, x: x0 * CELL, y: y0 * CELL, w: (x1 - x0 + 1) * CELL, h: (y1 - y0 + 1) * CELL });
  }
}
clusters.sort((p, q) => q.px - p.px);
const shown = clusters.slice(0, TOP);
console.log(`${view}: ${total}px (${(total / (a.width * a.height) * 100).toFixed(3)}%) in ${clusters.length} clusters`);
console.log("  px      %tot   box  x,y,w,h");
for (const c of shown) {
  console.log(`  ${String(c.px).padStart(7)}  ${(c.px / total * 100).toFixed(1).padStart(5)}%  [${c.x},${c.y},${c.w},${c.h}]`);
}
const rest = clusters.slice(TOP).reduce((s, c) => s + c.px, 0);
console.log(`  ${String(rest).padStart(7)}  ${(rest / total * 100).toFixed(1).padStart(5)}%  (${Math.max(0, clusters.length - TOP)} smaller clusters)`);
