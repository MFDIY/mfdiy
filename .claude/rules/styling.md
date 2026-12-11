---
paths:
  - 'apps/app/**/*.{ts,tsx}'
  - 'packages/{builder,instruments,ui}/**/*.{ts,tsx}'
  - 'site/**/*.{ts,tsx}'
---

# Styling

- In `apps/app`, `packages/builder` and `packages/instruments`, use `Box` and the other Bonsai components
  instead of native elements, and style props instead of CSS (legacy 0003).
- `className` or `style` on a Bonsai component is a code smell (legacy 0022), in stories too: look the
  property up in `packages/ui/src/styles/properties.ts`, and if a style or scale value is missing,
  raise it with the maintainer rather than work around it. Allowed: MFD looks from `--mfd-*` tokens
  through `className`, and values computed from the document, wrapped in components such as
  `LayoutGrid` and `LayoutArea`.
- **A `.css.ts` holds only what style props can't**, in every package: `--mfd-*` tokens, sizes relative
  to the cell (`cqmin`) or computed in `calc()`, selectors on state (`data-*`), container queries other
  than Sprinkles' widths, keyframes and transitions. Everything else (display, flex and alignment, gaps
  on the scale, overflow, position and inset, white space, visibility) stays on `Box` as props, even
  when the element already has a class for its looks. A property goes into the class only when the
  class must change it, such as a container query flipping `flexDirection`: a Sprinkles class and a
  custom class setting the same property depend on stylesheet order.
- A style prop with a `hover` value also needs an `active` value (usually the same): Sprinkles' `hover`
  and `focusWithin` don't apply while an element is pressed, so the colour flickers until release.
- Keep z-index on the scale (1 to 3): it only orders siblings within a stacking context, so needing more
  means the wrong approach. Make a stacking context instead (`isolation='isolate'`, or
  `contain='layout'`). Popups and sheets render into Base UI's portal at the end of the page, its own
  stacking context at 3 (`portalClass` in ui's `contexts/PopupLayer`); a box whose own layers must show
  above its popups renders them inside it with `PopupLayerProvider`.
- Interactive parts come from `@mfdiy/ui`. Base UI is imported only inside `packages/ui` (lint enforces
  it), and nothing that Base UI or Bonsai already solves is handrolled.
