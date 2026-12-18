# CLAUDE.md

This repo turns UXD's Figma designs into working prototypes. You'll usually be working directly with a designer, not an engineer — explain things in plain language, and don't assume they can read code or run terminal commands themselves.

## The workflow

Designers follow this loop — know where you fit in it:

1. The designer designs the screen in Figma first (prompting straight to a finished screen tends to produce slop).
2. They give you a link to that artboard/frame. Pull it via the Figma MCP tools — don't ask them to describe it in words.
3. They'll feed you more Figma screens this way to generate subsequent screens faster than you inventing each one from scratch.
4. Once they're reasonably happy with what's in Figma, they'll ask you to code it into the prototype here.
5. After that, they'll go back and forth two ways — tell them to say which they mean if it's unclear: code the change directly, or update the Figma file and have you build from that.
6. Once they're happy with the prototype, keep the code and the Figma file in sync going forward — don't let them drift apart. Call out if a code change should be reflected back in Figma, or vice versa. When the code deliberately differs from Figma (new or reworded copy, an added control, a changed flow), list every changed string as old → new under "Designer to update Figma" in `docs/specs/designer-to-dev-handoff.md`, and tell the designer in your final message that Figma needs updating.

## Saving work (version control) — read the `version-control` skill

Every change a designer makes through you must end up committed **and pushed** — a separate frontend-building agent reads this repo's git history to port the designs into the real product, and it can only see what's pushed. Read `.claude/skills/version-control/SKILL.md` before you finish any piece of work. In short: after a good chunk of changes, ask the designer in plain language whether to save a checkpoint, then commit and push with a descriptive message. Never force-push, never rewrite history, never commit secrets.

If you see an `[auto-commit]` message at the start of a session or prompt, that's `scripts/auto-commit.sh` saving idle work — tell the designer briefly what it did.

**If you are the frontend-building agent** (reading this repo to port its changes elsewhere, not a designer's Claude): don't edit this repo. Follow `.claude/skills/version-control/agent-sync.md` instead.

## What the designer still owes the dev — read `docs/specs/designer-to-dev-handoff.md`

Some behaviour in this prototype is a guess because Figma is silent or the real rule lives outside the design (e.g. which orders to suggest for each answer, how Myinfo prefill works, placeholder links and content). Those are listed in `docs/specs/designer-to-dev-handoff.md` — the things the designer must give the dev.

- Read that file at the start of any session that touches flow logic, prefill, orders, or placeholders.
- When you add a guess, assumption or `PLACEHOLDER` that a dev would need an answer for, add it to that file in the same change.
- Before you ask about a checkpoint (commit/push), briefly remind the designer that the list exists and say whether it has open items, in plain language. Accessible-name-only placeholders still go in `docs/specs/missing-aria-labels.md`.

## First-time setup (when a designer says "set this up")

1. Check `node -v` is 22 or newer and `pnpm -v` works; if not, tell the designer exactly what to install (see README).
2. Run `pnpm install`, then start the preview (see "Running the prototype locally") and give the designer the real URL.
3. Check they can push: `git remote -v` and a dry run such as `git push --dry-run origin HEAD`. If it's denied, tell them to ask the repo owner for collaborator access.
4. Open the page in a browser and confirm it loads before saying it's ready.

## Stack

- Next.js (App Router) in `apps/web`
- `@govtechsg/sgds-web-component` (SGDS v3) for all UI — always use SGDS components, never build custom ones from scratch unless SGDS genuinely has no equivalent
- Shared TypeScript utilities in `packages/shared`
- pnpm workspace, Biome for lint/format, Vitest + Playwright for tests

## Before building anything

Read the relevant SGDS skill first — don't guess at component names, props, or markup. Skills live in `.claude/skills/`:

- `common-pitfalls-of-this-fe-implementation` — **read this one first, every time.** Real mistakes already made once in this repo (wrong component variant, duplicated icons, wrong theme colour, etc.) — catching them here is cheaper than repeating them across every bulk-generated screen.
- `sgds-getting-started` — first stop for any new setup question
- `sgds-components` — every `<sgds-*>` component and its props
- `sgds-blocks` / `sgds-templates` / `sgds-layouts` — ready-made sections and full page layouts
- `sgds-patterns` — typography and text treatments
- `sgds-forms` — validation
- `sgds-theming` — colours, density, dark mode
- `sgds-writing` — copy/tone for labels, errors, tooltips

If the designer shares a Figma file, use the Figma MCP tools to pull the real design (frames, text, spacing) before writing code — don't eyeball a screenshot.

The first time you work with a new Figma file in this repo, run `figma-proxy:create_design_system_rules` against it. This sets up the rules that keep generated code matching this repo's SGDS conventions instead of inventing its own markup — run it once per file, early, before generating screens from it.

## Running the prototype locally

From the repo root:

```bash
pnpm install          # first time only, or after pulling new changes
pnpm --filter @da-fe-figma/web dev
```

Then open **http://localhost:3000** in a browser. Tell the designer to look there — don't just say "it's running."

If port 3000 is already taken, Next.js will pick the next free port and print it in the terminal output — check that output and give the designer the actual URL.

## SGDS components must load client-side only

SGDS web components break under Next.js server-side rendering. Every SGDS component must be imported through `apps/web/src/lib/sgds/dynamic-components.ts`, which wraps each one in `dynamic(() => import(...), { ssr: false })`. Never import `@govtechsg/sgds-web-component/react/*` directly in a page or component — always go through that file, adding a new wrapper there if the component you need isn't in it yet.

## Project layout

```
apps/web/src/
  app/              routes (Next.js App Router — one folder per page)
  components/       shared building blocks (chrome, form fields, status messages)
  lib/              non-visual logic (SGDS wrappers, flow state)
```

`apps/web/src/app/example/` is a working reference screen (form + side drawer + loading/error states) — look here for the pattern to follow on new screens, not to copy verbatim.

## Conventions to follow

- One flow's state lives in its own React Context + hook (see `lib/example-flow/example-flow-state.tsx` for the pattern: `isSendingMessage` / `sendError` naming).
- Every form uses the wrappers in `components/form/` (`TextField`, `RadioGroupField`, `useAppForm`) — don't call `@tanstack/react-form` or SGDS form inputs directly.
- If a design needs an `aria-label` or accessible name that isn't specified anywhere in the Figma file, add a placeholder, mark it with a `// PLACEHOLDER — confirm against Figma` comment, and log it in `docs/specs/missing-aria-labels.md`. Don't silently invent accessibility copy.
- Run `pnpm run lint` and `pnpm run typecheck` before telling a designer a screen is "done."

## Checking in a browser

Always view the actual page at `localhost:3000` after making a change — don't declare a screen finished from reading code alone. Pull a screenshot of the Figma node and a screenshot of the rendered page at the same width, and compare them side by side — matching text content isn't enough; component defaults (badge/alert fill, icon colour, auto-added icons, theme colour) can render differently from the design even when the right component and props look correct on paper. Also click through it (forms, buttons, drawers) to confirm behaviour matches the Figma file's intent. See `common-pitfalls-of-this-fe-implementation` for mismatches already caught this way.
