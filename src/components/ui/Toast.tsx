"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The reference's transient feedback pill — VERIFIED (Phase 9).
 *
 * A single element that lives permanently in the DOM; only its text and one
 * class change. Measured on the reference with the same-origin-iframe
 * `getComputedStyle` workaround:
 *
 *   fixed, left 50% / translateX(-50%), bottom 32px, z-index 200
 *   background rgb(34,34,34), colour #fff, radius 8px, padding 14px 22px
 *   font 14 / 500 / 20.02px, box-shadow none
 *   hidden  -> opacity 0, translateY(20px)
 *   visible -> opacity 1, translateY(0)
 *   transition: opacity 0.2s, transform 0.2s
 *
 * A MutationObserver on the reference recorded the visible class being added
 * 10ms after the click and removed at 2798ms, so the hold is 2800ms. The text
 * is left in place while it fades out — the reference does the same (it still
 * read "Removed from wishlist" at opacity 0).
 *
 * `role="status"` / `aria-live="polite"` are ours: the reference announces
 * nothing, and CLAUDE.md's brief is not to reproduce its accessibility defects.
 *
 * The styles are in globals.css (`.toast`, `.toast--visible`) rather than
 * inline, because an inline `opacity`/`transform` would outrank the class that
 * has to animate them — the same trap the Phase 5 hover fills hit.
 */
export const TOAST_HOLD_MS = 2800;

export function useToast() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback((next: string) => {
    setMessage(next);
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), TOAST_HOLD_MS);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { message, visible, show };
}

export function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      className={visible ? "toast toast--visible" : "toast"}
      data-toast={visible ? "visible" : "hidden"}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}
