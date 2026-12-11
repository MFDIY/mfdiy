---
name: edit-context
description: Decide where project context goes and write it: rules, skills, `CLAUDE.md`, budgets, the context check. Use after Claude got something wrong or was corrected, or to ask "where does this go?". Decisions: `write-adr`; how a part works: `write-knowledge-page`; prose against code: `detect-drift`.
argument-hint: '[where "<convention or correction>" | rule <topic> | budget]'
---

# Edit the project's context

Everything a Claude session knows about MFDIY comes from the repository's context: `CLAUDE.md`, rules,
skills, knowledge pages, ADRs and the roadmap. This skill decides where a piece of context belongs and
how to write a rule. The layers and their budgets are recorded in ADR-0001.

**A wrong output is a context bug.** When Claude gets something wrong, or someone corrects it,
find the rule, skill or page that should have prevented it and fix that, in the same pull request as
the fix itself. Don't only fix the code, and never only remember it in personal memory.

## 1. Where it goes

Ask these in order and stop at the first yes.

| Question                                                                            | Home                                                   |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Must it stay private (launch dates, marketing, competitors, a person)?              | Personal memory, never the repository (it's public)    |
| Is it a choice between options that someone made, with a why?                       | An ADR: `write-adr`                                    |
| Does it describe how a part of MFDIY works or behaves now?                          | A knowledge page: `write-knowledge-page`               |
| Is it work to do, waiting on someone, or not yet decided?                           | `docs/roadmap.md`, or a GitHub issue once agreed       |
| Is it a repeatable procedure with steps, commands or a script?                      | A skill in `.claude/skills/` (a new one, or a section) |
| Is it a must or never that applies whenever certain files are touched?              | A rule scoped to those paths                           |
| Is it a must or never that truly applies to every task, code or not?                | An always-loaded rule (rare: check the budget)         |
| Is it what a newcomer needs first: what MFDIY is, where things live, how to run it? | `CLAUDE.md`                                            |

- **One home per fact.** Elsewhere, link to it. A rule may name the knowledge page, ADR, constant or
  story that holds the detail; it never copies it.
- **No status anywhere but the roadmap and knowledge pages.** What was built when, and by which pull
  request, is in git. `CLAUDE.md` and rules never say "built", "done" or "on trial".
- **A test, lint rule or type beats a sentence.** If code can enforce it, enforce it there and let the
  rule point at the check (as `tokenGraph.test.ts` does for tokens), or drop the rule.
- During the migration (`docs/plans/ai-first.md`), the legacy records in `docs/decisions/` and
  `docs/knowledge/_inbox.md` are still sources: cite them by number until their area moves.

## 2. Writing a rule

Rules live in `.claude/rules/<topic>.md`, one topic per file, named for the topic, not the folder
(`styling.md`, `words-players-read.md`). Claude Code loads a rule with no `paths` in every session,
and a rule with `paths` once Claude reads a file that matches one of its globs.

```markdown
---
paths:
  - 'packages/instruments/**'
  - 'site/src/hero/**'
---

# Instruments

- Read MFD tokens through `token()`, never `vars`: it follows the fallback chain (legacy 0022).
- Size an MFD's parts in cells or units, never pixels, so the canvas matches the MFD at any zoom.
```

- **Scope it.** Leave out `paths` only when the rule matters for a task that touches no code at all
  (writing a decision, answering a question). Globs are relative to the repository root; prefer folders
  (`packages/ui/**`) and file kinds (`**/*.css.ts`) over single files, which get renamed.
- **Short statements.** A bullet per rule, starting with the verb: "Use", "Never", "Keep". Add the why
  in one clause when it isn't obvious, because a rule with a reason is followed in cases it didn't
  foresee. No paragraphs, no examples longer than a line; a long example is a skill.
- **Checks that can pass.** A rule that waits on a check (a review, a status, a command's output) must
  hold in every case it covers, the code owner's own pull requests included: GitHub doesn't let
  anyone approve their own pull request.
- **Point, don't copy.** Name the file, export, story or record that holds a value or a list
  (`properties.ts`, `withUnit`, `Primitives/Bar`, legacy 0025). A copied value goes stale silently.
- **Timeless and impersonal.** No dates, pull requests or "on 26 November the maintainer said". Rules
  load for everyone who runs Claude Code here, maintainer and contributors alike, and nothing tells
  Claude who that is: write them so they hold for anyone. Where a role is the rule (approving, choosing
  looks), name the role, "a code owner" (`.github/CODEOWNERS`), never a person. No names, emails or
  personal paths.
- **Players' words** for anything a player reads, per the glossary (legacy 0025), in British English.
- **Group by heading** only when a rule file holds clearly separate parts; most need none.

## 3. `CLAUDE.md`

The map a newcomer's session reads first: what MFDIY is, the architecture in a line, where each kind of
context lives, the layout of the workspaces and the everyday commands. Nothing else: no rules (they go
in `.claude/rules/`), no status, no feature descriptions. A command only one area uses goes to that
area's rule or skill.

## 4. Writing a skill

A skill is a procedure Claude follows step by step: `.claude/skills/<verb-noun>/SKILL.md`, named for
what it does (`write-adr`, `start-work`), with `name`, `description` and, if it takes arguments,
`argument-hint` in its front matter.

- **The description picks the skill.** Claude chooses a skill from its description alone, so in at
  most 300 characters say what it does, when to use it (the requests and moments that should load
  it), and which sibling to use instead for nearby work ("Not for X: that's `y`").
- **Steps in order**, as numbered sections, with commands that run as written from the repository
  root, and a checklist at the end.
- **Scripts for the mechanical steps** in `scripts/`, in TypeScript that Node runs as is
  (`node <script>.ts`), printing what they did and exiting with 1 on failure. Parts read only now
  and then go in `references/`, linked with when to read them.
- **Point, don't copy.** A skill says how; the rule says must, the page says what is. Link them.
- **Build the skill before its output**, then make the output with it, and fix the skill whenever
  its output needs correcting.

## 5. Budgets and the context check

| What                                                           | Budget              |
| -------------------------------------------------------------- | ------------------- |
| `CLAUDE.md`                                                    | under 5 KB          |
| Loaded in every session: `CLAUDE.md` and rules with no `paths` | under 10 KB         |
| One scoped rule                                                | about 3 KB at most  |
| A skill's `SKILL.md`                                           | about 10 KB at most |
| A skill's description                                          | 300 characters      |
| A knowledge page                                               | about 1,200 words   |

`npm run check:context` checks the budgets and everything else mechanical (links, paths in
backticks, globs, citations, the ADR index; the script's header lists them), and runs on every
commit. In Markdown it reads code, fenced or in backticks, as an example and skips its links and
citations: cite records and link pages as plain text, and put made-up ones in code.

One check at a time:

```sh
node .claude/skills/edit-context/scripts/context.ts check           # everything: what check:context runs
node .claude/skills/edit-context/scripts/context.ts budget          # sizes against the budgets; fails if over
node .claude/skills/edit-context/scripts/context.ts match <file>…   # the rules that load for these files
node .claude/skills/edit-context/scripts/context.ts unmatched       # globs in rules that match no tracked file
```

Over budget means something is in the wrong layer: move detail to a page or skill, scope a rule more
tightly, or merge two rules that say the same thing. Don't trim words until the meaning goes.

What the check can't see (a renamed export, a claim the code no longer bears out) is the
`detect-drift` skill's job.

## 6. Personal memory

Personal memory loads only on one machine, so a contributor's session never sees it. Keep there what
must stay private, and one person's way of working (how they like to decide, review or be shown
things): it isn't a convention for everyone, and a rule would impose it on every contributor. When a
memory turns out to be a shared convention, write it as a rule (or put it in its home from section 1), then tell the maintainer which memory it replaces so they can delete it
once the change has merged.

## After editing

- [ ] Each new fact has one home, and the other places link to it.
- [ ] Every file, export, story and record a rule names exists (`git grep` for each); paths are given
      from the repository root or from the package the rule is scoped to.
- [ ] Text moved to another folder has its relative links fixed, and nothing else in it changed.
- [ ] `npm run check:context` passes, and `match` loads a new rule for a file it should cover.
- [ ] `npx prettier --write` on the files you wrote.
- [ ] The pull request says which correction or convention each change carries.
