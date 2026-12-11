# 0007: No scrolling, paging instead

<!-- legacy-redirect -->

- **Status:** Superseded while the records move to `docs/adrs/` (ADR-0002)
- **Full text:** [as of dbd6994](https://github.com/MFDIY/mfdiy/blob/dbd6994db846ba467d92453d0d4053d70f32594c/docs/decisions/0007-no-scrolling.md)

Code may still cite this number until the citations are updated. Every part of this record now lives in the place named beside it:

| Was                                                    | Now                                                                                                                                                                                                                                                   |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision                                               |                                                                                                                                                                                                                                                       |
| ↳ The display never scrolls                            | [ADR-0022](../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md), [Showing a profile → Fitting the screen](../knowledge/app/showing-a-profile.md#fitting-the-screen)                                                        |
| ↳ The builder canvas never scrolls; zoom while editing | [ADR-0022](../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md), [Panning and zooming → The canvas never scrolls](../knowledge/builder/pan-and-zoom.md#the-canvas-never-scrolls)                                           |
| ↳ Widgets with more content than fits page through it  | [ADR-0022](../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md), [Showing a profile → Fitting the screen](../knowledge/app/showing-a-profile.md#fitting-the-screen), Issue [#75](https://github.com/MFDIY/mfdiy/issues/75) |
| ↳ Touch gestures claimed; no overscroll                | [ADR-0022](../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md), [Panning and zooming → The canvas never scrolls](../knowledge/builder/pan-and-zoom.md#the-canvas-never-scrolls)                                           |
| Why                                                    | [ADR-0022](../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md)                                                                                                                                                            |
| Consequences                                           | [ADR-0022](../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md), [Panning and zooming](../knowledge/builder/pan-and-zoom.md)                                                                                               |
