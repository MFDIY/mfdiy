# 0027: Which theme is shown

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

A profile never holds or points at a theme (0019), so the theme an MFD wears has to come from somewhere else. Players will want one look by default, another per profile or page, and later one that follows the game: on foot, in a vehicle, or by the vehicle's manufacturer (0012). Community profiles are shared and imported, so whatever decides the theme must never break when a profile arrives on another player's MFD.

## Decision

- **Every choice of theme belongs to the player**, kept with their library on the bridge (0019), never in a profile, and never exported with one. An imported profile always works, as it asks for no theme; it wears the importer's themes.
- **The theme shown is the first of these that's set:**
  1. The player's theme for **this page** of this profile.
  2. The player's theme for **this profile**.
  3. The player's **on-foot** or **in-vehicle** theme, by where they are in the game.
  4. The player's **default theme**, Phosphor unless they change it.
- A choice may be any theme the player has, shipped or their own. A theme that no longer exists counts as not set, so the next layer shows.
- **Where it's chosen:** the defaults (default, on foot, in a vehicle) on the home page; a profile's and a page's theme in the builder, for that profile and page. Not per display device: every device showing a profile wears the same theme.
- **Later, a rules engine** chooses profiles and themes automatically from the game's context, such as the vehicle's manufacturer (0012). How its rules meet the layers above is to be worked out with the maintainer.

### The first public beta

A theme for a whole profile, with per-page overrides, picked in the builder from the three shipped themes (0020); everything else falls back to Phosphor. The default on the home page, and the on-foot and in-vehicle themes, need the game's context or a theme editor first, so they come later.

## Why

- Shipped and community profiles stay free of themes, so importing one never depends on themes the importer may not have.
- Fallbacks from the specific to the general let a player set a look once and override it only where they care, without touching the profiles themselves.

## Consequences

- The bridge's library keeps the player's theme choices beside their profiles, keyed by profile and page, and drops a profile's choices when it's deleted.
- Rejected: a profile carrying its author's theme (shipped themes only, so it couldn't break an import). The player's layers give fallbacks enough, and a community profile then looks the same as the importer's other profiles.
- "Default theme", "on foot" and "in a vehicle" need entries in the vocabulary (0025) before they reach the interface, as does "theme" itself.

## Open questions

- How the rules engine's choices rank against a theme the player picked for a profile or page.
- Whether a page's or profile's theme can be cleared back to the layer below in one step, and how the builder shows which layer a theme came from.
