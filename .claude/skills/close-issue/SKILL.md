---
name: close-issue
description: Close a GitHub issue by hand, when no pull request will: an answered Investigation, a parent whose boxes are met, one nobody wants, a duplicate. Use instead of `gh issue close`. Merging a pull request closes its own (`create-pull-request`). Changing one: `write-issue`.
argument-hint: '<n>'
---

# Close an issue by hand

Most issues close themselves when the pull request that says `Closes #NN` merges (`create-pull-request`). This is for the few that end any other way. If a change still has to be made, stop here: it needs a
pull request.

## 1. Close it

Read it first (`gh issue view <n>`, then `gh issue view <n> --comments`), and if anything is left of it, invoke
`write-issue` with `new "<title>"` for it. Then, by how it ended:

- **An `Investigation` with an answer, and nothing to change:** file what it led to, then
  `gh issue close <n> --comment "<what was found, with links>"`. An answer that belongs in the repository (a
  page, a record: `edit-context` says where) is a change, so its pull request closes the issue.
- **A parent** whose last sub-issue closed without closing it, as GitHub doesn't do it: check each of its own
  success boxes. All met: `gh issue close <n> --comment "<where each was met>"`. One unmet is another sub-issue:
  invoke `split-issue` with the parent.
- **Solved already,** by a pull request that didn't name it: `gh issue close <n> --comment "Solved by #NN"`.
- **Not wanted any more,** once a code owner agrees: `gh issue close <n> --reason "not planned" --comment "<why>"`.
- **A duplicate:** `gh issue close <n> --duplicate-of <other>`, after adding to the other what only this one
  says.

## 2. What it held up

`gh issue view <n> --json blocking,parent` names what waited on it and its parent. For each one that nothing
else holds back, invoke `write-issue` with its number to check that it can really go ahead, and look at the parent's boxes.

## After closing

- [ ] A comment, or the duplicate's link, says why it's closed.
- [ ] Nothing it found is only in the issue.
- [ ] What it blocked can go ahead, or still says what it waits on; its parent was checked.
