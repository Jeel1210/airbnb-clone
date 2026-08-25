# Assignment Requirement Matrix

Every meaningful requirement from `docs/assignment/requirements.md`, the repository evidence
that satisfies it, and its status. Verified on 2026-08-23 against the working tree.

**Status legend** — `MET` (evidence verified), `MET (documented deviation)` (satisfied with a
recorded, explained limitation), `N/A` (not required by the assignment).

## Required views

| Requirement | Evidence | Status |
| --- | --- | --- |
| Listing Page | `src/components/listing/ListingPage.tsx` + 7 sections in `src/components/listing/sections/`; renders `h1`, header, hero gallery, sub-nav, reservation card, 8 `h2` sections | MET |
| Photo Tour | `src/components/photo-tour/PhotoTour.tsx`; opens from "Show all photos"; 43 photo buttons, 9-category rail, scrolls | MET |
| Lightbox | `src/components/lightbox/Lightbox.tsx`; single-photo viewer with prev/next controls and a "N of 43" counter | MET |
| Lightbox prev/next controls | Verified in browser: photo 5 → 6 → 7 → 6; `tests/interaction/overlays.spec.ts` "Lightbox navigation" | MET |
| Lightbox ←/→ keyboard | `ArrowLeft` / `ArrowRight` advance the photo; verified in browser and by interaction test | MET |
| Lightbox first/last clamping | Verified: 8×`ArrowLeft` clamps at "photo 1 of 43"; 50×`ArrowRight` clamps at "photo 43 of 43", no wrap | MET |
| Escape hierarchy | Escape closes Lightbox → Photo Tour still open → Escape closes Photo Tour → scroll lock released. Verified in browser | MET |

## Fidelity and assets

| Requirement | Evidence | Status |
| --- | --- | --- |
| Pixel fidelity to the reference | `tests/visual/compare.mjs` vs `docs/reference/screenshots/` at 1440×900 DPR 1. Listing 2.36% / 3.30% / 3.58%, Photo Tour 1.31%, Lightbox 0.58% / 0.30% / 0.31% | MET (documented deviation) |
| — cause of residual diff | Reference uses proprietary *Airbnb Cereal VF*, which cannot be redistributed. Substituted *Manrope* (SIL OFL 1.1), −0.94% advance width. Rationale in `docs/design-system.md` §3.3–3.4 | Documented |
| Design tokens measured, not guessed | `docs/design-tokens.json`, `docs/design-system.md`; tokens are `@theme` entries in `src/app/globals.css` | MET |
| Real photographic assets | `public/images/` — 43 real photos, 11 MB; catalogued in `src/data/photos.ts` with per-photo intrinsic dimensions | MET |
| Reference measurements recorded | `docs/reference-notes.md` (40 KB), `docs/reference/` (7.3 MB of screenshots + measurement files) | MET |
| Desktop-only scope | Fixed 1440×900 comparison environment in `playwright.config.ts`; stated in `README.md` and `CLAUDE.md` | MET |

## Interaction and accessibility

| Requirement | Evidence | Status |
| --- | --- | --- |
| Interactions / behavioural parity | 30 Playwright tests in `tests/interaction/overlays.spec.ts`, all passing | MET |
| Keyboard navigation | Tab and Shift+Tab trap inside each overlay; arrow keys drive the Lightbox and do nothing once overlays close (interaction tests 21–23) | MET |
| Dialog semantics | Both overlays carry `role="dialog"` + `aria-modal="true"` + `aria-label` ("Photo tour", "Photo viewer"); shared primitive `src/components/ui/Dialog.tsx` | MET |
| Focus restoration | Closing the Photo Tour returns focus to the "Show all photos" trigger — verified in browser (`restoredToTrigger: true`) | MET |
| Scroll lock | `body` `overflow: hidden` while an overlay is open, `visible` after close — verified in browser | MET |
| Alt text | Lightbox images carry descriptive alt (`"Living room 2 — photo 5 of 43"`); decorative gallery tiles use `alt=""` with the accessible name on the wrapping button | MET |
| Semantic controls | All interactive elements are real `<button>` / `<a>`; no click-handler `div`s | MET |
| No broken images | 0 images with `naturalWidth === 0` on the listing page or in the Photo Tour; interaction test sweeps all 43 | MET |
| No application console errors | Only a Chrome-extension message (Apollo DevTools) observed; interaction test 30 asserts a clean console across the overlay flow | MET |

## AI-native workflow

| Requirement | Evidence | Status |
| --- | --- | --- |
| Sub-agents, config shipped | `.claude/agents/` — `reference-analyst`, `component-builder`, `pixel-comparator`, `accessibility-auditor`, `architecture-reviewer` (5 files) | MET |
| Skills, config shipped | `.claude/skills/` — `reference-analysis`, `design-tokens`, `pixel-perfect-ui`, `visual-regression`, `component-architecture` (5 directories) | MET |
| Prompt file | `PROMPT_LOG.md` — 14 verbatim phase prompts (1–11, 11a, 12, 13) with Phase / Date / Agents / Purpose / Outcome metadata, plus an append template. Audited in Phase 7 against all session transcripts: complete, chronological, nothing reconstructed | MET |
| Reference-analysis workflow | `.claude/skills/reference-analysis/` → `docs/reference-notes.md`, `docs/reference/` | MET |
| Design-token workflow | `.claude/skills/design-tokens/` → `docs/design-tokens.json` → `@theme` in `globals.css` | MET |
| Visual QA workflow | `.claude/skills/visual-regression/` → `tests/visual/capture.spec.ts` + `compare.mjs` | MET |
| Accessibility workflow | `.claude/agents/accessibility-auditor.md` → `tests/interaction/overlays.spec.ts` | MET |
| Architecture workflow | `.claude/agents/architecture-reviewer.md` → `docs/architecture/` | MET |
| Development rules | `CLAUDE.md` — sources of truth, twelve rules, agent/skill index | MET |

## Architecture deliverable

| Requirement | Evidence | Status |
| --- | --- | --- |
| Production architecture diagram | `docs/architecture/production-architecture.pdf` (vector, 276 KB) · `.png` (4560×3800, 1.4 MB) · `.svg` (source) | MET |
| Frontend scaling | `architecture-decisions.md` §3.2, §9.1 | MET |
| Backend scaling | §3.3, §9.2 | MET |
| Storage scaling | §3.4, §9.3 (database), §9.5 (cache), §9.6 (media) | MET |
| Search scaling | §5 (search flow), §9.4 | MET |
| Deployment scaling | §14 (deployment strategy), §9.8 (global traffic), §13 (observability) | MET |
| Cache / Redis | §9.5 — cache-aside on Redis | MET |
| Media / CDN | §7 — the 43-photograph problem; §9.6 | MET |
| Async processing / queues | §8 — Kafka event bus and workers | MET |
| Booking consistency | §6 — how double-booking is prevented | MET |
| High availability & failure handling | §10, §11 | MET |
| Security | §12 | MET |
| Tradeoffs and rationale | §15 (technology choices, alternatives considered), §16 (tradeoffs) | MET |
| Actual vs hypothetical distinction | Two separate diagrams: production carries a red "HYPOTHETICAL" banner, take-home a green "ACTUAL — this is what runs" stamp. Narrative in §2 and §17; index in `docs/production-architecture.md`; actual app in `docs/application-architecture.md` | MET |

## Project and code quality

| Requirement | Evidence | Status |
| --- | --- | --- |
| Project structure | 19 components under `src/components/{layout,listing,photo-tour,lightbox,ui}`; data in `src/data/`; docs in `docs/`; tests in `tests/` | MET |
| Centralised photo data | `src/data/photos.ts` — single source for all 43 photos, 9 categories, intrinsic dimensions | MET |
| Shared Dialog primitive | `src/components/ui/Dialog.tsx` owns focus trap, focus restore, Escape, scroll lock for both overlays | MET |
| Shared IconButton | `src/components/ui/IconButton.tsx`, icons in `src/components/ui/icons.tsx` | MET |
| No unnecessary state library | `package.json` dependencies are exactly `next`, `react`, `react-dom` | MET |
| TypeScript quality | `tsc --noEmit` exits 0 under `strict` | MET |
| Lint clean | `eslint` exits 0 | MET |
| Clean scripts | `dev`, `build`, `lint`, `typecheck`, `test:interaction`, `visual:capture`, `visual:compare`, `visual` | MET |
| Useful README | `README.md` — overview, stack, install, run, test, build, structure, AI workflow, architecture docs, visual QA, known limitations | MET |

## Deployment

| Requirement | Evidence | Status |
| --- | --- | --- |
| Vercel-compatible | `npm run build` succeeds; both routes (`/`, `/_not-found`) prerender as static; Next.js 16.3.1 App Router needs no Vercel configuration | MET |
| No runtime environment variables | `grep -rn "process.env" src/` returns nothing | MET |
| Backend | Assignment lists a backend as optional; app is frontend-only with typed local fixtures | N/A (permitted) |
| Actually deployed | Not deployed — the assignment does not require a live URL, and Phase 7 instructions say not to deploy | N/A |

## Submission restrictions

| Requirement | Evidence | Status |
| --- | --- | --- |
| Not pushed to a public GitHub repository | `git remote -v` returns nothing — no remote configured | MET |
| No reference source code copied | Only six hand-authored class names in `src/` (`hv-photo`, `hv-fill`, `hv-fill--from-muted`, `hv-soft`, `no-scrollbar`, one Tailwind utility string); no hashed/atomic reference class names present | MET |
| No reference component architecture copied | Component tree derived from measurements; `reference-analyst` is the only agent permitted to visit the reference, and it captures screenshots, computed styles, and behaviour only (`CLAUDE.md` rule 5) | MET |
| No secrets or API keys committed | Regex sweep for `sk-…`, `AKIA…`, `ghp_…`, `xox…`, PEM private-key headers across the tree: no matches | MET |
| No `.env` secrets | No `.env*` file exists; `.gitignore` covers `.env*` | MET |
| No large temporary files | Largest non-`node_modules` file is the 3.5 MB assignment PDF (a required source). `.next/`, `node_modules/`, `tests/visual/output/`, `test-results/`, `playwright-report/` are gitignored | MET |
| No stray machine artifacts | Two `.DS_Store` files removed; `.serena/` (MCP tool cache, referenced by nothing) added to `.gitignore` | MET |
| Scratchpad reviewed, not blindly deleted | `scratchpad/` is retained: `docs/production-architecture.md` and `docs/reference-notes.md` reference `scratchpad/diagram/` and several measurement scripts as workflow evidence | MET |
| No plagiarised content | Rebuilt from measurements; fonts are SIL OFL 1.1 licensed | MET |
