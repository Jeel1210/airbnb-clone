"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GridIcon,
} from "@/components/ui/icons";
import { PHOTO_COUNT, photoAt, photoSrc } from "@/data/photos";

/**
 * Lightbox — the reference calls it the "Photo viewer".
 *
 * VERIFIED (docs/reference-notes.md §9):
 *   dialog        [0,0,1440,900] fixed, z-index 140, aria-label "Photo viewer",
 *                 background rgb(255,255,255) — OPAQUE WHITE, not a dark scrim;
 *                 stays mounted when closed at opacity 0 / visibility hidden
 *   image area    inset 88 top and bottom -> 1440 x 724
 *   image         object-fit contain, max-width min(1100px, 100%),
 *                 max-height 100%, radius 0, transition-duration 0s
 *                 (4:3 sources render 965.3 x 724)
 *   controls      40x40, radius 50%, 18x18 icon, padding 1px 6px
 *     grid        [16,16]   transparent, returns to the Photo Tour
 *     close       [1376,16] transparent
 *     previous    [20,430]  white, 1px solid rgb(34,34,34); at photo 1
 *                 disabled: opacity 0.28, 1px solid rgb(204,204,204)
 *     next        [1380,430] same, disabled at photo 43
 *     prev/next carry a resting transform: translateY(-20px)
 *
 *                 Those two facts compose. The measured boxes come from
 *                 `getBoundingClientRect()`, which reports the box AFTER the
 *                 transform, so 430 is where the control is PAINTED and its
 *                 layout top is 430 + 20 = 450. Phase 5 caught this being read
 *                 as a layout value: with `top: 430` plus translateY(-20px)
 *                 the controls painted at y 410, twenty pixels high — visible
 *                 in the low-contrast diff of 05 and 07 as a glyph sitting at
 *                 y 425 against the reference's 443. CONTROL_Y is the LAYOUT
 *                 position; the painted result is CONTROL_Y - 20 = 430.
 *   caption       centred on the viewport, 16/500/22.88 rgb(34,34,34)
 *                 — the CATEGORY name, repeated across a category's photos
 *   counter       [1322.3,26], 14/400/20.02 rgb(34,34,34), exactly "N of 43"
 *   keyboard      ArrowLeft/ArrowRight clamp at both ends — NO wrap.
 *                 Escape closes one level: Lightbox -> Photo Tour -> listing.
 *   motion        opacity 0.25s ease on the dialog; photo changes are INSTANT
 *                 (no cross-fade, no slide, no zoom)
 *
 * Indices are 1-based Photo Tour positions from the single authoritative photo
 * source, which is why the counter can print the index directly.
 *
 * VERIFIED in Phase 5 (was §18 item 2): the six 1440x808 Exterior photos, at
 * indices 25-30, where `max-width: 1100px` binds instead of the height. They
 * need no special case — `object-fit: contain` inside the measured 1440x724
 * area resolves them to 1099.97 x 616.89 at (170.02, 141.55), against the
 * 1100 x 617.2 at (170, 141.4) that the reference's own rule predicts. All 37
 * 4:3 photos share one box, 965.33 x 723.98 at (237.33, 88).
 */
const IMAGE_INSET = 88;
/** Layout top of the prev/next controls; they paint 20px higher — see above. */
const CONTROL_Y = 450;

interface LightboxProps {
  /** 1-based photo index, or null when closed. */
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
  /** Returns to the Photo Tour behind this overlay. */
  onShowGrid: () => void;
}

export function Lightbox({ index, onClose, onChange, onShowGrid }: LightboxProps) {
  const open = index !== null;

  // Hold the last real index so the photo stays painted through the 0.25s
  // fade-out — the overlay stays mounted, so blanking it would flash white.
  // This is React's documented "adjust state when a prop changes" pattern: the
  // re-render happens before the commit, so the new photo is never one frame
  // behind the counter.
  const [current, setCurrent] = useState(1);
  if (index !== null && index !== current) setCurrent(index);

  const photo = photoAt(current);
  const atFirst = current <= 1;
  const atLast = current >= PHOTO_COUNT;

  const goPrevious = useCallback(() => {
    if (current > 1) onChange(current - 1);
  }, [current, onChange]);

  const goNext = useCallback(() => {
    if (current < PHOTO_COUNT) onChange(current + 1);
  }, [current, onChange]);

  /**
   * Arrow keys reach this only while the Lightbox is the topmost open overlay
   * — Dialog gates on its stack — so they never move the Photo Tour behind it
   * and never fire at all once both overlays are closed. The listener itself
   * lives in Dialog and is removed on close, so nothing leaks.
   */
  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    },
    [goPrevious, goNext],
  );

  // Keep the announced photo in sync for screen readers as the index changes.
  const liveRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (open && liveRef.current) liveRef.current.textContent = `${current} of ${PHOTO_COUNT}`;
  }, [open, current]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      label="Photo viewer"
      zIndex={140}
      onKeyDown={onKeyDown}
    >
      <div style={{ position: "absolute", left: 16, top: 16 }}>
        <IconButton label="Show all photos" variant="ghost" onClick={onShowGrid}>
          <GridIcon size={18} />
        </IconButton>
      </div>

      <p
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 24.6,
          textAlign: "center",
          fontSize: 16,
          fontWeight: 500,
          lineHeight: "22.88px",
          color: "var(--color-text-primary)",
          pointerEvents: "none",
        }}
      >
        {photo.category}
      </p>

      <p
        ref={liveRef}
        aria-live="polite"
        style={{
          position: "absolute",
          right: 76,
          top: 26,
          fontSize: 14,
          lineHeight: "20.02px",
          color: "var(--color-text-primary)",
          pointerEvents: "none",
        }}
      >
        {current} of {PHOTO_COUNT}
      </p>

      <div style={{ position: "absolute", right: 16, top: 16 }}>
        <IconButton label="Close" variant="ghost" onClick={onClose}>
          <CloseIcon size={18} />
        </IconButton>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: IMAGE_INSET,
          bottom: IMAGE_INSET,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          // Keying on the index makes each photo its own element, so there is
          // no cross-fade or tween between them — an instant swap, as measured.
          key={photo.index}
          src={photoSrc(photo)}
          alt={`${photo.category} — photo ${photo.index} of ${PHOTO_COUNT}`}
          width={photo.width}
          height={photo.height}
          sizes="1100px"
          priority={false}
          style={{
            maxWidth: "min(1100px, 100%)",
            maxHeight: "100%",
            width: "auto",
            height: "auto",
            objectFit: "contain",
            borderRadius: 0,
            transitionDuration: "0s",
          }}
        />
      </div>

      <div style={{ position: "absolute", left: 20, top: CONTROL_Y }}>
        <IconButton
          label="Previous photo"
          variant="solid"
          bordered
          nudgeUp
          disabled={atFirst}
          onClick={goPrevious}
        >
          <ChevronLeftIcon size={18} />
        </IconButton>
      </div>

      <div style={{ position: "absolute", left: 1380, top: CONTROL_Y }}>
        <IconButton
          label="Next photo"
          variant="solid"
          bordered
          nudgeUp
          disabled={atLast}
          onClick={goNext}
        >
          <ChevronRightIcon size={18} />
        </IconButton>
      </div>
    </Dialog>
  );
}
