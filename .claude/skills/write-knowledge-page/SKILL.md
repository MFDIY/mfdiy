---
name: write-knowledge-page
description: Update a knowledge page in `docs/knowledge/` where an area still has them, write a design page (what the code can't say), or retire an area's pages. Use before changing even a sentence of one. Why: `write-adr`; work to do: `write-issue`; checking pages against code: `detect-drift`.
argument-hint: '[<area>/<topic> | update <page> | retire <area>]'
---

# Write a knowledge page

A knowledge page holds what a session needs before changing one part of MFDIY (the theme
contract, the properties panel, the bridge's protocol) and **can't learn from the code**: what was
agreed and what mustn't be "fixed". The code is the only description of how it's
built. Pages change whenever the agreed behaviour does, in the same pull request. Why a choice was
made belongs in an ADR (`write-adr`), which the page links to. The split is recorded in ADR-0001,
ADR-0002 and ADR-0050.

**Pages are being retired, one area at a time (ADR-0050).** Update a page that's still there; never add one,
outside `docs/knowledge/design/`. For an area with no pages, invoke `edit-context` with
`where "<what's agreed>"`. Retiring an area (`retire <area>`) is step 6 alone, then the checklist.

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
- **Never open work:** what's not built, not decided or waiting to be tried is an issue (`write-issue`).
  Some pages still have **On trial** and **Open** sections: add nothing to them, and when an item is done
  or has an issue, take it out.

**Never mechanism**: how the code does it. No walkthrough of files or functions, no order of steps or
messages, no defaults, limits, timings, flags, folder layouts or lists the code enumerates, and no
statuses or wording the code already holds. Name an entry point once, where a reader starts
(`TelemetryStore`, `routes/profile.tsx`), and stop there. **The test for every sentence:** would it
still be true after a rewrite that keeps the behaviour? If not, it's mechanism and will drift: leave it
to the code, or turn it into a test or a code comment beside it.

## 3. Before writing

- **Read the page if it exists, and the ADRs it links.** A change that contradicts **How it works** is a
  new decision: agree it, invoke `write-adr` with `new "<decision>"`, then update the page. A refinement within what's
  decided (a new option, a fixed edge case) only updates the page.
- **Read the code the page covers**, so it describes what is built rather than what was planned. When
  the two disagree, say so to the person instead of picking one.

## 4. The shape

```markdown
---
code:
  - packages/builder/src/themeEditor/
decisions:
  - ADR-0012
  - ADR-0013
---

# The theme editor

One paragraph: what it is, what it's for, and where to see it (its stories in Storybook).

## How it works
```

- **`code`**: the folders or files the page describes. Drift checks and path-scoped rules use it, so
  keep it exact.
- **`decisions`**: the ADRs behind the page.
- **How it works**: the agreed behaviour, its guards and its design, never mechanism (above).
  Everything here is settled: it changes only with a code owner, in a PR that updates this page. Group
  it under `###` headings by sub-topic. Other pages link to these headings, and code cites the page by its path:
  renaming or removing either means fixing every link and citation (`npm run check:context` lists them).

Don't add other `##` sections.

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
  a reader would look at (`blink.on`, `Primitives/Blink`). Never list what code
  enumerates (every token, every signal, every message).
- **The player's words.** Anything a player reads uses the glossary (`docs/knowledge/design/glossary.md`). Plain
  words, short sentences, British spelling, units as the code rules write them (`4 s`, `25%`).
- **About 800 words at most**, most far fewer. A longer page is usually holding mechanism; cut that
  before splitting it.

## 6. Retire an area

One area per pull request, which closes the area's issue in the "Knowledge pages retired" milestone
(ADR-0050). Nothing is lost on the way: each statement on the pages ends up where the change it guards
against would be made, or is named in the pull request as left to the code or dropped.

- **Sort every statement.** Read each page against the code it names under `code`, then put each
  statement in one place:
  - **Why an obvious change fails, or what was tried and fails:** in the doc comment of the exported
    thing it's about, a sentence each (the `code` rule). What holds across several files goes in the
    area's scoped rule in `.claude/rules/`, in full: what to do, why, and what was ruled out
    (`.claude/rules/widgets.md` shows the shape); invoke `edit-context` with `rule <area>`. Already
    there with its reason: leave it. There without its reason: add the reason.
  - **A decision with alternatives weighed:** it's in a record. Cite the record where the page was cited.
  - **What the code does:** leave it to the code, its stories and its tests. Where the page and the code
    disagree, say so in the pull request instead of picking one.
  - **On trial and Open:** each an issue (invoke `write-issue` with `find "<words>"` first; it may exist
    already), or named in the pull request as dropped. A trial with its result written down is done:
    name it as such.
- **Delete the pages** and the area's section in `docs/knowledge/README.md`.
- **Fix what pointed at them.** `npm run check:context` lists every link and citation left:
  - code that cites a page (`<area>/<topic>.md`): cite the record instead, or nothing;
  - other areas' pages: link a record or name the rule, and change nothing else on them;
  - records: invoke `write-adr` (their Knowledge lines drop the page; a link in their text goes to the
    page at the last commit that had it);
  - the area's rule, where it sent sessions to the pages, and any skill that names them.
- **Fix the issues that link to the pages**, open ones, so their links outlive the pages: point each at
  the page at the last commit that had it, and reword a "What success looks like" box that writes to a
  page. Invoke `write-issue` with `<n>` for each.

  ```sh
  gh issue list --state open --limit 300 --json number,body --jq '.[] | select(.body | test("docs/knowledge/<area>/")) | .number'
  ```

- **Check that only comments changed in code.** Behaviour stays as it was, so no screenshot baseline
  moves. The script compares each changed TypeScript file with `main`, comments stripped, and names
  any that changed otherwise; a renamed test is the one change allowed:

  ```sh
  node .claude/skills/write-knowledge-page/scripts/comments-only.ts
  ```

## After writing

- [ ] Every sentence passes the test in step 2: no mechanism is left.
- [ ] `docs/knowledge/README.md` lists the page.
- [ ] Every ADR the page cites links back to it on its Knowledge line (only that line may change in a
      merged record).
- [ ] Every path under `code` exists, and every link resolves.
- [ ] Retiring an area: every statement on its pages is beside the code, in a rule or a record, left
      to the code, or an issue, and the pull request names what was left to the code or dropped.
- [ ] Retiring an area: no open issue links to its pages on `main`, and `comments-only.ts` passes or
      names only renamed tests.
- [ ] `npx prettier --write` on the files you wrote.
