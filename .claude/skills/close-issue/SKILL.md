---
name: close-issue
description: Close a GitHub issue: with the pull request that solves it, as an answered Investigation, as a parent whose boxes are met, or as not wanted or a duplicate. Use when one looks done, its last sub-issue closed, or nobody wants it. Changing one: `write-issue`; the pull request: `create-pull-request`.
argument-hint: '[<n>]'
---

# Close an issue

An issue closes when its problem is gone, or when someone decides it won't be solved. Either way, whoever opens
it later can see why.

## 1. Is the problem gone?

Read the issue (`gh issue view <n> --comments`) and check each box under What success looks like, where it says
to look. Tick the ones that are met. A box that isn't: the issue stays open, or, when only a small part is
left, that part becomes an issue of its own (`write-issue`) that this one links to.

## 2. Close it

- **A pull request solves it:** its description says `Closes #NN`, and merging it closes the issue. It also
  updates the knowledge page the work changed (`create-pull-request`).
- **An `Investigation`** may end in an answer instead of a change. Put what's settled where it belongs (a page,
  a record: `edit-context`, section 1) and file what it led to, then close it with a comment that says what was
  found and links both: `gh issue close <n> --comment "<answer>"`.
- **A parent** closes when its own boxes are met, which its last sub-issue closing doesn't prove, and GitHub
  doesn't do it for you. The pull request that meets the last box says `Closes` for the sub-issue and the
  parent. A box still unmet is another sub-issue (`split-issue`).
- **Not wanted any more:** `gh issue close <n> --reason "not planned" --comment "<why>"`, once a code owner
  agrees.
- **A duplicate:** `gh issue close <n> --duplicate-of <other>`, after adding to the other what only this one
  says.

## 3. What it held up

`gh issue view <n> --json blocking,parent` names what waited on it and its parent. For each issue that nothing
else holds back, check that the wait is really over and set `Todo` (`write-issue`, section 5). For a parent,
ask whether its boxes are met now.

## After closing

- [ ] Every box is met, or the comment says why it's closed without.
- [ ] What was found or settled is in the repository, not only in the issue.
- [ ] What it blocked is in `Todo`, or still says what it waits on; its parent was checked.
