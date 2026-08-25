---
name: pixel-perfect-ui
description: How to translate documented measurements into accurate UI — the order to build in, how to reproduce spacing/type/layout faithfully in Tailwind, the traps that cost pixels (line-height, image rendering, borders, font fallback), and the self-check before declaring a view done. Use when implementing or correcting any view.
---

# Pixel-Perfect UI

Fidelity comes from **transcribing documented numbers**, not from eyeballing a screenshot.
If a number is not in `docs/`, it is not known yet — request the measurement instead of
approximating it.

## Build order

Outer container -> major layout regions -> element boxes -> typography -> colour and surface ->
states and motion. Getting the container width and page padding right first prevents an
accumulated offset that makes every later element look wrong for the wrong reason.

## Translating measurements

- **Spacing**: use the token utility whose value matches the measurement. If nothing matches
  within 1px, that measurement is a new token — register it, do not round it away.
- **Layout**: reproduce the mechanism the measurements imply (grid columns and gaps, flex
  distribution), not a stack of hardcoded offsets that happens to look right at 1440px.
- **Typography**: set `font-size`, `font-weight`, `line-height` and `letter-spacing` explicitly
  from the measured values. Line-height is the most common source of a few-px vertical drift.
- **Colour**: measured `rgb()` converted exactly. Never re-pick a "close enough" colour by eye.
- **Radius and shadow**: copy the measured values verbatim; a shadow's spread and alpha are as
  visible as its blur.

## Traps that cost pixels

1. **Font fallback** — if the measured family is unavailable, metrics differ and every text
   block shifts. Resolve the family and its weights before chasing text offsets.
2. **Line-height and block spacing** — headings inherit UA margins; the tokenised reset must be
   in place before measuring your own output.
3. **`next/image`** — `object-fit`, `sizes`, and intrinsic dimensions change layout. Match the
   measured rendered box, and set `priority` only where above the fold.
4. **Borders** — a 1px border adds to the box unless `box-sizing` accounts for it.
5. **Scrollbar** — an overlay that removes body scroll can shift layout by the scrollbar width.
   Compensate, or the whole page moves horizontally when a dialog opens.
6. **Transforms** — an animating element measured mid-transition gives a false value. Measure at
   rest.

## Motion

Reproduce the documented property, duration and easing exactly — a correct-looking transition
with the wrong curve reads as wrong. Honour `prefers-reduced-motion`.

## Self-check before calling a view done

- Every value used traces to `docs/design-tokens.json` or a cited measurement.
- No arbitrary Tailwind values (`w-[137px]`) except where a cited one-off measurement requires it.
- `npx tsc --noEmit` and `npm run lint` are clean.
- Visual regression run at 1440x900 DPR 1, and remaining diff explained region by region.
