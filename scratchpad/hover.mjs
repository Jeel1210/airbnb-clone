/**
 * Real-cursor hover probe.
 *
 *   node scratchpad/hover.mjs <baseURL> <scenario> [outPrefix]
 *
 * Uses Playwright's mouse (CDP Input.dispatchMouseEvent), which produces a real
 * pointer position and therefore real CSS :hover — synthetic DOM events do not.
 * For every probe point it snapshots the computed style of the element under the
 * cursor (and its nearest button/a ancestor) with the cursor parked off-target,
 * then again with the cursor on it, and also pixel-diffs a clip around the point
 * so a purely visual change (shadow, child colour) cannot slip through.
 */
import { chromium } from "playwright";
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const BASE = process.argv[2];
const SCENARIO = process.argv[3] ?? "listing";
const PREFIX = process.argv[4] ?? `scratchpad/hover-${SCENARIO}`;

const PROPS = [
  "backgroundColor", "backgroundImage", "color", "borderColor", "borderWidth",
  "boxShadow", "opacity", "transform", "outlineColor", "outlineWidth",
  "textDecorationLine", "filter", "scale",
];

const SCENARIOS = {
  listing: {
    open: async () => {},
    points: [
      ["header: wordmark", 132, 44],
      ["header: search 'Anywhere'", 601, 44],
      ["header: search submit", 893, 44],
      ["header: Become a host", 1202, 44],
      ["header: globe control", 1292, 44],
      ["header: menu control", 1340, 44],
      ["Share", 1161, 138],
      ["Save", 1242, 138],
      ["hero: large cell", 440, 420],
      ["hero: small cell", 1144, 295],
      ["Show all photos", 1186, 627],
    ],
  },
  "listing-scrolled": {
    scrollY: 1206,
    open: async () => {},
    points: [
      ["reservation: Claim", 1230, 135],
      ["reservation: Terms apply", 1008, 144],
      ["reservation: guests field", 1000, 355],
      ["reservation: Reserve", 1094, 477],
      ["reservation: Report this listing", 1106, 598],
    ],
  },
  tour: {
    open: async (page) => {
      await page.getByRole("button", { name: "Show all photos" }).click();
      await page.waitForTimeout(400);
    },
    points: [
      ["tour: back control", 44, 44],
      ["tour: Share control", 1354, 44],
      ["tour: Save control", 1396, 44],
      ["tour: rail thumb", 288, 154],
      ["tour: section photo", 979, 589],
    ],
  },
  lightbox: {
    open: async (page) => {
      await page.getByRole("button", { name: "Show all photos" }).click();
      await page.waitForTimeout(300);
      await page.getByRole("button", { name: /photo 22 of 43$/ }).click();
      await page.waitForTimeout(400);
    },
    points: [
      ["lightbox: grid control", 36, 36],
      ["lightbox: close control", 1404, 36],
      ["lightbox: previous", 40, 430],
      ["lightbox: next", 1400, 430],
    ],
  },
};

const snap = (page, x, y) =>
  page.evaluate(
    ({ x, y, PROPS }) => {
      const el = document.elementFromPoint(x, y);
      if (!el) return null;
      const act = el.closest("button, a, [role=button]") ?? el;
      const read = (n) => {
        const cs = getComputedStyle(n);
        return Object.fromEntries(PROPS.map((p) => [p, cs[p]]));
      };
      return {
        tag: el.tagName.toLowerCase(),
        actTag: act.tagName.toLowerCase(),
        actLabel: act.getAttribute("aria-label") ?? act.textContent?.trim().slice(0, 30) ?? "",
        target: read(el),
        actor: read(act),
        cursor: getComputedStyle(act).cursor,
      };
    },
    { x, y, PROPS },
  );

const clip = (x, y) => ({
  x: Math.max(0, x - 60), y: Math.max(0, y - 40), width: 120, height: 80,
});

const run = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const s = SCENARIOS[SCENARIO];
  await s.open(page);
  if (s.scrollY) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), s.scrollY);
    await page.waitForTimeout(250);
  }
  // eager-decode images so a lazy load cannot masquerade as a hover change
  await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
  await page.waitForTimeout(400);

  const results = [];
  for (const [name, x, y] of s.points) {
    await page.mouse.move(5, 890);
    await page.waitForTimeout(350);
    const before = await snap(page, x, y);
    const bufA = await page.screenshot({ clip: clip(x, y) });
    await page.mouse.move(x, y, { steps: 12 });
    await page.waitForTimeout(450);
    const after = await snap(page, x, y);
    const bufB = await page.screenshot({ clip: clip(x, y) });

    const changed = [];
    if (before && after) {
      for (const which of ["target", "actor"]) {
        for (const p of PROPS) {
          if (before[which][p] !== after[which][p]) {
            changed.push(`${which}.${p}: ${before[which][p]} -> ${after[which][p]}`);
          }
        }
      }
    }
    const a = PNG.sync.read(bufA), b = PNG.sync.read(bufB);
    let px = 0;
    if (a.width === b.width && a.height === b.height) {
      const d = new PNG({ width: a.width, height: a.height });
      px = pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.06 });
      if (px > 0) fs.writeFileSync(`${PREFIX}-${name.replace(/[^a-z0-9]+/gi, "_")}.png`, PNG.sync.write(d));
    }
    results.push({ name, at: `${x},${y}`, el: before ? `${before.tag}<${before.actTag} "${before.actLabel}">` : "none",
      cursor: before?.cursor, pixelDelta: px, changed });
  }
  await browser.close();

  console.log(`\n=== ${BASE}  [${SCENARIO}] ===`);
  for (const r of results) {
    const flag = r.changed.length || r.pixelDelta > 4 ? "HOVER" : "  --  ";
    console.log(`${flag} ${r.name.padEnd(34)} @${r.at.padEnd(9)} ${r.el}  cursor=${r.cursor}  Δpx=${r.pixelDelta}`);
    for (const c of r.changed) console.log(`        ${c}`);
  }
};
run();
