# ADR-0001: Keep shared context in the repository and load it progressively

Date: 2026-12-09
Knowledge: none

## Status

Accepted

## Context

MFDIY is built by directing Claude Code rather than by writing code by hand, and outside contributors
will run their own Claude Code sessions with no prior knowledge of the repository. Whether their work
matches ours depends entirely on the context the repository gives Claude.

Today that context is badly placed. `CLAUDE.md` is 57 KB, about 14,000 tokens loaded into every
session whatever the task, and almost three quarters of it is a running account of what has been built.
The 29 decision records hold about 39,000 words that mix the decision with the current spec, values
copied from code and the history of every change. There is one skill. And many of the conventions the
maintainer has taught Claude (sorted props types, few comments, comparing looks side by side, checking
motion on a second Storybook port) live in personal memory on one machine, where a contributor's
session never sees them. Each session pays for context it doesn't need, misses context it does, and the
same corrections are made again.

### Approach 1: One CLAUDE.md, trimmed

Keep a single file and cut it down. One place to look and nothing new to learn. But every line is still
loaded for every task, nothing can be scoped to the code it concerns, and the file grows back as the
product does.

### Approach 2: Rules only, mirrored for other agents

No `CLAUDE.md`: every convention a small rule in `.claude/rules/`, loaded only when matching files are
touched, with generated mirrors for other coding agents. It scopes context well, but the mirrors are
upkeep for tools we don't use, and nothing gives a newcomer's session a short map of the project first.

### Approach 3: Layers, each loaded when needed

A short `CLAUDE.md` as the map; rules in `.claude/rules/`, scoped to paths wherever possible; skills for
repeatable work; knowledge pages for how each part works now; ADRs for why; the roadmap and issues for
what's next.

## Decision

Approach 3, because it loads only what a task needs and still gives every session, ours or a
contributor's, the same starting map. Each kind of context has one home:

- `CLAUDE.md`: what MFDIY is, its layout, where context lives, the commands. Under 5 KB, and under
  10 KB together with every rule that loads in every session.
- `.claude/rules/`: short must and never statements, scoped to paths unless they truly apply everywhere.
- `.claude/skills/`: repeatable workflows and recipes, with scripts for their mechanical steps.
- `docs/knowledge/`: how each part works now (`write-knowledge-page`).
- `docs/adrs/`: why (`write-adr`, ADR-0002).
- The roadmap and GitHub issues: what's next and what's waiting.
- Personal memory: only what must stay private, as the repository is public (launch dates, marketing,
  competitors). Every shared convention lives in the repository.

**A wrong output is a context bug.** When Claude gets something wrong, fix the rule, skill or page that
should have prevented it, in the same pull request as the fix, so the next session doesn't repeat it.

The move from today's files happens over several sessions, planned in `docs/plans/ai-first.md`.

**Exceptions:**

- Mirrors for other agents (Cursor, `AGENTS.md`): not now. Claude Code is the tool we support.
- Automated evaluations of rules and skills: later, once sessions without memory have been tried on
  real tasks.

## Consequences

**Benefits**

- A session loads the rules for the files it touches, not the whole project's history.
- A contributor's session starts from the same context as the maintainer's.
- Corrections accumulate in the repository instead of being repeated in conversation.
- Every kind of knowledge has an obvious home, so it stops piling up in `CLAUDE.md`.

**Disadvantages**

- More files, each of which can drift from the code. _Mitigation:_ a context check (links, paths,
  budgets) runs with lint, and a drift audit skill compares the prose with the code.
- The move is large and will take several sessions. _Mitigation:_ the plan sets out each session with
  acceptance criteria, and nothing is dropped without a checklist.
- Agents other than Claude Code don't load scoped rules. _Mitigation:_ `CLAUDE.md` points at the rules,
  so any agent can read them.
