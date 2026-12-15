---
name: track-work
description: File, find and mark work on GitHub: each issue a problem (a gap, a bug, poor UX, a missing feature) and what success looks like. Use to record work or find an issue. What to do next: `triage-issues`; decisions: `write-adr`; what's agreed: `write-knowledge-page`; a PR: `create-pull-request`.
argument-hint: '[file "<title>" | find "<words>"]'
---

# Track work

Every piece of work MFDIY tracks lives on GitHub, never in another tool
([ADR-0015](../../../docs/adrs/ADR-0015-track-all-of-mfdiy-s-work-on-github.md)). This skill files
and finds it the same way every time, so a session or a contributor can see what's open, what it's
about and where it came from. Choosing what to work on next is `triage-issues`. Issues hold work to
do; what's settled stays in the repository (ADRs, knowledge pages, rules).

## 1. Is it work?

- **Work, so an issue:** a problem with MFDIY as it is: a gap, a bug, unpleasant UX, a missing
  feature, tech debt, a check owed (on a device, by a person), a question that blocks something.
- **Not an issue:** a decision (`write-adr`), what's agreed about how something works (`write-knowledge-page`), a must
  for every session (`edit-context`). A knowledge page's **Open** section may list what's undecided,
  and links the issue when there is one.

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
- **Body:** the two sections of `.github/ISSUE_TEMPLATE/problem.md`, always: Problem, then What
  success looks like as boxes to tick. Its comments say what each holds; leave them out of the body.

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

## 4. Mark it

An issue's marks say enough to choose what to work on without opening it. Every issue gets a type, an
area label, a status, a priority and an effort:

- **Type**, what kind of work it is, one only: `gh issue edit <n> --type "Tech Debt"`.
  - `Bug`: something doesn't work as it's meant to.
  - `Feature`: something players can't do, or find hard.
  - `Task`: work players don't see directly, such as tests, docs or the repository's setup.
  - `Tech Debt`: something that works but costs us: outdated, slow, flaky or extra.
  - `Investigation`: nobody knows the answer until someone tries or reads something; what they find may
    lead to other issues.
- **Area**: `area: <folder>`, named after the `docs/knowledge/` folder its pages live in, such as
  `area: widgets`, or `area: design` for `packages/ui`.

```sh
gh label list --search "area:"
gh label create "area: <folder>" --color c5def5 --description "<what the area covers>"
```

Create an area label only when the area has no label yet.

`accessibility` is a label too, beside any type, as it's what an issue is about, not the kind of work.

**Status, priority and effort** are set with a script, as `gh issue` can't yet:

```sh
node .claude/skills/track-work/scripts/plan.ts <n> --status Todo --priority Normal --effort Small
```

- **Status**: `Todo` when someone could start today and tell when it's finished; `Backlog` while it waits.
  From there GitHub moves it: a draft pull request that closes it makes it `In progress`, one ready for
  review `In review`. Assigning someone makes it `Todo`, so put a waiting one back.
- **What it waits on**, in `Backlog`, one or more of:
  - **Another issue:** a "blocked by" link, `gh issue edit <n> --add-blocked-by <other>,<other>`. Never a
    label, as the link says which issue and ends when that one closes.
  - **Something that isn't an issue** (the game, another company): a line in the Problem section
    starting "Blocked:" that says what.
  - **A decision:** the `question` label, when something isn't designed or decided, looks and words
    included.
- **`needs hardware`**, a label, in any status: someone must try it on a real device or a Windows PC, or with
  the game running, before it's finished. Anyone who has that can, contributors included.
- **Assignee**: whoever has taken it. An issue in `Todo` with no assignee is free to take, so assign it when
  work starts (`start-work`, section 5) and unassign it if they stop. What only one person can do, such as
  opening an account or agreeing to terms, is assigned to them from the start.
- **Priority** is how much the problem hurts as it is today, never how much a fix is wanted:
  - `Urgent`: other work waits for it. People are losing data, exposed or locked out now, or a whole
    milestone is stuck on it.
  - `Normal`: something people do is hard or goes wrong, or a mistake can ship unnoticed.
  - `Wishlist`: few people meet it, it's a nicety, or it costs only us. Also when what's missing isn't
    established yet.
- **Effort** is a guess from what's known. `Small`: one sitting, in one area. `Medium`: one pull request
  over several parts, or with options to choose between. `Large`: several pull requests, or a design of
  its own first.

Change a mark when it stops being true: once nothing holds an issue back, its `question` label or
"Blocked:" line goes and its status becomes `Todo`. `help wanted` and `good first issue` invite people
from outside, so only a code owner puts them on, and only in `Todo`.

**Sub-issues** split an issue too big for one pull request, once someone starts on it: each is a problem
with its own success boxes, and the parent closes when its own are met. Issues that only share a subject
share an area or a milestone, not a parent.

```sh
gh issue edit <parent> --add-sub-issue <n>,<n>
```

**Milestone**: each release is a milestone, as is any other goal worth finishing as one, and the
issues it must hold are in it. Put an issue in one only when a code owner says so; otherwise leave it
out, to be planned.

```sh
gh api repos/MFDIY/mfdiy/milestones --jq '.[] | "\(.title): \(.description)"'
gh issue edit <n> --milestone "<title>"
```

## 5. File it

Filing is public and notifies watchers: file when the person asked for it or agreed to it, never as a
side effect.

```sh
gh issue create --title "<title>" --body-file <file> --type Feature --label "area: <folder>"
node .claude/skills/track-work/scripts/plan.ts <n> --status Todo --priority Wishlist --effort Small
```

Then link it where the work was noted: the page's **Open** item ("issue #NN"), or the pull request that
raised it.

## 6. Finish it

A pull request that finishes an issue says `Closes #NN` in its description (`create-pull-request`),
and updates the knowledge page the work changed. Closing without a pull request (not wanted any more,
a duplicate) takes a comment saying why: `gh issue close <n> --comment "<why>"`.

## Before filing

- [ ] Searched, and no open issue covers it.
- [ ] The title and body name the problem, never a fix; ideas for a fix are comments.
- [ ] The body has Problem, then What success looks like, with boxes that check the problem is gone.
- [ ] A type, an area label, a status, a priority and an effort; in `Backlog`, what it waits on.
- [ ] Nothing private in it.
- [ ] The place it was noted links it.
