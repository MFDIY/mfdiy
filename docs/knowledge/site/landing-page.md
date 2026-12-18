---
code:
  - site/
decisions:
  - ADR-0037
  - ADR-0005
---

# The landing page

https://mfdiy.app: what MFDIY is, shown on a live MFD rather than described. It's a static site on
GitHub Pages, built from the app's own packages
([ADR-0037](../../adrs/ADR-0037-build-the-landing-page-s-mfds-from-the-app-s-own-packages.md)), in
the brand's Panel white ([The brand](../design/brand.md)). It starts at `site/src/Landing.tsx`; run it
with `npm run dev -w @mfdiy/site`.

## How it works

### The copy

- **Written for players**, in the glossary's words ([The glossary](../design/glossary.md)). It names the
  game to say what MFDIY is for, never as part of MFDIY's name or look, and in the footer's trademark
  notice, which says MFDIY is an unofficial fan project.
- **It leads with Try it in your browser**, as the beta isn't out: the profile editor is what a visitor
  can use today, and the beta's signup sits beside it ([The mailing list](mailing-list.md)).
- **It describes what an MFD does** (reading at a glance, alerts, history, pressing to act, pages,
  fitting the screen), never which widget types exist, as more are coming.
- It says plainly that everything a player uses is free and open source
  ([ADR-0045](../../adrs/ADR-0045-charge-only-people-who-earn-with-mfdiy-and-for-features-that.md)).

### The sections

The hero (the headline beside a live MFD, [The hero](hero.md)), then Build it without code (the real
profile editor, [The played editor](played-editor.md)), How it works, Made for the cockpit, Make it
yours, Questions, and Try it now, which repeats the hero's two calls to action. The header, with the
logomark, stays at the top while the page scrolls under it, and is shared with the privacy page.

### The accent follows the hero's theme

The page is the brand's, never changed by a player's theme
([ADR-0005](../../adrs/ADR-0005-give-the-brand-the-mfds-token-names-under-variables-of-its.md)), but its
logomark and its primary buttons take the accent of the theme the hero's MFD wears, as the logomark
does in the app. So the page changes colour with the MFD, and nothing else does.

### Make it yours

The theme editor's seeding on the page: a display mode and an accent, beside an MFD with one of each
widget wearing the theme they seed, worked out as the theme editor works it out
([The theme editor](../themes/theme-editor.md)). It starts on an accent none of the standard themes
have, so it shows something new.

- **The MFD is held still** (no blink, marquee or transitions): otherwise every pick restarts every
  colour transition, and dragging the picker stutters.
- **While the picker is dragged, the MFD takes a new accent only a few times a second**, ending on the
  last, as restyling the MFD is the costly part; the field itself follows at once.

### Resting out of view

A section out of view rests: the hero's and the played editor's flights stop, their MFDs are held
still, and the hero stops changing theme. Nothing catches up: each carries on from where it stopped.

### The social preview

Every page of the site shows one picture when linked: a photograph of the social card, a page of its own that is
never deployed. On Cherenkov's background, the logomark, "Build your own MFD." and "Free · Open
source · No code", beside a stopped MFD with one of each widget in a telling state, running to the
card's edges. After changing the card, take the photograph again (the `site` rule).
