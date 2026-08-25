# Production-Scale Architecture — Decisions and Scaling Strategy

**Deliverable:** Phase 6 of the Playpower Labs take-home.
**Diagram:** [`production-architecture.png`](./production-architecture.png) ·
[`production-architecture.pdf`](./production-architecture.pdf) (vector, readable at any zoom) ·
source [`production-architecture.svg`](./production-architecture.svg)
**Companion diagram:** [`takehome-architecture.png`](./takehome-architecture.png) ·
[`takehome-architecture.pdf`](./takehome-architecture.pdf) — what actually runs.

> ## ⚠ This document describes a HYPOTHETICAL system
>
> Nothing in sections 1 and 3–16 is implemented in this repository. The take-home
> application is a Next.js frontend with local fixture data and no backend of any kind.
> Section 2 draws the line precisely, and section 17 enumerates every omission.
> Two separate diagram files exist for exactly this reason: mixing the two on one canvas
> would invite a reader to assume some of the production boxes are real. They are not.

---

## 1. Architecture overview

The hypothetical system is a global vacation-rental marketplace at Airbnb's scale: millions
of guest and host accounts, millions of listings, a search workload far larger than the
booking workload, a media catalogue in the billions of photographs, and reservation writes
that must never double-book a room.

Traffic is overwhelmingly **read-heavy and image-heavy**. Browsing a listing page — the exact
page this take-home clones — costs one HTML render, a handful of JSON reads, and *forty-three
photographs*. Booking that listing costs one short transaction. The architecture follows that
asymmetry: reads are pushed as far toward the user as they can safely go (CDN, edge cache,
Redis, read replicas, a dedicated search cluster), while the small volume of writes that
carry money or inventory is funnelled into one transactional database that is treated as the
only system of record.

Nine layers, matching the nine bands on the diagram:

| Layer | Purpose | Scaling axis |
| --- | --- | --- |
| Client & edge | Browsers, DNS/GSLB, WAF, CDN | PoP count; anycast |
| Frontend | Next.js render tier, static assets, image optimization | Horizontal, mostly absorbed by cache |
| API & services | Gateway plus eight domain services | Stateless horizontal autoscaling |
| Data & storage | PostgreSQL + replicas, Redis, OpenSearch, object storage | Per-store; see §9 |
| Asynchronous | Event bus and five worker pools | Partition and consumer count |
| Observability | Traces, metrics, logs, alerting | — |
| Third parties | Payment provider, messaging gateways, maps | — |
| Security | WAF/TLS, identity, secrets, request hygiene | — |
| Delivery | Git → CI → artifact → staging → canary → production | — |

Three principles hold the design together and are worth stating up front, because every
later section is an application of one of them:

1. **One system of record per fact.** PostgreSQL owns reservations, availability, payments
   ledger entries, listings and users. OpenSearch and Redis hold *derived* copies. If either
   is wiped, it is rebuilt from PostgreSQL; neither is ever consulted to decide whether a
   booking may proceed.
2. **Everything that can be stale, is cached; everything that must be correct, is
   transactional.** The boundary is drawn explicitly in §7 and §9 and is the single most
   important line in the diagram.
3. **Anything not needed to answer the user's request runs later.** Search indexing, image
   derivative generation, email, moderation and analytics are all queued (§8).

---

## 2. Actual vs hypothetical architecture

This is the distinction the assignment asks to be made explicit, so it comes before the
detail rather than after it.

| | **A — What this repository actually is** | **B — What this document describes** |
| --- | --- | --- |
| Diagram | `takehome-architecture.png` (green "ACTUAL" stamp) | `production-architecture.png` (red "HYPOTHETICAL" banner) |
| Runtime | A Next.js 16 App Router application. One route (`/`). | ~9 layers, dozens of components |
| Backend | **None.** No API routes, no server actions, no middleware. | Gateway + 8 services |
| Database | **None.** `src/data/listing.ts` and `src/data/photos.ts` — typed TypeScript constants compiled into the bundle. | PostgreSQL primary + read replicas |
| Search | **None.** There is no search feature in the assignment scope. | OpenSearch cluster, sharded and replicated |
| Cache | **None** beyond the HTTP caching a static host does for free. | Redis, cache-aside |
| Media | 43 `.jpeg` files in `public/images/`, served by `next/image`. | Object storage → workers → CDN |
| Queue / workers | **None.** | Event bus + 5 worker pools |
| Auth | **None.** No accounts, no sessions, no login. | OIDC, JWT, RBAC |
| Payments | **None.** The reservation card is presentational; nothing is charged. | Tokenised PSP integration |
| Observability | Playwright visual + interaction tests, run locally. | OTel traces, metrics, logs, alerting |
| Deployment | `npm run dev`; a static/SSR deploy to a single host. | CI → canary → multi-region |
| State management | Two `useState` values in `ListingPage.tsx`. | — |

The take-home's entire "backend" is this: two fixture modules, forty-three local image files,
and React component state. That is the correct architecture *for the assignment*, which asks
for a pixel-accurate frontend clone and a production architecture **diagram** — not a
production system. Building any of column B into column A would be over-engineering the
deliverable, and `CLAUDE.md` rule 6 forbids it.

**Nothing in column B is implemented, partially implemented, or stubbed.**

---

## 3. Component responsibilities

### 3.1 Client & edge

| Component | Responsibility |
| --- | --- |
| **Browsers / native clients** | Render the listing UI; request images at the size they will actually display. |
| **DNS & global load balancing** | Anycast, latency- and health-based routing. Drains a region by withdrawing a health check, so failover needs no client change. |
| **WAF & DDoS mitigation** | Terminates TLS, absorbs volumetric attacks, blocks bots and scrapers, applies per-IP rate limits before any request reaches origin capacity. |
| **CDN** | Hundreds of PoPs. Serves hashed JS/CSS/fonts, every optimized photograph, and cached SSG/ISR HTML from the PoP nearest the user. `stale-while-revalidate` keeps a miss off the origin. |

**Why static assets and images must be served from the edge.** Three independent reasons.
*Latency*: a photograph fetched from a PoP in the user's metro completes in tens of
milliseconds; the same fetch to a single origin region costs a round trip that can exceed
200 ms intercontinentally, and the listing page needs many of them. *Origin load*: at 43
photos per listing view, image bytes are one to two orders of magnitude larger than every
other response combined — serving them from origin would size the origin fleet for image
bandwidth rather than for computation, which is absurd. *Cost*: CDN egress is materially
cheaper than origin egress, and a cached object is served once and reused millions of times.
Because asset URLs are content-hashed and image derivatives are versioned, everything at the
edge can carry `Cache-Control: public, max-age=31536000, immutable` — the highest-value cache
directive there is, and safe only because the URL changes when the bytes change.

### 3.2 Frontend

| Component | Responsibility |
| --- | --- |
| **Static asset bundle** | Content-hashed JS/CSS/fonts. Immutable, edge-cached forever. |
| **Image optimization service** | Resizes and re-encodes on demand (AVIF/WebP with JPEG fallback), keyed by source + width + format + quality. Result is written back through the CDN. |
| **Next.js render tier** | SSR for personalised or highly dynamic routes; SSG/ISR for listing pages; RSC payloads for navigations. Stateless containers, autoscaled. |

**What can be cached and what cannot.**

| Route / content | Strategy | Reason |
| --- | --- | --- |
| Listing page (public shell) | **SSG + ISR**, revalidated on a listing-updated event | Identical for every anonymous visitor; changes rarely |
| Photo tour / gallery markup | **SSG**, part of the listing page payload | Purely derived from listing media |
| Static assets, image derivatives | **Immutable CDN**, one year | Content-hashed URL |
| Search results page | **SSR, short edge TTL (seconds) on popular queries only** | Query space is huge; freshness matters |
| Live price & availability for chosen dates | **Never cached as HTML**; client-side fetch, `no-store` | Changes per user, per date range, per second |
| Trip dashboard, inbox, host console | **SSR, private, `no-store`** | Per-user data |
| Checkout | **SSR, private, `no-store`** | Money |

The split matters because the marketing-shaped part of a listing page (photos, description,
amenities, house rules, reviews) is ~95% of its bytes and is the same for everyone, while the
part that must be live (price for these dates, is it available) is a small JSON call. Caching
the page and fetching the volatile fragment separately gets edge-speed first paint without
ever showing a stale price.

> The take-home application renders one static route with fixture data. It has no ISR, no
> revalidation events, no image optimization service, and no dynamic routes.

### 3.3 API & services

A gateway plus **eight** services. The count is deliberate — one service per durable business
capability, not one per endpoint.

| Service | Owns | Why it is its own boundary |
| --- | --- | --- |
| **API gateway** | TLS termination, authN, coarse authZ, per-key rate limits, request validation, idempotency-key enforcement on every mutating route, trace-id injection, canary routing | Cross-cutting concerns belong in one place, not eight |
| **Availability & booking** | Reservations, availability calendar, holds, cancellations | The only writer of inventory. Correctness-critical, spiky, and must be deployable and scalable independently of everything else (§6) |
| **Listing** | Listing CRUD, amenities, pricing rules, house rules | Host-write / guest-read, very different shape from search-read |
| **Search** | Query parsing, ranking, filters, geo, autocomplete | Talks to OpenSearch, never to PostgreSQL directly. Scales with browse traffic, which is ~100× booking traffic |
| **User & auth** | Accounts, profiles, OIDC sessions, refresh-token rotation, roles | Security-sensitive; smallest possible blast radius; separate audit and compliance regime |
| **Review** | Review submission, aggregate ratings, moderation state | Write-rare / read-constant; moderation is async |
| **Media** | Upload authorisation, signed URLs, derivative catalogue | Owns the object-storage credential; no other service holds it |
| **Notification** | Email, SMS, push templating, preferences, suppression | Isolates unreliable third parties behind a queue |
| **Payment** | Charges, payouts, refunds, ledger. Holds provider tokens only — never a card number | PCI scope containment. Whatever fraction of the system touches card data must be as small as possible |

**Why these boundaries and not more.** Each one is drawn where a *durable* difference exists:
different write/read ratio, different scaling curve, different failure tolerance, different
compliance regime, or different team ownership. Splitting further — a "listing-photo-order
service", a "review-count service" — buys nothing and costs a network hop, a deploy pipeline,
an on-call rotation and a distributed transaction on every change. The default is *fewer,
larger services*; a split has to earn its keep.

**Horizontal scaling of the API tier.** Every instance is stateless: no in-process session, no
sticky routing, no local disk that matters. Session state is a signed token plus Redis; file
state is object storage. That means any instance can serve any request, so the load balancer
can round-robin freely, autoscaling can add and remove instances on CPU/RPS/queue-depth
signals, and a crashed instance costs nothing but its in-flight requests. Health checks are
two-level: a liveness probe (is the process up) and a readiness probe (are dependencies
reachable) so an instance that has lost its database connection is pulled from rotation
without being killed and restarted in a loop.

### 3.4 Data & storage

| Store | Contents | Role |
| --- | --- | --- |
| **PostgreSQL primary** | Users, listings, reservations, availability, payments ledger, reviews | **The only system of record.** All writes. ACID. |
| **Read replicas (×N)** | Streaming copies | Read scale-out for tolerant reads |
| **Redis** | Sessions, hot listings, rendered search results, rate-limit counters, availability *reads* | Cache and coordination. Never authoritative. |
| **OpenSearch** | Denormalised listing documents | Derived query engine. Rebuildable from PostgreSQL. |
| **Object storage** | Photo originals + every derivative | Durable blob store; CDN origin |

Backups: continuous WAL archiving with point-in-time recovery, plus periodic full snapshots,
retained cross-region, and **restore-tested on a schedule** — an untested backup is a
hypothesis, not a backup.

### 3.5 Asynchronous

An event bus (Kafka or equivalent, partitioned by entity id) with five consumer pools: search
indexing, image processing, review moderation, analytics ETL, and notification delivery.
Detail in §8.

### 3.6 Observability, third parties, security

Covered in §13, §3.3 (payment boundary, expanded in §12) and §12 respectively.

---

## 4. Request flow — loading a listing page

The synchronous read path, which is the flow the take-home's single page corresponds to.

```
Browser
  → DNS/GSLB          (nearest healthy region)
  → WAF               (TLS, bot and rate checks)
  → CDN
      ├─ HIT  → cached HTML / assets / images returned from the PoP.  Done.
      └─ MISS ↓
  → Next.js render tier
      → API gateway  (authN, rate limit, trace id)
        → Listing service  → Redis  ─ hit ─→ return
                            └ miss ─→ PostgreSQL read replica → populate Redis
        → Review service   → read replica (aggregates cached in Redis)
  → HTML streamed back, cached at the edge per §3.2
  → Browser requests 43 <img> URLs → CDN → (miss) image optimization service → object storage
  → Client-side fetch for live price/availability → gateway → booking service → PRIMARY
```

Two details carry most of the value. First, the great majority of requests terminate at the
CDN and never reach a server at all. Second, the last line deliberately bypasses every cache
and reads from the **primary**: a guest about to book must not be shown availability from a
replica that is 200 ms behind, because the gap between "shown available" and "actually
available" is exactly where double-booking complaints come from.

## 5. Search flow

```
Host edits a listing
  → Listing service → PostgreSQL (write, committed)
                    → publishes listing.updated to the event bus   [async]
                          ↓
                    Search indexing workers
                          ↓ (read the authoritative row, build the denormalised document)
                    OpenSearch cluster  (sharded by geography, replicas per shard)
                          ↑
                    Search service  ← API gateway ← client query
```

**Why PostgreSQL should not carry the whole listing-search workload.** Not because PostgreSQL
is weak — it has full-text search, GIN/GiST indexes and PostGIS, and for a small catalogue it
would be the right answer. It fails at *this* workload for reasons that compound:

- A production search is a **multi-dimensional filter with relevance ranking**: text, geo
  radius or polygon, date availability, price band, guest count, a dozen boolean amenities,
  and a personalised score. No single B-tree serves that; the planner ends up choosing one
  selective index and filtering the rest in memory.
- **Relevance ranking is not SQL's job.** BM25, field boosting, synonyms, fuzzy matching,
  multi-lingual analyzers and typo tolerance are first-class in a search engine and bolted-on
  at best in a relational database.
- **Faceted aggregations** ("218 stays · 47 with a pool") are one cheap pass in an inverted
  index and a set of expensive `COUNT` queries in SQL.
- **Autocomplete** needs sub-50 ms prefix matching on every keystroke, which wants an edge-
  ngram or FST index.
- Most importantly: **search traffic would crowd out transactional work.** Browse volume is
  perhaps two orders of magnitude larger than booking volume. Running it on the same cluster
  means an expensive scan can consume the buffer cache and connection slots that reservation
  commits need. Separating them means a search-traffic spike degrades search and nothing else.

The tradeoff paid for this is **eventual consistency** — an edited listing is searchable
within seconds, not instantly. That is acceptable because search results are a discovery aid;
the listing page and the booking path both read PostgreSQL, so a stale search hit leads to a
correct page. It is *not* acceptable for availability, which is why availability is verified
transactionally at booking time regardless of what search said.

Search scaling: shard by geography (queries are nearly always geographically bounded, so a
shard-local query touches one shard rather than fanning out); add replicas per shard for
query throughput and for HA; scale the cluster independently of the API tier; keep the
indexing workers on a separate pool so a reindex storm cannot starve live queries.

## 6. Booking flow — how double-booking is prevented

**This is the correctness core of the system, and it is the one place where no cache, no
replica and no eventually-consistent store is permitted to participate in the decision.**

```
Client  → gateway (Idempotency-Key required)
        → Booking service
            BEGIN;
              SELECT ... FROM availability
                WHERE listing_id = $1 AND day BETWEEN $2 AND $3
                FOR UPDATE;                          -- row-level lock, on the PRIMARY
              -- verify every night in range is free; abort if not
              INSERT INTO reservations (...)          -- UNIQUE (listing_id, day) via an
                                                      -- exclusion constraint on the range
              UPDATE availability SET state = 'held'  -- short hold, TTL enforced in-table
            COMMIT;
        → Payment service → PSP authorize
        → on success: confirm reservation, publish reservation.confirmed  [async]
        → on failure/timeout: release hold, publish nothing
```

Four mechanisms, layered, because each covers a different failure:

1. **A single transaction on the primary.** Read-check-write happens atomically. Replicas are
   never read here. *Read replicas do not and cannot solve transactional consistency* — they
   are asynchronous copies, they lag, and a check against a lagging replica is a check against
   the past. They are a read-throughput tool only.
2. **Row-level locking (`SELECT ... FOR UPDATE`)** — or optimistic concurrency with a version
   column and a retry loop where contention is low. Pessimistic locking is correct for the
   hot case (two guests, same room, same night, same second); optimistic is cheaper where
   collisions are rare. Either serialises the two racing transactions so one observes the
   other's write.
3. **A database constraint as the last line of defence.** An exclusion constraint
   (`EXCLUDE USING gist (listing_id WITH =, stay_range WITH &&)`) makes an overlapping
   reservation *physically impossible to store*, whatever the application code does. Every
   layer above can have a bug; this one cannot be bypassed.
4. **Idempotency keys.** The client sends a key; the gateway and booking service record it
   with the resulting reservation id. A retry after a network timeout — the classic
   double-charge, double-book scenario — returns the original result instead of creating a
   second reservation. This is what makes the whole path safe to retry.

Redis participates in this flow **only** as a cache of availability *reads* for browsing
("these dates look free") and as a rate limiter. It is never the source of truth for a hold or
a booking. A Redis-based lock is not a substitute for a database constraint: Redis can evict a
key under memory pressure, fail over and lose a write, or partition — every one of which
silently unblocks a second booking. The pattern here is that Redis makes browsing fast and
PostgreSQL makes booking correct, and the two responsibilities never swap.

> None of this exists in the take-home. There is no reservation, no availability record, no
> lock and no transaction — the reservation card is a presentational component built from
> measurements of the reference site.

## 7. Media flow — the 43-photograph problem

The assignment's listing has **43 photographs** in three surfaces: a five-tile hero gallery, a
full-screen Photo Tour grid, and a single-photo Lightbox that steps through all 43. That makes
media the highest-volume component of the whole system, which is why it gets its own layer.

```
Host upload
  → Media service issues a signed PUT (the client uploads directly to object storage;
    the bytes never traverse the API tier)
  → object storage (ORIGINAL, immutable, versioned key)
  → media.uploaded event                                       [async]
      → Image processing workers
          · strip EXIF/GPS · validate · virus scan
          · derive widths (e.g. 320/640/960/1280/1920/2560)
          · encode AVIF + WebP + JPEG fallback
          · generate an LQIP/blur placeholder
          · write derivatives back to object storage under versioned keys
      → media.ready event → listing document reindexed
  → CDN fronts object storage; clients only ever address CDN URLs
  → Browser picks a derivative via srcset/sizes; below-the-fold images lazy-load
```

Design points, each tied to a concrete requirement:

- **Originals are stored once and never mutated.** They are the master copy; derivatives are
  disposable and can be regenerated wholesale when a new format (the next AVIF) arrives.
- **Multiple sizes and formats, chosen by the browser.** A hero tile at 590×390 CSS pixels
  must not download a 4K master. `srcset`/`sizes` lets the browser pick; AVIF/WebP cut bytes
  40–70% against JPEG at equal quality.
- **Immutable, versioned keys.** Because the key changes when the bytes change, every
  derivative is `immutable` for a year at the edge, and a purge is never needed — a
  re-encode publishes a new key.
- **CDN caching is what makes 43 photos viable.** A cold listing page pulls 43 objects; a warm
  one pulls them from a PoP. Origin sees a tiny fraction of image requests.
- **Lazy loading and prioritisation.** The five hero tiles are eager and preloaded; the other
  38 load when the Photo Tour opens. The Lightbox prefetches the neighbouring index so
  prev/next feels instant. The take-home expresses only the
  responsive-source part of this, via `next/image` defaults.
- **Processing is asynchronous** because a host uploading 40 photographs must not wait for
  240 encodes before the request returns.

> In the take-home, all 43 photographs are local `.jpeg` files in `public/images/`, served
> through `next/image`. There is no object storage, no upload path, no worker, and no
> derivative pipeline.

## 8. Asynchronous processing

```
Service  → publish event → Event bus (partitioned by entity id, replicated, retained)
                              ↓
                    ┌─────────┼─────────┬──────────┬──────────┐
              Search      Image      Review    Analytics   Notification
             indexing   processing  moderation    ETL        delivery
              workers    workers     workers    workers      workers
                              ↓
                    retries with backoff → dead-letter queue → alert
```

| Workload | Why it must not block the request |
| --- | --- |
| Search indexing | Seconds of index work; the host's save should return in milliseconds |
| Image processing | Minutes of CPU for a large upload set |
| Email / SMS / push | Third-party latency and outages would become *our* latency and outages |
| Review moderation | May involve ML scoring or a human queue — unbounded time |
| Analytics ETL | Pure batch; zero user-facing value in doing it synchronously |
| Payouts, reminders, cleanup | Scheduled, not request-driven |

The general rule: **if the user's answer does not depend on it, it does not run inside the
request.** Doing otherwise couples the p99 of the user-facing API to the slowest downstream
system, and couples its *availability* to theirs — an email provider outage would fail
listing saves. Queueing converts a hard dependency into a soft one: the work is durably
recorded, retried with exponential backoff, and dead-lettered with an alert if it keeps
failing. It also absorbs spikes, because a queue that grows is a queue, whereas a synchronous
tier that grows is an outage.

Ordering is preserved *per entity* by partitioning on the entity id, so two edits to the same
listing index in order without requiring global ordering. Consumers are idempotent, because
at-least-once delivery means a message will eventually be seen twice.

## 9. Scaling strategy

Each tier scales on its own axis, and that independence is the point: a search spike should
cost search capacity, not booking capacity.

### 9.1 Frontend

- **CDN and edge caching first.** Most page and asset requests never reach origin. This is the
  cheapest scaling in the system by a wide margin.
- **SSG/ISR for the listing page**, revalidated by a listing-updated event rather than by a
  timer, so cache freshness costs nothing when nothing changed.
- **Horizontal scaling of the render tier**: stateless containers behind a load balancer,
  autoscaled on CPU and RPS, sized for cache-miss traffic — not for total traffic.
- **Image optimization scaled separately** from HTML rendering; it is CPU-bound and bursty,
  and mixing it with rendering would size both fleets for the wrong signal.

### 9.2 API

- **Stateless instances**, so any request can go to any instance and instances are disposable.
- **Load balancing** at the gateway with least-outstanding-request routing and health-check
  ejection.
- **Autoscaling per service**, each on its own signal — booking on RPS and latency, media on
  queue depth, search on RPS. Eight services means eight independent scaling curves.
- **Bulkheads**: per-service connection pools and concurrency limits, so a slow dependency
  saturates one pool rather than every thread in the process.

### 9.3 Database

- **One primary for all writes.** Vertical scaling plus write batching goes remarkably far;
  it is the simplest correct answer and should be exhausted before anything cleverer.
- **Read replicas (×N) for tolerant reads**: listing pages, review lists, host dashboards,
  analytics. Replicas help exactly where staleness of a few hundred milliseconds is
  invisible. **They do not help with writes, and they do not make reads consistent** — a
  booking check reads the primary, always (§6).
- **Connection pooling** (PgBouncer or equivalent) in front of the primary. Hundreds of
  stateless API instances × a pool each would otherwise exhaust `max_connections` long before
  CPU became the limit; this is usually the *first* database ceiling a growing system hits.
- **Partitioning before sharding.** Time-partition reservations and availability; that alone
  keeps hot ranges small and makes archival cheap. Only if the write rate genuinely exceeds
  one primary does sharding follow — by `listing_id` for inventory, by `user_id` for accounts
  — accepting that cross-shard queries then have to go through search or a read model.
  Sharding is a last resort: it makes joins, transactions and operations dramatically harder,
  and most systems that adopt it early did not need it.
- **Backups and failover**: streaming replication with automated promotion, WAL archiving with
  PITR, cross-region backup copies, and periodic restore drills.

### 9.4 Search

- **Shard by geography** so a bounded query hits one shard.
- **Replicas per shard** for query throughput and HA; add replicas for read scale, add shards
  for index size.
- **Scale the cluster independently** of the API tier — its curve follows browse traffic.
- **Separate indexing workers from query nodes** so a bulk reindex does not degrade live
  search.
- Reindex into a new index and flip an alias, so a mapping change is a zero-downtime swap.

### 9.5 Cache

- **Redis cluster** with hash-slot sharding for capacity, replicas for HA and read fan-out.
- **Eviction policy `allkeys-lru`** with per-key TTLs — a cache must be allowed to forget.
  This is only safe because nothing authoritative lives there.
- **Cache-aside**, not write-through: the application reads Redis, falls back to PostgreSQL,
  and populates. Invalidation is by event (listing updated → drop the key) rather than by
  guesswork.
- **Stampede control**: request coalescing plus jittered TTLs, so a popular key expiring does
  not send ten thousand identical queries to the primary at once.
- Rate-limit counters live here too, and are the one write-heavy Redis workload.

### 9.6 Media

- **Object storage scales effectively without operator involvement** — it is the one tier
  that does not need a capacity plan.
- **CDN absorbs read volume**; origin sees misses only.
- **Image workers autoscale on queue depth**, which is the correct signal for bursty batch
  work and the wrong one for a request-serving tier.
- **Lifecycle rules** tier cold originals to cheaper storage classes; derivatives can be
  regenerated, so they can expire.

### 9.7 Asynchronous

- **Partition count sets the parallelism ceiling**, so partitions are provisioned ahead of
  the consumer count needed.
- **Worker pools autoscale on consumer lag**, per pool.
- **Priority separation**: booking-confirmation email must not queue behind an analytics
  backfill, so they are different topics with different pools.
- Dead-letter queues with alerting; retries with exponential backoff and jitter.

### 9.8 Global traffic

- **CDN/edge presence** in every major market, which is most of the latency win.
- **Regional deployment** of the full stack in a small number of regions, with a primary
  write region per data domain and read replicas elsewhere.
- **Health-based routing and failover**: GSLB withdraws an unhealthy region automatically;
  failover is a routing change, not a deploy.
- **Data residency** handled by region-pinning user data where regulation requires it.

## 10. High availability

- No single instance is load-bearing anywhere: multiple AZs per region, multiple instances per
  service, multiple replicas per shard.
- PostgreSQL runs primary + synchronous standby in a second AZ with automated promotion;
  async replicas serve reads and can be promoted for disaster recovery.
- Redis and OpenSearch run replicated with automatic failover.
- Object storage and the CDN are multi-region by construction.
- The event bus is replicated with a minimum in-sync replica count, so a broker loss is not a
  data loss.
- **Targets** make the design falsifiable: 99.99% for the read path (edge-served, so it
  survives most origin problems), 99.9% for the booking path (it depends on the primary and
  on the PSP), RPO near zero via synchronous standby + WAL archiving, RTO in minutes via
  automated promotion.

## 11. Failure handling

| Failure | Behaviour |
| --- | --- |
| CDN PoP down | Anycast reroutes to the next PoP; invisible to users |
| Render tier instance unhealthy | Readiness probe fails → removed from rotation → replaced |
| Region unhealthy | GSLB withdraws it; traffic shifts to a healthy region |
| Read replica lag or loss | Reads fail over to another replica, or to the primary under a concurrency cap |
| **Primary down** | Automated promotion of the synchronous standby. Writes pause for the promotion window; reads continue from replicas and cache. Booking is *correctly unavailable* rather than incorrectly permitted. |
| Redis down | **Degrade, do not fail.** Cache misses fall through to PostgreSQL under a concurrency limit; the site is slower, not broken. Rate limiting fails closed to a conservative local limit. |
| OpenSearch down | Search degrades to a reduced experience (recent/popular listings, direct listing links). Listing pages and bookings are unaffected, because neither reads OpenSearch. |
| Event bus down | Producers buffer briefly then shed non-critical events; indexing and derivatives fall behind and catch up. No user-facing write is lost, because writes commit to PostgreSQL first. |
| Image worker backlog | New photographs show a placeholder until derivatives exist; existing pages unaffected |
| **PSP down or timing out** | Circuit breaker opens. The reservation hold is released rather than left dangling; the user is told to retry. Webhook reconciliation repairs any charge that succeeded but whose response was lost. |
| Notification provider down | Queued, retried, dead-lettered. Nothing user-facing blocks. |
| Poison message | Retry with backoff → dead-letter → alert; the pool keeps consuming |

The pattern throughout: **fail toward correctness, degrade toward availability.** Anything
that can be stale degrades gracefully; anything that touches inventory or money stops rather
than guesses.

## 12. Security considerations

Supporting components, not the subject of the diagram.

- **Edge & transport** — WAF with bot and DDoS mitigation; TLS 1.3 with HSTS; a strict CSP;
  signed, expiring URLs for private media.
- **Identity & access** — OIDC; short-lived JWTs with refresh-token rotation; RBAC enforced at
  the gateway *and* re-checked in the owning service; least-privilege IAM per service (only
  the media service can write to the photo bucket); mTLS between services.
- **Data & secrets** — encryption in transit and at rest under managed keys; field-level
  encryption for PII; a secrets manager with rotation and no secret in an image or a
  repository; audit logging on privileged actions.
- **Request hygiene** — schema and size validation at the gateway; per-key and per-IP rate
  limits; idempotency keys on every mutating endpoint; parameterised queries throughout.
- **Payments** — see §15. **No raw card data ever reaches our systems.** The client posts card
  details directly to the PSP via hosted fields; we store a token and the last four digits.
  This keeps PCI scope to the payment service's integration surface instead of the whole
  estate, and it is the single highest-leverage security decision in the architecture.

## 13. Observability

Instrumented with **OpenTelemetry** at every tier; the backend is a detail, and Prometheus +
Grafana + a log store + a tracing backend is a reasonable default.

- **Distributed tracing** — a trace id is minted at the gateway and propagated through every
  service, database call and queue message, so "checkout is slow" resolves to a specific span.
  Tracing across the async boundary matters as much as across the sync one.
- **Metrics** — RED (rate, errors, duration) per service and USE (utilisation, saturation,
  errors) per resource, plus business metrics: bookings per minute, payment success rate,
  search latency, consumer lag, cache hit ratio.
- **Centralised, structured logs** — JSON, correlated by trace id, retained with PII redaction
  at the point of emission.
- **Alerting on symptoms, not causes** — page on SLO burn rate (checkout error rate, booking
  latency, payment failure rate), not on a single instance's CPU. Every page has a runbook.
- **Health checks** — liveness and readiness per instance, feeding both the load balancer and
  the regional GSLB decision.
- **Synthetic checks** — a scripted booking against production on a schedule; it catches
  breakage that real-traffic dashboards average away.

> The take-home's observability is its test suite: Playwright captures at 1440×900 DPR 1
> diffed with pixelmatch, plus interaction tests for the overlays. There is no runtime
> telemetry because there is no runtime beyond the browser.

## 14. Deployment strategy

```
Git push / PR
  → CI: typecheck · lint · unit · integration · visual regression · security scan
  → Build immutable, digest-pinned container image + static bundle
  → Publish to registry
  → Deploy to STAGING (production-shaped, seeded data) → smoke + e2e
  → CANARY: 1–5% of production traffic, watch error rate, latency, business metrics
  → Progressive rollout to 100% (rolling or blue-green)
  → Automated rollback on SLO breach
```

- **Immutable artifacts** promoted between environments — the bytes tested in staging are the
  bytes that run in production. No rebuild per environment.
- **Database migrations are expand/contract** and decoupled from code deploys: add the column,
  deploy code that writes both, backfill, deploy code that reads the new, drop the old. Every
  intermediate state is compatible with both the old and new application version, which is
  what makes a rollback safe.
- **Feature flags** separate deploy from release, so a risky change ships dark and is enabled
  by a flag flip that reverts in seconds.
- **Automated rollback** triggered by SLO burn during canary; the pipeline redeploys the
  previous digest without human intervention.
- Blue-green where instant cutover matters; rolling where capacity cost matters; canary in
  front of both for anything user-facing.

> The take-home has none of this. Its checks are `npm run typecheck`, `npm run lint` and
> `npm run visual`, run locally. There is no CI pipeline, no container, no staging
> environment, no canary and no rollback automation, because there is nothing deployed to
> roll back.

## 15. Technology choices

| Concern | Choice | Rationale | Credible alternative |
| --- | --- | --- | --- |
| Frontend | **Next.js (App Router)** | SSR/SSG/ISR in one framework; RSC keeps client JS small; first-class image optimization — directly relevant to a 43-photo page. It is also what the take-home actually uses. | Remix; SvelteKit |
| Edge | **CDN + WAF** (CloudFront/Fastly/Cloudflare) | Latency, origin offload, cost; vendor choice is not architecturally significant | Any major CDN |
| API style | **REST/JSON at the edge**, gRPC service-to-service | REST is cache-friendly and universally consumable; gRPC is cheaper internally | GraphQL gateway — better for client flexibility, worse for HTTP caching |
| Transactional store | **PostgreSQL** | ACID, exclusion constraints for range overlap (§6), PostGIS, mature replication and PITR, excellent operational track record | MySQL; CockroachDB if multi-region writes were required |
| Search | **OpenSearch / Elasticsearch** | Inverted index, BM25, geo queries, aggregations, autocomplete — none of which SQL does well at this scale | Typesense; a managed search vendor |
| Cache | **Redis** | Sub-ms KV, TTLs, atomic counters, cluster mode | Memcached — simpler, fewer data structures |
| Object storage | **S3-compatible** | Effectively unbounded, durable, cheap, native CDN origin | GCS; Azure Blob |
| Event bus | **Kafka** | Ordered partitions, replay, retention, high throughput, mature consumer-group semantics | RabbitMQ/SQS if replay were not needed |
| Payments | **Third-party PSP** (Stripe/Adyen) | PCI scope containment; building this in-house is neither cheaper nor safer | — |
| Telemetry | **OpenTelemetry** + Prometheus/Grafana | Vendor-neutral instrumentation; swap the backend without re-instrumenting | Datadog; Honeycomb |
| Compute | **Containers on a managed orchestrator** | Stateless services, autoscaling, health checks, rolling deploys | Serverless functions — better burst economics, worse for long-lived connection pools |

## 16. Tradeoffs

| Decision | Gained | Paid |
| --- | --- | --- |
| Separate search cluster | Query capability and isolation from transactional load | Eventual consistency; a second store to operate, secure and reindex |
| Cache-aside Redis | Large read-load reduction, low latency | Invalidation complexity; a second source of stale data; another failure mode |
| Read replicas | Read scale-out | Replica lag; a permanent discipline about which reads may use them |
| Eight services, not one | Independent scaling, deploy and blast radius | Network hops, distributed tracing as a requirement, no cross-service transactions |
| Eight services, not thirty | Manageable operations, fewer distributed failures | Coarser scaling granularity; occasional coordination inside a service |
| Async everything non-essential | Fast, resilient synchronous path | Eventual consistency, idempotency requirements, dead-letter operations |
| Pessimistic locking on booking | No double-booking, ever | Lock contention on hot inventory; some throughput sacrificed for correctness — the right trade |
| Idempotency keys everywhere | Safe retries | Key storage, TTL policy, client discipline |
| SSG/ISR listing pages | Edge-speed first paint at near-zero origin cost | Revalidation machinery; volatile data must be split out into a separate fetch |
| CDN-immutable image derivatives | Enormous bandwidth and latency win | Storage multiplication (~6 widths × 3 formats per photo); a versioning discipline |
| Third-party PSP | Minimal PCI scope, faster to build, safer | Fees; a hard dependency; webhook reconciliation complexity |
| Single write primary (initially) | Simple, correct, easy to reason about | A write ceiling that eventually forces partitioning or sharding |
| Deferring sharding | Avoids years of accidental complexity | A future migration under time pressure if growth outpaces the plan |

Every one of these is a *reversible-at-a-cost* decision made in favour of operational
simplicity and correctness over theoretical maximum scale, which is the right default: the
cost of an unnecessary distributed system is paid every day, and the cost of a deferred one is
paid once.

## 17. What is intentionally NOT implemented in the take-home

Everything in sections 1 and 3–16 above. Concretely, none of the following exists in this
repository, and none of it is stubbed, mocked or partially wired:

**Backend & data** — no server of any kind (no API routes, no server actions, no middleware),
no PostgreSQL or any database, no migrations, no ORM, no read replicas, no connection pool,
no Redis, no OpenSearch, no object storage, no event bus, no workers, no cron.

**Product surface** — no accounts, login, sessions, OIDC or JWTs; no search, filters,
autocomplete or map search; no availability calendar, holds or reservations; no payments,
payouts, refunds or ledger; no review submission (review content is fixture text); no
notifications, email or push; no host console; no i18n or currency conversion; no mobile
breakpoints (the assignment scopes this to desktop).

**Infrastructure & operations** — no CDN configuration, WAF or DNS management; no containers,
orchestrator, autoscaling or load balancer; no CI pipeline, staging environment, canary,
blue-green or automated rollback; no runtime telemetry, tracing, metrics, log aggregation or
alerting; no multi-region anything; no secrets management, since there are no secrets.

**What the take-home does contain**, in full:

- A Next.js 16 App Router application with a single route (`/`), rendering the listing page.
- Nineteen component modules under `src/components/`, split into `layout/`, `listing/`,
  `photo-tour/`, `lightbox/` and `ui/`.
- Two fixture modules — `src/data/listing.ts` (listing copy, host, reviews, amenities) and
  `src/data/photos.ts` (the authoritative 43-photo ordering across 9 categories).
- 43 local `.jpeg` files in `public/images/`, served through `next/image`.
- Overlay state as two `useState` values in `ListingPage.tsx` — deliberately no state library.
- A Playwright visual-regression harness (1440×900, DPR 1, animations disabled) plus
  interaction tests for the Photo Tour and Lightbox.

That is the whole system. **The gap between that list and this document is the point of this
deliverable**, and pretending otherwise would misrepresent the submission.
