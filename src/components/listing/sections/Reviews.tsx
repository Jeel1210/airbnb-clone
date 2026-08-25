import Image from "next/image";
import {
  LISTING,
  RATING_BREAKDOWN,
  RATING_DISTRIBUTION,
  REVIEWS,
  REVIEW_TAGS,
} from "@/data/listing";
import {
  CheckCircleIcon,
  KeyIcon,
  MapIcon,
  PriceTagIcon,
  SpeechBubbleIcon,
  SprayBottleIcon,
  StarIcon,
} from "@/components/ui/icons";
import { OutlineButton } from "./primitives";

/**
 * Reviews — VERIFIED geometry (measured in Phase 3; the scratchpad note that pass wrote
 * was never committed, so the transcription below is the record):
 *   section       [160,2731.7,1120,1349.1], padding 48px 0, no <h2>
 *   summary       1120x313, padding 8px 0 40px
 *   ratings grid  1120x177.8, 7 tracks:
 *                 211.227 / 150.875 / 150.875 / 150.875 / 154.391 / 150.875 / 150.883
 *                 padding 8px 0 40px
 *   tag row       1120x82, flex gap 12px, padding 4px 0 30px
 *   review grid   1120x631.8, 520px / 520px, row-gap 48px, column-gap 80px,
 *                 padding-bottom 40px
 *   button        "Show all 19 reviews" 189.9x48.5
 *
 * The seven ratings tracks are "Overall rating" plus the six categories.
 *
 * Phase 5 correction. The 03 baseline's scroll offset was never recorded, so
 * this section had never actually been diffed against it; re-deriving the
 * offset (2381) exposed four structural misses, all now measured off the
 * baseline and fixed here:
 *   - the grid has no rule across its top. Each of the six category columns
 *     carries a 1px rgb(221,221,221) left border running the full column
 *     height (x 371 / 522 / 673 / 824 / 978 / 1129, y 200..330).
 *   - every category column shows a ~30x30 icon under its value, glyph top at
 *     y 266, left edge flush with the column's 24px content inset.
 *   - the histogram rows sit on a 20px pitch (bar tops y 239 / 259 / 279 / 299
 *     / 320), not 24, and the bars are count-proportional rather than
 *     "top row filled".
 *   - the review cards are set at 15px/21px, not the 16px/22.88px used in the
 *     rest of the page, and their avatar is 42x42 rather than 40x40. VERIFIED
 *     by measuring the same strings in both captures at x 812..1280: the
 *     reference renders "Aheesh" 53px wide against our 57px, "3 years on
 *     Airbnb" 104px against 110px, and the first body line 476px against
 *     501px - a uniform 0.94 ratio, far beyond the -0.94% Cereal/Manrope
 *     advance drift, which the ratings-grid labels (74px vs 75px at 16px)
 *     show is otherwise the whole difference. Body line pitch is exactly 21px
 *     (glyph bands at y 533 / 554 / 575 / 596). The avatar disc spans
 *     x 760..801 and y 689..730 with the name starting at x 814, so the
 *     header gap stays 12.
 * The tag rail is a single non-wrapping row clipped by the 1120px content box
 * (the eighth chip is cut at x 1280); each chip is 48px tall with a 12px radius,
 * set at 14/500, and carries a 20x20 raster badge (Phase 8) rather than a text
 * emoji.
 */
const RATING_BARS = [5, 4, 3, 2, 1] as const;

const RATING_ICONS = {
  spray: SprayBottleIcon,
  check: CheckCircleIcon,
  key: KeyIcon,
  speech: SpeechBubbleIcon,
  map: MapIcon,
  tag: PriceTagIcon,
} as const;

export function Reviews() {
  return (
    <section id="reviews" style={{ padding: "48px 0" }}>
      <div style={{ padding: "8px 0 40px", textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {/* VERIFIED (Phase 8): unlike the 22x36 SVG wreath in the
              Guest-favourite card, this row is a pair of raster laurels,
              72.3x110 with object-fit: fill. The exact extracted assets are
              used; the row is 143 tall with the rating set at 100/500/143. */}
          <Image
            src="/images/ui/laurel-left.png"
            alt=""
            width={72}
            height={110}
            style={{ width: 72.3, height: 110, objectFit: "fill" }}
          />
          <span style={{ fontSize: 100, fontWeight: 500, lineHeight: "143px" }}>
            {LISTING.rating}
          </span>
          <Image
            src="/images/ui/laurel-right.png"
            alt=""
            width={72}
            height={110}
            style={{ width: 72.3, height: 110, objectFit: "fill" }}
          />
        </div>
        <h2 style={{ marginTop: 8, fontSize: 22, fontWeight: 500, lineHeight: "31.46px" }}>
          Guest favourite
        </h2>
        <p
          style={{
            marginTop: 8,
            fontSize: 15,
            lineHeight: "20.25px",
            width: 420,
            marginInline: "auto",
          }}
        >
          This home is a guest favourite based on ratings, reviews and reliability
        </p>
        <button
          type="button"
          style={{ marginTop: 14, fontSize: 14, fontWeight: 500, textDecoration: "underline" }}
        >
          How reviews work
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "211.227px 150.875px 150.875px 150.875px 154.391px 150.875px 150.883px",
          padding: "8px 0 40px",
        }}
      >
        {/* VERIFIED (Phase 10, computed on the reference). The rows are a flex
            column with row-gap 3 over 17.15-tall rows — a 20.15 pitch, not the
            flat 20 we had — which is why our bars landed a pixel high and the
            column ran 2.2px long (132.0 against 129.8). The fill is a square
            block: only the track carries the 2px radius. */}
        <div style={{ paddingLeft: 24, paddingRight: 24 }}>
          <div style={{ fontWeight: 500, marginBottom: 12 }}>Overall rating</div>
          <div style={{ display: "flex", flexDirection: "column", rowGap: 3 }}>
            {RATING_BARS.map((n, i) => (
              <div
                key={n}
                style={{ display: "flex", alignItems: "center", gap: 10, height: 17.15 }}
              >
                <span style={{ fontSize: 12, lineHeight: "17.16px", width: 8 }}>{n}</span>
                <span
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 2,
                    background: "var(--color-border-hairline)",
                    overflow: "hidden",
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      height: "100%",
                      width: `${RATING_DISTRIBUTION[i]}%`,
                      background: "var(--color-text-primary)",
                    }}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>

        {RATING_BREAKDOWN.map((item) => {
          const Icon = RATING_ICONS[item.icon];
          return (
            <div
              key={item.label}
              style={{
                paddingLeft: 24,
                paddingRight: 24,
                borderLeft: "1px solid var(--color-border-card)",
              }}
            >
              {/* VERIFIED (Phase 10, computed on the reference): label
                  14/500/20.02 with margin-bottom 12, score 18/500/25.74 with
                  margin-bottom 8, then the 32x32 icon flush beneath. We had an
                  unweighted label, a 22/31.46 score and 10/4 margins, which put
                  the icon 1.1px low and made every score visibly too large. */}
              <div style={{ fontWeight: 500, marginBottom: 12 }}>{item.label}</div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 500,
                  lineHeight: "25.74px",
                  marginBottom: 8,
                }}
              >
                {item.value}
              </div>
              <div style={{ lineHeight: 0 }}>
                <Icon size={32} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="no-scrollbar" style={{ display: "flex", gap: 12, padding: "4px 0 30px", overflowX: "auto" }}>
        {REVIEW_TAGS.map((tag) => (
          <span
            key={tag.label}
            style={{
              display: "inline-flex",
              alignItems: "center",
              flex: "none",
              gap: 8,
              height: 48,
              fontSize: 14,
              border: "1px solid var(--color-border-chip)",
              borderRadius: 12,
              padding: "0 16px",
            }}
          >
            {/* VERIFIED (Phase 8): the reference paints a raster badge here,
                20x20 with object-fit: contain - not a text emoji. The exact
                extracted PNGs are used. */}
            <Image
              src={tag.chip}
              alt=""
              width={20}
              height={20}
              style={{ width: 20, height: 20, objectFit: "contain" }}
            />
            <span style={{ fontWeight: 500 }}>{tag.label}</span>
            <span style={{ color: "var(--color-text-secondary)" }}>{tag.count}</span>
          </span>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "520px 520px",
          rowGap: 48,
          columnGap: 80,
          paddingBottom: 40,
        }}
      >
        {REVIEWS.map((review) => (
          <article key={review.author} style={{ fontSize: 15, lineHeight: "21px" }}>
            <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {review.avatar ? (
                /* Both CSS dimensions pinned - see the note in Overview:
                   next/image's `aspect-ratio: auto 42 / 42` is overridden by
                   the loaded source's own ratio, which would deform the disc. */
                <Image
                  src={review.avatar}
                  alt=""
                  width={42}
                  height={42}
                  style={{
                    width: 42,
                    height: 42,
                    objectFit: "cover",
                    borderRadius: "50%",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <span
                  aria-hidden
                  style={{
                    width: 42,
                    height: 42,
                    flexShrink: 0,
                    borderRadius: "50%",
                    background: review.avatarBg ?? "var(--color-bg-control)",
                    color: review.avatarFg,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 500,
                  }}
                >
                  {review.author.charAt(0)}
                </span>
              )}
              <div>
                <div style={{ fontWeight: 500 }}>{review.author}</div>
                <div style={{ color: "var(--color-text-secondary)" }}>
                  {review.tenure}
                </div>
              </div>
            </header>
            {/* VERIFIED (Phase 10, computed on the reference): the stars/date
                row is 13 / 18.59px in rgb(34,34,34) — not the secondary grey —
                sitting 10px under the header with 6px to the body. Ours used
                the card's inherited 15 / 21 at 8/8, making every card 2.4px
                tall and pushing the sections below out of register. */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginTop: 10,
                fontSize: 13,
                lineHeight: "18.59px",
              }}
            >
              <span style={{ display: "inline-flex", gap: 1 }}>
                {Array.from({ length: 5 }, (_, i) => (
                  <StarIcon key={i} size={10} />
                ))}
              </span>
              <span>·</span>
              <span>{review.when}</span>
            </div>
            <p style={{ marginTop: 6 }}>{review.body}</p>
            {review.truncated ? (
              <button
                type="button"
                style={{ marginTop: 8, fontWeight: 500, textDecoration: "underline" }}
              >
                Show more
              </button>
            ) : null}
          </article>
        ))}
      </div>

      <OutlineButton>Show all {LISTING.reviewCount} reviews</OutlineButton>
    </section>
  );
}
