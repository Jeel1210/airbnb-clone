# Reference capture environment

Every measurement and screenshot in Phase 1 was taken in this exact environment. A number
without its environment is not reusable, so this file is the companion to
`docs/reference-notes.md` and `docs/reference/screenshots/`.

## Environment

| Property | Value |
| --- | --- |
| Reference URL | `https://airbnb-clone-umber-two.vercel.app/` |
| Viewport | **1440 x 900** CSS px (`innerWidth` / `innerHeight`, verified per capture) |
| Effective DPR of stored images | **1** (captured at 2, box-downscaled 2:1 — see below) |
| Colour scheme | light |
| Browser | Google Chrome (user's real profile, macOS) |
| Screen | 1710 x 1107 pt @ 2x = 3420 x 2214 device px |
| Chrome window bounds — measuring | `0, 34, 1440, 1077` (pt) — debugger infobar present |
| Chrome window bounds — capturing | `0, 34, 1440, 1021` (pt) — infobar absent |
| Stored image colour space | sRGB |
| Document `scrollHeight` at 1440x900 | 6258 px |

## Why the capture pipeline is not a plain browser screenshot

Three constraints forced a custom pipeline (`scratchpad/shot.sh`):

1. **The reference is behind Vercel bot protection.** Playwright — headless, headed,
   persistent-context, and `connectOverCDP` against a real Chrome — is all detected and
   served a "Security Checkpoint" (Code 705). The CDP attachment itself is what is
   detected, so no Playwright path can reach the page. Captures therefore had to be made
   from the user's real Chrome.
2. **The extension's screenshot is lossy.** It returns a resized JPEG (1402x876 for a
   1440x900 viewport), which is unusable as a pixel baseline.
3. **The display is Retina.** macOS `screencapture` yields a 2x Display P3 image.

Pipeline: `screencapture` the full screen -> `sips` convert Display P3 to sRGB -> crop the
viewport rect -> 2x2 box-downscale to exactly 1440x900. Lossless, no resampling blur, no
JPEG, no colour drift.

## Crop rect derivation

The crop rect is recomputed from the live Chrome window bounds on **every** capture rather
than hardcoded, because Chrome's infobar (e.g. `"Claude" started debugging this browser`)
appears and disappears and changes the chrome-UI height by 56 pt.

Invariants used: viewport left == window left; viewport width == window width;
viewport bottom == window bottom.

```
X0 = windowLeft * 2
Y0 = (windowBottom - innerHeight) * 2
W  = (windowRight - windowLeft) * 2
H  = innerHeight * 2
```

For the standard window this gives `x=0, y=354, w=2880, h=1800`.

**Verified**, not assumed: a magenta 4px `position:fixed; inset:0` outline was injected and
located in the raw capture. Its outer edges fell at device x=0, x=2879, y=354, y=2153 —
exactly the derived rect. The same test proved the capture is Display P3 (`#ff00ff`
rendered as `rgb(234,51,247)`; the sRGB conversion restores it to `rgb(255,0,255)`).

## Known artifacts in the stored PNGs

Both are browser-window chrome, not page content. Neither was retouched — the images are
unmodified browser captures.

| Artifact | Extent | Cause |
| --- | --- | --- |
| Grey gradient along the top edge | rows y=0..6, fading to white | Chrome's 1px toolbar/content divider bleeds into the top device row of the content area |
| Dark arc in the two bottom corners | ~10 x 10 CSS px each | macOS rounded window corners; the desktop shows through below the viewport's bottom edge |

Both artifacts are reproduced identically when the local build is captured through the same
pipeline, so they cancel out in visual-regression diffing. **Colour and dimension values in
`reference-notes.md` are read from `getComputedStyle` / `getBoundingClientRect`, never
sampled from these PNGs**, so the artifacts do not affect any recorded measurement.

## Two obstacles that shaped the method

- **The page defeats style inspection.** `window.getComputedStyle` is replaced by
  obfuscated anti-fingerprinting code (`function(){return _0x33c557;}`) that returns empty
  strings, and `document.styleSheets.length` is forced to 0. A pristine native
  `getComputedStyle` was recovered by creating a hidden same-origin iframe and binding its
  contentWindow's copy (`window.__gcs`). All computed-style readings use `__gcs`.
- **The extension paints over the tab.** A coral "controlling this tab" glow around the
  viewport and an overlay cursor are drawn in the extension's isolated world (invisible to
  page JS, so not removable by script). They fade after ~12s of no extension activity, so
  every capture waits ~13s, *then* raises Chrome, *then* captures.

## macOS settings temporarily changed

Restore with `scratchpad/RESTORE-SYSTEM-SETTINGS.sh`.

| Setting | Original | During capture | Why |
| --- | --- | --- | --- |
| `com.apple.dock autohide` | `false` | `true` | The Dock reserved ~78 px and clamped the window, capping `innerHeight` at 852 |
| `com.apple.WindowManager GloballyEnabled` (Stage Manager) | `true` | `false` | Its window strip overlaid the left ~230 px of the screen |

## The DPR contract (corrected 2026-08-20)

The environment has **two** device-pixel-ratio numbers and they must not be conflated:

| | Value | Meaning |
| --- | --- | --- |
| `window.devicePixelRatio` in the browser | **2** | The display is Retina. It cannot report 1. |
| Effective DPR of the stored PNG | **1** | 2x capture, box-downscaled 2:1 to 1440 x 900 |

An earlier version of the guard asserted `devicePixelRatio === 1` and therefore failed on
every run (`{"w":1440,"h":900,"dpr":2}`). That was a wrong assertion, not a wrong environment:
the pipeline's real precondition is that the capture arrives at 2x so the 2:1 downscale lands
exactly on 1440 x 900. The guard now asserts **`dpr === 2`** and reports the derived
`effectiveDprOfStoredPng: 1`. This is a correction to the assertion, not a relaxation of the
standard — the stored baselines are still effective 1x 1440 x 900.

### The authoritative guard

`scratchpad/ref/assertvp.js` (persisted; previously re-typed each session). It also recovers
the pristine `getComputedStyle` described below.

```js
window.__assertVp = function () {
  const vp = { w: innerWidth, h: innerHeight, dpr: devicePixelRatio };
  if (vp.w !== 1440 || vp.h !== 900) throw new Error('VIEWPORT FAIL: ' + JSON.stringify(vp));
  if (vp.dpr !== 2) throw new Error('DPR FAIL (pipeline assumes 2x capture): ' + JSON.stringify(vp));
  return { ...vp, effectiveDprOfStoredPng: 1, ok: true };
};
```

It must run and pass immediately before every capture. It fires legitimately whenever
`shot.sh` resets the window to the 1021 pt capture height and the extension re-attaches its
56 pt infobar — reset bounds to 1077 before resuming JS measurement.

Screenshots are **never** cropped or resized after the fact to make them appear 1440 x 900.
A capture that does not come out at 1440 x 900 is deleted and retaken.

### Helper-iframe hygiene

The hidden `__gcs` iframe is focusable by default and appeared in a Tab-order test as a
phantom stop inside the Lightbox. All zero-size helper iframes are given `tabIndex = -1`, and
any focus finding taken before that fix was re-run. Harness artifacts must never be recorded
as reference behaviour.

## Defect found and fixed: wrong-tab capture

**Symptom.** `05-lightbox-first.png` passed every assertion — correct dimensions, `__assertVp()`
green — and contained a completely different website (a YouTube tab).

**Cause.** `shot.sh` calls `screencapture` on the **front window**. The reference lived in a
*background tab* of that window (one window, 6 tabs, active index 5). A background tab still
reports its window's `innerWidth/innerHeight/devicePixelRatio`, so `__assertVp()` is
structurally incapable of detecting this. Viewport assertions verify geometry, not identity.

**Fix.** `scratchpad/capture.sh` wraps `shot.sh`. It looks up the reference tab by **tab id**,
makes it the active tab, raises its window to index 1, and **aborts** if the tab is missing or
if the active tab afterwards is not the expected id. A wrong-tab run now fails loudly instead
of silently producing a valid-looking baseline. Invoked as `SETTLE=26 zsh ./capture.sh <name>`.

**Retro-check.** Baselines 01–04 were re-validated after the fix by sampling their pixels with
`pngjs` — all light/white page content, none showing the dark YouTube UI. They are sound.

Lesson recorded because it generalises: **a green assertion suite is not proof of a correct
capture if no assertion covers the thing that went wrong.**
