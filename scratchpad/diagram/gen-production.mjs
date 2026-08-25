import fs from "node:fs";
import { assertNoOverlaps, Doc, FONT, INK, MUTED, esc } from "./lib.mjs";

const W = 2280, H = 1900;
const d = new Doc(W, H);

/* ---------------------------------------------------------------- palette */
const EDGE   = { c: "#0f766e", f: "#eefaf8" };
const FRONT  = { c: "#4338ca", f: "#f1f1fe" };
const API    = { c: "#1d4ed8", f: "#eef4ff" };
const DATA   = { c: "#15803d", f: "#eefbf1" };
const ASYNC  = { c: "#b45309", f: "#fff7ec" };
const OBS    = { c: "#7e22ce", f: "#f8f1ff" };
const EXT    = { c: "#be123c", f: "#fff1f4" };
const SEC    = { c: "#334155", f: "#f1f5f9" };
const CICD   = { c: "#0f172a", f: "#eef1f5" };
const LEG    = { c: "#475569", f: "#f8fafc" };

const SYNC = "#334155", AEV = "#b45309", CACHE = "#15803d", XB = "#be123c", OTLP = "#7e22ce";

/* ------------------------------------------------------------ title strip */
d.label(60, 66, "Production-Scale Vacation-Rental Marketplace", { size: 28, bold: true, color: INK });
d.label(60, 94, "Reference architecture and scaling strategy · Playpower Labs take-home, Phase 6 · companion to docs/architecture/architecture-decisions.md", { size: 13, color: MUTED });
d.box("banner", {
  x: 1300, y: 30, w: 944, h: 84, color: "#b91c1c", fill: "#fef2f2", emphasis: true, size: "md",
  title: "HYPOTHETICAL — NONE OF THIS IS IMPLEMENTED IN THE TAKE-HOME",
  body: "The submitted application is a desktop-only Next.js front end rendering three views from local fixture data: no backend, database, queue, search cluster or payment integration exists in it. What actually ships is drawn separately in takehome-architecture.png and listed in §17 of the decisions document.",
});

/* -------------------------------------------------------------- 1. edge */
d.band({ x: 36, y: 164, w: 1584, h: 192, label: "CLIENT & EDGE", color: EDGE.c, fill: EDGE.f });
const B1 = { y: 210, h: 132 };
d.box("clients", { x: 96, w: 300, ...B1, color: EDGE.c, size: "lg",
  title: "Clients",
  body: "Desktop and mobile web, native iOS/Android. All traffic is TLS; no client is trusted." });
d.box("dns", { x: 436, w: 340, ...B1, color: EDGE.c, size: "lg", chip: "multi-region",
  title: "GeoDNS + Anycast",
  body: "Latency-based routing to the nearest healthy region; health-check failover drains a region without a redeploy." });
d.box("waf", { x: 816, w: 320, ...B1, color: EDGE.c, size: "lg",
  title: "WAF · DDoS · Bot defence",
  body: "TLS 1.3 termination, OWASP rule set, L3/L7 volumetric absorption, coarse IP rate limiting." });
d.box("cdn", { x: 1176, w: 420, ...B1, color: EDGE.c, size: "lg", chip: "100s of PoPs",
  title: "Global CDN — edge cache",
  body: "Serves hashed JS/CSS/fonts, every optimized photo, and cached SSG/ISR HTML from the PoP nearest the user; stale-while-revalidate keeps a miss off the origin." });

/* ---------------------------------------------------------- 2. frontend */
d.band({ x: 36, y: 400, w: 1584, h: 190, label: "FRONTEND", color: FRONT.c, fill: FRONT.f });
const B2 = { y: 446, h: 132 };
d.box("static", { x: 96, w: 322, ...B2, color: FRONT.c, size: "lg", chip: "immutable",
  title: "Build artifacts",
  body: "Content-hashed bundles and prerendered SSG/ISR HTML, uploaded to the CDN at deploy and never mutated in place, so a rollback is a pointer change." });
d.box("imgopt", { x: 452, w: 316, ...B2, color: FRONT.c, size: "lg", chip: "×N",
  title: "Image optimization",
  body: "Derives the requested size and format (AVIF/WebP) from the stored original on first request, then hands it to the CDN keyed by id, width, quality and format." });
d.box("cachenote", { x: 802, w: 342, ...B2, color: FRONT.c, fill: "#ffffff", dashed: true, size: "lg",
  title: "What may be cached",
  body: "Edge-cacheable: landing and search pages, listing pages (ISR, short revalidate), all media, all static. Per-request and never CDN-cached: live availability and price quotes, cart and checkout, account pages, every /api/* call." });
d.box("render", { x: 1178, w: 344, ...B2, color: FRONT.c, size: "lg", chip: "×N autoscaled",
  title: "Next.js render tier",
  body: "React Server Components, SSR for personalised pages, ISR revalidation for listings. Stateless pods behind an L7 load balancer, HPA on RPS and CPU, readiness-gated rollout." });

/* --------------------------------------------------------------- 3. api */
d.band({ x: 36, y: 634, w: 1584, h: 458, label: "API & SERVICES", color: API.c, fill: API.f });
d.box("gw", { x: 96, y: 680, w: 1444, h: 100, color: API.c, size: "lg", chip: "stateless ×N",
  title: "API Gateway + L7 load balancer",
  body: "One front door: TLS, OIDC/JWT verification, coarse authorization, per-key and per-IP rate limiting, request-schema and size validation, idempotency-key enforcement on every mutating route, trace-id injection, canary routing. Health and readiness checks here drive both load balancing and autoscaling." });

d.add("bands", `<rect x="118" y="796" width="1398" height="282" rx="12" fill="#ffffff" stroke="${API.c}" stroke-width="1.4" stroke-dasharray="7 5" opacity="0.9"/>`);
d.add("bands", `<text x="134" y="822" font-family="${FONT}" font-size="12.5" font-weight="bold" letter-spacing="0.6" fill="${API.c}">${esc("APPLICATION SERVICES — stateless containers, independently deployable, each autoscaled on its own signal")}</text>`);

const SVC = { w: 318, h: 106 };
const R1Y = 836, R2Y = 958;
d.box("svc-book", { x: 130, y: R1Y, ...SVC, color: API.c, emphasis: true,
  title: "Availability & Booking",
  body: "Holds, quotes, reservations, cancellations. The only writer of availability. Correctness before throughput." });
d.box("svc-list", { x: 482, y: R1Y, ...SVC, color: API.c,
  title: "Listing",
  body: "Listing CRUD, pricing rules, house rules, amenities. Emits listing.changed on every mutation." });
d.box("svc-search", { x: 834, y: R1Y, ...SVC, color: API.c,
  title: "Search",
  body: "Query parsing, geo + date + price + amenity filters, ranking, autocomplete. Read-only over the index." });
d.box("svc-user", { x: 1186, y: R1Y, ...SVC, color: API.c,
  title: "User & Auth",
  body: "Accounts, profiles, OIDC sessions, refresh-token rotation, host/guest roles and permissions." });
d.box("svc-review", { x: 130, y: R2Y, ...SVC, color: API.c,
  title: "Review",
  body: "Post-stay reviews and ratings, gated on a completed reservation. Aggregates recomputed asynchronously." });
d.box("svc-media", { x: 482, y: R2Y, ...SVC, color: API.c,
  title: "Media",
  body: "Issues signed upload URLs, records photo metadata and ordering, never proxies image bytes itself." });
d.box("svc-notify", { x: 834, y: R2Y, ...SVC, color: API.c,
  title: "Notification",
  body: "Fan-out preferences, templating, channel selection, suppression. Delivery is always asynchronous." });
d.box("svc-pay", { x: 1186, y: R2Y, ...SVC, color: API.c,
  title: "Payment",
  body: "Charges, payouts, refunds, ledger. Holds provider tokens only — never a card number." });

/* -------------------------------------------------------------- 4. data */
d.band({ x: 36, y: 1136, w: 1584, h: 270, label: "DATA & STORAGE", color: DATA.c, fill: DATA.f });
const B4 = { y: 1182, h: 136 };
d.box("pg", { x: 96, w: 264, ...B4, color: DATA.c, emphasis: true, chip: "RDBMS",
  title: "PostgreSQL primary",
  body: "Single writer and the system's source of truth for users, listings, reservations, availability, payments and reviews. PgBouncer transaction pooling. Synchronous standby, automatic failover." });
d.box("replicas", { x: 391, w: 264, ...B4, color: DATA.c, chip: "×N",
  title: "Read replicas",
  body: "Async streaming replication. Absorb listing reads, review pages and host dashboards. Replica lag is real: booking reads that precede a booking write always go to the primary." });
d.box("redis", { x: 686, w: 264, ...B4, color: DATA.c, chip: "KV cache",
  title: "Redis cluster",
  body: "Cache-aside for hot listings, rendered search result pages and geo tiles; session and refresh-token storage; distributed rate-limit counters. TTL + LRU. Never authoritative for a booking." });
d.box("os", { x: 981, w: 264, ...B4, color: DATA.c, chip: "search",
  title: "OpenSearch cluster",
  body: "The listing index: full-text, geo, price and amenity filters, autocomplete. Sharded by region, replicas per shard. Wholly rebuildable from PostgreSQL, so it is a derived store, not a system of record." });
d.box("obj", { x: 1276, w: 264, ...B4, color: DATA.c, chip: "object store",
  title: "Object storage",
  body: "Photo originals plus every derivative size and format under versioned, immutable keys. Lifecycle rules tier cold originals. Acts as CDN origin; clients never address it directly." });
d.box("dr", { x: 96, y: 1330, w: 1000, h: 72, color: DATA.c, fill: "#ffffff", dashed: true, size: "sm",
  title: "Durability, DR and analytics",
  body: "WAL archiving with point-in-time recovery, nightly snapshots, cross-region standby, rehearsed restore drills · CDC into the lake/warehouse for analytics, pricing and ranking — never on the serving path." });

/* ------------------------------------------------------------- 5. async */
d.band({ x: 36, y: 1450, w: 1584, h: 196, label: "ASYNCHRONOUS", color: ASYNC.c, fill: ASYNC.f });
const B5 = { y: 1496, h: 132 };
d.box("bus", { x: 96, w: 420, ...B5, color: ASYNC.c, size: "lg", chip: "partitioned",
  title: "Event bus (Kafka)",
  body: "Topics: listing.changed · media.uploaded · booking.confirmed · review.submitted · payment.updated. Partitioned by entity id to keep per-entity ordering. At-least-once delivery, so every consumer is idempotent; retries back off into a dead-letter topic." });
const WK = { w: 182, h: 132, size: "sm", color: ASYNC.c, y: 1496 };
d.box("w-index", { x: 550, ...WK, title: "Search indexers", body: "Project listing and review events into OpenSearch in bulk, with backpressure. A full reindex is a log replay." });
d.box("w-img", { x: 752, ...WK, title: "Image processing", body: "Derivative sizes, AVIF/WebP, blur placeholder, EXIF strip, safety scan — written back to object storage." });
d.box("w-mod", { x: 954, ...WK, title: "Moderation", body: "Review and photo screening: model score first, human queue for anything near the line." });
d.box("w-etl", { x: 1156, ...WK, title: "Analytics & ETL", body: "Event stream and CDC into the warehouse: pricing, ranking, fraud and occupancy signals." });
d.box("w-notify", { x: 1358, ...WK, title: "Email · SMS · Push", body: "Templated, rate-limited, retried delivery. Bounce, complaint and unsubscribe handling." });

/* ---------------------------------------------------- right rail: observ */
d.band({ x: 1700, y: 164, w: 544, h: 440, label: "OBSERVABILITY", color: OBS.c, fill: OBS.f });
const RB = { x: 1744, w: 470, h: 72, color: OBS.c, size: "sm" };
d.box("otel", { ...RB, y: 210, title: "OpenTelemetry SDK + collector", body: "Edge, render tier, gateway, services and workers all emit on one trace id per request." });
d.box("metrics", { ...RB, y: 289, title: "Metrics — Prometheus", body: "RED per service, saturation, consumer lag, replica lag, cache hit ratio, CDN offload." });
d.box("logs", { ...RB, y: 368, title: "Logs — central aggregation", body: "Structured JSON, PII-redacted, correlated by trace id, tiered retention." });
d.box("traces", { ...RB, y: 447, title: "Traces — Tempo / Jaeger", body: "One span tree from CDN through render, gateway and service to database or index." });
d.box("alerts", { ...RB, y: 526, title: "Grafana + Alertmanager", body: "SLO dashboards, error-budget burn alerts, paging. Probes drive LB and autoscaling." });

/* -------------------------------------------------- right rail: external */
d.band({ x: 1700, y: 648, w: 544, h: 302, label: "THIRD PARTIES", color: EXT.c, fill: EXT.f });
d.box("psp", { x: 1744, y: 692, w: 470, h: 86, color: EXT.c, size: "sm", emphasis: true,
  title: "Payment provider (PSP)",
  body: "Card data is captured by hosted fields in the client and tokenized by the provider; our database stores a token and last four digits only. Status arrives asynchronously by signed webhook." });
d.box("mail", { x: 1744, y: 786, w: 470, h: 74, color: EXT.c, size: "sm",
  title: "Email / SMS / push gateways",
  body: "Transactional delivery with suppression lists and per-tenant sending reputation. Treated as unreliable: every send is retried and idempotent." });
d.box("maps", { x: 1744, y: 870, w: 470, h: 74, color: EXT.c, size: "sm",
  title: "Maps & geocoding",
  body: "Tiles, forward and reverse geocoding, place autocomplete. Responses cached and per-key rate limited to bound cost." });

/* -------------------------------------------------- right rail: security */
d.band({ x: 1700, y: 994, w: 544, h: 362, label: "SECURITY", color: SEC.c, fill: SEC.f });
const SB = { x: 1744, w: 470, h: 72, color: SEC.c, size: "sm" };
d.box("sec-edge", { ...SB, y: 1040, title: "Edge & transport", body: "WAF, bot and DDoS mitigation, TLS 1.3 with HSTS, strict CSP, signed URLs for private media." });
d.box("sec-id", { ...SB, y: 1120, title: "Identity & access", body: "OIDC, short-lived JWTs with refresh rotation, RBAC at the gateway, least-privilege IAM per service, mTLS between services." });
d.box("sec-data", { ...SB, y: 1200, title: "Data & secrets", body: "Encryption at rest under managed keys, field-level encryption for PII, secrets manager with rotation, audit log on privileged actions." });
d.box("sec-req", { ...SB, y: 1280, title: "Request hygiene", body: "Schema and size validation, per-key rate limits, idempotency keys on every mutating endpoint." });

/* ----------------------------------------------------- right rail: legend */
d.band({ x: 1700, y: 1400, w: 544, h: 246, label: "LEGEND", color: LEG.c, fill: LEG.f });

/* ------------------------------------------------------------- 6. ci/cd */
d.band({ x: 36, y: 1690, w: 2208, h: 150, label: "DELIVERY", color: CICD.c, fill: CICD.f });
const CI = { y: 1736, w: 271, h: 76, color: CICD.c, size: "sm" };
d.box("ci-git", { x: 96, ...CI, title: "Git — pull request", body: "Trunk-based, protected main, required review." });
d.box("ci-ci", { x: 401, ...CI, title: "CI", body: "Lint, typecheck, unit, integration, e2e and visual-regression suites." });
d.box("ci-art", { x: 706, ...CI, title: "Immutable artifact", body: "Container image + SBOM, signed, tagged by commit." });
d.box("ci-stg", { x: 1011, ...CI, title: "Staging", body: "Production-shaped. Smoke tests and migration dry-run." });
d.box("ci-can", { x: 1316, ...CI, title: "Canary", body: "1% → 10% → 50%, promoted only on SLO health." });
d.box("ci-prod", { x: 1621, ...CI, title: "Production", body: "Rolling or blue/green per tier; migrations are expand-then-contract." });
d.box("ci-rb", { x: 1926, ...CI, title: "Automated rollback", body: "Error-budget burn or failed canary re-pins the previous artifact." });

/* ------------------------------------------------------------- arrows */
const A = (id, s, f) => d.anchorPoint(id, s, f);

d.edge([A("clients", "r"), A("dns", "l")], { color: SYNC });
d.edge([A("dns", "r"), A("waf", "l")], { color: SYNC });
d.edge([A("waf", "r"), A("cdn", "l")], { color: SYNC });

d.edge([[257, 400], [257, 366], [1224, 366], [1224, 356]], { color: SYNC, label: "deploy → edge", labelAt: 0.55 });
d.edge([[610, 400], [610, 390], [1305, 390], [1305, 356]], { color: SYNC, label: "optimized image", labelAt: 0.6 });
d.edge([[1402, 356], [1402, 378], [1350, 378], [1350, 400]], { color: SYNC, label: "cache MISS → origin", labelAt: 0.35 });
d.label(1550, 500, "/api/* — pass-through, uncached", { size: 11, color: SYNC, anchor: "middle", rotate: -90 });

d.edge([[1350, 590], [1350, 606], [519, 606], [519, 634]], { color: SYNC, label: "server-side data fetch", labelAt: 0.55 });
d.edge([[1560, 356], [1560, 616], [1530, 616], [1530, 634]], { color: SYNC });

d.edge([[818, 780], [818, 796]], { color: SYNC, width: 2.6 });
d.label(830, 792, "authenticated · rate-limited · traced", { size: 11, color: SYNC });

/* services -> data trunk */
d.edge([[818, 1078], [818, 1114]], { color: SYNC, width: 2.6, head: "none" });
d.edge([[228, 1114], [1408, 1114]], { color: SYNC, width: 2, head: "none" });
d.edge([[228, 1114], [228, 1182]], { color: SYNC, width: 2.8 });
d.edge([[523, 1114], [523, 1182]], { color: SYNC });
d.edge([[818, 1114], [818, 1182]], { color: CACHE, dash: "2 5", width: 2.2 });
d.edge([[1113, 1114], [1113, 1182]], { color: SYNC });
d.edge([[1408, 1114], [1408, 1182]], { color: SYNC });
d.label(236, 1152, "ACID writes · pooled", { size: 11, color: SYNC });
d.label(531, 1152, "reads", { size: 11, color: SYNC });
d.label(826, 1152, "cache-aside", { size: 11, color: CACHE });
d.label(1121, 1152, "queries", { size: 11, color: SYNC });
d.label(1416, 1152, "signed PUT / GET", { size: 11, color: SYNC });

/* services -> event bus, bus -> workers */
d.edge([[1516, 1046], [1592, 1046], [1592, 1462], [222, 1462], [222, 1496]], { color: AEV, dash: "8 6", width: 2.4, label: "domain events (fire-and-forget)", labelAt: 0.72 });
d.edge([[390, 1496], [390, 1480], [1449, 1480]], { color: AEV, dash: "8 6", head: "none" });
for (const x of [641, 843, 1045, 1247, 1449]) d.edge([[x, 1480], [x, 1496]], { color: AEV, dash: "8 6" });

/* workers -> derived stores */
d.edge([[670, 1496], [670, 1428], [1160, 1428], [1160, 1318]], { color: AEV, dash: "8 6", label: "index projection", labelAt: 0.55 });
d.edge([[873, 1496], [873, 1442], [1460, 1442], [1460, 1318]], { color: AEV, dash: "8 6", label: "derivatives", labelAt: 0.6, labelDy: 14 });

/* third-party boundary crossings */
d.edge([[1504, 1015], [1572, 1015], [1572, 735], [1744, 735]], { color: XB, width: 2.2, head: "both" });
d.label(1556, 873, "authorize · capture · refund  /  signed webhooks", { size: 11, color: XB, anchor: "middle", rotate: -90 });
d.edge([[1540, 1559], [1612, 1559], [1612, 823], [1744, 823]], { color: XB, dash: "8 6" });

/* observability */
d.edge([[1600, 470], [1660, 470], [1660, 243], [1744, 243]], { color: OTLP, dash: "3 4", width: 2 });
d.label(1648, 356, "OTLP from every tier", { size: 11, color: OTLP, anchor: "middle", rotate: -90 });

/* ci/cd chain */
const chain = ["ci-git", "ci-ci", "ci-art", "ci-stg", "ci-can", "ci-prod", "ci-rb"];
for (let i = 0; i < chain.length - 1; i++) d.edge([A(chain[i], "r"), A(chain[i + 1], "l")], { color: SYNC });
d.edge([[2061, 1812], [2061, 1826], [1756, 1826], [1756, 1812]], { color: SYNC, dash: "6 5" });

/* ------------------------------------------------------------- legend */
{
  const gx = 1744, tx = 1816;
  const rows = [
    ["solid", SYNC, "Synchronous request / response"],
    ["dash", AEV, "Asynchronous event, queue or worker"],
    ["dot", CACHE, "Cache read / write (cache-aside)"],
    ["both", XB, "Crosses a third-party trust boundary"],
    ["chip", API.c, "×N  horizontally scaled or autoscaled"],
    ["band", LEG.c, "Shaded strip = architectural layer"],
    ["group", API.c, "Dashed outline = logical grouping"],
  ];
  rows.forEach(([kind, color, text], i) => {
    const y = 1446 + i * 28;
    let g = "";
    if (kind === "solid") g = `<path d="M${gx} ${y} L${gx + 52} ${y}" stroke="${color}" stroke-width="2" marker-end="url(#ah-${color.slice(1)})"/>`;
    if (kind === "dash") g = `<path d="M${gx} ${y} L${gx + 52} ${y}" stroke="${color}" stroke-width="2" stroke-dasharray="8 6" marker-end="url(#ah-${color.slice(1)})"/>`;
    if (kind === "dot") g = `<path d="M${gx} ${y} L${gx + 52} ${y}" stroke="${color}" stroke-width="2.2" stroke-dasharray="2 5" marker-end="url(#ah-${color.slice(1)})"/>`;
    if (kind === "both") g = `<path d="M${gx + 6} ${y} L${gx + 52} ${y}" stroke="${color}" stroke-width="2" marker-end="url(#ah-${color.slice(1)})" marker-start="url(#ahs-${color.slice(1)})"/>`;
    if (kind === "chip") g = `<rect x="${gx}" y="${y - 9}" width="52" height="17" rx="8.5" fill="${color}" opacity="0.14"/><text x="${gx + 26}" y="${y + 3.5}" text-anchor="middle" font-family="${FONT}" font-size="10" font-weight="bold" fill="${color}">×N</text>`;
    if (kind === "band") g = `<rect x="${gx}" y="${y - 9}" width="52" height="18" rx="5" fill="${API.f}" stroke="${API.c}" stroke-width="1.2"/>`;
    if (kind === "group") g = `<rect x="${gx}" y="${y - 9}" width="52" height="18" rx="5" fill="#ffffff" stroke="${color}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
    d.add("top", g + `<text x="${tx}" y="${y + 4}" font-family="${FONT}" font-size="11.5" fill="${MUTED}">${esc(text)}</text>`);
  });
}

d.label(60, 1872, "Diagram source: docs/architecture/production-architecture.svg (generated, not traced) · Narrative and tradeoffs: docs/architecture/architecture-decisions.md · What actually ships: docs/architecture/takehome-architecture.png", { size: 11.5, color: MUTED });

assertNoOverlaps(d);
fs.writeFileSync("docs/architecture/production-architecture.svg", d.render());
if (d.warnings.length) {
  console.log("LAYOUT WARNINGS:");
  for (const w of d.warnings) console.log("  " + w);
  process.exitCode = 1;
} else console.log("production svg written, 0 layout warnings");
