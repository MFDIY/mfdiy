---
paths:
  - 'packages/instruments/src/primitives/**'
  - 'packages/instruments/src/widgets/**'
  - 'packages/instruments/src/layout/**'
---

# Widgets

- A widget's looks, motion and layout are design: they change with a code owner, who chooses between
  options side by side (the `compare-looks` skill). What was tried and fails is in the doc comment of the
  component it's about: read it first, and add to it when a choice is made.
- A widget type earns its place by showing its signal clearly better than a plain number.
- Any widget without a touch interaction of its own can take an action; there is no Button widget
  (ADR-0016).
- Keep what a widget draws, a press's ripple included, inside its border. Only its press corners and rim
  go outside, in its corner box, and only a glow goes past that.
- A fill means critical on every widget. Only a theme fills what's lit or warns (`light.fill`,
  `warning.fill`, ADR-0008).
- While critical winks, a widget looks as an unfilled warning does, in critical's colour, never like
  normal, whatever the theme fills, so the blink shows.
- Give each widget alert colours and glows of its own, following the shared ones. What shows data (a
  history, a Bar's threshold band) keeps the shared alert colours.
- Judge alerts, and draw a Bar's fill, on the value itself, never on the steadied number (ADR-0019).
- Show a number through `useShownNumber` and `Digits`, so every widget steadies and draws it alike.
- A page of many live widgets keeps its frame rate: check a change to what moves against the Many
  stories of `Primitives/Bar` and `Primitives/Trace`.
- Name colours by meaning (lit, warning, critical), never by hue, in code and docs: each theme picks
  its own.
- A new widget type: the `create-widget` skill; a new option on one: `add-widget-option`.
