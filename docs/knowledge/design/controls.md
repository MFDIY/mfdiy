---
code:
  - packages/ui/src/components/
decisions:
  - ADR-0006
---

# Controls

How the builder's chrome behaves: the conventions every component in `packages/ui/src/components`
follows, each agreed one by one. What each component does and takes is in its own folder and its
stories (`npm run dev -w @mfdiy/ui`); how components are built is the `ui` and `styling` rules'. The
look they share is [the brand](brand.md).

## How it works

### Size and variants

- **One control size.** Buttons, fields and every other control share one height (`size.control`), so
  they always line up, larger on touch screens than with a mouse. Button has no `size` prop.
- **Variants only when a screen needs them.** Button: `default` (a hairline outline), `primary` (solid,
  inverted), `quiet` (no outline) and `danger` (critical). Text: `label` (uppercase, tracked), `body`, `value`, `heading` and `display` (the landing page's headline), setting type only; colour is a separate prop.

### States

- **Hover, pressed, focus, disabled, selected and destructive** are the chrome's own, never in the
  theme contract.
- **Focus.** Buttons and links show a hairline ring outside their border (`focus.width`,
  `focus.offset`); fields show focus by brightening their border to white instead.
- **Selected text inverts**: white background, dark text, like the primary button.
- **A field's box lights up; a group's frame doesn't.** A text or number field is one thing being
  edited, so its whole border brightens on hover and focus, with the hairlines inside it. A segmented
  control is a fixed frame of options: its border and dividers keep their resting colour, and only the
  segment under the pointer, focused or chosen shows it. The chosen segment takes a faint tint and
  bright text, like a switch that's on; never inverted, so it doesn't compete with the primary action.

### Controls

- **A switch** is square: outline and grey knob off; a faint tint with a pale knob on. Its label is to
  its left in body text, and the whole row toggles it; its outline and knob brighten together on hover.
- **A select** looks like a text field and opens a list below it like a menu, the chosen item ticked.
  It can be clearable.
- **Clear buttons** (Select, TextInput, TextField, SearchList) are square buttons inside the field's
  box, like NumberField's − and +, behind a hairline in the border's colour.
- **A menu tells its trigger whether it's open**, so a trigger (a dropdown, a split button) can look
  active in whatever way suits it.
- **Numbers** in fields are right-aligned, their unit in a fixed place after them
  ([Numbers](numbers.md)).

### Lists and tabs

- **Lists are tight**: items sit flush against each other and their container's edges, separated by
  hairlines directly between them. Each item keeps the control height, so it's still easy to hit.
- **The active tab is underlined**, two hairlines thick in the accent, over a hairline under the whole
  row: the tabs' own (`underline`), or that of what they sit in, such as a header. The other tabs are
  dim until hovered. Never inverted: a solid white tab would compete with the primary action, such as
  Save. A button after the tabs (+ to add a page) sits right behind the last one.
- **Tabs never scroll sideways**, as nothing would show that more are hidden: those that don't fit go
  into a menu whose button says how many (+3), and the active tab is always one of those shown.

### Groups, hints and edges

- **A group is a titled frame**: a hairline around fields that belong together, its title set into
  the top edge and lined up with the content (`Group`, a `fieldset`, so it's announced by its title).
  Rows inside, like an accordion's, reach the frame through `Bleed` and pad their own content, so their
  text stays aligned; a group hugs an accordion at the bottom the same way.
- **Hints live in toggletips**, out of the way until asked for (`Toggletip`): a small info icon by the
  label or title they explain opens one, above the icon unless there's no room, on hover with a mouse
  and on a tap with a finger (tooltips don't open on touch). The icon stays small; its hit area is a
  control's size without taking that room. A field keeps the hint as its description for assistive
  technology. Only hints go there, never what the player must see, like an error, which stays visible
  in or under the control.
- **Tooltips can't be hovered** (`Tooltip`), so one never covers what's beside it; grouped ones show
  at once as the pointer moves along.
- **A hairline marks where something stays put and content scrolls under it**: at the edge of a scroll
  area below a fixed part (a sheet's header), and under a part that sticks while content runs beneath
  it (`Sticky`). Where nothing stays put, there's no line.

### Sheets and dialogs

- **Stacked sheets step back by rising, never by shrinking**: each sheet under the top one shows a strip
  just above it, half as much again for each one further back. Chosen over also scaling them down, like
  stacked toasts, by comparing both in Storybook.
- **Dialogs**: the title and actions stay in place and only the content between them scrolls, a
  hairline marking content that continues out of view. A dialog starts with focus on its first field,
  or on itself, never on a button, so Enter can't fire an action by accident. Only a `dismissible`
  dialog has a close button and closes on Escape or a press outside; the others are announced as alert
  dialogs and close through an action. The backdrop is darkened, never blurred.
