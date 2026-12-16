---
name: update-social-card
description: Retake the picture links to mfdiy.app show (`site/public/social.png`) after changing the social card or anything it draws: a widget, Cherenkov, the showcase, fonts, the logomark. Use when that changes, or the picture looks stale. Landing page copy: the `site` rule; a widget: `create-widget`.
argument-hint: '[--theme <id>]'
---

# Update the social card

A link to any page of mfdiy.app shows one picture: a photograph of the social card, a page that is
never deployed (`site/social/index.html`). The card is a real MFD built from the packages, so
anything it draws can change under it, and nothing checks that the picture is current: the Pages
workflow deploys the committed PNG as it is. What the card shows is agreed in
`docs/knowledge/site/landing-page.md`, under "The social preview".

## 1. What feeds it

- `site/src/social/SocialCard.tsx`: the logomark, the headline and the MFD, in a theme
  (`?theme=`, Cherenkov unless given).
- `site/src/social/StillMfd.tsx`: the MFD, stopped (`Still`, [Widget types](../../../docs/knowledge/widgets/widget-types.md#held-still)).
- `site/src/social/showcase.ts`: its profile, one of each widget in a telling state, and its grid
  (`SHOWCASE_GRID`). The landing page's Themes section draws the same showcase
  (`site/src/themes/`), so a change here shows on the live page too: look at both.
- Beyond `site/`: the widgets, the standard theme it wears, `Text`'s variants and `Logomark` in ui,
  and the fonts.

Retake the picture when any of these changes what the card shows, and whenever a widget type is
added, as the card shows one of each.

## 2. Change the card

Edit the files in section 1. Size the MFD in cells: the script prints the MFD's area in pixels
and its ratio, for choosing `SHOWCASE_GRID` so the cells stay square (`git show 35369a0`). A
change to what's shown is a look, so a code owner chooses it: invoke `compare-looks`.

## 3. Take the photograph

```sh
npm run social-card -w @mfdiy/site
```

`site/scripts/social-card.ts` serves the site with Vite, opens `/social/` in Playwright's Chromium
at 600 × 315 at twice the density, with reduced motion so no digit is caught rolling, and writes
`site/public/social.png` at 1200 × 630. `--theme <id>` tries another standard theme, `--out <path>`
writes elsewhere (a scratch folder outside the repository for trials, never `public/`). On a
machine without Playwright's Chromium (story tests install the same one):
`npx playwright install chromium`.

The picture depends on the machine's fonts and smoothing, so its bytes change between machines even
when nothing else has: commit it only when what it shows changed.

## 4. Read it, then describe it

- Read the PNG. To tell whether the committed picture is stale, take one with `--out` and read the
  two side by side. Check the edges (the MFD runs to them), that every widget is in a state that tells
  what it is, and that no text is cut.
- If what it shows changed, rewrite the `og:image:alt` text, which names the widgets. It's in three
  pages, kept the same: `site/index.html`, `site/try/index.html`, `site/privacy/index.html`.
- If what's agreed about the card changed, invoke `write-knowledge-page` with
  `update docs/knowledge/site/landing-page.md`: it's under "The social preview".

## Before committing

- [ ] `site/public/social.png` retaken with the script, and read.
- [ ] The landing page's Themes section still looks right, if `showcase.ts` changed
      (`npm run dev -w @mfdiy/site`, http://localhost:4100).
- [ ] `og:image:alt` matches the picture, the same in all three pages.
- [ ] Invoke `verify`. For the site that's `npm run typecheck -w @mfdiy/site` and `npm test -w @mfdiy/site`.
- [ ] The commit says why the picture changed.
