# The glossary

One word for each thing, in everything a player reads: the app, the profile editor, the MFD, the
bridge's console and the landing page. A synonym makes people wonder whether it means a different
thing, so each thing below has one word, and the words beside it are never used for it. A new term
joins this table before it reaches the interface.

## How it works

### The words

| Thing                                                                             | Word                                                                      | Not                                                                 |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| What a player builds and saves                                                    | **profile**                                                               | layout, document, MFD                                               |
| What a profile shows while flying                                                 | **MFD** ("Build your MFD", "Show")                                        | display                                                             |
| One set of widgets, switched between like an MFD's pages                          | **page**                                                                  | screen, canvas                                                      |
| The surface something is shown on, which has a shape (16:10)                      | **screen** ("Use this screen", "On a screen of another shape")            | display                                                             |
| The phone, tablet or PC a player uses, connects and syncs                         | **device** ("changed on another device", "any device on your network")    |                                                                     |
| A control placed on a page                                                        | **widget**                                                                |                                                                     |
| A grid of widgets placed once that shows on every page, in the same place         | **shared subgrid**                                                        | bar, strip, overlay                                                 |
| The program on the gaming PC                                                      | **bridge**                                                                |                                                                     |
| Stopping a device's screen from turning off                                       | **keep the screen on** ("Screen stays on")                                | keep awake, wake lock, no sleep                                     |
| The tap that starts it                                                            | **tap to engage**                                                         | start, unlock                                                       |
| Keeping a fast-changing number readable                                           | **steady numbers** (its setting: "Reduce jitter by 2 m/s")                | smoothing, damping, filter, deadband                                |
| How often a number may change                                                     | **updates per second** ("Max updates per second")                         | refresh rate, throttle                                              |
| A number's recent past, under a widget's value or beside a bar                    | **history** ("History: 10 s")                                             | graph, sparkline, trend, chart                                      |
| The labels at either end of a bar's scale                                         | **ends** ("Ends", "Low end", "High end")                                  | scale labels, min and max, axis                                     |
| The hairline around a widget such as a Readout                                    | **box** ("Boxed")                                                         | frame, border, outline                                              |
| Where a Label's text sits, without an action                                      | **alignment** ("Alignment": Left, Centre, Right)                          | justify, align                                                      |
| When a number needs attention, and its two levels                                 | **alerts** ("Alerts": When low, When high; **Warning** and **Critical**)  | thresholds, warnings                                                |
| How an MFD looks: its colours, fonts and lines                                    | **theme** ("Theme", "the profile's theme")                                | skin, style, look, palette                                          |
| A page's own theme, worn instead of its profile's                                 | **override** ("Overrides the profile's theme, Amber CRT. Reset")          | custom, exception                                                   |
| Where a profile is built and changed, opened by Edit                              | **profile editor**                                                        | editor (on its own), builder                                        |
| Where a theme is made and changed                                                 | **theme editor**                                                          | editor (on its own), theme creator                                  |
| A page of widgets showing a theme as it's made                                    | **preview** ("Preview")                                                   |                                                                     |
| What a theme starts from: its colours, roundness and thickness                    | **seed** ("Seed again", not built yet)                                    | base, preset, template                                              |
| Making a theme from a file, and saving one as a file                              | **import**, **export** ("Import", "Export")                               | upload, download, load, open, share                                 |
| Whether a theme is dark or light                                                  | **display mode** ("Display mode": Dark, Light)                            | background, brightness, scheme                                      |
| A theme that comes with MFDIY and can't be changed                                | **standard theme** ("Cherenkov is a standard theme"; a copy: "Duplicate") | built-in, official, bundled, shipped, stock, preset, default, clone |
| The Themes tab's filter: every theme, the standard themes, the player's           | **All**, **Standard**, **Custom**                                         | Official, Built-in, Mine, Yours                                     |
| What a theme's lengths are measured in: a thousandth of the screen's shorter side | **unit** ("Gap: 15 units")                                                | px, pixel, point                                                    |

### Where a word needs care

- **Page** is the MFD's word, kept even though people also know web pages. Where the browser's page is
  meant, say something else ("Reload and try again").
- **Screen** and **device** are different things: a device is what you hold and connect; its screen is
  the part with a shape.
- **Editor** never stands on its own: it's the profile editor or the theme editor. In code and records,
  "the editor" alone means the profile editor, as it did before there were two.
- **Builder** describes MFDIY as a whole, as the landing page does ("a no-code builder"), never the
  profile editor.
- **Library** and **thresholds** are code words: the interface says "profiles" ("There's no room for
  more profiles") and "alerts".
- **Jitter** (a value that flickers while it holds) is fine in help text about steady numbers, and in
  "Reduce jitter by".
- **The game and its simulator** are told apart in words, not brackets: "Connected to Star Citizen",
  "Simulating Star Citizen".
- **Multi-function display** is fine where it spells out what MFD stands for.
- Code may name things otherwise (`MfdDocument`, `MfdRenderer`); the interface doesn't.

How numbers and their units are written is in [Numbers](numbers.md).

## Open

- "Default theme", "on foot" and "in a vehicle" need words here before they reach the interface
  ([Choosing a theme](https://github.com/MFDIY/mfdiy/blob/e93e880/docs/knowledge/themes/choosing-a-theme.md#open)).
