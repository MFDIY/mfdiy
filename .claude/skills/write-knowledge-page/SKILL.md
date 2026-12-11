---
name: write-knowledge-page
description: Write or update a knowledge page in `docs/knowledge/`: how a part of MFDIY works now, what's on trial, what's open. Use when behaviour changes, instead of status notes in `CLAUDE.md`, a rule or a record. Why it was decided: `write-adr`; checking pages against code: `detect-drift`.
argument-hint: '[<area>/<topic> | update <page>]'
---

# Write a knowledge page

A knowledge page describes one part of MFDIY as it is **now**: the Bar, the theme contract, the
properties panel, the bridge's protocol. It's what Claude reads before changing that part, so it says
what must stay true and points at the code for everything else. Pages change whenever the behaviour
does, in the same pull request. Why a choice was made belongs in an ADR (`write-adr`), which the page
links to. The split is recorded in ADR-0001 and ADR-0002.

## Where pages live

`docs/knowledge/<area>/<topic>.md`, with `docs/knowledge/README.md` listing every area and page. The
folders are the source of truth for which areas exist; add an area only when a page fits none of them.
One page per thing a player or a developer would name; when a page outgrows its budget, split it by
sub-topic and link the parts from a short overview page.

## Before writing

- **Read the page if it exists, and the ADRs it links.** A change that contradicts **How it works** is a
  new decision: agree it, record it with `write-adr`, then update the page. A refinement within what's
  decided (a new option, a fixed edge case) only updates the page.
- **Read the code the page covers**, so it describes what is built rather than what was planned. When
  the two disagree, say so to the person instead of picking one.
- During the migration (`docs/plans/ai-first.md`), the area's legacy records in `docs/decisions/` and
  `docs/knowledge/_inbox.md` are the sources; `write-adr`'s `references/legacy-redirect.md` says how an
  area moves.

## The shape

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
- **How it works**: the behaviour as built and agreed. Everything here is settled: it changes only with
  the maintainer, in a PR that updates this page. Group it under `###` headings by sub-topic.
- **On trial**: built, but not yet confirmed by the maintainer (on a real device, by feel). Say what
  would confirm it.
- **Open**: what isn't decided: questions, and wants agreed but not yet designed. Link an issue when
  there is one.

Leave out **On trial** or **Open** when empty. Don't add other `##` sections.

## Writing

- **Present tense, what's true now.** No history, dates or "the maintainer said"; git holds those. If a
  past alternative matters to the architecture, it's in the ADR.
- **Design lives here, with its guards.** Looks, motion, layout and tuned values are recorded on the
  page, not in ADRs (`write-adr`), as they keep changing. Where an obvious change was tried and fails,
  say why in a few present-tense words, so nobody tries it again: "a mask, as a CSS blur filter blurs
  every way". Leave out the rest of how a design was chosen.
- **States by meaning, never by hue.** Warning, critical, lit, accent: every colour on an MFD is a
  theme's choice. Name a standard theme's hue only when describing that theme.
- **Point at the source of truth; don't copy it.** Name the constant, token, schema or story that holds
  a value (`TRANSITION_MS`, `bar.track.tint`, `Primitives/Bar` → Collapsing) instead of restating the
  value, unless the value is the behaviour ("a new widget is 5 × 3 cells"). Never list what code
  enumerates (every token, every signal): link the file.
- **Behaviour first, mechanism second.** Lead with what a player sees and does; name the hook or file
  that does it after.
- **The player's words.** Anything a player reads uses the glossary (legacy 0025 until it moves). Plain
  words, short sentences, British spelling, units as the code rules write them (`4 s`, `25%`).
- **About 1,200 words at most.** Past that, split the page.

## After writing

- [ ] `docs/knowledge/README.md` lists the page.
- [ ] Every ADR the page cites links back to it on its Knowledge line (only that line may change in a
      merged record).
- [ ] Every path under `code` exists, and every link resolves.
- [ ] `npx prettier --write` on the files you wrote.
