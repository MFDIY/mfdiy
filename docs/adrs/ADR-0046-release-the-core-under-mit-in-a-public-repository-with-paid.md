# ADR-0046: Release the core under MIT in a public repository, with paid features in separately licensed add-ons

Date: 2026-12-11
Knowledge: [Paid offerings](../knowledge/product/paid-offerings.md)

## Status

Accepted

## Context

The bridge runs on players' gaming PCs and opens a port on their network, so players have to trust it.
MFDIY also hopes for adapters for other games written by their communities. And it has costs a
one-person project would rather not carry: signing the Windows download, and hosting the landing page.
The SignPath Foundation signs code free for projects with an OSI licence, a public repository and
automated builds; GitHub Pages is free for public repositories. Both need the repository public
before the first release.

At the same time, some features will be paid
([ADR-0045](ADR-0045-charge-only-people-who-earn-with-mfdiy-and-for-features-that.md)), and some of
those run on the player's PC (a creator's stream overlays), where no server can check who paid.

### Approach 1: Everything open source under MIT

One licence and one repository for everything. Simple, and the most trust. But MIT code can't enforce
a paywall: anyone may remove the check and share the result.

### Approach 2: An MIT core, with paid add-ons apart

Everything players use is MIT, in a public repository. Paid features that run locally are new code in
separate packages under a closed or source-available licence; paid features that run on MFDIY's
servers are gated by the service.

## Decision

Approach 2. Open source earns the trust a program that opens a port needs, invites adapters for other
games, and removes the biggest fixed cost (code signing); keeping paid code in packages of its own is
the only way a local paid feature can stay paid.

- The core, everything in this repository, is MIT, and the repository is public.
- Code released under MIT stays MIT: a paid feature is always new code, never a move of existing code
  behind a licence.
- MIT lets anyone fork MFDIY, competitors included. Its advantage is being the original,
  best-maintained project.

**Exceptions:**

- The add-ons' licence, closed or source-available, is chosen with the first add-on.

## Consequences

**Benefits**

- Players and their communities can read, check and extend what runs on their PC.
- Code signing and hosting cost nothing.
- A paid add-on can't be unlocked by editing the core.

**Disadvantages**

- A competitor may fork the core. _Mitigation:_ none in the licence; MFDIY relies on staying the
  original and best maintained.
- The core must offer extension points the add-ons can use, and the licence boundary must stay clear.
  _Mitigation:_ the `principles` rule forbids paid code in an MIT package; add-ons get packages of
  their own.
- Everything in the repository is public, private notes included. _Mitigation:_ the `principles` rule
  keeps private notes, names and personal paths out
  ([ADR-0001](ADR-0001-keep-shared-context-in-the-repository-and-load-it.md)).
