# 0021: Testing and visual regression

<!-- legacy-redirect -->

- **Status:** Superseded while the records move to `docs/adrs/` (ADR-0002)
- **Full text:** [as of 3c9a6ea](https://github.com/MFDIY/mfdiy/blob/3c9a6ea1be59c0366087d0d1cec2df717c2bc43d/docs/decisions/0021-testing.md)

Code may still cite this number until the citations are updated. Every part of this record now lives in the place named beside it:

| Was                                            | Now                                                                                                                                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Decision                                       | [ADR-0043](../adrs/ADR-0043-test-the-ui-through-its-stories-in-a-real-browser-against.md)                                                                                                        |
| ↳ Stories are the tests for UI                 | [ADR-0043](../adrs/ADR-0043-test-the-ui-through-its-stories-in-a-real-browser-against.md), [Testing → Stories are the UI's tests](../knowledge/development/testing.md#stories-are-the-uis-tests) |
| ↳ Local visual regression, not Chromatic       | [ADR-0043](../adrs/ADR-0043-test-the-ui-through-its-stories-in-a-real-browser-against.md), [Testing → Screenshots](../knowledge/development/testing.md#screenshots)                              |
| ↳ Fast checks                                  | The `verify` skill, `CLAUDE.md`'s commands                                                                                                                                                       |
| ↳ Hooks and other logic without a look         | [ADR-0043](../adrs/ADR-0043-test-the-ui-through-its-stories-in-a-real-browser-against.md), [Testing → Stories are the UI's tests](../knowledge/development/testing.md#stories-are-the-uis-tests) |
| ↳ Storybook updates through Storybook          | [Testing → Storybook is updated through Storybook](../knowledge/development/testing.md#storybook-is-updated-through-storybook)                                                                   |
| Why                                            | [ADR-0043](../adrs/ADR-0043-test-the-ui-through-its-stories-in-a-real-browser-against.md)                                                                                                        |
| Consequences                                   |                                                                                                                                                                                                  |
| ↳ Baselines hold on one platform; CI later     | [Testing → Screenshots](../knowledge/development/testing.md#screenshots), the plan's S11                                                                                                         |
| ↳ Storybook renders the chrome as the app does | [Testing → Stories are the UI's tests](../knowledge/development/testing.md#stories-are-the-uis-tests)                                                                                            |
| ↳ Type checks of ui                            | [Testing](../knowledge/development/testing.md) (Open)                                                                                                                                            |
