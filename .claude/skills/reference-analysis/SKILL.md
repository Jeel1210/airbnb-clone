---
name: reference-analysis
description: How to reverse-engineer the reference site into written specifications — the fixed measurement environment, the measurement scripts, what to record per view, and the plagiarism boundary that separates observing a rendered page from copying its code. Use before or while inspecting https://airbnb-clone-umber-two.vercel.app.
---

# Reference Analysis

Turn the **rendered output** of the reference into documentation precise enough that someone can
rebuild the UI without ever seeing the reference.

Reference: `https://airbnb-clone-umber-two.vercel.app`

## The boundary

| Allowed | Not allowed |
| --- | --- |
| Screenshots of rendered views/states | Reading or transcribing JS/CSS bundles or source maps |
| `getBoundingClientRect()` measurements | Copying DOM structure, class names, component names |
| `getComputedStyle()` values | Reproducing their implementation or file layout |
| Interaction and keyboard behaviour | Downloading their source files |
| Asset URLs, dimensions, counts, captions | Lift-and-shift of markup or styles |

The test: *would this survive if the reference were only ever a video recording?* Measurements,
screenshots and behaviour notes survive. Their code does not.

## Fixed environment

Viewport **1440 x 900**, **DPR 1**, light appearance. Record it alongside every measurement —
a number without its environment is not reusable.

## Procedure

1. Open the reference in a **new** tab; get fresh tab ids from `tabs_context_mcp`.
2. Set the viewport, then screenshot the view before touching anything.
3. Measure, one region at a time, with a script of this shape:

```js
const el = document.querySelector(SELECTOR);
const r  = el.getBoundingClientRect();
const s  = getComputedStyle(el);
JSON.stringify({
  box: { x: r.x, y: r.y, w: r.width, h: r.height },
  type: { fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight,
          lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, color: s.color },
  box2: { padding: s.padding, margin: s.margin, gap: s.gap, borderRadius: s.borderRadius,
          border: s.border, boxShadow: s.boxShadow },
  motion: { transition: s.transition, transform: s.transform },
}, null, 2);
```

The selector is a *handle for reading values*. Do not record it as design output.

4. Exercise interactions and record what changes: what opens, what receives focus, what animates
   (property, duration, easing), what closes it, and the exact rendered text of labels/counters.
5. Collect assets: full URL, natural dimensions, order, caption/room grouping.

## Recording

- `docs/reference-notes.md` — per view: layout structure, measurements, behaviour, open questions.
- `docs/design-system.md` — recurring values promoted to token candidates.
- `docs/reference/screenshots/<view>-<state>.png` — captures, named by view and state.

Mark anything you could not measure as `UNMEASURED`. An honest gap is useful; a guessed number
is a defect that propagates into every component built on it.
