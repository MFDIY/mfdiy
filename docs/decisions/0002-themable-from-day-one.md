# 0002: Deep theming and customisation from day one

<!-- legacy-redirect -->

- **Status:** Superseded while the records move to `docs/adrs/` (ADR-0002)
- **Full text:** [as of 2a6a190](https://github.com/MFDIY/mfdiy/blob/2a6a1900d1a9c250039a21e68a0d78122fc800ef/docs/decisions/0002-themable-from-day-one.md)

Code may still cite this number until the citations are updated. Every part of this record now lives in the place named beside it:

| Was                                      | Now                                                                                                                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision                                 | [ADR-0004](../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)                                                                                                                              |
| Why                                      | [ADR-0004](../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)                                                                                                                              |
| Consequences                             |                                                                                                                                                                                                                           |
| ↳ Widgets never hard-code visual values  | [ADR-0004](../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md), [The theme contract → Every look is a token](../knowledge/themes/contract.md#every-look-is-a-token)                         |
| ↳ Themes are data, not code              | [ADR-0004](../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md), [Theme values](../knowledge/themes/values.md)                                                                               |
| ↳ Customise at several levels            | [The theme contract → Overrides](../knowledge/themes/contract.md#overrides); per screen replaced by per page and per profile, [ADR-0015](../adrs/ADR-0015-keep-the-choice-of-theme-with-the-player-never-in-a-profile.md) |
| ↳ Custom fonts, backgrounds and palettes | [Fonts](../knowledge/themes/fonts.md); players' own fonts and images: [#68](https://github.com/MFDIY/mfdiy/issues/68)                                                                                                     |
| ↳ Physical bezel alignment               | [#65](https://github.com/MFDIY/mfdiy/issues/65)                                                                                                                                                                           |
| ↳ Safe areas and screen insets           | [#66](https://github.com/MFDIY/mfdiy/issues/66); not part of a theme: [The theme contract → What isn't in a theme](../knowledge/themes/contract.md#what-isnt-in-a-theme)                                                  |
| ↳ Night or low-brightness modes          | [#67](https://github.com/MFDIY/mfdiy/issues/67)                                                                                                                                                                           |
| ↳ Distinctive standard themes            | [Standard themes](../knowledge/themes/standard-themes.md)                                                                                                                                                                 |
| Open questions                           |                                                                                                                                                                                                                           |
| ↳ Raw custom CSS                         | [#69](https://github.com/MFDIY/mfdiy/issues/69)                                                                                                                                                                           |
| ↳ User-supplied assets                   | [#68](https://github.com/MFDIY/mfdiy/issues/68)                                                                                                                                                                           |
| ↳ Layout-level choices in a theme        | [The theme contract → Open](../knowledge/themes/contract.md#open)                                                                                                                                                         |
