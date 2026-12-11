# ADR-0014: Answer a tap on the MFD with a ripple and the game's reply

Date: 2026-12-11
Knowledge: [The theme contract](../knowledge/themes/contract.md)

## Status

Accepted

## Context

Interfaces usually show hover, pressed, focus and disabled states, and the builder's chrome needs all
of them. The MFD is different. It's mostly shown on a phone or a tablet, used by touch, often in a sim
pit where the player glances at it mid-flight. Its actions fire on touch (legacy 0010), so there's
nothing between press and release to show, and there's no pointer to hover with. Yet a player still
needs to know their tap registered, and then whether the game took the action, as the game may refuse
or not answer.

Every state the MFD shows would also become theme tokens
([ADR-0004](ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)), so states that
don't help cost every theme something to set.

### Approach 1: The usual interaction states

Give MFD widgets hover and pressed states like any button. Familiar, but hover never happens on touch,
a pressed state shows only for the instant before the action fires, and both add tokens to every
theme.

### Approach 2: Tap feedback, then the game's answer

No hover or pressed state. A tap ripples from the touch point, clipped by the widget's border like all
its content, so the player knows it registered; the game's answer follows on a rim around the widget.

## Decision

Approach 2. MFD widgets have no hover or pressed state: a tap gets a ripple, and the game's answer shows
on the widget's rim. The interaction states the builder needs (hover, pressed, focus, disabled,
selected, destructive) belong to the chrome, private to `packages/ui`, never in the theme contract.

**Exceptions:**

- A widget that can be pressed shows so at rest (its corners), as there's no hover to reveal it.

## Consequences

**Benefits**

- Feedback suits touch, where the MFD is used.
- Fewer tokens in every theme.
- The game's answer, not the finger, decides what the widget shows next.

**Disadvantages**

- With a mouse, nothing shows under the pointer before a click. _Mitigation:_ the MFD isn't made for a
  mouse; pressable widgets show their corners at rest.
- The ripple and the answer are new patterns to design for each widget. _Mitigation:_ `Pressable`
  gives every widget the same ones.
