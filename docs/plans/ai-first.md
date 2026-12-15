# Plan: an AI-first repository

MFDIY is built by directing Claude Code, and outside contributors will run their own sessions with no
prior knowledge of the repository. This plan moves the project's context out of one large `CLAUDE.md`,
29 long decision records and personal memory into layers that load when a task needs them, so every
session, ours or a contributor's, starts aligned and needs less correcting. The design is in
[ADR-0001](../adrs/ADR-0001-keep-shared-context-in-the-repository-and-load-it.md),
[ADR-0002](../adrs/ADR-0002-record-decisions-as-adrs-that-never-change-and-move-the.md) and
[ADR-0003](../adrs/ADR-0003-land-every-change-through-a-pull-request.md).

**Every session is done.** What's left is everyday work: issues on GitHub (ADR-0015), and the skills.

## Resuming

How each session was run. Start one with: **"Continue the AI-first plan in `docs/plans/ai-first.md`:
start S*n*."** (the first session not done in the table below). The session then:

1. Fetches `origin/main` and works in a worktree (ADR-0003); one pull request per session.
2. Reads this file, ADR-0001 to ADR-0003, and the skills the session uses.
3. Follows the principle the maintainer set for this plan: **build the skill before its output.**
   Write or update the skill that produces something, always through the `write-skill` skill, then
   produce it with the skill, and fix the skill (again through `write-skill`) whenever its output needs
   correcting.
4. Agrees with the maintainer before recording any decision, and proposes before restructuring
   (areas in S4–S8 are proposed first).
5. Before finishing: ticks the session's criteria here, marks the session Done and the next one Next
   (never "pending merge": the file should be right once the pull request merges), adds a line to the
   log, and says in the pull request which session it completes.

Sessions after S2 assume the previous session's pull request has merged. **S2 must run in the
maintainer's own Claude Code**, as it reads their personal memory.

## Agreed

- Layers and their homes, budgets, "a wrong output is a context bug", private notes only in personal
  memory: ADR-0001.
- Records: `ADR-NNNN` in `docs/adrs/`, never changed once merged, Accepted when their pull request is
  approved, no Proposed status; living knowledge pages in `docs/knowledge/`; legacy records rewritten
  area by area and turned into redirects; code citations updated once, at the end: ADR-0002.
- Every change through a pull request; design changes as drafts with options side by side: ADR-0003.
- An ADR records architecture, or a choice a newcomer wouldn't expect; design (looks, motion, layout,
  tuned values) lives on knowledge pages, as it keeps changing: `write-adr`.
- All work is tracked on GitHub, never in another tool: ADR-0015, the `track-work` skill.
- A small `CLAUDE.md` stays (unlike a rules-only setup), as the map a newcomer's session reads first.
- Not now: mirrors for other agents (Cursor, `AGENTS.md`), automated evaluations of rules and skills.

## Sessions

| Session | What                                              | Status |
| ------- | ------------------------------------------------- | ------ |
| S1      | The writing skills, then the first records        | Done   |
| S2      | `edit-context`, then rules and a slim `CLAUDE.md` | Done   |
| S3      | Workflow skills and the context check             | Done   |
| S4      | Knowledge: themes and tokens                      | Done   |
| S5      | Knowledge: widgets                                | Done   |
| S6      | Knowledge: the builder                            | Done   |
| S7      | Knowledge: bridge, app and display                | Done   |
| S8      | Knowledge: product, beta and site                 | Done   |
| S9      | Trim the knowledge pages                          | Done   |
| S10     | Domain skills                                     | Done   |
| S11     | Ready for contributors                            | Done   |
| S12     | Sessions without memory                           | Done   |
| S13     | Update citations and remove redirects             | Done   |

### S1. The writing skills, then the first records

- [x] `write-adr`: four sections, Accepted from the start, never changed once merged, MFDIY's writing,
      a worked example, and the legacy redirect mode (`references/legacy-redirect.md`).
- [x] Its script, `scripts/adr.ts` (plain Node): `new` (numbering, template, `--supersedes` in both
      directions), `deprecate`, `index`, `legacy`. Tested on throwaway records and on 0018.
- [x] `write-knowledge-page`: template with `code` and `decisions` front matter; How it works, On
      trial, Open; about 1,200 words.
- [x] `docs/adrs/` with its generated index, and `docs/knowledge/README.md`.
- [x] ADR-0001 to ADR-0003, written with the skill; what the skill got wrong (file names over 90
      characters) fixed in the skill first.
- [x] This plan, and pointers to it from `CLAUDE.md`.

### S2. `edit-context`, then rules and a slim `CLAUDE.md`

- [x] First, the `edit-context` skill: where a piece of context goes (rule, skill, knowledge page, ADR,
      roadmap or issue, personal memory), how to write a rule (`paths:` scoping, short statements,
      pointing at sources of truth rather than copying them), and the budgets from ADR-0001.
- [x] Always-loaded rules, written with it: the philosophy (a wrong output is a context bug; build the
      skill before its output), maxims, workflow (ADR-0003), contributing. Rules load for everyone and
      can't tell who runs the session, so they hold for anyone and name a role, a code owner
      (`.github/CODEOWNERS`), where approval or choice is the rule; the maintainer's own way of working
      stays in their personal memory.
- [x] `CLAUDE.md`'s Code rules become path-scoped rules: styling and `.css.ts`, `packages/ui` and Base
      UI, instruments and `--mfd-*` tokens, stories, forms, schema and validation, bridge security,
      the site, and words players read (the legacy 0025 glossary).
- [x] Every shared convention in the maintainer's personal memory becomes a rule; the maintainer
      deletes those memories once the pull request has merged. Private notes, and how the maintainer
      likes to work, stay.
- [x] `CLAUDE.md`'s Current state moves word for word into an inbox in `docs/knowledge/` (not loaded),
      to be spread over pages in S4–S8. From then on, new status goes to its new home, not to
      `CLAUDE.md`.
- [x] "Next" and "Waiting on the maintainer" move to a roadmap file (until S11), and to GitHub issues once the
      maintainer agrees to creating them.
- [x] `CLAUDE.md` under 5 KB; everything loaded in every session under 10 KB.
- [x] The pull request maps every paragraph of the old `CLAUDE.md` to its new home.
- [x] A committed `.claude/settings.json`: safe commands allowed (lint, typecheck, test, git reads), and
      a SessionStart hook (`.claude/hooks/session-start.mjs`) that checks the Node version and
      `npm ci`, and warns when the checkout is behind `origin/main`.

### S3. Workflow skills and the context check

- [x] `start-work` (fetch, compare with `main`, worktree or fork branch, `npm ci`),
      `create-pull-request` (description template, records it adds, stories touched, attribution),
      `compare-looks` (a temporary prop and a Compare story, removed once the maintainer chooses),
      `detect-drift` (rules, skills, pages and records against the code). `verify` trimmed; checking
      motion on a second Storybook port joins it.
- [x] `npm run check:context`: fails on broken links, paths in backticks that don't exist, `paths:`
      and `code:` globs that match nothing, a stale ADR index, the hard budgets exceeded, and
      `ADR-NNNN` citations that don't exist; warns on citations of superseded records and on the
      soft budgets. Runs in lint-staged and
      `verify`.
- [x] Every skill description says when to use it and names its confusable siblings, in about 300
      characters at most.

### S4–S8. The knowledge base, one area per session

| Session | Area                    | Legacy records                                                                |
| ------- | ----------------------- | ----------------------------------------------------------------------------- |
| S4      | Themes and tokens       | 0002, 0022, 0027, 0028; `docs/research/mfd-fonts.md`                          |
| S5      | Widgets                 | 0018                                                                          |
| S6      | The builder             | 0001, 0006, 0007, 0008, 0009, 0023, 0024, 0026                                |
| S7      | Bridge, app and display | 0003, 0004, 0005, 0010, 0019, 0021; `docs/research/star-citizen-telemetry.md` |
| S8      | Product, beta and site  | 0011–0017, 0020, 0025, 0029                                                   |

For each, following `write-adr`'s `references/legacy-redirect.md` (S4 to S8 have done every one):

- [x] Propose the area's new ADRs and knowledge pages, and which old section goes where; the
      maintainer agrees before anything is written.
- [x] Knowledge pages (`write-knowledge-page`), then ADRs (`write-adr`).
- [x] Undecided ideas (e.g. 0011, 0012) become issues or Open sections, not records.
- [x] Every settled point of the old text checked off against its new home in the pull request.
- [x] Each old record turned into a redirect (`adr.ts legacy`), every row filled in.
- [x] The area's part of the inbox removed; after S8 the file is gone.
- [x] A path-scoped rule points the area's code at its pages.
- [x] No code changes.

### S9. Trim the knowledge pages

Pages hold only what the code can't say
([ADR-0044](../adrs/ADR-0044-keep-knowledge-pages-to-what-the-code-can-t-say.md)); S4 to S6 wrote theirs
with mechanism, which drifts.

- [x] Every page in `docs/knowledge/themes/`, `widgets/`, `builder/` and `design/`, and
      `app/showing-a-profile.md`, rewritten with `write-knowledge-page`: agreed behaviour, guards,
      design and status, no mechanism.
- [x] `npm run check:context` warns about no page's length.
- [x] Mechanism that guards something worth keeping becomes a test or a comment beside the code,
      listed in the pull request; nothing settled is dropped silently.
- [x] Every redirect row that links a page's section still resolves, which the context check now
      checks.
- [x] `detect-drift` on `knowledge` reports no mechanism.

### S10. Domain skills

- [x] Skills for work that keeps coming back, written with `write-skill`, each pointing at pages and
      code rather than restating them, and each tried once on a real or throwaway task: `create-ui-component`, `create-widget`,
      `add-widget-option`, `add-theme-token`, `create-standard-theme`, `add-signal`, `add-font`,
      `change-bridge-protocol`, `update-social-card`.
- [x] Each tried as written on a throwaway task in a scratch worktree, and fixed with what went wrong;
      `add-font` and `add-signal` gained scripts for the steps a session had to improvise.
- [x] The rules that should send work to them point at them (`site`, `ui`, `widgets`, `themes`,
      `bridge`), and `compare-looks` and `verify` name them where they could be confused.
- [x] What the research found unguarded filed as issues #100 to #104 (`track-work`).

### S11. Ready for contributors

- [x] CI runs lint, formatting, types, unit tests and `check:context` on every pull request, and every
      story's screenshot against Linux baselines only CI makes (legacy 0021): baselines can't match
      across platforms, not even x64 and ARM in one container, so runs elsewhere compare nothing.
- [x] `check:context` stays on every commit (0.6 s), with CI behind it; lint-staged now gives ESLint
      only the staged files, not the whole repository, and Prettier formats what CI checks.
- [x] The roadmap file moved to GitHub (ADR-0015): its items are issues (`track-work`), the first
      release's in a milestone, and the file is gone.
- [x] `CONTRIBUTING.md` (fork, `start-work`, `verify`, `create-pull-request`, how designs are proposed),
      pull request and issue templates, a contributing section in the README.
- [x] No rule or skill relies on a personal path, alias or memory (`detect-drift` checks).

### S12. Sessions without memory

- [x] Three typical tasks (add a theme token, add a `packages/ui` component, fix a widget bug) run in
      Claude Code with no personal settings, memory, skills or connectors loaded.
- [x] Every correction they need becomes a change to a rule, skill or page, and the task runs again:
      none needed one.
- [x] Done when all three need no steering beyond the task itself.

### S13. Update citations and remove redirects

- [x] A script lists every citation of a legacy record and suggests its target from the redirect
      tables and the file's area; Claude settles the ambiguous ones by reading the code.
- [x] No code or doc cites a legacy record; `check:context` now fails on one.
- [x] The redirects are deleted (git keeps them).
- [x] `docs/decisions/` and the legacy notes in the skills, `CLAUDE.md` and the indexes are gone.

## Log

- **S1** (2026-12-09, PR #61): `write-adr` and `write-knowledge-page`, ADR-0001 to ADR-0003, this plan.
  Learned: cap file names (added to the script), and write the skill before its output, which moved
  `edit-context` to the start of S2.
- **S2** (2026-12-11, PR #62): `edit-context` (with `scripts/context.ts`: budgets, which rules a file loads,
  globs that match nothing), 3 always-loaded and 14 path-scoped rules, `.github/CODEOWNERS`, `CLAUDE.md`
  from 59 KB to 4 KB (6.6 KB loaded in every session), the inbox in `docs/knowledge/`, a roadmap file,
  `docs/decisions/README.md` and the SessionStart hook. Learned: check every name a rule cites (one
  was wrong) and fix links in moved text (both added to the skill). Claude may not write
  `.claude/settings.json` itself, as it allows commands and runs a hook; the maintainer added it.
  Rules can't load by who runs the session, so "working with the maintainer" became neutral
  `contributing` rules that name a code owner, and the maintainer's working style went back to memory.
- **S3** (2026-12-11, PR #64): `edit-context` gained "Writing a skill" and `npm run check:context` (in
  lint-staged on every commit, 0.3 s), then `start-work`, `create-pull-request` (with
  `scripts/pr-facts.ts`), `compare-looks` and `detect-drift`; `verify` from 9.6 KB to 8.1 KB with
  motion, hover and press on a second Storybook port, its pitfalls and dependencies in `references/`;
  every description under 300 characters, naming its siblings. Learned: the citation check must see
  untracked files (a commit's new files aren't tracked yet), and paths git ignores
  (`.claude/worktrees/`) can't be checked; code in Markdown marks an example, so made-up citations
  go in code. `detect-drift` tried on the rules (every name they cite exists; no personal paths).
  Then, asked in review, "Writing a skill" became the `write-skill` skill (`edit-context` back to
  8.8 KB), and the session's skills were audited against it: final checklists added or unnumbered,
  four code spans split over lines (now a check), `detect-drift` citing its ADR and fixing skills
  with `write-skill`. Trying `compare-looks` on a throwaway found two errors: `Comparison`'s tokens
  apply to a whole table, not a row, and a Compare story needs its screenshot, both to look at and
  to show in the pull request. Learned: check claims about code in the code, not only its names.
  Decided in review: only ADR-0001's two "under" budgets fail (`CLAUDE.md`, everything loaded in
  every session); the "about" ones warn. New scripts aren't allowed in the shared
  `.claude/settings.json`; each person allows them in their own `.claude/settings.local.json`. The
  check keeps running on every commit until S11 reassesses it with CI.
- **S4** (2026-12-11, PR #70): themes and tokens. Ten knowledge pages (`docs/knowledge/themes/`, and
  `docs/knowledge/design/` for the brand's design language, which 0022 also held), ADR-0004 to
  ADR-0014, legacy 0002, 0022, 0027 and 0028 as redirects, issues #65 to #69 for 0002's undecided
  ideas, and the font research rewritten as reference. A subagent checked the pages against the code
  and found nine errors, among them points where the records had drifted from the code (when
  `themes.test.ts` runs, the theme editor's head column, the sections' states). Learned: ADR titles say plainly what was chosen, with no "X, not Y" contrasts, which read as a
  model's writing and can attach a "never" to the wrong thing (added to `write-adr`, with a `retitle`
  command for records not yet merged); check the approaches an ADR lists
  were really weighed in the legacy text, as two weren't and were cut; and Prettier on
  `docs/decisions` reformats records of other areas, so format only the files written.
- **S5** (2026-12-11, PR #76): widgets. Twelve knowledge pages in `docs/knowledge/widgets/`, ADR-0016 to
  ADR-0020, legacy 0018 as a redirect, issues #71 to #75 for the widget types not built, and a
  `widgets` rule. Proposed with 20 ADRs; the maintainer pointed out that most were design, which keeps
  changing, so `write-adr` now records only architecture and what a newcomer wouldn't expect, and
  design goes on pages with a short reason where an obvious change fails (`write-knowledge-page`).
  Records and pages name states by meaning, never by hue. S4 was fixed as if right first time: four
  of its records (the brand's flat look, numbers, the tap's ripple, seeds) folded into their pages and
  the rest renumbered ADR-0004 to ADR-0014. Agreed too: all work is tracked on GitHub (ADR-0015), with
  the `track-work` skill, tried by labelling #65 to #69 `area: themes` and filing #71 to #75; it
  learned that issue links must be full addresses. In review, the maintainer set the issue format:
  the problem, then what success looks like, checkable by anyone, with no fix in either, to avoid the
  X/Y problem; ideas for a fix are comments. All ten issues were rewritten to it. Moving the roadmap file to GitHub joins S11.
- **S6** (2026-12-11): the builder. Eight knowledge pages in `docs/knowledge/builder/` and the first in
  `docs/knowledge/app/` (showing a profile, which S7's area joins), ADR-0021 to ADR-0030, legacy 0001,
  0006, 0007, 0008, 0009, 0023, 0024 and 0026 as redirects, issues #77 to #81 under a new
  `area: builder` label, the `builder` rule pointing at the pages and a new `app` rule. Proposed with
  ten ADRs, agreed as proposed; the design (panels, pan and zoom, adding a widget as a type first) went
  on pages. A subagent checked the pages against the code and found seven wrong claims, among them
  points the records had drifted from (the new-profile dialog's theme step, undo and redo at the top
  of ☰ on a phone, Delete and Backspace removing the selection, Reset only for number signals) and a
  mitigation in ADR-0025 claiming tests that don't exist. Learned: write a session's status as Done,
  never "pending merge", so the plan is right once its pull request merges (added to Resuming).
- **S7** (2026-12-11): bridge, app and display. Five pages in a new `docs/knowledge/bridge/`, three more
  in `docs/knowledge/app/`, two in a new `docs/knowledge/development/`, ADR-0031 to ADR-0043, legacy
  0003, 0004, 0005, 0010, 0019 and 0021 as redirects, the telemetry research rewritten as reference,
  issues #83 to #88 under new `area: bridge` and `area: app` labels, and a new `development` rule.
  Proposed with 13 ADRs, agreed as proposed. The research subagents found a dozen points where the
  records had drifted from the code, nearly all mechanism (the order addresses are ranked in, which
  folder files go to, when starter profiles appear, which packages check accessibility). Asked what
  pages are worth when implementation drifts, the maintainer agreed pages hold only what the code
  can't say: agreed behaviour, guards, design and status, never mechanism (ADR-0044).
  `write-knowledge-page` gained a test for every sentence, `detect-drift` reports mechanism, pages are
  about 800 words, and S9 now trims S4 to S6's pages. Learned: edit a skill through `write-skill`
  (skipped at first; Resuming now says so), and describe what a private name stands for (Bonsai) rather
  than name it. The page check found eleven wrong claims, among them holds described as built (the
  app sends none, and a profile's action can't carry one) and the origin check letting any IP address
  through.
- **S8** (2026-12-11): product, beta and site. Six pages: the glossary in `docs/knowledge/design/`, paid
  offerings in a new `docs/knowledge/product/`, and the landing page, the hero, the played editor and
  the mailing list in a new `docs/knowledge/site/`. ADR-0045 to ADR-0049; legacy 0011–0017, 0020, 0025
  and 0029 as redirects; issues #91 to #94 for 0011's and 0012's undecided ideas; the `site` rule
  pointing at its pages. Proposed with six ADRs; the maintainer dropped the one on the beta's gates and
  kept the beta's scope out of ADRs altogether, as it changes too freely, so it moved to the roadmap,
  and asked for the mailing list's record to outlive the beta. Paid offerings got no issues: they wait
  on the product page until scheduled. The inbox is gone, and every rule, skill and page cites the new
  homes. The page check found eight wrong claims, among them which themes the hero leaves out, what the
  played editor shows with reduced motion, and "nothing is kept" before confirming, when Resend logs the
  emails it sends. Learned: keep personal details (where the maintainer lives) out of records, even
  when the legacy text had them, and don't invent On trial items or reasons the sources don't give.
- **S9** (2026-12-14): the 32 knowledge pages in `themes/`, `widgets/`, `builder/` and `design/`, and
  showing a profile, trimmed to what the code can't say, every one under 800 words. The context check
  now fails on a link to a heading that doesn't exist, legacy redirects included (it caught three
  redirect rows a trimmed section had left behind), and counts a page's words without a table's pipes
  or a list's dashes; `write-knowledge-page` says renaming a heading means fixing its links. Nearly
  all the mechanism cut was already in the code or its comments; the marquee's `clip-path` guard moved
  into `Marquee`'s doc comment. A `detect-drift` audit by three subagents found nine claims the code contradicts, all from before the trim (among them manifests' `tokens` read by nothing, a press that
  can already carry a hold, and theme files never migrated), missing ADR backlinks and some
  mechanism left over; all fixed, or raised in the pull request where the code may be what's wrong.
  Learned: trim with the anchors in view, as other pages and redirects link to sections, and audit
  the claims that survive a trim, not only what was cut.
- **S10** (2026-12-14, PR #99): nine domain skills (`create-ui-component`, `create-widget`, `add-widget-option`,
  `add-theme-token`, `create-standard-theme`, `add-signal`, `add-font`, `change-bridge-protocol`,
  `update-social-card`), drafted from the code and past commits in one session and tried in the next,
  each on a throwaway task in a scratch worktree. The tries found two or three misses in most: a
  primitive isn't wrapped in `CornerBox` itself, a new primitive must be exported for the theme
  editor's specimen, which baselines move, shared styles in ui's `src/styles` (the `ui` rule too),
  and a session can't look at `npm run dev`'s page, whose ports may be someone's own. `add-font` gained
  `measure-font.ts` (it reproduces the recorded measurements), `add-signal` gained `check-hello.ts`,
  which starts a bridge of its own and parses its `hello` as a device does, and `write-skill` now
  allows `npx tsx` for a script that imports a workspace package. The social card turned out
  current. Five rules point at the skills. Learned: a skill drafted without trying it reads right but
  leaves out what only doing the work shows, so try each before the pull request, not after.
- **S11** (2026-12-14, PR #106): CI on every pull request, story screenshots included. An experiment in
  CI showed baselines can't match across platforms, not even x64 and ARM in the same pinned container
  (89 stories differ), so each story has a Linux baseline that only CI makes, on x64, and only CI compares
  (the maintainer dropped the macOS set, which only a Mac could keep up to date; runs elsewhere save
  each story's screenshot to look at): CI runs the stories with `--update`, fails on any screenshot it writes, and
  `npm run screenshots:linux` brings them into the branch to commit, so the pull request shows old and
  new. `check:context` stays on every commit; lint-staged had passed ESLint `.` since the scaffold, so
  every commit linted the whole repository, and its Prettier pattern left Markdown in `docs/` and
  `.claude/` unformatted, which CI's check would fail. The roadmap became issues #107 to #128 and a "First
  release" milestone; the maintainer wanted no page saying what the first release is, as its name and
  scope are open now the game's feed is gone. `CONTRIBUTING.md`, an issue template and a pull request
  template, which `track-work` and `create-pull-request` now point at rather than copy. The maintainer found the first pull request template too long for people, so it became three
  sections: Context, Changes as bullets (so GitHub titles the issues they mention), and Considerations
  (the approaches weighed). Learned: check a roadmap item against the code before filing it (a "full undo history" was
  already built, with 100 steps), and that nothing removes a deleted story's baselines (one was
  orphaned).
- **S12** (2026-12-15): three tasks, each a sentence, run once by Sonnet 5.5 with only the repository's
  context: a Readout flickering between 0 and -0 (a real bug), a theme token for how strongly a
  history's area fills, and a `Checkbox` for ui. All three finished unaided in under four minutes each,
  about $1.55 together: each started with `start-work`, loaded its domain skill if there is one and ran
  `verify`'s checks, and the first two updated the knowledge page they touched. The `Checkbox` session
  stopped at the look of its mark, as the `contributing` rule asks, with both options in a Compare
  story, its page waiting on the choice. Their
  diffs and transcripts were read against the rules and skills and nothing needed correcting, so no
  task ran twice. One question the context can't answer, raised by the bug's session: which browsers
  MFDIY supports (issue #132). How they ran: an empty `CLAUDE_CONFIG_DIR` isn't signed in, so instead
  `claude -p --setting-sources project --strict-mcp-config` with `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`
  (a first session listed what it had loaded, to check), in clones outside any folder with a
  `CLAUDE.md` above it, of a local bare repository standing in for GitHub, so nothing could be pushed.
- **S13** (2026-12-15): a throwaway script listed 776 legacy citations in 258 files, each with its sentence
  and the redirect row that fitted it best; its guess was wrong often enough for short sentences that
  every target was settled by reading the sentence, the page and, where unclear, the code. A citation is
  now the ADR that holds the decision, else the knowledge page by its path in `docs/knowledge/`
  (`widgets/bar.md`), once per comment (the `code` rule): the full path turned twice as many one-line
  comments into blocks. Comparing every changed file without its comments showed no code changed, only
  test names and lint messages. `check:context` fails on a legacy number and on a cited page that
  doesn't exist, but not in ADRs, which never change (three cite a legacy record), nor in plans. What a
  legacy number became is in
  [the redirects as they last stood](https://github.com/MFDIY/mfdiy/tree/45c9712/docs/decisions), each
  linking its full text.
