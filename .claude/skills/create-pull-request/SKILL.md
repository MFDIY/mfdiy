---
name: create-pull-request
description: Commit, push and open a pull request: messages, the description template, the records it adds, stories and baselines touched, what to try, attribution; then reviews and merging. Use when a change is ready for review or needs a draft. Checks before it: `verify`; options to choose: `compare-looks`.
argument-hint: '[draft]'
---

# Create a pull request

Every change lands through a pull request (ADR-0003, the `workflow` rule). Its description is
where a code owner learns what changed, what to look at and what approving it accepts, often
without having seen the conversation, so it has to stand on its own.

## 1. Ready?

- [ ] `verify` done for this change, and you can say what ran.
- [ ] The branch is up to date with `main` (`start-work`, section 2).
- [ ] The context changed with the code, in this pull request: a correction or a new convention
      (`edit-context`), behaviour a knowledge page describes (`write-knowledge-page`), a decision
      that was agreed (`write-adr`).
- [ ] Nothing private: no personal notes, people's names, email addresses or personal paths (the
      `principles` rule). The repository is public.

## 2. Commit

- **Subject:** what changes, led by the area: `Bar: segment gaps and zero's cut, 0.04 of a cell`,
  `Themes: Safelight joins the standard themes`. Plain words, British spelling, about 72 characters
  at most. Cite the records it follows in brackets at the end: `(ADR-0003)`, or legacy `(0018)`.
- **Body:** why, and what someone checking it should know: measurements, what was chosen over what,
  the story to open. Baselines that changed, and why (`verify`, section 2). Wrap at about 72.
- **Attribution:** end the message with the lines Claude Code gives the session for it.
- Let the commit hook run (it lints, formats and runs `npm run check:context`); never `--no-verify`.
  A hook failure is a problem in the change: fix it and commit again.
- Several commits are fine when each is a step that stands on its own.

## 3. Gather the facts

```sh
node .claude/skills/create-pull-request/scripts/pr-facts.ts
```

It lists the branch's commits and its files by kind against `main`: records added or changed,
knowledge pages, context (rules, skills, `CLAUDE.md`, the roadmap), stories, baselines by story
name, `package.json` files, and anything not yet committed. Every line it prints belongs in the
description.

## 4. The description

Write it to a file outside the repository (a temporary folder), in this shape. Leave out any
section with nothing in it.

```markdown
<One paragraph: what changes and why, for a reader who hasn't seen the conversation. Closes #N, or
"Completes S3 of the AI-first plan", if it does.>

## What's in it

- <One bullet per part: what it does now, naming the files, exports or stories.>

## Records

Approving this pull request accepts ADR-NNNN (<title>)<, superseding ADR-NNNN>. Knowledge pages
changed: <page>, <what changed in it>.

## To try

- <Storybook: `npm run dev -w @mfdiy/<workspace>`, then <Group/Component> → <Story>: what to look
  for. Or the page or device, and what to do there.>

## Baselines

- <Story>: <added | changed | removed>, because <why>.

## Context

- <Rule, skill or page>: <the correction or convention it carries>.

## Checked

- <What ran, and the result. Anything skipped, and why.>

<The attribution line Claude Code gives the session.>
```

- **Title:** like a commit subject; for a session of a plan, name it (`AI-first S3: …`).
- **To try** is required for any change to a look, motion or feel (the `contributing` rule):
  reviewers judge those by trying them.
- **Records** are required when the branch adds an ADR, since approving the pull request accepts it
  (ADR-0002).
- Point at the diff rather than retelling it; the description says what the diff can't.

## 5. Open it

```sh
git push -u origin HEAD
gh pr create --title "<title>" --body-file <file>             # add --draft when below
gh pr create --repo MFDIY/mfdiy --title "<title>" --body-file <file>   # from a fork
```

- **A draft** when options wait for a choice (`compare-looks`) or the work isn't finished; say
  what it waits on in the first paragraph. Ready otherwise: it could merge as it is.
- Give the person the link, and what to look at first.

## 6. After it's open

- **Review comments:** fix them in new commits and push; never force-push. Answer each comment
  with what changed, or why not.
- **Keep the description true.** When the change moves on, edit the description to match
  (`gh pr edit <number> --body-file <file>`).
- **Merging:** only when the person you're working with asks, and a contributor's pull request
  only once a code owner has approved it (the `workflow` rule). Agreeing a direction isn't
  approving what was built: leave it open and name what to look at. Merge with a merge commit,
  never a squash or a rebase: `gh pr merge <number> --merge`.

## Before handing over

- [ ] The description has every line `pr-facts.ts` printed, and leaves out empty sections.
- [ ] It's a draft if it waits on a choice or isn't finished, and says on what.
- [ ] The person has the link, what to look at first, and what approving it accepts.
- [ ] Nothing was merged without being asked.
