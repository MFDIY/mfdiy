---
name: add-signal
description: Add a signal or an action to a game's catalogue, so players can connect a widget to it or press to trigger it: its id, kind, range, unit, alerts, words and simulation. Use when the game offers data or an action the catalogue lacks. A new message between bridge and app: `change-bridge-protocol`.
argument-hint: '[<signal.id> | action <id>]'
---

# Add a signal

Widgets never see a game's own data: a game's adapter describes it as signals (values a widget shows)
and actions (what a press asks the game to do), and the bridge sends the catalogue to every device
when it connects (ADR-0034). So adding one is a change to the adapter alone: the builder lists it, the
app subscribes to it and the simulator drifts it without code of their own. What's agreed about
signals, sources and the game is on
[Signals and sources](../../../docs/knowledge/bridge/signals-and-sources.md); the `bridge` rule loads
with the files.

## 1. Is it real?

- The game's telemetry is unofficial and changes between patches. Look the value up in
  `docs/research/star-citizen-telemetry.md`, including its list of what the catalogue lacks, and say
  in the pull request what the signal rests on. An unverified range is marked `unbounded` (below).
- Its label and group are words players read: in the glossary's terms (the `words-players-read`
  rule), a new term added to `docs/knowledge/design/glossary.md` first.

## 2. Declare it

In `packages/adapter-star-citizen/src/index.ts`:

- **A signal** goes in `signals`, through the helper that fits (`percent`, `flag`, `temperature`), or
  written out as a `SignalDefinition`. Its group is the heading the builder's signal picker files it
  under, so reuse one that exists where it fits.
- **An action** goes in `actions` through `action(id, label, group, holdable)`. Being in `actions` is
  what lets a press trigger it: the bridge refuses any other id (the `bridge` rule's allowlist).

What each field may be is `SignalDefinitionSchema` and `ActionDefinitionSchema` in
`packages/schema/src/signals.ts`. Easy to miss:

- **The id**: lowercase words joined by dots or dashes, at most 64 characters, never starting with
  `mfd.`, which is MFDIY's own. It's saved in every profile bound to it, so it never changes once
  shipped.
- **A number's range**: `min` and `max` from the game. A guessed range takes `unbounded: true`, which
  keeps the signal off widgets that need a range that means something, like the Bar.
- **Its alerts**: default `thresholds` where the signal has an obvious danger (the shared
  `runningLow` and `overheating`); a player can change them per widget.
- **A unit** as the game counts it, written as [Numbers](../../../docs/knowledge/design/numbers.md)
  says.
- **A new kind** of signal (beyond the `signalKinds` there) is a change to every widget's manifest and
  the simulator: raise it before building.

## 3. The simulator, the hero and the starters

- The simulator (`apps/bridge/src/simulator.ts`) drifts every signal by its kind with no code. An
  action named `<stem>-toggle` flips the on/off signal it names; any other action is answered "ok".
  Check that this reads sensibly for yours.
- The landing page's hero scripts values for some signals (`site/src/hero/`), and its tests hold them
  inside each signal's range. Changing a range can fail them.
- Starter profiles (`packages/adapter-star-citizen/src/starterDocuments.ts`) use the signal only if a
  code owner wants it there.

## 4. Check it

```sh
npm run typecheck -w @mfdiy/adapter-star-citizen -w @mfdiy/bridge -w @mfdiy/site
npm test -w @mfdiy/adapter-star-citizen -w @mfdiy/bridge -w @mfdiy/site
```

A bad id, or a label over 64 characters, makes the app drop the bridge's first message whole, and every
device stays on "connecting". `apps/bridge/src/main.test.ts` fails on that. To see what the schema
complains of, and that your ids arrive, the script starts the bridge on a free port, parses its `hello`
as a device does, and looks for the ids you give.

```sh
npx tsx .claude/skills/add-signal/scripts/check-hello.ts <signal or action id> …
```

A person can also see it in the builder: `npm run dev`, then http://localhost:4000, edit a profile,
and pick the signal in a widget's Signal row, under its group, drifting; or give a widget the action
and press it on the MFD.

## 5. Record it

Update `docs/knowledge/bridge/signals-and-sources.md` if what's agreed about the catalogue changed, and
the research note's list of what the catalogue lacks.

## Before committing

- [ ] The signal rests on something recorded in the research note, and its range is the game's or
      marked `unbounded`.
- [ ] Its id follows the schema and won't need to change; its label and group use the glossary.
- [ ] An action is in `actions`, so the bridge allows it.
- [ ] Typecheck and tests pass in the adapter, the bridge and the site.
- [ ] `check-hello.ts` finds every new id in a `hello` that parses.
