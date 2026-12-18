#!/usr/bin/env bash
# Auto-save: if there are uncommitted changes and nothing has been touched for
# more than an hour, commit them as a "wip:" checkpoint and push.
#
# Runs from Claude Code hooks (SessionStart + UserPromptSubmit, see
# .claude/settings.json). Anything printed to stdout is shown to Claude, so it
# only prints when it actually did something or needs a human's attention.
#
# Safe by design: never force-pushes, never rewrites history, skips secrets,
# and does nothing mid-merge/rebase or on a detached HEAD.

IDLE_SECONDS="${AUTO_COMMIT_IDLE_SECONDS:-3600}"

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
GIT_DIR="$(git rev-parse --git-dir)"

# Don't touch anything while git is mid-operation or HEAD is detached.
for marker in MERGE_HEAD rebase-merge rebase-apply CHERRY_PICK_HEAD REVERT_HEAD; do
  [ -e "$GIT_DIR/$marker" ] && exit 0
done
git symbolic-ref -q HEAD >/dev/null || exit 0

# Modified + untracked (non-ignored) files. Nothing to do if there are none.
changed=()
while IFS= read -r -d '' f; do changed+=("$f"); done \
  < <(git ls-files -m -o --exclude-standard -z)
deleted_count=$(git ls-files -d | wc -l | tr -d ' ')
[ "${#changed[@]}" -eq 0 ] && [ "$deleted_count" -eq 0 ] && exit 0

mtime() { stat -f %m "$1" 2>/dev/null || stat -c %Y "$1" 2>/dev/null; }

# Newest modification time among the changed files = "last time anyone touched it".
newest=0
for f in "${changed[@]}"; do
  [ -e "$f" ] || continue
  t=$(mtime "$f") || continue
  [ "${t:-0}" -gt "$newest" ] && newest=$t
done

now=$(date +%s)
[ $((now - newest)) -lt "$IDLE_SECONDS" ] && exit 0

# Stage everything except anything that looks like a secret.
git add -A -- . \
  ':(exclude).env' ':(exclude).env.*' ':(exclude)**/.env' ':(exclude)**/.env.*' \
  ':(exclude)*.pem' ':(exclude)*.key' ':(exclude)*.p12' ':(exclude)*credentials*.json' \
  >/dev/null 2>&1

git diff --cached --quiet && exit 0

count=$(git diff --cached --name-only | wc -l | tr -d ' ')
files=$(git diff --cached --name-status | head -30)
if ! git commit -q \
  -m "wip: auto-save $count file(s) after 1h idle" \
  -m "Automatic checkpoint (nothing was touched for over an hour).
$files" >/dev/null 2>&1; then
  echo "[auto-commit] Tried to save uncommitted work but the commit failed. Tell the user and check 'git status'."
  exit 0
fi

echo "[auto-commit] Uncommitted work had been idle for over an hour, so it was saved as a 'wip:' commit ($count file(s))."

# Push so the frontend agent can see it. Never force; never prompt for credentials.
if GIT_TERMINAL_PROMPT=0 git push -q origin HEAD >/dev/null 2>&1; then
  echo "[auto-commit] Pushed to GitHub."
else
  echo "[auto-commit] The commit is saved locally but the push did not go through (offline, no access, or someone else pushed first). Follow the 'push' steps in the version-control skill."
fi
exit 0
