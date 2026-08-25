---
name: visual-regression
description: The screenshot comparison workflow — fixed 1440x900 DPR 1 capture environment, the Playwright + pixelmatch harness, how to stabilise captures, thresholds, and how to read a diff into a ranked fix list. Use to verify visual fidelity after any UI change.
---

# Visual Regression

## Fixed comparison environment — never vary it

| Setting | Value |
| --- | --- |
| Viewport | **1440 x 900** |
| `deviceScaleFactor` | **1** |
| Colour scheme | light |
| Animations | disabled during capture |
| Scroll position | identical on both sides |
| Browser | Chromium (Playwright) |

A diff taken under different settings is noise, not a signal. Recapture rather than interpret it.

## Layout

```
docs/reference/screenshots/   baseline captures of the reference (source of truth)
tests/visual/                 Playwright specs + compare script
tests/visual/output/          local captures, diff images, reports (git-ignored)
```

## Harness

Playwright captures the local build; `pixelmatch` (with `pngjs`) diffs it against the baseline
and writes a diff PNG plus a mismatch ratio.

```js
// tests/visual/compare.mjs — shape of the comparison
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const a = PNG.sync.read(fs.readFileSync(baselinePath));
const b = PNG.sync.read(fs.readFileSync(localPath));
if (a.width !== b.width || a.height !== b.height) {
  throw new Error('Dimension mismatch — capture environment differs; fix that first.');
}
const diff = new PNG({ width: a.width, height: a.height });
const mismatched = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
const ratio = mismatched / (a.width * a.height);
```

Dimension mismatch is always an environment bug — resolve it before looking at pixels.

## Stabilising captures

Disable animations and caret blink, wait for fonts (`document.fonts.ready`) and for images
(`img.complete`), and capture overlays only after their transition has settled. An unstable
capture produces a different diff each run and wastes the whole loop.

## Thresholds

- pixelmatch `threshold: 0.1` per pixel.
- Region-level mismatch **< 0.1%** — pass (antialiasing).
- **0.1%–1%** — investigate; usually typography or a 1–2px offset.
- **> 1%** — real structural or layout defect.

Image-heavy regions dominate the pixel count; always diff regions, not just the full page, or a
single misplaced button hides inside a rounding error.

## Reading a diff

Rank by cause, not by pixel count: structure -> layout -> typography -> colour/surface ->
antialiasing noise. For each finding record the expected value from `docs/`, the observed value,
and the delta. Fix the highest-ranked cause first and recapture — one structural fix usually
clears several downstream diffs at once.
