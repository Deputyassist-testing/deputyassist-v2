---
name: version-control
description: How to save a designer's work in this repo — when to offer a checkpoint, how to commit and push safely, and how the auto-commit hook works. Read before finishing any piece of work in this repo, or whenever the user mentions saving, committing, pushing, checkpoints, GitHub or git. The frontend-building agent should read agent-sync.md in this folder instead.
---

# Saving work in this repo

Designers work through you and mostly don't know git. Handle it for them, in plain language ("save a checkpoint", not "commit"). Everything they make must end up **committed and pushed to `main`**, because a separate frontend-building agent reads the git history to port their designs into the real product. Unpushed work is invisible to it.

This repo is safe to commit to: it contains no secrets and no real data.

## When to offer a checkpoint

Ask once, after a good chunk of work — not after every small edit:

- a screen (or a clear part of one) is built or meaningfully changed
- roughly 5+ files changed, or a distinct task just finished
- before starting something big or risky
- the designer says they're done, or is wrapping up the session

Phrase it simply: *"That screen's looking complete — want me to save a checkpoint so it's backed up and shared with the team?"* If they decline, don't nag again until the next chunk. If they say "just do it" or "save automatically", you can skip asking for the rest of the session.

## How to save (commit + push)

1. `git status` and `git diff --stat` — see what changed. Make sure nothing odd is in there.
2. **Never commit secrets**: `.env*`, `*.pem`, `*.key`, credentials files, tokens. If you see one, leave it out and tell the designer. (`.env*.local` is already gitignored.)
3. Optionally run `pnpm run lint` and `pnpm run typecheck`. Failures don't block a checkpoint — mention them and say the work is saved but not finished.
4. Stage the intended files (`git add <paths>`, or `git add -A` if everything shown is intended) and commit with a message in this format:

   ```
   <type>(<screen or area>): <what changed, in plain words>

   Figma: <link(s) to the frame(s) this came from>
   Changes: <short list — what a developer porting this needs to know>
   Needs attention: <new components, new copy, placeholder aria labels, anything unconfirmed — or "none">
   ```

   Types: `screen` (new/changed screen), `fix`, `style`, `copy`, `chore`, `docs`. The Figma link and the "Needs attention" line matter — the frontend agent uses them to understand intent beyond the raw diff.
5. Push: `git push origin HEAD`.
6. Tell the designer it's saved and shared, in one sentence.

### If the push is rejected

Someone else pushed first. Don't panic and don't force anything:

1. `git pull --rebase origin main`
2. If there are conflicts, open the conflicted files, keep both sides' intent, and finish with `git add <files>` and `git rebase --continue`. If you're not confident, run `git rebase --abort`, tell the designer plainly what's going on, and ask for help — don't guess.
3. `git push origin HEAD`

### If push is denied (permission / auth)

The designer isn't set up with access yet. Keep the local commit, tell them to ask the repo owner for collaborator access on GitHub, and retry later.

## Hard rules

- **Never** `git push --force` / `--force-with-lease`, `git reset --hard`, `git rebase` on commits already pushed, `git commit --amend` on pushed commits, or delete branches/history. If you made a mistake in a pushed commit, add a new commit that fixes it.
- **Never** touch the `frontend-agent-synced` tag. It belongs to the frontend agent and marks how far it has read.
- Only commit in this repo's working tree. Don't create scratch repos or files inside it.
- When testing anything git-related (scripts, hooks), do it in a throwaway clone, never in this repo — and double-check your working directory first.

## Automatic saving of idle work

`scripts/auto-commit.sh` runs from hooks in `.claude/settings.json` at the start of every session and before each prompt. If there are uncommitted changes and nothing has been touched for **more than an hour**, it commits them as `wip: auto-save N file(s) after 1h idle` and pushes. It skips secrets, never force-pushes, and does nothing mid-merge/rebase.

Notes:
- It can only run while Claude Code is open, so "an hour idle" is checked the next time the designer opens Claude or sends a message — not at the exact minute.
- If you see an `[auto-commit]` line, tell the designer briefly what was saved. If it says the push didn't go through, follow the push steps above.
- `wip:` commits are fine to leave as they are; don't rewrite them after they're pushed. The next proper checkpoint commit carries the real description.

## For the frontend-building agent

Don't edit this repo. Read [agent-sync.md](agent-sync.md): it explains how to find what changed since you last read, apply it in the real frontend repo, and record where you got to.
