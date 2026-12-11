# ADR-0045: Charge only people who earn with MFDIY, and for features that cost money to run

Date: 2026-12-11
Knowledge: [Paid offerings](../knowledge/product/paid-offerings.md)

## Status

Accepted

## Context

MFDIY is made by one maintainer in their own time. Money from it is meant to cover its costs and to
keep the project going when motivation dips, not to be an income. But some of what's planned has real
running costs (a relay between players, a hosted model for the co-pilot), and some people will make
money with MFDIY: streamers, event organisers, people selling sim-pit hardware. The question is who
pays, and for what, without making players feel that the tool they use is being held back from them.

Features keep landing after release, so whatever is charged has to stay fair as the product grows.
And players who simply like MFDIY should be able to support it, without that buying them an advantage
over anyone else.

### Approach 1: One-off purchases

Sell MFDIY, or its features, once. Simple to understand and to bill. But early adopters would pay a
lot for a lean product and late adopters little for a full one, and selling each new feature as an
extra purchase feels exploitative.

### Approach 2: Charge those who profit, and for running costs

Everything a player uses is free. People pay when they earn money with MFDIY, or when a feature needs
servers. Players who want to support the project can sponsor it.

## Decision

Approach 2. Charging those who earn with MFDIY, or for what really costs money, feels fair, where
charging players for features doesn't; and a recurring payment from someone who keeps earning matches
the value they keep getting.

- **Never paywalled:** the bridge, the profile editor, the MFD, themes, automation and several devices
  at once.
- **Paid:** features for people who profit (creators, organisers, businesses), and features that need
  servers.
- **Supporters** get only cosmetic or community perks, never anything taken from others.

**Exceptions:**

- A secure link (an HTTPS address for each bridge) and a gallery of themes and profiles are never
  charged for: the first only adds polish, and the second is for the community.
- Which plan holds which feature, and prices, are decided when plans are packaged.

## Consequences

**Benefits**

- Players can trust that nothing they use will be taken behind a paywall.
- Income grows with the people who get the most from MFDIY, not with the number of players.
- No paid feature is needed before the beta, which ships with no accounts or servers.

**Disadvantages**

- Paid features need accounts, billing and a service, which the free product doesn't. _Mitigation:_
  billing goes through Stripe as merchant of record
  ([ADR-0047](ADR-0047-bill-through-stripe-managed-payments-with-stripe-as-merchant.md)), and nothing
  paid is built until after the beta.
- The game developer's terms may limit charging for a fan tool. _Mitigation:_ they are read before
  anything is charged for.
- Running costs could outgrow what sponsors and paid plans bring in. _Mitigation:_ features with
  servers are built only once they have paying users; revisit this record if costs outgrow income.
