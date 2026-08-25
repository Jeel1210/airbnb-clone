# Submission Inventory

Every item below was checked to exist on disk on 2026-08-23. Nothing is marked PRESENT
without a verified path.

## Application

| Item | Path | Status |
| --- | --- | --- |
| App Router entry | `src/app/page.tsx`, `src/app/layout.tsx` | PRESENT |
| Global styles and design tokens (`@theme`) | `src/app/globals.css` | PRESENT |
| Components (19 `.tsx`) | `src/components/` | PRESENT |
| — layout | `layout/PageContainer.tsx`, `layout/SiteHeader.tsx`, `layout/SubNav.tsx` | PRESENT |
| — listing | `listing/ListingPage.tsx`, `HeroGallery.tsx`, `PropertyHeader.tsx`, `ReservationCard.tsx` | PRESENT |
| — listing sections (7) | `listing/sections/` — Overview, Reviews, MeetYourHost, WhereYoullBe, ThingsToKnow, MoreStaysNearby, primitives | PRESENT |
| — overlays | `photo-tour/PhotoTour.tsx`, `lightbox/Lightbox.tsx` | PRESENT |
| — shared UI primitives | `ui/Dialog.tsx`, `ui/IconButton.tsx`, `ui/icons.tsx` | PRESENT |
| Data fixtures | `src/data/listing.ts`, `src/data/photos.ts` | PRESENT |
| Photographic assets (43 files, 11 MB) | `public/images/` | PRESENT |
| Package manifest and scripts | `package.json` | PRESENT |
| Next.js config | `next.config.ts` | PRESENT |
| TypeScript config | `tsconfig.json` | PRESENT |
| ESLint config | `eslint.config.mjs` | PRESENT |

## AI Workflow

| Item | Path | Status |
| --- | --- | --- |
| Sub-agents (5) | `.claude/agents/` — reference-analyst, component-builder, pixel-comparator, accessibility-auditor, architecture-reviewer | PRESENT |
| Skills (5) | `.claude/skills/` — reference-analysis, design-tokens, pixel-perfect-ui, visual-regression, component-architecture | PRESENT |
| Prompt log (14 verbatim prompts) | `PROMPT_LOG.md` | PRESENT |
| Development rules | `CLAUDE.md` | PRESENT |
| Next.js agent rules | `AGENTS.md` | PRESENT |

## Reference Analysis

| Item | Path | Status |
| --- | --- | --- |
| Reference notes (40 KB) | `docs/reference-notes.md` | PRESENT |
| Reference measurements and captures (7.3 MB) | `docs/reference/` | PRESENT |
| Reference baseline screenshots (8) | `docs/reference/screenshots/` | PRESENT |
| Photo Tour measurements | `docs/reference/photo-tour-measurements.md` | PRESENT |
| Visual QA capture spec | `tests/visual/capture.spec.ts` | PRESENT |
| Visual QA diff tool | `tests/visual/compare.mjs` | PRESENT |
| Fixed comparison environment (1440×900 DPR 1) | `playwright.config.ts` | PRESENT |
| Interaction + accessibility tests (30) | `tests/interaction/overlays.spec.ts` | PRESENT |

## Architecture

| Item | Path | Status |
| --- | --- | --- |
| Production diagram — PNG (4560×3800, 1.4 MB) | `docs/architecture/production-architecture.png` | PRESENT |
| Production diagram — PDF (vector, 276 KB) | `docs/architecture/production-architecture.pdf` | PRESENT |
| Production diagram — SVG source | `docs/architecture/production-architecture.svg` | PRESENT |
| Take-home diagram — PNG (552 KB) | `docs/architecture/takehome-architecture.png` | PRESENT |
| Take-home diagram — PDF (vector, 108 KB) | `docs/architecture/takehome-architecture.pdf` | PRESENT |
| Take-home diagram — SVG source | `docs/architecture/takehome-architecture.svg` | PRESENT |
| Architecture decisions (17 sections, 44 KB) | `docs/architecture/architecture-decisions.md` | PRESENT |
| Production architecture index | `docs/production-architecture.md` | PRESENT |
| **Actual** take-home app architecture | `docs/application-architecture.md` | PRESENT |
| Diagram generation kit | `scratchpad/diagram/` | PRESENT |

## Documentation

| Item | Path | Status |
| --- | --- | --- |
| README | `README.md` | PRESENT |
| Evaluator checklist | `docs/submission/evaluator-checklist.md` | PRESENT |
| Submission inventory (this file) | `docs/submission/submission-inventory.md` | PRESENT |
| Design system (32 KB) | `docs/design-system.md` | PRESENT |
| Design tokens (24 KB) | `docs/design-tokens.json` | PRESENT |
| Assignment requirements extraction | `docs/assignment/requirements.md` | PRESENT |
| Assignment PDF (source of truth) | `docs/assignment/` | PRESENT |

## Deliberately absent

These are **not** missing items — they were never in scope.

| Item | Why absent |
| --- | --- |
| Backend, database, auth, payments, booking flow | Assignment lists a backend as optional; `CLAUDE.md` rule 6 forbids adding them |
| State-management library | Not needed — component-local state only; dependencies are `next`, `react`, `react-dom` |
| Mobile / responsive layouts | Assignment is desktop-only |
| Live deployment URL | Assignment does not require a deployed instance; the build is Vercel-ready and verified |
| Public GitHub remote | Explicitly prohibited by the assignment |
