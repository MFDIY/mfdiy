# ADR-0012: Keep players' theme choices in their library on the bridge

Date: 2026-12-11
Knowledge: [Choosing a theme](../knowledge/themes/choosing-a-theme.md), [Saving profiles](../knowledge/app/saving-profiles.md)

## Status

Accepted

## Context

A profile is the MFD a player builds: its pages and widgets. It never holds a theme (legacy 0019), so
the theme an MFD wears has to come from somewhere. Players want one look by default, another for a
profile or one of its pages, and later one that follows the game: on foot, in a vehicle, or by the
vehicle's manufacturer (legacy 0012).

Profiles are also shared. A player imports a community profile, or one MFDIY ships, onto their own MFD.
Whatever decides the theme must never break when a profile arrives somewhere its author's themes don't
exist, and an imported profile shouldn't look out of place among the importer's others.

### Approach 1: A profile carries its author's theme

The profile names the theme it was made in, limited to standard themes so an import can't break. An
author's intent travels with their work, but a player's own themes could never be shared this way, and
every imported profile would look different from the rest of the importer's.

### Approach 2: The player's choices, in layers

Every choice of theme is the player's, kept with their library on the bridge, never in a profile. The
theme shown falls from the specific to the general: the player's theme for this page, then for this
profile, then a default.

## Decision

Approach 2. An imported profile asks for no theme, so it always works, and wears the importer's themes
like their other profiles. Fallbacks from the specific to the general let a player set a look once and
override it only where they care. A choice may be any theme the player has, standard or their own, and
a theme that no longer exists counts as not set, so the next layer shows. Choices are kept beside the
profile in its saved file on the bridge, never inside it, so they never travel with it. Every device
showing a profile wears the same theme.

**Exceptions:**

- On-foot and in-vehicle layers, and a default the player chooses, wait for the game's context and
  the home page; until then the default is Cherenkov.
- How a rules engine's automatic choices rank against the player's is for a later record.

## Consequences

**Benefits**

- Shipped and community profiles never depend on themes the importer may not have.
- A player's look is consistent across every profile they use.
- Themes and profiles can be shared independently.

**Disadvantages**

- An author can't ship a profile in the look they designed it for. _Mitigation:_ they can share the
  theme alongside it, as a file.
- The bridge must keep choices beside each profile, and drop them with it. _Mitigation:_ the library
  stores them in the profile's saved file, so deleting or duplicating a profile handles them.
