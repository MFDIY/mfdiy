# Workflow

- Before starting work, run `git fetch origin` and branch from the fresh `origin/main`, in a worktree or
  a fork (ADR-0003, the `start-work` skill). Rebase a branch made from a stale base before building
  further.
- Every change lands through a pull request (the `create-pull-request` skill), merged with a merge
  commit. Never push to `main` or force-push. It normally closes an issue (`Closes #NN`): remind the
  person when one doesn't.
- Merge only when the person you're working with asks. A contributor's pull request first needs an
  approving review from a code owner (`.github/CODEOWNERS`); a code owner's own can't be approved on
  GitHub, so their asking is the approval. Agreeing a direction isn't approving what was built: leave
  the pull request open and name what to look at.
- Before committing, follow the `verify` skill and say what you ran.
- Track work in GitHub issues, never in another tool (ADR-0015, the `write-issue` skill); choose
  what's next with `triage-issues`.
