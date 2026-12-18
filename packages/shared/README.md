# @da-fe-figma/shared

Shared TypeScript types and zod schemas for the workspace. Currently holds a
placeholder schema (`exampleItemSchema` / `ExampleItem`) that proves the build and
consumption pipeline; real contracts will replace it.

## Rebuild after any schema change

This package is a TypeScript composite project. `apps/web` consumes the **built**
`dist/` output (via the workspace link and `main`/`types`), not the live `src/`.

After editing anything in `src/`, rebuild before running `apps/web`'s typecheck:

```sh
pnpm --filter @da-fe-figma/shared build
```

A schema edit without a rebuild will not be visible to `apps/web`, and its typecheck
will still see the old types.

## Scripts

- `build` — `tsc -b`, emits `dist/` (JS, `.d.ts`, declaration maps)
- `typecheck` — `tsc --noEmit`
- `test` — `vitest run`
- `clean` — removes `dist/` and `*.tsbuildinfo`
