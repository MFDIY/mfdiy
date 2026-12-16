---
name: write-issue
description: Write or update a GitHub issue: the problem, what success looks like, its marks (type, status, priority, effort, what it waits on). Use to record work, find an issue or change one, instead of `gh issue create` or `edit`. Too big: `split-issue`; finished: `close-issue`; all of them: `triage-issues`.
argument-hint: '[new "<title>" | find "<words>" | <n>]'
---

# Write an issue

Every piece of work MFDIY tracks is a GitHub issue, never in another tool
([ADR-0015](../../../docs/adrs/ADR-0015-track-all-of-mfdiy-s-work-on-github.md)). Each is a problem one pull
request can solve, written and marked the same way every time, so anyone can tell from a filter what it is and
whether it's free to take. Issues hold work to do; what's settled stays in the repository (ADRs, knowledge
pages, rules).

## 1. New, or a change?

- **Work, so an issue:** a problem with MFDIY as it is: a gap, a bug, unpleasant UX, a missing feature,
  tech debt, something to try or find out, a question that blocks something.
- **Not an issue:** a decision (`write-adr`), what's agreed about how something works
  (`write-knowledge-page`), a must for every session (`edit-context`). A knowledge page's **Open** section
  may list what's undecided, and links the issue when there is one.
- **Search first:** `gh issue list --state all --search "<words> in:title,body" --json number,title,state`.
  An open issue for it: change that one (section 5), or add a comment to it. A closed one: read why
  before filing again, and link it.

## 2. Write it

An issue says what's wrong with MFDIY as it is, and how anyone, a person or a Claude Code session, can
tell it's fixed. It never prescribes the fix: an issue that asks for a solution (the X) invites building
it, even when the problem behind it (the Y) needs something else.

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
- **Every box can be ticked once its pull request merges.** One that has to wait for other work, such as
  the rest of a milestone, is an issue of its own, blocked by that work.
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

## 3. Mark it

An issue's marks say enough to choose what to work on without opening it, in GitHub's filters and views.
Every issue gets a type, an area label, a status, a priority and an effort. What GitHub offers, with each
command and filter, is in [references/github.md](references/github.md): read it when choosing how to show
something on an issue, or when building a filter or a view.

- **Type**, what kind of work it is, one only: `gh issue edit <n> --type "Tech Debt"`.
  - `Bug`: something doesn't work as it's meant to.
  - `Feature`: something players can't do, or find hard.
  - `Task`: work players don't see directly, such as tests, docs or the repository's setup.
  - `Tech Debt`: something that works but costs us: outdated, slow, flaky or extra.
  - `Investigation`: nobody knows the answer until someone tries or reads something; what they find may
    lead to other issues.
- **Area**: `area: <folder>`, named after the `docs/knowledge/` folder its pages live in, such as
  `area: widgets`, or `area: design` for `packages/ui`.

`accessibility` is a label too, beside any type, as it's what an issue is about, not the kind of work.

**Status, priority and effort** are set with a script, as `gh issue` can't yet:

```sh
node .claude/skills/write-issue/scripts/plan.ts <n> --status Backlog --priority Normal --effort Small
```

- **Status** is where it is on its way to done, as GitHub means it, so its automatic moves stay right:
  - `Draft`: not ready to be taken, as it needs more thought, more facts or a decision first.
  - `Backlog`: ready, and nobody has it. New issues start here, so one with no type hasn't been sorted yet.
  - `Todo`: someone has it, and hasn't started. Assigning a person sets it, so settle a `Draft` before
    assigning it.
  - `In progress`: being worked on. `start-work` sets it, as does linking a draft pull request.
  - `In review`: set when its pull request is ready for review.
- **What it waits on** can be true in any status:
  - **Another issue:** a "blocked by" link, `gh issue edit <n> --add-blocked-by <other>,<other>`. Never a
    label, as the link says which issue and ends when that one closes.
  - **Something that isn't an issue** (the game, another company): a line in the Problem section
    starting "Blocked:" that says what.
  - **A decision:** the `needs decision` label, which calls for a code owner's attention. Before work starts the
    issue is also a `Draft`; later, such as when a pull request shows options to choose from, it keeps its
    status.
- **`needs hardware`**, a label, in any status: someone must try it on a real device or a Windows PC, or with
  the game running, before it's finished. Anyone who has that can, contributors included.
- **Assignee**: whoever has it. Nobody assigned means free to take. What only one person can do, such as
  opening an account or agreeing to terms, is assigned to them from the start.
- **Priority** is how much the problem hurts as it is today, never how much a fix is wanted:
  - `Urgent`: people are exposed, losing data or locked out now, or a whole milestone is stuck on it. Other
    work waiting on it isn't enough: the "blocked by" link shows that.
  - `Normal`: something people do is hard or goes wrong. Contributing counts, so a step that fails for
    contributors is `Normal`.
  - `Wishlist`: few people encounter it, it's a nice-to-have, or it only affects development. So is a missing
    test or check while nothing is wrong yet, a look that works but isn't settled, and a problem where what's
    missing isn't established.
- **Effort** is a guess from what's known. `Small`: one sitting, in one area. `Medium`: one pull request
  across several areas, or with options to choose between. `Large`: more than one pull request, so it's
  split before anyone takes it (`split-issue`).

Each option's description on GitHub says the same in brief
([references/github.md](references/github.md) has the command to read them). When the two differ, GitHub's
is what people see: correct this section.

`help wanted` and `good first issue` invite people from outside, so only a code owner puts them on, and
only in `Backlog`.

**Milestone**: each release is a milestone, as is any other goal worth finishing as one, and the
issues it must hold are in it. Put an issue in one only when a code owner says so; otherwise leave it
out, to be planned.

## 4. File it

Filing is public and notifies watchers: file when the person asked for it or agreed to it, never as a
side effect.

```sh
gh issue create --title "<title>" --body-file <file> --type Feature --label "area: <folder>"
node .claude/skills/write-issue/scripts/plan.ts <n> --status Backlog --priority Wishlist --effort Small
```

Then link it where the work was noted: the page's **Open** item ("issue #NN"), or the pull request that
raised it.

## 5. Change it

Change an issue when what it says stops being so; a mark nobody trusts is worse than none:

- **Decided:** write the decision in the issue, with a link to its record, take off `needs decision`, and move
  a `Draft` to `Backlog`.
- **No longer waiting:** take out its "Blocked:" line, or check that its "blocked by" issue really closed
  the gap.
- **Given up:** unassign it and set `Backlog`, with a comment on how far it got.
- **Bigger than it looked:** set `Large`, unassign it, and invoke `split-issue` with `<n>`. Keep what's done as
  the first piece.
- **The problem is different:** edit the body, and say what changed in a comment, as an edit notifies nobody.
- **Two problems in one:** keep one, file the other, and link them in a comment.

## Before filing

- [ ] Searched, and no open issue covers it.
- [ ] The title and body name the problem, never a fix; ideas for a fix are comments.
- [ ] The body has Problem, then What success looks like, with boxes that check the problem is gone.
- [ ] A type, an area label, a status, a priority and an effort, and what it waits on.
- [ ] One pull request can finish it, or it's `Large`.
- [ ] Nothing private in it.
- [ ] The place it was noted links it.
