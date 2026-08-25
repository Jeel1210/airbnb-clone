# Verified measurements — Phase 1 (in progress)

Environment for every value here: **1440 x 900, DPR 1, light**. See `capture-environment.md`.
Values come from `getBoundingClientRect()` and a pristine `getComputedStyle` (`window.__gcs`,
recovered via a same-origin iframe because the page overrides the real one). Nothing here is
sampled from a screenshot. Anything not yet measured is absent rather than guessed.

## Page geometry
| Item | Value |
| --- | --- |
| Document `scrollHeight` | 6258 px |
| Page container | `max-width: 1280px`, `padding: 0 80px` -> 1120 px content, x = 160..1280 |
| `<main>` | starts y = 89 (directly below header) |

## Header
`1440 x 89`, `position: relative` (NOT sticky), `background rgb(255,255,255)`,
`border-bottom: 1px solid rgb(235,235,235)`, `z-index: 50`, `padding: 0 80px`
(header content spans x = 80..1360, wider than the 1120 main column).

## Sticky sub-navigation (appears on scroll)
`position: fixed; top: 0; z-index: 45`, `1440 x 67`, `background rgb(255,255,255)`,
`border-bottom: 1px solid rgb(235,235,235)`. Inner container matches the page container
(max-width 1280, padding 0 80px). Tabs: Photos / Amenities / Reviews / Location, nav 300 px
wide, each tab `padding: 22px 8px`, `14px / 500`, `rgb(34,34,34)`. Scroll-spy underlines the
active section. Right side carries price, rating and a Reserve button.

## Title row
Section `[160, 89, 1120, 84]`, `padding: 32px 0 18px`, `display: flex`.
- `h1` `[160, 121, 602.2, 30]` — `"Airbnb Cereal VF"`, `26px / 500`, `line-height 30px`,
  `letter-spacing: normal`, `rgb(34,34,34)`
- Share `[1121.9, 121, 81.1, 34]` — `14px / 500`, `rgb(34,34,34)`, transparent bg,
  `border-radius: 8px`, `padding: 8px 10px`
- Save `[1205, 121, 75, 34]` — same type treatment

## Hero gallery  (high priority)
Container `[160, 173, 1120, 494]` — `display: grid`,
`grid-template-columns: 560px 272px 272px`, `grid-template-rows: 243px 243px`, `gap: 8px`,
`border-radius: 12px`, `overflow: hidden` (so only the four OUTER corners are rounded; the
images themselves have `border-radius: 0`). Sums exactly: 560+8+272+8+272 = 1120;
243+8+243 = 494. The large image spans both rows (560 x 494); the other four are 272 x 243.
Every cell is a `<button>`; images use `object-fit: cover`, natural size 1440 x 1080 (one is
1440 x 808).

"Show all photos" button `[1112.7, 611, 143.3, 32]` — `background rgb(255,255,255)`,
`border: 1px solid rgb(34,34,34)`, `border-radius: 8px`, `padding: 7px 15px`, `12px / 500`,
`box-shadow: rgba(0,0,0,0.15) 0 2px 8px 0`.

## Section stack (document coordinates)
| Section | y | height | width |
| --- | --- | --- | --- |
| Title row | 89 | 84 | 1120 |
| Hero gallery | 173 | 494 | 1120 |
| Overview + reservation (2 col) | 715 | 2016 | 1120 |
| Reviews | 2732 | 1349 | 1120 |
| Where you'll be (map) | 4081 | 851 | 1120 |
| Meet your host | 4932 | 562 | 1120 |
| Things to know | 5494 | 333 | 1120 |
| More stays nearby | 5827 | 432 | 1120 |

Two-column block: left column 652 px at x = 160; `<aside>` 372 px at x = 908; 96 px gutter
(652 + 96 + 372 = 1120). The reservation card is `position: sticky; top: 100px`, width 372.
Gap between gallery bottom (667) and the next block (715) = 48 px.

## Typography
The page really does load **Airbnb Cereal VF** — a self-hosted variable font, weight range
`200 900`, `document.fonts.status: "loaded"`, `document.fonts.check('500 26px "Airbnb Cereal VF"')`
is `true`. Confirmed rendering (not a silent fallback) by canvas width probe:
`500 26px` of the same string measures **404.87 px** in Cereal vs **367.54 px** for a bogus
family and for `-apple-system`, and 410.80 px for Helvetica Neue.

Declared stack:
`"Airbnb Cereal VF", Circular, -apple-system, "system-ui", "system-ui", Roboto, "Helvetica Neue", sans-serif`

Font file: `/assets/fonts/AirbnbCerealVF.woff2` (67,812 bytes).

> **DECISION REQUIRED IN PHASE 2 — not settled here.** Airbnb Cereal is proprietary,
> licensed for Airbnb's own use. It is a different category from the listing photographs:
> reproducing the visual assets of the listing is in scope, but redistributing a commercial
> typeface is a licensing question, not a fidelity one. Options are (a) ship the woff2 for a
> local-only take-home, or (b) substitute a metrically close open font and record the delta.
> This must be an explicit, documented choice.

## Colour (measured, not sampled)
| Token candidate | Value | Seen on |
| --- | --- | --- |
| Primary text | `rgb(34, 34, 34)` | h1, tabs, buttons |
| Page background | `rgb(255, 255, 255)` | body, header, subnav |
| Hairline border | `rgb(235, 235, 235)` | header and subnav bottom borders |

## Assets
All assets are first-party and self-hosted under `https://airbnb-clone-umber-two.vercel.app/assets/`
(`images/`, `images/ui/`, `fonts/`) — nothing is hotlinked from a third-party CDN. 41 image
resources load on the listing page itself; `document.images.length` reaches 93 once the
Photo Tour mounts.

## Photo Tour
- Route: opening it sets `?modal=PHOTO_TOUR_SCROLLABLE`; it is URL-addressable.
- Dialog: `role="dialog"`, `aria-modal="true"`, `aria-label="Photo tour"`, fills the viewport
  (1440 x 900). `body { overflow: hidden }` while open (scroll lock); `<html>` is untouched.
- Header 88 px tall: Back button `[24,24,40,40]`, centred "Photo tour" title, Share
  `[1326,24,40,40]` and Save `[1368,24,40,40]`.
- Scrollable region starts at y = 88, `scrollHeight` 7510 px.
- Category rail of **9** entries: Living room 1, Living room 2, Full kitchen, Bedroom,
  Full bathroom, Gym, Exterior, Pool, Additional photos. Rail thumbnails are 111.5 x 131.2
  buttons starting at x = 232, y = 88, pitch 123.5 px.
- **Total photos: 43** — verified, not assumed. 52 `<img>` elements are present: 43 unique
  section photos plus 9 rail thumbnails that duplicate one photo per category. Unique `src`
  count is 43 and the section-photo count is 43 independently.

## Motion
`<html>` carries `scroll-behavior: smooth`. (Forced to `auto` during capture only, so scroll
offsets are exact; this does not affect layout.)

## Accessibility observations
- Opening the Photo Tour does **not** move focus into the dialog: `document.activeElement`
  remains `<body>`. Focus is not trapped or restored by the reference. Worth improving in the
  clone rather than reproducing.

## NEEDS_VERIFICATION / not yet measured
- Lightbox: open/close, counter text, prev/next, keyboard (Arrow keys, Escape), focus
  handling, background colour, image sizing. Captures 05/06/07 not yet taken.
- Per-category photo counts and photo ordering within the Photo Tour.
- Scroll threshold at which the sticky sub-navigation appears.
- Hover/focus states across the page.
- Remaining listing sections below the fold (reviews detail, map, host, things to know,
  nearby) are captured but not yet measured.

---

# Phase 1 — session 2 additions (Lightbox + remaining measurements)

Environment unchanged: viewport **1440 x 900**, physical DPR **2**, stored screenshots effective
**1x 1440 x 900**. All values read via `getBoundingClientRect()` / pristine `__gcs`
(`getComputedStyle`) on the live reference, or asserted by the capture harness.
Nothing in the section above was removed or altered.

## Lightbox ("Photo viewer") — VERIFIED

| Property | Value |
| --- | --- |
| Semantics | `role="dialog"`, `aria-modal="true"`, `aria-label="Photo viewer"` |
| Box | `[0, 0, 1440, 900]`, `position: fixed`, `inset: 0` |
| z-index | 140 (Photo Tour is 120) |
| Background | `rgb(255, 255, 255)` — **opaque white, not a dark scrim** |
| Closed state | remains mounted: `display: flex; opacity: 0; visibility: hidden` |
| Open/close motion | `opacity` `0.25s` `ease`; `transform: none` |

### Image

| Property | Value |
| --- | --- |
| Rendered box (4:3 source) | `[237.3, 88, 965.3, 724]` |
| `object-fit` | `contain` |
| `max-width` | `min(1100px, 100%)` |
| `max-height` | `100%` |
| `border-radius` | `0px` |
| `transition-duration` | `0s` (instant photo change) |
| Image area | `1440 x 724` — 88 px inset top and bottom; horizontally centred |

Measured identically at photos 1, 22 and 43 (all `1440 x 1080` sources).
Non-4:3 sources (indices 25, 29 = `1440 x 808`): rendered box **NEEDS_VERIFICATION**.

### Controls — all 40 x 40, radius 50%, icon 18 x 18, padding `1px 6px`

| Control | Box | Background | Border (enabled) |
| --- | --- | --- | --- |
| Show all photos (grid, top-left) | `[16, 16, 40, 40]` | `rgba(0,0,0,0)` | none |
| Close (top-right) | `[1376, 16, 40, 40]` | `rgba(0,0,0,0)` | none |
| Previous | `[20, 430, 40, 40]` | `rgb(255,255,255)` | `1px solid rgb(34,34,34)` |
| Next | `[1380, 430, 40, 40]` | `rgb(255,255,255)` | `1px solid rgb(34,34,34)` |

Transition on all four: `background 0.16s ease, transform 0.08s ease`.
Prev/Next resting `transform: translateY(-20px)`.

Disabled state (photo 1 → Previous; photo 43 → Next): real `disabled` property `true`,
`opacity: 0.28`, `border: 1px solid rgb(204, 204, 204)`.

**Hover: NEEDS_VERIFICATION** — synthetic pointer events do not trigger CSS `:hover`
(`matches(':hover')` returned `false` under hover), so no value was recorded.

### Counter and caption — exact rendered text

| State | Caption | Counter |
| --- | --- | --- |
| First | `Living room 1` | `1 of 43` |
| Middle | `Gym` | `22 of 43` |
| Last | `Additional photos` | `43 of 43` |

Caption box `[670.8, 24.6, 98.3, 22.9]`, 16px / 500 / 22.88px, `rgb(34,34,34)`, viewport-centred.
Counter box `[1322.3, 26, 41.7, 20]`, 14px / 400 / 20.02px, `rgb(34,34,34)`.
Format **"N of 43"** confirmed live. Caption is the **category name**, not a per-photo title.

### Keyboard — tested with real key events

| Key | Photo 1 | Photo 22 | Photo 43 |
| --- | --- | --- | --- |
| ArrowLeft | no-op, no wrap | → 21 | → 42 |
| ArrowRight | → 2 | → 23 | no-op, no wrap |
| Escape | closes Lightbox → Photo Tour | same | same |

Second Escape closes the Photo Tour → listing page.

### Focus — VERIFIED

- On open: focus does **not** enter the dialog; `activeElement` stays `<body>`.
- Tab order: Show all photos → Close → Previous → Next (DOM order).
- **Not trapped**: Tab past Next leaves the dialog to the page body.
- On close: not restored to the trigger.
- Focus ring (`:focus-visible`, real keyboard): `outline: 2px solid rgb(34,34,34)`, offset `2px`.
- Programmatic `.focus()` paints no ring (`outline-style: none`).

*Artifact ruled out:* an early Tab test landed on the harness's own hidden `__gcs` iframe;
it was made non-focusable and the test re-run. Findings above are from the clean run.

### Background scroll — VERIFIED

`body { overflow: hidden }` is set, but the page **still scrolls**: a real wheel event over the
overlay moved the document from `scrollY 0` → `500` (`documentElement.scrollTop = 500`).
The scrolling element is `<html>`, which has `overflow: visible`. The lock is ineffective.
The overlay is `position: fixed` so it does not visibly move. Recorded as a reference defect.

## Sub-navigation — VERIFIED

| Property | Value |
| --- | --- |
| Box | `[0, 0, 1440, 67]`, `position: fixed; top: 0` |
| z-index | 45 |
| Background | `rgb(255, 255, 255)` |
| Border-bottom | `1px solid rgb(235, 235, 235)` |
| Box-shadow | `none` |
| Hidden | `transform: translateY(-67px); opacity: 0` |
| Shown | `transform: translateY(0); opacity: 1` |
| Transition | `transform, opacity` — `0.25s, 0.25s` |
| **Threshold** | **628 px** (hidden ≤ 627, shown ≥ 628) |
| Content | Photos · Amenities · Reviews · Location; `₹28,499 for 5 nights`; `4.95` |

Always mounted; animates rather than mounting/unmounting. Threshold found by binary probing with
`behavior:'instant'` scrolls and a 400 ms settle (smooth scrolling corrupts naive probes).

## Reservation card — VERIFIED

`[908, 100, 372, 508.1]`, `position: sticky; top: 100px`, wrapper background transparent.
Content: promo "Get 10% off your next stay. / Terms apply / Claim", `₹28,499`, "for 5 nights".
Card border/radius/shadow and controls: NEEDS_VERIFICATION.

## Section headings — VERIFIED

`h2` = 22px / 500 / line-height 26px, x = 160. `h1` = 26px / 500 / 30px.

| Heading | Document y |
| --- | --- |
| h1 Romantic Jacuzzi 1BHK Candolim \| Mirashya UG10 | 121 |
| Entire serviced apartment in Candolim, India | 715 |
| Where you'll sleep | 1506 |
| What this place offers | 1891 |
| Where you'll be | 4130 |
| Meet your host | 4981 |
| Things to know | 5543 |
| More stays nearby | 5879 |

Reviews (`<section>` at y 2732, width 1120) has **no** `h2`; it leads with the rating `4.95` and a
"Guest favourite" badge.

## Photo Tour — VERIFIED

`role="dialog"`, `aria-label="Photo tour"`, `[0,0,1440,900]`, fixed, z-index 120,
background `rgb(255,255,255)`. 52 `<img>` → **43 unique sources** (9 duplicates = rail thumbs,
~111.5 x 105.2). Photo Tour order **is** Lightbox order.

## Photo categories and counts — VERIFIED (sum = 43)

| # | Category | Count | Indices |
| --- | --- | --- | --- |
| 1 | Living room 1 | 3 | 1–3 |
| 2 | Living room 2 | 7 | 4–10 |
| 3 | Full kitchen | 2 | 11–12 |
| 4 | Bedroom | 6 | 13–18 |
| 5 | Full bathroom | 1 | 19 |
| 6 | Gym | 5 | 20–24 |
| 7 | Exterior | 6 | 25–30 |
| 8 | Pool | 3 | 31–33 |
| 9 | Additional photos | 10 | 34–43 |

## Hero gallery photo identity — VERIFIED

Hero order differs from Photo Tour order.

| Cell | Box | Photo Tour index | uuid prefix |
| --- | --- | --- | --- |
| Large left | `[160, 173, 560, 494]` | 7 | `2367476f` |
| Top middle | `[728, 173, 272, 243]` | 4 | `090d8b0b` |
| Top right | `[1008, 173, 272, 243]` | 5 | `9be71047` |
| Bottom middle | `[728, 424, 272, 243]` | 13 | `67c61c6f` |
| Bottom right | `[1008, 424, 272, 243]` | 29 | `c904e1ab` |

Hero `<img>` elements have empty `alt`.

## Asset inventory — VERIFIED

Path pattern `/assets/images/<uuid>.jpeg`, served from
`https://airbnb-clone-umber-two.vercel.app/assets/images/`.
Index = Photo Tour / Lightbox position. `nat` = natural size where the image had decoded at
measurement time; `?` = lazy-loaded, not yet decoded → **NEEDS_VERIFICATION**.
Aspect 4:3 for every `1440x1080`; 16:9-ish (1.782) for `1440x808`.

| # | Category | uuid | nat |
| --- | --- | --- | --- |
| 1 | Living room 1 | a9831aeb-f441-44f5-a38f-4cf54e3f0fcf | 1440x1080 |
| 2 | Living room 1 | a45feaa2-b607-4092-83ac-5fd4b2894959 | 1440x1080 |
| 3 | Living room 1 | f1da1c3d-0d10-481e-9b63-c71f9073f30b | 1440x1080 |
| 4 | Living room 2 | 090d8b0b-b539-42c0-84f8-e1fb0cdf9a93 | 1440x1080 |
| 5 | Living room 2 | 9be71047-fc52-438a-9270-75cb470f6752 | 1440x1080 |
| 6 | Living room 2 | f6de1663-4e9c-4414-b63b-29a154a92ee1 | 1440x1080 |
| 7 | Living room 2 | 2367476f-11c4-4a14-a7c6-267be62c1d59 | 1440x1080 |
| 8 | Living room 2 | 34529829-a971-44d3-ac2f-90ea3678a34d | 1440x1080 |
| 9 | Living room 2 | 153aa732-4935-48b8-a6fe-b469b6af5efc | 1440x1080 |
| 10 | Living room 2 | 3c6e6809-1bb1-47a6-8e24-aff593e1c28f | 1440x1080 |
| 11 | Full kitchen | 56c44812-52c0-4481-90d8-101ec1f34c7a | 1440x1080 |
| 12 | Full kitchen | ddc853d7-e658-405c-bedc-8f31106c447e | 1440x1080 |
| 13 | Bedroom | 67c61c6f-6260-4809-9510-0360e58a345d | 1440x1080 |
| 14 | Bedroom | 1c827136-4a85-4fe0-8e69-3fd8ea19bb17 | 1440x1080 |
| 15 | Bedroom | 0622ab42-b851-4d55-9d9f-df3143bc5909 | 1440x1080 |
| 16 | Bedroom | a74e3c0b-3188-4442-9146-1cd4d6ea45df | 1440x1080 |
| 17 | Bedroom | 48a8ffbc-fbf7-4f84-bc29-ee400da3f08b | ? |
| 18 | Bedroom | 3cf31697-f3f3-4c60-82c4-029acb119ae4 | ? |
| 19 | Full bathroom | 97c78f8a-5090-4663-aebc-ba4e13b47092 | 1440x1080 |
| 20 | Gym | 9aa8e65f-94ac-4ba0-9a10-9ec91e536d22 | 1440x1080 |
| 21 | Gym | 246bd88d-4dd6-4117-a401-02a36ebfcf16 | ? |
| 22 | Gym | 4fede77d-7a71-446f-89e3-263af937f3fa | ? |
| 23 | Gym | 79f59adb-5a5f-4d6c-8109-1f01f4ca0d03 | ? |
| 24 | Gym | f19d8c0a-1d88-42a4-9218-686d4f0db7e4 | ? |
| 25 | Exterior | 23ea6621-6f74-4baa-acea-2fd03e312b41 | **1440x808** |
| 26 | Exterior | 5adfdf3e-d497-4efc-ab8c-fc559dab311e | ? |
| 27 | Exterior | 608748cd-6ee7-4a71-88a2-ba79d3ddba5a | ? |
| 28 | Exterior | 5b856fde-a393-41bf-b373-c9d02e64221f | ? |
| 29 | Exterior | c904e1ab-a39d-4ef0-bdea-8c0bd16b9e3d | **1440x808** |
| 30 | Exterior | 42befad7-fb29-473d-91db-b03e7a544d1d | ? |
| 31 | Pool | fc02f48f-a937-42c5-895d-f9cc3113d6ca | 1440x1080 |
| 32 | Pool | 929545d3-e241-46c0-8a70-c24531ce7b54 | ? |
| 33 | Pool | 8eb65a8b-e795-4870-b141-6f63b1be24ae | ? |
| 34 | Additional photos | 70325367-cbae-4993-b560-18cd3f6edd53 | 1440x1080 |
| 35 | Additional photos | cc7a56bd-242c-498a-9aef-0cffac619e54 | ? |
| 36 | Additional photos | 30ad93b2-293f-494d-b645-626303c6cb93 | ? |
| 37 | Additional photos | 9642a60d-e9de-4e1a-89c2-9ebd230f4a74 | ? |
| 38 | Additional photos | b6599f26-d65c-4df0-baf2-ef18c82a86a3 | ? |
| 39 | Additional photos | dc01fd46-b119-48d3-a43b-f6c093e26eca | ? |
| 40 | Additional photos | fe37b80e-da8a-4225-b27b-dfbb5d763c01 | ? |
| 41 | Additional photos | 3c90338e-86b4-423f-aae1-279e0ccc3a18 | ? |
| 42 | Additional photos | 862d936c-0f34-4e50-af87-b519e2781d19 | ? |
| 43 | Additional photos | 79addceb-8c2d-419b-80ff-e29af426a94c | ? |

Where each appears: all 43 in Photo Tour and Lightbox (indices above); 5 of them additionally in
the hero gallery (indices 7, 4, 5, 13, 29).

## Font — Airbnb Cereal VF

`/assets/fonts/AirbnbCerealVF.woff2`, 67,812 bytes, genuinely loads and renders. **VERIFIED.**
Proprietary to Airbnb; redistribution is not permitted. **Not bundled.** Implementation choice
deferred to Phase 2 — see `docs/reference-notes.md` §14.

## Baseline screenshots

| File | State | Verified |
| --- | --- | --- |
| 01-listing-top.png | listing, scroll 0 | 1440x900, light content |
| 02-listing-middle.png | listing, mid | 1440x900, light content |
| 03-listing-lower.png | listing, lower | 1440x900, light content |
| 04-photo-tour.png | Photo Tour | 1440x900, light content |
| 05-lightbox-first.png | Lightbox, `1 of 43` | 1440x900, white bg sampled 255,255,255 |
| 06-lightbox-middle.png | Lightbox, `22 of 43` | 1440x900, white bg sampled 255,255,255 |
| 07-lightbox-last.png | Lightbox, `43 of 43` | 1440x900, white bg sampled 255,255,255 |

---

# Phase 9 — VERIFIED

Measured on the reference at 1440x900 / DPR 1 with a real pointer, using the
same-origin-iframe `getComputedStyle` workaround (`window.__gcs`). Pixel
figures marked *(baseline)* come from scanning `docs/reference/screenshots/`
directly, which is the authority under CLAUDE.md rule 9.

## More stays nearby — card

The card is a plain `div`: **no** link, **no** button, **no** heart overlay.

| Part | VERIFIED |
| --- | --- |
| card | 208 wide, gap 20 between cards |
| image | 208 x 208, `border-radius: 12px`, `object-fit: cover` |
| sources | `/assets/images/similar/s1..s6.jpeg` |
| title | `margin-top: 8px`, `14 / 500 / 20.02px`, 2-line clamp (40 tall at two lines, 20 at one) |
| meta row | `margin-top: 4px`, `13 / 400 / 18.59px` |
| meta flow | "₹" 7.7 + "23,600" 41 + 8.5 whitespace + 10 x 10 star span (inline-block, 5px below the row top) + 2.8 whitespace + "4.91" 23.7 |

Local geometry checked against it: section 1120 x 431.6 (ref 431.1), scroller
1120 x 282.6, `scrollWidth 1804`, `clientWidth 1120`, card 208 x 278.6, title at
+216 (40 tall), meta at +260, star +5 and rel x 58 (ref 57.2).

## More stays nearby — carousel

Both arrows on the reference are **inert**: a real pointer click on the enabled
right arrow leaves `scrollLeft` at 0 and the indicator at "1 / 2", and hover
produces no change at all. Arrow box 32 x 32, `border-radius: 50%`,
`background rgb(255,255,255)`, `border 1px solid rgb(176,176,176)`, disabled
`opacity 0.3`.

**Deliberate divergence:** ours scrolls by one viewport width with
`behavior: "smooth"` and keeps the indicator and disabled states in sync. The
assignment asks for a working carousel; the same call was already made for the
Photo Tour rail buttons. Recorded here so the divergence is not mistaken for a
fidelity miss.

## Header menu icon

| Source | VERIFIED |
| --- | --- |
| declared | `svg` 16 x 16, `viewBox "0 0 32 32"`, `stroke-width: 3px`, `stroke: rgb(34,34,34)`, `fill: none`, butt caps |
| *(baseline)* | ink at x 1333-1346 (14px wide); rows 39-40, 43-44, 47-48 — three 2px bars, centres exactly 4px apart |

Ours had **two** bars. Corrected to three; in this icon set's 24 viewBox at a
16px render that is `x 1.5 → 22.5`, `y 6 / 12 / 18`, `stroke-width 3`, butt
caps — every edge on a whole device pixel. Re-scanning the local capture now
returns rows 39-40 / 43-44 / 47-48 at x 1333-1346: an exact match.

An intermediate attempt at 3.25px spacing (`y 7.125 / 12 / 16.875`,
`stroke-width 2.25`) rendered as **four** alternating stripes, because the bar
edges fell on half-pixels. Noted so it is not re-tried.

## Header globe icon — near-match, unchanged

Reference: 16 x 16, `viewBox "0 0 16 16"`, `fill: rgb(34,34,34)`,
`stroke: none`, a single filled path. Ours is a stroked circle + meridian.
Visually indistinguishable in a 12x crop of the baseline at this size, so it is
recorded as a **near-match and deliberately left alone** rather than redrawn
from path data we are not permitted to copy.

## Header wordmark

Reference: 103.4 x 32, `viewBox "0 0 3490 1080"`, `fill: rgb(255,56,92)`, one
path. Ours occupies the same box via the local extracted asset and matches in
the crop. **No change needed.**

## Show all 50 amenities button

| | Reference | Ours |
| --- | --- | --- |
| box | 207.3 x 48.2 | 209.5 x 48 |
| border | `1px solid rgb(34,34,34)` | same |
| radius | 12 | same |
| type | `16 / 500` | same |
| padding | `13px 23px` | same |
| fill / icon | white / none | same |
| label | `Show all 50 amenities` | same |

**Matches.** The 2.2px width delta is the Manrope substitution's advance width.

## Meet your host / co-hosts / host details

`innerText` matches the reference **verbatim**. Section height 562.5 vs 561.4.
Host avatar 88 x 88 at rel x 76 on both. Co-host avatars 34 x 34 at identical
relative x (388 / 635 / 881), second row +50. The reference's image list for
the section is `["host.jpeg", "co1.jpg", "co2.jpg", "co3.jpg", "rev5.jpeg",
"rev1.jpeg", "rev2.jpeg"]`, which matches `src/data/listing.ts` exactly.
**No change needed.**

## Neighbourhood paragraph — nothing to reveal

The reference's "Where you'll be" paragraph is the same 129-character sentence
ours has, and at `-webkit-line-clamp: none` it occupies **one** 22.5px line in
the 1120 column. Its *Show more* therefore reveals nothing. Ours keeps the
control (it toggles the clamp and `aria-expanded`) but no extra neighbourhood
copy was invented to give it something to do. The interaction test asserts the
clamp and `aria-expanded` toggle rather than a height change, with a comment
explaining why.

## Automation artifacts — not app bugs

Recorded because two of them looked exactly like defects:

* The reference blanks `window.getComputedStyle`; the workaround is a
  same-origin hidden iframe's `getComputedStyle` installed as `window.__gcs`.
* Click/hover coordinate conversion on the reference tab:
  `toolCoord = pageCSSRect x 0.792`.
* In an automation tab `document.hidden === true`, so: `requestAnimationFrame`
  never fires, native lazy-loaded images never load, `scroll-behavior: smooth`
  and `behavior: "smooth"` are no-ops, and **scroll events never dispatch** —
  which makes React `onScroll` handlers appear dead. The "carousel arrows don't
  work" and "all 8 carousel images are broken" observations were both this.
  Proven otherwise by an explicit `new Image()` probe returning `[720, 480]`
  for all eight sources, and by the Playwright interaction tests passing.
  **Behaviour of this kind must be verified with Playwright, not the Chrome
  tab.**
* `javascript_tool` output is blocked when it contains a query string, so
  next/image `src` / `currentSrc` values must never be printed raw.
