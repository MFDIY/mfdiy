---
code:
  - packages/config/vitest.ts
  - packages/config/storybook.setup.ts
  - .github/workflows/ci.yml
decisions:
  - ADR-0043
---

# Testing

How MFDIY is tested: stories for anything with a look, run in a real browser and compared with
screenshots committed beside them, and plain unit tests for logic
([ADR-0043](../../adrs/ADR-0043-test-the-ui-through-its-stories-in-a-real-browser-against.md)). Which
checks to run for a change, and how, is the `verify` skill's; the shared setup is in `packages/config`.

## How it works

### Stories are the UI's tests

- **Components stay "stupid"**: driven by props, with few smarts inside, so every state worth checking
  can be a story (the `stories` rule).
- **Every story is a test**, in ui, instruments and the builder: it renders in a real browser and is
  compared with its screenshot.
- **Storybook shows the chrome as the app does**, popups and sheets included, so a screenshot shows
  what a player sees.
- **A state worth checking that nobody needs to browse** gets a test story, hidden from Storybook's
  sidebar (`!dev`) and still tested. Its state comes from props where possible; `play` is for what
  props can't express (focus, hover, an open popup).
- **A hook is tested through a small story that drives it**, in the same browser. Never a simulated DOM
  such as jsdom: it behaves differently from a browser (layout, `:has()`, popovers). If such stories
  ever get awkward, `vitest-browser-react` renders in the same real browser.
- **Logic without a look** gets plain unit tests (`npm test`, in seconds).

### Screenshots

- **Every story has one**, unless it opts out (`!visual`).
- **Baselines are committed beside their stories**, so anyone, and any session, can look at a change
  and its diff, with no service in between.
- **No pixel may differ.** Changing a baseline is a deliberate step, and the commit says which stories
  changed and why.
- **A baseline holds only where it was made.** Each story has two: macOS ones made locally, and Linux
  ones that only CI makes, on x64 in the Playwright container matching the installed version. An ARM
  machine draws stories differently even in that container, so Docker on a Mac can't make them.
- **CI checks every pull request's screenshots** against the Linux baselines. A new or changed one
  fails the run until it's committed to the branch, so a reviewer sees old and new side by side in
  the pull request, and approving it accepts them.

### Storybook is updated through Storybook

Storybook and its addons are updated and added with Storybook's own commands, which run its
migrations, never by editing versions by hand (the `verify` skill's
[dependencies](../../../.claude/skills/verify/references/dependencies.md)).

## Open

- **The macOS baselines of a contributor without a Mac** go stale when their change moves a look;
  who brings them up to date isn't settled.
- **Accessibility**: only ui's stories are checked, and a failure is reported, not failed. A comment in
  `packages/config/vitest.ts` says every story is checked.
- **Type checks** are slow wherever ui changes, as every package checks ui's source; building ui to
  declaration files would end that (issue [#126](https://github.com/MFDIY/mfdiy/issues/126)).
