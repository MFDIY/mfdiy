---
name: track-work
description: File, find and label work on GitHub: wants, bugs, ideas not yet decided, checks owed. Use to record work for later, to find what to pick up, or when a page's Open item needs an issue. Decisions: `write-adr`; how a part works: `write-knowledge-page`; opening a PR: `create-pull-request`.
argument-hint: '[file "<title>" | find "<words>"]'
---

# Track work

Every piece of work MFDIY tracks lives on GitHub, never in another tool
([ADR-0015](../../../docs/adrs/ADR-0015-track-all-of-mfdiy-s-work-on-github.md)). This skill files
and finds it the same way every time, so a session or a contributor can see what's open, what it's
about and where it came from. Issues hold work to do; what's settled stays in the repository (ADRs,
knowledge pages, rules).

## 1. Is it work?

- **Work, so an issue:** a want or an idea not yet designed, a bug, a check owed (on a device, by a
  person), tech debt, a question that blocks something.
- **Not an issue:** a decision (`write-adr`), how something works now (`write-knowledge-page`), a must
  for every session (`edit-context`). A knowledge page's **Open** section may list what's undecided,
  and links the issue when there is one.
- Until `docs/roadmap.md` has moved to GitHub (`docs/plans/ai-first.md`), new work goes to issues, not
  to the roadmap.

## 2. Search first

```sh
gh issue list --state all --search "<words> in:title,body" --json number,title,state,labels
```

An open issue for it: add to it (`gh issue comment <n> --body-file <file>`) rather than filing
another. A closed one: read why before filing again, and link it.

## 3. Write it

- **Title:** the want or the problem, plainly, in sentence case, with no prefix or tag: "A night or
  low-brightness mode for dark sim rooms", "Facing gauge widget".
- **Body**, in this order, short:
  1. What and why, from a player's side where there is one.
  2. What's known: the constraints, the pages and ADRs that bear on it (linked, not copied), and what
     was tried.
  3. What isn't decided, as questions, or "Not designed yet."
  4. Where it came from, in one line: a legacy record, a page's Open section, a pull request.
- **Public:** no private notes, people's names, email addresses or personal paths (the `principles`
  rule). The player's words for anything a player sees (the `words-players-read` rule).
- **Links are full addresses** on `main` (`https://github.com/MFDIY/mfdiy/blob/main/docs/…`), as
  relative links don't resolve in an issue. A page added by an open pull request resolves once it
  merges.
- Write the body to a file in a temporary folder and pass it with `--body-file`, so quotes and
  backticks survive.

## 4. Label it

Every issue gets one kind and one area:

- **Kind**, from GitHub's labels: `enhancement` (a want), `bug`, `documentation`, `accessibility`;
  add `question` while it isn't designed or decided.
- **Area**: `area: <folder>`, named after the `docs/knowledge/` folder its pages live in, such as
  `area: widgets`. An area with no folder yet takes the name the plan gives it.

```sh
gh label list --search "area:"
gh label create "area: <folder>" --color c5def5 --description "<what the area covers>"
```

Create an area label only when the area has no label yet.

## 5. File it

Filing is public and notifies watchers: file when the person asked for it or agreed to it, never as a
side effect.

```sh
gh issue create --title "<title>" --body-file <file> --label "enhancement,question,area: <folder>"
```

Then link it where the work was noted: the page's **Open** item ("issue #NN"), the redirect row of a
legacy record ("Issue #NN"), or the pull request that raised it.

## 6. Finish it

A pull request that finishes an issue says `Closes #NN` in its description (`create-pull-request`),
and updates the knowledge page the work changed. Closing without a pull request (not wanted any more,
a duplicate) takes a comment saying why: `gh issue close <n> --comment "<why>"`.

## Before filing

- [ ] Searched, and no open issue covers it.
- [ ] The title says the want or problem plainly; the body says what, what's known, what's open and
      where it came from.
- [ ] One kind label and one area label.
- [ ] Nothing private in it.
- [ ] The place it was noted links it.
