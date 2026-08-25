import { THINGS_TO_KNOW } from "@/data/listing";
import {
  CalendarCrossIcon,
  HouseKeyIcon,
  ShieldOutlineIcon,
} from "@/components/ui/icons";
import { SECTION_HEADING } from "./primitives";

/**
 * Things to know — VERIFIED (Phase 10, computed on the reference).
 *
 * Phase 1 recorded only the section box (y 5486.8, height 332.4, width 1120)
 * and the column copy; the internals were carried as NEEDS_VERIFICATION and
 * built by eye, which left the section 26.5px short and dragged "More stays
 * nearby" up with it. Measured:
 *
 *   grid        3 x 352 tracks, column-gap 32, top 5585.3 (h2 26 + 24)
 *   icon row    24x24, margin-bottom 18
 *   heading     16 / 500 / 22.88, margin-bottom 14
 *   lines       14 / 400 / 21, margin-bottom 8 on every row including the last
 *   Learn more  inline, 14 / 500 / 20.02, underlined, rgb(34,34,34), NO chevron
 *
 * Tallest column (House rules, three lines) is therefore
 * 24+18+22.9+14+3*(21+8)+20.02 = 185.9 — the measured grid height. The three
 * previous misses were the missing icon row (42), a 48px gap where the
 * reference has 32, and the chevron we had appended to "Learn more".
 */
const TTK_ICONS = {
  calendar: CalendarCrossIcon,
  key: HouseKeyIcon,
  shield: ShieldOutlineIcon,
} as const;

export function ThingsToKnow() {
  return (
    <section
      style={{ borderTop: "1px solid var(--color-border-hairline)", padding: "48px 0" }}
    >
      <h2 style={{ ...SECTION_HEADING, marginBottom: 24 }}>Things to know</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", columnGap: 32 }}>
        {THINGS_TO_KNOW.map((group) => {
          const Icon = TTK_ICONS[group.icon];
          return (
            <div key={group.title}>
              <div style={{ height: 24, marginBottom: 18, lineHeight: 0 }}>
                <Icon size={24} />
              </div>
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 500,
                  lineHeight: "22.88px",
                  marginBottom: 14,
                }}
              >
                {group.title}
              </h3>
              {group.lines.map((line) => (
                <p
                  key={line}
                  style={{ fontSize: 14, lineHeight: "21px", marginBottom: 8 }}
                >
                  {line}
                </p>
              ))}
              {/* The reference's is an inline anchor, so the block it sits in is
                  a 20.02 line box rather than the control's own height. A button
                  is kept — there is no destination to navigate to — and made
                  inline so it contributes the same box. */}
              <div style={{ lineHeight: "20.02px" }}>
                <button
                  type="button"
                  style={{
                    display: "inline",
                    fontSize: 14,
                    fontWeight: 500,
                    lineHeight: "20.02px",
                    textDecoration: "underline",
                  }}
                >
                  Learn more
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
