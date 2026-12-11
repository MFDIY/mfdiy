---
paths:
  - 'apps/bridge/**'
  - 'packages/adapter-star-citizen/**'
---

# The bridge and the game

- The game's telemetry server has **no authentication**: keep it bound to localhost. The bridge decides
  what reaches the LAN, and allowlists which game actions can be triggered.
- The game's gRPC schema is unofficial and reverse-engineered, and changes between patches. Everything
  known about it is in `docs/research/star-citizen-telemetry.md`: the service
  `sc.game.telemetry.v1.GameTelemetryService`, with `TelemetryStream` (about 20 Hz), `TriggerGameAction`
  and `ListTriggerableActions`.
- `npm start -- --port 1234 --data <folder> --source simulator|game` runs the bridge (only the simulator
  exists). `npm run package:windows` builds `dist/MFDIY-windows-x64.zip` on any OS; behind a proxy,
  Node's `fetch` needs `NODE_USE_ENV_PROXY=1`.
