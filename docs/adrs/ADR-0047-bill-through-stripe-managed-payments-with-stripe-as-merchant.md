# ADR-0047: Bill through Stripe Managed Payments, with Stripe as merchant of record

Date: 2026-12-11
Knowledge: [Paid offerings](../knowledge/product/paid-offerings.md)

## Status

Accepted

## Context

MFDIY's paid offerings
([ADR-0045](ADR-0045-charge-only-people-who-earn-with-mfdiy-and-for-features-that.md)) are mostly
subscriptions (a Creator plan, the co-pilot), with perhaps some one-off payments (a commercial licence).
Buyers will be all over the world. Whoever is the seller of record must charge, file and pay sales tax,
VAT and GST in every jurisdiction that asks, and handle fraud and disputes. For one maintainer, that is
the part of selling most likely to go wrong, and the one they least want to spend time on; they would
rather pay to have it done. Subscribers also need to manage their own plans (change a card, cancel)
without writing to anyone, and paid features need to know, reliably, who has paid.

### Approach 1: A payment processor, with MFDIY as the seller

Stripe Checkout and Stripe Billing, with MFDIY the merchant: cheapest per sale, but MFDIY registers,
files and pays tax wherever it sells, and handles disputes itself.

### Approach 2: Stripe Managed Payments, with Stripe as merchant of record

The same Checkout, Billing and customer portal, but Stripe is the seller: it calculates, collects, files
and remits indirect tax where it supports, and handles fraud, disputes and support for the transaction.

## Decision

Approach 2: all paid offerings are billed through Stripe with Managed Payments enabled, so Stripe is the
merchant of record. Global tax and disputes become Stripe's work, and Stripe already covers
subscriptions, one-off payments and self-service management. Its fees are a share of each sale, so
they are absorbed into the prices.

**Exceptions:**

- Product support, pricing and refunds stay MFDIY's.
- Sales where Managed Payments doesn't apply, and its documented exceptions, stay MFDIY's tax to handle.

## Consequences

**Benefits**

- No tax registrations or filings for sales Stripe covers.
- Checkout, subscriptions and a customer portal come ready-made.
- Fraud and disputes are handled by Stripe.

**Disadvantages**

- Higher fees than a plain processor. _Mitigation:_ prices are set with them in mind.
- Paid features need accounts that link a player to their Stripe customer, and a service that checks
  who has paid. _Mitigation:_ the check is server-side only, in MFDIY's service
  ([ADR-0048](ADR-0048-suggest-actions-with-a-hosted-classification-model-behind.md)); clients never
  decide for themselves.
- Some places may fall outside Stripe's coverage. _Mitigation:_ check its coverage list before
  launching a paid plan.
