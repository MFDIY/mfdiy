---
name: track-work
description: File, find and label work on GitHub: each issue a problem (a gap, a bug, poor UX, a missing feature) and what success looks like. Use to record work or find what to pick up. Decisions: `write-adr`; how a part works: `write-knowledge-page`; opening a PR: `create-pull-request`.
argument-hint: '[file "<title>" | find "<words>"]'
---

# Track work

Every piece of work MFDIY tracks lives on GitHub, never in another tool
([ADR-0015](../../../docs/adrs/ADR-0015-track-all-of-mfdiy-s-work-on-github.md)). This skill files
and finds it the same way every time, so a session or a contributor can see what's open, what it's
about and where it came from. Issues hold work to do; what's settled stays in the repository (ADRs,
knowledge pages, rules).

## 1. Is it work?

- **Work, so an issue:** a problem with MFDIY as it is: a gap, a bug, unpleasant UX, a missing
  feature, tech debt, a check owed (on a device, by a person), a question that blocks something.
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

An issue describes a problem with MFDIY as it is: a gap, a bug, unpleasant UX, a missing feature. It
says what's wrong, and how anyone, a person or a Claude Code session, can tell it's fixed.

- **Title:** the problem, plainly, in sentence case, with no prefix or tag: "Dark sim rooms have no
  low-brightness mode", "Shields per face have no widget to show them".
- **Body:** two sections, always:

  ```markdown
  ## Problem

  <What's wrong or missing, and who it hurts, from a player's side where there is one. What bears
  on it: constraints, what was tried, the pages and ADRs that apply (linked, not copied). What isn't
  decided yet, as questions. Last, where it came from, in one line: a legacy record, a page's Open
  section, a pull request.>

  ## What success looks like

  - [ ] <A result anyone can check: a behaviour to see in a named story, page or device, a test that
        passes, a page or record that exists.>
  ```

- **Success is checkable and says the outcome, not a design.** Each box is something a reviewer or
  a session can confirm without asking anyone ("a player can add it from the widget library and bind
  a number to it"), never "works well". While the design is open, say who chooses it ("its look chosen
  by a code owner from options side by side, `compare-looks`") instead of guessing it. Include the
  knowledge page that describes it, when the fix changes how something works.
- **Public:** no private notes, people's names, email addresses or personal paths (the `principles`
  rule). The player's words for anything a player sees (the `words-players-read` rule).
- **Links are full addresses** on `main` (`https://github.com/MFDIY/mfdiy/blob/main/docs/…`), as
  relative links don't resolve in an issue. A page added by an open pull request resolves once it
  merges.
- Write the body to a file in a temporary folder and pass it with `--body-file`, so quotes and
  backticks survive; in a shell, a quoted heredoc (`<<'EOF'`) keeps them as written.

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
- [ ] The title says the problem plainly; the body has Problem, then What success looks like, with
      boxes anyone can check.
- [ ] One kind label and one area label.
- [ ] Nothing private in it.
- [ ] The place it was noted links it.
