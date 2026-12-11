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

How the Readout and the Bar draw a number: digits on drums, smaller decimals, and dashes before a
value arrives. One primitive does it for both (`Digits`), so they can't drift apart. How numbers are
aligned, padded and written is in [Numbers](../design/numbers.md); which number is shown, in
[Steady numbers](steady-numbers.md). See `Primitives/Readout` → Decimals and `Widgets/Steadying` →
Rolling Digits.

## How it works

### Drums

- **Digits roll on drums**, always, over `TRANSITION_MS`, which themes don't set
  ([ADR-0010](../../adrs/ADR-0010-make-the-blink-the-only-themable-motion-counted-in-steps-of.md)). A
  drum rolls through the digits between and carries on from wherever it is when the next number comes,
  at most a turn and a bit per number, so a fast last digit spins. Not a slide, where each changing
  digit slides out as the new one slides in: at speed, a slide teleports digits.
- **A rising number rolls down:** the next digit comes in from above. An odometer's way, digits moving
  up as the number grows, reads as a falling value.
- **A drum steps by an em rounded to whole pixels**: each digit is drawn from its own line of the
  strip, and a strip moved by fractions of a pixel draws some digits a pixel lower than others.
- Each drum's digits sit on their own layer (`will-change`), so rolling draws almost nothing.
- **Reduced motion:** digits change in place, without rolling or blur.

### Motion blur

A fast drum blurs, only vertically, by how fast it rolls:

- **A blurred strip**: the digits 0–9 blurred vertically, drawn once at build time from each bundled
  font in tabular figures, as the drums lay them out (`npm run drum-blur -w @mfdiy/instruments`). The
  default font's strip is inline; every other font's is a PNG, fetched only when a theme's numbers font
  is that font (picked by `applyTokens`). It's used as a mask filled with the digits' own colour, so it
  follows every theme and state. Not a CSS blur filter, which blurs every way, and not blurred text
  shadows, which halve the frame rate.
- **How much**, by the drum's speed in digits a second, from its steps and the time since its last
  roll (`transitionrun`): from 10, 20 and 40 digits a second, at 0.5, 0.8 and full strength. So a tens
  digit stepping one at a time 20 times a second blurs too.
- **A ratchet:** a drum that keeps rolling the way it went blurs by its speed; one that turns back
  blurs only past two digits. A digit jittering between two values (6 and 7, or 9 and 1) stays sharp
  however often it changes, while a large swing back blurs like any fast roll.
- The blur holds while the drum keeps rolling and fades as it stops (`transitionend`), never by
  restarting a fade with every number, which triples the time spent on styles.
- Always on, except with reduced motion, where the blurred layer isn't drawn at all. Its strength is
  set where the strips are drawn (`packages/instruments/scripts/generate-drum-blur.ts`), and the
  levels' opacities in `Digits.css.ts`; `drumBlur.ts` is generated.

### Decimals

- **No decimal point on drums**: a number's decimals follow its whole digits without a separator, set
  apart by their look (`fraction` on `ReadoutNumber`). Text keeps the locale's separator
  (`formatNumberText`).
- **The decimals are smaller**, `FRACTION_SCALE` of the whole digits, as prices, stopwatches and
  altimeters draw the least of a number. A widget sizes its digits counting each decimal as that share
  of a character (`numberWidth`, also in `longestValue`), so the whole digits grow to fill the width.
  Inverted or underlined decimals at full size read as "just more numbers", not an odometer's tenths.
- **On the whole digits' baseline.** Lines set solid line up at the bottom, where a smaller digit's
  baseline sits lower, so the decimals are lifted by the difference, from each numbers font's baseline
  depth (`baseline` in `bundledFontFaces`, `digitBaseline`, written by `applyTokens`).

### No value yet

A dash in each place, right-aligned, so nothing jumps when a value arrives; the dashes in the
decimals' places are smaller too (`Dashes`, `decimals` on the Readout and the Bar).
