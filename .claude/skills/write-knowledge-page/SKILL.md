---
name: write-knowledge-page
description: Write or update a knowledge page in `docs/knowledge/`: what the code can't say about a part (agreed behaviour, guards, design, what's on trial or open). Use when those change, or a page holds mechanism. Why: `write-adr`; work to do: `track-work`; checking pages against code: `detect-drift`.
argument-hint: '[<area>/<topic> | update <page>]'
---

# Write a knowledge page

A knowledge page holds what a session needs before changing one part of MFDIY (the Bar, the theme
contract, the properties panel, the bridge's protocol) and **can't learn from the code**: what was
agreed, what mustn't be "fixed", and what isn't settled. The code is the only description of how it's
built. Pages change whenever the agreed behaviour does, in the same pull request. Why a choice was
made belongs in an ADR (`write-adr`), which the page links to. The split is recorded in ADR-0001,
ADR-0002 and ADR-0044.

## 1. Where pages live

`docs/knowledge/<area>/<topic>.md`, with `docs/knowledge/README.md` listing every area and page. The
folders are the source of truth for which areas exist; add an area only when a page fits none of them.
One page per thing a player or a developer would name; when a page outgrows its budget, split it by
sub-topic and link the parts from a short overview page.

## 2. What goes on a page

Only what the code can't say:

- **Agreed behaviour, as a player or a developer meets it:** what they see and do, and what must stay
  true ("displays always show the saved version"; "the app never depends on a game's adapter"). It's
  the yardstick for the code: when the two disagree, one of them is a bug, so ask which.
- **Guards:** an obvious change that was tried, or would fail, and why, in a few words, so nobody
  "fixes" it: "the video covers the whole viewport, as Chrome ignores a small one". The reason comes
  from a source (a record, a code comment, the person); when none gives one, state the guard alone.
- **Design:** looks, motion, layout and wording that were chosen, which change too often for an ADR.
  The chosen thing, not the value that tunes it (that's in the code).
- **Status:** what's built but not yet confirmed (On trial), and what's agreed but not built or not
  decided (Open), each linking its issue when there is one.

**Never mechanism**: how the code does it. No walkthrough of files or functions, no order of steps or
messages, no defaults, limits, timings, flags, folder layouts or lists the code enumerates, and no
statuses or wording the code already holds. Name an entry point once, where a reader starts
(`TelemetryStore`, `routes/profile.tsx`), and stop there. **The test for every sentence:** would it
still be true after a rewrite that keeps the behaviour? If not, it's mechanism and will drift: leave it
to the code, or turn it into a test or a code comment beside it.

## 3. Before writing

- **Read the page if it exists, and the ADRs it links.** A change that contradicts **How it works** is a
  new decision: agree it, record it with `write-adr`, then update the page. A refinement within what's
  decided (a new option, a fixed edge case) only updates the page.
- **Read the code the page covers**, so it describes what is built rather than what was planned. When
  the two disagree, say so to the person instead of picking one.
- A legacy record in `docs/decisions/` is a redirect: its full text, one link away, is a source for
  what was settled; `write-adr`'s `references/legacy-redirect.md` says how a record was moved.

## 4. The shape

```markdown
---
code:
  - packages/instruments/src/primitives/bar/
  - packages/instruments/src/widgets/bar/
decisions:
  - ADR-0012
  - ADR-0013
---

# The Bar

One paragraph: what it is, what it's for, and where to see it (`Primitives/Bar` in Storybook).

## How it works

## On trial

## Open
```

- **`code`**: the folders or files the page describes. Drift checks and path-scoped rules use it, so
  keep it exact.
- **`decisions`**: the ADRs behind the page.
- **How it works**: the agreed behaviour, its guards and its design, never mechanism (above).
  Everything here is settled: it changes only with a code owner, in a PR that updates this page. Group
  it under `###` headings by sub-topic. Other pages and the legacy redirects link to these headings:
  renaming or removing one means fixing every link to it (`npm run check:context` lists them).
- **On trial**: built, but not yet confirmed by the maintainer (on a real device, by feel). Say what
  would confirm it. List only what a source says is waiting; never add a check of your own.
- **Open**: what isn't decided: questions, and wants agreed but not yet designed. Link an issue when
  there is one.

Leave out **On trial** or **Open** when empty. Don't add other `##` sections.

## 5. Writing

- **Present tense, what's true now.** No history, dates or "the maintainer said"; git holds those. If a
  past alternative matters to the architecture, it's in the ADR.
- **Design lives here, with its guards.** Looks, motion and layout are recorded on the page, not in
  ADRs (`write-adr`), as they keep changing. Where an obvious change was tried and fails, say why in a
  few present-tense words, so nobody tries it again: "a mask, as a CSS blur filter blurs every way".
  Leave out the rest of how a design was chosen.
- **States by meaning, never by hue.** Warning, critical, lit, accent: every colour on an MFD is a
  theme's choice. Name a standard theme's hue only when describing that theme.
- **Point at the source of truth; don't copy it.** A value belongs on a page only when the value is the
  agreed behaviour ("a new widget is 5 × 3 cells"); otherwise leave it out, or name the token or story
  a reader would look at (`bar.track.tint`, `Primitives/Bar` → Collapsing). Never list what code
  enumerates (every token, every signal, every message).
- **The player's words.** Anything a player reads uses the glossary (`docs/knowledge/design/glossary.md`). Plain
  words, short sentences, British spelling, units as the code rules write them (`4 s`, `25%`).
- **About 800 words at most**, most far fewer. A longer page is usually holding mechanism; cut that
  before splitting it.

## After writing

- [ ] Every sentence passes the test in step 2: no mechanism is left.
- [ ] `docs/knowledge/README.md` lists the page.
- [ ] Every ADR the page cites links back to it on its Knowledge line (only that line may change in a
      merged record).
- [ ] Every path under `code` exists, and every link resolves.
- [ ] `npx prettier --write` on the files you wrote.
