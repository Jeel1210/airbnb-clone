# Production-Scale Architecture — Hypothetical Marketplace (B)

**Scope:** a high-level architecture for a **production-scale vacation-rental marketplace**,
submitted as a diagram plus a narrative.

> **None of this is implemented in the take-home application.** The submitted app is a
> desktop-only, frontend-only Next.js clone of three views with local fixture data — see
> [`application-architecture.md`](./application-architecture.md). This is a design
> deliverable, not a description of the shipped code.

**Status: complete (Phase 6).** The deliverable lives in [`architecture/`](./architecture/);
this page is the index.

## The artifacts

| File | What it is |
| --- | --- |
| [`architecture/production-architecture.pdf`](./architecture/production-architecture.pdf) | **The diagram.** Vector PDF — text stays sharp at any zoom |
| [`architecture/production-architecture.png`](./architecture/production-architecture.png) | Same diagram, 2× raster (4560 × 3800) |
| [`architecture/production-architecture.svg`](./architecture/production-architecture.svg) | Diagram source |
| [`architecture/architecture-decisions.md`](./architecture/architecture-decisions.md) | **The narrative** — 17 sections, including the per-tier scaling strategy |
| [`architecture/takehome-architecture.pdf`](./architecture/takehome-architecture.pdf) · [`.png`](./architecture/takehome-architecture.png) · [`.svg`](./architecture/takehome-architecture.svg) | The **actual** take-home architecture, drawn separately so the two are never confused |

Two diagram files, not one. The production diagram carries a red
*"HYPOTHETICAL — none of this is implemented in the take-home"* banner; the take-home diagram
carries a green *"ACTUAL — this is what runs"* stamp and a panel listing what was deliberately
not built. Keeping them apart removes any ambiguity about which boxes exist.

Diagrams are generated from a small deterministic SVG layout kit
(`scratchpad/diagram/`) and rendered to PNG + vector PDF through Playwright. Layout is checked
by assertion rather than by eye: box overflow, box overlap, text-run width against its
container, and every text run's painted position against the canvas bounds. Latest run: **0
warnings, 0 overflowing runs, 0 runs outside the canvas.**

## Where each required topic is answered

| Assignment topic | Section of `architecture-decisions.md` |
| --- | --- |
| Frontend scaling | §3.2 Frontend · §9.1 Scaling — frontend |
| Backend scaling | §3.3 API & services · §9.2 Scaling — API |
| Storage scaling | §3.4 Data & storage · §9.3 Database · §9.5 Cache · §9.6 Media |
| Search scaling | §5 Search flow · §9.4 Scaling — search |
| Deployment scaling | §14 Deployment strategy · §9.8 Global traffic · §13 Observability |
| Media / image delivery | §7 Media flow — the 43-photograph problem |
| Async processing | §8 Asynchronous processing |
| Booking consistency | §6 Booking flow — how double-booking is prevented |
| High availability & failure | §10 High availability · §11 Failure handling |
| Security | §12 Security considerations |
| Tradeoffs and rationale | §15 Technology choices · §16 Tradeoffs |
| Actual vs hypothetical | §2 · §17 What is intentionally NOT implemented |
