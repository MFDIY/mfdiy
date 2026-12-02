# 0022: One design language for the brand and the MFDs

- **Status:** Accepted (the token list itself is still being drafted)
- **Date:** 2026-11-26

## Decision

### Bonsai's looks are rebuilt from scratch

Everything in `packages/ui` that decides how things look (its token contract, its themes, its component variants) is replaced. Bonsai's mechanics stay as 0003 describes them: `createGlobalThemeContract`, Sprinkles, `Box` with style props and Storybook. Component variants that no longer make sense are dropped rather than restyled.

### One vocabulary, two scopes

- The builder chrome and the MFDs use the **same token tiers and the same semantic names** (`surface`, `text`, `accent`, `status.caution`, …), so the product speaks one design language.
- **The brand is fixed.** The builder chrome and the marketing pages (`site/`) are MFDIY's branding. They always use MFDIY's own theme and never change when a user switches MFD themes. User themes reach only the MFD, so 0003's rule that a user's theme can never break the editor still holds.
- **Shared:** colour, typography, borders, radius, glow and motion. **Not shared:** spacing and sizing. MFD sizes scale with their cell (`cqmin`); the chrome uses rem/px and touch-sized targets (0001). The chrome's spacing and sizing tokens are private to `packages/ui`.
- **The spacing between widgets is a theme token** (`gap`), so users can control it like any other part of the look. Bonsai's spacing scale can't express it anyway: it scales with the display.
- **The safe zone is not a theme concern.** Insets for a screen mounted behind a frame or bezel belong to that screen, not to a look that's shared between screens (0002).

### Tiers

1. **Primitive**: the raw palette and scales.
2. **Semantic**: what something means (`text.dim`, `status.warning`). Each defaults to a primitive.
3. **Component**: one part of one MFD primitive (`button.face.pressed`). Each falls back to a semantic token, so it only needs setting to diverge.

- **Nearly everything is themable, one thing at a time.** Shipped themes set mostly the shared tokens, so a theme has one roundness, one set of colours, and feels consistent. Each specific part a user may want to change gets a component token of its own, falling back to the shared one, so a user can override that one part and nothing else: `bar.track.radius` falls back to `radius`, and `bar.fill.radius` to `bar.track.radius`. Decided by the maintainer on 2026-12-01.
- **Sizes in `cqmin` measure the widget.** A widget works out its radii once, in pixels (registered `<length>` properties), and its parts use those, so a part inside a size container of its own (a bar's track) is as round as the rest of the widget rather than a share of itself.
- A theme may set values at **every tier**. The set of tokens is the contract's and is fixed: users can't add tokens.
- **Primitives are named by role, not by hue**: scales such as `neutral` and `primary`, never `green`. A theme recolours a scale without its name becoming wrong, e.g. Amber CRT is an amber `neutral` scale. Steps count contrast away from the background, so a light theme reverses a scale instead of renaming it.
- **Five colour scales of nine steps, `.1`–`.9`**: `neutral`, `primary`, `secondary`, `warning` (amber: needs attention soon) and `critical` (red: act now). Themes, ours included, will use far fewer steps; all nine are exposed so customisation stays consistent and flexible. Users rarely see token names, so `.1`–`.9` is preferred over `100`–`900`; nine steps are granular enough that inserting steps in between won't be needed.
- **Warning and critical are meanings, not hues.** `warning` needs attention soon and `critical` means act now; each should shout at you the right amount, on brand. Amber and red are the defaults, not a rule: a theme may pick other colours, as long as warning and critical stand out from what's on, from each other and from the background. Decided by the maintainer on 2026-11-30. Making alarms more alarming than a colour (critical blinking, for instance) is wanted, but not designed yet.
- **Background and surface.** `background` is the MFD itself, behind its widgets and in the gaps between them; `surface` is what a widget's outline encloses (a boxed Readout, a Bar, a pressable Label). The surface falls back to the background, so by default widgets sit on it, as before; a theme sets both to pair two colours, e.g. yellow widgets on black. Added on 2026-11-30 at the maintainer's request. Text tokens apply to both, so a theme whose surface and background differ a lot must keep its text readable on each; an unboxed Readout sits on the background.
- **Every step stays clearly distinct** from its neighbours. A scale of near-identical shades is pointless to choose from. Shipped themes keep visible gaps, and the theme editor's generator should too.
- **The contract only holds tokens something reads.** Adding a token later is not a breaking change, so tokens for features that don't exist yet (tap feedback, the guarded-button cover) arrive with those features, without a migration.
- **Colours are hex only**: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. Theme files hold literal values; there are no references between tokens.
- **Letter case is themable**: a theme can turn uppercase labels off (`label.case`), for accessibility. This adds a keyword token type that accepts only a fixed list of values.

### Interaction states belong to the chrome

- MFD widgets have **no hover or pressed state**. Actions fire on touch (0010), so there is nothing to show between press and release. Instead, a tap gets **tap feedback**: a ripple from the touch point, clipped by the widget's border like all its content, so players know it registered (`press.ripple`, timed by `duration`). The game's answer follows on a rim around the widget (0018).
- The builder chrome still needs hover, pressed, focus, disabled, selected and destructive states, the editing overlay, spacing and control sizes. These are **private to `packages/ui`**, derived from the brand theme's primitives, and not part of the public contract.
- The brand theme is **dark only** and is called **`mfdiy`**, so it's clearly the project's own theme and not one of the MFD themes it ships. There are no light and dark colour schemes.

### How the chrome reads tokens

- **Same names, separate variables.** The builder interface uses the shared names under its own prefix, `--ui-*`, never `--mfd-*`, so a user's theme can't reach it, not even the editing controls drawn on top of an MFD.
- **Resolved at build time.** The `mfdiy` theme never changes, so each shared token is resolved once along its fallback chain (`resolveToken`) and the chrome gets plain values, with no `var()` chains.
- **Private chrome tokens** sit in the same namespace: interaction states (hover, pressed, focus, disabled), lines a step brighter than `line` for emphasis and hover (`line.strong`, then `line.bright`), danger tints, the editing overlay (blue; the canvas ghost, overlap and dot colours), the spacing scale, the shared control height (44 px on touch screens), a 1 px hairline, and square corners.
- **Focus.** Buttons and links show a hairline ring 2 px outside their border; fields show focus by brightening their border to white instead. Selected text inverts (white background, dark text), like the primary button.
- **Numbers are right-aligned**, with their unit after them in a fixed place: numbers that change, like a live speed, or that get compared, like a column of values. A changing number then only grows or shrinks on the left, like an odometer, so its unit and last digit never move, and stacked numbers line up by place value. Text stays left-aligned. In the builder this covers NumberField, whose number sits next to its unit. The MFD's Readout and Bar follow when they're redesigned.
- **Leading zeros on the MFD**: a number can be padded with zeros to a fixed number of digits (`0999`), drawn in a dimmer colour than the digits that count (`readout.zeros`), so even its left edge stays still. Each widget that shows a number has a **Pad to digits** option, 0 (none) by default, so the author decides how many, rather than MFDIY guessing from a signal's range, which is often only a guess. The sign comes before the zeros. When a value turns amber or red, its zeros take that colour too, dimmer. Built in the Readout; the Bar follows with its redesign.
- **No group separators on the MFD**: `1400`, never `1,400`, as avionics don't group digits and a separator would sit among padding zeros (`0,212`). The decimal separator still follows the device's locale. Decided by the maintainer on 2026-11-30; a long number such as an aUEC balance (`1000000000`) reads harder for it.
- **A unit in running text** follows the usual English rule: symbols are written against the number (`25%`, `90°`), units written in letters follow a space (`4 s`, `2 m/s`, `7 g`, `10 min`, `2 px`). A rate is a number over a unit (`4/s`). This covers everything a player reads as text, such as an accordion row's summary; a field or widget that draws its unit as a part of its own (NumberField, Readout, Bar) places it itself. In code, `withUnit` in the builder (`packages/builder/src/properties/inputs.ts`) writes them. Decided by the maintainer on 2026-12-02.
- **Lists are tight**: items sit flush against each other and the edges of their container, with no padding around or between them, and separators are hairlines directly between items. Each item keeps the control height, so it's still easy to hit.
- **The active tab is underlined**, two hairlines thick in the accent colour, over a hairline under the whole row: the tabs' own (`underline`), or that of what they sit in, such as the builder's header; the other tabs are dim until hovered. Not inverted: a solid white tab would compete with the one primary action on screen, such as Save. A button after the tabs (e.g. "+" to add a page) sits directly behind the last one. **Tabs never scroll sideways**, since nothing would show that more tabs are hidden: those that don't fit go into a menu whose button says how many ("+3"), and the active tab is always one of those shown.
- **A field's box lights up; a group's frame doesn't.** A text or number field is one thing being edited, so its whole border brightens on hover and focus, with the hairlines inside it. A segmented control is a fixed frame of options: its border and dividers keep their resting colour, and only the segment under the pointer, focused or chosen shows it. The chosen segment takes a faint tint and bright text, like a switch that's on; not inverted, so it doesn't compete with the primary action.
- **Controls, as agreed one by one:** a switch is square (outline and grey knob off; a faint tint with a pale knob on), its label to its left in body text, and the whole row toggles it; its outline and knob brighten together on hover. A select looks like a text field and opens a list below it like a menu, the chosen item ticked; it can be clearable. Clear buttons (Select, TextInput, TextField, SearchList) are square buttons inside the field's box, like NumberField's − and +, behind a hairline in the border's colour. A menu tells its trigger whether it's open, so a trigger (a dropdown, a split button) can look active in whatever way suits it.
- **Stacked sheets step back by rising, never by shrinking.** Each sheet under the top one shows a strip just above it: 13 px for the first, half as much again for each one further back. Chosen after comparing it in Storybook with also scaling them down, like stacked toasts.
- **Floating layers sit on `surface.raised`**, one tone step lighter than the page: dialogs, sheets, and later menus and popovers. In a flat design, tone is what says something is on top; never a shadow. Only one step, because the next (`neutral.3`) is the hover fill and would hide hovered rows inside them.
- **A group is a titled frame**: a hairline around fields that belong together, with the title set into its top edge, its text lined up with the content (`Group`, a `fieldset`, so it's announced by its title). Rows inside, like an accordion's, reach the frame through `Bleed` and pad their own content, so their text stays aligned; a group hugs an accordion at the bottom the same way.
- **Hints live in toggletips**, out of the way until asked for: a small info icon by the label or title they explain opens them, above the icon unless there's no room, on hover with a mouse and on a tap with a finger (`Toggletip`, on Base UI's Popover; tooltips don't open on touch). The icon stays small beside small text; its hit area is a control's size without taking that room. A field keeps the hint as its description for assistive technology. Only hints go there, never what the user must see, like an error, which stays visible inside or under the control.
- **A hairline marks where something stays put and content scrolls under it**: at the edge of a scroll area below a fixed part (a sheet's header), and under a part that sticks while content runs beneath it (`Sticky`). Where nothing stays put, there's no line: a sidebar's content has no hairlines at its top or bottom, as nothing is fixed above or below it (a footer or status bar would bring its own).
- **Dialogs.** The title and actions stay in place and only the content between them scrolls; a hairline marks content that continues out of view. A dialog starts with focus on its first field, or on itself, never on a button, so Enter can't fire an action by accident. Only a `dismissible` dialog has a close button and closes on Escape or a press outside; the others are announced as alert dialogs and close through an action. The backdrop is darkened, never blurred.
- **One control size.** Buttons, fields and every other control share one height, so they always line up: 32 px with a mouse, 44 px on touch screens (0001). Button has no `size` prop.
- **Variants.** Button: `default` (hairline outline), `primary` (solid inverted), `quiet` (no outline) and `danger` (critical). Text: `label` (uppercase, tracked), `body`, `value` and `heading`, setting typography only; colour is a separate prop. More only when a screen needs them.
- **Sprinkles** only multiply what's used: layout props respond to container widths, colour and interaction props to the pointer and element state, and type to nothing.

### Brand direction: Panel white

The builder chrome follows the **Phosphor console** direction in its **Panel white** colouring (explored in the canvas linked below):

- **Flat**: no elevation or shadows. Structure comes from hairlines and tone. This matches the MFDs, which are flat; Bonsai's chrome looked three-dimensional next to them.
- **No hue of its own**: warm white on near-black. Selection and the primary action invert to solid white with dark ink. Colour is reserved for meaning (caution, danger) and for the user's MFD, which becomes the most colourful thing on screen. The one exception is the **logomark** in the builder's header: it takes the accent of the page being edited, fading from one to the next, a touch of the user's colour in the chrome. Without one it's Panel white's white.
- **Mono, condensed type** (Martian Mono at 87.5 % width). Uppercase only for short labels and buttons; names, values, descriptions and headings in mixed case, for readability. Sizes: label 10.5 px, body 12 px, value 13 px, heading 15 px (bold). **No italics anywhere**: Martian Mono has none, so the reset sets `font-style: normal` on everything a browser italicises.
- **Icons are Material Symbols, Sharp, weight 300**: square ends to match the square controls, and strokes about as thick as the text and hairlines. One size, made for controls. Only the icons the chrome uses are bundled, generated as paths (`npm run icons -w @mfdiy/ui`), so they work offline like the fonts. An icon-only button always has a name, shown as a tooltip with a mouse or keyboard.
- **Editing controls on the canvas** (selection, handles) use a hue MFD themes are unlikely to use (blue), the same in every theme (0003).

## Why

- Most MFD tools, many of them coded quickly with AI, share one look: phosphor green, the same few fonts, generic sci-fi. MFDIY should look like an MFD without looking like all of them. The MFD feel comes from structure (mono type, hairlines, inversion, flatness); green is only the hue everyone defaults to.
- A colourless chrome never competes with or clashes with whatever theme a user picks.
- Sharing a vocabulary means one set of names to learn, document and build an editor for.
- Bonsai's ~200 tokens, each named after a component and variant, multiply through every Sprinkles condition. A few dozen semantic tokens shrink the builder's CSS and the type work that makes cold typechecks slow (CLAUDE.md, known tech debt).

## Consequences

- `packages/ui`'s light and dark colour schemes and its component tokens go away, replaced by the shared semantic tokens and the single `mfdiy` theme.
- The landing page moves from phosphor green to Panel white.
- **Fonts are bundled** (`packages/ui/src/fonts`), never left to the viewer's installed fonts, so an MFD looks the same on every screen. The bridge serves the app on the local network (0004), so fonts can't come from a CDN either. Themes, the brand's and MFD themes alike, pick from a **limited set of bundled fonts**, starting with Martian Mono (SIL OFL). A font token holds only the name of a bundled font, never a font stack, and the theme editor offers them in a picker (forked from Bonsai's `Select`, or `Combobox` if the list grows), never a text field.
- **More fonts, for themes to differ.** A font pairing changes a theme's character more than its colours do, so MFDIY ships several, though not every candidate. Which ones is open: chosen from `Exploration/Fonts`, which shows each manufacturer theme with a pairing for labels and numbers, and a specimen of each candidate (`docs/research/mfd-fonts.md`). Decided by the maintainer on 2026-12-01:
  - **A theme picks a text font and a number font** (`font.text`, `font.numeric`), so players can pair their own.
  - **Numbers need tabular digits**, as drums, right-aligned numbers and values sized to their width all depend on them; a font whose digits are even slightly uneven (Exo 2's 4 is 0.5 % narrower) is out rather than made to fit. A font without them could still serve as a text font, but **simple is better**: the set favours fonts that do both text and numbers.
  - **Latin Extended**, as players type their own labels; Cyrillic isn't required.
  - **Each font knows its digits' width** (`digitAdvance`, as a share of its size; Martian Mono's 0.65 at 87.5 % width unless set), so a value fills its width in any font. Bundling a font means recording its width beside its name, and its own width setting where it has one.
- **`style` or `className` on `Box` or another Bonsai component is a code smell** in the apps and packages: it means Bonsai is missing something or a value is off-scale. Raise it rather than work around it. Allowed: MFD looks from `--mfd-*` tokens through `className` (0003), and values computed from the document (theme overrides, grid tracks, widget areas), which are wrapped in components (`LayoutGrid`, `LayoutArea`) so call sites don't carry them.
- The theme format gets a new schema version. Documents already store token overrides (document, page and widget), so the bump comes with a migration from the current names.
- **Status names change meaning.** In theme version 1, `warning` was red and `caution` amber. Now amber is `warning` and red is `critical`, chosen because "caution" and "warning" read as near-synonyms. The migration maps v1 `caution` → `warning` and v1 `warning` → `critical`.
- **Later, in the theme editor:** a user gives a colour spread of four or five swatches and MFDIY generates each scale, which they can then hand-edit step by step. When a swatch sits close to an edge (e.g. `#f1f1f1`, whose lighter steps would all clip to `#fff`), the editor flags it. Out of scope for now, but role-named scales are chosen with it in mind.

## Open questions

- **The token list**: the semantic and component tokens. Being drafted with the maintainer.
- Design exploration: <https://claude.ai/artifact/UqUb5mJXkwssEwP9WpBNbQ> (private to the maintainer).
