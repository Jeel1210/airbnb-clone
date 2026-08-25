"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";

import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { ChevronLeftIcon, HeartIcon, ShareIcon } from "@/components/ui/icons";
import { CATEGORY_AMENITIES } from "@/data/listing";
import {
  PHOTOS_BY_CATEGORY,
  photoSrc,
  photoTourRows,
  type Photo,
  type PhotoCategory,
} from "@/data/photos";

/**
 * Photo Tour — VERIFIED geometry (docs/reference/photo-tour-measurements.md, which
 * closes docs/reference-notes.md §18 item 11).
 *
 *   dialog          [0,0,1440,900] fixed, white, z-index 120,
 *                   aria-label "Photo tour"
 *   header          88 tall, static, z-index 5, NO border-bottom
 *     back          [24,24,40,40]
 *     title         centred, 16/500/22.88, rgb(34,34,34)
 *     share / save  [1326,24,40,40] and [1368,24,40,40]
 *   scroller        starts at y=88, scrollHeight 7510, no padding of its own
 *   content column  976 wide, centred (x=232 at 1440)
 *   rail            9 buttons 111.5x131.2, gap 12 both axes, 8 per row
 *     thumb         111.5x105.2, object-fit cover, radius 8
 *     label         14/400/normal, rgb(113,113,113), 8px below the thumb
 *   rail -> §1      56
 *   section         two 458 columns, 60 gap; heading 32/500/35.2 rgb(34,34,34)
 *                   top-aligned with the section's first tile
 *     amenity line  16/400/22.4, rgb(113,113,113), 8px under the heading
 *   tiles           full 458x305.3, half 223x148.7 (both 3:2), cover, radius 8
 *                   with overflow hidden (Phase 9 correction: read directly
 *                   from computed style; Phase 5's "radius 0" came off a
 *                   screenshot). Hover: img scale(1.04) over
 *                   transform 0.4s cubic-bezier(0.2,0,0,1), scrim 0.08.
 *   rail thumb      hover: img scale(1.04) + filter brightness(0.94) over
 *                   transform 0.25s / filter 0.2s — no scrim.
 *   gaps            12 between rows and inside a pair, 20 between sections
 *   bottom padding  100 (7510 - last tile bottom 7409.6)
 *
 * Ordering and grouping come from the single authoritative source in
 * src/data/photos.ts; there is no second array and no second ordering here.
 */
const CONTENT_WIDTH = 976;
const COLUMN = 458;
const COLUMN_GAP = 60;
const ROW_GAP = 12;
const SECTION_GAP = 20;
const RAIL_GAP = 12;
const RAIL_THUMB_WIDTH = 111.5;
const RAIL_THUMB_HEIGHT = 105.2;

const HEADING_STYLE = {
  fontSize: 32,
  fontWeight: 500,
  lineHeight: "35.2px",
  color: "var(--color-text-primary)",
} as const;

interface PhotoTourProps {
  open: boolean;
  onClose: () => void;
  onOpenPhoto: (photo: Photo) => void;
}

function Tile({
  photo,
  width,
  height,
  onOpenPhoto,
}: {
  photo: Photo;
  width: number;
  height: number;
  onOpenPhoto: (photo: Photo) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpenPhoto(photo)}
      aria-label={`${photo.category}, photo ${photo.index} of 43`}
      className="hv-photo hv-photo--soft hv-zoom"
      style={{
        position: "relative",
        width,
        height,
        display: "block",
        // VERIFIED (Phase 9): the tour tile clips its own zoom — the button
        // computes `overflow: hidden` with `border-radius: 8px`. Phase 5 read
        // radius 0 off a screenshot; a direct computed-style read corrects it.
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      <Image
        src={photoSrc(photo)}
        alt=""
        fill
        sizes={`${Math.ceil(width)}px`}
        style={{ objectFit: "cover" }}
      />
    </button>
  );
}

export function PhotoTour({ open, onClose, onOpenPhoto }: PhotoTourProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const sections = useRef(new Map<PhotoCategory, HTMLElement>());

  const registerSection = useCallback(
    (category: PhotoCategory) => (node: HTMLElement | null) => {
      if (node) sections.current.set(category, node);
      else sections.current.delete(category);
    },
    [],
  );

  /**
   * DELIBERATE DIVERGENCE: the reference's rail buttons are inert — clicking
   * one changes neither scrollTop nor the URL (measured). A focusable control
   * that does nothing is the same class of defect as the unmanaged focus and
   * the unlocked background scroll, so per the Phase 4 accessibility contract
   * these scroll their category into view instead, which is the only behaviour
   * the control's appearance promises.
   */
  const jumpTo = useCallback((category: PhotoCategory) => {
    const target = sections.current.get(category);
    const view = scroller.current;
    if (!target || !view) return;
    view.scrollTo({
      top: target.offsetTop - view.offsetTop,
      behavior: "smooth",
    });
  }, []);

  return (
    <Dialog open={open} onClose={onClose} label="Photo tour" zIndex={120}>
      <header
        style={{
          position: "relative",
          flexShrink: 0,
          height: 88,
          background: "var(--color-bg-surface)",
          zIndex: 5,
        }}
      >
        <div style={{ position: "absolute", left: 24, top: 24 }}>
          <IconButton label="Back to listing" variant="ghost" onClick={onClose}>
            <ChevronLeftIcon size={18} />
          </IconButton>
        </div>

        <h2
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 500,
            lineHeight: "22.88px",
            color: "var(--color-text-primary)",
            pointerEvents: "none",
          }}
        >
          Photo tour
        </h2>

        <div style={{ position: "absolute", right: 24, top: 24, display: "flex", gap: 2 }}>
          <IconButton label="Share" variant="ghost">
            <ShareIcon size={18} />
          </IconButton>
          <IconButton label="Save" variant="ghost">
            <HeartIcon size={18} />
          </IconButton>
        </div>
      </header>

      <div
        ref={scroller}
        data-testid="photo-tour-scroller"
        style={{ flex: 1, overflowY: "auto" }}
      >
        <div
          style={{
            width: CONTENT_WIDTH,
            margin: "0 auto",
            paddingBottom: 100,
          }}
        >
          <nav
            aria-label="Photo categories"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: RAIL_GAP,
            }}
          >
            {PHOTOS_BY_CATEGORY.map(({ category, photos }) => (
              <button
                key={category}
                type="button"
                onClick={() => jumpTo(category)}
                style={{
                  width: RAIL_THUMB_WIDTH,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  textAlign: "left",
                  background: "transparent",
                  padding: 0,
                }}
              >
                <span
                  className="hv-zoom hv-zoom--rail"
                  style={{
                    position: "relative",
                    display: "block",
                    width: RAIL_THUMB_WIDTH,
                    height: RAIL_THUMB_HEIGHT,
                    borderRadius: 8,
                    overflow: "hidden",
                  }}
                >
                  <Image
                    src={photoSrc(photos[0])}
                    alt=""
                    fill
                    sizes="112px"
                    style={{ objectFit: "cover" }}
                  />
                </span>
                <span
                  style={{
                    fontSize: 14,
                    // The reference computes `normal`, but its measured label
                    // box is exactly 18 per line (36 when "Additional photos"
                    // wraps). Manrope's `normal` is 19, which would push every
                    // section 3px down the scroller, so the measured value is
                    // pinned rather than inherited — same fix as the Share/Save
                    // labels in Phase 3.
                    lineHeight: "18px",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {category}
                </span>
              </button>
            ))}
          </nav>

          {PHOTOS_BY_CATEGORY.map(({ category, photos }, sectionIndex) => {
            const amenities = CATEGORY_AMENITIES[category];
            return (
              <section
                key={category}
                ref={registerSection(category)}
                aria-label={category}
                style={{
                  display: "grid",
                  gridTemplateColumns: `${COLUMN}px ${COLUMN}px`,
                  columnGap: COLUMN_GAP,
                  // The rail sits 56 above the first section; every later
                  // section clears the previous one by 20.
                  marginTop: sectionIndex === 0 ? 56 : SECTION_GAP,
                }}
              >
                <div>
                  <h3 style={HEADING_STYLE}>{category}</h3>
                  {amenities ? (
                    <p
                      style={{
                        marginTop: 8,
                        fontSize: 16,
                        lineHeight: "22.4px",
                        color: "var(--color-text-secondary)",
                      }}
                    >
                      {amenities}
                    </p>
                  ) : null}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: ROW_GAP,
                  }}
                >
                  {photoTourRows(photos).map((row) =>
                    row.kind === "full" ? (
                      <Tile
                        key={row.photos[0].index}
                        photo={row.photos[0]}
                        width={COLUMN}
                        height={305.3}
                        onOpenPhoto={onOpenPhoto}
                      />
                    ) : (
                      <div
                        key={row.photos[0].index}
                        style={{ display: "flex", gap: ROW_GAP }}
                      >
                        {row.photos.map((photo) => (
                          <Tile
                            key={photo.index}
                            photo={photo}
                            width={223}
                            height={148.7}
                            onOpenPhoto={onOpenPhoto}
                          />
                        ))}
                      </div>
                    ),
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </Dialog>
  );
}
