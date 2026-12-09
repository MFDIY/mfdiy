# ADR-0003: Land every change through a pull request

Date: 2026-12-09
Knowledge: none

## Status

Accepted

## Context

The project's instructions said to commit straight to `main`. In practice, background and cloud
sessions can't push to `main`, so work has gone through pull requests from the start, about 60 so far.
The maintainer judges much of it by trying it (in Storybook, on a phone, by feel), so a change isn't
done until they have seen it, and merging before they have looked has happened.

Two things make this matter more now. Outside contributors can only offer changes as pull requests from
their forks. And ADRs are accepted by approving the pull request that adds them (ADR-0002), which needs
a review point for every change. Design is a third concern: the maintainer designs looks and
interactions together with Claude, comparing options side by side, and a contributor's session can't
take part in that conversation.

### Approach 1: Straight to main, pull requests for contributors

The maintainer's sessions commit to `main`; only contributors open pull requests. Fastest for small
changes, but it keeps two workflows, sessions that can't push to `main` fall outside it, and the
maintainer's own ADRs would have no point of acceptance.

### Approach 2: A pull request for every change

Everyone works on a branch, in a worktree or a fork, and every change is reviewed before it merges.

## Decision

Approach 2: one workflow for the maintainer's sessions and contributors alike, with a review point that
also accepts the records a change brings.

- Branch from a freshly fetched `origin/main`, in a worktree or a fork, and open a pull request.
- The maintainer approves; the pull request merges with a merge commit. Claude merges only when the
  maintainer has seen the result and asked. Agreeing a direction isn't approving what was built.
- A change to how something looks, or a new interaction, opens as a draft with the options side by side
  (a Compare story), and is finished only once the maintainer has chosen. Contributors propose designs
  this way; they don't decide them.

**Exceptions:**

- Checks on pull requests (lint, types, tests) don't run in CI yet; they come with the work to prepare
  the repository for contributors (`docs/plans/ai-first.md`).

## Consequences

**Benefits**

- One workflow, whoever or whatever made the change.
- Every change, and every record, has a moment of review and acceptance.
- Each change keeps its own history and discussion.

**Disadvantages**

- Small fixes take longer to land. _Mitigation:_ keep pull requests small, and merge as soon as they are
  approved.
- Branches go stale while other work lands. _Mitigation:_ fetch `origin/main` before branching, and
  rebase before building further on a stale base.
- Until CI runs on pull requests, a contributor's change is only checked by hand. _Mitigation:_ the
  plan adds CI before contributors are invited.
