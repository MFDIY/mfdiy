---
name: edit-context
description: Decide where project context goes and write it: rules, `CLAUDE.md`, budgets, the context check. Use before editing either, after Claude got something wrong, or for "where does this go?". Decisions: `write-adr`; work: `write-issue`; design pages: `write-design-page`; skills: `write-skill`.
argument-hint: '[where "<convention or correction>" | rule <topic> | budget]'
---

# Edit the project's context

Everything a Claude session knows about MFDIY comes from the repository's context: `CLAUDE.md`, rules,
skills, design pages and ADRs; work to do is in GitHub issues (`write-issue`). This skill decides where a piece of context belongs and
how to write a rule. The layers and their budgets are recorded in ADR-0001.

**A wrong output is a context bug.** When Claude gets something wrong, or someone corrects it,
find the rule, skill or page that should have prevented it and fix that, in the same pull request as
the fix itself. Don't only fix the code, and never only remember it in personal memory.

## 1. Where it goes

Ask these in order and stop at the first yes.

| Question                                                                            | Home                                                 |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Must it stay private (launch dates, marketing, competitors, a person)?              | Personal memory, never the repository (it's public)  |
| Is it architecture, or a choice a newcomer wouldn't expect, with a why?             | An ADR: `write-adr`                                  |
| Is it how the code does something (files, steps, defaults, limits)?                 | The code: a test or a comment beside it, never prose |
| Is it why an obvious change to one thing fails?                                     | That thing's doc comment (the `code` rule)           |
| Is it a word players read, or a design convention?                                  | `docs/design/`: `write-design-page`                  |
| Is it work to do, waiting on someone, or not yet decided?                           | A GitHub issue (`write-issue`)                       |
| Is it a repeatable procedure with steps, commands or a script?                      | A skill: `write-skill`                               |
| Is it a must or never that applies whenever certain files are touched?              | A rule scoped to those paths                         |
| Is it a must or never that truly applies to every task, code or not?                | An always-loaded rule (rare: check the budget)       |
| Is it what a newcomer needs first: what MFDIY is, where things live, how to run it? | `CLAUDE.md`                                          |

- **One home per fact.** Elsewhere, link to it. A rule may name the design page, ADR, constant or
  story that holds the detail; it never copies it.
- **No status anywhere but issues.** What was built when, and by which pull request, is in git. `CLAUDE.md` and rules never say "built", "done" or "on trial".
- **Design pages are references** for words and looks no single file owns (ADR-0050): add one only for
  such a reference, and have a rule name it for the files it covers.
- **A test, lint rule or type beats a sentence.** If code can enforce it, enforce it there and let the
  rule point at the check (as `tokenGraph.test.ts` does for tokens), or drop the rule.

## 2. Writing a rule

Rules live in `.claude/rules/<topic>.md`, one topic per file, named for the topic, not the folder
(`styling.md`, `words-players-read.md`). Claude Code loads a rule with no `paths` in every session,
and a rule with `paths` once Claude opens a file that matches one of its globs with the Read tool. Printing
the file in a shell loads nothing.

```markdown
---
paths:
  - 'packages/instruments/**'
  - 'site/src/hero/**'
---

# Instruments

- Read MFD tokens through `token()`, never `vars`: it follows the fallback chain (ADR-0006).
- Size an MFD's parts in cells or units, never pixels, so the canvas matches the MFD at any zoom.
```

- **Scope it.** Leave out `paths` only when the rule matters for a task that touches no code at all
  (writing a decision, answering a question). Globs are relative to the repository root; prefer folders
  (`packages/ui/**`) and file kinds (`**/*.css.ts`) over single files, which get renamed.
- **Say it in full.** A bullet per rule, starting with the verb: "Use", "Never", "Keep". Then why, what was
  ruled out and why that fails, and the file to copy, as a rule with its reasons is followed in cases it
  didn't foresee. A scoped rule has no limit on length, as only the sessions that need it load it: never cut
  a reason to make it shorter. Steps to carry out are a skill.
- **Checks that can pass.** A rule that waits on a check (a review, a status, a command's output) must
  hold in every case it covers, the code owner's own pull requests included: GitHub doesn't let
  anyone approve their own pull request.
- **Point, don't copy.** Name the file, export, story or record that holds a value or a list
  (`properties.ts`, `withUnit`, `Primitives/Bar`, the glossary). A copied value goes stale silently.
- **Timeless and impersonal.** No dates, pull requests or "on 26 November the maintainer said". Rules
  load for everyone who runs Claude Code here, maintainer and contributors alike, and nothing tells
  Claude who that is: write them so they hold for anyone. Where a role is the rule (approving, choosing
  looks), name the role, "a code owner" (`.github/CODEOWNERS`), never a person. No names, emails or
  personal paths.
- **Players' words** for anything a player reads, per the glossary (`docs/design/glossary.md`), in British English.
- **Group by heading** once a rule file holds separate parts. A part that's only about some of the files is a
  rule of its own, scoped to those.

## 3. `CLAUDE.md`

The map a newcomer's session reads first: what MFDIY is, the architecture in a line, where each kind of
context lives, the layout of the workspaces and the everyday commands. Nothing else: no rules (they go
in `.claude/rules/`), no status, no feature descriptions. A command only one area uses goes to that
area's rule or skill.

## 4. Budgets and the context check

| What                                                           | Budget                   |
| -------------------------------------------------------------- | ------------------------ |
| `CLAUDE.md`                                                    | under 5 KB               |
| Loaded in every session: `CLAUDE.md` and rules with no `paths` | under 10 KB              |
| A skill's `SKILL.md`                                           | about 10 KB at most      |
| A skill's description                                          | about 300 characters     |
| Every skill's name and description together                    | a quarter of the listing |
| A design page                                                  | about 800 words          |

The first two and the listing are hard: they hold what every session pays for, so the check fails
over them. The rest are soft: the check warns, and a warning is a prompt to look for detail in the
wrong layer, not to trim words.

**The listing.** Every session lists each skill's name and description, capped at
`skillListingBudgetFraction` of the context window (`.claude/settings.json`). Over the cap, the skills
used least lose their descriptions, and a newcomer has used none. So the repository's skills take at
most a quarter of the cap on a 1M-token window, the smallest MFDIY supports (the session hooks warn on
smaller); the rest is for Claude Code's skills and each contributor's. Over it, a code owner raises the fraction.

`npm run check:context` checks the budgets and everything else mechanical (links and the
headings they name, paths in backticks, globs, citations, skills cited by section, the ADR index; the script's header lists them), and runs on every
commit. In Markdown it reads code, fenced or in backticks, as an example and skips its links and
citations: cite records and link pages as plain text, and put made-up ones in code.

One check at a time:

```sh
node .claude/skills/edit-context/scripts/context.ts check           # everything: what check:context runs
node .claude/skills/edit-context/scripts/context.ts budget          # sizes against the budgets; fails if over
node .claude/skills/edit-context/scripts/context.ts match <file>…   # the rules that load for these files
node .claude/skills/edit-context/scripts/context.ts unmatched       # globs in rules that match no tracked file
```

Over budget means something is in the wrong layer: move detail to a scoped rule or a skill's reference, or
merge two rules that say the same thing. Don't trim words until the meaning goes.

What the check can't see (a renamed export, a claim the code no longer bears out) is the
`detect-drift` skill's job.

## 5. Personal memory

Personal memory loads only on one machine, so a contributor's session never sees it. Keep there what
must stay private, and one person's way of working (how they like to decide, review or be shown
things): it isn't a convention for everyone, and a rule would impose it on every contributor. When a
memory turns out to be a shared convention, write it as a rule (or put it in its home from section
1), then tell the person whose memory it is which one it replaces, so they can delete it once the
change has merged.

## After editing

- [ ] Each new fact has one home, and the other places link to it.
- [ ] Every file, export, story and record a rule names exists (`git grep` for each); paths are given
      from the repository root or from the package the rule is scoped to.
- [ ] Text moved to another folder has its relative links fixed, and nothing else in it changed.
- [ ] `npm run check:context` passes, and `match` loads a new rule for a file it should cover.
- [ ] `npx prettier --write` on the files you wrote.
- [ ] The pull request says which correction or convention each change carries.
