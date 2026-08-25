# Design System

The implementation contract for this clone. Every value here traces to a Phase 1 measurement
recorded in [`reference-notes.md`](./reference-notes.md) and
[`reference/measurements-verified.md`](./reference/measurements-verified.md), and is registered
canonically in [`design-tokens.json`](./design-tokens.json).

**Read this before writing any UI.** Its purpose is that a component-builder never has to invent
a visual decision — and never has to consult general knowledge of airbnb.com.

| Label | Meaning |
| --- | --- |
| `VERIFIED` | Read from the live reference via `getBoundingClientRect()` / pristine `getComputedStyle`, or asserted by the capture harness |
| `OBSERVED` | Seen in a real interaction or screenshot, not reduced to an exact number |
| `NEEDS_VERIFICATION` | Not measured, or the harness could not measure it. **Never implement a guess in its place.** |

Measurement environment for everything below: **viewport 1440 x 900**, light appearance,
stored screenshots effective DPR 1.

---

## 1. Design principles

1. **Measured, not designed.** This project has no visual language of its own. Every colour,
   size, and duration is a transcription. Where a measurement is missing, the gap is declared —
   it is never filled with taste.
2. **Tokens are the only source of values.** A raw number in a component is either an
   unregistered token or a guess. Both are defects.
3. **Negative findings are findings.** "The sub-nav has no box-shadow", "the photo change has no
   cross-fade", "the Lightbox is white, not a scrim" are load-bearing facts recorded so a later
   pass does not helpfully "improve" them.
4. **Reproduce the reference's *appearance*, not its *defects*.** Two exceptions are explicit and
   documented: focus management and scroll lock (§14, §17). Everything else matches.
5. **Desktop only.** 1440 x 900. No breakpoints were measured, so none are implemented.
6. **Independent construction.** Rebuilt from measurements. No reference markup, class names,
   component structure, bundles, or source maps were read or reproduced.

---

## 2. Colour system

All values are `rgb()` exactly as computed, not converted to hex, so a token stays diffable
against the measurement record.

| Token | Value | Role | Evidence |
| --- | --- | --- | --- |
| `--color-bg-page` | `rgb(255, 255, 255)` | page, header, sub-nav | VERIFIED |
| `--color-bg-surface` | `rgb(255, 255, 255)` | overlays, raised controls | VERIFIED |
| `--color-text-primary` | `rgb(34, 34, 34)` | all measured text | VERIFIED |
| `--color-text-secondary` | `NEEDS_VERIFICATION` | muted/metadata text | not measured |
| `--color-border-hairline` | `rgb(235, 235, 235)` | header + sub-nav separators | VERIFIED |
| `--color-border-strong` | `rgb(34, 34, 34)` | outlined controls | VERIFIED |
| `--color-border-disabled` | `rgb(204, 204, 204)` | disabled outlined controls | VERIFIED |
| `--color-control-solid` | `rgb(255, 255, 255)` | circular controls over imagery | VERIFIED |
| `--color-control-ghost` | `rgba(0, 0, 0, 0)` | circular controls over white | VERIFIED |
| `--color-focus-ring` | `rgb(34, 34, 34)` | focus outline | VERIFIED |

**The palette is genuinely this small.** Three text/border greys and white account for every
colour measured in Phase 1. If a component needs a colour that is not in this table, that colour
has not been measured — stop and mark it, do not pick one.

### The overlay colour — read this before building the Lightbox

Both full-screen overlays are **opaque white**, `rgb(255, 255, 255)`. The Lightbox is **not** a
dark scrim, and the page behind it is not visible at all. This contradicts what airbnb.com does
and is therefore the single most likely thing to get wrong from memory. It was verified twice:
from computed style, and by sampling pixel (60, 450) in all three Lightbox baselines.

---

## 3. Typography

### 3.1 The reference specification (authoritative for fidelity)

The reference renders in **Airbnb Cereal VF**, self-hosted at `/assets/fonts/AirbnbCerealVF.woff2`
(67,812 bytes, variable, weight range 200–900). This was proven, not assumed: `document.fonts.check`
returned true and a canvas advance-width probe distinguished it from every fallback.

Reference stack as computed (the duplicated `system-ui` is reproduced as measured):

```
"Airbnb Cereal VF", Circular, -apple-system, "system-ui", "system-ui", Roboto, "Helvetica Neue", sans-serif
```

| Role | Size / Weight / Line-height | Colour | Evidence |
| --- | --- | --- | --- |
| Title (`h1`) | 26 / 500 / 30 | `rgb(34,34,34)` | VERIFIED |
| Heading (`h2`) | 22 / 500 / 26 | `rgb(34,34,34)` | VERIFIED |
| Subheading (`h3`, in overlays) | 18 / 500 / 25.74 | `rgb(34,34,34)` | VERIFIED |
| Caption (Lightbox) | 16 / 500 / 22.88 | `rgb(34,34,34)` | VERIFIED |
| Body / counter | 14 / 400 / 20.02 | `rgb(34,34,34)` | VERIFIED |
| Nav tab | 14 / 500 / `NEEDS_VERIFICATION` | `rgb(34,34,34)` | VERIFIED (size/weight) |
| Title-row action (Share, Save) | 14 / 500 / `NEEDS_VERIFICATION` | `rgb(34,34,34)` | VERIFIED (size/weight) |
| Small button ("Show all photos") | 12 / 500 / `NEEDS_VERIFICATION` | `rgb(34,34,34)` | VERIFIED (size/weight) |
| Price | `NEEDS_VERIFICATION` | — | text read, type not measured |
| Metadata | `NEEDS_VERIFICATION` | — | out of Phase 1 scope |

`letter-spacing` computes to `normal` everywhere it was read.

**These measurements stand regardless of which font ships.** They are the fidelity target.

### 3.2 The Cereal licensing decision — resolved, and how

**Decision: do not bundle Cereal. Name it first in the stack so it is used where it is already
installed, and ship Manrope as the substitute.**

The reasoning, stated so the decision is explicit rather than accidental:

- Airbnb Cereal is a **proprietary typeface commissioned by Airbnb** (from Dalton Maag). It is not
  offered under a public licence, and no licence text is served alongside the font file.
- I **cannot confirm** from the information available to this project that redistributing the
  `.woff2` in a repository handed to a third party is permitted. **That uncertainty is not
  resolved, and this document does not pretend it is.**
- An unresolved licence question resolves to *don't ship the file*. The asymmetry decides it:
  bundling buys ~1% of typographic accuracy and carries an unbounded legal question; not bundling
  costs ~1% of typographic accuracy and carries none.
- This is a **different category from the listing photographs**. Reproducing the reference's
  imagery is what the assignment asks for; redistributing a commercial typeface is a licensing
  question, not a fidelity one.

**Consequence:** the clone lists `"Airbnb Cereal VF"` first in `font-family` but ships **no font
file for it**. On a machine where Cereal is installed, the page renders in Cereal at zero
redistribution risk. Everywhere else it falls through to Manrope.

### 3.3 Choosing the substitute — measured, not guessed

Candidates were measured rather than asserted. The calibration target is the **verified Cereal
advance width of the `h1`: 602.2 px** for `Romantic Jacuzzi 1BHK Candolim | Mirashya UG10` at
`500 26px` with `letter-spacing: normal` (the `h1` is a shrink-to-fit flex item, so its measured
box width *is* the text advance). Candidates were rendered at the same weight and size and
measured with `canvas.measureText`.

| Candidate | Advance @ 500 26px | Δ vs Cereal 602.2 | Licence |
| --- | --- | --- | --- |
| Karla | 598.65 | −0.59 % | OFL |
| Arial | 597.75 | −0.74 % | system |
| **Manrope** | **596.53** | **−0.94 %** | **OFL 1.1** |
| Nunito Sans | 594.58 | −1.27 % | OFL |
| Mulish | 614.75 | +2.08 % | OFL |
| Helvetica Neue | 615.03 | +2.13 % | system (macOS) |
| Figtree | 588.24 | −2.32 % | OFL |
| Rubik | 620.17 | +2.98 % | OFL |
| system-ui | 580.98 | −3.52 % | system |
| Inter | 625.19 | +3.82 % | OFL |
| Work Sans | 634.75 | +5.41 % | OFL |
| Poppins | 646.33 | +7.33 % | OFL |
| −apple-system | 554.00 | −8.00 % | system |
| Montserrat | 655.79 | +8.90 % | OFL |

Cross-check: Phase 1's independent canvas probe on a different string gave
Helvetica Neue / Cereal = 1.0147 and `-apple-system` / Cereal = 0.9078. The table above gives
1.0213 and 0.9200 for the same pairs. Same ordering, ~0.7–1.2 pp apart — consistent with a
different probe string, which is what it was. The 602.2 calibration is sound.

**Manrope** is chosen: −0.94 % is within noise of the tightest match, and it is a
geometric-humanist sans in the same broad class as Cereal, where Karla (the narrowest miss) is a
grotesque with different proportions. Manrope is SIL OFL 1.1 — redistribution is explicitly
permitted — and it is a variable font, matching Cereal's variable 200–900 axis.

**Shipped stack:**

```
"Airbnb Cereal VF", Manrope, -apple-system, system-ui, "Helvetica Neue", Arial, sans-serif
```

Manrope is to be self-hosted through `next/font` (no external requests, no CSP surprises, no
layout shift). **`next/font/google` at build time — not a CDN `<link>`.**

### 3.4 Expected visual delta — state this honestly in the submission

| Aspect | Status |
| --- | --- |
| Advance width | **−0.94 %** on the title string — about **6 px across a 602 px line**. Measured. |
| Cap height, x-height, stroke contrast, letterform shapes | **NEEDS_VERIFICATION.** No Cereal glyph metrics were measured, so shape similarity is a *judgement*, not a measurement. |
| Consequence for pixel diffing | Every text run will differ slightly. Text-heavy regions will never reach a zero diff, and **should not be chased to zero by nudging spacing tokens.** |

**Fallback plan:** if Phase 4 visual QA shows the *shape* mismatch is worse than the advance-width
number suggests, the documented alternates are Nunito Sans (−1.27 %, rounder terminals) and
Figtree (−2.32 %). Swapping is a one-token change. Do not swap on a hunch — swap on a diff.

---

## 4. Spacing

Recurring values, each traced to where it was observed:

| Token | Value | Observed as |
| --- | --- | --- |
| `--space-2` | 8 | hero gallery grid gap (sums exactly: 560+8+272+8+272 = 1120) |
| `--space-3` | 12 | hero gallery border-radius |
| `--space-4` | 16 | Lightbox close/grid inset from viewport edge |
| `--space-5` | 18 | title row padding-bottom |
| `--space-6` | 20 | Lightbox prev/next inset from viewport edge |
| `--space-7` | 22 | sub-nav tab padding-block |
| `--space-8` | 24 | Photo Tour header control inset |
| `--space-9` | 32 | title row padding-top |
| `--space-10` | 48 | gallery bottom (667) to next block (715) |
| `--space-11` | 80 | page container horizontal padding |
| `--space-12` | 88 | Lightbox image-area vertical inset; Photo Tour header height |
| `--space-13` | 96 | two-column gutter (652 + 96 + 372 = 1120) |
| `--space-14` | 100 | reservation card sticky top |

The scale is **not** a tidy 4/8/16/24/32 progression. 18, 20, 22 and 88 are all real measured
values. Do not round them into a prettier scale — that is exactly the kind of "improvement" that
loses the diff.

Component padding shorthands, measured directly:

| Component | Padding |
| --- | --- |
| Page container | `0 80px` |
| Title row | `32px 0 18px` |
| Sub-nav tab | `22px 8px` |
| Share / Save | `8px 10px` |
| "Show all photos" | `7px 15px` |
| Lightbox control | `1px 6px` |

---

## 5. Layout / container

| Property | Value |
| --- | --- |
| Container max-width | 1280 |
| Container padding | `0 80px` |
| Content column | **1120**, x = 160 → 1280 |
| Header height | **89** (`<main>` begins at y = 89) |
| Header padding | `0 80px` → content spans x = 80 → 1360 |
| Sub-nav height | **67**, fixed, `top: 0` |
| Document `scrollHeight` | 6258 |

**The header is wider than the page content.** Header content runs x = 80 → 1360; every content
section runs x = 160 → 1280. Two different horizontal rhythms, both real. Do not unify them.

Header is `position: relative` — **not sticky**. The sticky element is the separate sub-navigation.

### Section stack (document coordinates, all 1120 wide at x = 160)

| # | Section | y | height |
| --- | --- | --- | --- |
| 1 | Title row | 89 | 84 |
| 2 | Hero gallery | 173 | 494 |
| 3 | Overview + reservation (2 col) | 715 | 2016 |
| 4 | Reviews | 2732 | 1349 |
| 5 | Where you'll be (map) | 4081 | 851 |
| 6 | Meet your host | 4932 | 562 |
| 7 | Things to know | 5494 | 333 |
| 8 | More stays nearby | 5827 | 432 |

Two-column block: left 652 · gutter 96 · right `<aside>` 372.

### z-index layers

| Layer | z-index |
| --- | --- |
| Sub-navigation | 45 |
| Header | 50 |
| Photo Tour | 120 |
| Lightbox | 140 |

Sub-nav sits *below* the header deliberately — it is fixed at `top: 0` and slides down from
behind it.

---

## 6. Grid — the hero gallery

```
grid-template-columns: 560px 272px 272px;
grid-template-rows:    243px 243px;
gap: 8px;
border-radius: 12px;
overflow: hidden;
```

Box `[160, 173, 1120, 494]`. The arithmetic closes exactly in both axes, which is the check that
the values are right: `560 + 8 + 272 + 8 + 272 = 1120` and `243 + 8 + 243 = 494`.

The large cell spans both rows (560 x 494); the other four are 272 x 243. **Only the four outer
corners are rounded** — the radius lives on the container with `overflow: hidden`; the images
themselves compute `border-radius: 0`. Every cell is a button. Images use `object-fit: cover`.

**Hero photo order is `[7, 4, 5, 13, 29]`** in Photo Tour indices, reading
large-left, top-middle, top-right, bottom-middle, bottom-right. The hero does **not** show
photos 1–5. Hero `<img>` elements have empty `alt`.

"Show all photos" button: `[1112.7, 611, 143.3, 32]` — inside the gallery, bottom-right.

---

## 7. Buttons

| Button | Box | Type | Border | Radius | Background | Shadow |
| --- | --- | --- | --- | --- | --- | --- |
| Show all photos | 143.3 x 32 | 12 / 500 | `1px solid rgb(34,34,34)` | 8 | `rgb(255,255,255)` | `rgba(0,0,0,0.15) 0 2px 8px 0` |
| Share | 81.1 x 34 | 14 / 500 | none | 8 | transparent | none |
| Save | 75 x 34 | 14 / 500 | none | 8 | transparent | none |
| Lightbox prev / next | 40 x 40 | icon 18 | `1px solid rgb(34,34,34)` | 50% | `rgb(255,255,255)` | none |
| Lightbox close / grid | 40 x 40 | icon 18 | none | 50% | `rgba(0,0,0,0)` | none |
| Photo Tour back / share / save | 40 x 40 | icon | `NEEDS_VERIFICATION` | 50% | `NEEDS_VERIFICATION` | — |
| Reserve | `NEEDS_VERIFICATION` | — | — | — | — | — |

**All hover states are `NEEDS_VERIFICATION`** — see §18.

---

## 8. Icons and controls

Every circular control measured — four in the Lightbox, three in the Photo Tour header — is
**40 x 40 with `border-radius: 50%`**, containing an **18 x 18** icon, padding `1px 6px`.
One `IconButton` primitive covers all of them.

Lightbox control positions (viewport coordinates):

| Control | Position | Notes |
| --- | --- | --- |
| Show all photos (grid) | `[16, 16]` | ghost |
| Close | `[1376, 16]` | ghost |
| Previous | `[20, 430]` | solid, `transform: translateY(-20px)` at rest |
| Next | `[1380, 430]` | solid, `transform: translateY(-20px)` at rest |

Photo Tour header (88 tall): back `[24, 24, 40, 40]`, centred "Photo tour" title,
share `[1326, 24, 40, 40]`, save `[1368, 24, 40, 40]`.

Icons must be **independently drawn or taken from an open-licensed set** — not lifted from the
reference. Only their 18 x 18 box is a measurement.

---

## 9. Cards

**Reservation card** — `[908, 100, 372, 508.1]`, `position: sticky; top: 100px`, wrapper
background transparent. Content observed: a promo block ("Get 10% off your next stay." /
"Terms apply" / "Claim"), the price `₹28,499`, and "for 5 nights".

Its **border, radius, shadow, date/guest controls and Reserve button are `NEEDS_VERIFICATION`.**
This is the largest single unmeasured region and the first thing Phase 3 must measure before
building it. Do not style it from memory of airbnb.com.

**"More stays nearby" cards** — `NEEDS_VERIFICATION` (section box only: y 5827, height 432).

---

## 10. Images

| Property | Value |
| --- | --- |
| Path pattern | `/assets/images/<uuid>.jpeg` |
| Count | **43** unique photos |
| Natural size | `1440 x 1080` (4:3) for 41 of them |
| Exceptions | indices **25** and **29** are `1440 x 808` (ratio 1.782) |
| Hero fit | `object-fit: cover` |
| Lightbox fit | `object-fit: contain`, `max-width: min(1100px, 100%)`, `max-height: 100%` |
| Radius | `0` on all images |

**Ordering rules** — these are behavioural facts, not preferences:

- Photo Tour order **is** Lightbox order. Index = position in that order.
- Hero order is `[7, 4, 5, 13, 29]` and differs from it.
- Categories, in order, with counts summing to 43:
  Living room 1 (3) · Living room 2 (7) · Full kitchen (2) · Bedroom (6) · Full bathroom (1) ·
  Gym (5) · Exterior (6) · Pool (3) · Additional photos (10).

The full 43-row uuid → index → category inventory is in
[`reference/measurements-verified.md`](./reference/measurements-verified.md). Use it verbatim.
29 of the 43 were lazy-loaded and undecoded when measured; their natural dimensions are marked
`?` and must be read from the downloaded files in Phase 3, not assumed to be 4:3.

Lightbox image box for a 4:3 source: `[237.3, 88, 965.3, 724]` — image area 1440 x 724 with a
symmetric 88 px inset top and bottom.

---

## 11. Borders and radii

| Token | Value | Where |
| --- | --- | --- |
| `--border-width` | 1 | every border measured |
| `--radius-none` | 0 | all images |
| `--radius-control` | 8 | Show all photos, Share, Save |
| `--radius-gallery` | 12 | hero gallery container |
| `--radius-circle` | 50% | all 40 x 40 controls |

---

## 12. Shadows

**Exactly one shadow exists in this design.**

| Token | Value | Where |
| --- | --- | --- |
| `--shadow-button` | `rgba(0, 0, 0, 0.15) 0px 2px 8px 0px` | "Show all photos" only |

Recorded explicit negatives: the sub-navigation computes `box-shadow: none`; the Lightbox
controls have no shadow. **Do not add elevation anywhere else.** A generic card/overlay shadow
is the most common way a measured design drifts into a generic one.

---

## 13. Motion

| Token | Value | Applies to |
| --- | --- | --- |
| `--duration-fast` | `0.08s` | control `transform` |
| `--duration-control` | `0.16s` | control `background` |
| `--duration-overlay` | `0.25s` | Lightbox opacity; sub-nav transform + opacity |
| `--easing-default` | `ease` | all of the above |

| Transition | Value |
| --- | --- |
| Lightbox open/close | `opacity 0.25s ease` — **`transform: none`**, no scale, no slide |
| Photo → photo | **`0s` — instant. No cross-fade.** |
| Sub-nav show/hide | `transform 0.25s, opacity 0.25s` |
| Controls | `background 0.16s ease, transform 0.08s ease` |
| Photo Tour open/close | `NEEDS_VERIFICATION` |

**Sub-nav behaviour:** always mounted; animates rather than mounting/unmounting.
Hidden = `translateY(-67px); opacity 0`. Shown = `translateY(0); opacity 1`.
**Threshold: scrollY 628** — hidden at ≤ 627, shown at ≥ 628.

`<html>` carries `scroll-behavior: smooth`. Any code or test that reads a scroll position must
scroll with `behavior: 'instant'` first, or it reads a stale mid-animation value. This cost real
time in Phase 1.

**Do not add any animation not in this table.** No entrance animations, no stagger, no hover
lift beyond the measured `transform 0.08s`.

---

## 14. Focus states

**Measured on the reference:**

| Property | Value |
| --- | --- |
| Outline | `2px solid rgb(34, 34, 34)` |
| Offset | `2px` |
| Trigger | `:focus-visible` only — programmatic `.focus()` paints no ring |

**Measured dialog behaviour — and what we do instead.** The reference does **not** move focus into
an open dialog, does **not** trap it, and does **not** restore it on close. That is an
accessibility defect, confirmed after ruling out a harness artifact (an injected helper iframe
initially appeared in the tab order; it was made non-focusable and the test re-run).

**The clone implements correct behaviour** — move focus in on open, trap while open, restore to
the trigger on close. This is a deliberate, documented divergence from the reference, one of
only two (see §17), and it is justified by the assignment's accessibility requirement. It costs
nothing visually.

Reference Lightbox tab order is: Show all photos → Close → Previous → Next.

---

## 15. Disabled states

| Property | Value |
| --- | --- |
| Opacity | `0.28` |
| Border | `1px solid rgb(204, 204, 204)` |
| Mechanism | real `disabled` property, not a class |

Applies to Lightbox **Previous at photo 1** and **Next at photo 43**. Arrow keys clamp at both
ends — **there is no wraparound**.

---

## 16. Responsive scope

**Desktop only, 1440 x 900.** The assignment scopes out mobile; no other viewport was measured,
so no breakpoint exists in the token file. Do not add responsive utilities "just in case" — an
unmeasured breakpoint is an invented design.

Visual comparison environment is fixed: viewport 1440 x 900, effective DPR 1, light appearance,
animations disabled during capture, same pipeline as the reference. A diff from any other setup
is invalid.

---

## 17. Known fidelity limitations

State these plainly in the submission rather than letting a reviewer discover them.

1. **Typeface.** Cereal is not bundled (§3.2). Every text run differs by roughly −0.94 % in
   advance width plus unmeasured shape differences. Text regions will not reach a zero pixel diff.
2. **Deliberate divergence — focus management.** The clone traps and restores focus; the
   reference does not (§14).
3. **Deliberate divergence — scroll lock.** The reference sets `body { overflow: hidden }` but the
   page still scrolls (verified: a real wheel event moved the document 0 → 500) because `<html>`
   is the scrolling element. The clone locks scroll properly.
4. **Capture artifacts.** Baselines contain a grey gradient in rows y = 0..6 and dark arcs in the
   two bottom corners — browser-window chrome, not page content. They reproduce identically when
   the local build is captured through the same pipeline, so they cancel out in diffing.
5. **Icon shapes** are independently drawn; only their 18 x 18 box is measured.
6. **Below-the-fold interiors** are positioned but not styled (§18).

---

## 18. NEEDS_VERIFICATION items

Carried forward from Phase 1 by explicit instruction. **None of these blocks Phase 2.** Each names
where it must be resolved.

| # | Item | Why unresolved | Resolve in |
| --- | --- | --- | --- |
| 1 | **All hover states** — header, Share, Save, gallery cells, Show all photos, Photo Tour controls, Lightbox controls, reservation controls | Synthetic pointer events do not trigger CSS `:hover`; `matches(':hover')` returned `false` under hover. Needs a real cursor. | **Phase 4 visual QA** |
| 2 | Lightbox image box for the two 1440 x 808 assets (indices 25, 29) | Those photos were never opened in the Lightbox | Phase 4 visual QA |
| 3 | Natural dimensions of 29 lazy-loaded assets | Undecoded at measurement time | Phase 3 — read from the downloaded files |
| 4 | Reservation card border, radius, shadow, date/guest controls, Reserve button | Out of Phase 1 scope | **Phase 3 — measure before building** |
| 5 | Below-the-fold section interiors (Reviews, map, host, things to know, nearby): typography, spacing, cards | Deliberately out of Phase 1 scope | Phase 3 |
| 6 | `--color-text-secondary` | No muted text was read | Phase 3 |
| 7 | Line-heights for nav / action / small-button type | Size and weight read; line-height not | Phase 3 |
| 8 | Price and metadata typography | Text read, type not measured | Phase 3 |
| 9 | Photo Tour open/close transition | Not measured | Phase 3 |
| 10 | Photo Tour control backgrounds and borders | Not measured | Phase 3 |

**Rule for all ten:** if implementation reaches one of these and the value is still unknown,
the correct action is to **measure it or leave the element unstyled and flagged** — never to fill
it in from memory of airbnb.com.

---

## 19. Implementation rules

1. **Read the docs first.** This file, `design-tokens.json`, and `reference-notes.md` — before
   touching UI, every time.
2. **Tokens only.** A number in a component that is not in `design-tokens.json` is a defect.
   Register it, or leave it inline with a comment citing the measurement it came from.
3. **Token flow is one-directional:**
   `measurement → design-system.md → design-tokens.json → @theme in globals.css → utility classes`.
   Nothing skips a stage. Tailwind v4 has **no `tailwind.config.js`**; tokens are `@theme` entries
   in `src/app/globals.css`.
4. **Never patch a visual mismatch by overriding a token in one component.** Fix the token, then
   re-run visual regression on every view.
5. **Verify after implementing:** `npm run typecheck`, `npm run lint`, and visual regression on
   the affected views. Report real results, including failures.
6. **Preserve correct work.** Extend what already matches; do not rewrite it.
7. **Stay in scope.** No opportunistic edits to unrelated files while implementing a phase.

### Tailwind v4 `@theme` mapping — for Phase 3, not written yet

`src/app/globals.css` is deliberately **not** modified in Phase 2 (this phase produces the
specification, not the implementation). The first task of Phase 3 is to transcribe the block
below, then build against the utilities it generates.

```css
@theme {
  --color-bg-page:          rgb(255, 255, 255);
  --color-bg-surface:       rgb(255, 255, 255);
  --color-text-primary:     rgb(34, 34, 34);
  --color-border-hairline:  rgb(235, 235, 235);
  --color-border-strong:    rgb(34, 34, 34);
  --color-border-disabled:  rgb(204, 204, 204);
  --color-control-solid:    rgb(255, 255, 255);
  --color-focus-ring:       rgb(34, 34, 34);

  --font-sans: "Airbnb Cereal VF", var(--font-manrope), -apple-system, system-ui,
               "Helvetica Neue", Arial, sans-serif;

  --text-title:      26px;  --text-title--line-height:      30px;
  --text-heading:    22px;  --text-heading--line-height:    26px;
  --text-subheading: 18px;  --text-subheading--line-height: 25.74px;
  --text-caption:    16px;  --text-caption--line-height:    22.88px;
  --text-body:       14px;  --text-body--line-height:       20.02px;
  --text-button-sm:  12px;

  --spacing-2: 8px;   --spacing-3: 12px;  --spacing-4: 16px;  --spacing-5: 18px;
  --spacing-6: 20px;  --spacing-7: 22px;  --spacing-8: 24px;  --spacing-9: 32px;
  --spacing-10: 48px; --spacing-11: 80px; --spacing-12: 88px; --spacing-13: 96px;
  --spacing-14: 100px;

  --radius-control: 8px;
  --radius-gallery: 12px;

  --shadow-button: 0 2px 8px 0 rgba(0, 0, 0, 0.15);

  --ease-default: ease;
}
```

`--color-text-secondary` is intentionally absent — it is `NEEDS_VERIFICATION`, and an absent
token fails loudly where a guessed one fails silently.

---

## 20. Component architecture

Our own decomposition, derived from **observable UI boundaries** — what opens, what scrolls, what
repeats, what holds state. The reference's internal component structure was never inspected and is
not reproduced. **No component files are created in Phase 2.**

```
src/
  app/
    layout.tsx                  root layout, font loading, globals
    page.tsx                    the listing route
    globals.css                 Tailwind v4 import + @theme tokens
  components/
    layout/
      SiteHeader                89px, relative, x 80..1360
      SubNav                    fixed, appears at scrollY 628
      PageContainer             max-width 1280, padding 0 80px
    listing/
      PropertyHeader            h1 + Share + Save (the 84px title row)
      HeroGallery               the 3-column / 2-row grid + "Show all photos"
      ListingContent            left column (652) — the section stack
      ReservationCard           sticky aside (372, top 100)
      sections/                 one file per below-the-fold section
    photo-tour/
      PhotoTour                 the z-120 overlay
      CategoryRail              the 9-entry thumbnail rail
      PhotoTourSection          one category block
    lightbox/
      Lightbox                  the z-140 overlay
      LightboxCounter           "N of 43" + caption
    ui/
      Dialog                    shared overlay shell: focus trap, scroll lock, Escape
      IconButton                the 40x40 / radius-50% / icon-18 primitive
      Button                    text buttons (Show all photos, Share, Save)
  data/
    photos.ts                   43 typed entries: uuid, index, category, natural size
    listing.ts                  listing copy fixtures
  lib/                          small pure helpers
  types/                        shared types
```

**Boundaries that matter, and why each exists:**

- **`Dialog` is shared by Photo Tour and Lightbox.** Both are `role="dialog"`
  `aria-modal="true"` full-viewport white overlays, and both need the same corrected focus and
  scroll-lock behaviour (§14, §17). Writing that twice is how the two drift apart.
- **`IconButton` is one primitive.** All seven measured circular controls are identical in box,
  radius, icon size and transition. They differ only in `solid` vs `ghost` background.
- **`photos.ts` is the single ordering authority.** Three views index into the same array with
  three different orders (hero `[7,4,5,13,29]`, Photo Tour 1–43, Lightbox 1–43). Deriving all
  three from one source is what keeps them consistent.
- **Overlay state lifts only as far as the listing page.** Photo Tour open/closed and the current
  Lightbox index are the *only* shared state in the application. **No state management library** —
  `useState` in the listing route is sufficient, and anything more is over-engineering the
  assignment explicitly warns against.
- **`'use client'` goes on the smallest leaf that needs it** — the overlays, the sub-nav scroll
  listener, and the gallery's click handlers. Sections and the header stay server components.

---

# Implementation Contract

The following rules are **mandatory** for all future UI implementation.

1. Use design tokens instead of arbitrary repeated values.
2. Do not invent colors.
3. Do not invent typography.
4. Do not use generic Airbnb styling from memory.
5. Do not introduce gradients unless verified in the reference.
6. Do not introduce shadows unless verified.
7. Do not introduce animations unless verified.
8. Use the documented image assets/order.
9. Preserve the documented gallery geometry.
10. Preserve the documented Lightbox behavior.
11. Preserve the documented keyboard behavior.
12. Keep the application desktop-only.
13. Do not copy the reference application's source code or internal component structure.
14. Keep unresolved values explicitly marked rather than silently guessing.

**Enforcement.** Rules 5–7 have measured negatives to check against: the only shadow is
`--shadow-button`, no gradient was observed anywhere, and §13 is the complete motion inventory.
Rule 14 has a concrete test — `grep NEEDS_VERIFICATION` across `docs/` must still return the
open items in §18 at the end of every phase, minus the ones that phase legitimately resolved by
**measuring**.
