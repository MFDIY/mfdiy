# Moving a legacy record

The records in `docs/decisions/` (`0001`–`0029`) are being replaced by ADRs and knowledge pages, one
area at a time (ADR-0002; the areas and their order are in `docs/plans/ai-first.md`). Code cites the old
numbers in about 250 files, so an old record stays in place as a **redirect** until those citations are
updated in a later session.

## Order of work for an area

1. **Read every legacy record in the area in full.**
2. **Propose the new set to the maintainer before writing anything:** which ADRs (one decision each),
   which knowledge pages, and which old sections go where. Records that overlap may merge into one;
   a record holding several decisions splits. Ideas never decided go to an issue (`track-work`) or a page's **Open**
   section, not to an ADR. Most of a legacy record is design (looks, motion, layout, tuned values),
   which goes to pages even where options were compared; propose an ADR only for what passes
   `write-adr`'s "Is it worth a record?". Wait for agreement.
3. **Write the knowledge pages** (`write-knowledge-page`), then **the ADRs** (this skill), so each ADR's
   Knowledge line can link to pages that exist.
4. **Check the pages against the code**, in a general-purpose subagent that reports only wrong or
   unsupported claims, with file and line: a legacy record drifts from the code it describes (a
   token's fallback, a default, which step a widget takes), and its wording carries the drift into
   the pages. Fix them before the redirect, as its rows link to the pages' sections.
5. **Check every settled point** of the old text against its new home, in a checklist in the PR
   description. Nothing settled may be dropped silently; if something is deliberately left out (it no
   longer holds, it was never built), say so in the checklist. Personal details in the old text (where
   someone lives, what they've done before) don't carry over: the repository is public.
6. **Turn each old record into a redirect** (below).
7. Don't change code citations in these sessions; that is a session of its own.

## Writing the redirect

Commit the area's new records and pages first, then run:

```sh
node .claude/skills/write-adr/scripts/adr.ts legacy 18
```

It refuses a file with uncommitted changes or one that is already a redirect. It replaces the record
with its title, a permanent link to its full text at the last commit that changed it, and a table with
a row per `##` and `###` heading of the old text. Fill in **Now** for every row, with a link to the ADR
or knowledge page (and its section) that took it over.

- A section holding several things (a list of widgets under one heading) gets a row per thing: add
  rows under it, named after the old text's bold lead-ins.
- A section that went nowhere says why, in a few words: "Dropped: never built", "Issue #61: undecided".
- Keep the redirect short. It's a signpost, not a summary.
- Format only the redirects you wrote (`npx prettier --write <file>`), never the whole
  `docs/decisions/` folder: it reformats records of areas not yet moved.

## Until an area moves

A legacy record not yet moved is still in force and can still change. A new decision that overrides
part of it is a new ADR, and the legacy record gets one line under its title, by hand, so readers
following a citation find it:

```markdown
> Partly superseded: "History" by [ADR-0012](../adrs/ADR-0012-….md).
```
