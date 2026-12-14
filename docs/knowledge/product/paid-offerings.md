---
decisions:
  - ADR-0045
  - ADR-0046
  - ADR-0047
  - ADR-0048
---

# Paid offerings

What players get free, who pays, and what MFDIY plans to charge for. Money is meant to cover costs and
keep the project going, not to be an income. Nothing here is built yet: the beta is free and has no
accounts.

## How it works

### Free for everyone who plays

- **Nothing a player uses is paywalled**: the bridge, the profile editor, the MFD, themes, automation
  and several devices at once are free, and stay free
  ([ADR-0045](../../adrs/ADR-0045-charge-only-people-who-earn-with-mfdiy-and-for-features-that.md)).
- **People pay when they earn with MFDIY** (creators, event organisers, businesses), **or when a feature
  needs servers**, and so costs money to run.
- **No one-off purchases**, and no new features held back as extras.
- **Never charged for:** a secure link (an HTTPS address for each bridge), which would only add polish
  (installing the app, the browser's own Wake Lock), and a gallery of themes and profiles, if either is
  built.

### Supporting the project

Players who want to support MFDIY can sponsor or donate. What supporters get is cosmetic or about the
community (a badge or credit, supporter themes, a role on Discord, a say in the roadmap) and never
takes anything away from anyone else.

### Paid code stays apart

The core is MIT, in a public repository
([ADR-0046](../../adrs/ADR-0046-release-the-core-under-mit-in-a-public-repository-with-paid.md)).
A paid feature that runs on the player's PC is new code in a separately licensed package, never in an
MIT one; one that runs on MFDIY's servers is gated by the service. Payments go through Stripe, which is
the merchant of record
([ADR-0047](../../adrs/ADR-0047-bill-through-stripe-managed-payments-with-stripe-as-merchant.md)), and
whether someone has paid is checked by MFDIY's service, never by the app or the bridge.

### Telemetry leaves the PC only by choice

Every paid feature that sends game data off the player's PC (the co-pilot, the relay's views) is
opt-in, and the player can see what is sent. A relay keeps nothing beyond what it needs to answer.

## Open

All agreed, none designed or built; each waits until after the beta.

- **Creator**, a subscription for streamers and video creators:
  - **Stream overlays**: live telemetry as browser sources in OBS, in MFDIY's themes. Free with a
    small MFDIY mark; the subscription removes it and adds the creator's own branding.
  - **Stream markers and clips**: game events (a seat change, being downed, a death) mark the stream
    or clip it on Twitch and YouTube.
  - **A flight recorder**: record a session's telemetry and draw overlays onto the edited video
    afterwards.
  - Maybe **a viewer page**, where viewers watch the creator's MFD live and can't press anything; it
    needs a relay, so it waits for subscribers.
  - Maybe **chat that drives overlays and actions**: chat, subscriptions and channel points. MFDIY
    doesn't block any action, but warns clearly when a creator connects chat to one, above all a
    destructive one. Actions still pass the bridge's checks.
- **Events and business:**
  - **Caster dashboards**: several pilots' telemetry in one view for races and tournaments, through
    a relay.
  - **A commercial licence** for hardware sellers bundling MFDIY or shipping profiles for their
    sim pits and bezels.
  - Maybe **a fleet view**: wingmates who opt in see each other's hull, shields and fuel, through a
    relay, only if the game's terms allow it.
  - Undecided: **a venue licence** for LAN centres and sim arcades.
- **The co-pilot**, part of a paid plan, as it costs money to run
  ([ADR-0048](../../adrs/ADR-0048-suggest-actions-with-a-hosted-classification-model-behind.md)):
  - A widget shows one to three suggested actions that fit the moment. **The player always presses
    them**; the co-pilot never acts.
  - Players say when they want suggestions in their own words ("when I'm in a dogfight and my front
    shield is failing, suggest rebalancing"), with no rules to write.
  - It suggests only actions the bridge offers right now, and only when it's confident enough.
  - It's asked when the situation changes, never on every frame; a delay of a few hundred
    milliseconds is fine for a suggestion a person then acts on.
  - Acting for the player is out of scope: it would need a decision of its own, the game's terms
    allowing it, and safeguards (opt-in per action, never a destructive one, a visible log, a kill
    switch).
- **Which plan holds what**, and prices, are decided when plans are packaged.
- **One relay** serves the viewer page, caster dashboards and fleet view, designed once.
- **Before charging for anything**, the game developer's terms and fan-content rules for commercial
  tools are checked (on [the roadmap](../../roadmap.md#waiting-on-the-maintainer)), and Stripe's
  coverage list.
- **The add-ons' licence**, closed or source-available, is chosen with the first add-on.
