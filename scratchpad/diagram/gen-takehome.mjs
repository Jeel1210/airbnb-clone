import fs from "node:fs";
import { assertNoOverlaps, Doc, INK, MUTED } from "./lib.mjs";

const d = new Doc(1700, 1000);
const RUN = { c: "#15803d", f: "#eefbf1" };
const QA = { c: "#1d4ed8", f: "#eef4ff" };
const NO = { c: "#b91c1c", f: "#fef2f2" };
const SYNC = "#334155";

d.label(60, 62, "What the take-home actually implements", { size: 26, bold: true, color: INK });
d.label(60, 88, "The real architecture of the submitted application — deliberately small. Contrast with production-architecture.png, which is a design exercise and is not implemented here.", { size: 13, color: MUTED });
d.box("stamp", { x: 1210, y: 26, w: 454, h: 76, color: RUN.c, fill: "#f0fdf4", emphasis: true, size: "sm",
  title: "ACTUAL — this is what runs",
  body: "Next.js front end, local typed fixtures, no backend of any kind. Every box below exists in the repository and can be opened." });

d.band({ x: 36, y: 140, w: 1144, h: 806, label: "RUNTIME", color: RUN.c, fill: RUN.f });

d.box("browser", { x: 96, y: 176, w: 1044, h: 92, color: RUN.c, size: "lg",
  title: "Browser — desktop only, 1440 × 900",
  body: "The single supported environment. No breakpoints were measured on the reference, so none are implemented; mobile is explicitly out of scope per the assignment." });
d.box("host", { x: 96, y: 314, w: 1044, h: 108, color: RUN.c, size: "lg",
  title: "Static hosting + CDN (Vercel) — the only infrastructure",
  body: "Serves the Next.js build output: content-hashed bundles, next/font-hosted Manrope, and next/image derivatives of the 43 local photos. There is nothing behind it — no origin service of ours to miss into." });
d.box("app", { x: 96, y: 468, w: 1044, h: 108, color: RUN.c, size: "lg",
  title: "Next.js 16 App Router — src/app/layout.tsx, src/app/page.tsx",
  body: "Server Components by default; \"use client\" is pushed down to the smallest interactive leaf. One route, rendered statically. No route handlers, no API routes, no server actions, no middleware." });

d.add("bands", `<rect x="76" y="616" width="1084" height="190" rx="12" fill="#ffffff" stroke="${RUN.c}" stroke-width="1.4" stroke-dasharray="7 5"/>`);
d.label(92, 640, "COMPONENT TREE — src/components/", { size: 12, bold: true, color: RUN.c });
const CT = { y: 654, w: 332, h: 136, color: RUN.c, size: "sm" };
d.box("c-layout", { x: 96, ...CT, title: "layout/",
  body: "PageContainer · SiteHeader · SubNav. The sub-nav reveals itself at scrollY ≥ 628 with a measured 67px translation." });
d.box("c-listing", { x: 452, ...CT, title: "listing/",
  body: "ListingPage · PropertyHeader · HeroGallery · ReservationCard and the six content sections under sections/." });
d.box("c-overlay", { x: 808, ...CT, title: "photo-tour/ · lightbox/ · ui/",
  body: "PhotoTour and Lightbox over one shared Dialog primitive that owns focus trap, focus restore, Escape and scroll lock." });

d.box("data", { x: 96, y: 838, w: 510, h: 82, color: RUN.c, size: "sm",
  title: "src/data/ — typed local fixtures",
  body: "listing.ts and photos.ts. Imported directly as modules at build time: no fetch, no client, no cache, no database." });
d.box("assets", { x: 630, y: 838, w: 510, h: 82, color: RUN.c, size: "sm",
  title: "public/images/ — 43 local photographs",
  body: "Checked into the repository and served as static files; next/image derives the sizes each view needs." });

d.band({ x: 1210, y: 140, w: 454, h: 380, label: "QUALITY", color: QA.c, fill: QA.f });
d.box("qa-vis", { x: 1254, y: 186, w: 386, h: 110, color: QA.c, size: "sm",
  title: "Visual regression",
  body: "Playwright captures seven views at 1440 × 900, DPR 1, animations off, pointer parked; pixelmatch diffs them against the Phase 1 baselines, followed by a low-contrast pass that catches near-white differences pixelmatch scores as zero." });
d.box("qa-int", { x: 1254, y: 308, w: 386, h: 96, color: QA.c, size: "sm",
  title: "Interaction & accessibility suite",
  body: "30 Playwright tests: overlay open/close, keyboard navigation, focus trap and restoration, real-wheel scroll lock, alt-text coverage, sub-nav threshold." });
d.box("qa-gate", { x: 1254, y: 416, w: 386, h: 86, color: QA.c, size: "sm",
  title: "Static gates",
  body: "tsc --noEmit (strict), eslint, next build. Run manually; there is no CI pipeline in this submission." });

d.band({ x: 1210, y: 556, w: 454, h: 390, label: "NOT BUILT", color: NO.c, fill: NO.f });
d.box("absent", { x: 1254, y: 602, w: 386, h: 322, color: NO.c, fill: "#ffffff", size: "sm",
  title: "Deliberately absent",
  body: "No backend service, API gateway, database, cache, message queue, search cluster or object store. No authentication, payments, booking flow, availability model, reviews backend or notifications. No state-management library, no CI/CD pipeline, no observability stack, no multi-region anything. None of these are required by the assignment, and every one of them appears in production-architecture.png purely as a design proposal. Adding any of them here would make the submission worse, not better: the deliverable is a pixel-accurate reconstruction of three views, and each unused subsystem is surface area a reviewer has to discount." });

const A = (id, s, f) => d.anchorPoint(id, s, f);
d.edge([A("browser", "b"), [618, 314]], { color: SYNC });
d.edge([A("host", "b"), [618, 468]], { color: SYNC, label: "prerendered HTML + assets", labelAt: 0.5 });
d.edge([[618, 576], [618, 616]], { color: SYNC, label: "renders", labelAt: 0.5 });
d.edge([[262, 838], [262, 790]], { color: SYNC, label: "import", labelDy: -6 });
d.edge([[885, 838], [885, 790]], { color: SYNC, label: "next/image", labelDy: -6 });
d.edge([A("qa-vis", "l", 0.4), [1180, 260]], { color: QA.c, dash: "6 5" });

d.label(60, 978, "Diagram source: docs/architecture/takehome-architecture.svg · Companion: production-architecture.png (hypothetical) · Narrative: docs/architecture/architecture-decisions.md §2 and §17", { size: 11.5, color: MUTED });

assertNoOverlaps(d);
fs.writeFileSync("docs/architecture/takehome-architecture.svg", d.render());
if (d.warnings.length) { console.log("LAYOUT WARNINGS:"); d.warnings.forEach((w) => console.log("  " + w)); process.exitCode = 1; }
else console.log("takehome svg written, 0 layout warnings");
