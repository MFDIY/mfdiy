# ADR-0027: Write the profile editor once, for every page that hosts it

Date: 2026-12-11
Knowledge: [The profile editor](../knowledge/builder/profile-editor.md), [The packages](../knowledge/development/packages.md)

## Status

Accepted

## Context

The profile editor appears in two places: the app, where a player edits profiles saved on their bridge,
and the landing page's trial at mfdiy.app/try, where a visitor tries the editor with no bridge and
nothing saved. The two differ in what's around the editor: where the document is saved (or not), what
the widgets show (live telemetry or a scripted flight), and where the exit leads.

The trial began as a copy of the app's editor. Copies drift: the trial lacked a deleted page's Undo
toast, a duplicated page keeping its theme, and the theme fields, each added to the app after the copy
was made. Every editor feature would have to be built twice, or the trial would show visitors a
different editor from the one they'd install.

### Approach 1: A copy per host

Each page keeps its own editor. Each is free to differ, but they drift, and features are built twice.

### Approach 2: An editor without the app's chrome

A shared editor of the canvas and panels only, which each host frames with its own header. A host could
frame it as it likes, but only the landing page would gain from that, and the page tabs live in the
header, so the app would have to rebuild them around it.

### Approach 3: One editor, header included

One component, `ProfileEditor` in `packages/builder`, holds everything between the header and the
canvas: the header, pages, shared subgrids, copy and paste, theme choices and undo. A host brings only
what's its own.

## Decision

Approach 3. A feature added to the editor reaches both hosts, and the trial can't drift from the app.
The host holds the undo history and the page shown, and `ProfileEditor` changes them through callbacks,
so the app can keep its saved version beside the history and the trial keeps nothing else. Saving is a
host's: the trial has no Save.

**Exceptions:**

- The landing page's played demo stays on `PageEditor`: it shows one page and no header.

## Consequences

**Benefits**

- One place to add an editor feature, and one to test, in Storybook.
- The trial shows visitors the editor they'll use.
- A future host (another page, another game) only brings its own parts.

**Disadvantages**

- Hosts need an interface wide enough for each one's differences. _Mitigation:_ the host's parts are a
  few props (`onSave` optional, `menu`, `onExit`), and the history is a subpath without styles for
  hosts' tests.
- A change made for one host can affect the other. _Mitigation:_ the editor's stories cover it with and
  without Save, and the `builder` rule says features go in `ProfileEditor`, never in a host.
