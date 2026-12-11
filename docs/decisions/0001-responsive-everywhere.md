# 0001: Responsive everywhere, including the builder

<!-- legacy-redirect -->

- **Status:** Superseded while the records move to `docs/adrs/` (ADR-0002)
- **Full text:** [as of d15aac0](https://github.com/MFDIY/mfdiy/blob/d15aac0282157422a2eb2abbfbc5619cb24f01b3/docs/decisions/0001-responsive-everywhere.md)

Code may still cite this number until the citations are updated. Every part of this record now lives in the place named beside it:

| Was                                             | Now                                                                                                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision                                        |                                                                                                                                                                                                                     |
| ↳ Built MFDs work on any screen size            | [ADR-0023](../adrs/ADR-0023-give-a-profile-the-shape-of-its-screen.md), [Showing a profile → Fitting the screen](../knowledge/app/showing-a-profile.md#fitting-the-screen)                                          |
| ↳ The builder works on any screen size too      | [ADR-0021](../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)                                                                                                                              |
| Why                                             | [ADR-0021](../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)                                                                                                                              |
| Consequences                                    |                                                                                                                                                                                                                     |
| ↳ Layouts in relative units                     | [ADR-0021](../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md), [Shapes and grids → A grid per page](../knowledge/builder/shapes-and-grids.md#a-grid-per-page)                              |
| ↳ Pointer Events; no HTML5 drag and drop        | [ADR-0025](../adrs/ADR-0025-build-dragging-and-resizing-on-pointer-events-in-our-own.md)                                                                                                                            |
| ↳ Touch-sized handles; nothing depends on hover | [Adding and arranging widgets → Built for fingers first](../knowledge/builder/arranging-widgets.md#built-for-fingers-first)                                                                                         |
| ↳ A non-drag alternative                        | [Adding and arranging widgets → Move and resize](../knowledge/builder/arranging-widgets.md#move-and-resize)                                                                                                         |
| ↳ Small screens first; select, then adjust      | [ADR-0021](../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md), [Adding and arranging widgets → Built for fingers first](../knowledge/builder/arranging-widgets.md#built-for-fingers-first) |
| Resolved questions                              |                                                                                                                                                                                                                     |
| ↳ One layout that adapts                        | [ADR-0023](../adrs/ADR-0023-give-a-profile-the-shape-of-its-screen.md), [Shapes and grids → One layout per page](../knowledge/builder/shapes-and-grids.md#one-layout-per-page)                                      |
| ↳ Previewing other screen sizes                 | [Shapes and grids → A profile has a shape](../knowledge/builder/shapes-and-grids.md#a-profile-has-a-shape), Issue [#77](https://github.com/MFDIY/mfdiy/issues/77): postponed                                        |
