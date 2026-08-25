/**
 * Listing copy fixtures.
 *
 * Source: the rendered text of the reference page (visible text only — no
 * markup, class names or component structure were read). Kept in one place so
 * components stay presentational.
 */

export const LISTING = {
  title: "Romantic Jacuzzi 1BHK Candolim | Mirashya UG10",
  subtitle: "Entire serviced apartment in Candolim, India",
  facts: "3 guests · 1 bedroom · 1 bed · 1 bathroom",
  rating: 4.95,
  reviewCount: 19,
  location: "Candolim, Goa, India",
  guestFavouriteNote:
    "One of the most loved homes on Airbnb, according to guests",
} as const;

/**
 * VERIFIED (Phase 8, live reference): the host card carries an uploaded logo,
 * not a listing photo. Two host-detail lines sit BELOW the card in the left
 * column ("Born in the 80s", "Where I went to school: NICMAR GOA"); the
 * response rate and response time sit in the right-hand column under a
 * "Host details" heading. Six of the eight co-hosts have uploaded avatars; the
 * remaining two fall back to a coloured initial disc whose colours were read
 * off the reference (Shruti rgb(212,53,110), Amisha rgb(58,110,204)).
 */
export const HOST = {
  name: "Mirashya Homes",
  avatar: "/images/avatars/host.jpeg",
  yearsHosting: 2,
  totalReviews: 1463,
  rating: 4.68,
  responseRate: "100%",
  responseTime: "Responds within an hour",
  facts: [
    { icon: "balloon", text: "Born in the 80s" },
    { icon: "school", text: "Where I went to school: NICMAR GOA" },
  ],
  coHosts: [
    { name: "Sharath", avatar: "/images/avatars/co1.jpg" },
    { name: "Aman Dev Pahwa", avatar: "/images/avatars/co2.jpg" },
    { name: "Maria Karen Priyanka", avatar: "/images/avatars/co3.jpg" },
    { name: "Simran", avatar: "/images/avatars/rev5.jpeg" },
    { name: "Pallavi", avatar: "/images/avatars/rev1.jpeg" },
    { name: "Sanyukta", avatar: "/images/avatars/rev2.jpeg" },
    { name: "Shruti", avatar: null, initialFg: "rgb(212,53,110)" },
    { name: "Amisha", avatar: null, initialFg: "rgb(58,110,204)" },
  ],
  paymentNotice:
    "To help protect your payment, always use Airbnb to send money and communicate with hosts.",
} as const;

export const HIGHLIGHTS = [
  {
    title: "Outdoor entertainment",
    body: "The pool and alfresco dining are great for summer trips.",
  },
  {
    title: "Designed for staying cool",
    body: "Beat the heat with the A/C and ceiling fan.",
  },
  {
    title: "Self check-in",
    body: "You can check in with the building staff.",
  },
] as const;

export const TRANSLATION_NOTICE =
  "Some info has been automatically translated.";

export const DESCRIPTION =
  "🌴 Plan Your Relaxing Holiday at Amor De Goa by Mirashya Homes! ✨ Stay in this cozy 1BHK in the heart of Candolim, featuring a private jacuzzi 🛁 for the perfect unwind. Enjoy high-speed WiFi 💻, Smart TV 📺, pet-friendly comfort 🐾, and stylish interiors. Just minutes from Candolim Beach 🏖️, popular cafés, restaurants, and nightlife 🍹, it’s ideal for couples seeking romance, relaxation, and a touch of luxury in North Goa. ❤️🌴";

/**
 * `photo` is a 1-based index into the authoritative ordering in
 * `src/data/photos.ts` — no second photo source. The two cards were identified
 * from the 02-listing-middle baseline by colour-signature matching against the
 * 43-photo catalogue (scratchpad/match.mjs): Bedroom -> 13, Living room -> 1.
 */
export const SLEEPING_ARRANGEMENTS = [
  { room: "Bedroom", detail: "1 double bed", photo: 13 },
  { room: "Living room", detail: "1 sofa", photo: 1 },
] as const;

/** The ten amenities shown before "Show all 50 amenities". */
export const AMENITIES = [
  "Kitchen",
  "Wifi",
  "Dedicated workspace",
  "Free parking on premises",
  "Pool",
  "Hot tub",
  "Pets allowed",
  "Exterior security cameras on property",
  "Carbon monoxide alarm",
  "Smoke alarm",
] as const;

/**
 * The two amenities the listing does *not* have.
 *
 * VERIFIED (Phase 11, computed styles on the reference): every row in "What
 * this place offers" is rgb(34,34,34) with `text-decoration-line: none` except
 * "Carbon monoxide alarm" and "Smoke alarm", which are `line-through` in
 * rgb(113,113,113) — text, strike and icon all take the same grey, since the
 * icon inherits `currentColor` from the row. Row box is unchanged: 322x32,
 * padding 4px 0, gap 16px, 16px/22.88px.
 */
export const UNAVAILABLE_AMENITIES: ReadonlySet<string> = new Set([
  "Carbon monoxide alarm",
  "Smoke alarm",
]);

export const TOTAL_AMENITIES = 50;

export const STAY = {
  nights: 5,
  headline: "5 nights in Candolim",
  dateRange: "18 Oct 2026 - 23 Oct 2026",
  checkIn: "10/18/2026",
  checkOut: "10/23/2026",
  guests: "2 guests",
  priceTotal: "₹28,499",
  priceUnit: "for 5 nights",
  cancellationDeadline: "17 October",
  promoHeadline: "Get 10% off your next stay.",
  promoTerms: "Terms apply",
} as const;

export const RATING_BREAKDOWN = [
  { label: "Cleanliness", value: "5.0", icon: "spray" },
  { label: "Accuracy", value: "5.0", icon: "check" },
  { label: "Check-in", value: "5.0", icon: "key" },
  { label: "Communication", value: "5.0", icon: "speech" },
  { label: "Location", value: "4.8", icon: "map" },
  { label: "Value", value: "4.8", icon: "tag" },
] as const;

/**
 * Overall-rating histogram, 5 stars down to 1 — bar fill as a percentage of
 * the track.
 *
 * Phase 5 read this off the 03-listing-lower baseline (5-star bar dark from
 * x 202..339, 4-star from x 202..209 on a 145px track) and concluded it was
 * count-proportional: 18 and 1 of 19 reviews. Phase 10 measured the fill boxes
 * on the reference directly and they are 138.06 and 7.27 on a 145.34 track —
 * exactly 95.0% and 5.0%, not 94.74% and 5.26%. The baseline agrees once read
 * sub-pixel: its 5-star fill ends on a clean boundary at x 340.0 where ours,
 * built from the counts, ended at 339.7 and left x 339 part-covered. So the
 * reference rounds the percentages rather than deriving them from the counts.
 */
export const RATING_DISTRIBUTION = [95, 5, 0, 0, 0] as const;

/**
 * Review topic chips.
 *
 * VERIFIED (Phase 8): the reference renders each chip glyph as a 120x120 PNG
 * from a third-party emoji set, drawn at 20x20 with `object-fit: contain` —
 * not through the platform emoji font, which is why Phase 5's Unicode
 * substitutes never matched (its couch is teal, its gift lavender with a pink
 * bow). The exact rasters were supplied for this phase and are used directly.
 * Chip order matches the reference exactly.
 */
export const REVIEW_TAGS = [
  { label: "Comfort", count: 6, chip: "/images/chips/comfort.png" },
  { label: "Accuracy", count: 5, chip: "/images/chips/accuracy.png" },
  { label: "Hot tub", count: 5, chip: "/images/chips/hot-tub.png" },
  { label: "Condition", count: 4, chip: "/images/chips/condition.png" },
  { label: "Hospitality", count: 8, chip: "/images/chips/hospitality.png" },
  { label: "Cleanliness", count: 4, chip: "/images/chips/cleanliness.png" },
  { label: "Amenities", count: 2, chip: "/images/chips/amenities.png" },
  { label: "Decor", count: 2, chip: "/images/chips/decor.png" },
  { label: "Indoor spaces", count: 2, chip: "/images/chips/indoor-spaces.png" },
  { label: "Location", count: 2, chip: "/images/chips/location.png" },
] as const;

export interface Review {
  author: string;
  tenure: string;
  when: string;
  body: string;
  truncated?: boolean;
  /**
   * Generated-avatar colours. VERIFIED from the 03-listing-lower baseline
   * (Phase 5) for the two reviewers whose avatar is an initial: Amit's disc is
   * rgb(248,238,226) with the letter in rgb(193,133,43), Vedant's is
   * rgb(239,234,247) with rgb(140,111,196). The other four reviewers use
   * uploaded profile photos; those rasters were supplied as extracted
   * reference assets in Phase 8 and are set on `avatar`.
   */
  avatarBg?: string;
  avatarFg?: string;
  /** Uploaded profile photo, supplied as an extracted reference asset. */
  avatar?: string;
}

export const REVIEWS: readonly Review[] = [
  {
    author: "Amit",
    tenure: "2 months on Airbnb",
    when: "1 week ago",
    avatarBg: "rgb(248,238,226)",
    avatarFg: "rgb(193,133,43)",
    body: "Very helpful and responsive team. Safe and peaceful stay. loved everything about the property.",
  },
  {
    author: "Aheesh",
    avatar: "/images/avatars/rev1.jpeg",
    tenure: "3 years on Airbnb",
    when: "2 weeks ago",
    body: "We had a wonderful stay. The apartment was clean, comfortable, and exactly as shown in the photos. The host was very responsive and helpful throughout our stay. We would definitely recommend this place and would love to stay here again.",
    truncated: true,
  },
  {
    author: "Samiksha",
    avatar: "/images/avatars/rev2.jpeg",
    tenure: "8 months on Airbnb",
    when: "May 2026",
    body: "the host nitish was really great help",
  },
  {
    author: "Vedant",
    tenure: "4 years on Airbnb",
    when: "May 2026",
    avatarBg: "rgb(239,234,247)",
    avatarFg: "rgb(140,111,196)",
    body: "We had an amazing stay at this property in Goa! The entire home was spotless and exceptionally well-maintained, making us feel comfortable from the moment we arrived. The cleanliness standards were truly impressive, with every corner of the house looking fresh and pristine.",
    truncated: true,
  },
  {
    author: "Vaibhav S",
    avatar: "/images/avatars/rev3.jpeg",
    tenure: "3 years on Airbnb",
    when: "May 2026",
    body: "Great great experience living out there , can't expect more , will always look for it in the future and will recommend my friends too.",
  },
  {
    author: "Mohd",
    avatar: "/images/avatars/rev4.jpeg",
    tenure: "5 years on Airbnb",
    when: "May 2026",
    body: "Great place. Exactly as described in the listing.",
  },
];

export const NEIGHBOURHOOD =
  "Located in the heart of Candolim, Amor de Goa offers a peaceful stay with easy access to beaches, cafés, and popular attractions.";

export const THINGS_TO_KNOW = [
  {
    icon: "calendar",
    title: "Cancellation policy",
    lines: [
      "Free cancellation before 17 October. Cancel before check-in on 18 October for a partial refund.",
      "Review this host’s full policy for details.",
    ],
  },
  {
    icon: "key",
    title: "House rules",
    lines: [
      "Check-in after 2:00 pm",
      "Checkout before 11:00 am",
      "3 guests maximum",
    ],
  },
  {
    icon: "shield",
    title: "Safety & property",
    lines: [
      "Carbon monoxide alarm not reported",
      "Smoke alarm not reported",
      "Exterior security cameras on property",
    ],
  },
] as const;

/**
 * "More stays nearby" carousel — VERIFIED (Phase 9).
 *
 * Eight cards; the reference's own card photos were extracted and now ship at
 * public/images/similar/s1..s6.jpeg (720x480 each). Six distinct images cover
 * eight cards because the reference itself repeats two of them: the seventh
 * card reuses s2 and the eighth reuses s4. Card order, titles, prices and
 * ratings were read off the reference DOM text; the imagery is no longer the
 * Phase 1 placeholder that borrowed gallery photos.
 */
export const NEARBY_STAYS = [
  { name: "Beautiful Studio with a view to die for", price: "₹23,600", rating: "4.91", image: "s1" },
  { name: "NAQAB - 1bhk with private pool", price: "₹42,218", rating: "4.95", image: "s2" },
  { name: "Greentique Luxury Flat with plunge pool, Calangute", price: "₹44,506", rating: "4.94", image: "s3" },
  { name: "The Tropical Studio | 5 mins to Beach", price: "₹22,824", rating: "4.96", image: "s4" },
  { name: "Luxury Casa Bella 1BHK with plunge pool, Calangute", price: "₹39,942", rating: "4.95", image: "s5" },
  { name: "Kanso by Earthen Window | Jacuzzi | Terrace | Pool", price: "₹45,648", rating: "5.0", image: "s6" },
  { name: "Luxury Apt | Private Pool | 6 Mins from Beach", price: "₹48,786", rating: "4.93", image: "s2" },
  { name: "Serendipity Cottage - Calm Stay in Calangute-Baga.", price: "₹22,824", rating: "4.92", image: "s4" },
] as const;

/** Sub-navigation tabs — VERIFIED labels and order. */
export const SUBNAV_TABS = [
  { label: "Photos", href: "#photos" },
  { label: "Amenities", href: "#amenities" },
  { label: "Reviews", href: "#reviews" },
  { label: "Location", href: "#location" },
] as const;

/**
 * Photo Tour section amenity lines — the text under each category heading.
 *
 * VERIFIED: read as rendered text from the reference Photo Tour
 * (docs/reference/photo-tour-measurements.md). Three categories have no line at all;
 * "Pool" has a one-item line that happens to read "Pool".
 */
export const CATEGORY_AMENITIES: Record<string, string | null> = {
  "Living room 1": "Sofa · Air conditioning · Ceiling fan · TV",
  "Living room 2": "Ceiling fan · Hot tub",
  "Full kitchen":
    "Freezer · Fridge · Blender · Cooker · Cooking basics · Kettle · Microwave · Toaster · Wine glasses · Coffee · Crockery and cutlery",
  Bedroom:
    "Double bed · Air conditioning · Bed linen · Ceiling fan · Clothes storage · Cot · Hangers · Iron · Room-darkening blinds · Cleaning available during stay · Cleaning products · Long-term stays allowed · Private entrance · Wifi",
  "Full bathroom": "Hairdryer · Hot water · Shampoo · Shower gel",
  Gym: "Air conditioning · Gym · Exercise equipment · Ceiling fan",
  Exterior: null,
  Pool: "Pool",
  "Additional photos": null,
};

/**
 * The full amenity list behind "Show all 50 amenities".
 *
 * VERIFIED (Phase 8, live reference): twelve category groups, 44 items, in this
 * order. Two items are struck through and greyed — they are the ones "Things to
 * know" also reports as not present. The listing page shows the first ten of
 * `AMENITIES` above; this is the modal's own content.
 */
export interface AmenityGroup {
  category: string;
  items: readonly { name: string; unavailable?: boolean }[];
}

export const AMENITY_GROUPS: readonly AmenityGroup[] = [
  {
    category: "Bathroom",
    items: [
      { name: "Hairdryer" },
      { name: "Cleaning products" },
      { name: "Shampoo" },
      { name: "Hot water" },
      { name: "Shower gel" },
    ],
  },
  {
    category: "Bedroom and laundry",
    items: [
      { name: "Washing machine" },
      { name: "Hangers" },
      { name: "Bed linen" },
      { name: "Room-darkening blinds" },
      { name: "Iron" },
      { name: "Clothes storage" },
      { name: "Cot" },
    ],
  },
  { category: "Entertainment", items: [{ name: "TV" }] },
  { category: "Family", items: [{ name: "Cot" }] },
  {
    category: "Heating and cooling",
    items: [{ name: "Air conditioning" }, { name: "Ceiling fan" }],
  },
  {
    category: "Home safety",
    items: [
      { name: "Exterior security cameras on property" },
      { name: "Carbon monoxide alarm", unavailable: true },
      { name: "Smoke alarm", unavailable: true },
    ],
  },
  {
    category: "Internet and office",
    items: [{ name: "Wifi" }, { name: "Dedicated workspace" }],
  },
  {
    category: "Kitchen and dining",
    items: [
      { name: "Kitchen" },
      { name: "Fridge" },
      { name: "Freezer" },
      { name: "Microwave" },
      { name: "Cooking basics" },
      { name: "Crockery and cutlery" },
      { name: "Kettle" },
      { name: "Coffee" },
      { name: "Wine glasses" },
      { name: "Toaster" },
      { name: "Blender" },
      { name: "Cooker" },
    ],
  },
  { category: "Location features", items: [{ name: "Private entrance" }] },
  {
    category: "Outdoor",
    items: [{ name: "Patio or balcony" }, { name: "Outdoor dining area" }],
  },
  {
    category: "Parking and facilities",
    items: [
      { name: "Free parking on premises" },
      { name: "Pool" },
      { name: "Hot tub" },
      { name: "Gym" },
    ],
  },
  {
    category: "Services",
    items: [
      { name: "Pets allowed" },
      { name: "Cleaning available during stay" },
      { name: "Long-term stays allowed" },
      { name: "Self check-in" },
    ],
  },
];

/**
 * Availability calendar.
 *
 * VERIFIED (Phase 8, live reference): the block opens on October 2026 with
 * 18-23 Oct selected, shows two months side by side, and greys out 18-24 and
 * 29-30 November with a line-through. Dates are stored as ISO day strings so
 * the calendar never has to construct a Date from a locale-formatted string.
 */
export const CALENDAR = {
  /** Month shown in the left pane on first render. */
  initialMonth: { year: 2026, month: 9 },
  checkIn: "2026-10-18",
  checkOut: "2026-10-23",
  /** Days the reference renders greyed and struck through. */
  unavailable: [
    "2026-11-18",
    "2026-11-19",
    "2026-11-20",
    "2026-11-21",
    "2026-11-22",
    "2026-11-23",
    "2026-11-24",
    "2026-11-29",
    "2026-11-30",
  ],
} as const;
