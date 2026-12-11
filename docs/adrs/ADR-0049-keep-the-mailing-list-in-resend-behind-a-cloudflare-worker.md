# ADR-0049: Keep the mailing list in Resend behind a Cloudflare Worker, confirmed by a signed link

Date: 2026-12-11
Knowledge: [The mailing list](../knowledge/site/mailing-list.md)

## Status

Accepted

## Context

MFDIY needs a way to tell interested people its news, first of all that the beta has opened; the beta
waits on the game, so the landing page has no date to give. The landing page is static, on GitHub
Pages ([ADR-0046](ADR-0046-release-the-core-under-mit-in-a-public-repository-with-paid.md)), and an
email service's API key can't sit in a static page. People in the EU will sign up, and the GDPR
expects their consent to be shown. And a project run by one person should have no database to look
after. The list holds only addresses, nothing about players or their games, and a form on a public
page draws scripts as well as people.

### Approach 1: Watch on GitHub

Ask visitors to watch the repository's releases. Nothing to run, but it asks players for a GitHub
account and a setting few know, and news then depends on GitHub.

### Approach 2: An email service behind a small Worker

The landing page posts an address to a Cloudflare Worker, which holds the API key of Resend, an email
service that keeps the list and sends to it. The domain is already on Cloudflare, and the page stays
on GitHub Pages.

## Decision

Approach 2, with **confirmed opt-in by a signed link**. An address joins the list only after its owner
presses Confirm on the page the emailed link opens; until then MFDIY stores nothing, as the link
carries the address, its expiry and a signature. Email reaches players where they are, confirmed opt-in keeps
the list clean and is what the GDPR expects, and a signed link needs no database. Cloudflare Turnstile
checks that a person sent the form.

**Exceptions:**

- Confirm is a button on the page, never the link itself, so mail scanners that follow links confirm
  nothing.

## Consequences

**Benefits**

- Anyone can sign up with just an address.
- No database: the list lives in Resend, and nothing is kept before confirmation.
- The Worker and Turnstile cost nothing at this size, and the landing page stays static.

**Disadvantages**

- A server-side piece outside the bridge, with secrets to keep and deploy. _Mitigation:_ it handles no
  telemetry and no data beyond the address; its secrets live in Cloudflare, and its tests run with the
  rest.
- Collecting addresses brings privacy duties. _Mitigation:_ a privacy page says what's collected, who
  handles it and how to have it removed, with MFDIY's own address as the contact, never a person's.
- Turnstile is a third-party script on the page. _Mitigation:_ it loads only once someone starts
  typing an address.
