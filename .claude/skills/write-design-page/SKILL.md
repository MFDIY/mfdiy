---
name: write-design-page
description: Write or update a design page in `docs/design/`, a reference for MFDIY's own look and words that no single file owns. Use before changing even a sentence of one. Why: `write-adr`; what holds for some files: `edit-context`; work to do: `write-issue`; checking pages against code: `detect-drift`.
argument-hint: '[<topic> | update <page>]'
---

# Write a design page

A design page is a reference for words and looks that no single file owns: the brand, how the chrome's
controls behave, how numbers are written, the glossary. Rules name the page a change must follow, so a
session meets it with the files it changes. Everything else the code can't say sits beside the code, in
doc comments and scoped rules; why a choice was made is in an ADR (`write-adr`), which the page links
to (ADR-0001, ADR-0050). A page changes whenever what it describes does, in the same pull request.

## 1. Where pages live

`docs/design/<topic>.md`, listed in `docs/design/README.md`. One page per thing a player or a
developer would name. Add a page only for words or looks that span the code with no file to own them;
anything about one part goes in that part's doc comment, and what holds for some files goes in a
scoped rule (invoke `edit-context` with `where "<it>"`).

## 2. What goes on a page

Only the reference:

- **Words and looks that were chosen:** what a player reads and sees, and what must stay true ("one word
  per thing"; "a changing value stays still where it can"). It's the yardstick for the code: when the
  two disagree, one of them is a bug, so ask which.
- **Guards:** an obvious change that was tried, or would fail, and why, in a few words, so nobody
  "fixes" it: "a mask, as a CSS blur filter blurs every way". The reason comes from a source (a record,
  a code comment, the person); when none gives one, state the guard alone.
- **Never open work:** what's not built, not decided or waiting to be tried is an issue (`write-issue`).

**Never mechanism**: how the code does it. No walkthrough of files or functions, no tokens, defaults,
limits, flags, APIs or lists the code enumerates. Name an entry point once, where a reader starts
(`withUnit`, `Components / NumberField`), and stop there. **The test for every sentence:** would it
still be true after a rewrite that keeps the look and the words? If not, it's mechanism and will
drift: leave it to the code, or turn it into a test or a code comment beside it.

## 3. Before writing

- **Read the page and the ADRs it links.** A change that contradicts **How it works** is a new
  decision when it's architectural: agree it, invoke `write-adr` with `new "<decision>"`, then update the
  page. A look or a word chosen by a code owner only updates the page; options for a look are shown
  first (`compare-looks`).
- **Read the code the page covers**, so it describes what is built rather than what was planned. When
  the two disagree, say so to the person instead of picking one.
- **Check that a rule names the page** for the files it covers
  (`node .claude/skills/edit-context/scripts/context.ts match <file>`), so a session changing them
  meets it. A new page gets that line in the rule, through `edit-context`.

## 4. The shape

```markdown
---
code:
  - packages/ui/src/components/NumberField/
decisions:
  - ADR-0005
---

# Numbers

One paragraph: what it's a reference for, and where to see it (its stories in Storybook).

## How it works
```

- **`code`**: the folders or files the page describes. Drift checks use it, so keep it exact. A page
  about words players read anywhere, such as the glossary, has none.
- **`decisions`**: the ADRs behind the page.
- **How it works**: the reference, its guards, never mechanism (above). Everything here is settled: it
  changes only with a code owner, in a pull request that updates this page. Group it under `###`
  headings by sub-topic. Rules and records link to the page, and code cites it as `design/<topic>.md`:
  renaming or removing a page or a heading means fixing every link and citation
  (`npm run check:context` lists them).

Don't add other `##` sections.

## 5. Writing

- **Present tense, what's true now.** No history, dates or "the maintainer said"; git holds those.
- **States by meaning, never by hue,** on the MFD: warning, critical, lit, accent. Every colour on an
  MFD is a theme's choice. The brand's own colours are named, as they are the brand.
- **Point at the source of truth; don't copy it.** A value belongs on a page only when the value is the
  reference ("a rate is `4/s`"); otherwise name the token or story a reader would look at.
- **The player's words.** Anything a player reads uses the glossary (`docs/design/glossary.md`). Plain
  words, short sentences, British spelling, units as the numbers page writes them (`4 s`, `25%`).
- **About 800 words at most**, most far fewer. A longer page is usually holding mechanism; cut that
  before splitting it.

## After writing

- [ ] Every sentence passes the test in step 2: no mechanism and no open work is left.
- [ ] `docs/design/README.md` lists the page.
- [ ] Every ADR the page cites links back to it on its Design line (only that line may change in a
      merged record).
- [ ] A rule that loads with the files the page covers names it.
- [ ] Every path under `code` exists, and every link resolves.
- [ ] `npx prettier --write` on the files you wrote.
