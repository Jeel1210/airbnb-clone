# Reference specification — Phase 1

Complete written specification of the reference application, derived **only** from observable
output: screenshots, `getBoundingClientRect()`, a pristine `getComputedStyle`, and tested
interaction behaviour. No reference source code, markup, class names or bundles were read.

Reference: `https://airbnb-clone-umber-two.vercel.app/`

**Evidence labels used throughout**

| Label | Meaning |
| --- | --- |
| `VERIFIED` | Read directly from the live reference via `getBoundingClientRect()` / `getComputedStyle`, or asserted by the capture harness. Reproducible. |
| `OBSERVED` | Seen to happen in a real interaction or screenshot, but not reduced to an exact numeric value. |
| `NEEDS_VERIFICATION` | Not measured, or the harness could not measure it. **Never implement these from guesswork — measure first.** |

---

## 1. Reference environment

`VERIFIED` — every number in this document was taken in this environment. A value without its
environment is not reusable.

| Property | Value |
| --- | --- |
| Viewport | **1440 x 900** CSS px (`innerWidth` / `innerHeight`) |
| Physical browser DPR | **2** (Retina display; cannot report 1) |
| Stored screenshot | **1440 x 900, effective 1x** (captured at 2x, 2x2 box-downscaled) |
| Colour scheme | light |
| Document `scrollHeight` | 6258 px |
| Chrome window bounds while measuring | `0, 34, 1440, 1077` pt (infobar present) |
| Chrome window bounds while capturing | `0, 34, 1440, 1021` pt (infobar absent) |

The guard `__assertVp()` enforces `innerWidth === 1440 && innerHeight === 900 && dpr === 2` and
throws otherwise. It is authoritative; it fired correctly mid-session when window bounds drifted.
Full detail: `docs/reference/capture-environment.md`.

`VERIFIED` — the page replaces `window.getComputedStyle` with anti-fingerprinting code returning
empty strings, and forces `document.styleSheets.length` to 0. All computed styles here were read
through `__gcs`, a pristine `getComputedStyle` recovered from a hidden same-origin iframe.

---

## 2. Page structure

`VERIFIED` — content column is **1120 px wide, x = 160 .. 1280**, inside a 1280 px max-width
container with `padding: 0 80px`. `<main>` starts at y = 89.

Section stack (absolute document y, height, width):

| # | Section | y | height | width |
| --- | --- | --- | --- | --- |
| 1 | Title row | 89 | 84 | 1120 |
| 2 | Hero gallery | 173 | 494 | 1120 |
| 3 | Overview + reservation (2 col) | 715 | 2016 | 1120 |
| 4 | Reviews | 2732 | 1349 | 1120 |
| 5 | Where you'll be (map) | 4081 | 851 | 1120 |
| 6 | Meet your host | 4932 | 562 | 1120 |
| 7 | Things to know | 5494 | 333 | 1120 |
| 8 | More stays nearby | 5827 | 432 | 1120 |

Sections 4-8 are the five below-the-fold sections specified in section 6 below.

---

## 3. Header

`VERIFIED`

| Property | Value |
| --- | --- |
| Box | `1440 x 89`, `position: relative` |
| Background | `rgb(255, 255, 255)` |
| Border-bottom | `1px solid rgb(235, 235, 235)` |
| z-index | 50 |
| Padding | `0 80px` |

### Sub-navigation bar

`VERIFIED` — a second bar, always mounted, revealed on scroll.

| Property | Value |
| --- | --- |
| Box | `1440 x 67` |
| Position | `fixed; top: 0` |
| z-index | 45 |
| Background | `rgb(255, 255, 255)` |
| Border-bottom | `1px solid rgb(235, 235, 235)` |
| Box-shadow | `none` |
| Hidden state | `transform: translateY(-67px); opacity: 0` |
| Shown state | `transform: translateY(0); opacity: 1` |
| Transition | `transform, opacity` — `0.25s, 0.25s` |
| **Scroll threshold** | **628 px** — hidden at `scrollY <= 627`, shown at `scrollY >= 628` |
| Content | `Photos · Amenities · Reviews · Location` (left) + price `₹28,499 for 5 nights` and rating `4.95` (right) |

The bar is never unmounted; it animates in and out. Threshold verified by binary probing with
instant (non-smooth) scrolls and a 400 ms settle at each step.

`VERIFIED` on the clone (Phase 5 regression): 626 and 627 hidden (`translateY(-67px)`,
`opacity 0`, `aria-hidden="true"`, tab stops `tabindex="-1"`), 628 and 629 shown, and the same
states on the way back down — no hysteresis. 60 scripted crossings of the threshold produced
**0 wrong states after settle**, with a worst-case settle of **2 animation frames** (one React
commit). Phase 5 caught the clone comparing `scrollY > 628`, which showed the bar one pixel late;
it is now `>= 628`.

---

## 4. Property heading

`VERIFIED`

| Element | Box | Type |
| --- | --- | --- |
| `h1` "Romantic Jacuzzi 1BHK Candolim \| Mirashya UG10" | `[160, 121, 602.2, 30]` | 26px / 500 / line-height 30px / `rgb(34,34,34)` |

---

## 5. Hero gallery

`VERIFIED`

| Property | Value |
| --- | --- |
| Container box | `[160, 173, 1120, 494]` |
| Display | `grid` |
| `grid-template-columns` | `560px 272px 272px` |
| `grid-template-rows` | `243px 243px` |
| `gap` | `8px` |
| `border-radius` | `12px` |
| `overflow` | `hidden` |

Arithmetic checks: `560 + 8 + 272 + 8 + 272 = 1120`; `243 + 8 + 243 = 494`.

### Hero cell contents and ordering

`VERIFIED` — the hero shows **5 photos**, and its order is **not** the Photo Tour order.
Index column = position in the canonical Photo Tour / Lightbox sequence (section 8).

| Cell | Box | Photo Tour index | Asset (uuid prefix) |
| --- | --- | --- | --- |
| Large left | `[160, 173, 560, 494]` | 7 | `2367476f` |
| Top middle | `[728, 173, 272, 243]` | 4 | `090d8b0b` |
| Top right | `[1008, 173, 272, 243]` | 5 | `9be71047` |
| Bottom middle | `[728, 424, 272, 243]` | 13 | `67c61c6f` |
| Bottom right | `[1008, 424, 272, 243]` | 29 | `c904e1ab` |

### "Show all photos" button

`VERIFIED`

| Property | Value |
| --- | --- |
| Box | `[1112.7, 611, 143.3, 32]` |
| Background | `rgb(255, 255, 255)` |
| Border | `1px solid rgb(34, 34, 34)` |
| Border-radius | `8px` |
| Padding | `7px 15px` |
| Type | 12px / 500 |
| Box-shadow | `0 2px 8px 0` |

`VERIFIED` — clicking **any** hero cell opens the **Photo Tour**, not the Lightbox.

---

## 6. Listing content — the five below-the-fold sections

All five span the 1120 px content column at x = 160. Section headings are `h2` at
**22px / 500 / line-height 26px**, x = 160. `VERIFIED` unless noted.

### 6.1 Reviews — y 2732, height 1349

- Rendered as a `<section>`, width 1120.
- Leads with the rating value **4.95** and a **"Guest favourite"** badge, followed by the line
  beginning "This home is a guest favourite based on…". `OBSERVED`
- Does **not** use an `h2` heading — the large rating figure is the visual heading. `VERIFIED`
- Internal layout (rating breakdown bars, review card grid, pagination): `NEEDS_VERIFICATION`

### 6.2 Where you'll be — y 4081, height 851

- `h2` "Where you'll be" at y 4130 (note: renders with a typographic apostrophe `’`). `VERIFIED`
- Contains the map region. Map provider, tile source, marker style, zoom: `NEEDS_VERIFICATION`

### 6.3 Meet your host — y 4932, height 562

- `h2` "Meet your host" at y 4981. `VERIFIED`
- Host card contents, avatar dimensions, stat rows, "Message host" button: `NEEDS_VERIFICATION`

### 6.4 Things to know — y 5494, height 333

- `h2` "Things to know" at y 5543. `VERIFIED`
- Expected three-column rule layout (house rules / safety / cancellation): `NEEDS_VERIFICATION`

### 6.5 More stays nearby — y 5827, height 432

- `h2` "More stays nearby" at y 5879. `VERIFIED`
- Card carousel: card count, card dimensions, image aspect, arrows: `NEEDS_VERIFICATION`

### Other in-page headings (above the fold / mid-page)

`VERIFIED` — `h2` 22px/500/26px at x 160: "Entire serviced apartment in Candolim, India" (y 715),
"Where you'll sleep" (y 1506), "What this place offers" (y 1891).

---

## 7. Reservation area

`VERIFIED`

| Property | Value |
| --- | --- |
| Box | `[908, 100, 372, 508.1]` |
| Position | `sticky; top: 100px` |
| Background | transparent (`rgba(0,0,0,0)`) on the sticky wrapper |
| Content | promo line "Get 10% off your next stay. / Terms apply / Claim", price `₹28,499`, "for 5 nights" |

Card border, radius, shadow, date/guest controls, and the reserve button: `NEEDS_VERIFICATION`.

---

## 8. Photo Tour

`VERIFIED`

| Property | Value |
| --- | --- |
| Role / label | `role="dialog"`, `aria-modal="true"`, `aria-label="Photo tour"` |
| Box | `[0, 0, 1440, 900]`, `position: fixed` |
| z-index | 120 |
| Background | `rgb(255, 255, 255)` |
| Opened by | clicking any hero cell, or "Show all photos" |
| Closed by | `Escape` (returns to the listing page) |

- `VERIFIED` — 52 `<img>` elements resolve to **43 unique sources**: 43 section photos plus 9
  duplicated category rail thumbnails (~111.5 x 105.2 each).
- `VERIFIED` — a category rail lists the 9 category names; section photos follow, grouped by
  category, each group labelled with its category name and an amenity line
  (e.g. "Sofa · Air conditioning · Ceiling fan · TV").
- `VERIFIED` — clicking a section photo opens the Lightbox at that photo's index.

### Photo categories, counts and ordering

`VERIFIED` — order below is document order in the Photo Tour, which is also the Lightbox order.
Counts sum to exactly **43**.

| # | Category | Photos | Index range |
| --- | --- | --- | --- |
| 1 | Living room 1 | 3 | 1 – 3 |
| 2 | Living room 2 | 7 | 4 – 10 |
| 3 | Full kitchen | 2 | 11 – 12 |
| 4 | Bedroom | 6 | 13 – 18 |
| 5 | Full bathroom | 1 | 19 |
| 6 | Gym | 5 | 20 – 24 |
| 7 | Exterior | 6 | 25 – 30 |
| 8 | Pool | 3 | 31 – 33 |
| 9 | Additional photos | 10 | 34 – 43 |

---

## 9. Lightbox

The reference calls it the **"Photo viewer"**.

### 9.1 Overlay

`VERIFIED`

| Property | Value |
| --- | --- |
| Role / label | `role="dialog"`, `aria-modal="true"`, `aria-label="Photo viewer"` |
| Box | `[0, 0, 1440, 900]`, `position: fixed`, `inset: 0` |
| z-index | **140** (above the Photo Tour's 120) |
| Background | **`rgb(255, 255, 255)` — opaque white** |
| Opacity (open) | `1` |
| Closed state | stays mounted: `display: flex; opacity: 0; visibility: hidden` |

> **This is the single highest-risk mismatch in the whole clone.** The Lightbox is a **full-screen
> opaque white** viewer. It is **not** a dark scrim over the page. No page content is visible
> behind it — it fully covers the Photo Tour beneath. Verified from computed styles *and* from
> the pixels of all three baselines (background sampled `255,255,255` left of and below the image).
> If the assignment screenshot appears to show a dark overlay, the **reference wins** per the
> project's ordering of sources; flag the discrepancy rather than silently following either.

### 9.2 Image

`VERIFIED`

| Property | Value |
| --- | --- |
| Rendered box (4:3 photos) | `[237.3, 88, 965.3, 724]` |
| `object-fit` | `contain` |
| `max-width` | `min(1100px, 100%)` |
| `max-height` | `100%` |
| `border-radius` | `0px` |
| Transition | `transition-duration: 0s` — **no** animation between photos |

Positioning `VERIFIED`: horizontally centred (`237.3` left ≈ `237.4` right); vertically inset
**88 px top and bottom**, so the available image area is `1440 x 724` and photos letterbox within it.

Aspect handling: for a 4:3 source (`1440 x 1080`) the **height** constraint binds → `965.3 x 724`.
Identical box measured at photo 1, 22 and 43.

**Non-4:3 photos — `VERIFIED` (Phase 5).** The earlier note here said "at least two photos
(indices 25 and 29)". That was wrong, and is corrected: stepping the reference Lightbox through
all 43 photos and recording each `naturalWidth`/`naturalHeight` and rendered rect finds **six**
non-4:3 photos, indices **25, 26, 27, 28, 29 and 30**, all captioned *Exterior*, all
`1440 x 808`. Every other index in the set is `1440 x 1080`.

For those six the `max-width: min(1100px, 100%)` constraint binds instead of the height, and the
box measured on the reference (in a `1710 x 929` viewport) is `1100 x 617.2` at `x 305, y 155.9`:

- `617.2 = 1100 x 808/1440` — the aspect follows from the width.
- `x = (1710 - 1100) / 2 = 305` — centred in the **full viewport width**.
- `y = 88 + (753 - 617.2) / 2 = 155.9` — centred in the 88 px-inset area.

The same rule at `1440 x 900` predicts `1100 x 617.2` at `x 170, y 141.4`, and the clone measures
`1099.97 x 616.89` at `x 170.02, y 141.55` (`scratchpad/lbgeom.mjs`; the 0.3 px in height is our
local assets being `1100 x 616` rather than `1440 x 808`). All 37 4:3 photos share one box,
`965.33 x 723.98` at `x 237.33, y 88`.

Both cases therefore fall out of the *same* generic `object-fit: contain` rule already in place.
No per-photo special case exists on the reference and none is implemented here.

### 9.3 Controls

`VERIFIED` — four buttons, all **40 x 40**, `border-radius: 50%`, icon **18 x 18**,
`padding: 1px 6px`, `transition: background 0.16s ease, transform 0.08s ease`.

| Control | Box | Background | Border |
| --- | --- | --- | --- |
| Grid / "Show all photos" (top-left, returns to Photo Tour) | `[16, 16, 40, 40]` | `rgba(0,0,0,0)` | none |
| Close (top-right) | `[1376, 16, 40, 40]` | `rgba(0,0,0,0)` | none |
| Previous (left, vertically centred) | `[20, 430, 40, 40]` | `rgb(255,255,255)` | `1px solid` — see states |
| Next (right, vertically centred) | `[1380, 430, 40, 40]` | `rgb(255,255,255)` | `1px solid` — see states |

Prev/Next enabled vs disabled `VERIFIED`:

| State | `disabled` | `opacity` | `border` |
| --- | --- | --- | --- |
| Enabled | `false` | `1` | `1px solid rgb(34, 34, 34)` |
| Disabled | `true` | `0.28` | `1px solid rgb(204, 204, 204)` |

At photo 1 Previous is disabled; at photo 43 Next is disabled; in between both are enabled.
Prev/Next carry a resting `transform: translateY(-20px)` as part of their vertical centring.

> **The box and the transform compose — do not apply both as layout.** `[20, 430]` comes from
> `getBoundingClientRect()`, which reports the box **after** the transform. 430 is therefore
> where the control is *painted*; its layout top is `430 + 20 = 450`. Phase 5 found the clone
> reading 430 as a layout value and then translating again, painting the controls at y 410 —
> twenty pixels high. It was invisible in the pixelmatch percentage and showed up only in the
> low-contrast pass. Confirmed fixed by ink-profile centroid over the painted control:
> reference **449.50**, clone **449.48** (Previous, disabled) / **449.49** (Next, enabled).

Disabled appearance, `VERIFIED` as **rendered**, not just as declared: the ring composites to
`rgb(241, 241, 241)` — `255 - (255 - 204) x 0.28 = 240.7` — and the chevron to `rgb(193, 193, 193)`
(`255 - (255 - 34) x 0.28 = 193.1`). Sampled at the four cardinal points of the circle in
`05-lightbox-first` and `07-lightbox-last`, reference and clone are byte-identical at
`241,241,241`. An earlier Phase 5 reading that the reference's disabled control carried **no**
ring was an artifact of the 20 px offset above — it was comparing rows where the reference had a
ring and the clone did not — and is withdrawn.

The enabled ring samples `rgb(36,36,36)` on the reference against `rgb(44,44,44)` on the clone at
the same four points: the antialiased edge of the same declared `1px solid rgb(34,34,34)` circle,
an 8/255 coverage difference, not a different value.

**Known limitation — chevron glyph extent.** Inside the 18 x 18 icon box the reference's chevron
paints across **9 x 14 px** with total ink 35,726; the clone's original artwork paints **7 x 12 px**
with 28,910 (measured by row/column ink profile on `05-lightbox-first`). The centres coincide.
Icon path data is never copied from the reference (`CLAUDE.md` rule 5), and the chevron component
is shared with six other controls at sizes 14 and 16 whose fit was settled in earlier phases, so
this is recorded rather than tuned. Cost: ~209 low-contrast pixels per control.

**Hover**: `NEEDS_VERIFICATION`. Synthetic pointer events from the automation harness do not
trigger real CSS `:hover` (`element.matches(':hover')` returned `false` while hovered), so no
hover value could be measured honestly. The measured transition list
(`background 0.16s, transform 0.08s`) indicates **background-color and transform** are the
properties that change on hover — the values themselves must be measured with a real cursor.

### 9.4 Counter and caption

`VERIFIED` — exact rendered strings.

| Element | Box | Type | First | Middle | Last |
| --- | --- | --- | --- | --- | --- |
| Caption (centred) | `[670.8, 24.6, 98.3, 22.9]` | 16px / 500 / 22.88px / `rgb(34,34,34)` | `Living room 1` | `Gym` | `Additional photos` |
| Counter (right) | `[1322.3, 26, 41.7, 20]` | 14px / 400 / 20.02px / `rgb(34,34,34)` | `1 of 43` | `22 of 43` | `43 of 43` |

The counter format **"N of 43"** is confirmed against the live reference, matching the assignment
screenshot. The caption is the **category name**, not a per-photo title — consecutive photos in the
same category repeat the same caption. Caption is horizontally centred on the viewport
(`(670.8 + 769.1) / 2 ≈ 720`).

### 9.5 Keyboard

`VERIFIED` — tested with real key events, not synthetic dispatch.

| Key | At photo 1 | At photo 22 | At photo 43 |
| --- | --- | --- | --- |
| `ArrowLeft` | **no-op** — stays `1 of 43`, no wrap | goes to 21 | goes to 42 |
| `ArrowRight` | goes to `2 of 43` | goes to 23 | **no-op** — stays `43 of 43`, no wrap |
| `Escape` | closes the Lightbox and returns to the **Photo Tour** (one level, not all) | same | same |

`VERIFIED` — a second `Escape` from the Photo Tour returns to the listing page. Navigation is
clamped at both ends; there is no wrap-around.

### 9.6 Focus

`VERIFIED` — observable behaviour only.

- **On open:** focus does **not** move into the dialog. `document.activeElement` stays `<body>`.
- **Tab order:** follows DOM order — Show all photos → Close → Previous → Next.
- **Focus is NOT trapped.** Tabbing past Next leaves the dialog and lands on the page behind.
- **On close:** focus is not restored to the trigger; `activeElement` remains `<body>`.
- **Focus ring** (real keyboard focus, `:focus-visible` matched): `outline: 2px solid rgb(34,34,34)`,
  `outline-offset: 2px`, no box-shadow.
- Programmatic `.focus()` paints **no** ring (`outline-style: none`) — the ring is `:focus-visible` only.

This matches the already-recorded Photo Tour behaviour: the reference does not manage focus.

**Deliberate divergence — the clone does not reproduce this.** These are accessibility defects,
not design decisions, and `CLAUDE.md` requires fidelity to the reference's *appearance and
behaviour*, not to its bugs. `VERIFIED` on the clone in Phase 5:

| Behaviour | Reference | Clone |
| --- | --- | --- |
| Focus on open | stays on `<body>` | moves to the first control in the dialog |
| Focus trap | none — Tab leaves the dialog | trapped: 0 escapes in 60 Tab and 8 Shift+Tab presses (Photo Tour, 55 distinct stops) and 10 Tabs (Lightbox) |
| Focus on close | not restored | restored to the control that opened the overlay |
| Disabled Previous/Next | — | removed from the tab cycle by the real `disabled` property |
| Counter | static text | `aria-live="polite"`, announcing `"N of 43"` |
| Closed overlay | — | out of the tab order and the accessibility tree |

The focus ring itself is reproduced exactly as measured: `outline: 2px solid rgb(34,34,34)`,
`outline-offset: 2px`, on all 14 leading listing tab stops.

> A measurement artifact was ruled out here: an early Tab test landed on an `IFRAME`, which proved
> to be the harness's own hidden `__gcs` iframe. It was made non-focusable and the test re-run.
> The finding above is from the clean run.

### 9.7 Background scroll

`VERIFIED`, and contrary to intent:

- `document.body` has `overflow: hidden` while the Lightbox is open.
- **The background still scrolls.** A real wheel event over the overlay moved the document from
  `scrollY 0` to `scrollY 500`. The scrolling element is `<html>` (`documentElement.scrollTop = 500`),
  and `html` has `overflow: visible`, so the body-level lock does not apply.
- The Lightbox is `position: fixed`, so it does not visually move while this happens.

Implementation note: this is a **defect in the reference**, faithfully recorded.

**Resolved — the clone locks scrolling properly and does not reproduce it.** `VERIFIED` in
Phase 5 with real wheel events, which is the only way to prove it (a scripted `scrollTo` would
bypass the question): the page is scrolled to `scrollY 600`, the Photo Tour is opened, and
`page.mouse.wheel(0, 900)` over the overlay leaves `documentElement.scrollTop` at **600**; the
same holds with the Lightbox on top; and both close back to **600**. `body { overflow: hidden }`
is set while either overlay is open and returns to `visible` after. Carried as a permanent
regression test.

### 9.8 Motion

`VERIFIED`

| Element | Property | Duration | Easing |
| --- | --- | --- | --- |
| Lightbox dialog (open/close) | `opacity` | `0.25s` | `ease` |
| Image (photo → photo) | — | `0s` | none — instant swap |
| Buttons | `background` | `0.16s` | `ease` |
| Buttons | `transform` | `0.08s` | `ease` |

Open and close are an opacity cross-fade only (`transform: none` on the dialog). There is no
scale, slide, or image cross-fade.

---

## 10. Typography

`VERIFIED`

| Role | Size / weight / line-height | Colour |
| --- | --- | --- |
| `h1` property title | 26px / 500 / 30px | `rgb(34,34,34)` |
| `h2` section headings | 22px / 500 / 26px | `rgb(34,34,34)` |
| `h3` sub-headings (in modals) | 18px / 500 / 25.74px | `rgb(34,34,34)` |
| Lightbox caption | 16px / 500 / 22.88px | `rgb(34,34,34)` |
| Lightbox counter / body | 14px / 400 / 20.02px | `rgb(34,34,34)` |
| "Show all photos" button | 12px / 500 | `rgb(34,34,34)` |

Font family: **Airbnb Cereal VF**, self-hosted at
`/assets/fonts/AirbnbCerealVF.woff2` (67,812 bytes). `VERIFIED` — it genuinely loads and renders.
See section 14 for the licensing constraint.

---

## 11. Colors

`VERIFIED`

| Token | Value | Used for |
| --- | --- | --- |
| Primary text | `rgb(34, 34, 34)` | h1/h2/h3, tabs, buttons, captions, counter |
| Page background | `rgb(255, 255, 255)` | body, header, sub-nav, Photo Tour, **Lightbox** |
| Hairline border | `rgb(235, 235, 235)` | header and sub-nav bottom borders |
| Disabled control border | `rgb(204, 204, 204)` | disabled Prev/Next in the Lightbox |
| Disabled control opacity | `0.28` | disabled Prev/Next in the Lightbox |

---

## 12. Spacing

`VERIFIED`

| Value | Where |
| --- | --- |
| 8px | hero gallery grid gap |
| 12px | hero gallery corner radius |
| 8px | "Show all photos" corner radius |
| 16px | Lightbox control inset from viewport edge (top-left / top-right) |
| 20px | Lightbox Prev/Next inset from left / right edge |
| 80px | page container horizontal padding |
| 88px | Lightbox image area inset, top and bottom |
| 100px | reservation card sticky offset |

---

## 13. Dimensions

`VERIFIED`

| Element | Dimensions |
| --- | --- |
| Viewport | 1440 x 900 |
| Document scrollHeight | 6258 |
| Header | 1440 x 89 |
| Sub-nav | 1440 x 67 |
| Content column | 1120 (x = 160 .. 1280) |
| Container max-width | 1280, padding 0 80px |
| Hero gallery | 1120 x 494 |
| Hero large cell | 560 x 494 |
| Hero small cell | 272 x 243 |
| "Show all photos" | 143.3 x 32 |
| Reservation card | 372 x 508.1 |
| Lightbox controls | 40 x 40 (icon 18 x 18) |
| Lightbox image area | 1440 x 724 |
| Lightbox image (4:3 source) | 965.3 x 724 |
| Photo Tour rail thumb | ~111.5 x 105.2 |

---

## 14. Assets

`VERIFIED` — all assets are first-party and self-hosted under
`https://airbnb-clone-umber-two.vercel.app/assets/` (`images/`, `fonts/`).

### Images

Path pattern: `/assets/images/<uuid>.jpeg`. **43 unique photographs.**

`VERIFIED` — natural dimensions where the image had decoded at measurement time:
`1440 x 1080` (4:3) for every index except **25–30**, which are `1440 x 808`.

Phase 1 could only read the indices that had already decoded, and recorded the rest as
`NEEDS_VERIFICATION`. Phase 5 closed that gap by stepping the reference Lightbox through all 43
photos and reading each image after it had loaded, so the set is now complete and `VERIFIED`.

The full ordered inventory is in `docs/reference/measurements-verified.md` (Lightbox / Photo Tour
index → category → uuid). Ordering rules:

- **Photo Tour order = Lightbox order** = the canonical 1..43 sequence (`VERIFIED`).
- **Hero gallery order is different** — it shows indices 7, 4, 5, 13, 29 in that layout order
  (`VERIFIED`, section 5).

These are the actual listing photographs and are part of the visual fidelity requirement.
Generic stock substitutes are not acceptable.

### Font — Airbnb Cereal VF (Phase 2 decision, deliberately unresolved)

`VERIFIED` — the reference serves `AirbnbCerealVF.woff2` (67,812 bytes) and it renders.

**Licensing concern:** Airbnb Cereal is a **proprietary typeface licensed to Airbnb**. It is not
free to redistribute. Re-hosting the reference's `.woff2` in this submission would redistribute a
proprietary font.

**Status: OPEN — this is a Phase 2 decision and must not be made silently here.** The font is
**not** bundled at this stage. Options to weigh in Phase 2:

1. Reference a local-only copy (`local()`) so it renders where installed and falls back elsewhere.
2. Substitute a metrically close open font and document the swap.
3. Ship the system font stack and accept the typographic delta.

Whichever is chosen must be recorded explicitly, because it directly affects every text
measurement in section 10.

---

## 15. Interactions

`VERIFIED` unless noted.

| Trigger | Result |
| --- | --- |
| Click any hero cell | Opens **Photo Tour** (not the Lightbox) |
| Click "Show all photos" | Opens Photo Tour |
| Click a Photo Tour section photo | Opens **Lightbox** at that photo's index |
| Lightbox grid button (top-left) | Returns to Photo Tour |
| Lightbox Close (top-right) | Closes Lightbox |
| `Escape` in Lightbox | Closes Lightbox → Photo Tour |
| `Escape` in Photo Tour | Closes Photo Tour → listing page |
| `ArrowLeft` / `ArrowRight` in Lightbox | Previous / next photo, clamped at both ends, no wrap |
| Scroll past 628 px | Sub-nav animates in |
| Scroll while Lightbox open | Background **does** scroll (see 9.7) |

Modal state is reflected in the URL query (a `modal` parameter, plus a `modalItem` parameter whose
value increases by 1 per photo). `OBSERVED` — useful as a behavioural hint; the exact parameter
contract is `NEEDS_VERIFICATION` and need not be reproduced.

**Hover states — `NEEDS_VERIFICATION` across the board.** The harness cannot produce real CSS
`:hover`. Unmeasured: header controls, Share, Save, hero gallery cells, "Show all photos",
Photo Tour controls, Lightbox controls, reservation controls. Measure these with a real cursor
before implementing any hover styling.

---

## 16. Animations / transitions

`VERIFIED`

| What | Property | Duration | Easing |
| --- | --- | --- | --- |
| Lightbox open/close | `opacity` | 0.25s | ease |
| Sub-nav show/hide | `transform, opacity` | 0.25s, 0.25s | ease |
| Buttons (Lightbox) | `background` | 0.16s | ease |
| Buttons (Lightbox) | `transform` | 0.08s | ease |
| Lightbox photo change | none | 0s | instant |

Photo Tour open/close transition: `NEEDS_VERIFICATION`.

**Hover** — measured with a real cursor in Phase 5; the full method, the per-control results and
the clone's 20-probe verification are in **`docs/reference/hover-states.md`**. Summary of the
`VERIFIED` values:

| Control | Rest | Hover |
| --- | --- | --- |
| Header globe / menu | `rgb(242,242,242)` | `rgb(235,235,235)` |
| "Become a host" | white | pill `rgb(247,247,247)` |
| Share / Save | white | pill `rgb(242,242,242)` |
| Claim | `rgb(247,247,247)` | `rgb(242,242,242)` |
| Photo Tour back / share / save | transparent | `rgb(242,242,242)` |
| Lightbox grid / close | white | `rgb(242,242,242)` |
| Lightbox previous / next | white | `rgb(247,247,247)` |
| Hero gallery cell, Photo Tour tile, rail thumb | — | photo composited with 10% black |
| Reserve, "Terms apply", "Show all photos" pill | — | **no hover response** |

Hover *durations* could not be measured (`getComputedStyle` returns an empty declaration in the
harness's hidden tab), so the Phase 1 `VERIFIED` `background 0.16s ease` is reused rather than a
new value invented. Disabled controls are inert: the clone's rules are `:hover:not(:disabled)`.

The "Show all photos" pill is an `OBSERVED` divergence: on the reference the gallery cell
*behind* the pill darkens while the pill is hovered, because the pill sits inside the cell's
hover target. The clone cannot reproduce that — its cell is itself a `<button>`, and nesting a
button inside a button is invalid and would cost the pill its own accessible control.

---

## 17. Accessibility observations

Observable behaviour only — recorded as found, not as it ought to be.

| Aspect | Finding |
| --- | --- |
| Dialog semantics | Both overlays use `role="dialog"` + `aria-modal="true"` with `aria-label` ("Photo tour", "Photo viewer"). `VERIFIED` |
| Focus on open | Not moved into the dialog; `activeElement` stays `<body>`. `VERIFIED` |
| Focus trap | **None.** Tab escapes the dialog to the page behind. `VERIFIED` |
| Focus restore on close | Not restored to the trigger. `VERIFIED` |
| Focus ring | `2px solid rgb(34,34,34)`, offset 2px, `:focus-visible` only. `VERIFIED` |
| Control labels | Lightbox buttons carry `aria-label`: "Show all photos", "Close", "Previous", "Next". `VERIFIED` |
| Disabled state | Prev/Next use the real `disabled` property, not `aria-disabled`. `VERIFIED` |
| Background scroll lock | Attempted via `body { overflow: hidden }` but **ineffective** (see 9.7). `VERIFIED` |
| Gallery image alt text | Hero `<img>` elements have **empty** `alt`. `VERIFIED` |

---

## 18. Unknowns / NEEDS_VERIFICATION

Explicit list. Nothing here may be implemented from guesswork.

1. ~~**Hover states for every interactive element** — header controls, Share, Save, hero cells,
   "Show all photos", Photo Tour controls, Lightbox controls, reservation controls.~~
   **RESOLVED (Phase 5)** — measured with a real cursor over the reference and the rendered
   pixels sampled either side; full method, results and clone verification in
   `docs/reference/hover-states.md`. The earlier claim that "the harness cannot trigger real CSS
   `:hover`" was wrong: it cannot do so with a *synthetic* DOM event, but real pointer input
   does. Transition *durations* remain unmeasurable in that harness (`getComputedStyle` returns
   an empty declaration in a hidden tab), so the Phase 1 `background 0.16s ease` is reused rather
   than a new value invented.
2. ~~**Lightbox rendered image box for non-4:3 photos** (indices 25, 29 are `1440 x 808`).~~
   **RESOLVED (Phase 5)** — there are **six** such photos, indices **25–30**, not two; box and
   derivation in §9.2. The generic `contain` rule already covers them.
3. ~~**Natural dimensions of lazy-loaded photos** — those that read `0 x 0` before decoding.~~
   **RESOLVED (Phase 5)** — all 43 read after decoding; see *Images* above.
4. ~~**Reviews section internals** — rating breakdown, review card grid, pagination.~~
   **RESOLVED (Phase 3, refined in Phase 5)** — measured and transcribed into
   `src/components/listing/sections/Reviews.tsx`.
5. **Map section internals** — provider, tiles, marker, zoom.
6. **Meet your host internals** — avatar size, stat rows, buttons.
7. **Things to know internals** — column layout and rule text.
8. **More stays nearby internals** — card count, dimensions, carousel controls.
9. ~~**Reservation card internals** — border, radius, shadow, date/guest controls, reserve button.~~
   **RESOLVED (Phase 3, final refinement Phase 5)** — measured and transcribed into
   `src/components/listing/ReservationCard.tsx`. What remains in the 01 diff over the card is
   text antialiasing and the promo tag glyph (below), not geometry.
10. **Photo Tour open/close transition** timing and easing.
11. ~~**Photo Tour full layout metrics** — section spacing, rail geometry, amenity line typography.~~
    **RESOLVED (Phase 4)** — measured in a single narrow pass over the Photo Tour
    dialog only; full record in `docs/reference/photo-tour-measurements.md`.
12. **URL modal parameter contract** — exact semantics.
13. ~~**Share / Save controls** — not yet located or measured.~~
    **RESOLVED (Phase 3)** — `[1121.9, 121, 81.1, 34]` and `[1205, 121, 75, 34]`, see §4 and
    `docs/reference/measurements-verified.md`; hover added in Phase 5.
14. **Font decision** — unresolved by design; see section 14. Shipping Manrope rather than the
    proprietary Cereal is the single largest contributor to the remaining diff; see
    *Known limits of the visual diff* below.
15. **Third-party emoji set** — the reference does not render the rating-topic and promo glyphs
    through the platform emoji font: its check mark is a green **disc** where Apple Color Emoji
    draws a green rounded **square**, and the promo tag is a different shape. It ships an emoji
    set we do not have and may not copy. The clone uses the Unicode character whose *meaning*
    matches, so the label and the box it occupies are right and the glyph is not. Recorded in
    `src/data/listing.ts`. `UNAVAILABLE_ASSET`, not `NEEDS_VERIFICATION`.

---

## 19. Visual fidelity checklist

For the implementation/QA agent. **P0 mismatches are disqualifying; P1 are clearly visible;
P2 are refinements.** Compare only at 1440 x 900, DPR-1-effective captures, against
`docs/reference/screenshots/`.

### P0 — high impact, must match

| # | Check | Expected | Baseline |
| --- | --- | --- | --- |
| 1 | Lightbox background is **opaque white**, not a dark scrim | `rgb(255,255,255)` full-screen | 05/06/07 |
| 2 | Lightbox counter text and format | `1 of 43`, `22 of 43`, `43 of 43` | 05/06/07 |
| 3 | Total photo count | exactly 43 | — |
| 4 | Photo categories, counts and order | 9 categories, 3/7/2/6/1/5/6/3/10 | — |
| 5 | Hero gallery geometry | `1120 x 494`, cols `560/272/272`, rows `243/243`, gap 8, radius 12 | 01 |
| 6 | Hero photo identity and order | indices 7, 4, 5, 13, 29 | 01 |
| 7 | Content column | 1120 wide at x = 160 | 01–04 |
| 8 | Lightbox image box (4:3) | `[237.3, 88, 965.3, 724]`, `object-fit: contain` | 05/06/07 |
| 8b | Lightbox image box (the six 1440x808 at indices 25-30) | `1100 x 617.2` at `[170, 141.4]` — same generic `contain` rule, no special case | — |
| 9 | Actual listing photographs used (no stock substitutes) | 43 real assets | all |
| 10 | `ArrowLeft` at photo 1 and `ArrowRight` at photo 43 are no-ops (no wrap) | clamped | — |
| 11 | `Escape` closes Lightbox → Photo Tour, not straight to the page | one level | — |
| 12 | Header height and hairline | `1440 x 89`, `1px solid rgb(235,235,235)` | 01 |

### P1 — clearly visible

| # | Check | Expected |
| --- | --- | --- |
| 13 | Lightbox controls 40 x 40, radius 50%, icon 18 x 18 |  |
| 14 | Control positions **as painted**: `[16,16]`, `[1376,16]`, `[20,430]`, `[1380,430]`. Prev/Next lay out at y 450 and paint 20 px higher — apply the box **or** the transform, never both (§9.3) |  |
| 15 | Disabled Prev/Next: `opacity 0.28`, border `rgb(204,204,204)` — composites to `rgb(241,241,241)`; ring present, byte-identical to the reference |  |
| 16 | Lightbox caption centred, 16px/500; counter 14px/400 |  |
| 17 | Sub-nav appears at scrollY **628**, `1440 x 67`, fixed, z 45 |  |
| 18 | Sub-nav hidden state is `translateY(-67px); opacity 0` |  |
| 19 | Typography scale: h1 26/500/30, h2 22/500/26, body 14/400/20.02 |  |
| 20 | Primary text `rgb(34,34,34)` everywhere |  |
| 21 | "Show all photos" `143.3 x 32`, radius 8, border `rgb(34,34,34)` |  |
| 22 | Reservation card sticky at `top: 100px`, `372 x 508.1` |  |
| 23 | Section stack y-offsets within a few px of section 2's table |  |
| 24 | Document scrollHeight ≈ 6258 |  |

### P2 — refinement

| # | Check | Expected |
| --- | --- | --- |
| 25 | Lightbox opens/closes as a 0.25s opacity fade, no transform |  |
| 26 | Photo→photo change is instant (0s), no cross-fade |  |
| 27 | Sub-nav transition `transform, opacity` 0.25s |  |
| 28 | Button transitions `background 0.16s`, `transform 0.08s` |  |
| 29 | Focus ring `2px solid rgb(34,34,34)`, offset 2px, `:focus-visible` only |  |
| 30 | Focus **is** trapped and **is** restored — the reference's defect is deliberately not reproduced (§9.6) |  |

### Behavioural checks (not visible in a pixel diff)

| # | Check |
| --- | --- |
| 31 | Clicking a hero cell opens the Photo Tour, **not** the Lightbox |
| 32 | Clicking a Photo Tour photo opens the Lightbox at that index |
| 33 | Lightbox grid button returns to the Photo Tour |
| 34 | Tab order: Show all photos → Close → Previous → Next, cycling inside the dialog; a disabled Previous/Next is skipped |
| 35 | Background does **not** scroll under either overlay, proven with a real wheel event — the reference's ineffective lock is not reproduced (§9.7) |
| 36 | Hover states match `docs/reference/hover-states.md` under a **real** cursor; synthetic pointer events do not fire `:hover` |

### Capture protocol for every comparison

Viewport 1440 x 900, DPR-1-effective, light appearance, animations disabled during capture,
same pipeline as the reference (`shot.sh` via `capture.sh`). A diff from any other setup is invalid.

The pointer must be parked off every interactive element before the shutter fires. The reference
baselines contain no hover state, and since Phase 5 the clone's tiles darken on hover, so a shot
taken with the mouse still resting where it clicked scores a tile at 0.9 — `VERIFIED` as a 7,275 px
regression on `04-photo-tour` before `page.mouse.move(0, 0)` was added to the capture step.

**Physical DPR.** The reference pipeline captures at physical DPR 2 and stores a 1440 x 900 PNG.
The clone captures at `deviceScaleFactor: 1`, which stores the same 1440 x 900 directly. Phase 5
A/B'd the two on the most text-heavy view rather than assuming they are interchangeable: capturing
at DPR 2 and box-downscaling 2:1 scored **39,051 px** on `02-listing-middle` against **38,963 px**
native — 88 px *worse*, 0.007 pp. Text rasterisation is not what separates the two images, so the
simpler native-1x capture stands.

### Known limits of the visual diff

Three things bound how low the numeric diff can go. None is a defect in the clone, and none may be
"fixed" by changing correct UI to chase the metric.

1. **pixelmatch cannot see light grey against white.** At the project's `threshold: 0.1`, a single
   pixel of `#efefef`, `#f7f7f7`, `#f2f2f2` or `#ebebeb` against `#fff` scores **0**; only from
   about `#dddddd` does it score 1. Every hairline in the design system — `--color-border-hairline`
   included — is therefore invisible to the headline percentage, as are disabled controls, light
   grey fills and subtle shadows. This is not theoretical: a blind scroll-offset sweep for
   `03-listing-lower` once converged on a *false optimum* at y 3466, showing "Where you'll be"
   against a baseline showing Reviews, because a whole-screen misalignment of pale grey scored low.
   `tests/visual/compare.mjs` therefore runs a **second, low-contrast pass**: every pixel the main
   pass did not flag, whose delta is >= 3 and whose colour is neutral on both sides (max channel
   spread <= 1, which removes JPEG chroma noise — it cut the photo-heavy views from 439,700 to 707
   px of noise). It writes `<view>.lowcontrast.png` with the misses in magenta and prints the
   largest clusters. **Read that image; do not trust the percentage alone.** The 20 px Lightbox
   control offset above was found this way and by nothing else.
2. **The font is a substitution, by decision.** The clone ships Manrope; the reference ships the
   proprietary Airbnb Cereal VF (§14). Manrope is slightly narrower at body size, so long
   paragraphs re-wrap: in the description block the reference breaks after "for the perfect
   unwind." where the clone fits "Enjoy" onto the same line, and the offset compounds down the
   paragraph. That single block is the largest low-contrast cluster in the whole suite
   (10,143 px on `02-listing-middle`). Every glyph also antialiases differently. This is the
   dominant term in 01/02/03 and it cannot be closed without the licensed font.
3. **Glyphs we may not copy.** The third-party emoji set (§18 item 15) and the original icon
   artwork (§9.3, chevron extent) differ in shape from the reference at the same box size.

Capture artifacts in the baselines themselves, reproduced identically on both sides and so
diff-neutral, are recorded in `docs/reference/capture-environment.md`: a macOS window-chrome grey
gradient across rows y 0..6 of `01`/`02`/`03`, and 114 px rounded-corner marks at `[0,872,24,32]`
and `[1416,872,24,32]` on `04`-`07`.
