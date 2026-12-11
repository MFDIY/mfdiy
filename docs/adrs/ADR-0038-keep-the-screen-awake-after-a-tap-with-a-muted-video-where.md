# ADR-0038: Keep the screen awake after a tap, with a muted video where Wake Lock isn't allowed

Date: 2026-12-11
Knowledge: [Keeping the screen on](../knowledge/app/keeping-the-screen-on.md)

## Status

Accepted

## Context

A screen that turns off mid-flight is the worst thing an MFD can do, and phones and tablets lock
themselves after a minute or two without a touch. The Wake Lock API keeps a screen on, but only in a
secure context, and the app is served over plain HTTP on the local network
([ADR-0036](ADR-0036-serve-the-app-from-the-bridge-over-plain-http-on-the-local.md)), so it's usually
refused. Browsers also start keeping a screen on only in answer to a gesture, and a display opened from a
QR code or a bookmark has had none.

### Approach 1: HTTPS, for Wake Lock

Serve the app as a secure context, so Wake Lock always works. It needs the online service and
certificates that ADR-0036 put off, which keeping a screen on alone doesn't justify.

### Approach 2: Wake Lock where allowed, a muted video elsewhere

After a tap, use Wake Lock in a secure context, and otherwise play a tiny, silent, looping video
inline, which keeps phones and tablets awake without one (the NoSleep.js technique). Chrome keeps a
screen on for a muted video only while most of it is in view and it covers a good part of the viewport,
so the video covers the whole viewport, transparent and untouchable, behind the page.

### Approach 3: NoSleep.js's unmuted video

Play the video unmuted, with a silent sound track, as NoSleep.js does. Chrome accepts it at any size,
but on iOS it can pause the music the player is listening to.

## Decision

Approach 2. It keeps the screen on with no secure context on the devices players use, without touching
their music, and a dedicated screen can always be set up on the device itself.

- A profile opened without a gesture shows **Tap to engage**, in its theme; any tap or key press in the
  app engages it.
- Both come back by themselves when a hidden page shows again.
- The header says whether the screen stays on, so players know when to change the device's settings.

**Exceptions:**

- Unmuting: only if devices show the muted video doesn't work.
- Device setup guides for dedicated screens: agreed, not written (issue
  [#88](https://github.com/MFDIY/mfdiy/issues/88)).

## Consequences

**Benefits**

- The screen stays on over plain HTTP, with nothing to set up.
- Players see whether it works, and where to look when it doesn't.

**Disadvantages**

- A display opened straight away needs a tap before it shows the MFD. _Mitigation:_ any tap in the app
  counts, so a profile opened from the home page skips it.
- The video costs a little battery. _Mitigation:_ dedicated screens are usually plugged in.
- Browsers change how they treat inline video. _Mitigation:_ try it on current iOS and Android, and
  again on each major release; Wake Lock takes over wherever the page is a secure context.
