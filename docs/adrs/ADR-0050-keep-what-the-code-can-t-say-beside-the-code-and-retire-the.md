# ADR-0050: Keep what the code can't say beside the code and retire the knowledge pages

Date: 2026-12-16
Knowledge: none

## Status

Accepted

Supersedes [ADR-0044](ADR-0044-keep-knowledge-pages-to-what-the-code-can-t-say.md)

## Context

A session has to learn what the code can't tell it: that a choice was deliberate, what was tried and
fails, what must hold across many files. Knowledge pages were kept for that, limited to what the code
can't say ([ADR-0044](ADR-0044-keep-knowledge-pages-to-what-the-code-can-t-say.md)).

Reading them against the code and the issues showed three problems. Most of what they say is said
elsewhere: of 18 statements guarding against an obvious change, taken from six pages, eight were already
beside the code or in a record, six were there without their reason, and four were on the page alone. They keep a second list of open work: 64 items stand under "Open", fewer than
half link an issue, and one was still listed after its issue had been closed as not planned. And they
don't load by themselves: a session has to know that a page exists and open it, where a rule loads with
the files it's about and a comment is read with its code.

### Approach 1: Leaner pages

Keep the pages, without open work or anything said elsewhere. Little text changes hands, but what's left
is a few guards per page, still away from the code they guard and still read only by a session that goes
looking.

### Approach 2: No pages

Give each kind of thing the home where it's met: a reason beside its code, a must in a rule scoped to the
files it's about, open work in an issue. ADR-0044 turned this down because a choice spread over many
files would lose its home. Scoped rules are that home.

## Decision

Approach 2. What the code can't say goes where the change it guards against would be made:

- **Why an obvious change fails:** a sentence in the doc comment of the exported thing it's about.
- **What must hold across several files:** a rule scoped to them, with its reasons and what was ruled out. It
  has no limit on length, as only a session that opens those files loads it.
- **A decision with alternatives weighed:** a record, as before.
- **Work to do, waiting or undecided:** an issue, and nowhere else.
- **What the code does:** the code, its stories and its tests.

The widgets' pages go first. Each other area follows in a pull request of its own, once the widgets have
shown that nothing needed is lost; until then its pages stand, within ADR-0044's limits and with no new
open work. This refines what ADR-0001 says about knowledge pages and short rules, and what ADR-0002 says
about pages; their other parts stand.

**Exceptions:**

- The glossary and the design conventions (`docs/knowledge/design/`) stay: they're references for words
  and looks, which no one file owns, and rules point at them.
- A merged record that links to a retired page in its text keeps its words, and the link goes to the page
  as it last was, at a fixed commit.

## Consequences

**Benefits**

- A guard is met while changing the code it guards, without knowing where to look.
- Open work has one list, so nothing is open in one place and closed in another.
- Less prose to keep true with every change.

**Disadvantages**

- No page tells the whole story of one widget. _Mitigation:_ its stories show every state, and its doc
  comments say why.
- Rules grow, and a session that opens one file loads all of its rules. _Mitigation:_ a part that's only
  about some of the files becomes a rule of its own, scoped to those.
- A scoped rule loads only when Claude Code's Read tool opens a file, not when a shell prints it.
  _Mitigation:_ the workflow rule, which every session loads, says to open a file that way before changing
  it.
- Behaviour that was agreed is harder to tell from what's incidental. _Mitigation:_ a rule or a test says
  what must hold; anything else is open to change, with a code owner where it's a look.
- For a while some areas have pages and others don't. _Mitigation:_ `docs/knowledge/README.md` lists the
  areas that do.
