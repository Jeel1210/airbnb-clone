import { test, expect, type Page } from "@playwright/test";

/**
 * Phase 9 interaction verification — the checklist in the Phase 9 prompt §19.
 *
 * Everything here asserts a behaviour that was measured on the reference in
 * Phase 9 (the toast timing and text, the hover transform, the carousel
 * geometry) or one of the documented deliberate divergences (the inert
 * reference controls that this build makes work).
 *
 * Animations are deliberately LEFT ON in this suite: the point is to prove the
 * transitions run. The fixed-environment baselines in tests/visual are the ones
 * captured with animations disabled.
 */

const toast = (page: Page) => page.locator("[data-toast]");
const saveButton = (page: Page) => page.getByRole("button", { name: /^Saved?$/ }).first();
const shareButton = (page: Page) => page.getByRole("button", { name: "Share" }).first();

test.describe("Save", () => {
  test("click flips the button to the saved state and back", async ({ page }) => {
    await page.goto("/");
    const save = saveButton(page);
    await expect(save).toHaveText("Save");
    await expect(save).toHaveAttribute("aria-pressed", "false");

    await save.click();
    await expect(save).toHaveText("Saved");
    await expect(save).toHaveAttribute("aria-pressed", "true");

    // VERIFIED: the saved heart is fill rgb(255,56,92) with no stroke.
    const heart = save.locator("svg");
    await expect(heart).toHaveCSS("fill", "rgb(255, 56, 92)");
    await expect(heart).toHaveCSS("stroke", "none");

    await save.click();
    await expect(save).toHaveText("Save");
    await expect(save).toHaveAttribute("aria-pressed", "false");
  });

  test("the toast appears, animates, and clears itself", async ({ page }) => {
    await page.goto("/");
    await expect(toast(page)).toHaveAttribute("data-toast", "hidden");
    await expect(toast(page)).toHaveCSS("opacity", "0");

    await saveButton(page).click();
    await expect(toast(page)).toHaveText("Saved to wishlist");
    await expect(toast(page)).toHaveAttribute("data-toast", "visible");
    // The 0.2s fade has to actually run, so opacity only reaches 1 after it.
    await expect(toast(page)).toHaveCSS("opacity", "1");

    // VERIFIED hold: the class is dropped 2800ms after the click.
    await expect(toast(page)).toHaveAttribute("data-toast", "hidden", { timeout: 4000 });
    await expect(toast(page)).toHaveCSS("opacity", "0");
  });

  test("un-saving shows the removal toast, and repeated clicks re-arm it", async ({ page }) => {
    await page.goto("/");
    const save = saveButton(page);

    await save.click();
    await expect(toast(page)).toHaveText("Saved to wishlist");
    await save.click();
    await expect(toast(page)).toHaveText("Removed from wishlist");
    await expect(toast(page)).toHaveAttribute("data-toast", "visible");

    // A third click inside the hold window must restart it rather than let the
    // first timer hide a toast that has just been re-shown.
    await page.waitForTimeout(1200);
    await save.click();
    await expect(toast(page)).toHaveText("Saved to wishlist");
    await page.waitForTimeout(2000);
    await expect(toast(page)).toHaveAttribute("data-toast", "visible");
    await expect(toast(page)).toHaveAttribute("data-toast", "hidden", { timeout: 4000 });
  });
});

test.describe("Share", () => {
  test("click shows the share toast and opens no dialog", async ({ page }) => {
    await page.goto("/");
    await shareButton(page).click();
    await expect(toast(page)).toHaveText("Share options");
    await expect(toast(page)).toHaveAttribute("data-toast", "visible");
    // VERIFIED: the reference opens no share UI — only the toast.
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test.describe("Photo Tour hover zoom", () => {
  test("a real pointer hover scales the tile image and it returns", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Show all photos" }).click();
    const tour = page.getByRole("dialog", { name: "Photo tour" });
    await expect(tour).toBeVisible();

    const tile = tour.getByRole("button", { name: /photo 1 of 43$/ });
    const image = tile.locator("img");

    // The click that opened the tour leaves the pointer over the first tile,
    // which is already hovering by the time the overlay paints. Park it in the
    // corner first so the rest state is the real rest state.
    await page.mouse.move(5, 5);
    await expect(image).toHaveCSS("transform", "none", { timeout: 2000 });
    const before = await tile.boundingBox();

    await tile.hover();
    // VERIFIED: scale(1.04) => matrix(1.04, 0, 0, 1.04, 0, 0).
    await expect(image).toHaveCSS("transform", /^matrix\(1\.04, 0, 0, 1\.04,/, { timeout: 2000 });

    // The zoom is clipped, so the tile itself must not move or resize.
    expect(await tile.boundingBox()).toEqual(before);
    await expect(tile).toHaveCSS("overflow", "hidden");

    // Move the pointer well clear and the transform must unwind.
    await page.mouse.move(5, 5);
    await expect(image).toHaveCSS("transform", "none", { timeout: 2000 });
  });

  test("the category rail thumbnail zooms and dims", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Show all photos" }).click();
    const tour = page.getByRole("dialog", { name: "Photo tour" });
    const thumb = tour.getByRole("navigation", { name: "Photo categories" })
      .getByRole("button")
      .first();
    const image = thumb.locator("img");

    await thumb.hover();
    await expect(image).toHaveCSS("transform", /^matrix\(1\.04, 0, 0, 1\.04,/, { timeout: 2000 });
    await expect(image).toHaveCSS("filter", "brightness(0.94)");

    await page.mouse.move(5, 5);
    await expect(image).toHaveCSS("transform", "none", { timeout: 2000 });
  });
});

test.describe("Show more / Show less", () => {
  test("the description expands and collapses", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Show more" }).first();
    const body = page.locator("#description-body");

    const collapsed = (await body.boundingBox())!.height;
    await toggle.click();
    await expect(page.getByRole("button", { name: "Show less" }).first()).toBeVisible();
    const expanded = (await body.boundingBox())!.height;
    expect(expanded).toBeGreaterThan(collapsed);

    await page.getByRole("button", { name: "Show less" }).first().click();
    await expect(page.getByRole("button", { name: "Show more" }).first()).toBeVisible();
    expect((await body.boundingBox())!.height).toBeCloseTo(collapsed, 0);
  });

  test("the neighbourhood toggle lifts and restores the clamp", async ({ page }) => {
    await page.goto("/");
    const section = page
      .locator("section", { has: page.getByRole("heading", { name: /Where you/ }) })
      .last();
    const body = section.getByText(/^Located in the heart of Candolim/);
    const toggle = section.getByRole("button", { name: "Show more" });

    // VERIFIED: the reference's neighbourhood copy is these same 129
    // characters, and at the 1120 column they occupy a single 22.5px line — so
    // this control reveals no extra text there and the section height does not
    // change. What is asserted is the state it does own: the clamp that would
    // truncate a longer paragraph is lifted and restored.
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(body).toHaveCSS("-webkit-line-clamp", "1");

    await toggle.click();
    const collapse = section.getByRole("button", { name: "Show less" });
    await expect(collapse).toHaveAttribute("aria-expanded", "true");
    await expect(body).toHaveCSS("-webkit-line-clamp", "none");

    await collapse.click();
    await expect(section.getByRole("button", { name: "Show more" })).toBeVisible();
    await expect(body).toHaveCSS("-webkit-line-clamp", "1");
  });
});

test.describe("Amenities", () => {
  test("the button opens the modal, Escape closes it and focus returns", async ({ page }) => {
    await page.goto("/");
    const opener = page.getByRole("button", { name: /^Show all \d+ amenities$/ });
    await expect(opener).toBeVisible();

    await opener.click();
    const modal = page.getByRole("dialog", { name: "What this place offers" });
    await expect(modal).toBeVisible();

    // Real rows, not placeholders: the categories and a struck-through
    // unavailable amenity both have to be there.
    await expect(modal.getByRole("heading", { level: 3 }).first()).toBeVisible();
    const struck = modal.locator("[data-unavailable='true']");
    await expect(struck.first()).toBeVisible();

    // The background must be scroll-locked while it is open.
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("focus is trapped inside the modal", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /^Show all \d+ amenities$/ }).click();
    const modal = page.getByRole("dialog", { name: "What this place offers" });

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const inside = await modal.evaluate((n) => n.contains(document.activeElement));
      expect(inside).toBe(true);
    }
  });
});

test.describe("Calendar", () => {
  test("it is on the page with both measured months", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "5 nights in Candolim" })).toBeVisible();
    await expect(page.getByText("18 Oct 2026 - 23 Oct 2026")).toBeVisible();
    await expect(page.getByText("October 2026", { exact: true })).toBeVisible();
    await expect(page.getByText("November 2026", { exact: true })).toBeVisible();
  });

  test("the arrows page the months", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(page.getByText("November 2026", { exact: true })).toBeVisible();
    await expect(page.getByText("December 2026", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Previous month" }).click();
    await expect(page.getByText("October 2026", { exact: true })).toBeVisible();
    await expect(page.getByText("November 2026", { exact: true })).toBeVisible();
  });
});

test.describe("More stays nearby", () => {
  test("eight cards, five visible, on the extracted carousel photos", async ({ page }) => {
    await page.goto("/");
    const scroller = page.getByTestId("nearby-scroller");
    await scroller.scrollIntoViewIfNeeded();

    const cards = scroller.locator("article");
    await expect(cards).toHaveCount(8);

    const box = await scroller.boundingBox();
    expect(box!.width).toBeCloseTo(1120, 0);
    const card = await cards.first().boundingBox();
    expect(card!.width).toBeCloseTo(208, 0);

    // 8 x 208 + 7 x 20 = 1804; a 1120 viewport shows five whole cards.
    const metrics = await scroller.evaluate((n) => ({
      scrollWidth: n.scrollWidth,
      clientWidth: n.clientWidth,
    }));
    expect(metrics.scrollWidth).toBe(1804);
    expect(metrics.clientWidth).toBe(1120);

    // Every card must be on one of the six extracted /images/similar assets.
    const sources = await scroller.locator("img").evaluateAll((nodes) =>
      nodes.map((n) => decodeURIComponent((n as HTMLImageElement).src)),
    );
    expect(sources).toHaveLength(8);
    for (const src of sources) expect(src).toContain("/images/similar/s");

    // next/image serves a resized candidate from the srcset, so the decoded
    // width is not the 720 of the source file — only that it decoded at all.
    for (const image of await scroller.locator("img").all()) {
      await expect
        .poll(() => image.evaluate((n) => (n as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    }
  });

  test("the arrows page the rail and the indicator tracks it", async ({ page }) => {
    await page.goto("/");
    const scroller = page.getByTestId("nearby-scroller");
    await scroller.scrollIntoViewIfNeeded();

    const previous = page.getByRole("button", { name: "Previous stays" });
    const next = page.getByRole("button", { name: "Next stays" });
    const indicator = page.getByText(/^\d+ \/ \d+$/);

    await expect(indicator).toHaveText("1 / 2");
    await expect(previous).toBeDisabled();
    await expect(next).toBeEnabled();

    await next.click();
    // One page, clamped to the 684 maximum measured on the reference.
    await expect
      .poll(() => scroller.evaluate((n) => Math.round(n.scrollLeft)))
      .toBe(684);
    await expect(indicator).toHaveText("2 / 2");
    await expect(previous).toBeEnabled();
    await expect(next).toBeDisabled();

    await previous.click();
    await expect
      .poll(() => scroller.evaluate((n) => Math.round(n.scrollLeft)))
      .toBe(0);
    await expect(indicator).toHaveText("1 / 2");
    await expect(previous).toBeDisabled();
  });

  test("the carousel does not overflow the page", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(overflow).toBe(true);
  });
});
