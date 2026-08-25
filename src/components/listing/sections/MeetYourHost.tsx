import Image from "next/image";
import { HOST } from "@/data/listing";
import { AmenityGlyph } from "@/components/ui/amenity-icons";
import { ShieldIcon } from "@/components/ui/icons";
import { SECTION_HEADING } from "./primitives";

/**
 * Meet your host — VERIFIED (Phase 8, measured on the live reference).
 * Section 1120x561.4, border-top hairline, padding 48px 0.
 *
 *   h2                       22/500/26, margin-bottom 24
 *   page columns             340 + 48 gap + 732
 *
 *   card                     340x259.5, display grid "190.9px 100px",
 *                            border 0.5556px solid rgba(0,0,0,0.08),
 *                            radius 20, shadow 0 6px 16px rgba(0,0,0,0.12),
 *                            padding 30px 24px
 *     left cell              190.9 wide, text-align center, 196.9 tall
 *       avatar               88x88 circle, object-fit cover, position relative
 *       verified badge       28x28 span, bg rgb(255,56,92), radius 50%,
 *                            border 1.667px solid white, absolute right 0 /
 *                            bottom 4; glyph 24.7 filled white
 *       name                 26/500/37.18, margin-top 12 (wraps to 2 lines)
 *       "Host"               13/400/18.59, margin-top 4
 *     right cell             100 wide, border-left 0.5556px rgb(235,235,235),
 *                            padding-left 20, text-align start (Phase 11: was
 *                            transcribed as 21, which pushed the stat column
 *                            ~2px right of the reference)
 *       stat block           padding 10px 0; blocks 2 and 3 add a
 *                            border-top 0.5556px solid rgb(235,235,235)
 *       value / label        20/500/28.6 over 12/400/17.16
 *
 *   host facts               below the card: flex column, gap 14,
 *                            margin-top 22; each row flex, gap 14, height 24,
 *                            icon 24 + 15/400/24 text
 *
 *   right column
 *     "Co-Hosts" h3          18/500/25.74, margin-bottom 16
 *     grid                   3 x 238.672px, row-gap 16, column-gap 8;
 *                            avatar 34 circle + 10 gap + 14/400/20.02 name
 *     "Host details" h3      margin-top 30
 *     response lines         15/400/24, margin-top 16
 *     "Message host"         144.9x47.4, bg rgb(242,242,242), no border,
 *                            radius 8, padding 14px 24px, 15/500, margin-top 18
 *     payment notice         12/400/17.16 rgb(113,113,113), icon 24 + gap 10,
 *                            margin-top 30
 */
const H3 = { fontSize: 18, fontWeight: 500, lineHeight: "25.74px" } as const;

const STATS = [
  { value: HOST.totalReviews.toLocaleString("en-US"), label: "Reviews" },
  { value: `${HOST.rating}★`, label: "Rating" },
  { value: String(HOST.yearsHosting), label: "Years hosting" },
];

export function MeetYourHost() {
  return (
    <section
      style={{ borderTop: "1px solid var(--color-border-hairline)", padding: "48px 0" }}
    >
      <h2 style={{ ...SECTION_HEADING, marginBottom: 24 }}>Meet your host</h2>

      <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
        <div style={{ width: 340, flexShrink: 0 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "190.9px 100px",
              border: "0.5556px solid var(--color-border-soft)",
              borderRadius: 20,
              boxShadow: "var(--shadow-card)",
              padding: "30px 24px",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  position: "relative",
                  width: 88,
                  height: 88,
                  display: "inline-block",
                }}
              >
                {/* Both CSS dimensions are pinned: next/image emits
                    `aspect-ratio: auto 88 / 88`, and `auto` adopts the loaded
                    file's own ratio, which would turn the circle into an
                    ellipse for any non-square source. */}
                <Image
                  src={HOST.avatar}
                  alt=""
                  width={88}
                  height={88}
                  style={{
                    width: 88,
                    height: 88,
                    objectFit: "cover",
                    borderRadius: "50%",
                  }}
                />
                <span
                  aria-hidden
                  style={{
                    position: "absolute",
                    right: 0,
                    bottom: 4,
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "var(--color-brand)",
                    border: "1.667px solid var(--color-bg-surface)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--color-bg-surface)",
                  }}
                >
                  <svg
                    width={24.7}
                    height={24.7}
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="m10 16.4 4.2 4.2L22.4 12" />
                  </svg>
                </span>
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontSize: 26,
                  fontWeight: 500,
                  lineHeight: "37.18px",
                }}
              >
                {HOST.name}
              </div>
              <div style={{ marginTop: 4, fontSize: 13, lineHeight: "18.59px" }}>
                Host
              </div>
            </div>

            <dl
              style={{
                borderLeft: "0.5556px solid var(--color-border-hairline)",
                paddingLeft: 20,
              }}
            >
              {STATS.map((stat, i) => (
                <div
                  key={stat.label}
                  style={{
                    padding: "10px 0",
                    borderTop:
                      i === 0
                        ? undefined
                        : "0.5556px solid var(--color-border-hairline)",
                  }}
                >
                  <dt style={{ fontSize: 20, fontWeight: 500, lineHeight: "28.6px" }}>
                    {stat.value}
                  </dt>
                  <dd style={{ fontSize: 12, lineHeight: "17.16px" }}>{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ul
            style={{
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            {HOST.facts.map((fact) => (
              <li
                key={fact.text}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  height: 24,
                  fontSize: 15,
                  lineHeight: "24px",
                }}
              >
                <AmenityGlyph name={fact.icon} />
                {fact.text}
              </li>
            ))}
          </ul>
        </div>

        <div style={{ width: 732 }}>
          <h3 style={{ ...H3, marginBottom: 16 }}>Co-Hosts</h3>
          <ul
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 238.672px)",
              rowGap: 16,
              columnGap: 8,
            }}
          >
            {HOST.coHosts.map((coHost) => (
              <li
                key={coHost.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  height: 34,
                  fontSize: 14,
                  lineHeight: "20.02px",
                }}
              >
                {coHost.avatar ? (
                  <Image
                    src={coHost.avatar}
                    alt=""
                    width={34}
                    height={34}
                    style={{
                      width: 34,
                      height: 34,
                      objectFit: "cover",
                      borderRadius: "50%",
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <span
                    aria-hidden
                    style={{
                      width: 34,
                      height: 34,
                      flexShrink: 0,
                      borderRadius: "50%",
                      background: "var(--color-bg-control)",
                      color: "initialFg" in coHost ? coHost.initialFg : undefined,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    {coHost.name.charAt(0)}
                  </span>
                )}
                {coHost.name}
              </li>
            ))}
          </ul>

          <h3 style={{ ...H3, marginTop: 30 }}>Host details</h3>
          <div style={{ marginTop: 16, fontSize: 15, lineHeight: "24px" }}>
            <div>Response rate: {HOST.responseRate}</div>
            <div>{HOST.responseTime}</div>
          </div>

          <button
            type="button"
            style={{
              marginTop: 18,
              background: "var(--color-bg-control)",
              borderRadius: 8,
              padding: "14px 24px",
              fontSize: 15,
              fontWeight: 500,
            }}
          >
            Message host
          </button>

          <div
            style={{
              marginTop: 30,
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
              color: "var(--color-text-secondary)",
              fontSize: 12,
              lineHeight: "17.16px",
            }}
          >
            <ShieldIcon size={24} />
            <p style={{ width: 519.5 }}>{HOST.paymentNotice}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
