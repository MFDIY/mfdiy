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
blink. Each widget's own look is on its page ([Light](light.md), [Readout](readout.md),
[Bar](bar.md)); which values are warning or critical is the binding's alerts ([Connecting data and alerts](../builder/connecting-data.md)). Colours here
are named by meaning: each theme picks its own. See `Primitives/Blink` in the instruments' Storybook.

## How it works

### Warning and critical

- **Warning** turns a widget's text, numbers and outline to the warning colour, with nothing filled; a
  Light's legend and rim glow in it.
- **Critical fills the widget** in the critical colour, its text in the text on critical
  (`status.critical.text`), and it blinks (below). A fill means critical on every widget, unless a
  theme chooses otherwise.
- **A theme may fill what warns** (`warning.fill`): warning then fills as critical does, in its own
  colour, its text in `status.warning.text`, so a monochrome theme can tell warning from lit
  ([ADR-0008](../../adrs/ADR-0008-let-a-fill-or-the-blink-tell-warning-and-critical-apart-so-a.md)).
  A theme may also fill its lit Lights (`light.fill`).
- **Each widget's alert colours are its own** (`readout.warning`, `readout.critical`, `bar.warning`,
  `bar.critical`, `light.warning`, `light.critical`), falling back to `status.warning` and
  `status.critical`, so a theme can recolour one widget's alerts without the rest. What shows data
  (a Bar's band and recent range, a history) keeps `status.*`.
- **Each widget's glows are its own**, following the theme's: a lit Light and a Bar's fill glow as far
  as lit things do (`light.glow`, `bar.fill.glow`, falling back to `glow`); a critical Light, Readout
  or Bar and the rim answering a press glow as far as critical things do (`light.critical.glow`,
  `readout.glow`, `bar.critical.glow`, `press.glow`, falling back to `critical.glow`, which falls back
  to `glow`). The theme editor shows each widget's section with its critical specimen, so its critical
  glow can be seen as it's set.

### Critical blinks

An MFD is read in a glance, and a filled critical widget is clear when looked at; the blink is there to
catch the eye from the side.

- **Critical only**, all the time while critical; warning stays steady. With reduced motion, critical
  stays filled and never blinks.
- **Mostly on, with a short wink.** Half on and half off would make half of all glances land on the
  off part. By default critical is on for 10 of the beat's 12 steps and winks for the rest, well under
  3 flashes a second.
- **The wink looks as an unfilled warning does, in the critical colour**, never like normal: a
  Readout's box goes back to its surface with its digits, zeros, label, unit and box in the critical
  colour; a Bar keeps its box, its fill, value, label, unit, end labels and box turn to the critical
  colour and its tracks take its tint; a Light is lit in the critical colour, not filled. What shows
  data keeps its own colours. Where a theme fills what warns, or fills lit Lights, the wink still never
  fills, so the blink shows.
- **One clock for every widget:** the beat is one second, cut into `BLINK_STEPS` steps, counted from
  one origin, so every widget winks in step with the others, and every wink ends on the beat. No rates
  in milliseconds: a theme sets how many steps critical stays on (`blink.on`) and how many it fades
  over (`blink.fade`), and each widget can override them (`readout.blink.on`, `bar.blink.fade`, …)
  ([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)).
- **Turning critical always shows at once:** a widget ignores the clock for as long as a wink lasts
  after it turns critical, and a wink that would start in that time is skipped whole, so there's never
  a sliver of a wink.
- **A fade, for a CRT's look:** after its steps on, critical fades into the wink over `blink.fade`
  steps, then is filled again at once on the beat, like a phosphor's decay; 0 cuts at once. On and
  fade together never exceed the beat, so critical always lasts its steps on; a fade too long for
  what's left is cut short. Turning critical still shows at once; only the wink fades.
- **0 steps on never lights up; all twelve never blink:** on for no steps, a critical widget shows only
  the wink, whatever the fade, with reduced motion too; on for all, it stays filled. Both are read again
  each beat, so a theme changed while critical takes over.
- **A held critical alert ends on the beat:** with Hold alert for ([Connecting data and alerts](../builder/connecting-data.md#hold-alert-for)), a critical alert that
  clears stays until just before the beat after its hold, ending on its wink in step with every
  blinking widget rather than mid-blink, at most a beat later than its hold (`holdEnds`). A warning,
  which doesn't blink, and an alert without a hold clear when they're due.
- In the theme editor, both are steppers that read "10/12"; the fade is held within what the steps on
  leave ([The theme editor](../themes/theme-editor.md)).

### How the blink is built

One clock (`blinkClock.ts`, timing in `blink.ts`) sets `data-wink` on a widget's element while it
winks, without rendering React, waking only when a widget changes; `useBlink` joins a widget to it
while it's critical. Styles treat `[data-state="critical"][data-wink]` as warning in the critical
colour (`critical` and `warned` in `styleHelpers.ts`), and a blinking widget's colours change over the
fade (`stateDuration`) instead of `TRANSITION_MS`. Story tests run with reduced motion, so check the
blink in a browser (the `verify` skill): in step, ending on the beat, a wink skipped when a widget
turns critical inside one.

## Open

- A page button that blinks while a page it shows has something critical.
