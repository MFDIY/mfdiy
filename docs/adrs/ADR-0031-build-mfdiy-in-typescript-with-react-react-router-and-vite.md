# ADR-0031: Build MFDIY in TypeScript with React, React Router and Vite, in one npm workspaces repository

Date: 2026-12-11
Knowledge: [The packages](../knowledge/development/packages.md)

## Status

Accepted

## Context

MFDIY is a web app for building and showing MFDs, a Node program that serves it from the gaming PC, and
a landing page, built by one maintainer directing Claude Code, with contributors to follow. The stack
had to be chosen before anything else: it decides how fast the first version comes, what every
contributor must know, and how the parts share code. Several parts must agree on the same formats (a
profile, a theme, the messages between the bridge and the app), and every one of those formats is
external input somewhere: a file, a message, a shared theme.

The app needs no server of its own. The bridge serves it as static files to the local network, so there
is nothing to render on a server, and the bridge can't depend on one.

### Approach 1: The stack the maintainer knows best

TypeScript, React, React Router in single-page mode (no server rendering), Vite, and Valibot for every
schema, in one npm workspaces repository with a package per part. It's the maintainer's strongest
stack, the one their other projects use, so its patterns are proven and decisions about it are quick.
One repository lets the bridge, the app and the site share schemas and components without publishing
anything. Valibot's schemas are small enough to ship to the browser, and give one shape and one check
for each format on both sides of the WebSocket.

## Decision

Approach 1. It's the fastest way to a working product for this maintainer, and one repository with a
shared schema package keeps the bridge, the app and the site agreeing on every format.

- Every workspace is named under the `@mfdiy` scope.
- Every public format has a Valibot schema in `@mfdiy/schema`, and all external input is checked
  against it.

**Exceptions:**

- Server rendering: not used. The app is static files served by the bridge
  ([ADR-0036](ADR-0036-serve-the-app-from-the-bridge-over-plain-http-on-the-local.md)).
- Moving to a new major version (React Router 8, say) is routine upkeep, not a new decision.

## Consequences

**Benefits**

- One language and one set of tools across the bridge, the app, the site and the scripts.
- The bridge and the app check every message against the same schema.
- Packages share code without publishing it.

**Disadvantages**

- Contributors must know React and TypeScript. _Mitigation:_ both are widely known, and players never
  write code at all.
- A monorepo's tooling (type checks across packages, workspaces) is slower than one package's.
  _Mitigation:_ incremental type checks per workspace, and checks scoped to what a change touches (the
  `verify` skill).
