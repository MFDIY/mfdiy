# Example record

An example of the shape and tone, not a record: the number and links are made up. It's drawn from a
real constraint (the game's telemetry server has no authentication), so it reads as MFDIY's records
should.

```markdown
# ADR-0042: Let the bridge decide what reaches the local network

Date: 2026-11-24
Knowledge: [The bridge](../knowledge/bridge/bridge.md), [Actions](../knowledge/bridge/actions.md)

## Status

Accepted

## Context

The game serves its telemetry, and takes game actions, over gRPC on the gaming PC. Players want their
MFD on a tablet or a phone beside the PC, so whatever the browser talks to must be reachable over the
local network. Two facts frame the choice. Browsers can't speak native gRPC, so something has to
translate. And the game's server has no authentication: anyone who can reach it can read every signal
and trigger any action the game exposes, including ones a player would never want pressed by accident
or by someone else on the network.

### Approach 1: Expose the game's server to the network

Ask players to bind the game's server to every interface and talk to it through a gRPC-Web proxy.
Nothing of ours sits in the middle, so nothing of ours can break. But every device on the network can
then trigger every action, unasked, and a proxy still has to be installed and configured by hand.

### Approach 2: A bridge that relays everything

A small program on the gaming PC holds the gRPC stream and fans frames out over WebSocket, passing every
action through. The game's server stays on localhost, and the bridge can serve the MFD itself. But the
bridge then re-exposes exactly what Approach 1 exposed, only one hop later.

### Approach 3: A bridge that relays telemetry and an allowlist of actions

The same bridge, which forwards only the actions on a list we keep, with destructive actions left out
until the display can guard them.

## Decision

The game's server stays bound to localhost, and the bridge alone decides what reaches the network: all
telemetry, and only the actions on its allowlist. A bridge is needed anyway to translate gRPC, so
making it the gatekeeper costs nothing extra, and it keeps the one dangerous property (actions without
authentication) off the network.

**Exceptions:**

- Authentication between the bridge and the MFD: not now. The network is the player's own; revisit if
  the bridge is ever reachable from outside it.
- Destructive actions: left off the allowlist until a guarded button exists, which is a decision of
  its own.

## Consequences

**Benefits**

- No device on the network can trigger an action we haven't chosen to allow.
- Players install one thing, and the bridge serves the MFD too.
- The allowlist is one place to review when the game adds actions.

**Disadvantages**

- A new action is unusable until we add it to the allowlist. _Mitigation:_ the allowlist is one short
  list, so adding an action is a small change.
- Players must keep a second program running beside the game. _Mitigation:_ it starts from one
  launcher and serves the MFD itself, so there's still only one thing to run.
```
