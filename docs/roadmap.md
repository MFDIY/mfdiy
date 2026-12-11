# Roadmap

What's next, what's waiting and what's owed. Not loaded into sessions: read it when picking up work.
How things work now is in [the knowledge base](knowledge/README.md) (and, until each area moves,
[the inbox](knowledge/_inbox.md)); decisions are in [`docs/adrs/`](adrs/README.md) and
[`docs/decisions/`](decisions/README.md). Work is moving to GitHub issues ([ADR-0015](adrs/ADR-0015-track-all-of-mfdiy-s-work-on-github.md)):
file new work there with the `track-work` skill, not here. Remove an item in the pull request that finishes it.

## The first public beta

Its scope, order and gates are agreed (legacy 0020); don't reopen them without new information. Pick the
next piece with the maintainer.

1. **Connect the bridge to the game** (critical path). **Blocked:** the game's telemetry feed was
   removed in a patch on 27 Nov 2026, and the launch waits for it to return. The schema can be
   generated from the installed game; a real frame is still needed for units and the order of shield
   faces ([research](research/star-citizen-telemetry.md), [signals and sources](knowledge/bridge/signals-and-sources.md)).
   Also open: a name to type in place of the address ([#83](https://github.com/MFDIY/mfdiy/issues/83))
   and device setup guides ([#88](https://github.com/MFDIY/mfdiy/issues/88)).
2. **Profile editor**, limited to what 0020 lists ([the builder's pages](knowledge/README.md#the-builder)).
   - The properties panel's looks are still to be worked out with the maintainer
     ([The properties panel](knowledge/builder/properties-panel.md)).
   - The widget redesign goes on with the maintainer, one widget at a time
     ([widgets](knowledge/widgets/widget-types.md)).
   - Open issues: [#77](https://github.com/MFDIY/mfdiy/issues/77) to
     [#81](https://github.com/MFDIY/mfdiy/issues/81). Postponed: a split Save button.
   - On trial (each page's On trial section): the one-row header on phones; the exit's place, ☰, and
     double-tapping to enter and leave a shared subgrid; any tap in the app engaging the screen.
3. **Windows download and QR code.** Built; waiting on the maintainer's checks (below)
   ([the Windows download](knowledge/bridge/windows-download.md), [connecting a device](knowledge/app/connecting-a-device.md)).
   Open: the unsigned download's warning ([#84](https://github.com/MFDIY/mfdiy/issues/84)) and updating
   by hand ([#85](https://github.com/MFDIY/mfdiy/issues/85)).
4. **Starter profiles and standard themes.** Which fonts ship isn't chosen: all ten candidates are
   bundled on trial ([Fonts](knowledge/themes/fonts.md)).
5. **Theme editor** ([its page](knowledge/themes/theme-editor.md)): the rest of it. The preview's widgets and layouts, where clicking a part
   opens its token; more drawings; seeding; contrast checks; words for the fields (0025).

## Wants, not yet designed

- **Lights on on/off signals as warning or critical.** Today only a number signal with alerts turns a
  Light amber or red (`lightState` and `lightTint` in `packages/instruments/src/widgets/widgets.tsx`); a
  missile lock or a fire warning is an on/off fact that should read as critical. Work out with the
  maintainer where the setting lives (on the binding, as alerts do, or as a signal default) and how it
  reads in the properties panel. The landing page works around it: `combat.incoming-missiles` is a
  number with a critical alert at 1.
- The app's home page is developer art, to be redesigned (not now).

## Waiting on the maintainer

Generate the schema on the gaming PC (PTU and LIVE) and put both files where a session can read them; confirm PTU access; read the game developer's terms before charging for anything, and its fan-content and posting rules before announcing the beta. Try tap to engage and keep-awake on an iPad and an iPhone over the LAN: does the screen stay on past auto-lock, and does it come back after switching apps (also on Android, which stays on)? Test the Windows download ([its page](knowledge/bridge/windows-download.md), 0020), built in a cloud session and tried on Linux only: build the zip with `npm run package:windows` on a Mac, or, once the workflow is on `main`, run "Windows download" in Actions and download the zip from its run (GitHub wraps it in a zip of its own), extract it and double-click `MFDIY.cmd`. Check SmartScreen and the firewall prompt (what they say, and allowing on private networks after a Cancel); whether it gets port 80 or falls back; the QR code in the console (does it show properly and scan, and does the right address come first with a VPN or WSL installed too); connecting a phone and a tablet on simulated data; and that profiles survive replacing the folder with a newer zip.

## Known tech debt

React Router 8 is available (we're on 7, per [ADR-0031](adrs/ADR-0031-build-mfdiy-in-typescript-with-react-react-router-and-vite.md)); ESLint 9 is no longer supported upstream; `npm audit` reports moderate advisories in dev tooling only (glob and minimatch, via `rimraf` and Storybook's React docgen; don't use `npm audit fix --force`, it makes breaking version changes); the Sprinkles setup still produces about 177 kB of builder CSS (20.5 kB gzipped), down from 656 kB before the chrome rebuild (0022); a cold type check of a package that imports `@mfdiy/ui` takes ~15 s; TextInput still uses `useMergeRefs` from `@floating-ui/react`, left over from Bonsai; Select's Keyboard Chooses story failed once under a full run (it waits for each highlight now). Components in `packages/ui` import each other across folders (Box, Text, Icon, Button and others are imported by their siblings), which the maintainer wants to untangle, as it risks circular imports; new shared pieces go in `src/contexts` or `src/hooks`, not in a component's folder.
