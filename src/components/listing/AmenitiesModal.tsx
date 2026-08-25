"use client";

import { AMENITY_GROUPS } from "@/data/listing";
import { AmenityGlyph } from "@/components/ui/amenity-icons";
import { Dialog } from "@/components/ui/Dialog";
import { CloseIcon } from "@/components/ui/icons";

/**
 * "What this place offers" modal — VERIFIED (Phase 8, measured on the live
 * reference at 1440x900):
 *
 *   overlay       fixed inset 0, rgba(0,0,0,0.5), z-index 150, flex centred
 *   panel         780 wide, max-width calc(100vw - 48px),
 *                 max-height calc(100vh - 96px), white, radius 12, no shadow,
 *                 flex column, padding 0
 *   header        64 tall; close button 40x40 at (16,12), radius 50%,
 *                 transparent; glyph 18x18 on a 0 0 32 32 box, stroke 2px
 *   scroller      overflow-y auto, padding 0 48px 48px
 *   h2            22/500/31.46, 12px below the scroller top, 24px above the
 *                 first category
 *   group         margin-bottom 30; h3 18/500/25.74, margin-bottom 4
 *   item row      flex, align-items center, gap 16, padding 16px 0,
 *                 border-bottom 0.5556px solid rgb(235,235,235) — the last row
 *                 of every group keeps its border; height 56.5
 *   icon          24x24 on a 0 0 32 32 box
 *   label         16/400/22.88
 *   unavailable   icon and label both rgb(113,113,113); the LABEL carries
 *                 text-decoration: line-through (VERIFIED on the label span,
 *                 not on the row), and the glyph carries a diagonal slash
 *
 * It is the shared `Dialog` in its `scrim` variant, so the Escape stack, the
 * focus trap, focus restore and the reference-counted scroll lock are the same
 * code path as the Photo Tour and the Lightbox — no second modal.
 */
export function AmenitiesModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      label="What this place offers"
      zIndex={150}
      variant="scrim"
    >
      <div
        style={{
          width: 780,
          maxWidth: "calc(100vw - 48px)",
          maxHeight: "calc(100vh - 96px)",
          background: "var(--color-bg-surface)",
          borderRadius: 12,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ height: 64, flexShrink: 0, padding: "12px 16px" }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="hv-soft inline-flex items-center justify-center"
            style={{ width: 40, height: 40, borderRadius: "50%" }}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div style={{ overflowY: "auto", padding: "0 48px 48px" }}>
          <h2
            style={{
              paddingTop: 12,
              marginBottom: 24,
              fontSize: 22,
              fontWeight: 500,
              lineHeight: "31.46px",
            }}
          >
            What this place offers
          </h2>

          {AMENITY_GROUPS.map((group) => (
            <section key={group.category} style={{ marginBottom: 30 }}>
              <h3
                style={{
                  marginBottom: 4,
                  fontSize: 18,
                  fontWeight: 500,
                  lineHeight: "25.74px",
                }}
              >
                {group.category}
              </h3>
              <ul>
                {group.items.map((item) => (
                  <li
                    key={item.name}
                    data-unavailable={item.unavailable ? "true" : undefined}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "16px 0",
                      borderBottom: "1px solid var(--color-border-hairline)",
                      color: item.unavailable
                        ? "var(--color-text-secondary)"
                        : undefined,
                    }}
                  >
                    <AmenityGlyph name={item.name} struck={item.unavailable} />
                    <span
                      style={{
                        fontSize: 16,
                        lineHeight: "22.88px",
                        textDecoration: item.unavailable
                          ? "line-through"
                          : undefined,
                      }}
                    >
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
