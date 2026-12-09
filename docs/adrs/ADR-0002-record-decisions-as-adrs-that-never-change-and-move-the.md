# ADR-0002: Record decisions as ADRs that never change, and move the legacy records behind redirects

Date: 2026-12-09
Knowledge: none

## Status

Accepted

## Context

MFDIY's 29 decision records in `docs/decisions/` are living documents: when a decision changes, the
record is edited and dated again. Over time they have become specs. The record on widget primitives
alone is about 9,900 words and covers every widget; others copy values from the code that have since
moved on; several are spread over topics that belong together, or hold several decisions that would be
reversed separately. A session making a small change to one widget has to read a long record to find
the part that matters, and can't tell what was decided from what merely happens to be built.

At the same time, code cites the records by bare number (`0018`) about 700 times across about 250
files, so any change of numbering has to keep those citations working while it happens.

### Approach 1: Keep living records, trimmed

Cut each record down and keep editing it as decisions change. The least churn, but the record would
still mix the decision with the current state, and changes of mind would still vanish into edits.

### Approach 2: New records numbered from 0030, in the same folder

Write new, shorter records continuing the numbering. Citations stay unambiguous. But old and new
conventions would share a folder, and the old records would keep looking like the model to copy.

### Approach 3: A new series beside a living knowledge base

Decisions as ADRs that never change once merged, in `docs/adrs/` as `ADR-NNNN`, with knowledge pages in
`docs/knowledge/` carrying how things work now. The legacy records are rewritten into both, area by
area, and each becomes a redirect when its area moves.

## Decision

Approach 3. Separating why from what's true now keeps each record short and stable, and the `ADR-`
prefix keeps new citations distinct from legacy numbers for as long as both exist.

- **Records:** `docs/adrs/ADR-NNNN-kebab-title.md`, cited as `ADR-0007`, written with the `write-adr`
  skill, whose script assigns numbers and keeps the index (`docs/adrs/README.md`). Four sections:
  Status, Context, Decision, Consequences.
- **Statuses:** Accepted, Superseded or Deprecated. A record starts as Accepted: approving the pull
  request that adds it accepts it (ADR-0003). Ideas not yet decided go to an issue or a knowledge page's
  Open section.
- **Never changed:** a change of mind is a new record that supersedes the old. Only the Status and
  Knowledge lines of a merged record may change.
- **Knowledge pages** (`write-knowledge-page`) are living, and change in the same pull request as the
  behaviour they describe.
- **Moving the legacy records,** one area per session: propose the area's new records and pages first,
  check every settled point of the old text against its new home, then turn each old record into a
  redirect: its title, a permanent link to its full text, and a table of where each section went.
- **Citations:** code keeps citing legacy numbers until every area has moved; then one session updates
  them all and removes the redirects. New code and docs cite only `ADR-NNNN` and knowledge pages.

**Exceptions:**

- adr-tools: not used. It's an extra install for every contributor and writes its own heading format; a
  small script in the skill does the same.
- Updating citations as each area moves: no. One pass at the end touches each file once.

## Consequences

**Benefits**

- A record states one decision briefly and stays true to its moment.
- The current state of each part lives in one page, next to the code it describes.
- New and legacy citations can't be confused, and changes of mind stay visible.

**Disadvantages**

- An extra hop while migrating: a legacy citation leads to a redirect first. _Mitigation:_ each
  redirect maps every old section to its new home.
- A rewrite can lose detail. _Mitigation:_ every area's pull request checks off each settled point of
  the old text, and the full text stays one link away.
- A behaviour change may need both a page and a record updated. _Mitigation:_ both skills say when each
  is needed, and the page links the record.
