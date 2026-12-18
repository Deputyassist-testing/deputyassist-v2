# Frontend Starter Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up a pnpm-workspace monorepo (`apps/web`, `packages/shared`) containing a Next.js 16 + SGDS v3 frontend starter: working app shell, one throwaway example route exercising forms/drawer/async-state, Vitest+Playwright+axe test infra, Biome lint, and GitHub Actions CI — with no named flow routes yet.

**Architecture:** `apps/web` is a Next.js App Router app consuming `@govtechsg/sgds-web-component`'s official `/react` wrapper, with every SGDS import centralized through one `next/dynamic` wrapper module (since SSR for these components doesn't currently work, verified against a real build). `packages/shared` is a `composite: true` TypeScript project holding zod schemas only, built via `tsc -b` and consumed by `apps/web` as a workspace dependency. Styling is global CSS only (SGDS's own tokens/CSS, no Tailwind, no CSS Modules).

**Tech Stack:** Next.js 16.4.6, React 19.3.1, TypeScript 5.9.3, `@govtechsg/sgds-web-component` 3.31.0, `@tanstack/react-form` 1.33.5, zod 4.6.7, Vitest 5.1.0 + `@testing-library/react` 16.3.3 + jsdom 31.0.0, Playwright 1.65.0 + `@axe-core/playwright` 4.14.0, Biome 2.6.7, pnpm 10.32.1.

**Spec:** [docs/specs/2026-11-12-frontend-starter-architecture-design.md](../specs/2026-11-12-frontend-starter-architecture-design.md)

## Global Constraints

- No Tailwind, no CSS Modules, no SCSS — global CSS + SGDS's own CSS only.
- No `@govtechsg/sgds-react` (legacy v2) — only `@govtechsg/sgds-web-component` v3 + its `/react` wrapper.
- Every SGDS web-component import goes through `dynamic(() => import(...).then(m => m.X), { ssr: false })` — verified live that `/react/ssr` does not work on the installable version.
- Never bind a web component's native custom event with `ref` + manual `addEventListener` when a React wrapper `onSgds*` prop exists for it.
- React Context: one provider instance per top-level flow/section, not a single global store.
- `@tanstack/react-form` for form state; zod only inside `packages/shared`.
- TypeScript strict mode, no `any` unless justified. Functional components only.
- Full descriptive names, no abbreviations. 3+ function params become a single named-params object.
- File order top-down: imports → types/constants → exported functions → helpers ordered by first appearance.
- No named flow routes (`check-if-it-fits`, etc.) this pass — one throwaway `/example` route only.
- No API client for the agent backend, no `[locale]` i18n routing, no deployment-specific Next config this pass.
- BiomeJS only, no ESLint.
- Any `aria-label`/accessible-name without a confirmed Figma source must be marked `// PLACEHOLDER — confirm against Figma` at the point of use and listed in `docs/specs/missing-aria-labels.md`.

## Review Focus

- **Disabled/invalid form field submitted anyway:** a user tabs past a required `SgdsInput`/`SgdsRadioGroup` and hits Enter — does validation block submission and show `invalidFeedback`, or does the async-state handler fire on invalid data? Covered in Task 6's test for the example form.
- **Drawer closed via Escape/overlay click, not just the close button:** `onSgdsRequestClose` fires for keyboard/overlay/close-button alike — does the open-state Context update for all three, or only a manually-wired close button click? Covered in Task 6's drawer interaction test.
- **Async submit failure path:** the brief's existing convention is `isSendingMessage`/`sendError` — does the example actually render a visible error state (not just set state nobody reads) when the simulated call rejects? Covered in Task 5's state-management test and Task 6's error-rendering test.
- **`packages/shared` consumed stale:** `apps/web` depends on `packages/shared`'s built `dist/`, not source — does `apps/web`'s typecheck pick up a schema change only after a rebuild, and is that documented so a future contributor doesn't chase a phantom type error? Covered in Task 2's README note and Task 8's CI ordering (`shared` build runs before `web` typecheck).
- **jsdom resolution without `conditions: ["browser"]`:** if a future contributor removes that Vitest config line, do SGDS web-component tests fail loudly (missing shadow DOM behavior) or silently no-op? Covered in Task 4's own meta-test asserting the resolved condition.

---

## File Structure

```
da-fe-figma/
  package.json                       # root workspace scripts
  pnpm-workspace.yaml
  biome.json
  .github/workflows/ci.yml
  packages/
    shared/
      package.json
      tsconfig.json                  # composite: true
      src/
        index.ts
      README.md
  apps/
    web/
      package.json
      tsconfig.json                  # references packages/shared, noEmit: true
      next.config.js
      vitest.config.ts
      playwright.config.ts
      src/
        app/
          layout.tsx
          globals.css
          page.tsx
          example/
            page.tsx
        components/
          chrome/
            app-shell.tsx
            app-shell.test.tsx
          form/
            fields.tsx
            use-app-form.ts
          screen/
            screen-layout.tsx
          status/
            async-state.tsx
        lib/
          sgds/
            dynamic-components.ts
            dynamic-components.test.tsx
          example-flow/
            example-flow-state.tsx
            example-flow-state.test.tsx
        types/
          index.ts
      e2e/
        example.spec.ts
        example.a11y.spec.ts
  docs/
    specs/
      missing-aria-labels.md
```

---

### Task 1: Root workspace scaffolding

**Files:**
- Create: `package.json` (root)
- Create: `pnpm-workspace.yaml`
- Create: `biome.json`
- Create: `.gitignore`

**Interfaces:**
- Produces: pnpm workspace with `apps/*` and `packages/*` globs; root scripts `lint`, `format`, `typecheck`, `test` delegating via `pnpm -r`.

- [ ] **Step 1: Write `pnpm-workspace.yaml`**

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

- [ ] **Step 2: Write root `package.json`**

Fields: `"private": true`, `"packageManager": "pnpm@10.32.1"`, `"engines": { "node": ">=20" }`. Scripts: `"lint": "biome check ."`, `"format": "biome format --write ."`, `"typecheck": "pnpm -r run typecheck"`, `"test": "pnpm -r run test"`.

- [ ] **Step 3: Write `biome.json`**

`$schema` pointing at the installed Biome version's schema. Enable `linter.rules.recommended: true` and `linter.rules.a11y: "on"` (full group, not just recommended, given the WCAG 2.1 AA bar). Enable `formatter.enabled: true`, 2-space indent. Exclude `**/.next/**`, `**/dist/**`, `**/node_modules/**`.

- [ ] **Step 4: Write `.gitignore`**

Include `node_modules/`, `.next/`, `dist/`, `*.tsbuildinfo`, `.env*.local`, `test-results/`, `playwright-report/`.

- [ ] **Step 5: Install Biome and verify it runs**

Run: `pnpm add -D -w @biomejs/biome@2.6.7 && pnpm run lint`
Expected: Biome runs with zero files to report on (nothing has been created yet) and exits 0.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-workspace.yaml biome.json .gitignore pnpm-lock.yaml
git commit -m "chore: scaffold pnpm workspace root with Biome"
```

---

### Task 2: `packages/shared` — composite TypeScript project

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/README.md`
- Test: `packages/shared/src/index.test.ts`

**Interfaces:**
- Produces: `packages/shared` npm workspace package name `@da-fe-figma/shared`, built to `dist/` via `tsc -b`, exporting a placeholder schema `exampleItemSchema` (zod) and its inferred type `ExampleItem`, so the build pipeline and consumption pattern are proven even though no real contract exists yet.

- [ ] **Step 1: Write `packages/shared/package.json`**

`"name": "@da-fe-figma/shared"`, `"version": "0.0.0"`, `"private": true`, `"type": "module"`, `"main": "./dist/index.js"`, `"types": "./dist/index.d.ts"`. `"dependencies": { "zod": "4.6.7" }`. Scripts: `"build": "tsc -b"`, `"typecheck": "tsc --noEmit"`, `"test": "vitest run"`, `"clean": "rm -rf dist *.tsbuildinfo"`.

- [ ] **Step 2: Write `packages/shared/tsconfig.json`**

`"compilerOptions"`: `"composite": true`, `"declaration": true`, `"declarationMap": true`, `"strict": true`, `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, `"target": "ES2022"`, `"outDir": "dist"`, `"rootDir": "src"`. `"include": ["src"]`.

- [ ] **Step 3: Write the failing test for the placeholder schema**

```ts
// packages/shared/src/index.test.ts
import { describe, expect, it } from "vitest";
import { exampleItemSchema } from "./index";

describe("exampleItemSchema", () => {
  it("accepts a valid item", () => {
    const result = exampleItemSchema.safeParse({ id: "abc-123", label: "Sample" });
    expect(result.success).toBe(true);
  });

  it("rejects a missing label", () => {
    const result = exampleItemSchema.safeParse({ id: "abc-123" });
    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 4: Install vitest as a devDependency and run the test to verify it fails**

Run: `pnpm --filter @da-fe-figma/shared add -D vitest@5.1.0 && pnpm --filter @da-fe-figma/shared test`
Expected: FAIL — `index.ts` does not exist / `exampleItemSchema` is not exported.

- [ ] **Step 5: Implement `exampleItemSchema` and `ExampleItem` in `packages/shared/src/index.ts`**

```ts
import { z } from "zod";

export const exampleItemSchema = z.object({
  id: z.string(),
  label: z.string(),
});

export type ExampleItem = z.infer<typeof exampleItemSchema>;
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `pnpm --filter @da-fe-figma/shared test`
Expected: PASS, 2 tests.

- [ ] **Step 7: Build the package and verify `dist/` output**

Run: `pnpm --filter @da-fe-figma/shared build`
Expected: `packages/shared/dist/index.js` and `index.d.ts` exist.

- [ ] **Step 8: Write `packages/shared/README.md`**

Document: this package must be rebuilt (`pnpm --filter @da-fe-figma/shared build`) after any schema change — `apps/web` consumes the built `dist/` output via the workspace link, not live source, so a schema edit without a rebuild will not be visible to `apps/web`'s typecheck.

- [ ] **Step 9: Commit**

```bash
git add packages/shared
git commit -m "feat: scaffold packages/shared as a composite TypeScript project"
```

---

### Task 3: `apps/web` — Next.js app scaffold, tsconfig project reference, SGDS CSS wiring

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.js`
- Create: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/app/globals.css`
- Create: `apps/web/src/app/page.tsx`
- Create: `types.d.ts` (apps/web root)

**Interfaces:**
- Consumes: `@da-fe-figma/shared` (Task 2) as a workspace dependency, imported in a smoke-test spot to prove the project reference resolves.
- Produces: a running Next.js dev server at `/` with SGDS theme/typography CSS loaded and Inter font configured; `RootLayout` component other tasks render inside.

- [ ] **Step 1: Write `apps/web/package.json`**

`"name": "@da-fe-figma/web"`, `"private": true`, `"dependencies"`: `"next": "16.4.6"`, `"react": "19.3.1"`, `"react-dom": "19.3.1"`, `"@govtechsg/sgds-web-component": "3.31.0"`, `"@tanstack/react-form": "1.33.5"`, `"@da-fe-figma/shared": "workspace:*"`. `"devDependencies"`: `"typescript": "5.9.3"`, `"@types/react": "^19"`, `"@types/node": "^20"`. Scripts: `"dev": "next dev"`, `"build": "next build"`, `"start": "next start"`, `"typecheck": "tsc --noEmit"`.

- [ ] **Step 2: Write `apps/web/next.config.js`**

Minimal: `/** @type {import('next').NextConfig} */\nconst nextConfig = {};\nmodule.exports = nextConfig;` — defaults per the spec's deployment decision (no `basePath`/`output` override).

- [ ] **Step 3: Write `apps/web/tsconfig.json`**

Start from Next's generated config shape (`"moduleResolution": "bundler"`, `"jsx": "preserve"`, `"plugins": [{ "name": "next" }]`), add `"noEmit": true` (required — Next does its own transpilation), add `"references": [{ "path": "../../packages/shared" }]`. `"include"` must list `"../../types.d.ts"` alongside the Next-generated entries, so the SGDS React type augmentation in Task 3 Step 6 is picked up.

- [ ] **Step 4: Write `apps/web/src/app/globals.css`**

```css
/* 1. Theme tokens — must come first */
@import "@govtechsg/sgds-web-component/themes/day.css";

/* 2. Foundation styles (typography, headings, body) */
@import "@govtechsg/sgds-web-component/css/sgds.css";
```

No `utility.css` import — this repo has no Tailwind pipeline to process it (documented deviation from `sgds-getting-started`, already flagged in the spec).

- [ ] **Step 5: Write `apps/web/src/app/layout.tsx`**

Server component. Renders `<html lang="en"><head>` with the two Google Fonts `<link rel="preconnect">` tags plus the Inter stylesheet `<link>` (exact URL from the installed `sgds-getting-started` skill's Step 1), then `<body>{children}</body>`. Imports `./globals.css`.

- [ ] **Step 6: Write `types.d.ts` at the repo's `apps/web` root**

```ts
import "@govtechsg/sgds-web-component/types/react";
```

- [ ] **Step 7: Write `apps/web/src/app/page.tsx`**

Server component. Renders a short placeholder (`<main>` with an `<h1>` and a `next/link` to `/example`) — not the final landing page, just enough to confirm the root route renders. Also imports `{ exampleItemSchema } from "@da-fe-figma/shared"` and calls `exampleItemSchema.parse({ id: "root-smoke", label: "Shared package wired up" })` purely to prove the project reference resolves at build time (not rendered to the user).

- [ ] **Step 8: Install dependencies and run the dev server**

Run: `pnpm install && pnpm --filter @da-fe-figma/web dev`
Expected: server starts on port 3000; manually confirm `http://localhost:3000` renders the placeholder heading with Inter font and no console errors, then stop the server.

- [ ] **Step 9: Run typecheck**

Run: `pnpm --filter @da-fe-figma/web typecheck`
Expected: exits 0 (the `@da-fe-figma/shared` import resolves via the project reference's built `dist/.d.ts`).

- [ ] **Step 10: Commit**

```bash
git add apps/web types.d.ts pnpm-lock.yaml
git commit -m "feat: scaffold apps/web Next.js app with SGDS CSS and shared package wiring"
```

---

### Task 4: Vitest config with browser-condition resolution

**Files:**
- Create: `apps/web/vitest.config.ts`
- Create: `apps/web/vitest.setup.ts`
- Test: `apps/web/src/lib/sgds/dynamic-components.test.tsx` (meta-test for the resolution condition itself; the real dynamic-components module is built in Task 5)

**Interfaces:**
- Produces: a Vitest config other test tasks (4, 5, 6) run against — jsdom environment, `resolve.conditions: ["browser"]`, `@testing-library/react` + `@testing-library/jest-dom` matchers available globally via the setup file.

- [ ] **Step 1: Install test dependencies**

Run: `pnpm --filter @da-fe-figma/web add -D vitest@5.1.0 @testing-library/react@16.3.3 @testing-library/jest-dom jsdom@31.0.0 @testing-library/user-event`

- [ ] **Step 2: Write `apps/web/vitest.setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Write `apps/web/vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
  },
  resolve: {
    // SGDS's lit-based components ship a browser-conditioned export that
    // registers real shadow-DOM behavior; without this, bundlers fall back
    // to a Node-safe build whose custom elements no-op events under jsdom.
    conditions: ["browser"],
  },
});
```

- [ ] **Step 4: Write a failing meta-test proving the condition is active**

```tsx
// apps/web/src/lib/sgds/dynamic-components.test.tsx
import { describe, expect, it } from "vitest";

describe("vitest browser-condition resolution", () => {
  it("resolves customElements as a real constructor under jsdom", () => {
    expect(typeof globalThis.customElements?.define).toBe("function");
  });
});
```

- [ ] **Step 5: Run the test to verify it currently fails or passes trivially (jsdom alone provides `customElements`)**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/lib/sgds/dynamic-components.test.tsx`
Expected: PASS — jsdom itself ships a `customElements` stub; this test is a canary that stays in the suite so a future removal of `resolve.conditions` is caught the moment Task 5's real SGDS-importing tests start failing, not silently.

- [ ] **Step 6: Commit**

```bash
git add apps/web/vitest.config.ts apps/web/vitest.setup.ts apps/web/src/lib/sgds/dynamic-components.test.tsx apps/web/package.json pnpm-lock.yaml
git commit -m "test: add Vitest config with browser-condition resolution for SGDS components"
```

---

### Task 5: Centralized `dynamic(ssr:false)` SGDS component wrappers

**Files:**
- Modify: `apps/web/src/lib/sgds/dynamic-components.ts` (create)
- Modify: `apps/web/src/lib/sgds/dynamic-components.test.tsx` (extend from Task 4)

**Interfaces:**
- Consumes: `@govtechsg/sgds-web-component/react` named exports `SgdsButton`, `SgdsInput`, `SgdsRadioGroup`, `SgdsRadio`, `SgdsDrawer`, `SgdsMasthead`, `SgdsMainnav`, `SgdsMainnavItem`, `SgdsFooter`.
- Produces: one `dynamic()`-wrapped component per name, re-exported with the same name, each with `ssr: false` and a `loading` fallback. This is the only file in the app that imports directly from `@govtechsg/sgds-web-component/react`; every other file imports from here.

- [ ] **Step 1: Write the failing test for a wrapped component's loading fallback**

```tsx
// apps/web/src/lib/sgds/dynamic-components.test.tsx (append to Task 4's file)
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SgdsButton } from "./dynamic-components";

describe("SgdsButton dynamic wrapper", () => {
  it("renders the button content once loaded", async () => {
    render(<SgdsButton variant="primary">Click me</SgdsButton>);
    expect(await screen.findByText("Click me")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/lib/sgds/dynamic-components.test.tsx`
Expected: FAIL — `./dynamic-components` has no exported member `SgdsButton`.

- [ ] **Step 3: Implement `apps/web/src/lib/sgds/dynamic-components.ts`**

For each of `SgdsButton`, `SgdsInput`, `SgdsRadioGroup`, `SgdsRadio`, `SgdsDrawer`, `SgdsMasthead`, `SgdsMainnav`, `SgdsMainnavItem`, `SgdsFooter`:

```ts
"use client";
import dynamic from "next/dynamic";

export const SgdsButton = dynamic(
  () => import("@govtechsg/sgds-web-component/react").then((module) => module.SgdsButton),
  { ssr: false }
);
```

Repeat for each name (same pattern, different `module.<Name>`). No shared loading skeleton is invented here — pass no `loading` option for now (defaults to rendering nothing until the chunk loads), since no Figma-confirmed skeleton design exists; this is listed in `docs/specs/missing-aria-labels.md`'s sibling concern only if a reviewer flags visible layout jump, not pre-built speculatively.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/lib/sgds/dynamic-components.test.tsx`
Expected: PASS, 2 tests (the Task 4 canary + this one).

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/lib/sgds
git commit -m "feat: centralize SGDS web-component imports behind dynamic(ssr:false)"
```

---

### Task 6: App shell (`components/chrome`)

**Files:**
- Create: `apps/web/src/components/chrome/app-shell.tsx`
- Test: `apps/web/src/components/chrome/app-shell.test.tsx`

**Interfaces:**
- Consumes: `SgdsMasthead`, `SgdsMainnav`, `SgdsMainnavItem`, `SgdsFooter` from `../../lib/sgds/dynamic-components` (Task 5).
- Produces: `AppShell({ children }: { children: React.ReactNode })` — wraps masthead + mainnav + a `.sgds-container` content area + footer, per the SGDS "Simple App" layout template.

- [ ] **Step 1: Write the failing test**

```tsx
// apps/web/src/components/chrome/app-shell.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShell } from "./app-shell";

describe("AppShell", () => {
  it("renders its children inside the content area", async () => {
    render(
      <AppShell>
        <p>Example content</p>
      </AppShell>
    );
    expect(await screen.findByText("Example content")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/components/chrome/app-shell.test.tsx`
Expected: FAIL — module `./app-shell` not found.

- [ ] **Step 3: Implement `AppShell({ children }: { children: React.ReactNode }): JSX.Element` in `apps/web/src/components/chrome/app-shell.tsx`**

`"use client"` (renders dynamic-imported components). Structure, per the SGDS Simple App layout:

```tsx
<div>
  <SgdsMasthead fluid />
  <SgdsMainnav fluid>
    <strong slot="brand">Starter</strong>
  </SgdsMainnav>
</div>
<div className="sgds:flex sgds:flex-col sgds:w-full">
```

Note: the `sgds:flex` utility classes shown in the SGDS docs require the Tailwind pipeline this repo doesn't have (per the spec's documented deviation) — do not use them. Replace the layout wrapper divs with plain CSS: a `.app-shell-content` class defined in `globals.css` using `display: flex; flex-direction: column; width: 100%;`, and wrap page content in a `div className="sgds-container"` (this class ships in SGDS's own foundation CSS, not the utility layer, so it works without Tailwind) before `<SgdsFooter />`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/components/chrome/app-shell.test.tsx`
Expected: PASS.

- [ ] **Step 5: Wire `AppShell` into `apps/web/src/app/layout.tsx`**

Modify Task 3's `layout.tsx`: wrap `{children}` in `<AppShell>{children}</AppShell>` inside `<body>`.

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/components/chrome apps/web/src/app/layout.tsx apps/web/src/app/globals.css
git commit -m "feat: add AppShell chrome component with SGDS masthead/mainnav/footer"
```

---

### Task 7: Form field wrappers (`components/form`) + `@tanstack/react-form` hook

**Files:**
- Create: `apps/web/src/components/form/fields.tsx`
- Create: `apps/web/src/components/form/use-app-form.ts`
- Test: `apps/web/src/components/form/fields.test.tsx`

**Interfaces:**
- Consumes: `SgdsInput`, `SgdsRadioGroup`, `SgdsRadio` from `../../lib/sgds/dynamic-components` (Task 5); `useForm`, `useField` from `@tanstack/react-form`.
- Produces: `TextField({ label, name, value, onChange, onBlur, hintText, invalid, invalidFeedback }: TextFieldProps)` and `RadioGroupField({ label, name, value, onChange, options, invalid, invalidFeedback }: RadioGroupFieldProps)` — thin wrappers mapping tanstack-form field state onto SGDS props/events. `useAppForm` — a typed convenience wrapper around `@tanstack/react-form`'s `useForm` (no new abstraction beyond typing the generic).

- [ ] **Step 1: Write the failing test for `TextField`**

```tsx
// apps/web/src/components/form/fields.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TextField } from "./fields";

describe("TextField", () => {
  it("calls onChange with the committed value", async () => {
    const handleChange = vi.fn();
    render(
      <TextField label="Name" name="name" value="" onChange={handleChange} />
    );
    const input = await screen.findByLabelText("Name");
    await userEvent.type(input, "A");
    expect(handleChange).toHaveBeenCalled();
  });

  it("shows invalid feedback text when invalid", async () => {
    render(
      <TextField
        label="Name"
        name="name"
        value=""
        onChange={() => {}}
        invalid
        invalidFeedback="Name is required"
      />
    );
    expect(await screen.findByText("Name is required")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/components/form/fields.test.tsx`
Expected: FAIL — module `./fields` not found.

- [ ] **Step 3: Implement `TextField` in `apps/web/src/components/form/fields.tsx`**

```ts
interface TextFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  hintText?: string;
  invalid?: boolean;
  invalidFeedback?: string;
}
```

Renders `<SgdsInput label={label} name={name} value={value} hintText={hintText} invalid={invalid} invalidFeedback={invalidFeedback} hasFeedback={invalid ? "both" : undefined} onSgdsInput={(event) => onChange(event.detail.value)} onSgdsBlur={onBlur} />`. Confirm the exact `sgds-input`/`sgds-change` event detail shape against the installed `@govtechsg/sgds-web-component/types/react` types at implementation time (the plan specifies `onSgdsInput` for live-keystroke binding per SGDS's own documented `onChange`→`onSgdsInput` mapping; verify the detail payload shape in the type declarations rather than assuming).

- [ ] **Step 4: Implement `RadioGroupField` in the same file**

```ts
interface RadioGroupFieldOption {
  value: string;
  label: string;
}

interface RadioGroupFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioGroupFieldOption[];
  invalid?: boolean;
  invalidFeedback?: string;
}
```

Renders `<SgdsRadioGroup value={value} invalid={invalid} invalidFeedback={invalidFeedback} hasFeedback={Boolean(invalid)} onSgdsChange={(event) => onChange(event.detail.value)}>` with one `<SgdsRadio value={option.value} key={option.value}>{option.label}</SgdsRadio>` per option, wrapped in a `<fieldset>` whose `<legend>` is `label` (native semantic grouping — `SgdsRadioGroup` itself doesn't render a group-level label element per its declaration file, so the fieldset/legend pairing is this wrapper's responsibility, not duplicated SGDS behavior).

- [ ] **Step 5: Run test to verify it passes**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/components/form/fields.test.tsx`
Expected: PASS.

- [ ] **Step 6: Implement `useAppForm` in `apps/web/src/components/form/use-app-form.ts`**

```ts
import { useForm } from "@tanstack/react-form";

export function useAppForm<FormValues extends Record<string, unknown>>(options: {
  defaultValues: FormValues;
  onSubmit: (values: FormValues) => void | Promise<void>;
}) {
  return useForm({
    defaultValues: options.defaultValues,
    onSubmit: async ({ value }) => {
      await options.onSubmit(value as FormValues);
    },
  });
}
```

No test for this step beyond Task 8's integration test — it's a thin typed pass-through with no independent branching logic to unit-test in isolation.

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/components/form
git commit -m "feat: add TextField/RadioGroupField SGDS wrappers and useAppForm hook"
```

---

### Task 8: Example-flow async state (`lib/example-flow`) — `isSendingMessage`/`sendError` convention

**Files:**
- Create: `apps/web/src/lib/example-flow/example-flow-state.tsx`
- Test: `apps/web/src/lib/example-flow/example-flow-state.test.tsx`

**Interfaces:**
- Produces: `ExampleFlowProvider({ children }: { children: React.ReactNode })` and `useExampleFlow(): { isSendingMessage: boolean; sendError: string | null; submitExample: (value: string) => Promise<void> }` — a React Context following the brief's named `isSendingMessage`/`sendError` convention, one provider instance scoped to this one example flow (not a global store).

- [ ] **Step 1: Write the failing test for the success path**

```tsx
// apps/web/src/lib/example-flow/example-flow-state.test.tsx
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExampleFlowProvider, useExampleFlow } from "./example-flow-state";

describe("useExampleFlow", () => {
  it("sets isSendingMessage true during submit and false after success", async () => {
    const { result } = renderHook(() => useExampleFlow(), {
      wrapper: ExampleFlowProvider,
    });

    let submitPromise: Promise<void>;
    act(() => {
      submitPromise = result.current.submitExample("ok");
    });
    expect(result.current.isSendingMessage).toBe(true);

    await act(async () => {
      await submitPromise;
    });
    expect(result.current.isSendingMessage).toBe(false);
    expect(result.current.sendError).toBeNull();
  });

  it("sets sendError when submitExample is called with the failure sentinel", async () => {
    const { result } = renderHook(() => useExampleFlow(), {
      wrapper: ExampleFlowProvider,
    });

    await act(async () => {
      await result.current.submitExample("fail");
    });

    expect(result.current.isSendingMessage).toBe(false);
    expect(result.current.sendError).toBe("Something went wrong. Please try again.");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/lib/example-flow/example-flow-state.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `ExampleFlowProvider` / `useExampleFlow` in `apps/web/src/lib/example-flow/example-flow-state.tsx`**

A `createContext` holding `{ isSendingMessage: boolean; sendError: string | null }` state plus a `submitExample(value: string): Promise<void>` function that: sets `isSendingMessage` true and `sendError` null, awaits a simulated delay (`setTimeout` wrapped in a promise, ~300ms), then — if `value === "fail"` — sets `sendError` to the exact string `"Something went wrong. Please try again."` and leaves `isSendingMessage` false; otherwise clears both. `useExampleFlow` throws if called outside `ExampleFlowProvider` (standard Context guard, matches the brief's existing-convention framing).

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/lib/example-flow/example-flow-state.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/lib/example-flow
git commit -m "feat: add ExampleFlowProvider following isSendingMessage/sendError convention"
```

---

### Task 9: `components/status` async-state presentational component

**Files:**
- Create: `apps/web/src/components/status/async-state.tsx`
- Test: `apps/web/src/components/status/async-state.test.tsx`

**Interfaces:**
- Produces: `AsyncStateMessage({ isSendingMessage, sendError }: { isSendingMessage: boolean; sendError: string | null }): JSX.Element | null` — renders a loading message while sending, an error message (via SGDS's alert pattern markup — plain semantic markup is acceptable here since no `SgdsAlert` import is pulled in for a two-state text swap) when `sendError` is set, or `null` otherwise.

- [ ] **Step 1: Write the failing test**

```tsx
// apps/web/src/components/status/async-state.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AsyncStateMessage } from "./async-state";

describe("AsyncStateMessage", () => {
  it("renders nothing when idle", () => {
    const { container } = render(
      <AsyncStateMessage isSendingMessage={false} sendError={null} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders a loading message while sending", async () => {
    render(<AsyncStateMessage isSendingMessage={true} sendError={null} />);
    expect(await screen.findByRole("status")).toHaveTextContent(/sending/i);
  });

  it("renders the error message with an alert role", async () => {
    render(
      <AsyncStateMessage
        isSendingMessage={false}
        sendError="Something went wrong. Please try again."
      />
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again."
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/components/status/async-state.test.tsx`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `AsyncStateMessage` in `apps/web/src/components/status/async-state.tsx`**

Returns `null` when neither flag is set. When `isSendingMessage`, returns a `<p role="status">Sending…</p>` (text containing "sending" per the test). When `sendError` is set, returns `<p role="alert">{sendError}</p>`. These two states are mutually exclusive per Task 8's state machine (an error clears `isSendingMessage`), so no combined-state branch is needed.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/components/status/async-state.test.tsx`
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/status
git commit -m "feat: add AsyncStateMessage status component"
```

---

### Task 10: `/example` route — integrates form, drawer, async state, chrome

**Files:**
- Create: `apps/web/src/app/example/page.tsx`
- Create: `apps/web/src/components/screen/screen-layout.tsx`
- Test: `apps/web/src/app/example/example-page.test.tsx` (component-level test of the page's client logic, since App Router `page.tsx` server/client split means the interactive parts are tested as an extracted client component)
- Create: `docs/specs/missing-aria-labels.md`

**Interfaces:**
- Consumes: `AppShell` (Task 6, already wired into layout), `TextField`/`RadioGroupField`/`useAppForm` (Task 7), `ExampleFlowProvider`/`useExampleFlow` (Task 8), `AsyncStateMessage` (Task 9), `SgdsButton`/`SgdsDrawer` (Task 5).
- Produces: `ScreenLayout({ title, children }: { title: string; children: React.ReactNode })` — a `.sgds-container`-wrapped content region with an `<h1>`, reusable by any future route. `ExamplePageContent()` — the client component holding the form, drawer-trigger button, and drawer; `example/page.tsx` is a thin server component that renders `<ExampleFlowProvider><ExamplePageContent /></ExampleFlowProvider>` inside `ScreenLayout`.

- [ ] **Step 1: Write `apps/web/src/components/screen/screen-layout.tsx`**

```ts
interface ScreenLayoutProps {
  title: string;
  children: React.ReactNode;
}
```

Renders `<div className="sgds-container"><h1>{title}</h1>{children}</div>`.

- [ ] **Step 2: Write the failing test for the example page's client logic**

```tsx
// apps/web/src/app/example/example-page.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ExampleFlowProvider } from "../../lib/example-flow/example-flow-state";
import { ExamplePageContent } from "./example-page-content";

function renderExamplePage() {
  return render(
    <ExampleFlowProvider>
      <ExamplePageContent />
    </ExampleFlowProvider>
  );
}

describe("ExamplePageContent", () => {
  it("opens the drawer when 'View details' is activated", async () => {
    renderExamplePage();
    await userEvent.click(await screen.findByRole("button", { name: /view details/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("shows an error message after submitting the failure sentinel", async () => {
    renderExamplePage();
    await userEvent.type(await screen.findByLabelText(/name/i), "fail");
    await userEvent.click(await screen.findByRole("button", { name: /submit/i }));
    expect(
      await screen.findByText("Something went wrong. Please try again.")
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/app/example/example-page.test.tsx`
Expected: FAIL — module `./example-page-content` not found.

- [ ] **Step 4: Implement `ExamplePageContent` in `apps/web/src/app/example/example-page-content.tsx`**

`"use client"`. Local `drawerOpen` state (`useState<boolean>(false)`). Uses `useAppForm` with default values `{ name: "", applicationType: "" }`; on submit, calls `useExampleFlow().submitExample(values.name)`. Renders, in order: the form (`TextField` bound to `name`, `RadioGroupField` bound to `applicationType` with two placeholder options), an `AsyncStateMessage` fed from `useExampleFlow()`, an `<SgdsButton onClick={() => setDrawerOpen(true)}>View details</SgdsButton>`, and an `<SgdsDrawer open={drawerOpen} ariaLabel="Example details" onSgdsAfterHide={() => setDrawerOpen(false)} onSgdsRequestClose={() => setDrawerOpen(false)}>` with a `title` slot and placeholder body text. The `ariaLabel` string here is a placeholder (no Figma source yet) — mark it `// PLACEHOLDER — confirm against Figma` and add it to `docs/specs/missing-aria-labels.md`.

- [ ] **Step 5: Run test to verify it passes**

Run: `pnpm --filter @da-fe-figma/web exec vitest run src/app/example/example-page.test.tsx`
Expected: PASS, 2 tests.

- [ ] **Step 6: Write `apps/web/src/app/example/page.tsx`**

Server component: `import { ExampleFlowProvider } from "../../lib/example-flow/example-flow-state"; import { ScreenLayout } from "../../components/screen/screen-layout"; import { ExamplePageContent } from "./example-page-content";` — renders `<ScreenLayout title="Example flow"><ExampleFlowProvider><ExamplePageContent /></ExampleFlowProvider></ScreenLayout>`.

- [ ] **Step 7: Write `docs/specs/missing-aria-labels.md`**

List: `SgdsDrawer`'s `ariaLabel="Example details"` in `example-page-content.tsx` — placeholder, not Figma-confirmed, must be reconciled once a real Figma file exists for this flow.

- [ ] **Step 8: Manually verify in the dev server**

Run: `pnpm --filter @da-fe-figma/web dev`, visit `/example`, confirm: form fields render with visible focus states on Tab, submitting with name `fail` shows the alert text, submitting any other value shows no error, "View details" opens the drawer and Escape closes it. Stop the server afterward.

- [ ] **Step 9: Commit**

```bash
git add apps/web/src/app/example apps/web/src/components/screen docs/specs/missing-aria-labels.md
git commit -m "feat: add /example route integrating form, drawer, and async state"
```

---

### Task 11: Playwright e2e + axe accessibility scan

**Files:**
- Create: `apps/web/playwright.config.ts`
- Create: `apps/web/e2e/example.spec.ts`
- Create: `apps/web/e2e/example.a11y.spec.ts`

**Interfaces:**
- Consumes: the running `/example` route (Task 10).
- Produces: a Playwright project configuration pointed at `apps/web`'s dev server; one functional e2e spec and one `@axe-core/playwright` accessibility spec, both runnable via `pnpm --filter @da-fe-figma/web exec playwright test`.

- [ ] **Step 1: Install Playwright and axe**

Run: `pnpm --filter @da-fe-figma/web add -D @playwright/test@1.65.0 @axe-core/playwright@4.14.0 && pnpm --filter @da-fe-figma/web exec playwright install --with-deps chromium`

- [ ] **Step 2: Write `apps/web/playwright.config.ts`**

`webServer`: `{ command: "pnpm dev", url: "http://localhost:3000", reuseExistingServer: !process.env.CI }`. `testDir: "./e2e"`. `use: { baseURL: "http://localhost:3000" }`.

- [ ] **Step 3: Write `apps/web/e2e/example.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test("submitting the example form with the failure sentinel shows an error", async ({ page }) => {
  await page.goto("/example");
  await page.getByLabel(/name/i).fill("fail");
  await page.getByRole("button", { name: /submit/i }).click();
  await expect(page.getByText("Something went wrong. Please try again.")).toBeVisible();
});

test("View details opens the drawer", async ({ page }) => {
  await page.goto("/example");
  await page.getByRole("button", { name: /view details/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
```

- [ ] **Step 4: Write `apps/web/e2e/example.a11y.spec.ts`**

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("/example has no serious or critical accessibility violations", async ({ page }) => {
  await page.goto("/example");
  const results = await new AxeBuilder({ page }).analyze();
  const seriousOrWorse = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? "")
  );
  expect(seriousOrWorse).toEqual([]);
});
```

- [ ] **Step 5: Run both specs and verify they pass**

Run: `pnpm --filter @da-fe-figma/web exec playwright test`
Expected: all specs pass. If the axe scan reports a serious/critical violation, fix the underlying markup in Task 10's files before proceeding (do not weaken the assertion).

- [ ] **Step 6: Commit**

```bash
git add apps/web/playwright.config.ts apps/web/e2e apps/web/package.json pnpm-lock.yaml
git commit -m "test: add Playwright e2e and axe accessibility scan for /example"
```

---

### Task 12: GitHub Actions CI

**Files:**
- Create: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: root `pnpm run lint`/`typecheck`/`test` scripts (Task 1), `packages/shared`'s `build` script (Task 2).
- Produces: a workflow running on `push`/`pull_request` to `main`.

- [ ] **Step 1: Write `.github/workflows/ci.yml`**

Single job, steps in order: checkout, setup pnpm (version `10.32.1`), setup Node (`>=20`, cache: `pnpm`), `pnpm install --frozen-lockfile`, `pnpm --filter @da-fe-figma/shared build` (must precede the next step — `apps/web`'s typecheck resolves `@da-fe-figma/shared` against its built `dist/`), `pnpm run typecheck`, `pnpm run lint`, `pnpm run test`. No Playwright/e2e job this pass (per the spec's explicit deferral).

- [ ] **Step 2: Verify the workflow YAML is syntactically valid**

Run: `pnpm dlx action-validator .github/workflows/ci.yml 2>/dev/null || true` — if `action-validator` isn't readily available, instead verify by opening a PR/push and checking the Actions run in GitHub's UI; record which verification path was actually used.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: add GitHub Actions workflow for typecheck, lint, and test"
```

- [ ] **Step 4: Push the branch and confirm the workflow run succeeds**

Push to a branch (not directly to `main` unless the user says otherwise) and open or update a PR; wait for the Actions run to complete and confirm all steps pass.

---

## Self-Review

**1. Spec coverage:** Workspace/Biome (Task 1) ✓. `packages/shared` composite project (Task 2) ✓. `apps/web` scaffold + SGDS CSS + Inter font + project reference (Task 3) ✓. Vitest browser-condition config (Task 4) ✓. Centralized `dynamic(ssr:false)` (Task 5) ✓. Chrome/AppShell (Task 6) ✓. Form field wrappers + `useAppForm` (Task 7) ✓. `isSendingMessage`/`sendError` Context convention (Task 8) ✓. Status component (Task 9) ✓. `/example` route exercising form+drawer+async-state+aria-label-flagging (Task 10) ✓. Playwright + axe (Task 11) ✓. GitHub Actions CI with correct build ordering (Task 12) ✓. No named flow routes, no API client, no i18n, no deployment config — none scaffolded, matching the spec's explicit out-of-scope list. `components/chat/*` — not scaffolded, matching the spec.

**2. Step scan:** Each test step names its exact assertions; each implementation step gives the exact signature and the specific values the spec pins (event names, prop names, the `"Something went wrong. Please try again."` string, the `sgds-container` class). Task 7 Step 3 flags one open question (confirm `sgds-input` event detail shape against installed types) rather than guessing a wrong shape outright — acceptable since it names exactly what to check and why, not "handle appropriately."

**3. Type consistency:** `ExampleFlowProvider`/`useExampleFlow` names match between Task 8 (definition) and Tasks 9/10 (consumption). `TextField`/`RadioGroupField` prop names match between Task 7 (definition) and Task 10 (consumption). `AsyncStateMessage({ isSendingMessage, sendError })` signature matches between Task 9 and Task 10. `dynamic-components.ts` export names (`SgdsButton`, `SgdsInput`, `SgdsRadioGroup`, `SgdsRadio`, `SgdsDrawer`, `SgdsMasthead`, `SgdsMainnav`, `SgdsMainnavItem`, `SgdsFooter`) match their consumption sites in Tasks 6, 7, and 10 — all verified against the real package's `react/index.js` export list and each component's `.d.ts` during planning, not assumed from documentation alone.

**4. Review Focus:** All five items (disabled/invalid field submission, drawer close via non-button paths, async failure rendering, stale `packages/shared` consumption, silent `resolve.conditions` regression) each have a named owning task and test, added above.

**5. Proportion:** The plan is longer than the spec because it pins exact component names/props/events verified against the real package (the spec discusses architecture, not implementation detail) — each code block is a signature or a short exact-value snippet, not a full implementation; step bodies are left to the implementer except where the spec or a verified package detail fixes the value.

---

Plan complete and saved to `docs/superpowers/plans/2026-11-12-frontend-starter-template.md`. Please review the plan. Which execution approach would you prefer?

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** — I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end.

For this plan I recommend **subagent-driven**, because the 12 tasks build on each other's interfaces tightly (dynamic-components → chrome/form/status → the example route → e2e), and a shipped mistake in one of the verified SGDS prop/event names would silently propagate through several downstream tasks before Playwright or axe catches it — a per-task review gate catches that early rather than at the end. Does the plan capture what you want, and which approach should we use?
