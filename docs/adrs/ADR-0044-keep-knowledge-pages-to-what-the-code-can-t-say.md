# ADR-0044: Keep knowledge pages to what the code can't say

Date: 2026-12-11
Knowledge: none

## Status

Superseded by [ADR-0050](ADR-0050-keep-what-the-code-can-t-say-beside-the-code-and-retire-the.md)

## Context

Knowledge pages were set up to describe how each part of MFDIY works now
([ADR-0002](ADR-0002-record-decisions-as-adrs-that-never-change-and-move-the.md)), and the first
areas' pages were written from the legacy records. Checking them against the code showed drift
everywhere the text described how the code does something: the order addresses are ranked in, which
folder files are saved to, when starter profiles appear, which packages run accessibility checks. Each
was true once, and the code moved on without the page. That's what happens to any description of
implementation kept apart from it: the code is the one place it can be true, and every copy goes
stale.

What the code can't say is different: which behaviour was agreed and which is incidental, what was
tried and fails, what's on trial, and what's agreed but not built. That's what a session gets wrong
when it has only the code: it "fixes" a deliberate choice, or builds what wasn't agreed.

### Approach 1: Pages describe how each part works

Keep pages as full descriptions, and catch drift with audits. Complete, but every refactor must update
prose, and drift is found only when someone audits.

### Approach 2: No pages

Put agreed behaviour in tests, guards in comments beside the code, status in issues and why in ADRs.
Nothing can drift but comments, but design choices and behaviour spread over many files lose their
home, and a session can't learn what was agreed without reading everything.

### Approach 3: Pages hold only what the code can't say

Keep pages, but limit them to agreed behaviour as players and developers meet it, guards against
obvious changes that fail, design, and what's on trial or open. Mechanism is left to the code.

## Decision

Approach 3. It keeps the agreed behaviour as a yardstick for the code (when the two disagree, one is a
bug) and drops everything that drifts. The test for every sentence on a page: would it still be true
after a rewrite that keeps the behaviour? If not, it belongs to the code, a test or a comment. The
`write-knowledge-page` skill holds the rules; `detect-drift` reports mechanism on a page.

This refines what ADR-0002 calls knowledge pages; its other parts stand.

## Consequences

**Benefits**

- Pages change only when agreed behaviour does, so they rarely drift.
- A disagreement between a page and the code points at a bug or an unagreed change.
- Pages are short enough to read before every change.

**Disadvantages**

- A session must read code to learn how something is built. _Mitigation:_ pages name the entry point to
  start from.
- Pages written before this hold mechanism. _Mitigation:_ a session of the plan trims them.
