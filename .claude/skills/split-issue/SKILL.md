---
name: split-issue
description: Split a GitHub issue that's too big for one pull request into sub-issues: when, which pieces, their order, the parent's marks. Use for an issue whose effort is `Large`, a bug nobody understands yet, or one that grew. Writing each piece: `write-issue`; closing the parent: `close-issue`.
argument-hint: '<n>'
---

# Split an issue

A pull request is the unit of change, and closes the issue it finishes. So `Large` means not split yet:
the issue becomes a parent, and its sub-issues are what people take.

## 1. Is it time?

- **Someone means to start on it.** Not before: the pieces of something nobody is about to do go stale.
- **It's decided.** With `needs decision` on it, the pieces would be guesses. Settle that first, or make
  settling it the first piece (section 2).
- **Only a part is blocked?** Split off the part that isn't.

## 2. Choose the pieces

- **Something is unknown** (how to build it, why it breaks): the first piece is an `Investigation`, and what it
  finds decides the rest. File only the pieces that are known now.
- **Start from the parent's success boxes.** Together the pieces cover every box, and nothing else.
- **Each piece is a problem,** never a step: "A change can need a newer browser without anything noticing", not
  "Write the check".
- **Each is `Small` or `Medium`,** leaves `main` working, and makes something better when it's the only one
  done. Pieces that only make sense together are one piece.
- **Part of, or before?** A parent is for parts of one problem. When one piece has to come first, it also gets a
  "blocked by" link. Issues that only share a subject share an area, not a parent.

Propose the pieces as a table (title, type, effort, which boxes), and file them once the person agrees, as filing
is public.

## 3. File them

For each, invoke `write-issue` with `new "<title>"`, with marks of its own: its type, area and priority are those of its problem, not
the parent's. Put it in the parent's milestone when the milestone needs it.

```sh
gh issue create --parent <parent> --title "<title>" --body-file <file> --type <type> --label "area: <folder>"
gh issue edit <parent> --add-sub-issue <n>,<n>   # issues that exist already
```

## 4. Mark the parent

It keeps its text, its boxes, its priority and `Large`. A label that holds for one piece only, such as
`needs hardware`, moves to that piece. Nobody is assigned to it; set it `In progress` when the first piece
starts.

## After splitting

- [ ] Every box of the parent is covered by a piece, or waits on an `Investigation`.
- [ ] Each piece could be one pull request, and is worth merging alone.
- [ ] `gh issue view <parent>` lists them, and pieces that must come first block the ones after.
- [ ] The parent is `Large`, unassigned, and has no label that only holds for a piece.
