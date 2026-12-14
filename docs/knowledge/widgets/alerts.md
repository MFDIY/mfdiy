---
code:
  - packages/instruments/src/primitives/blink.ts
  - packages/instruments/src/primitives/blinkClock.ts
  - packages/instruments/src/primitives/useBlink.ts
  - packages/instruments/src/primitives/styleHelpers.ts
  - packages/instruments/src/widgets/useHeldStates.ts
decisions:
  - ADR-0008
  - ADR-0010
  - ADR-0029
---

# How widgets show alerts

What every widget does at warning and critical: the colours, the fills, the glows and the critical
blink. Each widget's own look is on its page ([Light](light.md), [Readout](readout.md), [Bar](bar.md));
which values are warning or critical is the binding's alerts
([Connecting data and alerts](../builder/connecting-data.md)). Colours here are named by meaning: each
theme picks its own. See `Primitives/Blink` in the instruments' Storybook; the blink starts at
`useBlink`.

## How it works

### Warning and critical

- **Warning** turns a widget's text, numbers and outline to the warning colour, with nothing filled; a
  Light's legend and rim glow in it.
- **Critical fills the widget** in the critical colour, and it blinks (below). A fill means critical on
  every widget, unless a theme chooses otherwise.
- **A theme may fill what warns** (`warning.fill`): warning then fills as critical does, in its own
  colour, so a monochrome theme can tell warning from lit
  ([ADR-0008](../../adrs/ADR-0008-let-a-fill-or-the-blink-tell-warning-and-critical-apart-so-a.md)). A
  theme may also fill its lit Lights (`light.fill`).
- **Each widget's alert colours are its own**, following the shared ones, so a theme can recolour one
  widget's alerts without the rest. What shows data (a Bar's band and recent range, a history) keeps the
  shared colours.
- **Each widget's glows are its own**, following the theme's: what's lit glows as far as lit things do,
  and what's critical (and the rim answering a press) as far as critical things do. The theme editor
  shows each widget's section with its critical specimen, so its critical glow can be seen as it's set.

### Critical blinks

An MFD is read in a glance, and a filled critical widget is clear when looked at; the blink is there to
catch the eye from the side.

- **Critical only**, all the time while critical; warning stays steady. With reduced motion, critical
  stays filled and never blinks.
- **Mostly on, with a short wink.** Half on and half off would make half of all glances land on the off
  part. Always well under three flashes a second.
- **The wink looks as an unfilled warning does, in the critical colour**, never like normal: the widget
  unfills, and what was on the fill turns to the critical colour; a Light is lit in it. What shows data
  keeps its own colours. Where a theme fills what warns, or fills lit Lights, the wink still never
  fills, so the blink shows.
- **One clock for every widget:** every widget winks in step with the others, and every wink ends on the
  beat. No rates in milliseconds: a theme sets how many steps of the beat critical stays on and how many
  it fades over, and each widget can override them
  ([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)).
- **Turning critical always shows at once:** a wink that would start too soon after is skipped whole, so
  there's never a sliver of a wink.
- **A fade, for a CRT's look:** after its steps on, critical fades into the wink, then is filled again at
  once on the beat, like a phosphor's decay; no fade cuts at once. On and fade together never exceed the
  beat, so critical always lasts its steps on; a fade too long for what's left is cut short. Only the
  wink fades.
- **No steps on never lights up; a whole beat never blinks:** on for no steps, a critical widget shows
  only the wink, with reduced motion too; on for all, it stays filled. A theme changed while critical
  takes over on the next beat.
- **A held critical alert ends on the beat:** with Hold alert for
  ([Connecting data and alerts](../builder/connecting-data.md#hold-alert-for)), a critical alert that
  clears stays until its next wink after the hold, in step with every blinking widget rather than
  mid-blink. A warning, which doesn't blink, and an alert without a hold clear when they're due.
- In the theme editor, both are steppers counting steps of the beat; the fade is held within what the
  steps on leave ([The theme editor](../themes/theme-editor.md)).
- Story tests run with reduced motion, so check the blink in a browser (the `verify` skill): in step,
  ending on the beat, a wink skipped when a widget turns critical inside one.

## Open

- A page button that blinks while a page it shows has something critical.
