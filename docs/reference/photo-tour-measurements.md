# Phase 4 — Photo Tour layout measurements  (VERIFIED)

Closes `docs/reference-notes.md` §18 item 11 ("Photo Tour full layout metrics — section
spacing, rail geometry, amenity line typography"), which Phase 1 left NEEDS_VERIFICATION
and which Phase 4 cannot be built without.

Method: one narrow pass on `?modal=PHOTO_TOUR_SCROLLABLE` — `getBoundingClientRect()` and
`getComputedStyle()` only (recovered via the zero-size helper iframe, as in Phase 3), plus
pixel probing of the existing baseline `docs/reference/screenshots/04-photo-tour.png`.
No source code was read. Internal metrics are viewport-independent: the content column is a
fixed 976 px centred block, confirmed at both 1440 and 1710 CSS px.

## Dialog

| Property | Value |
| --- | --- |
| role / aria | `role="dialog"`, `aria-modal="true"`, `aria-label="Photo tour"` |
| Box | `[0,0,1440,900]` fixed |
| Background | `rgb(255,255,255)` |
| z-index | 120 |
| Scroller | separate inner div starting at y=88, `scrollHeight` 7510, padding 0 |

## Header

| Property | Value |
| --- | --- |
| Height | 88, `position: static`, z-index 5, bg `rgb(255,255,255)` |
| Border-bottom | **none** |
| Back | `[24,24,40,40]` |
| Title "Photo tour" | centred, `16px / 500 / 22.88px`, `rgb(34,34,34)` |
| Share | `[1326,24,40,40]` |
| Save | `[1368,24,40,40]` |

## Content column

Width **976**, centred → x = 232 at a 1440 viewport.
Two columns of **458** with a **60** px gap → left col x=232, right col x=750.

## Category rail

| Property | Value |
| --- | --- |
| Entries | 9, flex-wrap, starts at scroll y = 0 (no top padding) |
| Button | 111.5 x 131.2, transparent, padding 0, `gap: 8px`, text-align left |
| Thumb | 111.5 x 105.2, `object-fit: cover`, `border-radius: 8px` |
| Label | `14px / 400 / normal`, `rgb(113,113,113)`, wraps to 2 lines for "Additional photos" |
| Column gap | 12 (pitch 123.5) — 8 per row at 976 wide: 8*111.5 + 7*12 = 976 exactly |
| Row gap | 12 (row 2 top at y=143.2) |

**Rail buttons are inert in the reference** — clicking one changes neither `scrollTop` nor
the URL. See the divergence note below.

## Sections

Heading `32px / 500 / 35.2px` `rgb(34,34,34)`, width 458 (left column), top-aligned with the
section's first photo. Amenity line `16px / 400 / 22.4px` `rgb(113,113,113)`, margin-top 8.

Rail bottom (292.4) → first section top (348.4) = **56**.
Last photo bottom (7409.6) → `scrollHeight` (7510) = **100** bottom padding.

## Photo grid (right column, 458 wide)

| Tile | Box | Ratio |
| --- | --- | --- |
| Full | 458 x 305.3 | 3:2 |
| Half | 223 x 148.7 | 3:2 |

`object-fit: cover`, `border-radius: 0`. Row gap **12**, half-pair column gap **12**
(458 = 223 + 12 + 223). Gap between sections **20**.

### Verified tiling rule

Per section, over that category's photos in Photo Tour order:

```
while (remaining >= 3) { emit FULL; emit HALF-PAIR; remaining -= 3 }
if (remaining === 2) emit HALF-PAIR
else if (remaining === 1) emit FULL
```

Derived from the measured y/x of all 43 tiles and checked against every section:

| # | Category | n | Observed tiling |
| --- | --- | --- | --- |
| 1 | Living room 1 | 3 | F, LR |
| 2 | Living room 2 | 7 | F, LR, F, LR, F |
| 3 | Full kitchen | 2 | LR |
| 4 | Bedroom | 6 | F, LR, F, LR |
| 5 | Full bathroom | 1 | F |
| 6 | Gym | 5 | F, LR, LR |
| 7 | Exterior | 6 | F, LR, F, LR |
| 8 | Pool | 3 | F, LR |
| 9 | Additional photos | 10 | F, LR, F, LR, F, LR, F |

Sections 3 (n=2) and 6 (n=5) are what force the `remaining === 2` branch; a plain
alternating F/pair cycle reproduces neither.

## Still NEEDS_VERIFICATION

- Photo Tour open/close transition timing/easing (§18 item 10) — unchanged from Phase 1.
- Rail thumbnail intended behaviour (reference is inert).
- Hover states (§18 item 1) — unchanged.

## Deliberate divergences (Phase 4)

1. **Rail buttons scroll their category into view.** The reference's are focusable but do
   nothing. Prompt §7 directs correct accessibility over reproducing a defect; an inert
   focusable control is such a defect, and scroll-to-section is the only behaviour the
   control's appearance promises.
2. **Focus trap + focus restore** in both overlays (reference does neither).
3. **Background scroll lock** (reference lets `<html>` keep scrolling under the Lightbox).
