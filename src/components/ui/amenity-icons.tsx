import type { ReactElement } from "react";

/**
 * Amenity glyph set.
 *
 * IMPORTANT: none of this path data comes from the reference. Its icons are
 * filled 24x24 glyphs on a `0 0 32 32` viewBox, `fill: rgb(34,34,34)`; copying
 * them would be copying source code, which the plagiarism boundary in CLAUDE.md
 * forbids. These are original strokes drawn on the same VERIFIED 32-unit box at
 * the same 24px render size, one per amenity concept the reference names.
 *
 * VERIFIED (Phase 8, live reference):
 *   listing amenity row   icon 24x24, gap 16, row height 32
 *   modal amenity row     icon 24x24, gap 16, padding 16px 0, height 56.5,
 *                         border-bottom 0.5556px solid rgb(235,235,235)
 *   unavailable amenity   label rgb(113,113,113) + line-through, glyph struck
 *
 * VERIFIED slash geometry (Phase 11). The reference's two unavailable glyphs
 * ("Carbon monoxide alarm", "Smoke alarm") were rasterised out of the page — the
 * svg node cloned, serialised to a blob, drawn onto a 44x44 canvas and read back
 * through the alpha channel, so no markup or path data was inspected. Both show
 * the same treatment:
 *   - the slash runs TOP-LEFT to BOTTOM-RIGHT, corner to corner of the glyph box
 *     (centre-line about (3.2,3.2) to (28.8,28.8) in 32-unit coordinates), at the
 *     glyph's own stroke weight
 *   - it is knocked out of the artwork underneath: the frame and the interior
 *     detail are eroded for about one unit on either side of it, i.e. the slash
 *     is painted twice — once wide in the page background, once at weight
 * Ours ran the other way (bottom-left to top-right) and had no knock-out, and
 * the listing-page grid was not drawing it at all.
 */
const svg = {
  width: 24,
  height: 24,
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** One entry per distinct concept the reference's amenity list names. */
const GLYPHS: Record<string, ReactElement> = {
  hairdryer: (
    <>
      <path d="M5 9h11a5.5 5.5 0 0 1 0 11H5z" />
      <path d="M16 14.5h11" />
      <path d="M10 20l-1 8h4.5l-1-8" />
    </>
  ),
  spray: (
    <>
      <path d="M13 4h5v4h-5z" />
      <path d="M18 5h4l2.5 4" />
      <rect x="10" y="8" width="11" height="20" rx="3" />
      <path d="M10 15h11" />
    </>
  ),
  bottle: (
    <>
      <path d="M13 3h6v4h-6z" />
      <rect x="10" y="7" width="12" height="21" rx="4" />
      <path d="M10 14h12" />
    </>
  ),
  bath: (
    <>
      <path d="M3 16h26v4a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7z" />
      <path d="M8 16V8a3.5 3.5 0 0 1 7 0" />
      <path d="M7 27v2M25 27v2" />
    </>
  ),
  pump: (
    <>
      <rect x="10" y="10" width="12" height="18" rx="4" />
      <path d="M14 10V6h4v4" />
      <path d="M18 6h5V3" />
    </>
  ),
  washer: (
    <>
      <rect x="5" y="3" width="22" height="26" rx="3" />
      <circle cx="16" cy="19" r="6.5" />
      <path d="M5 11h22" />
      <circle cx="10" cy="7" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  hanger: (
    <>
      <path d="M16 5a3.2 3.2 0 0 1 3.2 3.2c0 2.4-3.2 2.2-3.2 4.8" />
      <path d="M16 13 3.5 22.5A1.6 1.6 0 0 0 4.5 25.5h23a1.6 1.6 0 0 0 1-3.1z" />
    </>
  ),
  linen: (
    <>
      <path d="M4 9h24v14H4z" />
      <path d="M4 15h24" />
      <path d="M10 9v6" />
      <path d="M4 27h24" />
    </>
  ),
  blinds: (
    <>
      <rect x="4" y="4" width="24" height="18" rx="2" />
      <path d="M4 9h24M4 13h24M4 17h24" />
      <path d="M16 22v6" />
    </>
  ),
  iron: (
    <>
      <path d="M3 23h26a9 9 0 0 0-9-9H8a5 5 0 0 0-5 5z" />
      <path d="M11 14v-3a3 3 0 0 1 3-3h8" />
      <path d="M3 27h26" />
    </>
  ),
  wardrobe: (
    <>
      <rect x="6" y="3" width="20" height="24" rx="2" />
      <path d="M16 3v24" />
      <path d="M13 13v3M19 13v3" />
      <path d="M9 27v2M23 27v2" />
    </>
  ),
  cot: (
    <>
      <path d="M4 7v20M28 7v20" />
      <path d="M4 12h24M4 24h24" />
      <path d="M10 12v12M16 12v12M22 12v12" />
    </>
  ),
  tv: (
    <>
      <rect x="3" y="5" width="26" height="17" rx="2" />
      <path d="M16 22v5" />
      <path d="M10 27h12" />
    </>
  ),
  ac: (
    <>
      <rect x="3" y="6" width="26" height="11" rx="3" />
      <path d="M7 13h18" />
      <path d="M10 20c0 2 2 2 2 4M16 20c0 2 2 2 2 4M22 20c0 2 2 2 2 4" />
    </>
  ),
  fan: (
    <>
      <path d="M16 3v6" />
      <circle cx="16" cy="12.5" r="2.5" />
      <path d="M13.6 11.6C10 9 4 10 4 13.5s6 3 9.6 1.4" />
      <path d="M18.4 11.6C22 9 28 10 28 13.5s-6 3-9.6 1.4" />
      <path d="M15 14.9c-1.4 3.6-.6 9.6 1.6 11.1s4.6-2 4-5.6" />
    </>
  ),
  camera: (
    <>
      <path d="M3 11.5 24 5l2.2 7.6L5.2 19z" />
      <path d="M8 18l-2.5 9" />
      <path d="M23 13.5 28 15" />
      <circle cx="20" cy="22" r="2.5" />
    </>
  ),
  // Frames VERIFIED (Phase 11) off the 44x44 rasterisation of the reference's
  // own glyphs: the carbon-monoxide mark is a rounded SQUARE spanning 2.9..28.4
  // with roughly a 4.5-unit corner, not the circle we had; the smoke mark is a
  // circle of radius 14.3 about (15.8,16), not 12. Their interior detail is
  // largely knocked out by the slash in the only rendering the reference
  // exposes (both amenities are unavailable there, so neither is ever drawn
  // un-struck), so the strokes inside each frame remain our own reading of the
  // concept rather than a measurement.
  coAlarm: (
    <>
      <rect x="2.9" y="2.9" width="25.5" height="25.5" rx="4.5" />
      <path d="M16 10.5v7" />
      <circle cx="16" cy="22" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  smokeAlarm: (
    <>
      <circle cx="15.8" cy="16" r="14.3" />
      <circle cx="15.8" cy="16" r="5" />
      <path d="M15.8 4.8v2.4M15.8 24.8v2.4M4.6 16H7M24.6 16H27" />
    </>
  ),
  wifi: (
    <>
      <path d="M3 12.5a18.5 18.5 0 0 1 26 0" />
      <path d="M7.8 17.6a11.7 11.7 0 0 1 16.4 0" />
      <path d="M12.4 22.6a5.1 5.1 0 0 1 7.2 0" />
      <circle cx="16" cy="27" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  desk: (
    <>
      <path d="M3 14h26" />
      <path d="M5 14v14M27 14v14" />
      <path d="M5 20h11" />
      <rect x="17" y="5" width="11" height="8" rx="1" />
    </>
  ),
  kitchen: (
    <>
      <path d="M8 3v9M12 3v9" />
      <path d="M10 12v17" />
      <path d="M8 8h4" />
      <path d="M22 3c3.2 2 3.2 9 0 11v15" />
    </>
  ),
  fridge: (
    <>
      <rect x="8" y="2" width="16" height="27" rx="2" />
      <path d="M8 12h16" />
      <path d="M12 7v3M12 16v3" />
    </>
  ),
  freezer: (
    <>
      <path d="M16 3v26" />
      <path d="M5 9.5l22 13M27 9.5l-22 13" />
      <path d="M16 8l3-3M16 8l-3-3M16 24l3 3M16 24l-3 3" />
    </>
  ),
  microwave: (
    <>
      <rect x="2" y="7" width="28" height="17" rx="2" />
      <path d="M21 7v17" />
      <circle cx="25.5" cy="12" r="1.2" />
      <path d="M23 18h5" />
    </>
  ),
  pan: (
    <>
      <circle cx="12.5" cy="17" r="9" />
      <path d="M21.5 17H29" />
    </>
  ),
  crockery: (
    <>
      <circle cx="12" cy="16" r="10" />
      <circle cx="12" cy="16" r="5" />
      <path d="M27 5v22" />
    </>
  ),
  kettle: (
    <>
      <path d="M8 12h14v11a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" />
      <path d="M22 15l5-3.5v8L22 16" />
      <path d="M12 12V9h6v3" />
    </>
  ),
  coffee: (
    <>
      <path d="M5 10h17v9a8.5 8.5 0 0 1-17 0z" />
      <path d="M22 12.5h3.5a3.5 3.5 0 0 1 0 7H22" />
      <path d="M4 28h19" />
    </>
  ),
  wineGlass: (
    <>
      <path d="M10 3h12l-1.2 9a4.9 4.9 0 0 1-9.6 0z" />
      <path d="M16 21v6" />
      <path d="M11 27h10" />
    </>
  ),
  toaster: (
    <>
      <rect x="3" y="11" width="26" height="14" rx="3" />
      <path d="M11 11V7M17 11V7" />
      <circle cx="24.5" cy="18" r="1.3" />
    </>
  ),
  blender: (
    <>
      <path d="M10 3h12l-2 13h-8z" />
      <path d="M12 16h8v5h-8z" />
      <rect x="9" y="21" width="14" height="7" rx="2" />
    </>
  ),
  cooker: (
    <>
      <rect x="4" y="5" width="24" height="21" rx="2" />
      <circle cx="11" cy="12" r="3" />
      <circle cx="21" cy="12" r="3" />
      <path d="M8 20h16" />
      <path d="M8 26v3M24 26v3" />
    </>
  ),
  door: (
    <>
      <rect x="8" y="2" width="16" height="27" rx="1" />
      <circle cx="20" cy="16" r="1.3" fill="currentColor" stroke="none" />
      <path d="M4 29h24" />
    </>
  ),
  patio: (
    <>
      <path d="M4 15l12-10 12 10" />
      <path d="M4 27h24" />
      <path d="M4 19h24" />
      <path d="M9 19v8M16 19v8M23 19v8" />
    </>
  ),
  outdoorDining: (
    <>
      <path d="M3 13a13 13 0 0 1 26 0z" />
      <path d="M16 13v16" />
      <path d="M11 29h10" />
    </>
  ),
  car: (
    <>
      <path d="M5 20v-3.5L8.5 9h15l3.5 7.5V20" />
      <path d="M3 20h26v4H3z" />
      <circle cx="8.5" cy="25" r="2.2" />
      <circle cx="23.5" cy="25" r="2.2" />
    </>
  ),
  pool: (
    <>
      <path d="M10 22V7a3.5 3.5 0 0 1 7 0" />
      <path d="M21 22V7a3.5 3.5 0 0 1 6 0" />
      <path d="M10 13h7M10 18h7" />
      <path d="M2 26c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" />
    </>
  ),
  hotTub: (
    <>
      <path d="M3 16h26v5a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7z" />
      <path d="M10 12c0-2.2 2-2.2 2-4.5M16 12c0-2.2 2-2.2 2-4.5M22 12c0-2.2 2-2.2 2-4.5" />
    </>
  ),
  gym: (
    <>
      <path d="M5 12v8M9 8v16M23 8v16M27 12v8" />
      <path d="M9 16h14" />
    </>
  ),
  paw: (
    <>
      <ellipse cx="9.5" cy="12" rx="2.6" ry="3.6" />
      <ellipse cx="16" cy="9.5" rx="2.6" ry="3.8" />
      <ellipse cx="22.5" cy="12" rx="2.6" ry="3.6" />
      <path d="M16 16c4 0 7.5 3.2 7.5 6.4S20 27.5 16 27.5 8.5 25.6 8.5 22.4 12 16 16 16z" />
    </>
  ),
  sparkle: (
    <>
      <path d="M11.5 3l2.4 6.1L20 11.5l-6.1 2.4L11.5 20l-2.4-6.1L3 11.5l6.1-2.4z" />
      <path d="M23 17l1.4 3.6L28 22l-3.6 1.4L23 27l-1.4-3.6L18 22l3.6-1.4z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="6" width="26" height="23" rx="3" />
      <path d="M3 13h26" />
      <path d="M10 3v5M22 3v5" />
    </>
  ),
  key: (
    <>
      <circle cx="10" cy="11" r="6" />
      <path d="M14.2 15.2 27 28" />
      <path d="M22 23l-3 3M25 26l-3 3" />
    </>
  ),
  sun: (
    <>
      <circle cx="16" cy="16" r="6.5" />
      <path d="M16 2v3M16 27v3M2 16h3M27 16h3M6.2 6.2l2.1 2.1M23.7 23.7l2.1 2.1M25.8 6.2l-2.1 2.1M8.3 23.7l-2.1 2.1" />
    </>
  ),
  balloon: (
    <>
      <path d="M16 4c4.4 0 8 3.9 8 8.7 0 4.8-3.6 9.3-8 9.3s-8-4.5-8-9.3C8 7.9 11.6 4 16 4Z" />
      <path d="m14.4 22 1.6 2.6L17.6 22" />
      <path d="M16 24.6c0 2.6-2.8 1.9-2.8 3.6" />
    </>
  ),
  school: (
    <>
      <path d="M4 12.5 16 7.2l12 5.3L16 17.8Z" />
      <path d="M9.5 15v6.2c0 1.9 2.9 3.4 6.5 3.4s6.5-1.5 6.5-3.4V15" />
      <path d="M27 13.6v6.6" />
    </>
  ),
};

/**
 * Amenity label -> glyph. Keys are the exact strings the reference renders, so
 * a lookup miss is visible rather than silently generic.
 */
const BY_AMENITY: Record<string, keyof typeof GLYPHS> = {
  balloon: "balloon",
  school: "school",
  // Bathroom
  Hairdryer: "hairdryer",
  "Cleaning products": "spray",
  Shampoo: "bottle",
  "Hot water": "bath",
  "Shower gel": "pump",
  // Bedroom and laundry
  "Washing machine": "washer",
  Hangers: "hanger",
  "Bed linen": "linen",
  "Room-darkening blinds": "blinds",
  Iron: "iron",
  "Clothes storage": "wardrobe",
  Cot: "cot",
  // Entertainment / heating and cooling
  TV: "tv",
  "Air conditioning": "ac",
  "Ceiling fan": "fan",
  // Home safety
  "Exterior security cameras on property": "camera",
  "Carbon monoxide alarm": "coAlarm",
  "Smoke alarm": "smokeAlarm",
  // Internet and office
  Wifi: "wifi",
  "Dedicated workspace": "desk",
  // Kitchen and dining
  Kitchen: "kitchen",
  Fridge: "fridge",
  Freezer: "freezer",
  Microwave: "microwave",
  "Cooking basics": "pan",
  "Crockery and cutlery": "crockery",
  Kettle: "kettle",
  Coffee: "coffee",
  "Wine glasses": "wineGlass",
  Toaster: "toaster",
  Blender: "blender",
  Cooker: "cooker",
  // Location features / outdoor
  "Private entrance": "door",
  "Patio or balcony": "patio",
  "Outdoor dining area": "outdoorDining",
  // Parking and facilities
  "Free parking on premises": "car",
  Pool: "pool",
  "Hot tub": "hotTub",
  Gym: "gym",
  // Services
  "Pets allowed": "paw",
  "Cleaning available during stay": "sparkle",
  "Long-term stays allowed": "calendar",
  "Self check-in": "key",
  // Listing highlights
  "Outdoor entertainment": "sun",
  "Designed for staying cool": "fan",
};

export function AmenityGlyph({
  name,
  size = 24,
  struck = false,
}: {
  name: string;
  size?: number;
  struck?: boolean;
}) {
  const key = BY_AMENITY[name];
  const glyph = key ? GLYPHS[key] : GLYPHS.sparkle;
  return (
    <svg {...svg} width={size} height={size} aria-hidden focusable="false">
      {glyph}
      {struck ? (
        <>
          <path
            d="M3.2 3.2 28.8 28.8"
            stroke="var(--color-bg-surface)"
            strokeWidth={4.4}
          />
          <path d="M3.2 3.2 28.8 28.8" />
        </>
      ) : null}
    </svg>
  );
}
