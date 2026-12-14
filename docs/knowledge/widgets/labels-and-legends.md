---
code:
  - packages/instruments/src/primitives/Marquee.tsx
  - packages/instruments/src/primitives/Marquee.css.ts
  - packages/instruments/src/primitives/Name.tsx
  - packages/instruments/src/primitives/Legend.tsx
  - packages/instruments/src/primitives/Legend.css.ts
---

# Labels and legends

How a widget's words fit their room. A label on a top line, the Readout's and the Bar's, is cut short
and scrolled once by the marquee. A legend, the whole face of a Light or a Label, goes on two lines,
then shrinks. See `Primitives/Marquee` (Live, With Unit) and `Primitives/Legend` in the instruments'
Storybook.

## How it works

### The marquee

A label that doesn't fit scrolls once each time it appears, then rests cut short with an ellipsis. On a
touch screen a player can't hover to read the rest, as a tooltip would need; the marquee shows the whole
label without the player doing anything, and resting afterwards keeps the MFD still. Never continuously,
as motion on an MFD should mean something has changed.

- **The motion:** a cut label first shows whole up to the line's end, without an ellipsis, its unit
  pushed out of view. After a pause it scrolls left, at the same letters a second at any size, until
  the end of the text and the unit are in view, the unit arriving in its place. After another, the unit
  stays put while the rest of the label scrolls back behind it, faster, and the label rests cut. So
  every unit is seen with its whole label at least once, however narrow the widget. Not a loop, and not
  a fade back to the start.
- **When:** whenever the label appears: switching to its page, the MFD loading, tap to engage; and again
  when the MFD comes back into view, such as the player switching back to its browser tab. Widgets in
  shared subgrids stay on screen across pages, so they don't scroll on a page switch. A page's cut
  labels all scroll at once, not one after another. The builder's canvas runs it the same way, as it
  shows what the MFD does.
- **Reduced motion:** it never moves; the label stays cut. Story tests run with reduced motion, so check
  its motion in a browser (the `verify` skill).

**The builder doesn't flag cut labels.** Whether a label is cut depends on the screen that shows it: a
profile stores only its shape, not its size, and a stretched profile changes its cells on other screens.
With the marquee showing every cut label whole, a cut label is a choice rather than a mistake.

### Legends

A Light's and a Label's text is a legend: as large as its cell allows, and a long legend goes **on two
lines, then shrinks**, as annunciators stack their legends ("LANDING / GEAR DOWN").

- Balanced over at most two lines, and smaller only as far as the widest word needs to fit the width and
  the whole legend two lines.
- Measured in the browser, as a theme's font and letter spacing change it.
- Not the marquee: a legend is its widget's whole face, with no value or unit competing for the line.
  Not two lines that clip a long word ("COUNTERMEASURES"), and not one line shrunk to fit, which is
  unreadable on long legends.
