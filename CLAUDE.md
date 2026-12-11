# MFDIY

A no-code builder for custom browser-based MFDs (multi-function displays) driven by live game telemetry.
First target: Star Citizen's local gRPC telemetry (Alpha 5.0 on). Players build an MFD **without
writing code** and show it on a phone, a tablet or any screen.

```
Game (local gRPC, localhost) ──▶ MFDIY bridge (gaming PC) ──WebSocket/JSON (LAN)──▶ MFD in a browser
```

Browsers can't call native gRPC, so a bridge on the gaming PC holds the game's stream, fans its frames
out over WebSocket and forwards presses to the game as actions.

## Where context lives

| What                                                    | Where                                         |
| ------------------------------------------------------- | --------------------------------------------- |
| Musts and nevers, loaded for the files you touch        | `.claude/rules/`                              |
| Workflows: checking, recording, editing the context     | `.claude/skills/`                             |
| What's agreed about each part, which the code can't say | [`docs/knowledge/`](docs/knowledge/README.md) |
| Why: decisions, cited `ADR-0001`                        | [`docs/adrs/`](docs/adrs/README.md)           |
| Legacy decisions, cited `0018`, until their area moves  | [`docs/decisions/`](docs/decisions/README.md) |
| What's next and what's waiting                          | [`docs/roadmap.md`](docs/roadmap.md)          |

Read the decisions a task touches before designing or building. When Claude gets something wrong, fix
the context that should have prevented it (the `edit-context` skill).

The context is moving out of a much larger `CLAUDE.md` over the sessions planned in
[`docs/plans/ai-first.md`](docs/plans/ai-first.md); to continue it, follow its "Resuming" section. Until
an area has its knowledge pages, how it works now is in
[`docs/knowledge/_inbox.md`](docs/knowledge/_inbox.md): search it, never add to it.

## Layout

- `apps/app`: the builder and the display (React Router 7, SPA mode). Telemetry in
  `src/telemetry/TelemetryStore.ts`, outside React; saved profiles and the player's themes in
  `src/documents/DocumentStore.ts`, over the same connection.
- `apps/bridge`: the Node bridge: telemetry sources (`sources.ts`; only the simulator so far), the
  profile and theme libraries, and the Windows download.
- `apps/subscribe`: the beta signup, a Cloudflare Worker.
- `packages/schema`: Valibot schemas for every public format.
- `packages/instruments`: MFD primitives (pure), widgets and manifests (data-aware), the standard themes
  and the `--mfd-*` theme contract.
- `packages/builder`: the profile editor, its canvas and panels, and the theme editor, independent of the
  page hosting them.
- `packages/ui`: the builder's design system: its styling contract (tokens, Sprinkles, `Box`) and
  components built on Base UI.
- `packages/adapter-star-citizen`: the game's signals and actions, and the starter profiles.
- `packages/config`: shared TypeScript and Vitest config.
- `site`: the landing page, https://mfdiy.app.

## Commands

Node 24 (`.tool-versions`), npm workspaces. A new checkout or worktree needs `npm ci`.

- `npm run dev`: the bridge on simulated telemetry (port 8420) and the app (http://localhost:4000)
- `npm run build`, then `npm start`: the bridge serving the built app on port 80, else 8420, else any
  free port
- `npm run lint`, `npm run format`
- `npm run typecheck -w <workspace>`: incremental; the root run takes ~90 s cold
- `npm test`: unit tests (seconds)
- `npm run test:stories:changed`: the story screenshot tests a change affects; `verify` says what else
- `npm run check:context`: links, paths, citations and budgets in the context; runs on every commit
- `npm run dev -w @mfdiy/ui`, `@mfdiy/instruments`, `@mfdiy/builder`: Storybook on 6006, 6007, 6008
- `npm run dev -w @mfdiy/site`: the landing page on http://localhost:4100

Before committing, follow the `verify` skill.
