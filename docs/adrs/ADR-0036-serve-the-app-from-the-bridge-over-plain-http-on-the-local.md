# ADR-0036: Serve the app from the bridge over plain HTTP on the local network

Date: 2026-12-11
Knowledge: [Running the bridge](../knowledge/bridge/running-the-bridge.md), [Who can reach the bridge](../knowledge/bridge/security.md), [Connecting a device](../knowledge/app/connecting-a-device.md), [The Windows download](../knowledge/bridge/windows-download.md), [Keeping the screen on](../knowledge/app/keeping-the-screen-on.md), [The protocol](../knowledge/bridge/protocol.md)

## Status

Accepted

## Context

The bridge runs on the gaming PC and talks to the game; the MFD runs in a browser on a phone, a tablet
or a Raspberry Pi on the same local network. The browser must reach the bridge's WebSocket, at a private
IP address or a `.local` name, without the player installing anything on the device or configuring
their router.

Browsers block an `https:` page from opening an unencrypted `ws:` connection (mixed content), and
public certificate authorities never issue certificates for private IP addresses or `.local` names. An
`http:` page may open `ws:` connections freely, but isn't a secure context, so the APIs that need one
(Wake Lock, service workers and installable apps, the clipboard, `crypto.subtle`) are off.

### Approach 1: The app on the public site

Host the app on https://mfdiy.app and let it connect to the bridge on the network. One address for
everyone and easy updates, but the page is `https:`, so its `ws:` connection to the bridge is blocked.

### Approach 2: HTTPS on the local network

Give the bridge a self-signed certificate, or a certificate authority of our own installed on every
device. Secure-context APIs work, but self-signed certificates show browser warnings on every device,
and installing an authority on players' devices puts them at risk.

### Approach 3: The bridge serves the app over plain HTTP

The bridge serves the built app over `http:`, and its WebSocket at the same address. The page and the
connection come from one origin, nothing is blocked, and nothing is installed on the device.

## Decision

Approach 3. It's the only one that works on every device with nothing to install or accept, and it
needs no online service. The bridge listens on port 80 where it can, so the address needs no port, and
offers a QR code of its address, so phones never type it
([Connecting a device](../knowledge/app/connecting-a-device.md)).

**Exceptions:**

- Secure-context features: revisit when one becomes essential, as a free feature. The way there is
  what Plex does: give each bridge a subdomain of an MFDIY domain pointing at its private address, with
  a real certificate from a DNS challenge. It costs an online service, certificate rate limits per
  domain (likely a Public Suffix List entry), routers and DNS filters that block public names pointing
  at private addresses, and browsers' prompts for public sites reaching the local network.
- The public site doesn't talk to the bridge: it carries the landing page and a demo on simulated data
  ([ADR-0037](ADR-0037-build-the-landing-page-s-mfds-from-the-app-s-own-packages.md)).

## Consequences

**Benefits**

- Any browser on the network can open the MFD with nothing installed or accepted.
- The app always matches the bridge serving it.
- No online service is needed, so MFDIY works without the internet.

**Disadvantages**

- The app isn't a secure context, so Wake Lock and installable apps are off. _Mitigation:_ keeping the
  screen on has a fallback of its own
  ([ADR-0038](ADR-0038-keep-the-screen-awake-after-a-tap-with-a-muted-video-where.md)).
- Anything on the network can talk to the bridge, and any website the player visits can try.
  _Mitigation:_ the bridge takes connections only from its own pages at local addresses
  ([ADR-0042](ADR-0042-accept-websockets-only-from-the-bridge-s-own-pages-at-a.md)).
- Windows' firewall must allow the bridge, and asks on first start. _Mitigation:_ the console and the
  download's README say what to allow, and how to fix a Cancel.
- Addresses are hard to type and can change. _Mitigation:_ QR codes, and a name to type is agreed
  (issue [#83](https://github.com/MFDIY/mfdiy/issues/83)).
