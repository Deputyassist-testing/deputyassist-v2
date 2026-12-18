# DeputyAssist · Get the medical report · A/B test (unmoderated UT)

Copy of `lchen7809/da-fe-figma`, made on 18 Dec 2026 for the unmoderated A/B
test of the medical report flow.

## Links for participants

After the GitHub Pages deploy (Settings → Pages → Source: GitHub Actions):

- Version A, current layout: `https://<owner>.github.io/da-ut-medical-report-v2/ut/a/`
- Version B, Option B2: `https://<owner>.github.io/da-ut-medical-report-v2/ut/b/`

Each link starts fresh. The index page (`/`) lists both, for the team only.

## Build

```bash
pnpm install
NEXT_PUBLIC_BASE_PATH=/da-ut-medical-report-v2 pnpm --filter @da-fe-figma/web build
# static site in apps/web/out
```

Local preview without a base path: `pnpm --filter @da-fe-figma/web dev`.

Guesses and open points: `docs/specs/designer-to-dev-handoff.md`, section
"18 Dec 2026 · UT build".
