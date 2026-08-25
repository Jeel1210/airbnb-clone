# Airbnb Clone — Playpower Labs Take-Home

Pixel-perfect, **desktop-only** recreation of an Airbnb listing page and two overlay views,
built against the reference at https://airbnb-clone-umber-two.vercel.app.

> Not to be pushed to a public GitHub repository (assignment constraint).

## Views

| View | Description | Status |
| --- | --- | --- |
| Listing Page | Full property page | Complete (Phase 3) |
| Photo Tour | Full-screen gallery, opened from "Show all photos" | Complete (Phase 4) |
| Lightbox | Single-photo viewer, prev/next arrows + ←/→ keys | Complete (Phase 4) |

## Stack

Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS v4 · Playwright + pixelmatch.
No backend — listing data lives as typed local fixtures, which the assignment permits.

## Getting started

```bash
npm install
npm run dev            # http://localhost:3000
```

## Checks

```bash
npm run typecheck        # tsc --noEmit
npm run lint             # eslint
npm run build            # production build
npm run test:interaction # 30 Playwright interaction + accessibility tests
npm run visual           # capture at 1440x900 DPR1, then diff against baselines
```

Visual regression needs browsers once: `npx playwright install chromium`.

## Project structure

```
src/
  app/          layout, page, globals.css (Tailwind v4 @theme design tokens)
  components/
    layout/     PageContainer, SiteHeader, SubNav
    listing/    ListingPage, HeroGallery, PropertyHeader, ReservationCard
      sections/ Overview, Reviews, MeetYourHost, WhereYoullBe,
                ThingsToKnow, MoreStaysNearby, primitives
    photo-tour/ PhotoTour       overlay 1
    lightbox/   Lightbox        overlay 2
    ui/         Dialog, IconButton, icons
  data/         listing.ts, photos.ts  (43 photos, 9 categories)
public/images/  the 43 photographs
docs/           requirements, measurements, design system, architecture, submission
tests/
  visual/       capture at 1440x900 DPR1 + pixelmatch diff vs docs/reference/screenshots
  interaction/  30 Playwright interaction + accessibility tests
```

`Dialog` is the single primitive owning focus trap, focus restoration, Escape, and scroll
lock; both overlays use it. Dependencies are exactly `next`, `react`, `react-dom` — no state
library, no backend, no UI kit.

## Documentation

| File | Contents |
| --- | --- |
| `docs/assignment/requirements.md` | Requirements extracted from the assignment PDF |
| `docs/reference-notes.md` | Measured reference behaviour and dimensions |
| `docs/design-system.md` · `docs/design-tokens.json` | Design tokens and their provenance |
| `docs/application-architecture.md` | Architecture of **this** app |
| `docs/production-architecture.md` | Hypothetical production marketplace — index for the deliverable below. **Not implemented here** |
| `docs/architecture/production-architecture.pdf` · `.png` | **The production architecture diagram.** PDF is vector — readable at any zoom |
| `docs/architecture/architecture-decisions.md` | The production architecture narrative and per-tier scaling strategy |
| `docs/architecture/takehome-architecture.pdf` · `.png` | The **actual** take-home architecture, drawn separately so the two are never confused |
| `docs/submission/evaluator-checklist.md` | Every assignment requirement, its repository evidence, and its status |
| `docs/submission/submission-inventory.md` | Every deliverable, verified PRESENT on disk |
| `PROMPT_LOG.md` | Verbatim prompts used to build the project |
| `CLAUDE.md` | Development rules |
| `.claude/agents/` · `.claude/skills/` | Sub-agent and skill configurations |

## AI workflow

Five sub-agents (`reference-analyst`, `component-builder`, `pixel-comparator`,
`accessibility-auditor`, `architecture-reviewer`) and five skills (`reference-analysis`,
`design-tokens`, `pixel-perfect-ui`, `visual-regression`, `component-architecture`).
The reference is reverse-engineered from **observable output only** — screenshots, computed
styles, measurements, and behaviour. No source code is copied from it.

## Actual vs hypothetical architecture

Two different things ship in this repository and must not be conflated:

- **What is actually built** — a Next.js frontend with local fixture data and no backend.
  Described in `docs/application-architecture.md` and drawn in
  `docs/architecture/takehome-architecture.pdf` (green "ACTUAL — this is what runs" stamp).
- **A hypothetical production marketplace** — a *design deliverable only*, required by the
  assignment to show per-tier scaling. Drawn in
  `docs/architecture/production-architecture.pdf` (red "HYPOTHETICAL" banner), with the
  narrative in `docs/architecture/architecture-decisions.md`.

Nothing from the production diagram — no database, cache, search cluster, queue, or CDN —
is implemented here.

## Visual QA

`npm run visual` captures seven views at a fixed 1440×900 / DPR 1 / light / animations-off
environment, then diffs them against the reference captures in `docs/reference/screenshots/`
with pixelmatch. A diff taken under any other setup is not comparable.

| View | Mismatch |
| --- | --- |
| `01-listing-top` | 2.36% |
| `02-listing-middle` | 3.30% |
| `03-listing-lower` | 3.58% |
| `04-photo-tour` | 1.31% |
| `05-lightbox-first` | 0.58% |
| `06-lightbox-middle` | 0.30% |
| `07-lightbox-last` | 0.31% |

The comparator's gate is deliberately strict (`< 0.1%` to pass), so the text-heavy listing
views report FAIL. That threshold has not been loosened to produce a green report — the
cause is understood and documented below.

## Known limitations

- **Typography cannot match exactly.** The reference uses *Airbnb Cereal VF*, a proprietary
  font that cannot be redistributed. This project substitutes *Manrope* (SIL OFL 1.1), whose
  advance width differs by −0.94% over the measured sample. 79–99% of differing pixels in
  every failing view sit on glyph edges. Cumulative line-height drift also makes clamped
  review text truncate one character differently. `docs/design-system.md` §3.3–3.4 records
  the decision and warns against chasing these to zero by nudging spacing tokens.
- **Photo re-encoding noise.** Remaining non-text diff is JPEG/WebP codec difference in
  photographic regions.
- **Some lower-page internals are unverified.** `docs/reference-notes.md` marks the host-card
  internals (avatar size, stat rows, buttons) and a few other below-the-fold section
  internals as `NEEDS_VERIFICATION`; they fall outside the seven captured comparison windows.
- **Desktop only.** No responsive or mobile layouts — the assignment scopes to desktop.
- **Not deployed.** The production build is verified Vercel-ready (both routes prerender as
  static, no runtime environment variables), but no live instance was published.
