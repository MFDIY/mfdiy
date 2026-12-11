# Workflow

- Before starting work, run `git fetch origin` and branch from the fresh `origin/main`, in a worktree or
  a fork (ADR-0003). Rebase a branch made from a stale base before building further.
- Every change lands through a pull request, merged with a merge commit. Never push to `main` or
  force-push.
- Merge only once the maintainer has seen the result and asked. Agreeing a direction isn't approving
  what was built: leave the pull request open and name what to look at (a story, a page, a device).
- A change to how something looks, or a new interaction, opens as a draft with the options side by side,
  and is finished once the maintainer has chosen.
- Before committing, follow the `verify` skill and say what you ran.
