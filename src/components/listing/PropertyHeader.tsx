"use client";

import { useState } from "react";
import { LISTING } from "@/data/listing";
import { HeartIcon, ShareIcon } from "@/components/ui/icons";
import { Toast, useToast } from "@/components/ui/Toast";

/**
 * The title row — VERIFIED in Phase 3 (the scratchpad note that pass wrote was
 * never committed, so these transcriptions are the record):
 *   section [160,89,1120,84], padding 32px 0 18px,
 *           flex row gap 16px, space-between / flex-start
 *   h1      [160,121,602.2,30], 26px / 500 / 30px
 *   actions [1121.9,121,158.1,34], flex gap 2px
 *   Share   [1121.9,121,81.1,34], 14/500, radius 8px, padding 8px 10px, gap 8px
 *   Save    [1205,121,75,34], same box style
 *
 * Phase 5: both fill to rgb(242,242,242) on hover (VERIFIED with a real cursor
 * on the reference) — `.hv-fill`, see globals.css.
 *
 * Phase 9 — click behaviour, re-measured on the reference with a real pointer:
 *
 *   transition   background 0.15s, transform 0.05s   (Phase 5 had reused the
 *                circular control's 0.16s/0.08s; the measured value is 0.15s)
 *   :active      transform sampled synchronously inside a real mousedown while
 *                `:active` matched: `matrix(1,0,0,1,0,0)` — identity. The
 *                control declares a transform transition but never changes the
 *                transform, so none is invented here.
 *   Save         label flips "Save" -> "Saved"; the heart becomes
 *                fill rgb(255,56,92) with no stroke; background stays
 *                transparent (the grey pill in a click screenshot is just the
 *                hover fill under the parked cursor); box grows 75 -> 83.9.
 *   Save toast   "Saved to wishlist" / "Removed from wishlist"
 *   Share toast  "Share options" — the reference opens no share UI at all,
 *                only the toast.
 */
const ACTION_STYLE = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  borderRadius: 8,
  padding: "8px 10px",
  fontSize: 14,
  fontWeight: 500,
  lineHeight: "18px",
  textDecoration: "underline",
} as const;

export function PropertyHeader() {
  const [saved, setSaved] = useState(false);
  const toast = useToast();

  return (
    <section
      style={{
        padding: "32px 0 18px",
        display: "flex",
        gap: 16,
        justifyContent: "space-between",
        alignItems: "flex-start",
      }}
    >
      <h1 style={{ fontSize: 26, fontWeight: 500, lineHeight: "30px" }}>
        {LISTING.title}
      </h1>

      <div style={{ display: "flex", gap: 2, flexShrink: 0 }}>
        <button
          type="button"
          className="hv-fill"
          onClick={() => toast.show("Share options")}
          style={ACTION_STYLE}
        >
          <ShareIcon size={16} />
          <span>Share</span>
        </button>
        <button
          type="button"
          className="hv-fill"
          aria-pressed={saved}
          onClick={() => {
            const next = !saved;
            setSaved(next);
            toast.show(next ? "Saved to wishlist" : "Removed from wishlist");
          }}
          style={ACTION_STYLE}
        >
          {/* Saved heart: fill rgb(255,56,92), stroke none (measured). The
              colour rides on `color` so the one glyph serves both states. */}
          <span
            style={{
              display: "inline-flex",
              color: saved ? "var(--color-brand)" : "inherit",
            }}
          >
            <HeartIcon size={16} filled={saved} />
          </span>
          <span>{saved ? "Saved" : "Save"}</span>
        </button>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </section>
  );
}
