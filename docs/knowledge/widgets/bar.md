---
code:
  - packages/instruments/src/primitives/Bar.tsx
  - packages/instruments/src/primitives/Bar.css.ts
  - packages/instruments/src/primitives/barScale.ts
  - packages/instruments/src/primitives/RecentRange.tsx
  - packages/instruments/src/widgets/HistoryRange.tsx
decisions:
  - ADR-0020
---

# The Bar

A linear gauge: how much of its range a value uses, at a glance, and side by side with others, where a
short bar stands out before any digit is read. The [Readout](readout.md) is for the exact value. How a
small Bar gives way is in [Sizing and fitting](sizing.md). See `Primitives/Bar` in the instruments'
Storybook.

## How it works

### Direction and scale

- **Orientation**, an option: Horizontal (the default, as a new widget is wider than tall) or Vertical.
  A Bar never follows its cell's shape, which would flip it as the cell is resized.
- **Centre-zero:** when the scale includes zero, the fill runs from zero either way, wherever zero
  falls (a third of the way along on −5 to 10 g); otherwise from the low end. Zero is cut out of the
  track, as wide as a segment's gap.
- **Reversed**, a switch, off by default, fills from the top or the right (a value counting down). The
  scale runs the other way, so the end labels swap, and the recent range, the band and zero's cut turn
  round with it.
- **Segments** for counted things, such as missiles: a signal that counts whole things says so in the
  adapter's catalogue (`counts`, with whole-number `min` and `max`), and a Bar of it shows one segment
  per thing, cut out of the track and the fill, with no option. Only while each segment is at least
  `MIN_SEGMENT` of a cell long, measured in CSS against the track, so resizing a widget closes the gaps
  rather than striping the bar. The gap is `CUT` of the page's cell, never thinner than a device pixel
  (`devicePixel`), so a cut always draws, zoomed out on the canvas too. See `Primitives/Bar` →
  Segments.

### Label, value and unit

- **The label** has the top line, on one line, cut short when it doesn't fit and scrolled once by the
  marquee ([Labels and legends](labels-and-legends.md)). **The unit** sits opposite it on the top line
  in both orientations, as on a Readout; not at the scale's ends, where a value reads as any number
  until the eye reaches its unit.
- **The value always shows**, under the label, right-aligned on the Readout's drums and dim leading
  zeros (`Digits`; [Digits](digits.md)), as wide as the bar allows for the most characters its signal
  can show, at most twice the label's size. It takes the Readout's **Decimals** and **Pad to digits**
  and its steadying, through one hook both share (`useShownNumber`). Under the label rather than
  beside it, where narrow bars leave no room, and rather than under the bar or on a tag riding the
  fill's edge, so it takes every number treatment a Readout has.
- **End labels** (**Ends**, a switch, on by default: the scale's range, or words such as Empty and Full
  in **Low end** and **High end**, blank for the number) sit above and below a vertical bar,
  right-aligned with the value, so a column has one right edge; a horizontal bar's sit at the ends they
  name. Switched off, the bar grows into their rows.

### The track

- **The track always shows**, at least twice a lane's thickness across and along, however small the
  widget: the value gives way first.
- **The track grows into what isn't shown:** without a recent range or alerts, their lane goes and the
  track takes its room, as it takes the end labels' rows without ends. Bars of one size are as thick as
  each other while they show the same parts.
- **The empty track** is `bar.track`, falling back to the semantic `track` (`accent.3`).
- **As round as the theme:** the tracks take `bar.track.radius`, and the fill's leading end
  `bar.fill.radius`, which falls back to the track's, which falls back to `radius`. The fill starts
  square at zero's cut. The recent range takes `bar.range.radius`, and each alert's part
  `bar.threshold.radius` where it starts; both fall back to the fill's.

### Alerts and history

- **Alerts** show as a band on a track of its own beside the bar, over each level's part of the scale,
  like a gauge's coloured arcs, whenever the binding has alerts (no option). Not lines across the track,
  which a fill of their colour hides, and not zones in the track, hidden under the fill.
- **History** is a **recent range**: a rail on the other side of the bar from the band, spanning the
  value's lowest and highest over the window, its parts past an alert level in that level's colour,
  like an audio meter's peaks. The window is the binding's History, but a new Bar's binding starts at
  10 s rather than Off, and Reset goes back to 10 s (`historyDefault`); Fill, Top and Bottom don't
  apply (`history: 'range'`; [History](history.md)). The range's extremes never fall back before they
  leave the window, or it wouldn't feel like its window.

### Warning and critical

- **Warning** turns the fill to the warning colour and tints the empty track (and the history's rail)
  the same way, like a Readout's leading zeros, and its label, unit, end labels and box too. The tint is
  the warning colour mixed into the surface by `bar.track.tint`, never into the track's own colour,
  where both alert colours come out alike.
- Everything that turns to warning reads `bar.warning`, and to critical `bar.critical` (falling back to
  `status.warning` and `status.critical`; the fill and value at warning read `bar.fill.warning`), so a
  theme can recolour a Bar's alerts alone. The band and the recent range show data and keep `status.*`.
- **Critical fills the whole widget**, with its glow, as on a Readout: everything on it takes the text
  colour on critical, its tracks a darker shade mixed from that colour, and on the band critical shows
  in that colour and warning dimmed. It blinks ([How widgets show alerts](alerts.md)).
- Where a theme fills what warns (`warning.fill`), warning fills the whole bar as critical does, with
  everything on it in `status.warning.text`.
- The colours follow the binding's state, so Hold alert for steadies them ([Connecting data and alerts](../builder/connecting-data.md#hold-alert-for)).

### Cost

Many live Bars must cost no more than as many Readouts with history (`Primitives/Bar` → Many, Many
Without Ranges). So every part along the bar moves by `transform`, on the compositor, never by `top` or
`bottom`, which lays the page out every frame. The fill is a whole track long, slid into place, so its
rounding never stretches; one on each side of zero. Rounded parts are cut from a whole lane by a
`clip-path`, which repaints without layout, and only when an extreme enters or leaves the window. The
drums, the label, the end labels and the band are memoised, and the rail redraws on the clock every
history shares, apart from the bar (`RecentRange`, `HistoryRange`), from the extremes the history holds
(`SignalHistory.range`).
