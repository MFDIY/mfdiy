---
code:
  - apps/subscribe/
  - site/src/subscribe/
  - site/src/privacy/
  - site/privacy/index.html
decisions:
  - ADR-0049
---

# The mailing list

How MFDIY tells people news by email: for now, when the beta opens. The landing page asks for an
address, and a Cloudflare Worker keeps the list in Resend
([ADR-0049](../../adrs/ADR-0049-keep-the-mailing-list-in-resend-behind-a-cloudflare-worker.md)). It
starts at `site/src/subscribe/Subscribe.tsx` and `apps/subscribe/` (whose README says how to run it).

## How it works

### Signing up

"Email me when the beta opens" sits in the hero and in the closing section, beside Try it in your
browser. Under it, the form promises one email to confirm, then only news of the beta, and
unsubscribing any time: news goes out as Resend's broadcasts, which carry the link to unsubscribe.

- **Confirmed opt-in**: an address joins the list only once its owner presses Confirm on the page the
  emailed link opens. A button, so that mail scanners following links confirm nothing.
- **MFDIY keeps nothing before that**: the link itself carries the address, signed, and expires after
  about a week; an expired link asks them to sign up again. Resend keeps its own record of the emails
  it sends, as the privacy page says.
- **One confirmation email per address a day**: signing up again the same day sends nothing new.
- **A check that a person sent the form** (Cloudflare Turnstile), whose script loads only once someone
  starts typing an address, so visitors who don't sign up never load it. It shows a challenge only when
  it needs one.
- The form is always shown: the Worker's address and Turnstile's site key are public, so the site holds
  them, and a local build can point them at a Worker of its own.

### Privacy

The privacy page (`/privacy/`, linked under the form and in the footer) says what the signup collects,
why, for how long, who handles it (Resend, Cloudflare, and GitHub for hosting) and how to have it
removed. **It names MFDIY and `privacy@mfdiy.app` as the contact, never a person.** The address
forwards to the maintainer by Cloudflare's email routing, set up outside the repository.
