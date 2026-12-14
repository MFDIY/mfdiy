---
paths:
  - 'site/**'
  - 'apps/subscribe/**'
---

# The landing page

- What's agreed about the landing page, the played editor and the mailing list is in
  `docs/knowledge/site/`: read the page for what you change, and update it in the same pull request when
  the agreed behaviour changes.
- Write the copy for players. It names the game descriptively, never in branding, and in the footer's
  trademark notice.
- Describe what an MFD does (alerts, history, pressing to act, pages, fitting any screen), never which
  widget types exist today: more are coming.
- The privacy page names MFDIY and `privacy@mfdiy.app`, never a person.
- After changing the social card (`site/social/index.html`, `src/social`) or anything it draws, retake
  `site/public/social.png` with the `update-social-card` skill.
- `.github/workflows/pages.yml` builds the site on changes to `site/`, `packages/` or the lockfile and
  deploys it to GitHub Pages at https://mfdiy.app (the custom domain is set in the repository's
  settings, not by a `CNAME` file).
- The mailing list's Worker (`apps/subscribe`): `npm run deploy -w @mfdiy/subscribe` deploys it with
  `npx wrangler@4` (not a dependency); `npm run dev -w @mfdiy/subscribe` runs it on port 8787 with
  `.dev.vars`, and `VITE_SUBSCRIBE_URL` and `VITE_TURNSTILE_SITE_KEY` point a local build at it.
