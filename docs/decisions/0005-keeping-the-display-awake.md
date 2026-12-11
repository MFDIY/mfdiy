# 0005: Keeping the display awake

<!-- legacy-redirect -->

- **Status:** Superseded while the records move to `docs/adrs/` (ADR-0002)
- **Full text:** [as of 025a59e](https://github.com/MFDIY/mfdiy/blob/025a59e564de55165d8f900f0d55208a336d60fa/docs/decisions/0005-keeping-the-display-awake.md)

Code may still cite this number until the citations are updated. Every part of this record now lives in the place named beside it:

| Was                                        | Now                                                                                                                                                                                                                           |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision                                   | [ADR-0038](../adrs/ADR-0038-keep-the-screen-awake-after-a-tap-with-a-muted-video-where.md)                                                                                                                                    |
| ↳ Tap to engage                            | [Keeping the screen on → Tap to engage](../knowledge/app/keeping-the-screen-on.md#tap-to-engage)                                                                                                                              |
| ↳ Wake Lock API when available             | [Keeping the screen on → Wake Lock, then a silent video](../knowledge/app/keeping-the-screen-on.md#wake-lock-then-a-silent-video)                                                                                             |
| ↳ Muted video fallback                     | [ADR-0038](../adrs/ADR-0038-keep-the-screen-awake-after-a-tap-with-a-muted-video-where.md), [Keeping the screen on → Wake Lock, then a silent video](../knowledge/app/keeping-the-screen-on.md#wake-lock-then-a-silent-video) |
| ↳ Recover automatically                    | [Keeping the screen on → Wake Lock, then a silent video](../knowledge/app/keeping-the-screen-on.md#wake-lock-then-a-silent-video)                                                                                             |
| ↳ Device setup guides                      | Issue [#88](https://github.com/MFDIY/mfdiy/issues/88): agreed, not written                                                                                                                                                    |
| Why                                        | [ADR-0038](../adrs/ADR-0038-keep-the-screen-awake-after-a-tap-with-a-muted-video-where.md)                                                                                                                                    |
| Consequences                               |                                                                                                                                                                                                                               |
| ↳ The display shows which method is active | [Keeping the screen on → Showing whether it works](../knowledge/app/keeping-the-screen-on.md#showing-whether-it-works)                                                                                                        |
| ↳ Battery                                  | [ADR-0038](../adrs/ADR-0038-keep-the-screen-awake-after-a-tap-with-a-muted-video-where.md)                                                                                                                                    |
| ↳ Testing on iOS and Android               | [Keeping the screen on](../knowledge/app/keeping-the-screen-on.md) (On trial)                                                                                                                                                 |
| ↳ If HTTPS is adopted                      | [ADR-0038](../adrs/ADR-0038-keep-the-screen-awake-after-a-tap-with-a-muted-video-where.md)                                                                                                                                    |
