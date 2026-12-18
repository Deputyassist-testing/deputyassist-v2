# Frontend agent: catching up with design changes

For the agent that ports this prototype's changes into the **separate real frontend repo**. This repo (`da-fe-figma`) is the designers' prototype. It is the **source of intent** — treat it as read-only. You apply changes in the real frontend repo, following *that* repo's conventions.

Designers push commits to `main` here (via Claude). You keep track of how far you've read with a **moving git tag on the remote: `frontend-agent-synced`**. It points at the last commit you fully applied. No state files, no commit noise.

## The procedure (run it unattended)

### 1. Fetch and pin the target

```bash
git fetch origin main
git fetch origin '+refs/tags/frontend-agent-synced:refs/tags/frontend-agent-synced' 2>/dev/null || true
TARGET=$(git rev-parse origin/main)          # pin it: commits that land mid-run wait for next run
LAST=$(git rev-parse -q --verify 'refs/tags/frontend-agent-synced^{commit}' || true)
```

### 2. Decide what to do

- **No tag (`LAST` empty)** — first run. Do a full read of the current prototype (screens under `apps/web/src/app`, shared components, `docs/specs`), reconcile against the real frontend repo, then continue from step 5 to set the tag.
- **`LAST == TARGET`** — nothing new. Stop. Do not move the tag.
- **`LAST` is not an ancestor of `TARGET`** (`git merge-base --is-ancestor $LAST $TARGET` fails) — history was rewritten. **Stop and report to a human.** Don't guess a new baseline.
- Otherwise continue.

### 3. Read what changed

```bash
git log --reverse --format='%h %an %ad%n%B---' $LAST..$TARGET     # intent: messages, Figma links, "Needs attention"
git diff --stat $LAST..$TARGET
git diff $LAST..$TARGET -- apps/web/src packages/shared/src docs flow-spec.json
```

- Commit messages follow `type(area): summary` with `Figma:`, `Changes:` and `Needs attention:` lines. Use them to understand intent; use the diff as ground truth. If a Figma link is given and the diff is ambiguous, pull the frame with the Figma MCP.
- `wip:` commits are automatic idle-saves with no description — they're normal. Judge them by their diff only. You always process the whole `LAST..TARGET` range, so nothing is skipped.
- Usually **ignore**: `pnpm-lock.yaml`, `.claude/**`, `scripts/**`, `README.md`, `CLAUDE.md`, test-only changes, formatting-only changes. Don't port prototype scaffolding (mock flow state, the `/example` route).
- Prototype state is mocked. Port the **UI, copy, layout, validation and flow**, and wire to the real frontend's data layer — don't copy mock state.
- Check `docs/specs/missing-aria-labels.md`: entries there are unconfirmed placeholders (also marked `// PLACEHOLDER — confirm against Figma`). Port them if needed but flag them in your report; don't present them as confirmed.

### 4. Apply in the real frontend repo

Make the changes there, using its components, tokens, tests and lint rules. Run its lint, typecheck and tests. If anything fails and you can't fix it, **go to step 6** — do not move the tag.

### 5. Record progress — only after step 4 fully succeeded

```bash
git tag -f frontend-agent-synced $TARGET
git push -f origin refs/tags/frontend-agent-synced
```

Force-pushing **this one tag** is intended and the only force-push allowed. Never force-push a branch. If you lack push access to this repo, store `TARGET` in your own persistent memory instead and tell a human the tag couldn't be moved.

### 6. Report

Give a short summary: range processed (`LAST..TARGET`, with commit count), what you changed in the real repo, anything skipped and why, and any placeholders or `Needs attention` items a human must confirm. On failure, say what failed and that the tag was **not** moved, so the next run retries the same range.

## Why it's built this way

- The tag moves only after success, so a failed run is retried from the same point — no lost changes.
- Pinning `TARGET` means a designer pushing mid-run can't cause a half-applied range.
- It's a range diff, so it doesn't matter how many commits (or `wip:` autosaves) landed in between.
