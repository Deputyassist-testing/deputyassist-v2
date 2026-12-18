# da-fe-figma
DeputyAssist Frontend Figma Claude Codebase

A starter repo for turning Figma designs into working prototypes with Claude, using SGDS (Singapore Government Design System) components.

## What this is for

If you're a designer with a Figma file and you want a real, clickable prototype — not just a static mockup — this repo is the starting point. Hand Claude the Figma mcp tool, tell it to read your Figma screens via the screen's direct URL, and it builds the screens using SGDS components, so the result looks and behaves like a real government digital service.

## First-time setup (about 10 minutes)

You only do this once per computer. You don't need to be comfortable with code — Claude does most of it for you.

**1. Install the tools** (Mac shown; ask in Slack if you're on Windows)

- **Node.js 22 or newer** — download from [nodejs.org](https://nodejs.org) (pick "LTS"). Check with `node -v`.
- **pnpm** — after Node is installed, run `npm install -g pnpm` in Terminal.
- **Git** — on a Mac, typing `git --version` in Terminal will offer to install it if it's missing.
- **Claude Code** — follow the [Claude Code install guide](https://docs.claude.com/en/docs/claude-code). The VS Code extension works too.

**2. Get access to the repo**

Ask the repo owner to add your GitHub account as a collaborator, and make sure you're signed in to GitHub on your computer. You need this so your saved work can be shared (see "Saving your work" below).

**3. Connect Figma to Claude**

Connect the Figma MCP to Claude Code — see Slack for instructions.

**4. Download the repo and open it in Claude**

```bash
git clone https://github.com/lchen7809/da-fe-figma.git
cd da-fe-figma
claude
```

If Claude asks whether you trust this project's settings, say yes — they're what let it save your work automatically (explained below).

**5. Ask Claude to set it up**

Just say:

> Set this repo up and start the preview.

Claude will install everything, start the local preview, and give you a link — normally **http://localhost:3000**. Open it in your browser. If you can see the page, you're done.

<details>
<summary>Doing it by hand instead</summary>

From the repo folder, in Terminal:

```bash
pnpm install
pnpm --filter @da-fe-figma/web dev
```

Then open http://localhost:3000. If that port is busy, the Terminal output will show the real one.
</details>

### If something goes wrong

| What you see | What it means | Fix |
|---|---|---|
| `Can't resolve '@da-fe-figma/shared'` | A shared piece of the project hasn't been built yet | Stop the preview (Ctrl+C) and start it again — it builds automatically. Or ask Claude to fix it. |
| `command not found: pnpm` | pnpm isn't installed | `npm install -g pnpm` |
| `command not found: node`, or an "unsupported engine" message | Node is missing or too old | Install Node 22 or newer |
| `Port 3000 is in use` | Another app is using it | Use the link Next.js prints instead (e.g. `localhost:3001`), or ask Claude |
| Push or "permission denied" errors when saving | You don't have access to the repo yet | Ask the repo owner to add you as a collaborator |

Not on the list? Paste the error to Claude and ask it to fix it.

## How to use it

0. First, ensure you have Figma MCP connected to your Claude Code — see Slack for instructions.
1. Design the screen in Figma first. Going straight from a text prompt to a finished screen usually looks off — designing it yourself first gives Claude something solid to build from.
2. Open this repo in Claude Code and give it the link to that Figma screen (copy link to the artboard/frame). Claude reads **`CLAUDE.md`** for how to work in this repo — make sure Claude has read it before starting.
3. Keep designing screens in Figma and feeding Claude the links — this is faster than asking Claude to invent each new screen from scratch.
4. Once you're happy with how the screens look in Figma, ask Claude to code it into a real prototype. Ask it to start the local preview so you can see it live in your browser as it's built.
5. From here, go either way depending on what's faster: ask Claude to change the code directly, or ask it to update the Figma design and then build from that.
6. Once you're happy with the prototype, ask Claude to keep the code and the Figma file in sync, so they don't drift apart.

## Saving your work

Claude handles this for you — you never need to type a git command.

- **After a good chunk of work** (a screen finished, a handful of files changed), Claude will ask *"Want me to save a checkpoint?"* Say yes and it saves the work with a clear description and shares it to GitHub.
- **If you forget:** if you leave unsaved changes alone for more than an hour, they're saved automatically the next time you open Claude or send it a message. These show up as `wip:` entries — that's normal.
- **Why it matters:** the team's frontend-building agent reads these saved checkpoints to pick up your design changes and build them into the real product. Work that isn't saved and shared can't be picked up.
- **Safe to try things:** saving never overwrites anyone else's work, and Claude never deletes history.

The detailed rules Claude follows live in `.claude/skills/version-control/`.

## What's inside (just for reference)

- A working example page at `/example` showing a form, a side panel, and loading/error states — a reference for what a finished screen looks like.
- The SGDS component library already installed and ready to use.
- Claude skills (`.claude/skills/`) that teach Claude how to use SGDS components, layouts, and writing style correctly — and how to save your work (`version-control`).
- `scripts/auto-commit.sh` — the small script behind the automatic "unsaved for an hour" save.
