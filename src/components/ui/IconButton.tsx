import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * The one implementation of the measured 40x40 circular control.
 *
 * VERIFIED geometry (docs/reference/measurements-verified.md): 40x40 box,
 * border-radius 50%, 18x18 icon, padding 1px 6px, and the transition
 * `background 0.16s ease, transform 0.08s ease`.
 *
 * Three backgrounds were observed:
 *   solid — opaque white, used for the Lightbox prev/next controls
 *   muted — rgb(242,242,242), used for the header globe/menu controls
 *   ghost — rgba(0,0,0,0), used for the Lightbox grid/close and the Photo Tour
 *           header controls
 *
 * Those fills live in globals.css keyed off `data-icon-button`, not in the
 * inline style here: each has its own VERIFIED hover fill (Phase 5), and an
 * inline `background` declaration would outrank the :hover rule.
 *
 * `bordered` adds the VERIFIED `1px solid rgb(34,34,34)` that only the
 * Lightbox prev/next carry while enabled; disabled swaps it for
 * `1px solid rgb(204,204,204)` at opacity 0.28 (§9.3).
 *
 * `nudgeUp` reproduces the VERIFIED resting `transform: translateY(-20px)` of
 * the Lightbox prev/next controls. Every consumer uses this component; there is
 * no second copy of these values anywhere.
 */
export type IconButtonVariant = "solid" | "muted" | "ghost";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  variant?: IconButtonVariant;
  bordered?: boolean;
  nudgeUp?: boolean;
}

export function IconButton({
  label,
  children,
  variant = "muted",
  bordered = false,
  nudgeUp = false,
  disabled,
  style,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      className="inline-flex items-center justify-center"
      data-icon-button={variant}
      style={{
        width: 40,
        height: 40,
        padding: "1px 6px",
        borderRadius: "50%",
        border: disabled
          ? "1px solid var(--color-border-disabled)"
          : bordered
            ? "1px solid var(--color-text-primary)"
            : "none",
        opacity: disabled ? 0.28 : 1,
        transform: nudgeUp ? "translateY(-20px)" : undefined,
        transition: "background 0.16s ease, transform 0.08s ease",
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
