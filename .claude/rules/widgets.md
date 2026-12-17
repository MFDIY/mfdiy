---
paths:
  - 'packages/instruments/src/primitives/**'
  - 'packages/instruments/src/widgets/**'
  - 'packages/instruments/src/layout/**'
---

# Widgets

An MFD is read in a glance, mid-flight, from the side of the eye, and used by touch. What follows holds for
every widget; what's particular to one is in its component's doc comment, so read that before changing it.

- A widget type earns its place by showing its signal clearly better than a plain number. Adding one is the
  `create-widget` skill; an option on one, `add-widget-option`.
- A widget's looks, motion and layout are design. They change with a code owner, who chooses between options
  side by side (the `compare-looks` skill). When an option turns out to fail for a reason the next person
  wouldn't see, add it to the component's doc comment, so nobody tries it again.
- Name colours by meaning (lit, warning, critical), never by hue, in code and docs: each theme picks its own,
  and some are one colour throughout.

## Warning and critical

- Turn a widget's text, numbers and outline to the warning colour at warning, and fill nothing. Fill the whole
  widget at critical. A fill means critical on every widget, so never use one to make something else stand
  out, a lit Light included. Only a theme may fill what's lit or what warns (`light.fill`, `warning.fill`):
  a monochrome theme has no other way to tell warning from lit (ADR-0008).
- Blink critical and nothing else, through `useBlink`, never a timer or a CSS animation of the widget's own:
  every widget winks on one clock, and several blinking at their own rates read as flicker, not an alarm
  (ADR-0010). A wink is counted in steps of the beat, never in milliseconds.
- Draw the wink as an unfilled warning in critical's colour, never as normal, or a glance that lands on it
  misses the alert. It stays unfilled even where a theme fills what warns or what's lit, or the blink
  wouldn't show.
- Give each widget alert colours, glows, an outline and a blink of its own as tokens, following the shared
  ones, so a theme can change one widget without the rest. What shows data (a history, a Bar's threshold
  band and recent range) keeps the shared alert colours, as it shows levels, not the widget's state.
- Judge alerts on the value itself, never on the steadied number, so they come on at once (ADR-0019).

## Numbers

- Write a number as `docs/knowledge/design/numbers.md` says, the reference for numbers on the MFD and in the
  chrome: read it before changing how one is aligned, padded or separated.
- Show a number through `useShownNumber` and `Digits`, so every widget steadies, pads and draws it alike. Two
  ways of drawing one drift apart.
- Never average or smooth a number: it lags exactly when the value moves fast, and shows one that isn't the
  value's. Steady it before it's formatted, never in the drums, which draw what they're given.
- Draw anything that isn't the number, such as a Bar's fill, from the value itself.
- Size a number for the longest its signal can show, not for the one shown, so it doesn't change size or move
  as the value changes. With no value yet, keep its places with dashes (`Dashes`), for the same reason.

## Words

- Give a widget whose words share a line with a value or a unit a `Marquee`: cut short, scrolled once as it
  appears, then at rest. A touch screen has no hover to show the rest, and motion that never stops would say
  something had changed.
- Give a widget whose words are its whole face a `Legend`: two lines, then smaller. Never a marquee there.
- Don't warn in the builder that a label is cut. Whether it is depends on the screen that shows the MFD, and
  the marquee shows it whole.

## Size and room

- Size what's inside a widget in the page's cells (`cells()`, `sizes.ts`), never in shares of the widget, so
  neighbours of different sizes line up inside (ADR-0018). Only what fills a widget grows with it: a value, a
  track, a legend.
- Never hold a part to a least or greatest size in pixels, not even to keep it legible. A profile stores its
  shape and not its size, so the limit would bite on the canvas and not on the MFD, or the other way round.
  The one floor is a cut through a Bar, kept to a device pixel so that it draws.
- Decide how a widget gives way in a small cell from its room in cells, as `barFit.ts` does, so it takes the
  same step on the canvas and on every screen. A new widget at its default size shows everything it has.
- Keep what a widget draws, a press's ripple included, inside its border. Only its press corners and rim go
  outside, in its corner box, and only a glow goes past that.

## Pressing

- Let any widget without a touch interaction of its own take an action, through `pressable(…)` in
  `widgets.tsx`. Never add a Button widget: every type that shows a state would need a pressable twin
  (ADR-0016).
- Keep the corner box on a widget without an action too (`CornerBox`), so that giving it one moves nothing and
  pressable and plain widgets line up.
- Show that a widget can be pressed at rest, with corners, never on hover or only once pressed: on a touch
  screen, pressing to find out does something in the game.
- Never light a widget because it was pressed. The game answers only whether it took the action, so a state
  comes from the signal it's bound to, like any data.

## Cost

- Keep a page of many live widgets at its frame rate. Slide or clip what follows a value, never resize it,
  which lays the page out again; and redraw histories on their shared clock (`useTrace.ts`), not with every
  value. Check a change to what moves against the Many stories of `Primitives/Bar` and `Primitives/Trace`.
- Hold still in a `Still` MFD and with reduced motion: critical stays filled, nothing scrolls, rolls or
  ripples.
