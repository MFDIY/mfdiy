---
name: detect-drift
description: Audit rules, skills, design pages, ADRs and `CLAUDE.md` against the code for drift the context check can't see: renamed names, claims the code contradicts, commands that fail, personal paths or memory. Use after big changes or when context misleads. Fixing: `edit-context`, `write-skill`.
argument-hint: '[all | rules | skills | design | adrs | <path>]'
---

# Detect drift

Prose drifts from the code it describes: a rule names an export that was renamed, a page describes
behaviour that has since changed, a skill's command takes other flags now. A session that trusts
drifted context does the wrong thing confidently. `npm run check:context` catches what's mechanical
(links, paths, globs, citations, budgets); this skill finds the rest, by reading the context
against the code, and fixes it or reports it. It's the drift audit ADR-0001 relies on to keep the
context's many files true.

## 1. The mechanical check first

Run `npm run check:context` and fix what it reports, so the audit starts from context that at least
resolves.

## 2. Scope

From the argument, or ask:

- **A layer:** `rules`, `skills`, `design`, `adrs`, or `all` (with `CLAUDE.md`).
- **A path:** the context about some code: the rules it loads
  (`node .claude/skills/edit-context/scripts/context.ts match <path>`), the design pages whose
  `code` covers it, the ADRs those pages cite, and the skills that name it
  (`git grep -l <path> -- .claude`).

For more than a handful of files, give each layer to its own subagent (general-purpose), where the
session may start one, asking for findings in the shape of section 4 and nothing else, so the reading
stays out of this context. Otherwise go through one layer at a time.

## 3. What to check

**Every name.** Each file, folder, export, prop, token, story, script, command and flag the text
names still exists and is spelled so: `git grep` for each; for stories, the title and export in
the `.stories.tsx`; for commands, `package.json`'s scripts and the script's own usage line.

**Every claim**, against the code it's about:

- **Rules:** each must or never still matches how the code is written: sample a few files under
  its `paths`. A rule the code broke everywhere is either wrong or not followed; ask which. Its
  `paths` cover where it matters: `match` on a file it should load for.
- **Skills:** each step still works with today's tooling. Run what is safe to run (read-only
  commands, `--help`, a dry run); read the rest against the configs and scripts they use.
- **Design pages:** How it works matches the code under `code`. A page that describes mechanism
  (files and functions walked through, tokens, defaults, limits, lists the code enumerates) is drift
  waiting to happen, even where it's still true: report it as Loose, and cut it with
  `write-design-page`. Open work on a page belongs in an issue (ADR-0050). Every ADR in `decisions`
  links back on its Design line, and a rule names each page for the files it covers.
- **Doc comments:** a reason an obvious change fails still holds, and no comment names open work.
- **ADRs:** never edited. Check that the code still follows each Accepted record and its Design
  line points at live pages.
- **`CLAUDE.md`:** the layout matches the folders and `package.json`'s workspaces, and every command
  runs.

**Nothing personal or private,** as the repository is public and a contributor's session has no
memory: no personal paths, home folders, shell aliases, people's names or email addresses, and no
step that relies on personal memory ("as you remember", a memory's name). Start from

```sh
git grep -nE '/Users/|/home/|C:\\Users|~/\.|@gmail|@users\.noreply' -- CLAUDE.md .claude docs ':!.claude/skills/detect-drift'
```

and read every hit.

## 4. Report

One table, most misleading first:

| Where       | It says          | The code says          | Fix                                 |
| ----------- | ---------------- | ---------------------- | ----------------------------------- |
| `file:line` | the claim, short | what's true, with path | edit / ask / new ADR / fix the code |

- **Wrong:** would make a session do the wrong thing. **Stale:** names something gone or renamed.
  **Loose:** vague enough to be read either way.
- Note what you couldn't check, and why.

## 5. Fix

- **The prose is wrong, the code right** (a rename, a moved file): fix the prose through
  the skill that owns it. Invoke `edit-context` with `rule <topic>`, `write-skill` with
  `update <skill>` or `write-design-page` with `update <page>`, then `create-pull-request` once,
  for one pull request that lists each drift it fixes.
- **The code is wrong, the prose right:** a bug; fix it in its own pull request, or report it.
- **Not clear which, or a decision changed:** ask a code owner. An ADR the code no longer follows is
  never edited: either the code goes back, or once agreed, invoke `write-adr` with
  `supersede <N>`.

## After the audit

- [ ] `npm run check:context` passes.
- [ ] Every finding is in the table, with a fix or a question, and what couldn't be checked is said.
- [ ] Prose fixes are in one pull request that lists each drift; code fixes and open questions are
      reported, not folded in.
- [ ] No ADR was edited, beyond its Status or Design line.
