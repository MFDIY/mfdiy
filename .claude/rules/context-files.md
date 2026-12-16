---
paths:
  - 'docs/knowledge/**'
  - 'docs/adrs/**'
  - '.claude/{rules,skills}/**'
  - 'CLAUDE.md'
---

# Context files

Load the skill that writes a file before changing it, even for one sentence:

- `docs/knowledge/`: `write-knowledge-page`. How the code does something never goes on a
  page, nor does open work, and no page is added outside `design/` (ADR-0050).
- `docs/adrs/`: `write-adr`. A merged record doesn't change.
- `.claude/skills/`: `write-skill`.
- `.claude/rules/` and `CLAUDE.md`: `edit-context`.
