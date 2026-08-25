@AGENTS.md

# Airbnb-Clone Take-Home — Development Rules

Pixel-perfect clone of an Airbnb listing page plus two overlay views, built for the Playpower
Labs take-home assignment. **Desktop only.**

## Sources of truth — in this order

1. **Assignment PDF** — `docs/assignment/` (extraction: `docs/assignment/requirements.md`).
   Determines *what must be built and submitted*. Nothing gets built that this does not require.
2. **Reference website** — https://airbnb-clone-umber-two.vercel.app.
   Determines *how it looks and behaves*.
3. **`docs/`** — the measured record of (2). Implementation reads from here, not from memory.

General knowledge of the real Airbnb is **not** a source. If a feature exists on airbnb.com but
not in the assignment or the reference, it does not get built.

## The twelve rules

1. **Read the docs before touching UI.** `docs/reference-notes.md`, `docs/design-tokens.json`,
   and `docs/design-system.md` come first, every time.
2. **The Assignment PDF is the requirements source.** Scope questions are answered there.
3. **The reference site is the visual and behavioural source of truth.** Layout, spacing,
   typography, colour, interaction, animation, transition.
4. **Never guess a value that can be measured.** Missing value ⇒ measure it with the
   `reference-analyst` agent, or record it as `UNMEASURED`. Never approximate by eye.
5. **Never copy source code from the reference.** No markup, class names, component structure,
   bundles, or source maps. We rebuild from measurements — screenshots, computed styles, and
   observed behaviour only. A lift-and-shift fails the assignment.
6. **Keep the app lean.** No backend, database, auth, payments, booking flow, search
   infrastructure, microservices, or state management library. None are required.
7. **Work phase by phase.** Do what the current phase asks; do not run ahead into the next one.
8. **Verify after implementing.** `npx tsc --noEmit`, `npm run lint`, and visual regression on
   the affected views. Report real results, including failures.
9. **Visual comparisons use a fixed environment:** viewport **1440 × 900**, **DPR 1**, light
   appearance, animations disabled during capture. A diff from any other setup is invalid.
10. **Preserve correct work.** Don't rewrite what already matches; extend it.
11. **Stay in scope.** No opportunistic edits to unrelated files while implementing a phase.
12. **Don't add Airbnb features that aren't in the assignment or reference.**

## The two architectures — never conflate them

| | What it is | Where |
| --- | --- | --- |
| **A. Take-home app** | What is actually built: Next.js frontend, local fixture data, no backend | `docs/application-architecture.md` |
| **B. Production marketplace** | A *hypothetical* diagram deliverable — frontend/backend/storage/search/deployment scaling | `docs/production-architecture.md` |

Never write or imply that anything from **B** is implemented in **A**.

## Stack

Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS v4 · Playwright + pixelmatch for
visual QA. Tailwind v4 has **no `tailwind.config.js`** — tokens are `@theme` entries in
`src/app/globals.css`.

## Sub-agents (`.claude/agents/`)

| Agent | Use for |
| --- | --- |
| `reference-analyst` | Measuring and documenting the reference. The **only** agent that visits it. |
| `component-builder` | Implementing components from documented specs. Never visits the reference. |
| `pixel-comparator` | Screenshot diffing and ranked visual mismatch reports. |
| `accessibility-auditor` | Keyboard, focus, semantics, ARIA, dialog behaviour. |
| `architecture-reviewer` | Over-engineering checks and the production-architecture deliverable. |

## Skills (`.claude/skills/`)

`reference-analysis` · `design-tokens` · `pixel-perfect-ui` · `visual-regression` ·
`component-architecture`

## Prompt log

Every prompt used to build this project is appended verbatim to `PROMPT_LOG.md`. It is a
submission deliverable — never fabricate or back-fill an entry.

## Submission constraints

- **Do not push to a public GitHub repository.**
- Sub-agent and skill config files ship with the submission.
- `PROMPT_LOG.md` and the architecture diagram ship with the submission.
