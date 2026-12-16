---
name: start-work
description: Start a change on a branch of its own from a fresh `main`: worktree or fork's branch, install, read what the task touches. Use before any change, instead of EnterWorktree or `git switch -c`, or to bring a stale branch up to date. Checking the change is `verify`; opening it, `create-pull-request`.
argument-hint: '[<short-name>]'
---

# Start work

Every change lands through a pull request from a branch made from a freshly fetched `main`
(ADR-0003, the `workflow` rule). This skill gets a session there and loads what the task needs to
know. The SessionStart hook (`.claude/hooks/session-start.mjs`) already warns about the wrong Node
version, a stale install or a checkout behind `main`, and `.claude/hooks/model-window.mjs` about a
model with less than a 1M-token context window; this is the rest.

## 1. Where you are

```sh
git status --short --branch
git remote -v
git worktree list
```

- **Which `main`.** A remote named `upstream` means you're in a fork: `main` is `upstream/main`, and
  you push to `origin`, your fork. Otherwise `main` is `origin/main`. Below, `<main>` is whichever
  applies. The scripts in the skills tell a fork by that remote too, so if `origin` is a fork and
  `upstream` is missing, add it first (`CONTRIBUTING.md`, Set up); the hook warns about it.
- **Already on a branch for this task** (a worktree under `.claude/worktrees/`, or a branch you made
  earlier): skip to section 4, after bringing it up to date (section 2).
- **Uncommitted changes** in the checkout you start from are someone else's work in progress. Never
  stash, reset, clean or switch branches over them; a worktree leaves them where they are.

## 2. Fetch and compare

```sh
git fetch upstream   # in a fork; otherwise: git fetch origin
git rev-list --left-right --count <main>...HEAD   # behind, then ahead
```

On a branch that's behind `<main>`:

- **Not pushed yet:** `git rebase <main>`.
- **Already pushed:** `git merge <main>`. Rebasing a pushed branch needs a force-push, which the
  `workflow` rule forbids.
- **Conflicts:** resolve them as the code is now on `<main>`, then invoke `verify` for
  the files involved.

## 3. A branch of its own

Name it for the change, short and in kebab case (`bar-segment-gaps`), never after a person.

- **In Claude Code, with push access:** the `EnterWorktree` tool with that name. It branches
  `worktree-<name>` from a freshly fetched `origin/main` under `.claude/worktrees/`, unless the
  `worktree.baseRef` setting is `head` (the check below catches that).
- **In a fork:** `EnterWorktree` would branch from your fork's `main`, which may be stale. Make the
  worktree from `upstream/main` instead, then enter it with `EnterWorktree`'s `path`:

  ```sh
  git worktree add --no-track -b <name> .claude/worktrees/<name> upstream/main
  ```

  `--no-track` because the branch would otherwise pull from, and by some settings push to,
  MFDIY's `main`.

- **Without worktrees** (your own clone, with nothing else running in it):
  `git switch --no-track -c <name> <main>`.

Then confirm the branch starts at `<main>`: `git merge-base --is-ancestor <main> HEAD && echo fresh`.

## 4. Install

`npm ci`, in the new worktree (seconds). The hook runs it when `node_modules` is missing. It replaces
`node_modules`, so never while a dev server or Storybook runs from the same checkout. Node's version
is in `.tool-versions`; if another one is running, ask the person to switch before going on.

## 5. Take the issue

Work normally starts from an issue, which its pull request closes (`create-pull-request`). No issue for it?
Invoke `write-issue` with `find "<words>"`, and say so to the person. Then, before building:

- **Assigned to someone else:** it's taken, so ask the person before going on.
- **`Draft`, or `needs decision`:** settle what's open with the person first, and write it in the issue.
- **`Large`, with no sub-issues:** invoke `split-issue` with `<n>`, and take the first piece.
- **Free:** assign it to the person you're working with, then set it `In progress`, in that order, as assigning
  sets `Todo`. A sub-issue's parent becomes `In progress` too, with nobody assigned.

```sh
gh issue edit <n> --add-assignee @me
node .claude/skills/write-issue/scripts/plan.ts <n> --status "In progress"
```

Without push access, comment on the issue that you're taking it, and a code owner does both. If the work stops,
invoke `write-issue` with `<n>` and give the issue back.

## 6. Read before building

- `CLAUDE.md` is the map. Rules load by themselves as you read files: to see which ones a file
  brings, `node .claude/skills/edit-context/scripts/context.ts match <file>`.
- The doc comments of what you'll change: they say why an obvious change fails, and cite the records
  behind it (`ADR-0016`).
- The area's knowledge pages, if it still has any (`docs/knowledge/README.md`), and the ADRs they cite.
- The issue, if the task is one: `gh issue view <n>` for the problem and what success looks like, then
  `gh issue view <n> --comments` for ideas for a fix.
- A task that contradicts a decision is raised before building, not worked around (the
  `contributing` rule). For a change to how something looks or feels, invoke `compare-looks`.

## Before building

- [ ] The issue is assigned and `In progress`, or the person knows there's none.
- [ ] The branch starts at a freshly fetched `<main>`, in a worktree or a fork's branch.
- [ ] Nobody's uncommitted work was touched.
- [ ] `npm ci` ran in this checkout, on the Node version in `.tool-versions`.
- [ ] You've read the comments, records and pages the task touches, and can name the records.

This skill ends here. Each kind of work after it has a skill of its own, invoked when that work begins:

1. Building: the skill for what you build (a widget, a token, a component, a signal), if there is one.
2. What's agreed changed: invoke `edit-context` with `where "<it>"`.
3. Before committing: invoke `verify`.
4. Committing and opening the pull request: invoke `create-pull-request`.
