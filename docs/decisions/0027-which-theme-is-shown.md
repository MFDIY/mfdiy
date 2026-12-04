# 0027: Which theme is shown

- **Status:** Accepted
- **Date:** 2026-12-01 (updated 2026-12-02: choosing a theme in the builder, previews; 2026-12-04: Cherenkov is the default)

## Context

A profile never holds or points at a theme (0019), so the theme an MFD wears has to come from somewhere else. Players will want one look by default, another per profile or page, and later one that follows the game: on foot, in a vehicle, or by the vehicle's manufacturer (0012). Community profiles are shared and imported, so whatever decides the theme must never break when a profile arrives on another player's MFD.

## Decision

- **Every choice of theme belongs to the player**, kept with their library on the bridge (0019), never in a profile, and never exported with one. An imported profile always works, as it asks for no theme; it wears the importer's themes.
- **The theme shown is the first of these that's set:**
  1. The player's theme for **this page** of this profile.
  2. The player's theme for **this profile**.
  3. The player's **on-foot** or **in-vehicle** theme, by where they are in the game.
  4. The player's **default theme**, Cherenkov (the flagship theme, 0020) unless they change it.
- A choice may be any theme the player has, standard or their own (kept on the bridge, 0028; every Theme field offers the standard ones first, then the player's by name). A theme that no longer exists counts as not set, so the next layer shows.
- **Where it's chosen:** the defaults (default, on foot, in a vehicle) on the home page; a profile's and a page's theme in the builder, for that profile and page. Not per display device: every device showing a profile wears the same theme.
- **Later, a rules engine** chooses profiles and themes automatically from the game's context, such as the vehicle's manufacturer (0012). How its rules meet the layers above is to be worked out with the maintainer.

### The first public beta

A theme for a whole profile, with per-page overrides, picked in the builder from the standard themes (0020); everything else falls back to Cherenkov. The default on the home page, and the on-foot and in-vehicle themes, need the game's context or a theme editor first, so they come later.

### Choosing a theme (agreed 2026-12-02)

- **Where it's kept:** beside the document in its saved file on the bridge (`themes` on the stored document: the profile's theme and each page's, by id), never inside the document, so it isn't part of the profile and never travels with it. Deleting a profile drops its choices; duplicating one copies them; a page's choice goes when the page does.
- **Through the draft:** choosing a theme is an edit like any other, with undo and redo, saved by Save and asked about when leaving unsaved. Displays follow only what's saved (0019).
- **A new profile** asks for its shape, then its theme, in two steps; the theme step can be skipped, which leaves the profile without a theme of its own (it wears Cherenkov), and opens the editor. Players find themes from the start this way.
- **The profile's properties** have a Theme field; with none chosen, Cherenkov's card is dashed, as the theme worn.
- **A page's properties** say whether the page uses the profile's theme or overrides it, naming it, with "profile's theme" as a link that shows the profile's properties, and **Reset** to wear the profile's again. The profile's theme's card is dashed while the page has none of its own. Choosing the profile's theme on a page is the same as Reset, so the page keeps following the profile.
- **Duplicating a page** copies its override.
- **Each theme is shown by a preview** (`ThemePreview`): a stylised specimen drawn from the theme's own tokens, not real widgets, as it must read at a card's size. A widget's box on the theme's surface holds its name (scrolling once if it's cut, `Marquee`, as a cut label does), "Aa" and 067 in its fonts for words and for numbers, and a bar; three lights stand beside the box on the background: critical ("Fire", filled red, not blinking; added by the maintainer on 2026-12-04), on and off; under them, a row of swatches for each of the accent, warning and critical scales. Text sits on the surface because a theme's text colours are meant for it: a theme of yellow widgets on black has dark text (0022). Chosen by the maintainer over a mini page and a single panel (2026-12-02). Themes are picked from cards, one per theme with its preview over its name (`ChoiceCards`).

## Why

- Shipped and community profiles stay free of themes, so importing one never depends on themes the importer may not have.
- Fallbacks from the specific to the general let a player set a look once and override it only where they care, without touching the profiles themselves.

## Consequences

- The bridge's library keeps the player's theme choices beside their profiles, keyed by profile and page, and drops a profile's choices when it's deleted.
- Rejected: a profile carrying its author's theme (shipped themes only, so it couldn't break an import). The player's layers give fallbacks enough, and a community profile then looks the same as the importer's other profiles.
- "Default theme", "on foot" and "in a vehicle" need entries in the vocabulary (0025) before they reach the interface, as does "theme" itself.

## Open questions

- How the rules engine's choices rank against a theme the player picked for a profile or page.
- A profile's theme can't be cleared back to the default yet, only changed; that waits for the default to be the player's choice on the home page.
