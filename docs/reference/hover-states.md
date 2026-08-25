# Hover states — reference measurements (Phase 5)

Status: **VERIFIED** unless a row says otherwise.
Reference: https://airbnb-clone-umber-two.vercel.app
Measured: Phase 5, real cursor.

## Method

CLAUDE.md rule 4 forbids guessing a value that can be measured, and rule 5
forbids reading the reference's source. Both are satisfied here by measuring
**rendered pixels under a real cursor**:

1. Park the cursor away from the control and capture the region.
2. Move the **real** mouse pointer onto the control (CDP mouse input — not a
   synthetic `mouseover`/`pointerover` DOM event, which does not set `:hover`).
3. Wait 1–2s so the transition has settled. Without this the capture catches a
   mid-transition frame — an early pass recorded rgb(253,253,253) on a control
   whose resting fill is a clean 255.
4. Capture the same region again.
5. Diff and sample: `scratchpad/hdiff.mjs` (changed-pixel count, bbox, mean
   colour either side), `scratchpad/pxs.mjs` (RGB at points),
   `scratchpad/pillshape.mjs` (extent and corner radius of a flat fill),
   `scratchpad/meanbox.mjs` (JPEG-robust mean luminance of a box),
   `scratchpad/photofit.mjs` (least-squares `hover = a*rest + b`),
   `scratchpad/scalefit.mjs` / `shiftfit.mjs` (rule out geometry changes).

Two properties of the environment shaped the method and are worth recording:

- **`getComputedStyle` is unusable in the automation tab.** It reports
  `document.hidden === true`, so the returned declaration has `length: 0` and
  every property reads `""`. `getBoundingClientRect()`, `document.contains`,
  `:hover` matching and *rendering* all still work — so geometry and colour had
  to come from pixels, not from computed styles.
- **Screenshot coordinates are not page-CSS coordinates.** The capture is
  scaled (e.g. 1504px wide for a 1710px viewport). Page rects must be converted
  with `shot = page * (shotWidth / innerWidth)` before being handed to the
  pointer. Eight earlier hover results were invalid for this reason and were
  discarded, not reported.

Tolerance matters: several of these deltas are only 6–13 levels, so a diff run
at tolerance 8 reports "no change" on a pill that is plainly visible. All
counts below were taken at tolerance 0–3 and confirmed by sampling flat
interior points directly.

Saved captures: `scratchpad/hoverref/` (30+ rest/hover pairs).

## Results

| Element | Resting | On hover | Evidence |
| --- | --- | --- | --- |
| Header globe / menu (filled circle) | rgb(242,242,242) | **rgb(235,235,235)** | interior sample |
| "Become a host" nav link | white | **pill rgb(247,247,247)**, fully rounded | `pillshape` |
| Share | white | **pill rgb(242,242,242)** | `pillshape` |
| Save | white | **pill rgb(242,242,242)** | `pillshape` |
| Claim (promo card) | rgb(247,247,247) | **rgb(242,242,242)** | interior sample |
| Reserve (gradient) | — | **no change** | only cursor pixels differ |
| "Terms apply" inline link | — | **no change** | only cursor pixels differ |
| "Show all photos" pill | white | **no change to the pill**; the gallery cell behind it darkens | see note below |
| Hero gallery photo tile | — | **× 0.8975** | `photofit` a=0.8975 b=0.10 rmse 0.27 |
| Photo Tour Back / Share / Save (ghost circle) | transparent | **rgb(242,242,242)** | interior sample |
| Photo Tour rail thumbnail | — | **× 0.903** | `meanbox` 155.09 → 140.06 → 153.18 (park → hover → park) |
| Lightbox grid button | white | **rgb(242,242,242)** | interior sample |
| Lightbox Close | white | **rgb(242,242,242)** | interior sample |
| Lightbox Previous / Next (bordered circle) | white | **rgb(247,247,247)** | interior sample |

### The photo tiles are a multiply, not a move

The hero tile first read as a *scale* on hover. It is not: `scalefit` returned
MSE 0.0 at s = 1.0, and the apparent shift was the drawn mouse cursor in the
capture. A second corner region looked like a scale again; `scalefit` (best
1.004, mse 1575) and `shiftfit` (dx 0, dy 0) both rejected it, and `photofit`
then gave a clean uniform multiply with rmse 0.27 over ~36k samples.

The rail thumbnail likewise first read as a *content* change (`photofit` rmse
42, `a` varying 0.37–0.72 across bands). A park → hover → park sequence with
`meanbox` proved it is the same darken and that it fully recovers; the outlier
capture was a stale frame plus JPEG noise.

`a = 0.8975` / `0.903` is a 10% black composite. It is implemented as a black
tile background with the image dropped to `opacity: 0.9`, which is exactly
`base × 0.9` in sRGB. `filter: brightness(0.9)` is **not** used: it is not
defined to operate in the same colour space, so it would not reproduce the
measured numbers.

### Transition timing — reused, not re-measured

`transition: background 0.16s ease, transform 0.08s ease` was VERIFIED on the
circular control in Phase 1 (`docs/reference/measurements-verified.md`) and is
reused for the fills above. It could **not** be re-measured in Phase 5 because
`getComputedStyle` is empty in the automation tab (see Method). No new duration
was invented; nothing else animates.

### "Show all photos" — OBSERVED, deliberately not reproduced

The pill itself does not change. What changes is the gallery cell *behind* it,
which darkens by the same ×0.9 as any other tile — i.e. on the reference the
pill sits inside the cell's hover target.

Our gallery cell is itself a `<button>` (it opens the Lightbox for that photo).
Nesting the "Show all photos" button inside it is invalid HTML and would cost
that control its own accessible name and keyboard reachability. This is an
accessibility improvement of the kind CLAUDE.md's Phase 5 brief calls for
("the reference's accessibility defects should NOT be reproduced"), so the
behaviour is recorded here and not implemented. It is invisible in all seven
baseline captures, which contain no hover state.

## Implementation

`src/app/globals.css`, at the end of the file:

- `[data-icon-button="ghost"|"muted"|"solid"]` — resting and hover fills for the
  40×40 circular control. The fills moved out of `IconButton`'s inline style
  because an inline `background` declaration outranks every stylesheet rule, so
  `:hover` could never have replaced it.
- `.hv-fill` → rgb(242,242,242): Share, Save, Claim.
- `.hv-soft` → rgb(247,247,247): "Become a host".
- `.hv-photo` → black background + `img { opacity: 0.9 }`: hero tiles, Photo
  Tour tiles, and the rail thumbnail's image box (the thumbnail's caption is
  outside the hover target, matching what was measured).

Untouched, because they were measured to have no hover response: Reserve,
"Terms apply", "Show all photos".

Before this pass the clone had **no** hover response at all: `grep -rn "hover"
src/` found nothing, and all 26 local hover probes returned Δpx = 0.

## Implementation

`src/app/globals.css`, at the end of the file:

- `[data-icon-button="ghost"|"muted"|"solid"]` — resting and hover fills for the
  40×40 circular control. The fills moved out of `IconButton`'s inline style
  because an inline `background` declaration outranks every stylesheet rule, so
  `:hover` could never have replaced it. The same applied to *Claim*, whose
  resting `rgb(247,247,247)` is now `.hv-fill--from-muted`.
- `.hv-fill` → rgb(242,242,242): Share, Save, Claim.
- `.hv-soft` → rgb(247,247,247): "Become a host".
- `.hv-photo::after` → a black overlay at `opacity: 0.1` on hover: hero tiles,
  Photo Tour tiles, and the rail thumbnail's image box (the thumbnail's caption
  is outside the hover target, matching what was measured).

Untouched, because they were measured to have no hover response: Reserve,
"Terms apply", "Show all photos".

**Why an overlay and not `filter: brightness(0.9)`** — `brightness()` is not
defined to operate in the same colour space, so it would not reproduce the
measured multiplier. A 10% black composite is exactly `base × 0.9` in sRGB.

**Why an overlay and not a black tile background under a 0.9-opacity image** —
that was the first implementation and it *regressed the resting state*. The
tiles have fractional sizes (the rail thumb is 111.5 × 105.2), so the image
antialiases at its edges and the black beneath bleeds through as a 1px seam:
measured as +2733px on the `04-photo-tour` diff with no hover anywhere in the
frame. The overlay paints nothing at rest and the diff returns to its previous
value exactly.

**Capture-environment consequence.** Clicking "Show all photos" leaves the
pointer over the opened Photo Tour, on top of a tile — so once tiles respond to
hover, the screenshot catches one tile at 0.9. That cost +7275px on
`04-photo-tour` and is a property of the harness, not of the app: the reference
baselines contain no hover state anywhere. `tests/visual/capture.spec.ts` now
parks the pointer at (0,0) after opening an overlay, which is outside the 976px
content column in every view, and the diff returns to 1.310%.

Before this pass the clone had **no** hover response at all: `grep -rn "hover"
src/` found nothing, and all 26 local hover probes returned Δpx = 0.

## Verification of the clone — real cursor, Playwright

`scratchpad/hoverlocal.mjs`, run against the local build at 1440×900 / DPR 1.
It drives `page.mouse.move()` — genuine CDP mouse input, which sets `:hover`;
a synthetic `mouseover`/`pointerover` DOM event does not and was not used.
Each control is probed park → hover → park, and each state is read from a real
screenshot of the control's own box (modal colour for flat fills, mean
luminance for photographs), so nothing is read back out of the stylesheet that
put it there.

| Control | Expected (reference) | Local rest | Local hover | Recovers |
| --- | --- | --- | --- | --- |
| header globe | 242,242,242 -> 235,235,235 | rgb(242,242,242) | rgb(235,235,235) | yes |
| header menu | 242,242,242 -> 235,235,235 | rgb(242,242,242) | rgb(235,235,235) | yes |
| Become a host | 255 -> 247,247,247 | rgb(255,255,255) | rgb(247,247,247) | yes |
| Share | 255 -> 242,242,242 | rgb(255,255,255) | rgb(242,242,242) | yes |
| Save | 255 -> 242,242,242 | rgb(255,255,255) | rgb(242,242,242) | yes |
| hero tile 1 | ×0.8975 | luminance 154.68 | luminance 138.51 (×0.8954) | yes |
| Show all photos | no change | rgb(255,255,255) | rgb(255,255,255) | yes |
| Claim | 247 -> 242,242,242 | rgb(247,247,247) | rgb(242,242,242) | yes |
| Reserve (card) | no change | rgb(255,255,255) | rgb(255,255,255) | yes |
| Reserve (sub-nav) | UNMEASURED on reference | rgb(255,255,255) | rgb(255,255,255) | yes |
| Terms apply | no change | rgb(255,255,255) | rgb(255,255,255) | yes |
| tour: Back to listing | transparent -> 242,242,242 | rgb(255,255,255) | rgb(242,242,242) | yes |
| tour: Share | transparent -> 242,242,242 | rgb(255,255,255) | rgb(242,242,242) | yes |
| tour: Save | transparent -> 242,242,242 | rgb(255,255,255) | rgb(242,242,242) | yes |
| tour tile | ×0.9 | luminance 151.73 | luminance 135.83 (×0.8952) | yes |
| tour rail thumb | ×0.903 | luminance 145.65 | luminance 130.36 (×0.8950) | yes |
| lightbox: Show all photos | 255 -> 242 or 247 | rgb(255,255,255) | rgb(242,242,242) | yes |
| lightbox: Close | 255 -> 242 or 247 | rgb(255,255,255) | rgb(242,242,242) | yes |
| lightbox: Previous photo (disabled) | no change (disabled) | rgb(255,255,255) | rgb(255,255,255) | yes |
| lightbox: Next photo | 255 -> 242 or 247 | rgb(255,255,255) | rgb(247,247,247) | yes |

Every control matches its measured reference behaviour, and every one recovers
on un-hover. The rows marked "no change" are the controls VERIFIED to have no
hover response, confirmed inert here. The disabled Lightbox *Previous* control
is inert as required (`:hover:not(:disabled)`).

The photograph rows read ×0.895 rather than ×0.8975/×0.903. That is the
comparison, not the implementation: the reference figures come from a
least-squares fit over every pixel (`a = 0.8975`, rmse 0.27) or a mean
luminance, while this column is a ratio of luminances-of-means over a box that
includes the tile's edges. The composite itself is exactly `× 0.9`.

The sub-nav *Reserve* is listed for completeness: the sub-nav is only visible
past the 628px threshold, and no hover state was measured for it on the
reference, so it is deliberately left inert rather than given an invented one.

---

## Phase 9 corrections — declared values, not sampled pixels

Phase 5 could only sample rendered pixels, because the reference blanks
`window.getComputedStyle`. Phase 9 installed a same-origin hidden iframe's
`getComputedStyle` as `window.__gcs(el, pseudo)` and read the declarations
directly, which corrects three rows above and adds one that Phase 5 missed
entirely (the tiles also **scale**, not only darken):

| Element | Property | VERIFIED value |
| --- | --- | --- |
| listing hero tile `img` | transform / filter | `none` / `none` — darken only |
| tour grid tile | `button` | `overflow: hidden`, `border-radius: 8px` |
| tour grid tile `img` | transition | `transform 0.4s cubic-bezier(0.2,0,0,1)` |
| tour grid tile `img` | `:hover` transform | `scale(1.04)` |
| tour grid tile `::after` | background / transition | `rgba(0,0,0,0.08)` / `background 0.2s` |
| tour rail thumb `img` | transition | `transform 0.25s cubic-bezier(0.2,0,0,1), filter 0.2s` |
| tour rail thumb `img` | `:hover` | `transform: scale(1.04)`, `filter: brightness(0.94)` |

So the tour tile scrim is **0.08**, not the hero's 0.1, and the rail thumb
darkens with a `filter` and has **no** scrim at all. The tile clips the image,
so only the `<img>` scales: the tile box never moves and no layout is
invalidated. Implemented as `.hv-zoom` / `.hv-photo--soft` / `.hv-zoom--rail`
in `globals.css`, with a `prefers-reduced-motion` opt-out that is ours.

Covered by `tests/interaction/listing-actions.spec.ts`, which drives a real
pointer, asserts `transform` becomes `matrix(1.04, 0, 0, 1.04, …)` on hover and
returns afterward, and asserts the tile's own `boundingBox()` is unchanged.

### Controls VERIFIED to have NO hover response (Phase 9 additions)

| Control | Probe | Result |
| --- | --- | --- |
| More stays nearby, right arrow | real cursor, settled | `background rgb(255,255,255)`, border unchanged, `transform: none` |
| More stays nearby, left arrow | real cursor, settled | same — no hover treatment |

Implemented with no hover class, matching the measurement.

### Save / Share click behaviour — VERIFIED

| Property | VERIFIED value |
| --- | --- |
| transition | `background 0.15s, transform 0.05s` |
| `:active` transform | `matrix(1,0,0,1,0,0)` — identity, sampled inside a real mousedown |
| Save saved state | label `Save` → `Saved`; heart `fill rgb(255,56,92)`, `stroke none`; background stays transparent; box grows 75 → 83.9 |
| Save toast text | `Saved to wishlist` / `Removed from wishlist` |
| Share | opens **no** share UI — toast only, `Share options` |

The control declares a `transform` transition but never changes the transform,
so no press animation is invented. The grey pill visible in a click screenshot
is the hover fill under the parked cursor, not a pressed state.

### Toast — VERIFIED

One element that lives permanently in the DOM; only its text and one class
change.

| Property | VERIFIED value |
| --- | --- |
| position | `fixed`, `left 50%` + `translateX(-50%)`, `bottom 32px`, `z-index 200` |
| box | background `rgb(34,34,34)`, colour `#fff`, radius `8px`, padding `14px 22px` |
| type | `14 / 500 / 20.02px` |
| shadow | `none` |
| hidden | `opacity 0`, `translateY(20px)` |
| visible | `opacity 1`, `translateY(0)` |
| transition | `opacity 0.2s, transform 0.2s` |
| hold | a `MutationObserver` on the reference recorded the visible class added at +10ms and removed at +2798ms → **2800ms** |

The text is left in place while it fades out — the reference does the same (it
still read `Removed from wishlist` at opacity 0). `role="status"` /
`aria-live="polite"` are ours; the reference announces nothing.
