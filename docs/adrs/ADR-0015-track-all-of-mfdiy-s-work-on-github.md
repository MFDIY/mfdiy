# ADR-0015: Track all of MFDIY's work on GitHub

Date: 2026-12-11
Knowledge: none

## Status

Accepted

## Context

MFDIY is built by directing Claude Code, by the maintainer and soon by outside contributors running
sessions of their own. Work to do lives in several places: `docs/roadmap.md` (what's next, wants not
yet designed, what waits on the maintainer, tech debt), the **Open** sections of knowledge pages, a
handful of GitHub issues, and the maintainer's own notes. A session picking up work has to search them
all, a contributor can't see which items are free or claim one, and nothing tells anyone when an item
is done.

Settled context (how a part works, why it was decided) belongs in the repository, where sessions load
it ([ADR-0001](ADR-0001-keep-shared-context-in-the-repository-and-load-it.md)). Work to do is
different: it changes daily, is discussed, assigned and closed, and is linked from the pull requests
that finish it.

### Approach 1: A roadmap file in the repository

Keep work in `docs/roadmap.md`, as now. It's versioned and readable offline, but every change to it
needs a pull request, it can't be assigned, claimed or discussed, and an item finished by one pull
request has to be removed by hand in the same one.

### Approach 2: A tracker of its own

A tool made for tracking work, such as Jira or Trello. Rich planning, but another account for every
contributor, another place to look, and another connection for Claude to be given, outside the
repository's permissions.

### Approach 3: GitHub

Issues for each piece of work, with labels, milestones, Projects and Discussions where they help, on
the account every contributor already has. Claude reaches it with `gh`, which the workflow skills
already use, and pull requests close issues by naming them.

## Decision

Approach 3, all in: every piece of work MFDIY tracks lives on GitHub, never in another tool. Work is
where the code and the pull requests already are, open to contributors under the same permissions,
and one skill can show Claude how to file and find it the same way every time (`track-work`).

**Exceptions:**

- Settled context stays in the repository: decisions in ADRs, how things work in knowledge pages,
  musts in rules. An issue holds work to do and its discussion, never the only copy of a decision.
- Which GitHub features carry what (labels, milestones, a Project, Discussions) is the skill's, and
  changes with it, not with a record.

## Consequences

**Benefits**

- One place to find, claim and discuss work, for the maintainer, contributors and Claude alike.
- A pull request closes the issue it finishes (`Closes #NN`), so nothing is left to tidy by hand.
- No other account or tool to set up.

**Disadvantages**

- Issues aren't in the repository, so a session doesn't see them unless it looks, and needs `gh` and
  a network to. _Mitigation:_ the `track-work` skill searches them; settled context never lives only
  in an issue.
- Work is tied to GitHub. _Mitigation:_ issues can be exported, and the decisions and knowledge they
  lead to are in the repository.
- Moving what `docs/roadmap.md` holds takes a session of its own. _Mitigation:_ until it has moved, new
  work goes to issues and the roadmap shrinks.
