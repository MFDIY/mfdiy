# Principles

- A wrong output is a context bug: when Claude gets something wrong or is corrected, fix the rule, skill
  or page that should have prevented it, in the same pull request (the `edit-context` skill, ADR-0001).
- Build the skill before its output: write or update the skill that makes a kind of thing (a record, a
  page, a rule, a widget) with `write-skill`, make it with the skill, and fix the skill whenever its
  output needs correcting.
- Point at the source of truth (a file, an export, a story, an ADR, a page); never copy a value or a
  list into prose, where it goes stale.
- Players build their MFD without writing code: anything a player must do, they do in the interface.
- Everything works on phones, tablets and desktops, the builder included (legacy 0001), and every look
  on an MFD comes from its theme (legacy 0002, 0022).
- The repository is public: never commit private notes, people's names or email addresses, or personal
  paths.
- The core is MIT: paid add-ons live in separately licensed packages, never in an MIT one (legacy 0013).
- Never use the game's trademarks ("Star Citizen", "RSI", "Verse") in MFDIY's name or branding: it's an
  unofficial fan project, made to support other games later.
