---
name: verify
description: Check a change before committing: which checks to run for which change (types, lint, tests, screenshots, context), and how to look at UI, motion and hover yourself. Use before every commit and to see a component's state. A kind of work's own checks: its skill; the PR: `create-pull-request`.
---

# Verify a change

Run only what the change can break, scoped to the workspaces it touches. Don't write throwaway
scripts or install tools: everything needed is in the repository. The one exception is driving your
own Storybook with a real mouse or in full motion (section 4). If something is missing, say so
instead of working around it. Background: ADR-0043 and the testing page (`docs/knowledge/development/testing.md`). A new worktree needs `npm ci` first
(`start-work`). CI (`.github/workflows/ci.yml`) runs every check below on each pull request, every
story's screenshot included; these runs are how you find a problem before it does.

| The change touches                         | Run                                                      |
| ------------------------------------------ | -------------------------------------------------------- |
| Code                                       | Section 1: types, lint, unit tests                       |
| Anything a story renders                   | Section 2: the affected stories                          |
| Motion, hover or press                     | Section 4: your own Storybook                            |
| Rules, skills, docs, or any path they name | `npm run check:context` (also on every commit)           |
| Dependencies or Storybook's version        | [references/dependencies.md](references/dependencies.md) |

## 1. Logic: types, lint, unit tests

- **Types**, per touched workspace: `npm run typecheck -w <workspace>`. It's incremental: a rerun
  takes about a second. The first run in a worktree, and any run after changing `packages/ui`,
  takes ~20 s per package that imports `@mfdiy/ui` (~90 s for the root `npm run typecheck`), so
  only run the root one when a shared package (`schema`, `ui`, `instruments`) changed.
- **Lint**, only changed files: `npx eslint --fix <files>`. The commit hook lints and formats too.
- **Unit tests**: `npm test -w <workspace>`, or `npm test` for the repository (seconds); narrow
  them as in "Choosing what runs" (section 2).

## 2. UI: stories are the tests

Components are driven by props, so every state worth checking is a story. To check a state, find
or write a story for it, never a script that clicks through the app.

- **Test stories** only pin a state worth checking (the palette open with Bar highlighted, a
  widget at its smallest). Tag them `!dev`: hidden in Storybook's sidebar, still tested. Reach the
  state through args where possible; use a `play` function only for what props can't express
  (focus, hover, an open popover, typing).
- **What they do**: every story renders, runs its `play` function and a11y checks, and is
  compared **exactly** with its baseline in `__screenshots__/` next to the story file.
- **Run only what's needed** (see "Choosing what runs" below). By default, while working:
  `npm run test:stories:changed`. Before committing a change to a shared package (`ui`,
  `instruments`, `schema`), run everything: `npm run test:stories`.
- **Opt out** of the screenshot, per story or per file (`meta`), with the `!visual` tag, for
  anything that can't render the same twice. Still tested otherwise.
- **A failing comparison** reports how many pixels differ and writes the new screenshot and a diff
  image (red: changed pixels) to `<workspace>/.vitest/attachments/`; the failure output names
  them. Read both. Unintended: fix the code. Intended: accept with
  `npm run test:stories -w <workspace> -- <path> --update`, then read the new baseline, and list
  in the commit message which stories changed and why.
- **New stories fail their first run**, by design: with no baseline, the comparison writes one to
  `__screenshots__/` and fails with "No existing reference screenshot found; a new one was
  created". Expect one such failure per new visual story (and per story renamed, since the file is
  named after the story), so don't treat them as breakage or rerun the suite hoping they pass. Read
  each new baseline, then run those stories again: they pass against what was written. Always read
  a new baseline before committing it: it's what every future run is held to.
- **Two baselines per story**: `-chromium-darwin` ones made here on macOS, and `-chromium-linux`
  ones that only CI makes ([Testing](../../../docs/knowledge/development/testing.md#screenshots)).
  When CI's `screenshots` job fails, its summary lists the screenshots that are new or differ;
  `npm run screenshots:linux` (`scripts/linux-screenshots.ts`) brings them into the branch. Read each one as you would a local one,
  and commit those you accept beside their macOS ones. Not on macOS: there are no baselines for
  your platform (Windows ones are ignored by git), so CI's are the check, and the pull request says
  the macOS ones still need a code owner's Mac.
- **Looking at something yourself**: write or pick the story, run it, and read its baseline or
  `actual` image. Reviewers check the look in Storybook (`npm run dev -w <workspace>`), so name
  the story to open.

Before writing a `play` function, or when a story fails in a way the code doesn't explain, read
[references/story-pitfalls.md](references/story-pitfalls.md).

### Choosing what runs

The full suites keep growing, so run the smallest set that covers the change. These work for
`npm test` (unit) and `npm run test:stories` alike, per workspace; arguments after `--` go to
Vitest.

| Run                                                   | Command                                                                                   |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Stories affected by uncommitted changes, all packages | `npm run test:stories:changed`                                                            |
| Stories affected by everything on this branch         | `npm run test:stories --workspaces --if-present -- --changed origin/main`                 |
| One package                                           | `npm run test:stories -w @mfdiy/builder`                                                  |
| Files or folders                                      | `npm run test:stories -w @mfdiy/ui -- src/components/Button src/components/Text`          |
| Stories by name                                       | `npm run test:stories -w @mfdiy/builder -- -t "Palette With Bar"`                         |
| List the names to filter on                           | `npx vitest list --project storybook` (in the package folder)                             |
| Unit tests, same way                                  | `npm test -w @mfdiy/schema -- --changed`, `-- src/layoutEditing.test.ts`, `-- -t "grows"` |

- `--changed` follows imports across packages: a change in `ui` runs the builder stories that
  use it too. Changes to `package.json`, the lockfile or a Vitest config make it run everything.
- `-t` matches the full test name, `<file> > <story name>`, so a story name (spaced words, as
  `vitest list` shows it) matches on its own.
- `--update` can be combined with any of these, after them, to accept only the baselines you meant
  to change.

## 3. The context

`npm run check:context` (seconds) checks links, paths, globs, citations and budgets in the rules,
skills and docs (the `edit-context` skill). It runs on every commit, so a rename that breaks a path
a rule names fails there: fix the rule in the same change.

## 4. What stories can't show: motion, hover and press

Story tests run with reduced motion, so they can't show that an animation runs. Storybook's
`userEvent.hover` and `click` dispatch events and never trigger CSS `:hover` or `:active`. Check
these yourself:

1. Start a Storybook of your own on a free port in the background, never 6006–6008, which may be
   someone's own Storybook (never stop those):
   `npm exec -w @mfdiy/instruments -- storybook dev -p 6017 --ci --no-open` (or `@mfdiy/ui`,
   `@mfdiy/builder`).
2. Drive it with a short Playwright script kept outside the repository (the `playwright` package is
   installed). Open the story's iframe, wait for `load`, never `networkidle`, and select elements
   under `#storybook-root`.
3. For motion, open the page with `reducedMotion: 'no-preference'` and sample computed styles over
   time. For hover and press, move a real mouse and read `getComputedStyle` at rest, hovered and
   with the button held.
4. Stop your Storybook by its own process, and say in the commit what you checked. Name the story in
   the pull request, so reviewers can try it themselves.

## Before committing

- [ ] Every check the table above names for this change ran, scoped to the workspaces it touches.
- [ ] Every new or changed baseline was read, and the commit message lists it with why.
- [ ] You've said what ran and the result, in your own words, and any check skipped, with why.
