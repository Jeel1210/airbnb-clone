"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * The shared full-viewport overlay shell.
 *
 * Both the Photo Tour (z-120) and the Lightbox (z-140) are opaque white
 * full-viewport overlays with identical open/close, focus and scroll
 * behaviour, so they share one primitive rather than two near-copies.
 *
 * VERIFIED overlay contract (docs/reference-notes.md §8, §9.1):
 *   - role="dialog", aria-modal="true", aria-label per surface
 *   - fixed inset 0, background rgb(255,255,255) — opaque white, NOT a scrim
 *   - the closed state stays MOUNTED: display flex, opacity 0, visibility hidden
 *   - open/close is an opacity cross-fade, 0.25s ease, with no transform
 *
 * `visibility` is switched with a 0s transition that is delayed by the fade
 * duration on the way out, so the element is still painted while it fades and
 * is out of the a11y tree and tab order the instant it is gone. The reference's
 * computed transition lists `opacity` only; the visibility timing is ours, and
 * is what makes an always-mounted fade actually visible.
 *
 * ## The dialog stack
 *
 * The Lightbox opens ON TOP of the Photo Tour, so at that moment two Dialogs
 * are mounted and open at once. A plain per-Dialog `keydown` listener would let
 * one Escape close both. Every open Dialog therefore registers on a module-level
 * stack and handles keys only while it is the topmost entry, which is exactly
 * the VERIFIED hierarchical behaviour (§9.5): Escape goes
 * Lightbox → Photo Tour → listing page, one level per press.
 *
 * The scroll lock is reference-counted for the same reason — the inner overlay
 * closing must not release a lock the outer one still needs.
 *
 * ## Deliberate divergences from the reference
 *
 * Recorded in docs/design-system.md §17 and docs/reference/photo-tour-measurements.md:
 *   1. Focus IS trapped and IS restored here. The reference leaves
 *      activeElement on <body> and lets Tab walk out of the overlay into the
 *      page behind it (§9.6).
 *   2. Background scroll IS locked here. The reference sets `overflow: hidden`
 *      on <body> but <html> remains the real scroller, so the listing page
 *      still scrolls under the Lightbox (§9.7, observed 0 -> 500).
 * Both reference behaviours are accessibility defects. The assignment asks for
 * a working clone, not a bug-for-bug one.
 */
interface DialogProps {
  open: boolean;
  onClose: () => void;
  label: string;
  zIndex: number;
  /** Fires only while this Dialog is the topmost open overlay. */
  onKeyDown?: (event: KeyboardEvent) => void;
  /**
   * `surface` (default) is the opaque white full-viewport overlay used by the
   * Photo Tour and the Lightbox. `scrim` is the VERIFIED amenities-modal
   * treatment: rgba(0,0,0,0.5) over the page with the panel centred inside it.
   * One primitive, two paint treatments — the focus trap, the Escape stack and
   * the reference-counted scroll lock are identical for both, which is exactly
   * why this is a variant and not a second modal implementation.
   */
  variant?: "surface" | "scrim";
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Ids of every currently open Dialog, innermost last. */
const stack: string[] = [];

/** Non-zero while any overlay holds the scroll lock. */
let lockCount = 0;

function lockScroll() {
  if (lockCount++ > 0) return;
  // Compensate for the scrollbar the lock removes, so the page behind does not
  // shift horizontally on open (the overlay is opaque, but the shift would
  // still be visible for the width of the fade).
  const gap = window.innerWidth - document.documentElement.clientWidth;
  document.body.dataset.scrollLock = `${document.body.style.overflow}|${document.body.style.paddingRight}`;
  document.body.style.overflow = "hidden";
  if (gap > 0) document.body.style.paddingRight = `${gap}px`;
}

function unlockScroll() {
  if (--lockCount > 0) return;
  lockCount = 0;
  const [overflow = "", paddingRight = ""] = (
    document.body.dataset.scrollLock ?? "|"
  ).split("|");
  document.body.style.overflow = overflow;
  document.body.style.paddingRight = paddingRight;
  delete document.body.dataset.scrollLock;
}

export function Dialog({
  open,
  onClose,
  label,
  zIndex,
  onKeyDown,
  variant = "surface",
  children,
}: DialogProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  // Kept in a ref so changing the handler does not tear down the listener and
  // re-run the focus/scroll setup below. Written in an effect rather than
  // during render; the listener only ever reads it from inside an event.
  const handlers = useRef({ onClose, onKeyDown });
  useEffect(() => {
    handlers.current = { onClose, onKeyDown };
  });

  useEffect(() => {
    if (!open) return;

    const restoreTo = document.activeElement as HTMLElement | null;
    stack.push(id);
    lockScroll();

    const node = ref.current;
    node?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const isTopmost = () => stack[stack.length - 1] === id;

    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (!isTopmost()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        handlers.current.onClose();
        return;
      }

      if (event.key === "Tab" && node) {
        const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      handlers.current.onKeyDown?.(event);
    };

    document.addEventListener("keydown", onDocumentKeyDown);
    return () => {
      document.removeEventListener("keydown", onDocumentKeyDown);
      const at = stack.lastIndexOf(id);
      if (at !== -1) stack.splice(at, 1);
      unlockScroll();
      restoreTo?.focus();
    };
  }, [open, id]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      style={{
        position: "fixed",
        inset: 0,
        zIndex,
        display: "flex",
        ...(variant === "scrim"
          ? {
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(0, 0, 0, 0.5)",
            }
          : {
              flexDirection: "column",
              background: "var(--color-bg-surface)",
            }),
        opacity: open ? 1 : 0,
        visibility: open ? "visible" : "hidden",
        transition: open
          ? "opacity 0.25s var(--ease-default)"
          : "opacity 0.25s var(--ease-default), visibility 0s linear 0.25s",
      }}
    >
      {children}
    </div>
  );
}
