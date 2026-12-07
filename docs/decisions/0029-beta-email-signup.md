# 0029: Email signup for the beta

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

The beta waits for the game's telemetry to return (0020), so the landing page has no download to offer and no date to give. Until now its only way to tell a visitor when the beta opens was Watch on GitHub, which asks players for a GitHub account and a setting few know. The landing page is static, on GitHub Pages (0013), and an email service's API key can't sit in a static page.

## Decision

- The landing page asks for an email address to hear when the beta opens, in the hero and in its closing section, beside Try it in your browser. It replaces Watch on GitHub there.
- **Resend** keeps the list (a segment of contacts) and sends the email; **a Cloudflare Worker** (`apps/subscribe`, at `subscribe.mfdiy.app`) holds its API key. The maintainer chose both on 2026-12-07; the domain is already on Cloudflare. The page stays on GitHub Pages.
- **Confirmed opt-in:** an address joins the list only after its owner presses Confirm on the page a signed link in the confirmation email opens (a button, so mail scanners following links confirm nothing). Nothing is stored before that: the link carries the address, its expiry (7 to 8 days) and an HMAC signature.
- **Cloudflare Turnstile** checks that a person sent the form. Its script loads only once someone starts typing an address, so visitors who don't sign up never load it.
- The form promises one email to confirm, then only news of the beta, and unsubscribing any time (Resend's Broadcasts carry the link).
- The site knows the Worker's address and Turnstile's site key as constants, both public (`subscribeConfig`), so the form is always there. A local build can override them to try the form against `wrangler dev`. Until the accounts existed, the form hid behind build variables, with Watch on GitHub in its place; that switch was removed once the signup was live (2026-12-07).

## Why

- An email reaches players where they are; launch news shouldn't depend on GitHub.
- Confirmed opt-in keeps the list clean and is what the GDPR expects of a maintainer in the EU.
- A signed link needs no database, and the Worker and Turnstile cost nothing at this size.

## Consequences

- A server-side piece now exists outside the bridge. It handles no telemetry and no player data beyond the address.
- **A privacy page** (`/privacy/`, linked under the form and in the footer) says what's collected, why, for how long, who handles it (Resend, Cloudflare, and GitHub for hosting) and how to have it removed. It names MFDIY and `privacy@mfdiy.app` as the contact, never the maintainer's name (the maintainer, 2026-12-07, to avoid being doxxed); the address forwards to the maintainer through Cloudflare Email Routing.
