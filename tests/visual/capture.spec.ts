import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "tests/visual/output");

type Page = import("@playwright/test").Page;

/**
 * Views to capture, named to match their baseline in docs/reference/screenshots.
 *
 * The Phase 1 baselines are VIEWPORT captures at 1440x900 (not full-page), taken
 * at a known scroll offset, so `fullPage` is false and `scrollY` drives the shot.
 * A full-page capture here would produce a dimension mismatch against every
 * baseline and compare.mjs would (correctly) refuse to diff it.
 *
 * Phase 4 adds the overlay states by giving a view an `open` step.
 */
const VIEWS: Array<{
  name: string;
  path: string;
  scrollY?: number;
  open?: (page: Page) => Promise<void>;
}> = [
  { name: "01-listing-top", path: "/", scrollY: 0 },
  // The Phase 1 baselines recorded no scroll offset for these two. Recovered in
  // Phase 5 by sweeping the local page against each baseline and taking the
  // best-matching offset (scratchpad/sweep.mjs).
  //
  // 03 needed anchoring rather than sweeping: a blind sweep converged on ~3466,
  // where the local page showed "Where you'll be" against a baseline showing
  // Reviews. pixelmatch at threshold 0.1 does not register the rgb(239,239,239)
  // map placeholder against white, so a whole-screen misalignment scored *low*.
  // The offset here comes from element geometry instead — the topic-chip rail's
  // top border sits at baseline y 374.5 — and was then refined by a +/-8px
  // sweep around it.
  //
  // Phase 10 re-derivation. Those offsets were fitted to the pre-Phase-10
  // layout, so once the Overview / calendar / Reviews height errors were
  // corrected they no longer aligned anything — 02 got *worse* (5.054% ->
  // 6.632%) on correct fixes. 02's new offset was derived twice and both
  // agree on 1197: by geometry (the sleeping-arrangement grid moved to doc
  // 1553.4 and sits at baseline row 356; the divider above it, doc 1470.9,
  // sits at baseline row 273.5 — 1197.4 either way) and by a fresh sweep,
  // which has a sharp minimum there (2.944%).
  //
  // 03's Phase 5 offset was simply wrong, and its own comment above says why a
  // sweep could not be trusted: the view is sparse text on white, so a totally
  // misaligned screen still scores low and the curve is flat. Anchored instead
  // on content — the baseline shows the sub-nav, the guest-favourite blurb, the
  // ratings grid, the topic chips and the first four review cards, and "How
  // reviews work" (doc 3029.2) sits at baseline row 130.2 — then refined by
  // sweep, which now has a sharp minimum: 2.937% at 2899 against 4.62% at 2368.
  //
  // 03 moved again to 2897 after the ratings-grid histogram was corrected: that
  // column was 2.2px too long, so everything below it in the document shifted
  // up by the same amount. Re-swept over +/-8px, sharp minimum 2.732% at 2897.
  { name: "02-listing-middle", path: "/", scrollY: 1197 },
  { name: "03-listing-lower", path: "/", scrollY: 2897 },
  {
    name: "04-photo-tour",
    path: "/",
    open: async (page) => {
      await page.getByRole("button", { name: "Show all photos" }).click();
      await page.getByRole("dialog", { name: "Photo tour" }).waitFor();
    },
  },
  {
    name: "05-lightbox-first",
    path: "/",
    open: (page) => openLightboxAt(page, 1),
  },
  {
    name: "06-lightbox-middle",
    path: "/",
    open: (page) => openLightboxAt(page, 22),
  },
  {
    name: "07-lightbox-last",
    path: "/",
    open: (page) => openLightboxAt(page, 43),
  },
];

/**
 * Open the Photo Tour, then the Lightbox on the given 1-based photo index.
 *
 * Photo Tour tiles are labelled with their authoritative index, so this walks
 * the real entry path (listing -> tour -> viewer) rather than reaching into
 * component state. Index 22 is the reference's own middle capture.
 */
async function openLightboxAt(page: Page, index: number) {
  await page.getByRole("button", { name: "Show all photos" }).click();
  await page.getByRole("dialog", { name: "Photo tour" }).waitFor();
  await page
    .getByRole("button", { name: new RegExp(`photo ${index} of 43$`) })
    .click();
  await page.getByRole("dialog", { name: "Photo viewer" }).waitFor();
  await page.waitForFunction(
    (i) => !!document.querySelector(`img[alt$="photo ${i} of 43"]`),
    index,
  );
}

test.describe("visual capture @ 1440x900 DPR1", () => {
  for (const view of VIEWS) {
    test(view.name, async ({ page }) => {
      await page.goto(view.path);

      // Stabilise: no animations, fonts and images settled.
      await page.addStyleTag({
        content: `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}`,
      });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState("networkidle");

      await view.open?.(page);

      // Park the pointer. Opening an overlay leaves the mouse wherever the
      // click landed, which in the Photo Tour is on top of a tile — and since
      // Phase 5 the tiles have a VERIFIED hover darken, so the shot would
      // capture one tile at 0.9. The reference baselines contain no hover
      // state, so the pointer is moved off every interactive element first.
      // (0,0) is outside the 976px content column in every view.
      await page.mouse.move(0, 0);

      // Scroll with `instant` — <html> carries scroll-behavior: smooth, and a
      // smooth scroll would still be mid-flight when the shutter fires.
      await page.evaluate((y) => {
        window.scrollTo({ top: y ?? 0, behavior: "instant" });
      }, view.scrollY);
      await page.waitForTimeout(150);

      fs.mkdirSync(OUT, { recursive: true });
      const file = path.join(OUT, `${view.name}.png`);
      await page.screenshot({ path: file, fullPage: false });
      expect(fs.existsSync(file)).toBe(true);
    });
  }
});
