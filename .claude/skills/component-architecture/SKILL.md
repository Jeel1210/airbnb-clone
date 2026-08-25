---
name: component-architecture
description: How this Next.js App Router project is organised — directory layout, the server/client split, where state lives, dialog/overlay patterns, and the over-engineering red lines for a focused take-home app. Use when adding files, deciding where code belongs, or reviewing structure.
---

# Component Architecture

Clean boundaries at the size the assignment actually requires — three views, no backend.

## Layout

```
src/
  app/
    layout.tsx          root layout, fonts, global styles
    page.tsx            the listing page route
    globals.css         Tailwind v4 import + @theme tokens
  components/
    listing/            listing-page sections (gallery, header, details, ...)
    photo-tour/         the Photo Tour overlay
    lightbox/           the Lightbox overlay
    ui/                 shared primitives (Button, IconButton, Dialog, ...)
  data/                 typed local fixtures (listing content, photos)
  lib/                  small pure helpers
  types/                shared TypeScript types
docs/                   specifications, tokens, architecture
tests/visual/           visual regression harness
```

One component per file, named for what it renders. A folder appears when a feature has more than
one file — not in anticipation.

## Server vs client

Server components by default. Add `'use client'` only where interaction, browser APIs, or state
require it, and push it to the smallest leaf that needs it — the listing page stays a server
component even though the gallery opens a client overlay.

## State

- Local `useState` inside the component that owns the interaction.
- Lift only when two siblings genuinely need the same state — the Photo Tour and Lightbox share
  "which photo is active", so that lives in their common parent.
- **No state management library.** If a context ever appears, it must be justified in
  `docs/application-architecture.md`.

## Data

Listing content and photo metadata are typed fixtures under `src/data/`, imported directly.
Types live in `src/types/`. No fetching layer, no API routes, no database. The assignment makes
the backend optional; browser storage is used only if a feature actually needs to persist.

## Overlays

Photo Tour and Lightbox are dialogs. Share one accessible dialog primitive in `src/components/ui/`
that owns focus trapping, focus restore, Escape, scroll lock, and `aria-modal` — implemented once,
not re-derived per overlay. Keyboard handlers specific to a view (Arrow keys in the Lightbox)
stay in that view.

## Props

Explicit typed props; no `any`. Presentational components receive data and callbacks and know
nothing about routing or global state. Avoid boolean prop explosions — if a component needs more
than a couple of mode flags, it is two components.

## Red lines (over-engineering)

No Redux/Zustand/Jotai, no auth, no payments, no booking flow, no search backend, no database,
no microservices, no barrel files re-exporting everything, no abstraction with a single caller,
no dependency for something Next.js/React/Tailwind already does. Production-scale concerns
belong in `docs/production-architecture.md` as a **diagram and narrative only**.
