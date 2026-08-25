import { test, expect, type Page } from "@playwright/test";

/**
 * Phase 4 interaction verification — the checklist in the Phase 4 prompt §12.
 *
 * These assert BEHAVIOUR, not pixels; the visual suite in tests/visual covers
 * geometry. Everything here is either a VERIFIED reference behaviour
 * (docs/reference-notes.md §9.5) or one of the three deliberate accessibility
 * divergences documented in src/components/ui/Dialog.tsx.
 */

const tour = (page: Page) => page.getByRole("dialog", { name: "Photo tour" });
const viewer = (page: Page) => page.getByRole("dialog", { name: "Photo viewer" });
const counter = (page: Page) => viewer(page).getByText(/^\d+ of 43$/);
const scroller = (page: Page) => page.getByTestId("photo-tour-scroller");
/** A tile inside the Photo Tour. Hero tiles share the label, so scope matters. */
const tourTile = (page: Page, index: number) =>
  tour(page).getByRole("button", { name: new RegExp(`photo ${index} of 43$`) });

async function openTour(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Show all photos" }).click();
  await expect(tour(page)).toBeVisible();
}

async function openPhoto(page: Page, index: number) {
  await openTour(page);
  await tourTile(page, index).click();
  await expect(viewer(page)).toBeVisible();
  await expect(counter(page)).toHaveText(`${index} of 43`);
}

test.describe("Listing page -> Photo Tour", () => {
  test("Show all photos opens the tour", async ({ page }) => {
    await openTour(page);
  });

  test("all 43 photos are present, in the authoritative order", async ({ page }) => {
    await openTour(page);
    const tiles = tour(page).getByRole("button", { name: /photo \d+ of 43$/ });
    await expect(tiles).toHaveCount(43);

    const order = await tiles.evaluateAll((nodes) =>
      nodes.map((n) => Number(/photo (\d+) of 43$/.exec(n.getAttribute("aria-label") ?? "")![1])),
    );
    expect(order).toEqual(Array.from({ length: 43 }, (_, i) => i + 1));
  });

  test("no image in the tour is broken", async ({ page }) => {
    await openTour(page);
    const view = scroller(page);

    // next/image lazy-loads, so walk the whole scroller a viewport at a time
    // and let each screenful decode before moving on.
    const height = await view.evaluate((n) => n.scrollHeight);
    for (let top = 0; top <= height; top += 700) {
      await view.evaluate((n, y) => n.scrollTo({ top: y }), top);
      await page.waitForLoadState("networkidle");
    }

    const stats = await tour(page).locator("img").evaluateAll((imgs) => {
      const list = imgs as HTMLImageElement[];
      return {
        loaded: list.filter((i) => i.complete && i.naturalWidth > 0).length,
        broken: list.filter((i) => i.complete && i.naturalWidth === 0).length,
      };
    });
    expect(stats.broken).toBe(0);
    // 43 tiles + 9 rail thumbs, minus any still-pending decode.
    expect(stats.loaded).toBeGreaterThanOrEqual(52);
  });

  test("the tour scrolls and the listing page underneath does not", async ({ page }) => {
    await openTour(page);
    const view = scroller(page);

    await view.evaluate((n) => n.scrollTo({ top: 1500 }));
    expect(await view.evaluate((n) => n.scrollTop)).toBeGreaterThan(1000);

    // DIVERGENCE: the reference lets <html> keep scrolling under the overlay.
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("close returns to the listing page at its original scroll position", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: "instant" }));
    const before = await page.evaluate(() => window.scrollY);

    await page.getByRole("button", { name: "Show all photos" }).click();
    await expect(tour(page)).toBeVisible();
    await page.getByRole("button", { name: "Back to listing" }).click();

    await expect(tour(page)).not.toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });
});

test.describe("Photo Tour -> Lightbox", () => {
  for (const [name, index] of [["first", 1], ["middle", 22], ["last", 43]] as const) {
    test(`opens on the ${name} photo`, async ({ page }) => {
      await openPhoto(page, index);
    });
  }

  test("a hero tile opens the Lightbox directly", async ({ page }) => {
    await page.goto("/");
    // HERO_ORDER[0] is photo 7.
    await page.getByRole("button", { name: /photo 7 of 43$/ }).first().click();
    await expect(viewer(page)).toBeVisible();
    await expect(counter(page)).toHaveText("7 of 43");
    await expect(tour(page)).not.toBeVisible();
  });
});

test.describe("Lightbox navigation", () => {
  test("next and previous walk the ordering", async ({ page }) => {
    await openPhoto(page, 22);
    await page.getByRole("button", { name: "Next photo" }).click();
    await expect(counter(page)).toHaveText("23 of 43");
    await page.getByRole("button", { name: "Previous photo" }).click();
    await expect(counter(page)).toHaveText("22 of 43");
  });

  test("ArrowRight and ArrowLeft walk the ordering", async ({ page }) => {
    await openPhoto(page, 22);
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("23 of 43");
    await page.keyboard.press("ArrowLeft");
    await expect(counter(page)).toHaveText("22 of 43");
  });

  test("previous is disabled at photo 1 and ArrowLeft does not wrap", async ({ page }) => {
    await openPhoto(page, 1);
    await expect(page.getByRole("button", { name: "Previous photo" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Next photo" })).toBeEnabled();
    await page.keyboard.press("ArrowLeft");
    await expect(counter(page)).toHaveText("1 of 43");
  });

  test("next is disabled at photo 43 and ArrowRight does not wrap", async ({ page }) => {
    await openPhoto(page, 43);
    await expect(page.getByRole("button", { name: "Next photo" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Previous photo" })).toBeEnabled();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText("43 of 43");
  });

  test("every one of the 43 photos can be reached and none is broken", async ({ page }) => {
    /**
     * Each photo is keyed on its index, so every step inserts a brand-new
     * <img> that starts life with `complete === false`. Sampling it the
     * instant the counter updates therefore races the decode — which is what
     * made the single end-of-walk assertion this replaced flaky on a cold
     * `next dev` image cache. `expect.poll` waits for the load instead, and
     * doing it on every index makes the test actually check what it claims:
     * that none of the 43 is broken, not just the last one.
     */
    const loaded = async () =>
      viewer(page)
        .locator("img")
        .first()
        .evaluate(
          (i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0,
        );

    await openPhoto(page, 1);
    await expect.poll(loaded).toBe(true);

    for (let i = 2; i <= 43; i++) {
      await page.keyboard.press("ArrowRight");
      await expect(counter(page)).toHaveText(`${i} of 43`);
      await expect.poll(loaded).toBe(true);
    }
  });

  test("the grid control returns to the Photo Tour", async ({ page }) => {
    await openPhoto(page, 10);
    await viewer(page).getByRole("button", { name: "Show all photos" }).click();
    await expect(viewer(page)).not.toBeVisible();
    await expect(tour(page)).toBeVisible();
  });
});

test.describe("Escape is hierarchical", () => {
  test("Lightbox -> Photo Tour -> listing page, one level per press", async ({ page }) => {
    await openPhoto(page, 5);

    await page.keyboard.press("Escape");
    await expect(viewer(page)).not.toBeVisible();
    await expect(tour(page)).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(tour(page)).not.toBeVisible();
  });

  test("closing the Lightbox from a hero tile returns straight to the page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /photo 7 of 43$/ }).first().click();
    await expect(viewer(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(viewer(page)).not.toBeVisible();
    await expect(tour(page)).not.toBeVisible();
  });

  test("arrow keys do nothing once the overlays are closed", async ({ page }) => {
    await openPhoto(page, 5);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(tour(page)).not.toBeVisible();

    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    // Reopening must still show photo 5's neighbours, not a drifted index.
    await page.getByRole("button", { name: "Show all photos" }).click();
    await expect(tour(page)).toBeVisible();
    await tourTile(page, 5).click();
    await expect(counter(page)).toHaveText("5 of 43");
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });
});

test.describe("Accessibility", () => {
  test("dialog semantics", async ({ page }) => {
    await openPhoto(page, 3);
    await expect(viewer(page)).toHaveAttribute("aria-modal", "true");
    await expect(tour(page)).toHaveAttribute("aria-modal", "true");
  });

  test("focus moves into the overlay on open", async ({ page }) => {
    await openTour(page);
    const inside = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"][aria-label="Photo tour"]');
      return !!dialog && dialog.contains(document.activeElement);
    });
    expect(inside).toBe(true);
  });

  test("Tab and Shift+Tab stay inside the Lightbox", async ({ page }) => {
    await openPhoto(page, 22);
    const contained = async () =>
      page.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"][aria-label="Photo viewer"]');
        return !!dialog && dialog.contains(document.activeElement);
      });

    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      expect(await contained()).toBe(true);
    }
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Shift+Tab");
      expect(await contained()).toBe(true);
    }
  });

  test("Tab and Shift+Tab stay inside the Photo Tour", async ({ page }) => {
    await openTour(page);
    const contained = () =>
      page.evaluate(
        () => !!document.activeElement?.closest('[role="dialog"][aria-label="Photo tour"]'),
      );

    // 60 forward stops covers the tour's whole cycle (55 distinct) with room
    // to wrap, so a leak past the last control would be caught rather than
    // merely un-reached. The reference is NOT trapped — this is one of the
    // three deliberate divergences in Dialog.tsx.
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      expect(await contained()).toBe(true);
    }
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Shift+Tab");
      expect(await contained()).toBe(true);
    }
  });

  test("every listing tab stop paints the measured focus ring", async ({ page }) => {
    await page.goto("/");
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => {
        const cs = getComputedStyle(document.activeElement!);
        return [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.outlineOffset].join(" ");
      });
      expect(ring).toBe("solid 2px rgb(34, 34, 34) 2px");
    }
  });

  test("a real wheel over an overlay cannot scroll the page behind it", async ({ page }) => {
    /**
     * The reference sets `body { overflow: hidden }` but leaves <html>
     * scrollable, so a real wheel event still moves the document behind the
     * overlay (VERIFIED: 0 -> 500). That defect is deliberately not
     * reproduced, and only a real wheel — not a scripted scrollTo — proves it.
     */
    await page.goto("/");
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);

    await page.getByRole("button", { name: "Show all photos" }).click();
    await expect(tour(page)).toBeVisible();
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollTop)).toBe(600);

    await tourTile(page, 1).click();
    await expect(viewer(page)).toBeVisible();
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollTop)).toBe(600);
  });

  test("no image is unlabelled — each is described or decorative beside its own label", async ({
    page,
  }) => {
    await page.goto("/");
    const orphans = await page.evaluate(() =>
      [...document.querySelectorAll("img")]
        .filter((img) => {
          if (img.getAttribute("alt") === null) return true; // missing outright
          if (img.getAttribute("alt")) return false; // carries its own text
          // alt="" is only correct where something adjacent names the image:
          // an enclosing labelled control, or a heading inside its card.
          const control = img.closest("button, a, [role=button]");
          if (control && (control.getAttribute("aria-label") || control.textContent?.trim()))
            return false;
          for (let n: Element | null = img; n; n = n.parentElement) {
            if (n.querySelector("h1, h2, h3, h4")) return false;
          }
          return true;
        })
        .map((img) => img.getAttribute("src")),
    );
    expect(orphans).toEqual([]);
  });

  test("focus is restored to the control that opened the overlay", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Show all photos" });
    await trigger.click();
    await expect(tour(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tour(page)).not.toBeVisible();
    await expect(trigger).toBeFocused();
  });

  test("focus returns to the tour tile after the Lightbox closes", async ({ page }) => {
    await openTour(page);
    const tile = tourTile(page, 12);
    await tile.click();
    await expect(viewer(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(viewer(page)).not.toBeVisible();
    await expect(tile).toBeFocused();
  });

  test("closed overlays are out of the tab order and the a11y tree", async ({ page }) => {
    await page.goto("/");
    await expect(tour(page)).not.toBeVisible();
    await expect(viewer(page)).not.toBeVisible();

    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('[role="dialog"]')].every(
        (d) => getComputedStyle(d).visibility === "hidden",
      ),
    );
    expect(hidden).toBe(true);
  });

  test("no listener leaks after the overlays close", async ({ page }) => {
    await page.goto("/");
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: "Show all photos" }).click();
      await expect(tour(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(tour(page)).not.toBeVisible();
    }
    // A leaked keydown listener would still be locking body scroll.
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    await page.mouse.wheel(0, 600);
    await page.waitForFunction(() => window.scrollY > 0);
  });
});

test("no console errors across the whole overlay flow", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await openPhoto(page, 22);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");

  expect(errors).toEqual([]);
});
