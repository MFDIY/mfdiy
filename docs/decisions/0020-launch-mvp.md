# 0020: What the first public beta contains

- **Status:** Accepted
- **Date:** 2026-11-25 (updated 2026-11-28: the Windows download is a zip for now; 2026-12-02: the theme editor joins the beta; 2026-12-04: Cherenkov is the flagship theme; 2026-12-08: Safelight and Kitty Cat join the standard themes)

## Context

Several telemetry tools for the game appeared within days of its telemetry becoming available. MFDIY needs to reach players soon, so the first release is the smallest one that delivers the promise: **a player downloads it, connects the game and flies with an MFD they made their own, in about 10 minutes.**

## Decision

### Must have

1. **Game connection:** telemetry, reconnecting, clear "no game" and "not in a ship" states, and `user.cfg` lines to copy. MFDIY doesn't edit the file itself yet.
2. **Actions:** only safe ones from the allowlist. Destructive actions stay out until the guarded button (0010) exists.
3. **Profile editor:** add, delete, duplicate and label widgets; bind a signal or action; thresholds; pages; shared subgrids with page buttons, the way to switch pages, and a warning for pages that can't be reached (0026); one address to show and edit a profile (0009); at least one level of undo; panning and zooming the canvas (0024), which keeps the widget being edited in view above a sheet on a phone.
4. **Widgets:** the four that exist (Light, Bar, Readout, Button), with the annunciators added as signals to bind.
5. **Starting point:** three polished starter profiles and six standard themes to pick from: **Cherenkov**, the flagship theme, then Phosphor CRT, Amber CRT, **Safelight** and **Kitty Cat** (2026-12-08, below), and a light theme inspired by e-ink screens (decided by the maintainer on 2026-12-01): **Paper**, black ink on warm paper with colour only for warning and critical, and no glow (chosen by the maintainer on 2026-12-02 over a muted colour e-paper and a cool grey frame with lighter widgets). A theme is picked for a whole profile in the builder, with per-page overrides, Cherenkov by default; the choice is the player's, never stored in the profile (0027).
   - **Cherenkov is the flagship theme** (the maintainer, 2026-12-04): a pale ice cyan on slate, in Saira, with gold for warning and a true red for critical. Named after the blue glow around a reactor's core: like Phosphor, a glow (called Ice while it was chosen). It's what every MFD wears unless the player chooses another, what the brand's pictures of an MFD show, and what every MFD falls back to. Phosphor was the default only because it came first: a green monochrome CRT is the look 0022 avoids, and its name says CRT. Chosen side by side over a deeper teal in Jost and a cyan leaning blue in Barlow Condensed: modern rather than retro, without the saturated cyan and magenta of old 16-bit screens, and at home beside the game's own interface. Its gold and red were picked beside it over a coral and amber (Phosphor's, which looked salmon beside the cyan), a crimson and a rose. Phosphor stays as **Phosphor CRT**, next to Amber CRT.
   - **The CRT themes are truly monochrome** (the maintainer, 2026-12-07): each is one phosphor colour (green `#4ffa7a`, amber `#ffb257`) at full strength or less excited, never lighter, in all four scales, warning and critical included. Warning fills, critical is told from it by its blink, a flash for 1/12 of the beat that fades for 11/12 like phosphor, and a lit Light stays unfilled (0018, 0022). Lots of glow, on letters and digits too (`text.glow`), in VT323, a terminal's pixel font. Compared first as mock-ups, where a warning lighter than normal was dropped: a lighter shade reads as another colour.
   - **Safelight** (the maintainer, 2026-12-08): for flying in the dark, named after a darkroom's red lamp. Deep red on black, which keeps eyes used to the dark as cockpits' red lighting did, monochrome as the CRT themes are (one red in all four scales, never lighter; warning fills, a lit Light stays unfilled), but critical flashes hard, half on and half off, and there's barely any glow, so the screen lights the room as little as it can; in Azeret Mono. Chosen from four candidates: Halide (white on black, Barlow Condensed, warning filled yellow) and Fluorite (violet on indigo with fluorescent alerts) were dropped, and Kitty Cat was worked out further (below).
   - **Kitty Cat** (the maintainer, 2026-12-08): a playful theme, inspired by the game's idol cat and the light blue, pink and black livery of her ship, though never named after her. Light blue letters and outlines on near black (the livery's `#89d3e0`), pink for what's lit, in Jost, rounder than any other theme, with a soft glow on its letters; lit Lights fill pink (`light.fill`), labels show as typed, and critical pulses, fading into its wink. Lemon for warning and an orange-leaning red for critical, so neither is mistaken for the pink. It began as pink on plum; the maintainer asked for more light blue, and chose light blue type with a pink accent over plum greys with a light blue accent.
6. **Connecting a tablet:** QR code and IP address (0004), tap to engage and keep-awake (0005).
7. **Windows download:** an unsigned zip with Node and a launcher (0003). An `.exe` replaces it later.
8. **Theme editor** (0028): players make their own themes, seeded from a few colours, a roundness and a thickness. Moved into the beta by the maintainer on 2026-12-02: while the game's feed is down, the beta is made as solid as it can be, and a first impression on communities that are hard to impress rests on looks (see Why).

### If time allows, in this order

1. Export and import of profiles.
2. The simulated-data demo on the public site (0003). A first part is built (2026-12-04): the landing page's hero is a live page of real widgets on a scripted flight, in a few handpicked standard themes; editing it there is not.
3. Vertical bar.
4. Dial.

### After the beta

`mfdiy.local`, preview switcher, full undo history, automatic profiles (0012), virtual input device (0011), accounts and billing (0017), creator tools (0014) and the co-pilot (0016). These are **postponed, not dropped**: 0014 and 0016 stand and remain MFDIY's intended edge.

### Order and gates

- **The game connection is the critical path**, not the builder. The profile editor, the connection, and packaging with the QR code can be built in parallel sessions.
- **First gate:** real ship data on a real tablet. If it isn't met, **drop actions** from the beta.
- **The beta doesn't launch on simulated data.** Without real data the launch moves.
  - On 27 November 2026 the game's telemetry feed was removed in a patch, so the first gate can't be met and the launch moves until the feed returns. Meanwhile work continues on the profile editor's and the theme editor's must-haves.
- A small **private beta** comes before the public one, followed by fixes only.
- The release is called a **beta**. It supports both game versions where possible; see [the telemetry notes](../research/star-citizen-telemetry.md).

## Why

- Other tools can copy features quickly. Looks, an easy setup and reliability with the real game are what a first impression rests on.
- Anything that needs accounts, servers or new drivers would delay every player for features few can use yet.

## Open questions

- Confirm that the maintainer's PC has PTU access; otherwise actions can't be tested (reported as 5.0 only).
