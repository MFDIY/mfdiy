---
name: write-skill
description: Write or change a skill in `.claude/skills/`: description, steps, scripts and references, then try it once. Use to turn a procedure into a skill, or to correct one, instead of editing `SKILL.md` directly. Where context goes, and rules: `edit-context`; checking skills against code: `detect-drift`.
argument-hint: '[new <verb-noun> | update <skill>]'
---

# Write a skill

A skill is a procedure Claude follows step by step when a kind of work comes up: starting a
change, writing a record, comparing looks. It holds the how; rules hold the musts, doc comments
the reasons behind one part, ADRs the decisions (ADR-0001, ADR-0050). The project builds the skill before its output (the `principles`
rule): write or update the skill that makes a kind of thing, make the thing with it, and fix the
skill whenever its output needs correcting. Whether something belongs in a skill at all is
`edit-context`'s question.

## 1. New, or a change?

- **Search first:** `git grep -il "<the task>" -- .claude/skills`. A step that fits an existing
  skill is a section there, not a new skill, unless that skill would go over its budget or stop
  being about one kind of work.
- **One kind of work per skill.** Split when two parts would be loaded at different moments.
- **Correcting a skill:** change the step that led to the wrong output, and say in the pull request
  which output it was.

## 2. The file

`.claude/skills/<verb-noun>/SKILL.md`, named for what it does (`write-adr`, `start-work`), in this
shape:

```markdown
---
name: <verb-noun>
description: <What it does. Use when …. Nearby work: `other-skill`.>
argument-hint: '[<form> | <other form>]'
---

# <Verb the task>

<One paragraph: what the work is, why it matters here, and the rule or ADR it serves.>

## 1. <First step>

## 2. <Next step>

## Before committing

- [ ] <What must be true when the work is done.>
```

- **`name`** is the folder's name.
- **`argument-hint`** only if the skill takes arguments: its forms in brackets, split by `|`.
- **Numbered steps**, in the order they're done, each `## N. <short name>`. Steps may have bullets
  and commands; `###` only inside a step that has clearly separate parts.
- **The last section is a checklist, unnumbered,** named for the moment it's checked ("Before
  committing", "After writing", "Before building"). Each box is something that can be checked.
- About 10 KB at most (`npm run check:context` warns over).

## 3. The description

Claude chooses a skill from its description alone, before reading anything else, so in about 300
characters it says:

- **what it does**, as the work it covers;
- **when to use it**: the requests ("record that we decided X") and the moments (before every
  commit) that should load it;
- **what it replaces**, when a command or an edit by hand would seem to do ("Use instead of
  `gh issue create`"): Claude passes over a skill for work it can already do without one;
- **its confusable siblings**, and what each is for instead: "What's agreed about a part:
  `write-design-page`". When you add a skill, add it to the description of each sibling it could be
  mistaken for, too.

Every session lists every skill's name and description, within a budget a share of the context window
wide. Over it, Claude Code drops the descriptions of the skills used least, and those skills are then
picked by name alone. `npm run check:context` fails when the repository's skills would take more than
their share (`edit-context`): if a description runs long, shorten it; if not, a code owner
raises `skillListingBudgetFraction` in `.claude/settings.json`, and the pull request says so.

## 4. The steps

- **Commands that run as written** from the repository root, in `sh` blocks, with placeholders in
  `<angle brackets>`. Try each one.
- **Point, don't copy.** Name the rule, page, ADR, export or story that holds a fact, and link it.
  Name past work by its path while it exists, or by commit once it's gone (`git show f23abf1`).
- **Hand work to another skill as a step.** Where its work begins, write "invoke `write-adr` with
  `new "<decision>"`", in a form its `argument-hint` gives: a name in brackets reads as a reference, and
  a session opens the file instead of loading the skill. Names that only say who owns something stay
  plain ("`edit-context`'s question").
- **Never cite a numbered section of another skill, nor link to its files:** that asks for a lookup.
  `npm run check:context` fails on one.
- **Made-up examples go in code** (backticks or a fence): the context check reads code in Markdown
  as an example and skips its links and citations.
- **Hold for anyone.** Skills load for every contributor: name a role ("a code owner",
  `.github/CODEOWNERS`), never a person, and no personal paths or memory.
- **Reading that would flood the session** (a whole area, many files) goes to a subagent where the
  session may start one: say which kind (Explore for lookups, general-purpose for synthesis), exactly
  what it returns, and how to do the reading without one.
- **MFDIY's writing:** plain words, short sentences, British spelling.

## 5. Scripts and references

- **A script for every mechanical step** (numbering, templates, listing, checking), in `scripts/`,
  in TypeScript that Node runs as is: `node .claude/skills/<skill>/scripts/<name>.ts`; one that
  imports a workspace package runs with `npx tsx`, as Node can't load their TypeScript
  (`add-signal`'s `check-hello.ts`). It finds the
  repository with `git rev-parse --show-toplevel`, starts with a comment giving its usage, prints
  what it did, and exits with 1 on failure. It passes `npx eslint <script>` and a strict type
  check:

  ```sh
  npx tsc --noEmit --strict --module nodenext --target es2024 --types node --allowImportingTsExtensions --erasableSyntaxOnly <script>
  ```

- **References** in `references/`, for parts read only now and then. Each opens with when to read
  it ("Read before changing a dependency."), and `SKILL.md` links it with the same words.
- **Allowing a script:** don't add it to `.claude/settings.json`. That file is shared, allows
  commands and runs hooks, so it stays small and only a code owner changes it, never Claude. To run
  a script without a prompt, each person allows it in their own `.claude/settings.local.json`
  (gitignored), or with `/permissions`.

## 6. Try it once

Use the skill on a real task, or a throwaway one, as written. Every place you had to step off the
page is a fix to the skill, made before the pull request. Say in the pull request what it was tried
on, and what wasn't tried and why.

## Before committing

- [ ] The description says what, when and its siblings, and those siblings' descriptions name it
      where it could be mistaken for them.
- [ ] Numbered steps, then an unnumbered checklist.
- [ ] Every command ran as written; every name it cites exists (`git grep`), and every claim about
      what code does (what a prop takes, what a tool makes) was read in that code.
- [ ] Scripts pass `npx eslint` and the type check.
- [ ] Rules or skills that should send work here point at it (the `workflow` rule names
      `start-work`, say).
- [ ] The skill was tried once, and fixed with what went wrong.
- [ ] `npm run check:context` passes: it also checks that `name` matches the folder, that every
      script and reference is named in `SKILL.md`, and that every skill's description still fits the
      listing's budget.
- [ ] `npx prettier --write` on the files you wrote.
