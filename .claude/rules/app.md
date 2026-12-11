---
paths:
  - 'apps/app/src/**'
  - 'packages/builder/src/connect/**'
  - 'packages/instruments/src/screens/**'
---

# The app

- What's agreed about the app (showing a profile, keeping the screen on, connecting a device, saving)
  is in `docs/knowledge/app/`, and how it talks to the bridge in `docs/knowledge/bridge/protocol.md`:
  read the page for what you change, and update it in the same pull request when the agreed behaviour
  changes.
- Keep telemetry and the library in their stores outside React, subscribed per signal (ADR-0035).
- Never save a profile without the player pressing Save, and send every change with the revision it
  was made to (ADR-0041).
- An MFD page fits its screen and never scrolls, pans or zooms (ADR-0022); the MFD has no chrome of its
  own beyond the header (ADR-0026).
