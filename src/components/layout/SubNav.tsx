"use client";

import { useEffect, useState } from "react";
import { LISTING, STAY, SUBNAV_TABS } from "@/data/listing";
import { StarIcon } from "@/components/ui/icons";

/**
 * Sticky sub-navigation.
 *
 * VERIFIED behaviour (docs/reference/measurements-verified.md):
 *   box            [0,0,1440,67], position fixed, z-index 45
 *   background     rgb(255,255,255), border-bottom 1px rgb(235,235,235)
 *   box-shadow     none
 *   hidden state   transform translateY(-67px), opacity 0
 *   transition     0.25s
 *   threshold      hidden at scrollY <= 627, shown at scrollY >= 628
 *                  (docs/reference-notes.md §3; the comparison below is `>=`,
 *                  not `>` — Phase 5 caught it showing one pixel late)
 *
 * VERIFIED interior (measured in Phase 3; the scratchpad note that pass wrote
 * was never committed, so this transcription is the record):
 *   inner   padding 0 80px, flex space-between / center
 *   tabs    flex gap 4px; each 14px/500/20.02px, padding 22px 8px
 *   right   flex gap 20px, align center
 *   Reserve 92.8x40, radius 999px, padding 0 20px, 14px/500, white text
 *
 * VERIFIED active indicator (Phase 11). The reference draws it on the active tab
 * only — an absolutely positioned bar inside the anchor's padding box:
 *   left 8px, right 8px, bottom 12px, height 2px, rgb(34,34,34)
 *   transition-duration 0s — it does not slide or fade between tabs
 * Read from the reference's computed `::after` on the active anchor
 * (`left: 8px; right: 8px; bottom: 12px; height: 1.99653px;
 * background-color: rgb(34,34,34); transition-duration: 0s`), and corroborated
 * against the committed baselines, which show the bar 2px tall on rows 51-52:
 *   02-listing-middle (scrollY 1197)  x 168..213  -> Photos
 *   03-listing-lower  (scrollY 2897)  x 321..373  -> Reviews
 *
 * The scroll-spy rule below reproduces both of those observations: the active
 * tab is the last one whose target section has passed under the bar. The exact
 * hand-over offset is `UNMEASURED` - the reference drives its spy from an
 * IntersectionObserver, and this session's reference tab never became visible,
 * so no frame ever ran to toggle the class live. Both measured data points sit
 * far from any section boundary, so they constrain the offset only loosely; the
 * bar's own height is used, which is the offset that puts the hand-over exactly
 * where a section arrives beneath the sticky bar.
 */
const THRESHOLD = 628;
const HEIGHT = 67;

export function SubNav() {
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const targets = SUBNAV_TABS.map((tab) =>
      tab.href.startsWith("#") ? tab.href.slice(1) : null,
    );

    const onScroll = () => {
      setShown(window.scrollY >= THRESHOLD);

      const probe = window.scrollY + HEIGHT;
      let next = 0;
      targets.forEach((id, i) => {
        if (!id) return;
        const el = document.getElementById(id);
        if (!el) return;
        if (el.getBoundingClientRect().top + window.scrollY <= probe) next = i;
      });
      setActive(next);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: HEIGHT,
        zIndex: 45,
        background: "var(--color-bg-surface)",
        borderBottom: "1px solid var(--color-border-hairline)",
        boxShadow: "none",
        transform: shown ? "translateY(0)" : `translateY(-${HEIGHT}px)`,
        opacity: shown ? 1 : 0,
        transition: "transform 0.25s var(--ease-default), opacity 0.25s var(--ease-default)",
      }}
      aria-hidden={!shown}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          height: HEIGHT - 1,
          padding: "0 80px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <nav style={{ display: "flex", gap: 4 }}>
          {SUBNAV_TABS.map((tab, i) => (
            <a
              key={tab.label}
              href={tab.href}
              tabIndex={shown ? 0 : -1}
              aria-current={i === active ? "true" : undefined}
              style={{
                position: "relative",
                padding: "22px 8px",
                fontSize: 14,
                fontWeight: 500,
                lineHeight: "20.02px",
              }}
            >
              {tab.label}
              {i === active && (
                <span
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: 8,
                    right: 8,
                    bottom: 12,
                    height: 2,
                    background: "var(--color-text-primary)",
                  }}
                />
              )}
            </a>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* VERIFIED (Phase 11, ink-profiled off the 02-listing-middle baseline
              at scrollY 1197 — the sub-nav is only on screen in the scrolled
              views, so the baselines are the only record of it):

                line 1  "₹28,499 for 5 nights"   ink x1041..1166, y18..28
                line 2  star + "4.95 · 19 reviews" ink x1058..1166, y38..46

              Both lines end on x1166, so the block is right-aligned, not
              left-aligned as it was built. Line 2 opens with a filled 5-point
              star whose ink box is 10x9 at x1058..1067 — it was missing
              entirely. The separator is a typographic middot, not a drawn
              circle: its ink is 2x2 centred on y43, i.e. on the x-height
              centre rather than the line box centre, with 4px of white on
              each side. The 3px circle we drew sat 2px high and 1px wide. */}
          <div style={{ fontSize: 13, lineHeight: "15.6px", textAlign: "right" }}>
            <div>
              <strong style={{ fontWeight: 600 }}>{STAY.priceTotal}</strong>{" "}
              <span>{STAY.priceUnit}</span>
            </div>
            <div
              style={{
                marginTop: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 4,
              }}
            >
              <StarIcon size={10} />
              <span>
                {LISTING.rating} &middot; {LISTING.reviewCount} reviews
              </span>
            </div>
          </div>
          <button
            type="button"
            tabIndex={shown ? 0 : -1}
            style={{
              height: 40,
              padding: "0 20px",
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 500,
              color: "var(--color-control-solid)",
              backgroundImage:
                "linear-gradient(to right, rgb(230,30,77) 0%, rgb(227,28,95) 50%, rgb(215,4,102) 100%)",
            }}
          >
            Reserve
          </button>
        </div>
      </div>
    </div>
  );
}
