---
paths:
  - 'docs/design/**'
  - 'docs/adrs/**'
  - '.claude/{rules,skills}/**'
  - 'CLAUDE.md'
---

# Context files

Load the skill that writes a file before changing it, even for one sentence:

- `docs/design/`: `write-design-page`. How the code does something never goes on a
  page, nor does open work, and a page is added only for words or looks no single file owns (ADR-0050).
- `docs/adrs/`: `write-adr`. A merged record doesn't change.
- `.claude/skills/`: `write-skill`.
- `.claude/rules/` and `CLAUDE.md`: `edit-context`.
