import type { CSSProperties, ReactNode } from "react";

/**
 * Shared section chrome.
 *
 * VERIFIED: content blocks are separated by a top hairline
 * `1px solid rgb(235,235,235)` rather than by margins.
 */
export function SectionDivider({
  children,
  style,
  id,
}: {
  children: ReactNode;
  style?: CSSProperties;
  id?: string;
}) {
  return (
    <div
      id={id}
      style={{ borderTop: "1px solid var(--color-border-hairline)", ...style }}
    >
      {children}
    </div>
  );
}

/**
 * The outlined button — VERIFIED from "Show all 19 reviews"
 * [160,3984.2,189.9,48.5]: white background, 1px solid rgb(34,34,34),
 * radius 12px, padding 13px 23px, 16px / 500.
 */
export function OutlineButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: "var(--color-bg-surface)",
        border: "1px solid var(--color-border-strong)",
        borderRadius: 12,
        padding: "13px 23px",
        fontSize: 16,
        fontWeight: 500,
      }}
    >
      {children}
    </button>
  );
}

export const SECTION_HEADING: CSSProperties = {
  fontSize: 22,
  fontWeight: 500,
  lineHeight: "26px",
};
