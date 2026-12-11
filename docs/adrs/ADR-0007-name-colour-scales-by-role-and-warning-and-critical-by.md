# ADR-0007: Name colour scales by role, and warning and critical by meaning

Date: 2026-12-11
Knowledge: [The theme contract](../knowledge/themes/contract.md)

## Status

Accepted

## Context

A theme's colours are its primitives
([ADR-0006](ADR-0006-layer-tokens-in-three-tiers-with-a-token-of-its-own-for.md)), and everything else
falls back to them. How they're named and structured decides what a theme can express. Two problems
showed early. Scales named after a hue go wrong as soon as a theme recolours them: an amber CRT's
"green" scale. And the first status names, `caution` for amber and `warning` for red, read as
near-synonyms, so nobody could tell which was the more urgent. There was also a second accent scale
that nothing read.

The theme editor will later generate scales from a few colours, and players will rarely see token
names, so the structure must suit a generator and stay simple to pick from.

### Approach 1: Named hues

Scales such as `green`, `amber` and `red`, and status colours by hue. Familiar to designers, but the
names lie once a theme changes them, and a monochrome or a light theme has no way to say what it means.

### Approach 2: Role-named scales of fixed steps

Scales named by what they're for, each with the same number of steps, counted by contrast away from the
background, and statuses named by urgency.

## Decision

Approach 2. Four scales of nine steps, `.1` to `.9`: `neutral`, `accent` (the theme's colour, and
whatever is on), `warning` (needs attention soon) and `critical` (act now). Names survive any
recolouring, and steps counted from the background let a light theme reverse a scale instead of
renaming it. Warning and critical are meanings, not hues: amber and red are the defaults, and a theme
may pick other colours, as long as each stands out from what's on, from the other and from the
background. Every step stays clearly distinct from its neighbours.

**Exceptions:**

- A second accent comes back with the first widget that needs one; the contract only holds what's
  read.
- `.1`–`.9` rather than `100`–`900`: players rarely see the names, and nine steps leave no need to
  insert more.

## Consequences

**Benefits**

- A theme recolours a scale without any name becoming wrong.
- Light and dark themes share one structure.
- Warning and critical say how urgent they are, in any colour.

**Disadvantages**

- Nine steps a scale is more than most themes use. _Mitigation:_ the theme editor will generate them
  from one colour each.
- Themes free to pick status colours can pick badly. _Mitigation:_ `themes.test.ts` checks the
  standard themes' contrast and separation, and the theme editor is to check players' live.
- Renaming the statuses needed a migration of version 1 themes. _Mitigation:_ `migrations.ts` maps
  `caution` to `warning` and `warning` to `critical`.
