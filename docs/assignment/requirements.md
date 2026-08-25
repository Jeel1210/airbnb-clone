# Assignment Requirements — extracted from the PDF

Source of truth: [`Playpower Labs Assignment_ Airbnb-Clone App.pdf`](./Playpower%20Labs%20Assignment_%20Airbnb-Clone%20App.pdf)
(3 pages, read in full during Phase 0). This file is a faithful extraction for quick reference —
the PDF governs where the two ever disagree.

## Task

Build a **pixel-perfect clone of an Airbnb listing page** and two overlay views.

Reference application: **https://airbnb-clone-umber-two.vercel.app**

## Required views (3)

| # | View | Requirement |
| --- | --- | --- |
| 1 | **Listing Page** | The full property page. Match layout, spacing, typography, colours, and interactions exactly. |
| 2 | **Photo Tour** | Full-screen photo gallery, opened from **"Show all photos"**. |
| 3 | **Lightbox** | Single-photo viewer, opened from a gallery photo, with prev/next arrows and **keyboard ←/→ navigation**. Match interactions and animations. |

**Desktop only — a mobile version is not required.**

## Tech stack (as permitted by the PDF)

- **Frontend:** React, Next.js, or Angular → *this project uses Next.js + TypeScript + Tailwind CSS*
- **Backend:** Node.js or Java — **optional**; data may be stored in the frontend / browser storage
  → *this project ships no backend; listing data lives as typed local fixtures*
- **Deployment:** Vercel

## Architecture diagram deliverable

Submit a **high-level architecture diagram for a production-scale vacation-rental marketplace**,
showing the scaling strategy for:

- frontend
- backend
- storage
- search
- deployment

Recommended tools: **lucid.app** or **excalidraw**.
This is a **separate, hypothetical deliverable** — not something to build into the clone.

## Evaluation criteria

- **Visual fidelity** — how closely the clone matches the reference.
- **Behavioural parity** — including **animations, transitions, and accessibility**.
- **Modern AI workflow usage** — coding agents, **sub-agents**, **skills**, **prompts**.
- Project structure and code quality.

## Submission requirements

- Include **sub-agent / skill configuration files** in the submission.
- Include a **file containing the prompts** used for AI-assisted development (code *and* the
  architecture diagram) → [`PROMPT_LOG.md`](../../PROMPT_LOG.md).
- Include the architecture diagram.
- **Do not push to a public GitHub repository.**
- **No plagiarised content** / no direct lift-and-shift of the reference implementation.

## How these map to this repository

| Requirement | Where |
| --- | --- |
| Listing Page / Photo Tour / Lightbox | `src/app/`, `src/components/` (Phase 2+) |
| Sub-agent configs | `.claude/agents/` (5 agents) |
| Skill configs | `.claude/skills/` (5 skills) |
| Prompts used | `PROMPT_LOG.md` |
| Production architecture diagram | `docs/production-architecture.md` + exported diagram |
| Reference measurements | `docs/reference-notes.md`, `docs/design-tokens.json` |
| Plagiarism boundary | enforced by `CLAUDE.md` + `reference-analysis` skill |
