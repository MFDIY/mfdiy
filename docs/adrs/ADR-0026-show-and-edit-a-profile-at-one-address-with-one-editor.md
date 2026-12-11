# ADR-0026: Show and edit a profile at one address, with one editor

Date: 2026-12-11
Knowledge: [Showing a profile](../knowledge/app/showing-a-profile.md), [The profile editor](../knowledge/builder/profile-editor.md)

## Status

Accepted

## Context

A player both uses a profile (the MFD, working, with live data) and edits it. Apps that make things
usually keep two places for this: a viewer and an editor, each with its own address, reached from a home
page or a list. A newcomer would expect the same, or a light edit mode on the MFD for quick changes.

Tweaking a profile is a loop of changing something and looking at it on the MFD. With two places reached
from the home page, each tweak means going back and forth through it. The MFD is often a mounted tablet
or phone, and the builder works there too
([ADR-0021](ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)). And whatever chrome the
MFD carries (a way to edit, to leave fullscreen, to switch pages) takes room from the player's own
layout, and can be a way to get stuck.

### Approach 1: A display and a builder at separate addresses

`display/:id` and `builder/:id`, both reached from the home page. Clear roles, but every tweak goes
through the home page, and a bookmark or refresh lands in one or the other.

### Approach 2: Editing in place, on the display

A lighter edit mode on the MFD itself, entered with a lock or a corner handle, beside the full builder.
Quick for small changes, but it duplicates the builder, and its controls are more chrome on the MFD.

### Approach 3: One address, and Edit opens the full editor there

A profile has one address, `/profile/<id>`, which shows it working. An Edit button opens the full
editor at the same address, on the page being shown; leaving the editor shows the profile again.

## Decision

Approach 3. Tweaking a profile is one step from the MFD itself, a refresh or bookmark always shows the
profile, and there's one editor to build and learn. Editing is a mode of the address, not an address of
its own, and entering it is always a deliberate control, never a gesture on the MFD.

Nothing else is chrome on the MFD: no lock, no handle, no Edit or Fullscreen widget, and no tabs of its
own. Fullscreen is the browser's own, left the way the device leaves it, and switching pages is a widget
the author places (legacy 0026, [ADR-0030](ADR-0030-share-widgets-across-pages-in-subgrids-with-grids-of-their.md)).

**Exceptions:**

- Leaving the editor with unsaved changes asks first (Save, Discard or Keep editing); changes aren't kept
  outside the editor.

## Consequences

**Benefits**

- One step from using a profile to editing it, and back to the same page.
- One editor, on every device.
- The whole screen belongs to the player's layout.

**Disadvantages**

- Outside fullscreen, the header takes a row from the MFD. _Mitigation:_ it's one thin row, and
  fullscreen hides it.
- A page no page button leads to can't be reached on the MFD. _Mitigation:_ the editor warns about such
  pages, and they stay reachable through Edit.
- Where a browser can't go fullscreen (Safari on an iPhone), the header always shows. _Mitigation:_ none
  in the app; the button isn't shown there.
