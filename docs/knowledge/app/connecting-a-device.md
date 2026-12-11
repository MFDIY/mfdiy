---
code:
  - apps/app/src/routes/connect.tsx
  - packages/builder/src/connect/
  - packages/ui/src/components/QrCode/
decisions:
  - ADR-0036
---

# Connecting a device

How a player gets their phone or tablet to the MFD: by scanning a QR code of the bridge's address, shown
in the bridge's console and on the app's **Connect a device** page (`/connect`). See
`Builder/ConnectDevice` in the builder's Storybook.

## How it works

### A QR code first

Typing an address on a phone is slow, error-prone and means nothing to remember, so **a QR code is the
main way to connect**: the camera opens the app in the device's browser. The address is always shown
too, for a device that can't scan.

- **The bridge's console** shows a code of its likeliest address, and points to `/connect` on the PC
  ([Running the bridge](../bridge/running-the-bridge.md#the-console-is-its-window)).
- **Connect a device**, in the home page's header, is the same in the app, with choices. Only the home
  page offers it: devices are set up from the PC, before flying, and a profile's header stays bare
  ([Showing a profile](showing-a-profile.md#the-header-strip)).

### The Connect a device page

- **A QR code**, and what to do with it.
- **What it opens**: all profiles (the home page), or one profile, which opens straight to
  [Tap to engage](keeping-the-screen-on.md#tap-to-engage).
- **Which address**, only when the PC is on more than one network, the likeliest first
  ([Its addresses](../bridge/running-the-bridge.md#its-addresses-likeliest-first)), with a word to try
  another if the code doesn't open.
- **The address to type**, and a hint about the firewall.
- It says so when the PC isn't on a network, or the bridge isn't answering.

Its content scrolls under the header, as the home page's does.

## On trial

- **The page**: both kinds of code were scanned with a phone (a profile's opens to Tap to engage).
- **The console's code**, in a Windows console, isn't checked yet.

## Open

- **A name to type** in place of the address: agreed, not built (issue
  [#83](https://github.com/MFDIY/mfdiy/issues/83)).
