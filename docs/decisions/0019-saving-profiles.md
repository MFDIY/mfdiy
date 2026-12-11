# 0019: Saving profiles

<!-- legacy-redirect -->

- **Status:** Superseded while the records move to `docs/adrs/` (ADR-0002)
- **Full text:** [as of 1fa2da5](https://github.com/MFDIY/mfdiy/blob/1fa2da565328c00d10785b33d99ec20a25ce3ca1/docs/decisions/0019-saving-profiles.md)

Code may still cite this number until the citations are updated. Every part of this record now lives in the place named beside it:

| Was                                           | Now                                                                                                                                                                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision                                      | [ADR-0041](../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md)                                                                                                           |
| ↳ A library on the bridge                     | [ADR-0041](../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md), [Saving profiles → On the bridge](../knowledge/app/saving-profiles.md#on-the-bridge)                     |
| ↳ ↳ The home page is the library              | [Saving profiles → The Profiles tab](../knowledge/app/saving-profiles.md#the-profiles-tab)                                                                                                           |
| ↳ ↳ The address decides                       | [ADR-0026](../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md), [Saving profiles → The Profiles tab](../knowledge/app/saving-profiles.md#the-profiles-tab)                   |
| ↳ Explicit saving                             | [ADR-0041](../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md), [Saving profiles → Saving](../knowledge/app/saving-profiles.md#saving)                                   |
| ↳ Conflicts                                   | [ADR-0041](../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md), [Saving profiles → Revisions and conflicts](../knowledge/app/saving-profiles.md#revisions-and-conflicts) |
| ↳ Themes stay separate                        | [ADR-0012](../adrs/ADR-0012-keep-players-theme-choices-in-their-library-on-the-bridge.md), [The theme library](../knowledge/themes/theme-library.md)                                                 |
| ↳ Name                                        | [Saving profiles](../knowledge/app/saving-profiles.md); the glossary, legacy 0025                                                                                                                    |
| Why                                           | [ADR-0041](../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md)                                                                                                           |
| Consequences                                  |                                                                                                                                                                                                      |
| ↳ Editing and saving need the bridge          | [Saving profiles → When the bridge is gone](../knowledge/app/saving-profiles.md#when-the-bridge-is-gone)                                                                                             |
| ↳ Only its own pages, at a local address      | [ADR-0042](../adrs/ADR-0042-accept-websockets-only-from-the-bridge-s-own-pages-at-a.md)                                                                                                              |
| ↳ Ids come from the bridge                    | [Who can reach the bridge → Nothing sent is trusted](../knowledge/bridge/security.md#nothing-sent-is-trusted)                                                                                        |
| ↳ Unreadable files are skipped                | [Saving profiles → On the bridge](../knowledge/app/saving-profiles.md#on-the-bridge)                                                                                                                 |
| ↳ Starter documents; a folder for development | [Saving profiles → On the bridge](../knowledge/app/saving-profiles.md#on-the-bridge), [Running the bridge → Its folder](../knowledge/bridge/running-the-bridge.md#its-folder)                        |
