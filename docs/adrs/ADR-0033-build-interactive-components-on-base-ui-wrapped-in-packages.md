# ADR-0033: Build interactive components on Base UI, wrapped in packages/ui

Date: 2026-12-11
Knowledge: [The packages](../knowledge/development/packages.md), [The brand](../knowledge/design/brand.md)

## Status

Accepted

## Context

The builder needs many interactive components: sheets, menus, tabs, selects, toggle groups, number
fields, dialogs, toasts. Each must handle the keyboard, focus and screen readers properly, on phones
and desktops ([ADR-0021](ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)), and wear
MFDIY's brand. Building that behaviour by hand is slow and easy to get subtly wrong; taking it from a
library risks the library's API and looks spreading through every package, so that replacing it later
means touching everything.

The MFDs are a separate matter: their buttons are widgets in instruments, styled by themes, which fire
on touch ([ADR-0039](ADR-0039-fire-a-widget-s-action-when-it-s-touched.md)); this is only about the
builder's chrome.

### Approach 1: Fork the earlier design system's components

The design system whose mechanics MFDIY forked
([ADR-0032](ADR-0032-style-with-vanilla-extract-and-build-every-screen-from-box.md)) has components of
its own, built on Floating UI. They're known to work, but cover only some of what the builder needs,
and each new one would have to be built, with its keyboard and focus behaviour, by hand.

### Approach 2: Base UI, wrapped in ui

Base UI (`@base-ui/react`, MIT) provides unstyled primitives that bring keyboard, focus and
screen-reader behaviour. Style them with the chrome's tokens, import them per component so only what's
used is bundled, and wrap each in a component of MFDIY's own in `packages/ui` (`Sheet`, `Menu`,
`Tabs`), as the earlier design system wrapped Floating UI.

## Decision

Approach 2. Base UI covers far more of what the builder needs, with accessible behaviour already built,
and wrapping it keeps it in one package.

- **Only `packages/ui` imports Base UI.** Apps and other packages use ui's components, never Base UI
  itself, so the library underneath can be replaced in one place. Lint enforces it.
- Components are forked from the earlier design system only where Base UI has nothing; those already
  rebuilt (`Box`, `Text`, `Button`, text fields, dialogs, layout) stay.
- Nothing Base UI or ui already solves is built again by hand.

## Consequences

**Benefits**

- Keyboard, focus and screen-reader behaviour come with every interactive component.
- Replacing or upgrading Base UI touches only `packages/ui`.
- Components look and behave the same everywhere, as there's one way to get each.

**Disadvantages**

- A component Base UI lacks still has to be built. _Mitigation:_ build it in ui on `Box`, once.
- Wrapping adds a layer to learn and keep up. _Mitigation:_ each wrapper exposes MFDIY's own props and
  conventions, so the rest of the code never needs to know Base UI.
