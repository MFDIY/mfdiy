---
code:
  - site/src/hero/
decisions:
  - ADR-0037
  - ADR-0030
---

# The hero

The landing page's live MFD: real widgets on a profile of two pages, playing a scripted flight, so a
visitor sees what MFDIY makes before reading a word. It starts at `site/src/hero/Hero.tsx`.

## How it works

### Two pages and their keys

**Flight** shows first and is calm; **Combat** is a fight. A row of Flight and Combat keys across the
bottom is a real shared subgrid
([Shared subgrids](../builder/shared-subgrids.md)), drawn over the page as the app draws it, each key
lit by its page's signal, as page buttons are in the app ([Pressing a widget](../widgets/pressing.md)).
Each page has a landscape layout and a portrait one for narrow screens, and the keys cover the last
row in both. A test checks the profile is a valid document and the keys sit on every page.

The keys can be pressed: they switch pages, and a key with a game action shows the game taking it a
moment later. Pressable widgets are named by the label they show, so a screen reader can name each key.

### The flights

Each page has a scripted flight of its own, looping, played at the game's rate with each number's
history recorded, and the history before the start filled in so it's there from the first frame.

- **Flight**: a short hop. Lift off, gear up, boost through a turn that holds G-force at warning, push
  over twice (once hard enough to warn), a decoupled approach with the gear down, land and refuel.
- **Combat**: a fight worked out a frame at a time. Bursts spend ammunition and heat the coolers,
  missiles fire, each incoming missile lights the lock critical and hits the shields, mostly the rear,
  and once the rear is down the hull takes damage; then the ship is repaired and rearmed.

Its Readouts and Bars have steady numbers on ([Steady numbers](../widgets/steady-numbers.md)). A test checks both
flights loop, stay in range and reach the alerts they show.

- **The incoming-missile signal is a number with a critical alert at 1**, not an on/off signal: only a
  number's alerts turn a Light critical today (issue [#120](https://github.com/MFDIY/mfdiy/issues/120)).
- The signals the Combat page needs are in the catalogue as drafts, like the rest
  ([Signals and sources](../bridge/signals-and-sources.md)).

### The themes

Above the MFD, tabs for the standard themes it shows: Cherenkov, Phosphor CRT and Amber CRT, picked by
hand. The rest are left out, Paper's light screen among them. They take turns every
few seconds until the tabs get focus, and never with reduced motion. The theme shown sets the page's
accent ([The landing page](landing-page.md#the-accent-follows-the-heros-theme)).

There's no caption under the MFD, so the hero's height never changes as the themes turn.
