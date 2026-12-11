# 0009: Showing and editing a profile

<!-- legacy-redirect -->

- **Status:** Superseded while the records move to `docs/adrs/` (ADR-0002)
- **Full text:** [as of 9843a87](https://github.com/MFDIY/mfdiy/blob/9843a870e8f970867c22fd0cb4b99ddf8e6fb7f6/docs/decisions/0009-showing-and-editing-a-profile.md)

Code may still cite this number until the citations are updated. Every part of this record now lives in the place named beside it:

| Was                                           | Now                                                                                                                                                                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision                                      |                                                                                                                                                                                                      |
| ↳ One address per profile                     | [ADR-0026](../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md), [Showing a profile → One address per profile](../knowledge/app/showing-a-profile.md#one-address-per-profile) |
| ↳ One header strip throughout the app         | [Showing a profile → The header strip](../knowledge/app/showing-a-profile.md#the-header-strip)                                                                                                       |
| ↳ Fullscreen is the browser's own             | [Showing a profile → Fullscreen](../knowledge/app/showing-a-profile.md#fullscreen)                                                                                                                   |
| ↳ Edit opens the full editor                  | [ADR-0026](../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md), [Showing a profile → Edit](../knowledge/app/showing-a-profile.md#edit)                                       |
| ↳ Leaving with unsaved changes asks first     | [The profile editor → Leaving the editor](../knowledge/builder/profile-editor.md#leaving-the-editor)                                                                                                 |
| ↳ Nothing else is chrome                      | [ADR-0026](../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md), [Showing a profile → Nothing else is chrome](../knowledge/app/showing-a-profile.md#nothing-else-is-chrome)   |
| Why                                           | [ADR-0026](../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md)                                                                                                               |
| Consequences                                  |                                                                                                                                                                                                      |
| ↳ Routes merge into `/profile/:id`            | [Showing a profile → One address per profile](../knowledge/app/showing-a-profile.md#one-address-per-profile)                                                                                         |
| ↳ The header takes a row outside fullscreen   | [Showing a profile → The header strip](../knowledge/app/showing-a-profile.md#the-header-strip)                                                                                                       |
| ↳ The editor's exit returns to the profile    | [The profile editor → Leaving the editor](../knowledge/builder/profile-editor.md#leaving-the-editor)                                                                                                 |
| ↳ Entering the editor is a deliberate control | [ADR-0026](../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md), [Showing a profile → Edit](../knowledge/app/showing-a-profile.md#edit)                                       |
| ↳ Unreachable pages are warned about          | [Shared subgrids → Page buttons and unreachable pages](../knowledge/builder/shared-subgrids.md#page-buttons-and-unreachable-pages)                                                                   |
| ↳ Tap to engage, keep-awake                   | Stays with legacy 0005 until it moves (S7)                                                                                                                                                           |
