# ADR-0008: Let a fill or the blink tell warning and critical apart, so a theme can be monochrome

Date: 2026-12-11
Knowledge: [The theme contract](../knowledge/themes/contract.md), [Standard themes](../knowledge/themes/standard-themes.md), [How widgets show alerts](../knowledge/widgets/alerts.md)

## Status

Accepted

## Context

Warning and critical are meanings
([ADR-0007](ADR-0007-name-colour-scales-by-role-and-warning-and-critical-by.md)), and each must stand
out from what's on and from the other. Until now only colour told them apart, so every theme needed at
least three distinct hues. That rules out themes players and sim pits want: a true monochrome CRT, one
phosphor colour at full strength or dimmer, or a red-only theme for flying in the dark. A CRT theme with
a red critical isn't a CRT, and a lighter, whiter shade of the phosphor reads as another colour.

Critical already blinks, so it catches the eye from the side. Widgets can also fill with a colour
instead of only colouring their text, as critical does.

### Approach 1: Colour only

Keep requiring distinct colours for what's on, warning and critical. Simple to check, but monochrome
themes are impossible.

### Approach 2: Other cues may replace colour

Let a theme fill what warns (a Readout, a Bar or a Light at warning fills as critical does), so warning
no longer needs a colour apart from what's lit; and since critical blinks, let it share warning's
colour.

## Decision

Approach 2. A theme that sets `warning.fill` fills what warns, and its warning may share the colour of
what's lit; critical, which always blinks unless a theme stops it, may share warning's colour too. The
standard themes' checks require colours to be apart only where neither a fill nor the blink tells them
apart. This lets a theme be truly monochrome: one colour, at full strength or dimmer, never lighter.

**Exceptions:**

- With reduced motion, critical doesn't blink, so in a monochrome theme it looks as warning does.
  Accepted: a player who needs reduced motion can choose a theme with colours apart.

## Consequences

**Benefits**

- Monochrome themes (Phosphor CRT, Amber CRT, Safelight) are possible, and true to what they imitate.
- States can be told apart without colour, which also helps players who see colour poorly.

**Disadvantages**

- A theme that turns off both cues and shares colours would make states indistinguishable.
  _Mitigation:_ `themes.test.ts` checks the standard themes, and the theme editor is to check players'
  live.
- Reduced motion removes critical's cue in a monochrome theme. _Mitigation:_ other themes keep
  distinct colours; choosing one is the player's.
