# 0025: Vocabulary

- **Status:** Accepted
- **Date:** 2026-11-27 (updated 2026-12-02: alerts; theme and override; profile editor, theme editor and seed; unit; 2026-12-03: display mode, import and export, the Themes tab's filter; 2026-12-04: standard theme, was built-in theme)

## Context

Help text called the same thing a screen, a display and a profile, and the landing page said "layout" and "screens" where the app says "profile" and "pages". Synonyms make people wonder whether they mean different things. This glossary gives each thing one word, for everything a player reads: the app, the builder, the bridge's output and the landing page.

## Decision

| Thing                                                                                    | Word                                                                          | Not                                                                 |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| What a player builds and saves                                                           | **profile**                                                                   | layout, document (a code-only word), MFD                            |
| What a profile shows while flying                                                        | **MFD** ("Build your MFD", "Show")                                            | display                                                             |
| One set of widgets, switched between like an MFD's pages                                 | **page**                                                                      | screen, canvas                                                      |
| The surface something is shown on, which has a shape (16:10)                             | **screen** ("Use this screen", "On a screen of another shape")                | display                                                             |
| The phone, tablet or PC a player uses, connects and syncs                                | **device** ("changed on another device", "any device on your network")        |                                                                     |
| A control placed on a page                                                               | **widget**                                                                    |                                                                     |
| A grid of widgets placed once that shows on every page, in the same place (0026)         | **shared subgrid**                                                            | bar, strip, overlay                                                 |
| The program on the gaming PC                                                             | **bridge**                                                                    |                                                                     |
| Stopping a device's screen from turning off (0005)                                       | **keep the screen on** ("Screen stays on")                                    | keep awake, wake lock, no sleep                                     |
| The tap that starts it                                                                   | **tap to engage**                                                             | start, unlock                                                       |
| Keeping a fast-changing number readable (0018)                                           | **steady numbers** (the section; its setting is "Reduce jitter by 2 m/s")     | smoothing, damping, filter, deadband                                |
| How often a number may change (0018)                                                     | **updates per second** ("Max updates per second")                             | refresh rate, throttle                                              |
| A number's recent history, under a widget's value or beside a bar (0018)                 | **history** ("History: 10 s")                                                 | graph, sparkline, trend, chart                                      |
| The labels at either end of a bar's scale (0018)                                         | **ends** ("Ends", "Low end", "High end")                                      | scale labels, min and max, axis                                     |
| The hairline around a widget such as a Readout (0018)                                    | **box** ("Boxed")                                                             | frame, border, outline                                              |
| Where a Label's text sits, without an action (0018)                                      | **alignment** ("Alignment": Left, Centre, Right)                              | justify, align                                                      |
| When a number needs attention, and its two levels (0023)                                 | **alerts** ("Alerts": When low, When high; **Warning** and **Critical**)      | thresholds, warnings                                                |
| How an MFD looks: its colours, fonts and lines (0027)                                    | **theme** ("Theme", "the profile's theme")                                    | skin, style, look, palette                                          |
| A page's own theme, worn instead of its profile's (0027)                                 | **override** ("Overrides the profile's theme, Amber CRT. Reset")              | custom, exception                                                   |
| Where a profile is built and changed, opened by Edit (0008, 0009)                        | **profile editor**                                                            | editor (on its own), builder                                        |
| Where a theme is made and changed (0028)                                                 | **theme editor**                                                              | editor (on its own), theme creator                                  |
| A page of widgets showing a theme as it's made (0028)                                    | **preview** ("Preview")                                                       |
| What a theme starts from: its colours, roundness and thickness (0028)                    | **seed** ("Seed the theme", "Seed again")                                     | base, preset, template                                              |
| Making a theme from a file, and saving one as a file (0028)                              | **import**, **export** ("Import", "Export")                                   | upload, download, load, open, share                                 |
| Whether a theme is dark or light (0028)                                                  | **display mode** ("Display mode": Dark, Light)                                | background, brightness, scheme                                      |
| A theme that comes with MFDIY and can't be changed (0028)                                | **standard theme** ("Cherenkov is a standard theme"; a copy: "Duplicate")      | built-in, official, bundled, shipped, stock, preset, default, clone |
| The Themes tab's filter (0028): every theme, the standard themes, the player's own       | **All**, **Standard**, **Custom** (the maintainer, 2026-12-03 and 2026-12-04) | Official, Built-in, Mine, Yours                                     |
| What a theme's lengths are measured in: a thousandth of the screen's shorter side (0022) | **unit** ("Gap: 15 units")                                                    | px, pixel, point                                                    |

- **Page** is the MFD term, kept even though people also know web pages. Where the browser page is meant, say something else ("Reload and try again").
- **Screen** and **device** are different things: a device is what you hold and connect; its screen is the part with a shape.
- **Library** is a code word for the saved profiles; the interface says "profiles" ("There's no room for more profiles").
- The game and its simulator are told apart in words, not in brackets: "Connected to Star Citizen", "Simulating Star Citizen".
- "Multi-function display" is fine where it spells out what MFD stands for.
- **Editor** never stands on its own: it's the profile editor or the theme editor. In code and decision records, "the editor" on its own means the profile editor, as it did before there were two.
- **Builder** describes MFDIY as a whole, as on the landing page ("a no-code builder"), never the profile editor.
- **Thresholds** is a code word for alerts' levels; the interface says alerts.
- **Jitter** (a value that flickers while it holds) is fine in help text about steady numbers, and in the setting "Reduce jitter by" (2026-12-02).

## Why

- One word per thing lets people trust that a different word means a different thing.

## Consequences

- CLAUDE.md asks every session to use these words in anything a player reads, and to add new terms here.
- Code may use other names (`MfdDocument`, `useWidgetLibrary`, `MfdRenderer`); the interface doesn't.
