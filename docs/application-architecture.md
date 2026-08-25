# Application Architecture — Take-Home App (A)

**Scope:** this document describes the application that is actually built and submitted.
The hypothetical production system is a **separate, unimplemented** deliverable —
see [`production-architecture.md`](./production-architecture.md).

Nothing described in that document exists in this codebase.

---

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`) |
| Runtime data | Typed local fixtures in `src/data/` |
| Backend | **None** — optional per the assignment, deliberately not built |
| Visual QA | Playwright + pixelmatch (`tests/visual/`) |
| Deployment target | Vercel |

## Scope

Desktop only (1440 x 900 reference viewport). Three views:

1. **Listing Page** — the full property page.
2. **Photo Tour** — full-screen gallery, opened from "Show all photos".
3. **Lightbox** — single-photo viewer with prev/next arrows and ArrowLeft/ArrowRight keys.

Mobile is explicitly out of scope per the assignment.

---

## Directory layout

```
src/
  app/
    layout.tsx          root layout, fonts, <html>/<body>
    page.tsx            the single route — renders <ListingPage />
    globals.css         Tailwind v4 @theme tokens + the few global rules
  components/
    layout/             SiteHeader · SubNav · PageContainer
    listing/            ListingPage · PropertyHeader · HeroGallery · ReservationCard
      sections/         Overview · Reviews · WhereYoullBe · MeetYourHost ·
                        ThingsToKnow · MoreStaysNearby · primitives
    photo-tour/         PhotoTour
    lightbox/           Lightbox
    ui/                 Dialog · IconButton · icons
  data/
    listing.ts          listing copy, host, reviews, amenities, nav tabs
    photos.ts           the authoritative 43-photo ordering and its derivations
public/images/          43 local .jpeg files
tests/
  visual/               capture at 1440x900 DPR 1 + pixelmatch diff
  interaction/          Playwright specs for the two overlays
docs/                   measurements, design system, architecture deliverables
```

One route, one page component, three view-level surfaces. There is no `src/lib`, no
`src/hooks`, no `src/types` — the shared types live beside the data they describe, and there
was never a second consumer to justify extracting them.

## Component boundaries

Four groups, drawn by what a component *owns* rather than by where it appears:

- **`layout/`** — chrome that is not specific to the listing: the site header, the sticky
  sub-navigation, and the measured content column (`PageContainer`).
- **`listing/`** — the page itself. `ListingPage` composes; `sections/*` each own one
  measured band of the page and nothing outside it. `sections/primitives.tsx` holds the
  three shapes those sections share — `SectionDivider`, `OutlineButton` and the
  `SECTION_HEADING` style — so each measured value is defined once.
- **`photo-tour/` and `lightbox/`** — the two overlays. Each is a view, not a widget: it owns
  its own layout, its own controls and its own keyboard semantics.
- **`ui/`** — the genuinely shared primitives: `Dialog`, `IconButton`, `icons`. A component
  is only promoted here once a second surface actually needs it. `IconButton` is the single
  implementation of the measured 40×40 circular control used by four different surfaces.

The rule that kept this from sprawling: a component exists because a measurement in
`docs/reference-notes.md` belongs to it. No speculative abstraction layers.

## State ownership

All state is local React state. There is no store, no context, no reducer and no state
management library, because the entire application has **two** pieces of state:

```ts
const [photoTourOpen, setPhotoTourOpen] = useState(false);
const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
```

Both live in `ListingPage`, the nearest common parent of every entry point — the hero tiles
and "Show all photos" on the page, and every tile inside the Photo Tour overlay itself.

Two decisions are load-bearing:

- **The flags are independent, not a single "which overlay" enum.** Closing the Lightbox must
  reveal the Photo Tour still open beneath it (VERIFIED §9.5), so opening a photo does not
  clear the tour's flag. A hero tile opens the Lightbox with the tour closed, and closing it
  returns straight to the page.
- **The Lightbox tracks an index, not a `Photo`.** Prev/next walk the authoritative 1…43
  ordering, so the index *is* the state and the photo is looked up from it. That is also why
  the counter can print the index directly.

Everything else that could have been state is not: the reservation card's fields, the
"Show more" expansions and the Save toggle are each local to the component that renders them.

## Data model

Two typed fixture modules, compiled into the bundle. No fetching, no database, no API.

`src/data/photos.ts` is the single authoritative photo source:

| Export | Purpose |
| --- | --- |
| `PHOTO_CATEGORIES` | The 9 category names, in Photo Tour order |
| `Photo` | `{ index, category, file, width, height }` — index is 1-based |
| `PHOTOS` | All 43, in the authoritative order |
| `PHOTO_COUNT` | `PHOTOS.length` — never a literal `43` in a component |
| `photoAt(index)` · `photoSrc(photo)` | Lookup and URL construction |
| `HERO_ORDER` · `HERO_PHOTOS` | The five hero tiles, by index |
| `PHOTOS_BY_CATEGORY` · `photoTourRows()` | The Photo Tour's grouped 1-up/2-up row layout |

Everything the three views know about photographs is derived from `PHOTOS`, so the ordering
is stated once and the hero gallery, the tour and the viewer cannot disagree.

`src/data/listing.ts` holds the page copy as named constants — `LISTING`, `HOST`,
`HIGHLIGHTS`, `DESCRIPTION`, `AMENITIES`, `STAY`, `RATING_BREAKDOWN`, `REVIEWS`,
`THINGS_TO_KNOW`, `NEARBY_STAYS`, `SUBNAV_TABS` and so on. Content is transcribed from the
reference; no component contains hard-coded copy.

## Overlay / dialog strategy

One primitive — `ui/Dialog` — owns everything both overlays share, because the Photo Tour
(z-120) and the Lightbox (z-140) proved to be the same object with different contents:
`role="dialog"`, `aria-modal`, an opaque-white full-viewport surface, a 0.25s opacity
cross-fade, and a closed state that stays **mounted** at `opacity: 0; visibility: hidden`
(VERIFIED §8, §9.1).

The non-obvious part is that both can be open at once — the Lightbox opens *on top of* the
tour. Two mechanisms handle that:

- **A module-level dialog stack.** Each open Dialog pushes its id and handles keys only while
  it is topmost, so one Escape closes exactly one level: Lightbox → Photo Tour → listing page
  (VERIFIED §9.5). A plain per-Dialog listener would close both at once.
- **A reference-counted scroll lock**, for the same reason: the inner overlay closing must not
  release a lock the outer one still holds. The lock also compensates for the removed
  scrollbar width so the page behind does not shift during the fade.

Focus trap, focus restore and Escape live in `Dialog`; view-specific keys stay in the view
(`ArrowLeft`/`ArrowRight` are the Lightbox's, delivered through the stack-gated `onKeyDown`).

Two **deliberate divergences** from the reference, recorded in `docs/design-system.md` §17:
focus is trapped and restored here, and background scroll is genuinely locked. The reference
does neither — it leaves `activeElement` on `<body>` and its `<html>` remains the real
scroller. Both are accessibility defects, and the assignment asks for a working clone, not a
bug-for-bug one.

## Rendering strategy

Server components by default; `'use client'` is pushed to the smallest subtree that actually
needs an event handler or state. Seven of the nineteen component modules are client components:
`ListingPage`, `SubNav`, `HeroGallery`, `PropertyHeader`, `PhotoTour`, `Lightbox`, `Dialog`.
Everything else — every content section, `PageContainer`, `SiteHeader`, `IconButton`, the icon
set — renders on the server.

`ListingPage` is a client component because it owns the two overlay flags. That is the one
place where the boundary is drawn higher than ideal; the alternative (a context provider plus
client leaves at both entry points) would add indirection to save very little client JS on a
page that is dominated by photographs, not script.

Images go through `next/image` with explicit intrinsic dimensions from `photos.ts`, so there
is no layout shift, and with its default lazy loading — no tile carries `priority`.
Styling is Tailwind v4 `@theme` tokens in `globals.css` plus inline styles for values that are
literal measurements — a measured `padding: "32px 0 18px"` reads more honestly as the number
that was measured than as an approximated utility class.

## Accessibility approach

Verified by the eleven specs in the `Accessibility` block of
`tests/interaction/overlays.spec.ts`, not asserted:

- **Semantics** — `role="dialog"` + `aria-modal="true"` + a distinct `aria-label` per overlay
  ("Photo tour", "Photo viewer"); one `<h1>`; `<main>` and `<section>` landmarks; real
  `<button>` elements for every control.
- **Keyboard** — every control reachable by Tab; Tab and Shift+Tab cycle *inside* the topmost
  overlay; Escape unwinds one level per press; ArrowLeft/ArrowRight step the Lightbox and
  clamp at both ends without wrapping; arrow keys are inert once the overlays are closed.
- **Focus** — moved into the overlay on open, restored to the control that opened it on close
  (including tour tile → Lightbox → back to that tile).
- **Closed overlays are inert** — `visibility: hidden` removes them from both the tab order
  and the accessibility tree, tested explicitly.
- **Images** — every one is either described or explicitly decorative beside its own label;
  the Lightbox announces "N of 43" through an `aria-live="polite"` region as the index changes.
- **Focus ring** — the measured ring paints on every listing tab stop.
- **No leaks** — a spec asserts no listener remains after both overlays close, and another
  asserts no console error across the whole flow.

## Deliberate non-goals

No authentication, no payments, no booking flow, no search backend, no database, no API routes,
no state management library, no microservices. None of these are required by the assignment, and
adding them would make the submission worse, not better.
