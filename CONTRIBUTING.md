# Contributing to MFDIY

> **Code contributions aren't open yet.** They open once the
> [Open for contributions](https://github.com/MFDIY/mfdiy/milestone/2) milestone is finished: until then,
> parts of what this page describes are missing or untried, and a pull request may wait a long time.
> What helps now:
>
> - **Report a problem**, or something you miss, as an
>   [issue](https://github.com/MFDIY/mfdiy/issues/new/choose).
> - **Comment on an [issue](https://github.com/MFDIY/mfdiy/issues)** you have too, or know more about.
> - **Try MFDIY** ([Set up](#set-up)) on your own phone, tablet or touchscreen, and say what went wrong.
>
> The rest of this page is how contributing code will work.

Thanks for helping. MFDIY is built by directing [Claude Code](https://claude.com/claude-code), and the
repository carries everything a session needs to know: [`CLAUDE.md`](CLAUDE.md) is the map, rules in
`.claude/rules/` load for the files you touch, and skills in `.claude/skills/` walk through each kind
of work. You can contribute without Claude Code too: the skills are plain Markdown, and the steps
they give are the same for everyone.

## Find something to work on

Work is tracked in [GitHub issues](https://github.com/MFDIY/mfdiy/issues), nowhere else
([ADR-0015](docs/adrs/ADR-0015-track-all-of-mfdiy-s-work-on-github.md)). Each describes a problem
and what success looks like, not a fix. Its status says where it is: `Backlog` is ready to be taken,
`Draft` still needs thought or a decision (talk it through on the issue before building), and in
`Todo` or later someone has it. A blocked one links to the issue it waits on. Priority says how much
the problem hurts, and effort how big the work looks. A `Large` one is too big for one pull request:
take one of its sub-issues, or say on it that you'd like to help split it.

Start with [the ones that suit a first change][first], or see [everything that's free to take][free]:
ready, with nobody assigned and nothing in the way. Say on the issue that you're taking it, and a code
owner assigns it to you, so nobody else starts the same work. One labelled `needs hardware` has to be
tried on a real device or a Windows PC, or with the game running, before it's finished.

Found a problem with no issue? File one first (the `write-issue` skill, or the issue form), and wait for
a code owner to agree it's wanted before building anything large.

[first]: https://github.com/MFDIY/mfdiy/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22+no%3Aassignee
[free]: https://github.com/MFDIY/mfdiy/issues?q=is%3Aissue+is%3Aopen+status%3ABacklog+no%3Aassignee+has%3Atype+-is%3Ablocked+-field.effort%3ALarge

A vulnerability is the exception: report it privately, as [`SECURITY.md`](SECURITY.md) says, never in an
issue.

## Set up

You need, on Windows, macOS or Linux:

- [Git](https://git-scm.com/downloads); on Windows, Git for Windows with its default settings.
- [Node](https://nodejs.org), in the version [`.tool-versions`](.tool-versions) names. npm comes with it.
- [GitHub's command line](https://cli.github.com), `gh`, which the skills use for issues, pull requests and
  CI's screenshots.
- [Claude Code](https://claude.com/claude-code), if you work with it.

Then:

1. Fork the repository, clone your fork, and add the original as `upstream`:

   ```sh
   git remote add upstream https://github.com/MFDIY/mfdiy.git
   ```

2. Install the dependencies: `npm ci`. The story tests also need a browser, once: `npx playwright install chromium`.
3. Sign in to GitHub: `gh auth login`, then `gh auth setup-git` so git pushes with the same sign-in.
   Without it, a session's first push waits on a window it can't see.
4. `npm run dev` runs the bridge on simulated telemetry and the app on http://localhost:4000. The rest
   of the commands are in [`CLAUDE.md`](CLAUDE.md#commands).

You don't need the game: the bridge's simulator stands in for it.

## Make a change

Every change lands through a pull request from a branch of its own
([ADR-0003](docs/adrs/ADR-0003-land-every-change-through-a-pull-request.md)). Three skills cover the
way there; in Claude Code, ask for them by name or let the session pick them:

| Step                    | Skill                                                                |
| ----------------------- | -------------------------------------------------------------------- |
| Branch from `upstream`  | [`start-work`](.claude/skills/start-work/SKILL.md)                   |
| Check before committing | [`verify`](.claude/skills/verify/SKILL.md)                           |
| Commit and open the PR  | [`create-pull-request`](.claude/skills/create-pull-request/SKILL.md) |

Other skills cover the work that keeps coming back: a widget, a theme token, a `packages/ui`
component, a signal from the game. Each skill's description says when to use it.

A few scripts in the skills ask permission each time Claude Code runs them. To stop the prompts,
allow them in your own `.claude/settings.local.json` (it isn't committed), or with `/permissions`.
`.claude/settings.json` is shared and only a code owner changes it.

### What CI checks

Every pull request runs lint, formatting, types, unit tests, the context check and every story's
screenshot (`.github/workflows/ci.yml`); the commit hook runs some of them as you commit. Screenshots
are compared only in CI, with Linux baselines that only CI makes, as a screenshot holds only where
it was made ([Testing](docs/knowledge/development/testing.md#screenshots)). When CI finds
new or changed screenshots, its summary lists them, and `npm run screenshots:linux` brings them into
your branch to read and commit (the `verify` skill).

### Context changes with the code

A wrong answer from Claude is a gap in the context. When a session gets something wrong, fix the
rule, skill or knowledge page that should have prevented it, in the same pull request
([ADR-0001](docs/adrs/ADR-0001-keep-shared-context-in-the-repository-and-load-it.md), the
`edit-context` skill).

## Looks, feel and decisions

- **Code owners choose looks and interactions** ([`.github/CODEOWNERS`](.github/CODEOWNERS)). Build
  the options side by side, in a Compare story on a draft pull request, and say which you'd pick (the
  `compare-looks` skill). Motion and feel are judged by trying them, so name the story or page to try.
- **Change only what the task asks.** Sizes, type, spacing and colours beyond it are proposed, not
  changed.
- **Every look on an MFD comes from its theme**, and everything works on phones, tablets and desktops,
  the builder included.
- **Decisions are ADRs** in [`docs/adrs/`](docs/adrs/README.md). Write the one your change needs as
  the decision you propose (the `write-adr` skill); approving the pull request accepts it. Build on
  accepted decisions rather than reopening them; a change of mind is a new record.

## Reviews and merging

A code owner reviews every pull request, and it merges once one approves it, with a merge commit.
[What a review checks](.claude/skills/review-pull-request/SKILL.md#4-what-a-review-checks) is the same
list for everyone, so you can go through it yourself first. Changes to what runs on other people's
computers or steers their sessions (`.claude/`, npm scripts, dependencies, workflows) are read before
anything else, so say why each is needed. Your first pull request's
checks start once a code owner lets them run.

Keep the description true as the change moves on, and answer review comments with new commits
rather than force-pushing. Say which issue it finishes (`Closes #NN`), so merging it closes the
issue. One without an issue is allowed, but say why.

## Keep it public

The repository is public: no private notes, people's names, email addresses or personal paths in
code, commits or pull requests. MFDIY is an unofficial fan project, so never use a game's trademarks
in its name or branding.

## License

MFDIY's core is [MIT](LICENSE), and contributions to it are under the same licence.
