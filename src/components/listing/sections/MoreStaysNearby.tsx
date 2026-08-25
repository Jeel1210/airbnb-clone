"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { NEARBY_STAYS } from "@/data/listing";
import {
  ChevronLeftSolidIcon,
  ChevronRightSolidIcon,
  StarIcon,
} from "@/components/ui/icons";
import { SECTION_HEADING } from "./primitives";

/**
 * More stays nearby — VERIFIED (Phase 9). Every value below was read off the
 * reference's computed styles and rects; Phase 1 had only the section box and
 * left the internals NEEDS_VERIFICATION.
 *
 *   section     1120 wide, padding 48px 0, border-top hairline
 *   header row  32 tall (48.6 -> 80.6); h2 22/500/26 on the left, the page
 *               indicator + two arrows right-aligned to x1120 with 8px gaps
 *   indicator   "1 / 2", 14/400, rgb(34,34,34), 25.9 wide, margin-right 6
 *   arrows      32x32, radius 50%, background #fff,
 *               border 0.555556px solid rgb(176,176,176);
 *               glyph 12px on a 0 0 18 18 box, filled rgb(34,34,34), no stroke;
 *               the inactive one is `disabled` at opacity 0.3
 *   scroller    20 below the header row, 1120x282.6, overflow-x auto,
 *               gap 20, padding-bottom 4, scroll-behavior smooth;
 *               scrollWidth 1804 -> max scroll 684, 5 of 8 cards visible
 *   card        208 wide, 278.6 tall
 *     image     208x208, radius 12, object-fit cover
 *     title     8 below the image, 14/500/20.02, clamped to 2 lines
 *     meta      4 below the title, 13/400/18.59: price, 8.5px, a 10x10 star
 *               5px from the row top, 2.8px, the rating
 *
 * DELIBERATE DIVERGENCE: on the reference both arrows are inert — a real
 * pointer click on the enabled right arrow leaves scrollLeft at 0 and the
 * indicator at "1 / 2" (measured). A focusable control that promises paging and
 * does nothing is the same defect class as the Photo Tour rail buttons, so per
 * the Phase 4 accessibility contract these page the scroller by one viewport
 * (clamped to the 684 maximum, i.e. exactly the reference's two pages) and keep
 * the indicator and the disabled states in sync with the real scroll position —
 * including when the user scrolls the rail directly.
 */
const CARD_WIDTH = 208;
const GAP = 20;

export function MoreStaysNearby() {
  const scroller = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = useCallback(() => {
    const view = scroller.current;
    if (!view) return;
    const max = view.scrollWidth - view.clientWidth;
    const total = Math.max(1, Math.ceil(view.scrollWidth / view.clientWidth));
    setPages(total);
    setAtStart(view.scrollLeft <= 1);
    setAtEnd(view.scrollLeft >= max - 1);
    setPage(max <= 0 ? 1 : Math.round((view.scrollLeft / max) * (total - 1)) + 1);
  }, []);

  // Layout effect so the first paint already carries the real page count
  // rather than flashing "1 / 1".
  useLayoutEffect(sync, [sync]);

  const move = useCallback(
    (direction: -1 | 1) => {
      const view = scroller.current;
      if (!view) return;
      view.scrollBy({ left: direction * view.clientWidth, behavior: "smooth" });
    },
    [],
  );

  return (
    <section
      style={{ borderTop: "1px solid var(--color-border-hairline)", padding: "48px 0" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 32,
        }}
      >
        <h2 style={SECTION_HEADING}>More stays nearby</h2>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* margin-right 6 on top of the group's 8px gap — VERIFIED on the
              reference (Phase 10): the indicator box ends 14px before the first
              arrow, not 8. */}
          <span style={{ fontSize: 14, marginRight: 6 }}>
            {page} / {pages}
          </span>
          <CarouselArrow
            label="Previous stays"
            disabled={atStart}
            onClick={() => move(-1)}
          >
            <ChevronLeftSolidIcon size={12} />
          </CarouselArrow>
          <CarouselArrow
            label="Next stays"
            disabled={atEnd}
            onClick={() => move(1)}
          >
            <ChevronRightSolidIcon size={12} />
          </CarouselArrow>
        </div>
      </div>

      <div
        ref={scroller}
        onScroll={sync}
        className="no-scrollbar"
        data-testid="nearby-scroller"
        style={{
          marginTop: 20,
          display: "flex",
          gap: GAP,
          overflowX: "auto",
          paddingBottom: 4,
          scrollBehavior: "smooth",
        }}
      >
        {NEARBY_STAYS.map((stay, i) => (
          <article key={`${stay.name}-${i}`} style={{ width: CARD_WIDTH, flexShrink: 0 }}>
            <div
              style={{
                position: "relative",
                width: CARD_WIDTH,
                height: CARD_WIDTH,
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              <Image
                src={`/images/similar/${stay.image}.jpeg`}
                alt=""
                fill
                sizes="208px"
                style={{ objectFit: "cover" }}
              />
            </div>

            <h3
              style={{
                marginTop: 8,
                fontSize: 14,
                fontWeight: 500,
                lineHeight: "20.02px",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {stay.name}
            </h3>

            <div
              style={{
                marginTop: 4,
                display: "flex",
                alignItems: "center",
                fontSize: 13,
                lineHeight: "18.59px",
              }}
            >
              <span>{stay.price}</span>
              {/* 8.5 / 2.8 are the reference's measured whitespace widths, and
                  the 1.4 top margin lands the 10px star 5px below the row top,
                  where the reference draws it. */}
              <span
                style={{
                  display: "inline-flex",
                  marginLeft: 8.5,
                  marginRight: 2.8,
                  marginTop: 1.4,
                }}
              >
                <StarIcon size={10} />
              </span>
              <span>{stay.rating}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function CarouselArrow({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      /* No hover treatment: hovering the reference's arrow with a real cursor
         leaves background rgb(255,255,255), the same border and no transform
         (measured Phase 9), so none is invented here. */
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: "var(--color-bg-surface)",
        border: "1px solid var(--color-border-field)",
        color: "var(--color-text-primary)",
        opacity: disabled ? 0.3 : 1,
      }}
    >
      {children}
    </button>
  );
}
