"use client";

import { useState } from "react";
import { LISTING, NEIGHBOURHOOD } from "@/data/listing";
import { ChevronRightIcon } from "@/components/ui/icons";
import { SECTION_HEADING } from "./primitives";

/**
 * Where you'll be — VERIFIED (Phase 8, computed on the live reference).
 * Section 1120x850.8, border-top hairline, padding 48px 0.
 *
 *   h2                       22/500/26
 *   "Candolim, Goa, India"   16/400/22.88, margin-top 24
 *   map                      1120x480, radius 12, overflow hidden,
 *                            background rgb(232,238,240), margin-top 24
 *   notice                   14/400/20.02, margin-top 18
 *   "Neighbourhood…" h3      18/500/25.74, margin-top 40
 *   description              15/400/22.5, margin-top 12
 *   "Show more"              16/500, 104.2x21.1, margin-top 18
 *
 * The map is a static illustration, not a tile server: the reference paints it
 * with CSS gradients and there is no live map API in play. The gradient stops,
 * the 90px grid, the control geometry and the marker box below are the
 * reference's computed values, re-expressed as this component's own markup;
 * the marker glyph is original artwork.
 *
 *   land layer      radial-gradient(circle at 30% 40%, park 0, park 6%, transparent 6%),
 *                   radial-gradient(circle at 70% 60%, park 0, park 8%, transparent 8%),
 *                   linear-gradient(115deg, water 0, water 34%, land 34%, land 100%)
 *                   water rgb(172,211,230) · land rgb(233,240,228) · park rgb(207,227,200)
 *   grid layer      opacity 0.5, background-size 90px 90px,
 *                   linear-gradient(90deg, rgba(180,180,170,.5) 1px, transparent 1px),
 *                   linear-gradient(0deg,  rgba(180,180,170,.35) 1px, transparent 1px)
 *   search control  40x40 at (12,12), radius 50%, white,
 *                   shadow 0 2px 6px rgba(0,0,0,0.2); glyph 16, stroke 2
 *   zoom stack      40x88 at (1068,12), flex column gap 8; each button 40x40
 *                   radius 8, same fill and shadow; glyphs 16, stroke 2
 *   marker          56x56 at (532,212) — dead centre — rgb(34,34,34),
 *                   radius 50%, shadow 0 4px 12px rgba(0,0,0,0.3);
 *                   glyph 56 on a 0 0 32 32 box, stroke white
 */
const CONTROL = {
  background: "var(--color-bg-surface)",
  boxShadow: "0 2px 6px rgba(0, 0, 0, 0.2)",
  width: 40,
  height: 40,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
} as const;

const GLYPH = {
  width: 16,
  height: 16,
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function WhereYoullBe() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      id="location"
      style={{ borderTop: "1px solid var(--color-border-hairline)", padding: "48px 0" }}
    >
      <h2 style={SECTION_HEADING}>Where you&rsquo;ll be</h2>
      <p style={{ marginTop: 24, fontSize: 16, lineHeight: "22.88px" }}>
        {LISTING.location}
      </p>

      <div
        role="img"
        aria-label={`Illustrated map of ${LISTING.location}`}
        style={{
          position: "relative",
          marginTop: 24,
          height: 480,
          borderRadius: 12,
          overflow: "hidden",
          background: "rgb(232, 238, 240)",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: [
              "radial-gradient(circle at 30% 40%, rgb(207,227,200) 0px, rgb(207,227,200) 6%, rgba(0,0,0,0) 6%)",
              "radial-gradient(circle at 70% 60%, rgb(207,227,200) 0px, rgb(207,227,200) 8%, rgba(0,0,0,0) 8%)",
              "linear-gradient(115deg, rgb(172,211,230) 0px, rgb(172,211,230) 34%, rgb(233,240,228) 34%, rgb(233,240,228) 100%)",
            ].join(", "),
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.5,
            backgroundSize: "90px 90px",
            backgroundImage: [
              "linear-gradient(90deg, rgba(180,180,170,0.5) 1px, rgba(0,0,0,0) 1px)",
              "linear-gradient(0deg, rgba(180,180,170,0.35) 1px, rgba(0,0,0,0) 1px)",
            ].join(", "),
          }}
        />

        <button
          type="button"
          aria-label="Search"
          style={{
            ...CONTROL,
            position: "absolute",
            left: 12,
            top: 12,
            borderRadius: "50%",
          }}
        >
          <svg {...GLYPH} aria-hidden>
            <circle cx="14" cy="14" r="9" />
            <path d="m20.6 20.6 6.4 6.4" />
          </svg>
        </button>

        <div
          style={{
            position: "absolute",
            right: 12,
            top: 12,
            width: 40,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <button
            type="button"
            aria-label="Zoom in"
            style={{ ...CONTROL, borderRadius: 8 }}
          >
            <svg {...GLYPH} aria-hidden>
              <path d="M16 6v20M6 16h20" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            style={{ ...CONTROL, borderRadius: 8 }}
          >
            <svg {...GLYPH} aria-hidden>
              <path d="M6 16h20" />
            </svg>
          </button>
        </div>

        <div
          aria-hidden
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "var(--color-text-primary)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--color-bg-surface)",
          }}
        >
          <svg
            width={56}
            height={56}
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M10.5 15.6 16 11l5.5 4.6" />
            <path d="M11.8 15v5.6h8.4V15" />
            <path d="M14.6 20.6v-3h2.8v3" />
          </svg>
        </div>
      </div>

      <p style={{ marginTop: 18, fontSize: 14, lineHeight: "20.02px" }}>
        Exact location will be provided after booking.
      </p>

      <h3
        style={{
          marginTop: 40,
          fontSize: 18,
          fontWeight: 500,
          lineHeight: "25.74px",
        }}
      >
        Neighbourhood highlights
      </h3>
      <p
        style={{
          marginTop: 12,
          fontSize: 15,
          lineHeight: "22.5px",
          ...(expanded
            ? {}
            : {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 1,
                overflow: "hidden",
              }),
        }}
      >
        {NEIGHBOURHOOD}
      </p>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        style={{
          marginTop: 18,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: 16,
          fontWeight: 500,
          textDecoration: "underline",
        }}
      >
        {expanded ? "Show less" : "Show more"}
        <span
          style={{
            display: "inline-flex",
            transform: expanded ? "rotate(180deg)" : undefined,
          }}
        >
          <ChevronRightIcon size={14} />
        </span>
      </button>
    </section>
  );
}
