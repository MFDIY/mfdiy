# MFDIY

A no-code builder for custom browser-based MFDs (multi-function displays) driven by live game telemetry. First target: Star Citizen's local gRPC telemetry (introduced with Alpha 5.0). The goal is that players can build an MFD **without writing code**.

## Read first

Decision records live in [`docs/decisions/`](docs/decisions/). Read them before designing or building anything; they record choices already made and why. They are **living documents**: when a decision changes or an open question is settled, edit the existing record so it always reflects the current decision. Add a new numbered record only for a new, separate decision.

- [0001: Responsive everywhere, including the builder](docs/decisions/0001-responsive-everywhere.md)
- [0002: Deep theming and customisation from day one](docs/decisions/0002-themable-from-day-one.md)
- [0003: Tech stack and styling architecture](docs/decisions/0003-tech-stack.md)
- [0004: Reaching the bridge on the local network](docs/decisions/0004-local-network-access.md)
- [0005: Keeping the display awake](docs/decisions/0005-keeping-the-display-awake.md)
- [0006: Builder grid, layouts and interaction](docs/decisions/0006-builder-grid-and-layouts.md)
- [0007: No scrolling, paging instead](docs/decisions/0007-no-scrolling.md)
- [0008: Builder interface layout](docs/decisions/0008-builder-interface-layout.md)
- [0009: Showing and editing a profile](docs/decisions/0009-showing-and-editing-a-profile.md)
- [0010: How actions work on the display](docs/decisions/0010-actions-on-the-display.md)
- [0011: Virtual input device as a second action channel](docs/decisions/0011-virtual-input-device.md) (Proposed)
- [0012: Automatic profiles based on game context](docs/decisions/0012-automatic-profiles.md) (Proposed)
- [0013: Free to play, paid to profit or to host](docs/decisions/0013-free-to-play-paid-to-profit.md)
- [0014: Creator subscription](docs/decisions/0014-creator-subscription.md)
- [0015: Events, groups and business offerings](docs/decisions/0015-events-groups-and-business.md)
- [0016: Co-pilot suggestions powered by Jev](docs/decisions/0016-copilot-suggestions.md)
- [0017: Billing with Stripe](docs/decisions/0017-billing-with-stripe.md)
- [0018: Widget primitives](docs/decisions/0018-widget-primitives.md) (Proposed)
- [0019: Saving profiles](docs/decisions/0019-saving-profiles.md)
- [0020: What the first public beta contains](docs/decisions/0020-launch-mvp.md)
- [0021: Testing and visual regression](docs/decisions/0021-testing.md)
- [0022: One design language for the brand and the MFDs](docs/decisions/0022-one-design-language.md)
- [0023: The properties panel](docs/decisions/0023-properties-panel.md)
- [0024: Panning and zooming the canvas](docs/decisions/0024-canvas-pan-and-zoom.md)
- [0025: Vocabulary](docs/decisions/0025-vocabulary.md)
- [0026: Shared subgrids](docs/decisions/0026-shared-subgrids.md)

## Working with the maintainer

- Discuss and align before recording a decision; the maintainer wants to agree on decisions, not receive them. Record each agreed decision in `docs/decisions/`, split into several records when they're separate decisions.
- Don't relitigate accepted decisions; build on them. Raise a concern only with new information, and then update the record.
- The builder is the part the maintainer most looks forward to; design it together rather than presenting finished interaction designs.

## Current state

Built: monorepo scaffold, schemas, theme contract v2 (0022), MFD primitives (Light, Label, Readout, Bar; no Button: any widget can take an action, through `Pressable`, 0018), bridge with a telemetry **simulator**, a library of profiles saved on the bridge (0019), one address per profile (`/<id>`, 0009) that shows it under a header strip (`AppHeader`: logomark home, Edit, Fullscreen) and opens the editor in place, and a builder that adds, moves, resizes and removes widgets, with undo and saving. The builder chrome is rebuilt on the `mfdiy` brand theme (Panel white, 0022), with these components in `packages/ui`, all on Base UI where it has a part: Button (with icons), IconButton, Icon (Material Symbols), Tooltip, Toggletip, Menu, Tabs (overflow into a menu behind one icon), Field, TextInput, TextField, NumberField, Switch, Select, SegmentedControl, SearchList, Sheet, Sticky, Accordion, Group, Dialog, Toast (with an action, e.g. Undo), Logomark, PanelLayout and PanelTask. The widget library (0006, 0008) lists widget types, as a sidebar or a sheet through PanelLayout, with the **properties panel** (0023, first version) opposite it: page name and grid with Duplicate and Delete, or a widget's type, data with thresholds, action, options and place, with Duplicate and Remove. As sheets, side tasks stack (`PanelTask`): the sheets under the top one follow it, one step above, and the properties sheet peeks instead of closing (0008). The builder's header (`EditorHeader`, 0008) is one row over a full-width hairline: the logomark in the page's accent (the one coloured part of the chrome, 0022), a divider, page Tabs with "+", undo / redo, Save (the accent while there's something to save), a ☰ menu and an exit (×) back to the profile; on a phone undo and redo move into ☰. The exit's place, ☰ and double-tapping to enter and leave a shared subgrid are on trial. **Page buttons** (0018): a widget's action is a game action or `{ page }`, picked in the properties panel; which page is shown is a signal the MFD provides (`mfd.page.<id>`, `pageSignals` in schema), so a page button that marks it is a Light bound to it; a page action given to a Light with no data binds it. **Shared subgrids** (0026) are in the schema (`subgrids` on the document, helpers in `packages/schema/src/subgrids.ts`), drawn on the MFD above the page's widgets, and edited in the builder (`packages/builder/src/subgrids`): added from the library, shown on the page as one widget under a neutral hatching (`canvas.shared`), entered with Edit subgrid, overlap in red with marked page tabs, and a warning on pages no page button reaches. The MFD has no tab strip of its own; the starter profile has a shared subgrid of page buttons. **Copy and paste** (0006) are in ☰ and on Ctrl/⌘+C and V: a widget's copy lands where it was, on any page or entered shared subgrid; a shared subgrid is copied (and duplicated) too, but never pasted inside another. **Tap to engage and keep-awake** (0005, checked on Android, **not on iOS yet**): `apps/app/src/keepAwake` (Wake Lock in a secure context, else a muted, transparent video covering the viewport, recovering on `visibilitychange`), `EngageScreen` in instruments in place of the MFD until engaged, and the method behind a sun in `AppHeader`; any tap in the app engages it (on trial). The maintainer checked it on an Android phone: Wake Lock on `localhost`, the video over the LAN, and the screen stayed on. **Connecting a device by QR code** (0004, `/connect` checked): the bridge sends its LAN addresses in `hello` (`addresses`, likeliest first: `apps/bridge/src/addresses.ts`), prints a QR code of the first in its window, and points to `/connect`, the app's "Connect a device" page (`ConnectDevice` in the builder, `QrCode` in ui), reached from the home page's header: a QR code that opens the profiles or a chosen profile, the address to type, and a choice of address when the PC has several. The home page and `/connect` scroll under their header (`HeaderLayout` in `apps/app/src/layout`). The maintainer scanned both kinds of code with a phone (a profile's opens to tap to engage); the bridge's own QR code, in a Windows console, isn't checked yet. **The Windows download** (0003, 0020, **not checked yet on Windows**): `npm run package:windows` makes `dist/MFDIY-windows-x64.zip`, a `MFDIY` folder with the official portable `node.exe` (pinned in `apps/bridge/scripts/package-windows.ts`, checked against nodejs.org's SHASUMS), the bridge bundled by esbuild into `bridge/bridge.mjs`, the built app, `MFDIY.cmd` and `README.txt` (both in `apps/bridge/windows/`). A workflow builds it when run by hand (Actions → Windows download → Run workflow; `.github/workflows/windows-download.yml`), never on push. The bridge picks its telemetry with `--source simulator|game` (`apps/bridge/src/sources.ts`; `game` isn't built yet), says "Simulating Star Citizen" in the console and the app, tells Windows players about the firewall prompt, falls back from port 80 to 8420 to any free port, and saves profiles in `%APPDATA%\MFDIY`, outside the zip. Tried on Linux only, from the extracted zip. Not built yet: the real game connection, `mfdiy.local` and the device setup guides.

Next: **the first public beta (0020)**. Its scope, order and gates are agreed; don't reopen them without new information.

1. **Connect the bridge to the game** (critical path). **Blocked:** the game's telemetry feed was removed in a patch (27 Nov 2026); the launch waits for it to return (0020). The schema can be generated from the installed game; a real frame is still needed for units and the order of shield faces. See [`docs/research/star-citizen-telemetry.md`](docs/research/star-citizen-telemetry.md).
2. **Editor** (0006–0008), limited to what 0020 lists. The primitives it needs are built; A first version of the **properties panel** (0023) is built (`packages/builder/src/properties`, stories under Builder/PropertiesPanel); its looks are still to be worked out with the maintainer, and the widgets are being redesigned with the maintainer, one at a time (below); don't polish a widget outside that. Pages and the header are built (0008, 0023); the one-row header is on trial on phones. Profiles have a shape (0006): the canvas shows pages in it, under a label that opens the profile's settings, and displays keep it or stretch. The canvas pans and zooms (0024, first pass: `useCanvasView` in `packages/builder/src/canvas`); the maintainer tried it on a desktop and a phone and kept its numbers. The **widget redesign** is under way (0018, 0022). Settled with the maintainer: no Button widget, any widget can take an action; Label is static text; pressable widgets show corners in a corner box every widget keeps (`corner.width` 2 px, `corner.gap` 3 px, `press.cue` → `text.dim`); a press shows a tap ripple inside the widget and the game's answer on a rim in the corner box (waiting, accepted, refused, unavailable; accepted 2026-11-28, try them in `Primitives/Pressable` → Pressing); which page is shown is a signal the MFD provides. Steady numbers are settled (0018, accepted 2026-11-29): "Steady numbers, up to _n_" (an adaptive deadband with a ratchet) and "Updates per second", both off by default, set per input under Data before the thresholds (`steadyUpTo`, `updatesPerSecond` on the binding; `SteadyFields` in the builder), in `steady.ts` / `useSteadyNumber` and shown in `Widgets/Steadying`; **The Readout** has a first iteration, waiting on the maintainer's look (0018): the value fills the width for the most characters its signal can show (`longestValue`), label and unit share the top line (the label moves left in wide cells), amber digits for warning, a red fill for critical, a dash per place without a value. Being compared: bare or boxed (`Primitives/Readout` → Compare Appearances, plus Cell Shapes) and rolling digits, slide or drum (`Widgets/Steadying` → Rolling Digits), behind Readout's temporary `appearance` and `rolling` props. **Next, in this order:** (1) finish the Readout; (2) group separators in padded numbers (`0,212`, an open question in 0022). Then the Bar (vertical, reversed, split, segmented). Discuss each with the maintainer and show options side by side before deciding.
   - Postponed: a split Save button (0008).
   - Not built yet from 0008: a keyboard shortcut that focuses the library's search; dragging from the library on touch (long-press).
3. **Windows download and QR code.** Both are built; `/connect` is checked, the download and the bridge's console QR code **not yet** (see "Waiting on the maintainer"). The download is a zip for now (0003); a single `.exe` comes later. Tap to engage and keep-awake are built and checked on Android; they still need testing on current iOS, over the LAN (plain HTTP), as 0005 asks.
4. **Starter profiles and built-in themes.** Where the choice of theme is kept is still open (0020).

The repository is public in the `MFDIY` org, and the landing page is live at https://mfdiy.app (HTTPS enforced).

Waiting on the maintainer: generate the schema on the gaming PC (PTU and LIVE) and put both files where a session can read them; confirm PTU access; read the game developer's terms before charging for anything, and its fan-content and posting rules before announcing the beta. Try tap to engage and keep-awake on an iPad and an iPhone over the LAN: does the screen stay on past auto-lock, and does it come back after switching apps (also on Android, which stays on)? Test the Windows download (0003, 0020), built in a cloud session and tried on Linux only: build the zip with `npm run package:windows` on a Mac, or, once the workflow is on `main`, run "Windows download" in Actions and download the zip from its run (GitHub wraps it in a zip of its own), extract it and double-click `MFDIY.cmd`. Check SmartScreen and the firewall prompt (what they say, and allowing on private networks after a Cancel); whether it gets port 80 or falls back; the QR code in the console (does it show properly and scan, and does the right address come first with a VPN or WSL installed too); connecting a phone and a tablet on simulated data; and that profiles survive replacing the folder with a newer zip.

Known tech debt: React Router 8 is available (we're on 7, per 0003); ESLint 9 is no longer supported upstream; `npm audit` reports moderate advisories in dev tooling only (glob and minimatch, via `rimraf` and Storybook's React docgen; don't use `npm audit fix --force`, it makes breaking version changes); the Sprinkles setup still produces about 177 kB of builder CSS (20.5 kB gzipped), down from 656 kB before the chrome rebuild (0022); a cold type check of a package that imports `@mfdiy/ui` takes ~15 s; TextInput still uses `useMergeRefs` from `@floating-ui/react`, left over from Bonsai; Select's Keyboard Chooses story failed once under a full run (it waits for each highlight now). Components in `packages/ui` import each other across folders (Box, Text, Icon, Button and others are imported by their siblings), which the maintainer wants to untangle, as it risks circular imports; new shared pieces go in `src/contexts` or `src/hooks`, not in a component's folder.

## Commands

Root (npm workspaces monorepo, Node 24):

- `npm run dev`: bridge (simulator, port 8420) and app dev server (http://localhost:4000, proxies `/ws` to the bridge)
- `npm run build`: build all workspaces; the bridge serves `apps/app/build/client`
- `npm start`: run the bridge, serving the built app on port 80, falling back to 8420, then any free port (`npm start -- --port 1234` to choose, `--data <folder>` for where profiles are saved, `--source simulator|game` for the telemetry; only the simulator exists)
- `npm run package:windows`: build the app and the Windows download, `dist/MFDIY-windows-x64.zip` (0003); runs on any OS, downloads Node for Windows from nodejs.org (cached in `node_modules/.cache`). Behind a proxy, Node's `fetch` needs `NODE_USE_ENV_PROXY=1`.
- `npm run lint`, `npm run format`
- `npm run typecheck`, incremental: seconds when warm, ~90 s cold or after changing `packages/ui`. Prefer `-w <workspace>` for what a change touches.
- `npm test`: unit tests across workspaces (seconds)
- `npm run test:stories`: every story of ui, instruments and builder in Chromium, compared with its baseline screenshot (0021); `-w <workspace> -- <paths> --update` accepts intended changes (paths before `--update`, which takes a value)
- `npm run test:stories:changed`: only the stories affected by uncommitted changes; the `verify` skill lists the other ways to run fewer tests
- `npm run dev -w @mfdiy/ui` / `-w @mfdiy/instruments` / `-w @mfdiy/builder`: Storybook (ports 6006 / 6007 / 6008)
- `npm run icons -w @mfdiy/ui`: regenerate the icon paths after adding a Material Symbols name to `packages/ui/scripts/generate-icons.ts` (Sharp, weight 300; 0022)
- Update Storybook and add its addons only with its own commands, never by editing versions: `npx storybook@<version> upgrade --yes -c packages/ui/.storybook packages/instruments/.storybook packages/builder/.storybook`, and `npx storybook@<version> add <addon> --yes -c <config dir>`. Review what they change (0021).

Before committing, follow the `verify` skill (`.claude/skills/verify`).

## Layout

- `apps/app`: builder and display (React Router 7, SPA mode). Telemetry lives in `src/telemetry/TelemetryStore.ts`, outside React; saved documents in `src/documents/DocumentStore.ts`, over the same connection.
- `apps/bridge`: Node bridge. `source.ts` is the telemetry source interface and `sources.ts` picks one; only the simulator exists so far. `library.ts` saves documents; during development in `apps/bridge/.data`. `scripts/package-windows.ts` and `windows/` (launcher and README) make the Windows download.
- `packages/schema`: Valibot schemas for every public format: signals, bridge protocol, theme tokens, documents.
- `packages/instruments`: MFD primitives (pure), widgets and manifests (data-aware), the `--mfd-*` theme contract.
- `packages/builder`: the builder's canvas and palette (`PageEditor`), independent of the page hosting them. Develop it in Storybook first.
- `packages/ui`: builder design system: Bonsai's styling contract (tokens, Sprinkles, `Box`), with interactive components built on Base UI (0003, 0022). Chrome colours are private tokens in `src/styles/themes/chrome.ts`, resolved from the `mfdiy` theme; style props expose them by role (`line`, `line.strong`, `line.bright`, `hover`, …), never primitive steps.
- `packages/adapter-star-citizen`: Star Citizen signal and action catalogue, and the starter documents a new library gets.
- `packages/config`: shared TypeScript config.

## Code rules

- Anything a player reads (the app, the builder, the bridge's output, the landing page) uses the words in the glossary, [0025](docs/decisions/0025-vocabulary.md): one word per thing (profile, MFD, page, screen, device), never a synonym. A new term goes into 0025 before it goes into the interface.
- Validate all external input (bridge messages, shared themes and documents) with the schemas in `@mfdiy/schema`.
- In `apps/app`, `packages/builder` and `packages/instruments`, use `Box` and other Bonsai components instead of native elements, and style props instead of CSS (0003). `className` or `style` on a Bonsai component is a code smell (0022): check `packages/ui/src/styles/properties.ts`, and if a style or scale value is missing, raise it with the maintainer rather than work around it. Allowed: MFD looks from `--mfd-*` tokens through `className`, and values computed from the document, wrapped in components such as `LayoutGrid` and `LayoutArea`.
- **A `.css.ts` holds only what style props can't**, in every package: `--mfd-*` tokens, sizes relative to the cell (`cqmin`) or computed in `calc()`, selectors on state (`data-*`), container queries other than Sprinkles' widths, keyframes and transitions. Everything else (display, flex and alignment, gaps on the scale, overflow, position and inset, white space, visibility) stays on `Box` as props, even when the element already has a class for its looks. Before writing a rule, look it up in `properties.ts`. A property goes into the class only when the class must change it, such as a container query flipping `flexDirection`: a Sprinkles class and a custom class setting the same property depend on stylesheet order.
- Style Base UI's parts (inside `packages/ui` only) with `className={designSystem({ … })}`, or a function of the part's state (`state => designSystem({ backgroundColor: state.highlighted ? 'hover' : 'transparent' })`), so they reuse Sprinkles' classes. A `.css.ts` is only for what Sprinkles can't express, such as Base UI's CSS variables and `data-*` transition attributes.
- A style prop with a `hover` value also needs an `active` value (usually the same): Sprinkles' `hover` and `focusWithin` don't apply while an element is pressed, so without one the colour falls back to its default on mousedown and flickers until release.
- **Layout components size things; UI components fill what they're given.** A field, button, list or panel never sets its own width or flex share, pads itself or scrolls itself; it touches the edges of its container and adapts through container queries. Whatever places it decides its size, padding and scrolling: a `Box` inside `Columns`, `Stack`, `ScrollContainer`, `PanelLayout`'s sidebars, `Sheet`, the page. Bonsai's `Columns` assumes its children are such layout `Box`es. A part that must stay in view while its container scrolls (a search field) is `position: sticky`, on `backgroundColor='inherit'`.
- A scroll area shows hairlines only where something stays put next to it, such as a sheet's header (0022). Where nothing does (a sidebar, a menu, a page under a header that draws its own line), `ScrollContainer` takes `hideEdges`; otherwise its edge doubles the border beside it.
- Base UI is imported only inside `packages/ui` (lint enforces it), wrapped in our components (0003). When a component starts using a new Base UI part, add it to `optimizeDeps.include` in `packages/config/vitest.ts`, or Vite reloads mid-run and story tests fail at random.
- Parts of a field (an input and its buttons, a select and its ×) sit in one box from `Field/fieldStyles.ts`: `fieldBoxClass` brightens with hover, focus and press; `fieldButtonClass` is a square button behind a hairline that inherits the box's border colour. A group of options (SegmentedControl) keeps a fixed frame instead (0022).
- Keep the properties of props types (and similar type definitions) in alphabetical order.
- Comment only what the code can't say: doc comments on exported components, hooks and props, with decision references. No inline comments explaining small implementation details.
- Pressable MFD elements use `pressHandlers` from `@mfdiy/instruments`, so they fire on touch (0010).
- In MFD styles, always read tokens through `token()` (from `@mfdiy/schema`, re-exported by `@mfdiy/instruments`), never `vars` directly; it resolves the primitive → semantic → component fallback chain at the point of use.
- `body` is the root container, so container queries also work in popups (rendered at the end of the page) and in parts that span the page. Something that spans the page and has a popup (the builder's header) shouldn't be a container itself, so it and its popup answer to the same width.
- Container query units resolve against an element's _ancestor_ container: build primitives on `Frame`, whose outer cell is the container, and put `cqmin` sizing on the frame.
- `useEffect` is for synchronising with external systems only; derive values during render.
- Keep components driven by props, so every state worth checking can be a story; stories are the UI tests (0021).
- Every component has a Documentation page in Storybook (`autodocs`) and a `Default` story whose props are all `undefined` or their default values. Pages of examples that aren't a component (e.g. `Instruments/Tokens`) opt out with `!autodocs`.
- In stories, every prop with a fixed set of values (variant, size, width, …) is picked from a list. Export the values from the component (e.g. `variants` in `props/Variant.ts`) and build the control from it (`createArgTypeFromConditionalStyleProp` from `packages/ui/.storybook/` in `ui`, a `select` control elsewhere), so Storybook can't drift from the code. Boolean props always get `false` in the story's `args` (otherwise the control shows a "Set boolean" button instead of a toggle), and props that take content (`children`, `actions`, other elements) get `control: false`.
- Form components are controlled (the page owns the value). Their stories hold the value in local state, keyed on the control, so the field can be used in Storybook; Storybook's `useArgs` doesn't re-render in story tests. See `TextField.stories.tsx`.

## Planned architecture

```
Game (local gRPC, localhost) ──▶ MFDIY bridge (gaming PC) ──WebSocket/JSON (LAN)──▶ MFD in a browser
```

- Browsers can't call native gRPC, so a bridge on the gaming PC is required. It holds the gRPC stream and fans frames out over WebSocket. It also forwards button presses as game actions.
- Everything known about the game's telemetry is in [`docs/research/star-citizen-telemetry.md`](docs/research/star-citizen-telemetry.md).
- Star Citizen service: `sc.game.telemetry.v1.GameTelemetryService` with `TelemetryStream` (server-streaming, about 20 Hz), `TriggerGameAction` and `ListTriggerableActions`. The schema is unofficial and reverse-engineered; expect it to change between patches.
- The game's telemetry server has **no authentication**. Keep it bound to localhost; the bridge decides what reaches the LAN and allowlists which actions can be triggered.

## Conventions

- Repository: `MFDIY/mfdiy` (the `MFDIY` GitHub org). Commit straight to `main`.
- The core is MIT. Paid add-ons (0013) live outside the core in separately licensed packages; never put paywalled code in MIT packages.
- The landing page lives in `site/` and deploys to GitHub Pages via `.github/workflows/pages.yml`, served at https://mfdiy.app (custom domain set in the repository's Pages settings, not via a `CNAME` file).
- Don't use game trademarks ("Star Citizen", "RSI", "Verse") in the product name or branding. MFDIY is an unofficial fan project and should be able to support other games later.
