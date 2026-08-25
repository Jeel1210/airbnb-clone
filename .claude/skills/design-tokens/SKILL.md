---
name: design-tokens
description: How measured reference values become the project's design tokens — what earns promotion to a token, the naming scheme, the shape of docs/design-tokens.json, and how tokens reach Tailwind v4 and components. Use when adding or changing colours, type, spacing, radii, shadows, or motion values.
---

# Design Tokens

Tokens are the single place a measured value lives. Components reference tokens; they do not
carry measurements of their own.

## Pipeline

```
measured value (reference-analysis)
  -> docs/design-system.md      (candidate + where it was observed)
  -> docs/design-tokens.json    (canonical, named)
  -> src/app/globals.css        (@theme entries for Tailwind v4)
  -> components                 (utility classes only)
```

Nothing skips a stage. A value appearing in a component that is absent from
`design-tokens.json` is either a token that was never registered, or a guess.

## What earns promotion

- A value observed **two or more times** across the reference, or
- a value that is structurally meaningful even if used once (page container width, header
  height, gallery grid gap, overlay backdrop colour).

A genuinely one-off value stays inline in its component, with a comment citing the measurement
it came from.

## Naming

Semantic over literal — `--color-text-primary`, not `--color-gray-900`. Scale steps stay
numeric (`--space-4`, `--text-lg`). Names describe **role**, so a later measurement can change
the value without renaming anything.

## File shape

`docs/design-tokens.json` groups by category, and each entry records its provenance:

```json
{
  "color": {
    "text-primary": { "value": "<measured>", "source": "listing page title, getComputedStyle" }
  },
  "typography": { "...": {} },
  "spacing":    { "...": {} },
  "radius":     { "...": {} },
  "shadow":     { "...": {} },
  "motion":     { "...": {} }
}
```

`source` is mandatory. It is what makes the token auditable and what proves the value was
measured rather than assumed.

## Tailwind v4

This project uses Tailwind v4 — tokens are declared as CSS variables inside `@theme` in
`src/app/globals.css`, which is what generates the utility classes. There is no
`tailwind.config.js` to edit.

## Changing a token

Change it in `design-tokens.json` and `globals.css` together, then re-run visual regression on
every view that uses it. Never patch a mismatch by overriding a token locally in one component.
