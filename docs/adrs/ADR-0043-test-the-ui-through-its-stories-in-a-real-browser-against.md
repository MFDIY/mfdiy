# ADR-0043: Test the UI through its stories in a real browser, against screenshots committed beside them

Date: 2026-12-11
Knowledge: [Testing](../knowledge/development/testing.md)

## Status

Accepted

## Context

MFDIY's UI is three packages of components (ui, instruments and the builder), changed several times a
day, mostly by Claude Code sessions. A change to a shared component, a token or a theme can break a look
far from where the change was made, and a reviewer looking at the builder easily misses a regression in
a widget. Every session also used to build its own way of checking a change (installing Playwright,
writing click-through scripts), which was slow and thrown away each time. The checks must run locally,
in seconds, and their results must be readable by anyone working in the repository, sessions included.

### Approach 1: Chromatic

Run the stories in Chromatic's cloud and review the visual changes there. It's the usual tool, but
cloud-only: the free plan's 5,000 snapshots a month would last about 12 builds once stories are shot in
two themes and three sizes, and sessions can't see its diffs.

### Approach 2: Component tests in a simulated DOM

Test components and hooks with React Testing Library in jsdom. Fast and common, but a simulated DOM
behaves differently from a browser (layout, `:has()`, popovers), so it passes what a browser breaks,
and it checks no looks at all.

### Approach 3: Stories as tests, in a real browser, against committed screenshots

Run every story as a test with Storybook's Vitest addon in Chromium, and compare it with a baseline
screenshot committed beside the story, exactly.

## Decision

Approach 3. The stories already exist to develop and judge the look, so testing through them costs no
extra code, and the diffs stay in the repository where anyone can read them.

- Components stay driven by props, so every state worth checking can be a story; hooks are tested
  through stories that drive them.
- No pixel may differ from the baseline; changing one is a deliberate step, explained in the commit.
- Logic without a look gets plain unit tests.

**Exceptions:**

- Running the screenshots in CI: later, with baselines made on Linux in a pinned container.

## Consequences

**Benefits**

- A change anywhere shows up in the screenshot of every story it affects.
- Stories are the documentation, the place looks are judged, and the tests, in one.
- No service, no quota, and diffs any session can read.

**Disadvantages**

- Baselines hold only on the platform that made them (macOS today). _Mitigation:_ Linux baselines in a
  container, when CI comes.
- Exact comparison fails on any change, wanted or not. _Mitigation:_ run only the stories a change
  affects, and update their baselines on purpose.
- A browser is slower than a simulated DOM. _Mitigation:_ the whole set runs in seconds, and unit tests
  run without it.
