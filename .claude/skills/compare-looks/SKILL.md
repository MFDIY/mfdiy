---
name: compare-looks
description: Show a code owner options for a look, motion or interaction side by side: a temporary prop, a Compare story, a draft PR; then keep the chosen one, drop the rest. Use when options differ by eye or feel, instead of describing them. Building it: `create-widget`, `create-ui-component`; checks: `verify`.
argument-hint: '[<component> <what differs>]'
---

# Compare looks

Code owners choose looks and interactions, and they choose by seeing and trying them, not from a
description (the `contributing` rule, ADR-0003). So build the options where they can be tried, say
which you'd pick, and finish none of them until one is chosen. Where things go on a screen can be
sketched in the conversation first; how they look, move or feel can't.

## 1. The options

- **Two to four, really different,** each with a reason behind it; for an MFD, real avionics (the
  `looks` rule). One may be what's built now.
- **Only what the task asks.** Everything else stays as it is (the `contributing` rule), so the
  options differ in one thing.
- **Recommend one,** in a sentence, and say what it costs.

## 2. A temporary prop

One switch selects the option, and every other story and screen keeps what's built now.

- Export the options as a list and a type beside the component, and take them as a prop. The Bar's
  segment gaps were compared this way, with `segmentGapLooks` and `SegmentGapLook` in `Bar.tsx` and
  a `styleVariants` in `Bar.css.ts`, all removed once one was chosen (`git show f23abf1`). The
  default is what's built now, or, for something new, your recommendation, so no baseline changes.
- Mark each part temporary in its doc comment, with what it chooses:
  "How wide the gap between segments is, to compare (temporary)".
- **On an MFD, a look that is only a different value of a theme token needs no prop:** give each
  option its token values instead (every look on an MFD comes from its theme: the `principles`
  rule).
- For motion or timing, the options can be a temporary model the code reads, such as a CSS
  variable, so the same component runs each one (Blink's fades were compared so: `git show 73b2ab8`).

## 3. The Compare story

In the component's stories file, after the others:

```tsx
/** Temporary, to choose <what> (<record>): <the options in a sentence>. */
export const Compare<What>: Story = {
  tags: ['!autodocs'],
  render: () => …
};
```

- **One row per option,** labelled in words a code owner reads ("Twice the outline (now)", "0.04
  of a cell"), never prop values, with the same content in every row.
- **Where it will be seen:** an MFD's options on a phone's page and a tablet's; the builder's at
  the widths that matter.
- **Instruments:** `Comparison` (`packages/instruments/src/primitives/Comparison.tsx`) draws rows of
  widgets on an MFD in the theme picked in the toolbar. Its `tokens` apply to the whole table, so
  options that differ only in token values are one labelled `Comparison` each, stacked (as
  `StatesFilled` in `Light.stories.tsx` passes its tokens).
- **Motion and interaction:** the story has to run them: live values, or a button that sets them
  off again (a critical alert, a press).
- **Its screenshot is committed** with the draft, from CI (`verify`): it shows the
  options in the pull request's files to anyone who doesn't run Storybook. Look at them yourself in
  the story's local screenshot first. It goes with the story.

Look at each option before showing them (motion in your own Storybook, as `verify` says), and
measure what can be measured (a gap in pixels on a phone, a fade in milliseconds).

## 4. A draft pull request

Invoke `create-pull-request` with `draft`. Its title says what's compared ("Bar: compare
segment gaps, twice the outline or a share of the cell"), and its description names the options
and the measurements under Changes, your recommendation under Considerations, and where to try them:
the command and the story
(`npm run dev -w @mfdiy/instruments`, Primitives/Bar → Compare Segment Gaps), or the page and the
device. Then wait for the choice: don't build further on any option.

## Once one is chosen

In the same pull request:

- [ ] The chosen option becomes the only behaviour; the others, the prop or model, its list and
      type, the Compare story and its screenshot are gone. `git grep` for their names finds
      nothing.
- [ ] Baselines change only where the chosen option differs from what was built: accept them and
      list them, as `verify` says.
- [ ] If an option fails for a reason the next person wouldn't see, the component's doc comment says so in
      a sentence. If the choice settles a decision: invoke `write-adr` with `new "<decision>"`.
- [ ] The commit says what was chosen over what ("Chosen over 0.06 of a cell and twice the
      outline", `git show d4ae09e`).
- [ ] The description is rewritten for what's now in it, and the pull request marked ready
      (`gh pr ready <number>`).
