import { test, expect, type Page } from "@playwright/test";

/**
 * Sticky sub-nav — reveal threshold and active-section indicator.
 *
 * Both behaviours are measured, not invented:
 *
 *   reveal    The reference keeps the bar hidden through scrollY 627 and shows
 *             it at 628 (docs/reference/measurements-verified.md). That
 *             threshold predates this suite and is asserted here so it cannot
 *             regress silently.
 *
 *   indicator The active anchor carries a 2px bar inset 8px from each side of
 *             its padding box, 12px up from its bottom, in rgb(34,34,34), with
 *             transition-duration 0s — read off the reference's computed
 *             `::after`. Only the active anchor has one, so the bar does not
 *             slide between tabs; it is drawn on the new tab and removed from
 *             the old one in the same frame.
 *
 *             Which tab is active at a given offset could not be observed live
 *             — the reference drives its spy from an IntersectionObserver and
 *             the reference tab never became visible in the session that did
 *             this work, so no frame ever ran to toggle the class. It was
 *             recovered from the committed baselines instead, which are the
 *             only record of the bar in place:
 *
 *               02-listing-middle (scrollY 1197)  bar x 168..213  -> Photos
 *               03-listing-lower  (scrollY 2897)  bar x 321..373  -> Reviews
 *               01-listing-top    (scrollY 0)     bar hidden with the nav
 *
 *             The x positions below are asserted against those two baselines.
 *             Widths differ from the baseline by ~1px because Manrope's advance
 *             widths differ from the reference's proprietary Cereal.
 */
const SHOW_AT = 628;

/** Settle the reveal transition — the bar slides in over ~0.2s. */
async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, top);
  }, y);
  await page.waitForFunction(() => {
    const nav = [...document.querySelectorAll("nav")].find((n) =>
      n.textContent?.includes("Photos"),
    );
    const holder = nav?.parentElement?.parentElement;
    if (!holder) return false;
    const t = getComputedStyle(holder).transform;
    return t === "none" || /matrix\([^)]*\)$/.test(t);
  });
  await page.waitForTimeout(250);
}

const nav = (page: Page) =>
  page.locator("nav").filter({ hasText: "Photos" }).first();

// Plain `locator("a")`, not `getByRole("link")`: the hidden bar is
// `aria-hidden`, so its anchors are correctly absent from the a11y tree and a
// role query finds nothing at all below the reveal threshold.
const tabs = (page: Page) => nav(page).locator("a");

/** The one anchor marked current, and the box of the bar it draws. */
async function activeTab(page: Page) {
  return page.evaluate(() => {
    const n = [...document.querySelectorAll("nav")].find((el) =>
      el.textContent?.includes("Photos"),
    )!;
    const links = [...n.querySelectorAll("a")];
    const marked = links.filter((a) => a.getAttribute("aria-current") === "true");
    const el = marked[0];
    const bars = links.flatMap((a) => [...a.querySelectorAll("span[aria-hidden]")]);
    const r = bars[0]?.getBoundingClientRect();
    const anchor = el?.getBoundingClientRect();
    const style = bars[0] ? getComputedStyle(bars[0]) : null;
    return {
      count: marked.length,
      label: el?.textContent?.trim() ?? null,
      bars: bars.length,
      bar: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null,
      inset: r && anchor ? { left: Math.round(r.left - anchor.left), right: Math.round(anchor.right - r.right), bottom: Math.round(anchor.bottom - r.bottom) } : null,
      colour: style?.backgroundColor ?? null,
      transition: style?.transitionDuration ?? null,
    };
  });
}

test.describe("Sticky sub-nav", () => {
  test("stays hidden through 627 and reveals at 628", async ({ page }) => {
    await page.goto("/");

    await scrollTo(page, 627);
    await expect(tabs(page).first()).toHaveAttribute("tabindex", "-1");
    await expect(nav(page).locator("xpath=../..")).toHaveAttribute("aria-hidden", "true");
    expect((await nav(page).boundingBox())!.y).toBeLessThan(-60);

    await scrollTo(page, SHOW_AT);
    await expect(tabs(page).first()).toHaveAttribute("tabindex", "0");
    await expect(nav(page).getByRole("link")).toHaveCount(4);
    expect((await nav(page).boundingBox())!.y).toBeGreaterThanOrEqual(0);
  });

  test("exactly one tab is ever active", async ({ page }) => {
    await page.goto("/");
    for (const y of [0, SHOW_AT, 1197, 1854, 2727, 2897, 4079, 6000]) {
      await scrollTo(page, y);
      const state = await activeTab(page);
      expect(state.count, `two active tabs at scrollY ${y}`).toBe(1);
      expect(state.bars, `stray indicator at scrollY ${y}`).toBe(1);
    }
  });

  test("the indicator sits where the reference draws it", async ({ page }) => {
    await page.goto("/");
    await scrollTo(page, 1197);
    const state = await activeTab(page);

    expect(state.bar!.h).toBe(2);
    expect(state.inset).toEqual({ left: 8, right: 8, bottom: 12 });
    expect(state.colour).toBe("rgb(34, 34, 34)");
    // The reference computes transition-duration 0s on the bar: it is redrawn
    // on the newly active tab rather than animated across.
    expect(state.transition).toBe("0s");
  });

  test("scrolling moves it through the four sections", async ({ page }) => {
    await page.goto("/");

    // The two offsets the baselines pin down, with their baseline x positions.
    await scrollTo(page, 1197);
    expect(await activeTab(page)).toMatchObject({ label: "Photos" });
    expect((await activeTab(page)).bar!.x).toBe(168);

    await scrollTo(page, 2897);
    expect(await activeTab(page)).toMatchObject({ label: "Reviews" });
    expect((await activeTab(page)).bar!.x).toBe(321);

    // The remaining two, ordered: each section takes over once its top has
    // passed under the 67px bar.
    await scrollTo(page, 1854);
    expect(await activeTab(page)).toMatchObject({ label: "Amenities" });

    await scrollTo(page, 4079);
    expect(await activeTab(page)).toMatchObject({ label: "Location" });

    // ...and back up again, in reverse, with no sticking.
    for (const [y, label] of [[2897, "Reviews"], [1854, "Amenities"], [700, "Photos"]] as const) {
      await scrollTo(page, y);
      expect(await activeTab(page), `scrolling back to ${y}`).toMatchObject({ label });
    }
  });

  test("clicking a tab jumps to its section and marks it", async ({ page }) => {
    await page.goto("/");
    await scrollTo(page, SHOW_AT);

    await tabs(page).filter({ hasText: "Reviews" }).click();
    await page.waitForFunction(() => {
      const el = document.getElementById("reviews")!;
      return Math.abs(el.getBoundingClientRect().top) < 120;
    }, undefined, { timeout: 5000 });
    await page.waitForTimeout(200);

    expect(await activeTab(page)).toMatchObject({ label: "Reviews" });
  });
});
