---
name: track-work
description: File, find and label work on GitHub: each issue a problem (a gap, a bug, poor UX, a missing feature) and what success looks like. Use to record work or find what to pick up. Decisions: `write-adr`; what's agreed about a part: `write-knowledge-page`; opening a PR: `create-pull-request`.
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
- **Not an issue:** a decision (`write-adr`), what's agreed about how something works (`write-knowledge-page`), a must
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
says what's wrong, and how anyone, a person or a Claude Code session, can tell it's fixed. It never
prescribes the fix: an issue that asks for a solution (the X) invites building it, even when the
problem behind it (the Y) needs something else.

- **Title:** the problem, as the person who has it would say it, in sentence case, with no prefix or
  tag, and no fix in it: "A bright MFD spoils night vision in a dark sim room", never "Add a night
  mode".
- **Body:** two sections, always:

  ```markdown
  ## Problem

  <What's wrong, who it hurts and when, from a player's side where there is one. What bounds any
  fix: constraints and decisions already made (ADRs and pages, linked, not copied). What isn't known
  yet about the problem itself. Last, where it came from, in one line.>

  ## What success looks like

  - [ ] <The problem gone, seen from where it hurt, checkable by anyone: what a player can now do or
        no longer suffers, on a named device, page or story.>
  ```

- **Asked for a solution?** Find the problem behind it before filing: ask what it's for, or read
  where it came from. When nobody knows yet, say so in the Problem section ("what a player can't do
  today isn't established"), rather than inventing one.
- **Success is the problem gone, never a fix built.** "A player in a dark room can dim the MFD
  without changing their profile", not "a night theme exists". Each box can be confirmed without
  asking anyone; never "works well". Add what any fix must also keep true (other screens unchanged,
  readable in every standard theme).
- **Ideas for a fix go in a comment**, after filing, each as one idea among others
  (`gh issue comment <n> --body-file <file>`), so the body stays open to a better one. Where an idea
  came from a decision record, say so.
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
- [ ] The title and body name the problem, never a fix; ideas for a fix are comments.
- [ ] The body has Problem, then What success looks like, with boxes that check the problem is gone.
- [ ] One kind label and one area label.
- [ ] Nothing private in it.
- [ ] The place it was noted links it.
