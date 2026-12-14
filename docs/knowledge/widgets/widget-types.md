---
code:
  - packages/instruments/src/widgets/manifest.ts
  - packages/instruments/src/widgets/widgets.tsx
  - packages/builder/src/palette/WidgetPreview.tsx
  - packages/instruments/src/primitives/Still.tsx
decisions:
  - ADR-0016
---

# Widget types

What a widget is, which types there are, and how the widget library shows them. A widget shows the
game's data on the MFD; each type must show it in a way clearly better than a plain number. See
`Instruments/Showcase` in the instruments' Storybook.

## How it works

### Primitives and widgets

- **A primitive** (`packages/instruments/src/primitives/`) draws: a Light, a Readout, a Bar. It's pure:
  it takes values and options and knows nothing of signals.
- **A widget** connects a primitive to signals and actions through its **manifest**
  (`WidgetManifest` in `widgets/manifest.ts`; the manifests are in `widgets/widgets.tsx`): its
  inputs (the signals it takes, and which kinds), its options, whether it can take an action
  (`actionable`), its default and smallest size, and the theme tokens it reads.
- **Inputs** carry what describes the signal rather than the widget, set per input in the properties
  panel: [alerts](../builder/connecting-data.md), [steady numbers](steady-numbers.md) and [history](history.md). The
  widget gets them resolved (`ResolvedInput`), alerts only for the levels switched on.

### Types differ in how they show a signal

A type is defined by how it shows its signal: a light, a number, a bar. Pressing is separate: any
type without a touch interaction of its own can take an action
([ADR-0016](../../adrs/ADR-0016-let-any-widget-take-an-action.md), [Pressing a widget](pressing.md)).
There's no Button widget: a Label with an action is a button, a Light with one a lit push-button.

The types built:

- **[Light](light.md):** an annunciator, lit by an on/off signal or by a number's alerts.
- **[Label](label.md):** static text; with an action, a key.
- **[Readout](readout.md):** a value as a number or text, with a unit and an optional history.
- **[Bar](bar.md):** a linear gauge: how much of its range a value uses, at a glance.

A new widget takes 5/24 × 3/16 of the page (`defaultSize`): 5 × 3 cells on a new page's grid. An option offered only while a widget has no action
says so (`withoutAction`), and the properties panel hides it otherwise.

### What a new widget's primitive does

The four primitives meet the same contract, which a new one follows:

- It draws inside `Frame`, which clips everything at the widget's border, so a ripple or a glow never
  sticks out.
- It joins the blink while critical (`useBlink`) and sets the blink's steps and its outline from its
  own tokens ([How widgets show alerts](alerts.md), [Sizing and fitting](sizing.md)).
- It sets its pressable corner box to its own outline's width (a `globalStyle` on `pressable`, as in
  `Light.css.ts`), so a press's ripple stays inside the outline.
- Its manifest's `tokens` list every token it reads: the theme editor and the overrides offer those.
- Unset options come from the manifest's `default`, and a stored value of the wrong type is ignored
  (`readOption`); the primitive's own fallback matches the manifest's default.

### In the widget library

The library shows each type on the first kind of signal it accepts, in the theme the profile wears.
Previews show a widget **when it matters**, never idle, as an idle widget looks unavailable in a list:

- A Light is lit. On a number it's shown at its first alert level, and a number without alerts gets a
  made-up warning level for the preview (`previewAlerting`).
- A Bar shows 67% rather than 0.
- A horizontal Bar is drawn twice as large and shrunk, as the small preview leaves its track no room
  otherwise (`previewShrunk`).

Outside a page, a widget sizes as if it were 4 cells square ([Sizing and fitting](sizing.md)).

### Held still

`Still` holds the MFD inside it still, for a picture of one rather than a display (the landing page's,
the social card's) or while it's out of view: critical widgets stay filled without blinking and cut
labels don't scroll, as with reduced motion, and histories are drawn once, as they stood when it was
stilled. A root taking `stillRoot` doesn't transition either. `held={false}` lets it move again.

## Open

- Problems that may need new widgets, each to be worked out with a code owner: whether speed,
  G-force and temperature read quickly enough mid-flight (#71), a weak shield face not standing out
  (#72), a mode showing only its current state (#73), what words alone may not show well (#74), and
  data that comes as a list (#75).
- Sliders, knobs and XY pads, which have a touch interaction of their own, wait on a way to send the game
  analogue input (issue [#91](https://github.com/MFDIY/mfdiy/issues/91)).
- **Group**, a titled frame around several widgets, was explored and set aside: a hairline frame had
  nowhere good to go (in the gap, neighbouring groups merge; on the cells' edge, it runs through a
  pressable widget's corners), and it didn't make a page clearer than the widgets' own layout.
