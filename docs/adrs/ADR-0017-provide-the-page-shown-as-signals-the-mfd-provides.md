# ADR-0017: Provide the page shown as signals the MFD provides

Date: 2026-12-11
Knowledge: [Pressing a widget](../knowledge/widgets/pressing.md)

## Status

Accepted

## Context

A profile can have several pages, and the MFD has no tabs of its own, as every bit of the screen
belongs to the player's widgets. So players switch pages with page buttons they place themselves,
usually in a shared subgrid that stays on every page. A page button should show which page is shown,
as a cockpit's selected key does.

Everything else a widget shows comes from the game, as signals. Which page is shown is the one state
that doesn't: the MFD itself knows it. A widget needs some way to learn it, and the way chosen decides
whether page buttons are a kind of widget of their own.

### Approach 1: Page buttons that know the page shown

A widget with a page action marks itself while its page is shown, with a look of its own for "current"
that every widget type and every theme would need to draw.

### Approach 2: The page shown as signals

The MFD provides one on/off signal per page, on while the page is shown, alongside the game's signals.
A widget that shows an on/off signal can show it, through the same binding as any data.

## Decision

Approach 2. A page button needs no special treatment: a Light bound to a page's signal, with Show page
as its action, lights while its page is shown, through the Light's own tokens. The signals are named
`mfd.page.<id>`, in a "Pages" group, named after the page; signals the MFD provides start with `mfd.`,
which game adapters never use, and page ids are shaped like signal ids for it.

**Exceptions:**

- A Label with a page action switches pages without marking the one shown, as a Label shows no state.

## Consequences

**Benefits**

- No new widget, state or token: any widget that shows an on/off signal can mark a page.
- The MFD has a namespace for other states it may provide later.
- The properties panel binds a page's signal as it binds any other.

**Disadvantages**

- A page button needs both its action and its binding. _Mitigation:_ giving a page action to a widget
  whose input asks for it (a Light's), while it has no data, binds the page's signal too.
- The signal list grows with every page. _Mitigation:_ page signals sit in a group of their own.
