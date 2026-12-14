---
paths:
  - 'apps/bridge/**'
  - 'packages/adapter-star-citizen/**'
---

# The bridge and the game

- What's agreed about the bridge is in `docs/knowledge/bridge/`: read the page for what you change, and
  update it in the same pull request when the agreed behaviour changes.
- A signal or action in the game's catalogue: the `add-signal` skill; a message between the bridge and
  the app: `change-bridge-protocol`.
- Take WebSockets only from the bridge's own pages at a local address (ADR-0042), and check every
  message against the protocol's schema.
- The game's telemetry server has **no authentication**: keep it bound to localhost. The bridge decides
  what reaches the LAN, and allowlists which game actions can be triggered.
- The game's gRPC schema is unofficial and reverse-engineered, and changes between patches. Everything
  known about it is in `docs/research/star-citizen-telemetry.md`: the service
  `sc.game.telemetry.v1.GameTelemetryService`, with `TelemetryStream` (about 20 Hz), `TriggerGameAction`
  and `ListTriggerableActions`.
- `npm start -- --port 1234 --data <folder> --source simulator|game` runs the bridge
  (`docs/knowledge/bridge/signals-and-sources.md` says which sources exist). `npm run package:windows` builds `dist/MFDIY-windows-x64.zip` on any OS; behind a proxy,
  Node's `fetch` needs `NODE_USE_ENV_PROXY=1`.
