---
paths:
  - 'packages/schema/**'
  - 'apps/bridge/src/**'
  - 'apps/app/src/{documents,telemetry,themes}/**'
---

# Schemas and external input

- Every public format (signals, the bridge protocol, theme tokens, documents) has a Valibot schema in
  `packages/schema`.
- Validate all external input with those schemas: bridge messages, shared and imported themes and
  documents.
