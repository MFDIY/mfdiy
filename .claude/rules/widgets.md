---
paths:
  - 'packages/instruments/src/primitives/**'
  - 'packages/instruments/src/widgets/**'
  - 'packages/instruments/src/layout/**'
---

# Widgets

- How widgets work is in `docs/knowledge/widgets/`: read the page for what you change, and update it in
  the same pull request when the behaviour changes.
- A widget's looks, motion and layout are design: they live on its page, never in an ADR, and change
  with a code owner, who chooses between options side by side (the `compare-looks` skill).
- Name colours by meaning (lit, warning, critical), never by hue, in code and pages: each theme picks
  its own.
- Any widget without a touch interaction of its own can take an action; there is no Button widget
  (ADR-0016).
- A new widget type: the `create-widget` skill; a new option on one: `add-widget-option`.
