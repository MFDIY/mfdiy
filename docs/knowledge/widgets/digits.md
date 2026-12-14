---
code:
  - packages/instruments/src/primitives/Digits.tsx
  - packages/instruments/src/primitives/Digits.css.ts
  - packages/instruments/src/primitives/drumBlur.ts
  - packages/instruments/src/primitives/drumBlurMasks.ts
  - packages/instruments/src/primitives/drumBlur/
  - packages/instruments/src/widgets/format.ts
---

# Digits

How the Readout and the Bar draw a number: digits on drums, smaller decimals, and dashes before a value
arrives. One primitive does it for both (`Digits`), so they can't drift apart. How numbers are aligned,
padded and written is in [Numbers](../design/numbers.md); which number is shown, in
[Steady numbers](steady-numbers.md). See `Primitives/Readout` → Decimals and `Widgets/Steadying` →
Rolling Digits.

## How it works

### Drums

- **Digits roll on drums**, always, taking the same time on every MFD, which themes don't set
  ([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)). A
  drum rolls through the digits between and carries on from wherever it is when the next number comes,
  so a fast last digit spins. Not a slide, where each changing digit slides out as the new one slides
  in: at speed, a slide teleports digits.
- **A rising number rolls down:** the next digit comes in from above. An odometer's way, digits moving
  up as the number grows, reads as a falling value.
- **Every digit lines up**, mid-roll too, never a pixel lower than its neighbours.
- **Rolling costs almost nothing to draw.**
- **Reduced motion:** digits change in place, without rolling or blur.

### Motion blur

A fast drum blurs, only vertically, by how fast it rolls:

- **Blurred digits in the drum's own font and colour**, following every theme and state. Not a CSS blur
  filter, which blurs every way, and not blurred text shadows, which halve the frame rate. A font's
  blurred digits load only when a theme uses that font.
- **The faster, the stronger**, so a tens digit stepping one at a time many times a second blurs too.
- **A ratchet:** a drum that keeps rolling the way it went blurs by its speed; one that turns back blurs
  only past a couple of digits. A digit jittering between two values (6 and 7, or 9 and 1) stays sharp
  however often it changes, while a large swing back blurs like any fast roll.
- The blur holds while the drum keeps rolling and fades as it stops, never by restarting a fade with
  every number, which triples the time spent on styles.
- Always on, except with reduced motion, where it isn't drawn at all.

### Decimals

- **No decimal point on drums**: a number's decimals follow its whole digits without a separator, set
  apart by their look. Text keeps the locale's separator.
- **The decimals are smaller**, as prices, stopwatches and altimeters draw the least of a number, and the
  whole digits grow to fill the width they leave. Inverted or underlined decimals at full size read as
  "just more numbers", not an odometer's tenths.
- **On the whole digits' baseline**, in every numbers font ([Fonts](../themes/fonts.md)).

### No value yet

A dash in each place, right-aligned, so nothing jumps when a value arrives; the dashes in the decimals'
places are smaller too.
