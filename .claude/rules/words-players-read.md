---
paths:
  - 'apps/{app,bridge}/src/**'
  - 'packages/{adapter-star-citizen,builder,instruments,ui}/src/**'
  - 'site/**'
---

# Words players read

- Anything a player reads (the app, the builder, the MFD, the bridge's console, the landing page) uses
  the glossary (`docs/knowledge/design/glossary.md`): one word per thing (profile, MFD, page, screen,
  device), never a synonym. A new term goes into the glossary before it goes into the interface.
- "Editor" never stands alone: it's the profile editor or the theme editor.
- Plain words, short sentences, British spelling.
- A number and its unit written as text attach symbols and space words: `25%`, `90°`, but `4 s`,
  `2 m/s`; a rate is `4/s` (`docs/knowledge/design/numbers.md`). In the builder, write them with
  `withUnit`.
