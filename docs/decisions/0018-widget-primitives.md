# 0018: Widget primitives

- **Status:** Proposed
- **Date:** 2026-11-25, revised 2026-11-28

## Context

Primitives are the pure visual building blocks in `packages/instruments`; widgets connect them to signals and actions. The test for each one: does it show the game's data in a way that's clearly better than a plain number?

## Decision

### Widget types differ in how they show a signal; any of them can be pressed

- **There is no Button widget.** A widget type is defined by how it represents its signal (a light, a number, a bar). Pressing is separate: **any widget without a touch interaction of its own can take an action**, a game action or showing a page. A Label with an action is a button; a Light with one is a lit push-button; a Readout or a Bar can have one too. Widgets with their own touch interaction (later: list paging, sliders, knobs, XY pads) can't.
- An action is never set by default; a widget only becomes pressable when its author gives it one. Hold and guard (0010) are options of the action, so every pressable widget gets them.
- Not how real MFDs work, where bezel keys are separate from the screen, but MFDIY runs on a touch screen.
- No migration from the Button widget: nothing is live yet, so saved profiles that use it simply show it as unknown.

### Pressable widgets show it

- On a touch screen nothing can be found by pointing at it, and pressing to find out does something in the game. So a pressable widget shows **corners** (`Pressable` in `packages/instruments`), a fixed look rather than a hover or pressed state (0022). Never hover or cursor changes: the MFD is used by touch.
- **Every widget has a corner box**, like a CSS box model: corner box, then border, then padding. A pressable widget draws its corners in it; one without an action keeps it empty (`CornerBox`), so the two line up and giving a widget an action moves nothing. Theme tokens: `corner.width`, the corners' thickness (2 px), `corner.gap`, air between corners and widget (3 px), and `press.cue`, their colour, falling back to `text.dim`. The gap between widgets stays the theme's `gap` (0022).
- Chosen by comparing, in Storybook: corners at 1, 2 and 3 px, flush or with air, in `line`, `text.dim`, `text`, `accent` and `secondary.8`. Ruled out: no cue; an edge along the bottom; corners or a frame that shrink only pressable widgets; corners against the border; a frame inside the widget, as a hairline or 2 px, which feels wrong among hairlines; and `accent`, which can't be told apart from an accepted press.
- **Actions are only input.** The game answers a press with whether it took it (`TriggerGameAction` returns a status, sent on as `action-result`), never with what changed; that comes back through the signals. So a pressable widget shows only the press, all within its corner box, with nothing solid beyond it (only glows):
  - **Tap:** a ripple from the touch point, clipped by the widget's border (0022). Every widget clips its content there, so nothing sticks out of it.
  - **Waiting** for the game: the corner box becomes a rim with two lights chasing around it, shown only after a moment so the usual quick answer doesn't flash.
  - **Accepted:** the rim turns solid in `press.accepted` and fades out.
  - **Refused:** the rim turns solid in `press.failed` and pulses three times in the time accepted takes to fade.
  - The answer shows for 1.2 s; then the rim fades out as the corners fade back in. The corners hide while any rim shows.
  - **Unavailable** (not connected, not in the game's list, a deleted page): the corners hide, as the action can't be used, while the widget's data stays as it is, since it's still true. Pressing it shows it refused, without sending it.
  - With reduced motion, the rim is still and nothing pulses.
  - Accepted by the maintainer on 2026-11-28, from `Primitives/Pressable` (Pressing, live, and States).
- **A widget shows the state its action changes by being bound to it**, like any data: a gear button is a Light bound to the gear signal, whose action toggles the gear.

### Page shown is a signal

- The one state that doesn't come from the game is which page the MFD shows. **The MFD provides it as signals**, one on/off signal per page, on while it's shown (`mfd.page.<id>`, in a "Pages" group, named after the page; `pageSignals` in `packages/schema`). Signals the MFD provides start with `mfd.`, which game adapters don't use; page ids are shaped like signal ids for it.
- A **page button that marks the shown page** is a Light bound to that page's signal, with "Show page" as its action. Giving a page action to a widget whose input asks for it (`pageShown`, the Light's) while it has no data binds the page's signal too, which can still be changed. A Label with a page action is a page button that doesn't mark it.
- No special treatment otherwise: the page button lights through the Light's own tokens.

### Version 1

- **Light:** annunciator. On an on/off signal it lights in `primary`; on a number signal it's off when normal, amber at its warning threshold and red at critical (0023). _Exists_; number signals still to do. With an action, a lit push-button showing its signal's state (gear, ESP, decoupled), or, bound to a page's signal, a page button lit while its page is shown.
- **Label:** static text. With an action, a button. A widget with a page action is a **page button**, which switches the MFD page. The MFD has no page tabs of its own, so profiles with more than one page need page buttons, usually in a shared subgrid (0026); the starter profile's are Lights, so the shown page is lit. _Exists._
- **Readout:** a value as text, with a unit. Numbers are right-aligned, with optional leading zeros and no group separators (0022). It can show its value's history under it (History, below). _Redesign in progress_, from the maintainer's go-ahead on 2026-11-30 and their review the same day:
  - **The value fills the width** for the most characters its signal can show (`longestValue`: a number's range as formatted, with its padding; the longest option; free text sizes for itself), up to the height left under the label. Sized for the longest rather than the value shown, so it never changes size as the value changes, and its last digit stays put. A longer value than the range promised still fits, smaller.
  - **The label and unit share the top line**, the label on the left and the unit on the right, as typed (`m/s`, never uppercased), so the value gets the whole width. **The value sits at the bottom**, so a row of readouts lines up on both label and value, whatever size each value is. In a cell at least three times as wide as it's high, the label (and the unit under it) moves to the value's left.
  - **Boxed**, a switch on each Readout, on by default: a hairline box, or only the value and its label. Per widget rather than per theme, since a bare headline value among boxed ones is a layout choice; the theme decides the box's colour (`line`). The maintainer prefers boxed and left the choice to an option.
  - **Warning** turns the whole number amber, its leading zeros a dimmer amber; **critical** fills the whole readout red, with dark digits, like an annunciator, as red digits on black are the hardest to read at a glance. Real displays colour a value as a whole; dim zeros are MFDIY's own (0022), so they take the state's colour too.
  - **No value yet** shows a dash in each place (`----`), right-aligned, so nothing jumps when a value arrives.
  - **Digits roll on drums**, always, and blur only vertically while a drum rolls fast the same way (below); with reduced motion they neither move nor blur, and a theme whose `duration` is 0 turns both off too.
  - Not copied from real displays: padding a value that can be negative (`-01.5`). They pad fixed-format values such as headings, which are never negative. MFDIY puts the sign before the zeros, as the author asked for the padding.
- **Bar:** linear gauge, coloured by its binding's thresholds (0023). _Exists_; its redesign covers **vertical**, **reversed**, **split** and **segmented** bars (counts like missiles or countermeasures).
- **Dial:** arc or round gauge (speed, G-force, temperature).

### Next

- **Facing gauge:** 2, 4 or 6 segments around a centre, each bound to its own signal (per-face shields).
- **Selector display:** all options of a multi-state signal with the active one highlighted (e.g. master mode); with an action, it cycles or picks.
- **Icon:** static symbols from a built-in set.

### Steadier numbers

Fast-changing values (speed in particular) are hard to read: the last digit flickers while a value holds (jitter), and digits change faster than they can be read. Each number gets two settings, both **off by default**, since how noisy a signal is differs per signal and per game:

- **Steady numbers, up to _n_** (in the signal's unit, e.g. "Up to 2 m/s"): the number shown is never more than _n_ from the value. Below that limit:
  - **The deadband adapts to the jitter.** MFDIY measures how far the value strays from its own trend and changes the number shown only once the value has moved further than that (three times the measured jitter) from it. A noisy signal gets the whole limit, a quiet one hardly any, so it stays close to the value.
  - **A ratchet.** A number that keeps moving the way it last moved changes as soon as it has moved one digit, so a slow climb counts up (400, 401, 402) instead of stepping by the deadband. Only turning back needs the deadband, as jitter turns back and forth.
  - Where it starts when switched on comes from the signal (`steadyUpTo` in the adapter's catalogue, which knows roughly how noisy each signal is; drafts until real frames), or one step, so most players only switch it on.
- **Updates per second, at most _n_:** shows a new number at most _n_ times a second, always the latest when it's time.
- **Set per input**, like thresholds: under Data, in each input's accordion item, before its thresholds (0023), as they describe the signal rather than the widget (`steadyUpTo` and `updatesPerSecond` on the binding). Widgets that show the value as a number use them; the Readout does, the Bar follows with its redesign.
- Never averaging or smoothing, which lags exactly when it matters and shows a number that isn't the current one. Thresholds are judged on the value itself, never on the number shown, so amber and red come on at once; the panel says so under the thresholds once either setting is on.
- Chosen by comparing on the same live values (`Widgets/Steadying`): the simulator's speed, a slow climb with 1.6 m/s of jitter, and the same climb quiet. Adaptive up to 2 m/s with the ratchet felt best on all three. Ruled out: a fixed deadband (wide enough for the jitter, it moves a slow climb in jumps; narrower, it only slows the flicker down); fewer digits while moving fast (rounding to tens). **Rolling digits** came back with the Readout's redesign, compared on steady numbers up to 2 m/s: **slide** (each digit that changes slides out as the new one slides in, starting over with every number) against a **drum**, like an odometer, rolling through the digits between and carrying on from wherever it is when the next number comes, at most a turn and a bit per number, so a fast last digit spins. The maintainer chose the drum on 2026-11-30: fast, the slide teleports digits, while the drum still passes through the ones between, only faster. **Motion blur** on fast drums, as the maintainer asked on 2026-11-30, measured with the drum's speed: a **blurred strip**, the digits 0–9 blurred only vertically, drawn once at build time from the bundled font (`npm run drum-blur -w @mfdiy/instruments`) and used as a mask filled with the digits' own colour, so it follows every theme and state. It shows over the digits, which stay as they are, by how fast the drum rolls: digits a second, from the steps and the time since its last roll (from `transitionrun`), so a tens digit stepping one at a time 20 times a second blurs too; from 10, 20 and 40 digits a second, at 0.5, 0.8 and full strength. **A ratchet**, like steady numbers', at the maintainer's request: a drum that keeps rolling the way it went blurs by its speed, but one that turns back blurs only past two digits, so a digit jittering between two values (6 and 7, or 9 and 1) stays sharp however often it changes, while a large swing back blurs like any fast roll. A first try, blurring only after three rolls the same way, kept the simulator's random walk sharp half the time. The blur holds while the drum keeps rolling and fades as it stops (`transitionend`). The maintainer chose 0.18 em over 0.3 em, **on by default**, and **off with reduced motion**, where the blurred layer isn't drawn at all (as the drums don't roll then either) (2026-11-30; try it in `Widgets/Steadying` → Rolling Digits). Measured with nine fast readouts at a quarter of the CPU's speed: 317–325 frames in 6 s, against 336–356 without. Ruled out: a CSS blur filter, which blurs every way, so it had to stay too subtle; a smeared copy of the digits (blurred text shadows), which halved the frame rate; and restarting a fade with every new number, which tripled the time spent on styles. Each drum's digits sit on their own layer (`will-change`), so without blur rolling draws almost nothing.
- `steady.ts` and `useSteadyNumber` in `packages/instruments`. Accepted by the maintainer on 2026-11-29.

### History

A number's recent history, drawn as a widget's **surface**, under its value, so a player sees where a value is heading, not only where it is. Brought forward from a planned Sparkline widget, as several widgets can use it: the Readout first, the Bar with its redesign.

- **History**, an option per input, like steady numbers (`history` on the binding, under Data after updates per second and before the thresholds, 0023): **Off** (the default), **10 s**, **30 s**, **1 min** or **5 min**, from a dropdown. A new Readout shows no history; picking a window turns it on, and Reset turns it off. Fixed windows, each answering its own question: what's happening now (10 s, G-force and speed while manoeuvring), a short trend (30 s, shields recharging), one engagement or approach (1 min), slow drift (5 min, quantum fuel, coolers). Nothing past 5 min for now: that needs older data kept at a lower resolution.
- **A fixed range**, never fitted to what's in view, which made a steady value's jitter look like wild swings. **Top** and **Bottom** start at the signal's range and can be set per input (`max`, `min`), saved only once they differ; for a signal without a fixed range (speed, a balance) the panel says to set it. Values beyond it stay at its edge.
- **The look:** a line, in `history` (a theme token, falling back to `text.dim`). **Fill**, a switch per input, off by default, adds a faint area between the line and zero, so a range that runs below it (G-force) fills up and down from zero; from the bottom or top when the range doesn't include zero (`fill` on the binding's `history`). Off by default, as some histories read better as a line: an area filling up through a low level, like fuel's, would always show its bands, while a line only takes a band's colour where it reaches it (the maintainer, 2026-11-30).
- **A safe zone for the label and unit:** the history is exactly as high as the value's digits (their drums), inside the same margins as the label and digits on either side, so the label and unit are never drawn over. In a wide cell, where the label sits to the value's left, it starts after the label. Tried first: reaching past the digits by the Readout's margin above and below and running to its edges, which still came too close to the label. Then compared side by side with a history from the top of the digits out to the Readout's bottom and sides, as a line and filled, boxed and bare: the maintainer kept the margins (2026-11-30), as they line the history up with the label and digits and look the same on a bare Readout, where running to the edges ends at an edge that isn't there.
- **Thresholds colour it:** the parts of the line and area in a threshold's band take its colour (`status.warning`, `status.critical`), so a filled area that fills up through a low level shows its bands. When the Readout goes critical and lights up red, the history is inked in the Readout's text colour, as a line only, without bands or area, whatever Fill says: the lit Readout is what matters then, an area would dim its red, and the line still shows whether it's getting worse or recovering (the maintainer, 2026-11-30). Ruled out: dashed lines at each level; bands tinted across the whole trace, which the maintainer didn't like; and colouring a band only while the value was in it, tried and dropped for the colour variant the maintainer chose.
- **Drawn from averages** of 120 columns of equal time, weighted by how long each value held, **fixed in time** (they start at whole multiples of their width), so a value stays in its column and the line already drawn only slides. A column more is averaged past each edge and clipped off, so the line always runs off both sides and its ends never step as columns come and go; a live history therefore ends one column behind now (83 ms at 10 s, 2.5 s at 5 min), while the number itself stays live. At 10 s a column is under two of the game's frames, so it shows every value. Compared live (2026-11-30): columns counted back from now, with each one's lowest and highest value, made the line morph (values crossing into the next column moved what was drawn by 0.4–1 % of the range on every redraw) and looked jagged; the same columns fixed in time stopped the morphing but stayed a ragged band, a solid block at 5 min; every value as it came looked like the average at 10 s and denser at 5 min. The average flattens a spike shorter than a column (2.5 s at 5 min), which a long window can afford; the number itself is never averaged.
- **Recorded for every number signal** from its first value, whether or not anything shows it, so a history is full as soon as its page is shown: the last 5 min as the moments a value changed, in a ring that grows as needed (`SignalHistory`, kept by `TelemetryStore`). Times are the device's own, so the gaming PC's clock never matters; no value, or a lost connection, is a gap. The bridge keeps none, so a device that reconnects starts empty (maybe later).
- **Cost:** every history redraws on one shared clock, at most 15 times a second, apart from its widget, which redraws only when its value changes (`useTrace`, `HistoryTrace`). Measured with 24 Readouts with a history each on a production build at a quarter of the CPU's speed: 60 frames a second, as without; at a sixth, 41 against 60.
- `history.ts`, `useTrace`, `HistoryTrace` and the `Trace` primitive in `packages/instruments`; see `Primitives/Trace` (States, Live, Many). Decided by the maintainer on 2026-11-30.

### Later

- **Group:** a titled frame around several widgets: a nested grid that moves as a unit.
- **List-style widgets** with built-in paging (0007).
- **Slider, knob and XY pad:** analogue controls, reserved for the virtual input device channel (0011).

## Why

Covers what real MFD pages show and the data the game provides, in the order that delivers the most value soonest. Separating how a widget shows its signal from whether it can be pressed means one set of types instead of a pressable twin for each.

## Open questions

- Mark **Accepted** once the maintainer has confirmed the list of types.
