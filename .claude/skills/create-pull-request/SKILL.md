---
name: create-pull-request
description: Commit, push and open a pull request: messages, the description, records and baselines, what to try; then answering reviews, merging. Use when a change is ready or needs a draft, instead of `gh pr create`. Checks first: `verify`; options: `compare-looks`; someone else's: `review-pull-request`.
argument-hint: '[draft]'
---

# Create a pull request

Every change lands through a pull request (ADR-0003, the `workflow` rule). Its description is
where a code owner learns what changed, what to look at and what approving it accepts, often
without having seen the conversation, so it has to stand on its own.

## 1. Ready?

The context changes with the code, in this pull request. For each that applies, before the checks:

- **A correction or a new convention:** invoke `edit-context` with `where "<it>"`.
- **Behaviour a knowledge page describes**, in an area that still has pages: invoke `write-knowledge-page` with `update <page>`.
- **A decision that was agreed:** invoke `write-adr` with `new "<decision>"`.

Then invoke `verify`, unless its checks have run since the last change.

- [ ] `verify` is done for this change, and you can say what ran.
- [ ] The branch is up to date with `main` (`start-work`).
- [ ] Nothing private: no personal notes, people's names, email addresses or personal paths (the
      `principles` rule). The repository is public.

- [ ] You know which issue it finishes (below).

**Which issue does it finish?** A pull request normally closes one, so that merging it is all it takes to
finish the issue. Find it: the one the work started from (`start-work`), else invoke
`write-issue` with `find "<words>"`. Check each box under its What success looks like against the change:

- **Every box is met:** the description says `- Closes #NN`, a bullet and a closing word for each issue.
- **Some are:** say `- Part of #NN` and which boxes are left, as a closing word would close it unfinished. If
  it can't be finished in one pull request, invoke `split-issue` with it, and close the sub-issue instead.
- **It's the last sub-issue:** check the parent's own boxes too. When they're all met, close both.
- **There's none:** that's allowed, but not what's expected, so tell the person when you hand over (section
  5). Don't file one only to close it.

## 2. Commit

- **Subject:** what changes, led by the area: `Bar: segment gaps and zero's cut, 0.04 of a cell`,
  `Themes: Safelight joins the standard themes`. Plain words, British spelling, about 72 characters
  at most. Cite the records it follows in brackets at the end: `(ADR-0003)`.
- **Body:** why, and what someone checking it should know: measurements, what was chosen over what,
  the story to open. Baselines that changed, and why. Wrap at about 72.
- **Attribution:** end the message with the lines Claude Code gives the session for it.
- Let the commit hook run (it lints, formats and runs `npm run check:context`); never `--no-verify`.
  A hook failure is a problem in the change: fix it and commit again.
- Several commits are fine when each is a step that stands on its own.

## 3. Gather the facts

```sh
node .claude/skills/create-pull-request/scripts/pr-facts.ts
```

It lists the branch's commits and its files by kind against `main`: records added or changed,
knowledge pages, context (rules, skills, `CLAUDE.md`), stories, baselines by story
name, `package.json` files, and anything not yet committed. Every line it prints belongs in the
description.

## 4. The description

Write it to a file outside the repository (a temporary folder), in the shape of
`.github/pull_request_template.md`: Context, Changes, Considerations. Its comments say what each
holds, and stay out of the description. Leave Considerations out when nothing else was weighed, and
end with the attribution line Claude Code gives the session.

- **Title:** like a commit subject.
- **Every issue or pull request it mentions goes in a bulleted list,** in every section. GitHub shows a
  reference's title and state in a list item, and only a bare `#NN` link in a paragraph. The title lands
  where the number stood, so give each a bullet of its own, with at most a few words before it
  (`- Closes #NN`, `- Follows #NN`), and let the prose say in words what it's about.
- **Context:** a paragraph or two, bullets if it helps, then the list of what it closes, is part of or
  follows. With no issue to close, say in a sentence why there's none.
- **Changes, a bullet each,** short: point at the diff rather than retelling it, and say what the
  diff can't. Every group `pr-facts.ts` printed is covered:
  - an ADR it adds: "Approving this accepts ADR-NNNN (<title>)", since it does (ADR-0002);
  - the knowledge pages and context it changes, and the correction or convention each carries;
  - baselines added, changed or removed, by story, and why;
  - for a look, motion or feel, where to try it, the story or page and the device, as reviewers
    judge those by trying them (the `contributing` rule);
  - what ran to check it, and anything skipped, with why.
- **Considerations:** the other ways to solve it that were weighed, and why this one won, so a
  reviewer can tell a choice from an accident.

## 5. Open it

```sh
git push -u origin HEAD
gh pr create --title "<title>" --body-file <file>             # add --draft when below
gh pr create --repo MFDIY/mfdiy --title "<title>" --body-file <file>   # from a fork
```

- **A draft** when options wait for a choice (`compare-looks`) or the work isn't finished; say
  what it waits on in the first paragraph. While it waits for a choice, its issue has the `needs decision`
  label; take it off once the choice is made. Ready otherwise: it could merge as it is.
- **Check that GitHub made the link:** `gh pr view --json closingIssuesReferences --jq '.closingIssuesReferences[].number'`
  prints every issue that merging will close. Missing one: the word or the number is wrong. One too many: a
  closing word before a number you only meant to mention.
- Give the person the link, and what to look at first. **When it closes no issue, remind them:** say so in a
  sentence, name the open issue that comes closest if there is one, and leave it to them.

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

- [ ] No `#NN` in the description stands outside a bulleted list.
- [ ] Changes covers every group `pr-facts.ts` printed, and Considerations is there when something
      else was weighed.
- [ ] It's a draft if it waits on a choice or isn't finished, and says on what.
- [ ] `closingIssuesReferences` lists what it finishes and nothing else, or the person was told it closes
      no issue.
- [ ] The person has the link, what to look at first, and what approving it accepts.
- [ ] Nothing was merged without being asked.
