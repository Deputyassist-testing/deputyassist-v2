# Frontend Starter Template — Architecture Design

Status: proposed, pending approval
Date: 2026-11-12

## Intent

Stand up a production-quality, reusable Next.js + SGDS frontend starter in this
currently-empty monorepo (`apps/*`, `packages/*`), before any Figma screens exist, so
that real flow sections can be built on top of proven conventions instead of each
inventing its own.

## Corrections to the original brief

Three claims in the original task brief turned out not to hold once checked against
the real published packages and a real build. These change the architecture, so they're
called out up front rather than buried.

### 1. `@govtechsg/sgds-react` is the legacy v2 library — dropped

The brief listed `@govtechsg/sgds-react` and `@govtechsg/sgds-web-component` as two
co-equal component libraries. They are not. `@govtechsg/sgds-react` is SGDS **v2**
(Bootstrap/`react-bootstrap`-based, last published 2025-05-19). This repo's own
installed skill pack ships a dedicated migration skill
(`sgds-migration/reference/from-sgds-react.md`) whose entire purpose is moving teams
*off* `sgds-react` v2 *onto* `sgds-web-component` v3. There is no reason for a brand
new starter to begin on the thing other teams are migrating away from.

**Decision:** `@govtechsg/sgds-react` is not part of this stack. Only
`@govtechsg/sgds-web-component` (v3) + its official `/react` wrapper is used.

### 2. `lit` / `@lit/react` are unavoidable, and that's fine

"Don't use lit/react" was raised as a constraint. Checked against the actual package:
`@govtechsg/sgds-web-component`'s own `package.json` lists `lit`, `@lit/context`, and
`@lit/react` as its **own** `dependencies` (not peer deps) — every one of the 80 React
wrapper files (`react/button/index.js`, `react/input/index.js`, `react/drawer/index.js`,
etc.) calls `createComponent()` from `@lit/react` internally. There is no version of
depending on `@govtechsg/sgds-web-component` where lit isn't in `node_modules`.

**Decision:** confirmed with you — use the official `/react` wrapper per the original
brief. `lit` / `@lit/react` sit as transitive dependencies of that one package; this
repo never adds them as direct dependencies or imports from them itself.

### 3. SSR for SGDS components does not currently work as documented — verified live

The brief already flagged `dynamic(..., { ssr: false })` as necessary and cited the
official docs as contradicting that. Checked both claims directly rather than taking
either on faith:

- The npm **`latest`** tag for `@govtechsg/sgds-web-component` is `3.31.0`. That version
  does not ship a `/react/ssr` export at all — `exports` only has `./react` and
  `./react/*`. Importing `@govtechsg/sgds-web-component/react/ssr` on `3.31.0` throws
  `ERR_MODULE_NOT_FOUND`.
- The `/react/ssr` export *does* exist in the RC builds immediately around `3.31.0`
  (`3.30.1-rc.*`, `3.32.0-rc.*`) — likely a packaging regression in the `3.31.0` release
  specifically.
- Built a real, minimal Next.js 16.4.6 app (Turbopack) and rendered a page using
  `@govtechsg/sgds-web-component/react/ssr` exactly as the official docs
  (`docs/Next.md` in the `GovTechSG/sgds-web-component` repo) show. The production build
  succeeds and prerenders the route as static. But the actual server-rendered HTML is:

  ```html
  <div><sgds-button>Click me</sgds-button><sgds-input></sgds-input></div>
  ```

  No `shadowrootmode`, no `<template>`, no inline `<style>`, no `:host` anywhere in the
  output. `attachShadow`/shadow-DOM logic exists only in the client JS chunk. The "zero
  config SSR, no FOUC" claim in the docs does not hold for the version actually
  installable today.

**Decision:** every SGDS web-component import goes through
`dynamic(() => import(...).then(m => m.X), { ssr: false, loading: () => <Skeleton /> })`
as the brief originally specified. This is centralized in one file (see Risks below) so
it's a single mechanical pattern, not copy-pasted at every call site. Revisit dropping
this once a stable (non-RC) release ships a working `/react/ssr` — re-verify with a real
build before trusting the changelog.

## Note on `flow-spec.json`

An untracked `flow-spec.json` was found sitting in this repo during review — a detailed
functional-flow spec citing real Figma files and marking routes like `/eligibility` and
`/check-if-it-fits/*` as already "implemented." This appears to describe a real
implementation that exists elsewhere (it cites supporting docs — `open-questions.md`,
`docs/form-flow/source.md`, a redesign design doc — that don't exist anywhere in this
repo's single-commit git history). Confirmed with you: it's a reference for a later
phase, not something this pass builds toward. The generic-starter scope below stands
unchanged; `flow-spec.json`'s step/answer shapes are worth revisiting once real route
work starts, but nothing here is scaffolded around them now.

## Agent backend boundary — scoped down

`packages/shared` holds zod schemas only, no API client, no fetch wrapper, no server
actions wired to a real backend. There's no concrete backend contract to integrate with
yet in this pass, so the client-layer plumbing isn't built speculatively. This gets
added once a real schema/contract exists to build it against.

## Deployment, i18n, CI — settled for this pass

- **Deployment target:** `next.config.js` stays at defaults — no `basePath`,
  `assetPrefix`, or `output: "standalone"`. Nothing in this pass depends on the final
  deploy target; revisit when real infra is chosen.
- **i18n:** English-only. Flat `app/` routing, no `[locale]` segment. Revisit if
  multi-language becomes a confirmed requirement.
- **CI:** `.github/workflows/ci.yml` added this pass — runs Biome (lint+format check),
  `tsc --noEmit` per package, and `vitest run` on push/PR. Playwright e2e is not wired
  into CI yet (no real screens to regress against); add it once `/example` or a real
  flow route is stable enough to be worth gating on.

## Stack (versions pinned against the real npm registry today)

| Package | Version | Notes |
|---|---|---|
| `next` | 16.4.6 | App Router |
| `react` / `react-dom` | 19.3.1 | |
| `@govtechsg/sgds-web-component` | 3.31.0 | latest stable (non-RC) |
| `@tanstack/react-form` | 1.33.5 | |
| `zod` | 4.6.7 | `packages/shared` only |
| `typescript` | 5.9.3 | see deviation note below |
| `vitest` | 5.1.0 | |
| `@testing-library/react` | 16.3.3 | |
| `jsdom` | 31.0.0 | |
| `@playwright/test` | 1.65.0 | |
| `@axe-core/playwright` | 4.14.0 | added now per your confirmation |
| `@biomejs/biome` | 2.6.7 | |
| `pnpm` | 10.32.1 | as specified |

**Deviation — TypeScript 5.9.3, not 7.0:** `typescript@7.0.2` is real and is npm's
`latest` tag (a from-scratch Go-native rewrite, ~10x faster compiles per the TS team's
own announcement). It's extremely new — `next` dev snapshots are still landing daily on
the `next` dist-tag post-GA, which signals an actively-moving target. I could not find
project-references/`composite` documentation confirming full parity with the 5.x
behavior this spec depends on, and a brand-new compiler generation is a risky
foundation for a "production-quality starter" meant to be built on for a while. Pinning
to `5.9.3` (last stable 5.x) keeps `composite`/project-references on well-trodden ground;
revisit 7.x once the ecosystem (Next.js's own type-checking pass, editor tooling) has
caught up.

## Monorepo & TypeScript project references

```
da-fe-figma/
  apps/
    web/                      # Next.js app
  packages/
    shared/                   # zod schemas crossing the FE/agent contract boundary
  pnpm-workspace.yaml
  biome.json
  package.json
```

**Why `apps/web` isn't itself `composite: true`:** TypeScript requires every project
listed in a `references` array to be `composite: true` (so its declarations/buildinfo
exist for dependents) — but it explicitly forbids `composite: true` together with
`noEmit: true`, and Next.js requires `noEmit: true` on the app's own tsconfig (Next does
its own transpilation; `tsc` only type-checks). Nothing depends on `apps/web`'s output,
so it doesn't need to be composite — it only needs a `references` entry *pointing at*
`packages/shared`.

- `packages/shared/tsconfig.json` — `composite: true`, `declaration: true`,
  `declarationMap: true`, builds to `dist/` via `tsc -b`. This is the one package that
  needs to be incrementally buildable, since it's the dependency others resolve against.
- `apps/web/tsconfig.json` — Next's generated fields (`moduleResolution: "bundler"`,
  the `next` plugin, etc.) + `noEmit: true` + `"references": [{ "path": "../../packages/shared" }]`.
- No root "solution-style" tsconfig trying to build both in one `tsc -b .` — that would
  require `apps/web` to also be composite, which conflicts with Next's `noEmit`
  requirement. CI/dev type-checking runs per-package instead
  (`pnpm --filter shared build`, `pnpm --filter web exec tsc --noEmit`).
- `apps/web` consumes `packages/shared`'s **built** `dist/` output (via the pnpm
  workspace link), not Next's `transpilePackages` pointing at raw source — the brief
  frames `packages/shared` as a stable contract boundary with the agent backend, which
  argues for a real build artifact over inline transpilation. This means a
  `pnpm --filter shared build` step is needed before `apps/web` picks up schema changes;
  documented in the package's README rather than solved with watch-mode tooling now
  (see Risks).

## `apps/web/src/` structure (generic starter — no named flow routes yet)

Per your call: no `check-if-it-fits` / `fill-in-and-submit` / etc. route folders until
Figma defines real screens. This pass builds the shared skeleton plus **one** throwaway
example route that proves every pattern actually works end to end.

```
apps/web/src/
  app/
    layout.tsx                # root layout: SGDS CSS imports, font, <html lang="en">
    page.tsx                  # minimal placeholder, points devs at /example
    example/
      page.tsx                # throwaway — proves the patterns, delete when real flows land
  components/
    chrome/                   # app-shell, masthead, sidebar-nav, footer — used by every route
    form/                     # fields.tsx, use-app-form.ts (tanstack-form + SGDS field wrappers)
    screen/                   # screen-layout, screen-shell, question-card, step-progress
    status/                   # status-badge, async-state (loading/error presentational bits)
  lib/
    sgds/
      dynamic-components.ts   # the one place dynamic(...,{ssr:false}) wrapping happens
    example-flow/
      example-flow-state.tsx  # React Context demo: isSendingMessage/sendError convention
  types/
    index.ts
```

`components/chat/*` from the brief's illustrative structure is **not** scaffolded —
there's no chat/agent-conversation feature scoped yet, and an empty placeholder
directory is exactly the kind of unnecessary abstraction the brief warns against. It
gets created when a real chat feature is.

### Shared vs. feature-specific (unchanged from your brief)

- **Shared, used by every route:** `components/chrome/*`, `components/form/*`,
  `packages/shared/*`.
- **Ambiguous-but-shared-for-now:** `components/screen/*`, `components/status/*` — specific
  to this app's question/step UI pattern, not generic design-system primitives, so they
  stay out of `packages/shared`.
- **Feature-specific:** everything under `app/<flow-name>/` plus matching
  `lib/<flow-name>/` logic — colocated with its route, not hoisted, until real reuse
  shows up. `lib/example-flow/` follows this rule even though it's throwaway.

## The one example route

`app/example/page.tsx` exists purely to exercise every architectural decision in this
doc against a real build, so the first real flow has working, tested reference code to
copy instead of a blank page:

1. **Chrome** — wrapped in the app shell (masthead + nav + footer), SGDS "simple app"
   layout container.
2. **Form** — one `@tanstack/react-form` form with an `SgdsInput`-backed text field and
   an `SgdsRadioGroup`-backed choice field, via `components/form/fields.tsx` +
   `use-app-form.ts`.
3. **A non-form interactive component** — a "View details" button opens an `SgdsDrawer`.
   This is the one place the brief's specific guidance about looking up a component's
   *own* events applies: `SgdsDrawer` exposes `onSgdsShow` / `onSgdsAfterHide` as React
   props directly (confirmed against the wrapper's `createComponent` event map), so the
   drawer's open state is driven by those, not a manual `ref` + `addEventListener`.
4. **Async state convention** — submitting the example form simulates an async call and
   drives `isSendingMessage` / `sendError` through `lib/example-flow/example-flow-state.tsx`,
   the same convention named in the brief for `application-state.tsx`, so the pattern is
   proven before any real flow needs it.

**Accessible names — flagged, not invented:** there is no Figma file yet, so there are
no confirmed strings to carry verbatim. Every `aria-label`/accessible-name in the example
route is my own placeholder and is marked with a `// PLACEHOLDER — confirm against Figma`
comment at each occurrence, plus listed again in `docs/specs/missing-aria-labels.md`.
This file is the running list to clear once Figma copy is confirmed; nothing here should
be treated as production copy.

## Styling

- `app/globals.css`: SGDS theme import order (`themes/day.css` → `css/sgds.css`), Inter
  font `<link>` setup per `sgds-getting-started`, and only the CSS custom-property
  overrides that are genuinely global (none identified yet — no brand palette or density
  override has been requested, so `globals.css` stays minimal rather than guessing at
  theming nobody asked for).
- No Tailwind. The repo's own `sgds-getting-started` skill assumes a Tailwind pipeline
  for `sgds:` utility classes (`css/utility.css` "must be processed by Tailwind v4"), but
  your brief explicitly rules out Tailwind. **Decision:** skip `css/utility.css` entirely;
  layout/spacing uses SGDS's own component props and CSS custom properties
  (`--sgds-*` tokens) directly in component-colocated styles, not utility classes. This
  is a real, flagged deviation from the installed skill pack's assumption — worth
  knowing if `sgds-*` skills are invoked later and suggest `sgds:` utility classes;
  they won't work without the Tailwind pipeline this repo deliberately doesn't have.
- Component-level visual rules stay colocated with the component (inline styles driven
  by SGDS props/tokens), not a parallel CSS-Modules system.

## Testing

- **Vitest** (`apps/web/vitest.config.ts`): jsdom environment,
  `resolve.conditions: ["browser"]` — required so SGDS's lit-based web components
  resolve their browser-targeted build under jsdom instead of a Node-safe stub that
  no-ops shadow-DOM/event behavior; documented inline with the why, matching this repo's
  existing convention of commenting non-obvious overrides.
- **Playwright** (`apps/web/e2e/`): real-browser e2e + visual/geometry regression against
  Figma references once those exist.
- **`@axe-core/playwright`**: one smoke test against `/example` asserting zero
  serious/critical violations, wired into the same Playwright project rather than a
  separate harness.

## Lint/format

Root `biome.json`: Biome only (no ESLint). `linter.rules.a11y` turned on given the
WCAG 2.1 AA bar — Biome's accessibility lint rules catch some class of mistakes
statically (missing alt text, invalid aria usage) before they reach manual review.

## Risks / things I'm deliberately not building yet

1. **`dynamic(ssr:false)` boilerplate.** Centralized in
   `lib/sgds/dynamic-components.ts` as pre-wrapped exports for only the components
   actually used by the example route (not all ~80 SGDS components speculatively) — DRY
   on the mechanical wrapping, not a premature abstraction over business logic. Each new
   component gets added here on first real use.
2. **`packages/shared` build-step friction.** Needing `pnpm --filter shared build`
   before `apps/web` sees a schema change is manual friction. Not solving it with
   watch-mode/concurrently tooling now — there's no real schema in `packages/shared` yet,
   so the friction doesn't exist in practice until there is. Revisit if it becomes
   annoying.
3. **Component-group sprawl.** `chrome/form/screen/status` is already four groups for a
   repo with one throwaway route. Explicit rule going forward: a new top-level
   `components/` group only gets created once 2+ features actually need it; otherwise
   colocate with the feature route. (`chat/` is the clearest candidate — deliberately
   not created yet.)
4. **Aria-label placeholders.** Called out above — these are not production copy and
   must be reconciled against Figma before any real flow ships.
5. **SGDS SSR gap.** Every interactive SGDS component pays a client-only tax
   (`ssr:false` + a loading skeleton) until SGDS ships a verified-working stable DSD SSR
   release. Acceptable for now; worth monitoring the changelog and re-verifying with a
   real build (not just reading release notes) before removing the workaround.
6. **No Tailwind means no `sgds:` utilities.** Flagged above — if any `sgds-*` skill
   suggests a `sgds:` utility class later, it won't work in this repo without adding the
   Tailwind pipeline, which is explicitly out of scope.

## What's explicitly out of scope for this pass

- Any named flow route (`check-if-it-fits`, etc.) — generic starter only, per your
  decision. `flow-spec.json` is a later-phase reference, not this pass's target.
- `components/chat/*` — no chat feature scoped yet.
- Brand color / dark-mode theming — nothing requested, so `globals.css` doesn't guess.
- Figma-sourced copy/aria-labels — none confirmed yet; placeholders are flagged, not
  invented as final.
- An API client / fetch layer for the agent backend — no real contract to build it
  against yet; `packages/shared` stays schemas-only.
- i18n routing (`[locale]` segments) — English-only for now.
- Deployment-specific Next.js config (`basePath`, `output: "standalone"`) — defaults
  until a real target is chosen.
- Playwright e2e in CI — added once there's a stable screen worth regression-testing.
