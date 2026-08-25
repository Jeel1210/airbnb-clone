/**
 * Icon set.
 *
 * IMPORTANT: none of this path data comes from the reference. Copying its SVG
 * source would be copying source code, which the plagiarism boundary in
 * CLAUDE.md forbids. These are original paths drawn to the VERIFIED box sizes
 * measured on the reference (16x16 in the header and title row, 18x18 in the
 * Lightbox controls, 24x24 in the highlight rows).
 *
 * The wordmark is likewise NOT the Airbnb logo path. The reference renders a
 * 103.4x32 wordmark in rgb(255,56,92); we occupy the same measured box with our
 * own text mark. Reproducing the real logo would be both a source copy and a
 * trademark reproduction. Documented decision — see the Phase 3 report.
 */
interface IconProps {
  size?: number;
  className?: string;
}

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function ShareIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M12 3v13" />
      <path d="M7.5 7.5 12 3l4.5 4.5" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

export function HeartIcon({ size = 16, filled = false }: IconProps & { filled?: boolean }) {
  /* VERIFIED (Phase 9): the reference's saved heart is fill rgb(255,56,92) with
     stroke NONE — keeping the 2px stroke under the fill would thicken the glyph
     by a pixel on every edge. The colour comes from the caller via
     `currentColor`. */
  return (
    <svg
      {...base(size)}
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
    >
      <path d="M12 20.5 4.2 13a4.6 4.6 0 0 1 6.5-6.5l1.3 1.3 1.3-1.3A4.6 4.6 0 0 1 19.8 13Z" />
    </svg>
  );
}

export function StarIcon({ size = 12 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="m12 2 3.1 6.7 7.2.9-5.3 5 1.4 7.2-6.4-3.6-6.4 3.6 1.4-7.2-5.3-5 7.2-.9Z" />
    </svg>
  );
}

export function SearchIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

export function GlobeIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z" />
    </svg>
  );
}

export function MenuIcon({ size = 16 }: IconProps) {
  /**
   * Phase 9 correction: this drew TWO bars; the reference's header menu has
   * THREE. The declared reference glyph is a 16x16 svg on viewBox "0 0 32 32"
   * with stroke-width 3 and butt caps, but the authority for the geometry is
   * the 1440x900 / DPR 1 baseline itself (CLAUDE.md rule 9): scanning
   * 01-listing-top for rows darker than 150 in x 1320-1400 gives ink at
   *   x 1333-1346 (14px wide), rows 39-40, 43-44, 47-48
   * i.e. three 2px bars whose centres sit exactly 4px apart. In this set's 24
   * viewBox at a 16px render that is x 1.5 -> 22.5, y 6 / 12 / 18, stroke 3 —
   * every edge landing on a whole device pixel, so nothing antialiases into
   * the four-stripe banding the 3.25px spacing produced.
   */
  return (
    <svg {...base(size)} strokeWidth={3} strokeLinecap="butt">
      <path d="M1.5 6h21" />
      <path d="M1.5 12h21" />
      <path d="M1.5 18h21" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="m5 9 7 7 7-7" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="m15 5-7 7 7 7" />
    </svg>
  );
}

/**
 * Solid chevrons for the "More stays nearby" carousel arrows — VERIFIED
 * (Phase 9): the reference draws those two at 12px on a 0 0 18 18 viewBox with
 * `fill: rgb(34,34,34)` and `stroke: none`, not as stroked outlines like the
 * chevrons above. Path drawn here to that box; not copied.
 */
const solidChevron = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 18 18",
  fill: "currentColor",
  stroke: "none" as const,
  "aria-hidden": true,
});

export function ChevronLeftSolidIcon({ size = 12 }: IconProps) {
  return (
    <svg {...solidChevron(size)}>
      <path d="M12.28 16.28 5 9l7.28-7.28 1.44 1.44L7.88 9l5.84 5.84z" />
    </svg>
  );
}

export function ChevronRightSolidIcon({ size = 12 }: IconProps) {
  return (
    <svg {...solidChevron(size)}>
      <path d="M5.72 1.72 13 9l-7.28 7.28-1.44-1.44L10.12 9 4.28 3.16z" />
    </svg>
  );
}

export function CloseIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M6 6 18 18M18 6 6 18" />
    </svg>
  );
}

export function GridIcon({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </svg>
  );
}

/**
 * Laurel branch — the "Guest favourite" wreath, drawn as one branch and
 * mirrored at the call site with `scaleX(-1)`.
 *
 * Original artwork: a stem arc with four outlined leaves fanning outward.
 * The reference's own laurel is an SVG asset; its path data is source code and
 * is deliberately NOT reproduced. Sized to the VERIFIED boxes: 22x36 in the
 * Guest-favourite card, 40x65.5 above the review rating.
 */
export function LaurelIcon({ size = 22 }: IconProps) {
  // Centre, rotation of each leaf along the stem, top to bottom. The leaves are
  // OUTLINED, not filled — that is what the baseline shows at 22px.
  const leaves: Array<[number, number, number]> = [
    [13, 9, -62],
    [9.2, 17.4, -40],
    [11.2, 25.2, -18],
    [14, 31.4, -4],
  ];
  return (
    <svg
      width={size}
      height={(size / 22) * 36}
      viewBox="0 0 22 36"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M14.2 4.8c3 4.7 4.6 9.9 4.6 15.5 0 4.5-1.2 8.4-3.7 11.6-1 1.3-2.4 1.9-3.9 1.7" />
      {leaves.map(([cx, cy, rot]) => (
        <ellipse
          key={cy}
          cx={cx}
          cy={cy}
          rx={4.8}
          ry={3}
          transform={`rotate(${rot} ${cx} ${cy})`}
        />
      ))}
    </svg>
  );
}

/**
 * Promo price tag. Original artwork, drawn to the glyph box measured in the
 * baseline capture: 20x22 at (931,739), inside the 32x32 promo slot, filled
 * rgb(82,152,78). Phase 3 had reused a listing photo here because the asset was
 * uncatalogued; the Phase 5 baseline shows a green tag, which resolves it.
 */
export function TagIcon({ size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={(size / 20) * 22}
      viewBox="0 0 20 22"
      fill="rgb(82,152,78)"
      aria-hidden
    >
      <path d="M9.1 1.2a3 3 0 0 1 2.2.9l7.1 7.1a3 3 0 0 1 0 4.3l-5.9 5.9a3 3 0 0 1-4.3 0L1.1 12.3a3 3 0 0 1-.9-2.2l.2-6a3 3 0 0 1 2.9-2.9ZM5.6 5.1a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
    </svg>
  );
}

/**
 * Rating-category icons for the Reviews breakdown.
 *
 * VERIFIED from the 03-listing-lower baseline (Phase 5): each glyph occupies a
 * ~30x30 box whose left edge sits at the column's content left, top at y=266.
 * The stroke reads 2px solid at DPR 1 (sampled across the Accuracy circle at
 * y=282: x 548-549 and 576-577 fully dark, outer diameter 30). Original paths
 * drawn to those measurements — no reference SVG data.
 */
const rate = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 32 32",
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

/**
 * Cleanliness — REWRITTEN (Phase 10).
 *
 * REFERENCE: a trigger spray bottle. A hollow wedge-shaped trigger handle
 *   across the top, a nozzle box with its own aperture at the top right, a
 *   short spray tick curling off it, three sparkles in the top-right corner,
 *   a two-line neck, shoulders splaying outward, and a wide rounded body
 *   filling the lower third with one curved fold across its top.
 * CURRENT (before): a symmetric upright bottle — small rectangular cap, a
 *   nozzle stub pointing right, three dashes and a waist band. The silhouette
 *   read as a flask, not a trigger sprayer, and was the largest single glyph
 *   mismatch in the ratings grid.
 * FIX: redrawn to the measured geometry below. Read by cloning the reference's
 *   svg node in-page, rasterising it to a canvas at 64x64 and 40x40 and
 *   reading back the alpha channel — no source, markup or path data involved.
 *   Bitmap pixel coordinates divided by 2 (64px pass) give viewBox units:
 *     head       top edge y1 from x9.5 to x23.5; left corner (6,4.6); bottom
 *                edge y9 from x8.5 to x16; nozzle floor y5.5 back to x15
 *     nozzle     inner wall x18.3, y1..5.5
 *     sparkles   (29.8,1) (26.8,4.9) (29.8,8.8), ~2 units across
 *     neck       x10.8 and x15.3, y9..13
 *     body       x4.8..20.8, y19.4..30.4, corner radius ~2.4
 */
export function SprayBottleIcon({ size = 32 }: IconProps) {
  return (
    <svg {...rate(size)}>
      <path d="M29.8 1h.01M26.8 4.9h.01M29.8 8.8h.01" strokeWidth={2.2} />
      <path d="M9.5 1h14v4.5h-8.5l1 3.5H8.5L6 4.6Z" />
      <path d="M18.3 1v4.5" />
      <path d="M18.6 6.3c0 1.7.6 2.9 2 4.4" />
      <path d="M10.8 9v4M15.3 9v4" />
      <path d="M10.8 13 4.8 19.4M15.3 13l5.5 5.9" />
      <rect x={4.8} y={19.4} width={16} height={11} rx={2.4} />
      <path d="M4.8 19.6c4.4.6 10.4 2 16 3.8" />
    </svg>
  );
}

export function CheckCircleIcon({ size = 32 }: IconProps) {
  return (
    <svg {...rate(size)}>
      <circle cx={16} cy={16} r={14} />
      <path d="m10 16.5 4 4 8-8.5" />
    </svg>
  );
}

/**
 * Check-in — REWRITTEN (Phase 10).
 *
 * REFERENCE: a key. Bow centred (12.7,12.3) with an outer radius of 11.3 at a
 *   2.6-unit stroke, a small hole set up and left of centre at (10.2,10), and
 *   a shaft leaving the bow at about 4 o'clock for the (30.6,30.6) corner with
 *   a single bit stepping off its lower-left edge.
 * CURRENT (before): a thin r8 ring with a thin diagonal stick and a 3.4-unit
 *   tick — at 32px it read as a magnifying glass, not a key.
 * FIX: same measured glyph the "House rules" mark in Things to know was drawn
 *   from — the reference reuses one key for both — so this now delegates to it
 *   rather than carrying a second, divergent copy. Measured by canvas
 *   rasterisation of the reference's svg node; bitmap read at 48x48 and
 *   divided by 1.5 for the numbers above.
 */
export function KeyIcon({ size = 32 }: IconProps) {
  return <HouseKeyIcon size={size} />;
}

export function SpeechBubbleIcon({ size = 32 }: IconProps) {
  return (
    <svg {...rate(size)}>
      {/* REFERENCE: a rounded speech bubble spanning x1.3..30.7 / y2.7..25.3
          with a 4-unit corner radius and a short symmetric tail dropping from
          the *centre* of its bottom edge to (15.7,30).
          CURRENT (before): a smaller bubble, x3..29 / y6..23, with a long tail
          hanging off the bottom *left*.
          FIX: redrawn to the measured box. Read by rasterising the reference's
          svg node to a 48x48 canvas and reading the alpha channel; the walls
          sit at bitmap x2/x45 and y4/y38, the tail opening at x19..28 and its
          point at (23.5,45) — divide by 1.5 for the units used here. */}
      <path d="M5.3 2.7h21.4a4 4 0 0 1 4 4v14.6a4 4 0 0 1-4 4h-8l-3 4.7-3-4.7H5.3a4 4 0 0 1-4-4V6.7a4 4 0 0 1 4-4Z" />
    </svg>
  );
}

export function MapIcon({ size = 32 }: IconProps) {
  return (
    <svg {...rate(size)}>
      {/* REFERENCE: the same three-panel folded map, but taller and sitting
          higher — folds at x1.8 / 10 / 20 / 29.8, panel tops alternating
          4.7 / 2.2 / 4.7 / 2.2 and bottoms 27.4 / 24.9 / 27.4 / 24.9, so every
          panel is 22.7 tall.
          CURRENT (before): the right shape 2.7 units low and 1.7 units short
          (tops 7.5 / 4, bottoms 28.5 / 25).
          FIX: coordinates only — the fold pattern was already correct. Measured
          by canvas rasterisation of the reference's svg node at 48x48 (walls at
          bitmap x2/x15/x30/x44, top edge y7/y3/y6.5/y3, bottom y40/y38/y40/y37),
          divided by 1.5. */}
      <path d="M1.8 4.7 10 2.2l10 2.5 9.8-2.5v22.7l-9.8 2.5-10-2.5-8.2 2.5z" />
      <path d="M10 2.2v22.7M20 4.7v22.7" />
    </svg>
  );
}

export function PriceTagIcon({ size = 32 }: IconProps) {
  return (
    <svg {...rate(size)}>
      <path d="M15.4 3H5.6A2.6 2.6 0 0 0 3 5.6v9.8a2.6 2.6 0 0 0 .8 1.9l11.7 11.7a2.6 2.6 0 0 0 3.7 0l9.8-9.8a2.6 2.6 0 0 0 0-3.7L17.3 3.8a2.6 2.6 0 0 0-1.9-.8Z" />
      {/* The tag outline matches the reference and is left alone. Only the
          hole differed: the reference draws it as a thick ring — outer radius
          ~3.3, a bare half-unit of white inside — where ours was a thin r2.4
          at a 1.6 stroke. VERIFIED by the same 48x48 canvas rasterisation. */}
      <circle cx={9.6} cy={9.6} r={2} strokeWidth={2.6} />
    </svg>
  );
}

export function FlagIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M5 21V4" />
      <path d="M5 4h11l-2 4 2 4H5" />
    </svg>
  );
}

export function TranslateIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M3 6h9" />
      <path d="M7.5 4v2c0 4-2 6.5-4.5 8" />
      <path d="M6 11c1.5 2.5 3.5 4 6 4.5" />
      <path d="m12.5 20 4-9 4 9" />
      <path d="M14 17h5" />
    </svg>
  );
}

export function AmenityIcon({ size = 24 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17" />
    </svg>
  );
}

export function BedIcon({ size = 24 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7" />
      <path d="M3 14h18" />
      <path d="M6.5 9V7a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 17.5 7v2" />
    </svg>
  );
}

export function SofaIcon({ size = 24 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M4 12V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" />
      <path d="M3 12a1.8 1.8 0 0 1 1.8 1.8V17h14.4v-3.2A1.8 1.8 0 0 1 21 12" />
      <path d="M7 17v2m10-2v2" />
    </svg>
  );
}

export function Wordmark({ width = 103.4, height = 32 }: { width?: number; height?: number }) {
  return (
    <span
      aria-label="airbnb"
      role="img"
      style={{
        display: "inline-flex",
        alignItems: "center",
        width,
        height,
        color: "var(--color-brand)",
        fontSize: 24,
        fontWeight: 700,
        letterSpacing: "-0.02em",
        lineHeight: 1,
      }}
    >
      airbnb
    </span>
  );
}

/**
 * Payment-protection mark under "Message host" — VERIFIED 24x24, fill
 * rgb(113,113,113), on a `0 0 32 32` viewBox. Original path, as everywhere in
 * this file.
 */
export function ShieldIcon({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ flexShrink: 0 }}
    >
      <path d="M16 3 5 7v9c0 7 4.6 11.6 11 13 6.4-1.4 11-6 11-13V7z" />
      <path d="m11.5 16 3.2 3.2 6-6.4" />
    </svg>
  );
}

/**
 * "Things to know" column marks — VERIFIED (Phase 10).
 *
 * The reference renders a 24x24 filled svg on a `0 0 32 32` viewBox above each
 * column heading; the clone had no icon row at all, which is most of why the
 * section came out 26.5px short. The glyphs could not be read from a Chrome
 * screenshot (the reference tab is never repainted while backgrounded, so the
 * capture is a stale frame) and Playwright cannot reach the site at all — it is
 * served a Vercel bot checkpoint. They were instead rasterised *in the page* to
 * a canvas and read back as an alpha bitmap, giving an exact 48x48 rendering of
 * each mark without ever reading its source. Divide those pixel coordinates by
 * 1.5 for the values below. As everywhere in this file the path data is our own.
 *
 *   cancellation  calendar, frame px 3..44 both axes (stroke 3px), two hangers
 *                 px 15-17 and 30-32 running rows 0..8, header rule rows 15-17,
 *                 cross inside px x16..30 / y21..36
 *   house rules   key, bow px 2..36 wide (stroke 4px) with a px 11..20 ring
 *                 hole, shaft leaving the bow at px 32,26 for the px 46,46
 *                 corner, one bit stepping off it at px 25..36 / rows 36..41
 *   safety        shield, apex px 23.5, shoulders px 4 / 43 at row 10, sides
 *                 vertical to row 26, tip px 23,45, centre rule rows 6..45
 */
export function CalendarCrossIcon({ size = 24 }: IconProps) {
  return (
    <svg {...rate(size)}>
      <rect x={3} y={3} width={26} height={26} rx={2} />
      <path d="M10.7 0v6M20.7 0v6" />
      <path d="M3 11h26" />
      <path d="m11 14.5 8.7 9.3M19.7 14.5 11 23.8" />
    </svg>
  );
}

export function HouseKeyIcon({ size = 24 }: IconProps) {
  return (
    <svg {...rate(size)} strokeWidth={2.6}>
      <circle cx={12.7} cy={12.3} r={10} />
      <circle cx={10.2} cy={10} r={2} strokeWidth={2} />
      <path d="m20 18 10.6 12.6" />
      <path d="M17.6 24.4v2h8.9" />
    </svg>
  );
}

export function ShieldOutlineIcon({ size = 24 }: IconProps) {
  return (
    <svg {...rate(size)} strokeWidth={2.6}>
      <path d="M15.7 1.5 3.7 6.5v11c0 6.2 5.2 10.7 12 12.8 6.8-2.1 12-6.6 12-12.8v-11Z" />
      <path d="M15.7 2v28" />
    </svg>
  );
}
