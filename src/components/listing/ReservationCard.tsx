import Image from "next/image";
import { STAY } from "@/data/listing";
import { ChevronDownIcon, FlagIcon } from "@/components/ui/icons";

/**
 * Reservation card — VERIFIED outer geometry (Phase 1) and VERIFIED interior
 * (Phase 3; the scratchpad note the Phase 3 pass wrote was never committed, so
 * the measurements it held are transcribed here and are the record):
 *
 *   aside          [908,715,372,2015.7]; sticky card [908,715,372,508.1], top 100px
 *   promo          372x70.4, border 1px rgb(221,221,221), radius 12px,
 *                  padding 16px, margin-bottom 24px, flex gap 12px, align center
 *     - image 32x32
 *     - copy 14/400/18.2, "Terms apply" 14/500/18.2
 *     - Claim button 65.4x34, bg rgb(247,247,247), radius 8px, padding 8px 14px
 *   booking box    372x367.7, border 1px rgba(0,0,0,0.08), radius 12px,
 *                  shadow 0 6px 16px 0 rgba(0,0,0,0.12), padding 22px 24px 24px
 *     - price row  flex gap 6px baseline, margin-bottom 18px
 *                  total 22/500/31.46, unit 15/400/21.45
 *     - field box  322x117.6, border 1px rgb(176,176,176), radius 8px
 *                  top grid 160px/160px, each cell padding 10px 12px
 *                  labels 10/700/14.3, values default 14/400/20.02 margin-top 2px
 *                  guests row border-top 1px rgb(176,176,176), space-between
 *     - notice     13/400/18.59, colour rgb(113,113,113), bg rgb(247,247,247),
 *                  radius 8px, padding 8px, margin 16px 0
 *     - Reserve    322x48, radius 999px, padding 0 24px, 16/500, white text,
 *                  background-image linear-gradient(to right,
 *                    rgb(230,30,77) 0%, rgb(227,28,95) 50%, rgb(215,4,102) 100%)
 *     - footnote   colour rgb(113,113,113), margin-top 16px
 *   report row     margin-top 26px, flex gap 8px, centred, colour rgb(113,113,113)
 *
 * Phase 5 corrections, all read off the baseline captures:
 *   - the promo slot holds a green tag glyph (20x22 at (931,739), rgb(82,152,78)),
 *     not a listing photo; the Phase 3 placeholder is replaced by `TagIcon`.
 *   - the total is underlined: a 2px rule spanning the price text only,
 *     covering y 857.5..859.5 in the baseline (price baseline ~855).
 *   - the date grid carries a **vertical** rule between the two cells. VERIFIED
 *     in 02-listing-middle: a full-height 1px column at x 1094 reading
 *     rgb(176,176,176) — the same value as the field box's own border at
 *     x 933/1254 — with cell content spanning 934..1093 and 1095..1253.
 *   - the date cells' bottom padding is 12, not 10 (see DATE_CELL below).
 *   - the cancellation notice is centred, not left-aligned: its ink spans
 *     x 987..1201 against a 933..1255 box, i.e. centred on 1094.
 *   - the notice's emphasised date is primary text, not secondary. VERIFIED by
 *     the pixel histogram of that span: 57 pixels at exactly 34 against a
 *     minimum of 113 everywhere else on the line.
 */
const FIELD_LABEL = {
  fontSize: 10,
  fontWeight: 700,
  lineHeight: "14.3px",
} as const;

/**
 * The two date cells carry 12px of bottom padding, not the 10px of the guests
 * row. VERIFIED off 02-listing-middle: the reference paints the field box's
 * three horizontal rules at y 267, 326 and 383/384, i.e. a 59px date row above
 * a 57.3px guests row. 10/12 bottom padding is the only split that lands all
 * three rules and still totals the measured 117.6px box height.
 */
const DATE_CELL = {
  padding: "10px 12px 12px",
} as const;

export function ReservationCard() {
  return (
    <aside>
      <div style={{ position: "sticky", top: 100 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "var(--color-bg-surface)",
            border: "1px solid var(--color-border-card)",
            borderRadius: 12,
            padding: 16,
            marginBottom: 24,
          }}
        >
          {/* VERIFIED (Phase 8): the promo slot holds a 32x32 raster/vector
              asset with object-fit: contain, not a drawn glyph. The exact
              extracted file ships with the project. */}
          <Image
            src="/images/ui/discount.svg"
            alt=""
            width={32}
            height={32}
            unoptimized
            style={{ width: 32, height: 32, objectFit: "contain", flexShrink: 0 }}
          />
          <div style={{ flex: 1, fontSize: 14, lineHeight: "18.2px" }}>
            {STAY.promoHeadline}
            <br />
            <a href="#terms" style={{ fontWeight: 500, textDecoration: "underline" }}>
              {STAY.promoTerms}
            </a>
          </div>
          <button
            type="button"
            className="hv-fill hv-fill--from-muted"
            style={{
              height: 34,
              padding: "8px 14px",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              flexShrink: 0,
            }}
          >
            Claim
          </button>
        </div>

        <div
          style={{
            border: "1px solid var(--color-border-soft)",
            borderRadius: 12,
            boxShadow: "var(--shadow-card)",
            padding: "22px 24px 24px",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 6,
              alignItems: "baseline",
              marginBottom: 18,
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 500,
                lineHeight: "31.46px",
                textDecoration: "underline",
                textDecorationThickness: 2,
                textUnderlineOffset: 2.5,
              }}
            >
              {STAY.priceTotal}
            </span>
            <span style={{ fontSize: 15, lineHeight: "21.45px" }}>{STAY.priceUnit}</span>
          </div>

          <div
            style={{
              border: "1px solid var(--color-border-field)",
              borderRadius: 8,
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "160px 160px" }}>
              <div style={DATE_CELL}>
                <div style={FIELD_LABEL}>CHECK-IN</div>
                <div style={{ marginTop: 2 }}>{STAY.checkIn}</div>
              </div>
              <div
                style={{
                  ...DATE_CELL,
                  borderLeft: "1px solid var(--color-border-field)",
                }}
              >
                <div style={FIELD_LABEL}>CHECKOUT</div>
                <div style={{ marginTop: 2 }}>{STAY.checkOut}</div>
              </div>
            </div>
            <div
              style={{
                borderTop: "1px solid var(--color-border-field)",
                padding: "10px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={FIELD_LABEL}>GUESTS</div>
                <div style={{ marginTop: 2 }}>{STAY.guests}</div>
              </div>
              <ChevronDownIcon size={16} />
            </div>
          </div>

          <div
            style={{
              fontSize: 13,
              lineHeight: "18.59px",
              color: "var(--color-text-secondary)",
              background: "var(--color-bg-muted)",
              borderRadius: 8,
              padding: 8,
              margin: "16px 0",
              textAlign: "center",
            }}
          >
            Free cancellation before{" "}
            <b style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>
              {STAY.cancellationDeadline}
            </b>
          </div>

          <button
            type="button"
            style={{
              width: "100%",
              height: 48,
              padding: "0 24px",
              marginTop: 2,
              borderRadius: 999,
              fontSize: 16,
              fontWeight: 500,
              color: "var(--color-control-solid)",
              backgroundImage:
                "linear-gradient(to right, rgb(230,30,77) 0%, rgb(227,28,95) 50%, rgb(215,4,102) 100%)",
            }}
          >
            Reserve
          </button>

          <div
            style={{
              marginTop: 16,
              textAlign: "center",
              color: "var(--color-text-secondary)",
            }}
          >
            You won&apos;t be charged yet
          </div>
        </div>

        <div
          style={{
            marginTop: 26,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            color: "var(--color-text-secondary)",
          }}
        >
          <FlagIcon size={16} />
          <a href="#report" style={{ textDecoration: "underline" }}>
            Report this listing
          </a>
        </div>
      </div>
    </aside>
  );
}
