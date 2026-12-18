---
paths:
  - 'site/**'
  - 'apps/subscribe/**'
---

# The landing page

https://mfdiy.app shows what MFDIY is on a live MFD rather than describing it: the hero's MFD, the profile
editor playing itself and `/try/`, the theme editor's seeding, and the beta's signup. What's particular to
one part is in its doc comment (`Landing`, `Hero`, `demoProfile`, `EditorShowcase`, `PretendPointer`,
`TryEditor`, `SeedYourOwn`, `Subscribe`, the Worker), so read that before changing it.

## The copy

- Write it for players, in the words of the `words-players-read` rule. Name the game only to say what
  MFDIY is for, and in the footer's trademark notice, which says MFDIY is an unofficial fan project; never
  in MFDIY's name or look (the `principles` rule).
- Lead with Try it in your browser, with the beta's signup beside it: the beta isn't out, so the profile
  editor is the one thing a visitor can use today.
- Describe what an MFD does (reading at a glance, alerts, history, pressing to act, pages, fitting any
  screen), never which widget types exist: more are coming, and a list goes stale.
- Say plainly that everything a player uses is free and open source (ADR-0046).

## The MFDs on the page

- Build every MFD and editor on the page from the app's own packages, on scripted data: real widgets, real
  themes, the real profile editor, never a mock-up, a video or a copy, so the page can't drift from the
  product (ADR-0037, ADR-0027).
- Keep the page in the brand's Panel white: a theme never restyles it (ADR-0005). Only the logomark and the
  primary calls to action take the accent of the theme the hero's MFD wears, as the logomark does in the
  app; nothing else changes colour with the MFD.
- Rest whatever is out of view: the hero's and the played editor's flights stop, their MFDs are held
  `Still` and the hero's themes stop taking turns (`useInView`). Nothing catches up when it's back: each
  carries on from where it stopped, so a visitor never scrolls back to a jump.
- Never let something below the hero slow it: the profile editor loads only as its section nears the view
  (`EditorStage`), and Turnstile's script only once someone starts typing an address.
- Never take the visitor's input in the played editor, nor scroll the page from it: it's shown like a
  picture the page scrolls past, and the visitor stays where they are reading (`PretendPointer`). `/try/`
  is where they use it.
- Keep the hero's height the same whatever theme it shows: no caption under the MFD, or the page below
  would jump as the themes take turns.
- With reduced motion, the hero's themes don't take turns, and the played editor shows its finished page
  under Try it yourself instead of playing its script.

## The mailing list

- Keep the list in Resend behind the Worker in `apps/subscribe`, with confirmed opt-in by a signed link
  (ADR-0049): MFDIY keeps nothing about an address before its owner presses Confirm, and Confirm is a
  button on a page, never the link itself, so mail scanners that follow links confirm nothing.
- Promise only what the Worker keeps to: one email to confirm, then only news of the beta, and
  unsubscribing any time (Resend's broadcasts carry the link).
- Name MFDIY and `privacy@mfdiy.app` as the contact on the privacy page and anywhere else players write
  about their data, never a person (`PRIVACY_EMAIL`). The address forwards by Cloudflare's email routing,
  set up outside the repository. When what the signup collects, why, for how long or who handles it
  changes, change the privacy page with it (`site/src/privacy/Privacy.tsx`).
- Keep the form always shown: the Worker's address and Turnstile's site key are public, so the site holds
  them (`subscribeConfig`).

## The social card

- After changing the social card (`site/social/index.html`, `src/social`) or anything it draws, retake
  `site/public/social.png` with the `update-social-card` skill.

## Building and deploying

- `.github/workflows/pages.yml` builds the site on changes to `site/`, `packages/` or the lockfile and
  deploys it to GitHub Pages at https://mfdiy.app (the custom domain is set in the repository's
  settings, not by a `CNAME` file).
- The mailing list's Worker (`apps/subscribe`): `npm run deploy -w @mfdiy/subscribe` deploys it with
  `npx wrangler@4` (not a dependency); `npm run dev -w @mfdiy/subscribe` runs it on port 8787 with
  `.dev.vars`, and `VITE_SUBSCRIBE_URL` and `VITE_TURNSTILE_SITE_KEY` point a local build at it.
