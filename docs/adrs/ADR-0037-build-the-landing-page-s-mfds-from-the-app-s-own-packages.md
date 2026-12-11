# ADR-0037: Build the landing page's MFDs from the app's own packages

Date: 2026-12-11
Knowledge: [The packages](../knowledge/development/packages.md)

## Status

Accepted

## Context

The landing page, https://mfdiy.app, has to show what MFDIY makes: MFDs that look and move like real
ones, in the standard themes, and the editor that builds them. Players can't try the real thing there,
as the app needs a bridge on their own network
([ADR-0036](ADR-0036-serve-the-app-from-the-bridge-over-plain-http-on-the-local.md)). Whatever the
page shows must stay true to the product while widgets, themes and the editor keep changing, and the
product changes several times a day.

The page is also where most players first meet MFDIY, before any download, so it must show the themes,
the motion and the editor at their best, on a phone as well as a desktop.

### Approach 1: Drawings and recordings

Show screenshots, videos or drawings of MFDs, made for the page. Simple to host and to lay out, but
each one goes stale the first time a widget or a theme changes, and someone has to notice and remake
it.

### Approach 2: The real packages on simulated data

Build the landing page as a workspace of the repository, with Vite, from the same packages as the app:
the real widgets in the real themes, playing a scripted flight, and the real editor. Every change to a
widget or a theme reaches the page with the next build.

## Decision

Approach 2. The page can never drift from the product, as it is the product, playing a script in
place of the game.

- The site is the `site/` workspace, `@mfdiy/site`, built for GitHub Pages.
- Its MFDs use the real widgets, themes and the game's adapter, on scripted data; its editor is the
  real profile editor, with nothing saved.

## Consequences

**Benefits**

- What a visitor sees is what a player gets, in every theme, at every change.
- Visitors can try the real editor without installing anything.
- The page is a test of the packages outside the app.

**Disadvantages**

- The landing page loads the app's packages, so it's heavier than a static page. _Mitigation:_ the
  editor loads only as it nears the view, and sections out of view rest.
- A change to a package can break the landing page. _Mitigation:_ the site's own tests check its
  scripted flights and its profile.
