"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AMENITIES,
  DESCRIPTION,
  HIGHLIGHTS,
  HOST,
  LISTING,
  SLEEPING_ARRANGEMENTS,
  TOTAL_AMENITIES,
  TRANSLATION_NOTICE,
  UNAVAILABLE_AMENITIES,
} from "@/data/listing";
import { photoAt, photoSrc } from "@/data/photos";
import { AmenityGlyph } from "@/components/ui/amenity-icons";
import {
  ChevronRightIcon,
  LaurelIcon,
  StarIcon,
  TranslateIcon,
} from "@/components/ui/icons";
import { OutlineButton, SectionDivider } from "./primitives";
import { StayCalendar } from "./StayCalendar";

/**
 * Left content column — VERIFIED geometry (measured in Phase 3; the scratchpad note that pass wrote
 * was never committed, so the transcription below is the record):
 *   column                  [160,715,652,...]
 *   subtitle block          652x78.9, padding-bottom 24px
 *     h2                    22/500/26
 *     facts                 16/400/22.88, margin-top 6px
 *   guest-favourite card    652x81.2, border 1px rgb(221,221,221), radius 16px,
 *                           padding 16px 28px, margin-top 8px, flex gap 22px
 *   host row                avatar 46x46 radius 50%
 *     "Hosted by ..."       16/500/22.88
 *     "2 years hosting"     colour rgb(113,113,113), margin-top 2px
 *   highlights              border-top hairline, padding 32px 0,
 *                           flex column gap 24px; rows flex gap 24px, icon 24x24
 *   description             border-top hairline, padding 26px 0 32px
 *     translation notice    bg rgb(247,247,247), radius 12px, padding 16px 18px,
 *                           margin-bottom 8px, flex gap 10px
 *   where you'll sleep      border-top hairline, padding 32px 0
 *     h2 margin-bottom 24px; grid 318px/318px gap 16px
 *   what this place offers  border-top hairline, padding 32px 0
 *     grid 322px/322px, row-gap 16px, column-gap 8px, margin-bottom 24px
 *     each item 322x32, 16/400/22.88, padding 4px 0, flex gap 16px
 */
const HEADING = { fontSize: 22, fontWeight: 500, lineHeight: "26px" } as const;


export function Overview({ onOpenAmenities }: { onOpenAmenities: () => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <div style={{ paddingBottom: 24 }}>
        <h2 style={HEADING}>{LISTING.subtitle}</h2>
        <div style={{ marginTop: 6, fontSize: 16, lineHeight: "22.88px" }}>
          {LISTING.facts}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          border: "1px solid var(--color-border-card)",
          borderRadius: 16,
          padding: "16px 28px",
          marginTop: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <LaurelIcon size={22} />
          <span
            style={{
              fontSize: 15,
              fontWeight: 500,
              lineHeight: "17.25px",
              textAlign: "center",
            }}
          >
            Guest
            <br />
            favourite
          </span>
          <span style={{ transform: "scaleX(-1)", display: "inline-flex" }}>
            <LaurelIcon size={22} />
          </span>
        </div>

        <div style={{ flex: 1, fontSize: 14, lineHeight: "18.2px" }}>
          {LISTING.guestFavouriteNote}
        </div>

        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 500, lineHeight: "26px" }}>
            {LISTING.rating}
          </div>
          <div
            style={{
              display: "flex",
              gap: 1,
              justifyContent: "center",
              marginTop: 2,
            }}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <StarIcon key={i} size={10} />
            ))}
          </div>
        </div>

        <span
          aria-hidden
          style={{
            width: 1,
            alignSelf: "stretch",
            background: "var(--color-border-hairline)",
          }}
        />

        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 500, lineHeight: "26px" }}>
            {LISTING.reviewCount}
          </div>
          <div
            style={{
              marginTop: 2,
              fontSize: 12,
              textDecoration: "underline",
              whiteSpace: "nowrap",
            }}
          >
            Reviews
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "24px 0",
        }}
      >
        {/* VERIFIED (Phase 8): the host mark is the Mirashya Homes logo, not a
            listing photo — the same 240x240 asset the Meet-your-host card uses
            at 88px. Both CSS dimensions are pinned: next/image emits
            `aspect-ratio: auto 46 / 46`, and once the source loads `auto`
            adopts the file's own ratio, turning the circle into an ellipse. */}
        <Image
          src={HOST.avatar}
          alt=""
          width={46}
          height={46}
          style={{ width: 46, height: 46, objectFit: "cover", borderRadius: "50%" }}
        />
        <div>
          <div style={{ fontSize: 16, fontWeight: 500, lineHeight: "22.88px" }}>
            Hosted by {HOST.name}
          </div>
          <div style={{ marginTop: 2, color: "var(--color-text-secondary)" }}>
            {HOST.yearsHosting} years hosting
          </div>
        </div>
      </div>

      <SectionDivider style={{ padding: "32px 0", display: "flex", flexDirection: "column", gap: 24 }}>
        {HIGHLIGHTS.map((h) => (
          <div key={h.title} style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
            <div style={{ width: 24, height: 24, flexShrink: 0 }}>
              <AmenityGlyph name={h.title} />
            </div>
            <div>
              {/* VERIFIED (Phase 10, computed on the reference): the highlight
                  title is 14 / 500 / 20px and the body sits 2px under it. Phase
                  3 had transcribed 16 / 500 / 22.88 here, which made each row
                  42.9 tall against the reference's 42.0 and started the drift
                  that pushed everything below out of alignment. */}
              <div style={{ fontSize: 14, fontWeight: 500, lineHeight: "20px" }}>
                {h.title}
              </div>
              <div style={{ marginTop: 2, color: "var(--color-text-secondary)" }}>
                {h.body}
              </div>
            </div>
          </div>
        ))}
      </SectionDivider>

      <SectionDivider style={{ padding: "26px 0 32px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "var(--color-bg-muted)",
            borderRadius: 12,
            padding: "16px 18px",
            marginBottom: 8,
          }}
        >
          <TranslateIcon size={20} />
          <span>
            {TRANSLATION_NOTICE}{" "}
            <a href="#original" style={{ fontWeight: 500, textDecoration: "underline" }}>
              Show original
            </a>
          </span>
        </div>
        {/* VERIFIED (Phase 8, computed on the live reference): the collapsed
            paragraph is `white-space: pre-line`, 16/24, max-height 99.2px,
            overflow hidden, under
            `mask-image: linear-gradient(rgb(0,0,0) 62%, rgba(0,0,0,0))`.
            (Phase 5 had derived 96px / 60% from row-ink profiling of the
            baseline capture; the computed values supersede it.)

            The reference's own "Show more" is inert — clicking it leaves the
            paragraph at 99.2px. The assignment asks for a working control, so
            the expanded state is an original extension: the clamp and the mask
            are lifted together and the label becomes "Show less". */}
        <p
          id="description-body"
          style={{
            fontSize: 16,
            lineHeight: "24px",
            whiteSpace: "pre-line",
            ...(expanded
              ? {}
              : {
                  maxHeight: 99.2,
                  overflow: "hidden",
                  maskImage:
                    "linear-gradient(to bottom, #000 62%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, #000 62%, transparent 100%)",
                }),
          }}
        >
          {DESCRIPTION}
        </p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls="description-body"
          style={{
            marginTop: 14,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 16,
            fontWeight: 500,
            textDecoration: "underline",
          }}
        >
          {expanded ? "Show less" : "Show more"}
          <span
            style={{
              display: "inline-flex",
              transform: expanded ? "rotate(180deg)" : undefined,
            }}
          >
            <ChevronRightIcon size={14} />
          </span>
        </button>
      </SectionDivider>

      <SectionDivider style={{ padding: "32px 0" }}>
        <h2 style={{ ...HEADING, marginBottom: 24 }}>Where you&apos;ll sleep</h2>
        {/* VERIFIED from the 02-listing-middle baseline (Phase 5): each card is
            a 318x212 photo with radius 8, then the room name and its detail —
            no border, no padding, no icon. Phase 3 had built an
            icon-in-a-bordered-box card because this scroll state had never been
            captured. Phase 10 re-measured the card on the reference: photo
            318 x 212, name 15 / 500 / 21.45 at margin-top 14, detail
            14 / 400 / 20.02 at margin-top 2 (grid height 269.5). Phase 5 had
            used 213 / 16 / 22.88, which mis-scaled the cover crop of both
            photos and was the largest cluster in the 02 diff. */}
        <div style={{ display: "grid", gridTemplateColumns: "318px 318px", gap: 16 }}>
          {SLEEPING_ARRANGEMENTS.map((room) => (
            <div key={room.room}>
              <div
                style={{
                  position: "relative",
                  width: 318,
                  height: 212,
                  borderRadius: 8,
                  overflow: "hidden",
                }}
              >
                <Image
                  src={photoSrc(photoAt(room.photo))}
                  alt=""
                  fill
                  sizes="318px"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontSize: 15,
                  fontWeight: 500,
                  lineHeight: "21.45px",
                }}
              >
                {room.room}
              </div>
              <div
                style={{
                  marginTop: 2,
                  fontSize: 14,
                  lineHeight: "20.02px",
                  color: "var(--color-text-secondary)",
                }}
              >
                {room.detail}
              </div>
            </div>
          ))}
        </div>
      </SectionDivider>

      <SectionDivider id="amenities" style={{ padding: "32px 0" }}>
        <h2 style={{ ...HEADING, marginBottom: 24 }}>What this place offers</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "322px 322px",
            rowGap: 16,
            columnGap: 8,
            marginBottom: 24,
          }}
        >
          {AMENITIES.map((amenity) => {
            const unavailable = UNAVAILABLE_AMENITIES.has(amenity);
            return (
              <div
                key={amenity}
                style={{
                  height: 32,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "4px 0",
                  fontSize: 16,
                  lineHeight: "22.88px",
                  // VERIFIED: unavailable rows take rgb(113,113,113) on the row
                  // itself, so the glyph inherits the same grey through
                  // currentColor, and strike through the label only.
                  color: unavailable ? "var(--color-text-secondary)" : undefined,
                  textDecoration: unavailable ? "line-through" : undefined,
                }}
              >
                <AmenityGlyph name={amenity} struck={unavailable} />
                {amenity}
              </div>
            );
          })}
        </div>
        <OutlineButton onClick={onOpenAmenities}>
          Show all {TOTAL_AMENITIES} amenities
        </OutlineButton>
      </SectionDivider>

      <SectionDivider style={{ padding: "32px 0" }}>
        <StayCalendar />
      </SectionDivider>
    </div>
  );
}
