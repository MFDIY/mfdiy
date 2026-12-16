---
code:
  - apps/app/src/keepAwake/
  - packages/instruments/src/screens/EngageScreen.tsx
  - packages/builder/src/header/AppHeader.tsx
decisions:
  - ADR-0038
  - ADR-0036
---

# Keeping the screen on

A screen that turns off mid-flight is the worst thing an MFD can do, so the app keeps it on from the
first tap. As the app is served over plain HTTP
([ADR-0036](../../adrs/ADR-0036-serve-the-app-from-the-bridge-over-plain-http-on-the-local.md)), the
browser's Wake Lock is usually refused, so it falls back to a silent video
([ADR-0038](../../adrs/ADR-0038-keep-the-screen-awake-after-a-tap-with-a-muted-video-where.md)). It
starts in `apps/app/src/keepAwake/`; see `Screens / EngageScreen` in the instruments' Storybook.

## How it works

### Tap to engage

Browsers start keeping a screen on only in answer to a gesture. So a profile opened straight away (from
a QR code, a bookmark, a refresh) shows **Tap to engage** in place of the MFD, in its theme and shape,
with the profile's name. It doesn't go fullscreen; that's the
[Fullscreen button](showing-a-profile.md#fullscreen).

- **It answers a whole tap, not a touch**: browsers only count a finished tap as the gesture, and the
  finger mustn't press the widget under it once the screen is gone. Unlike a widget, which fires on
  touch.
- **Any tap or key press in the app engages it**, so a profile opened from the home page skips the
  screen. Once engaged, it stays on for the rest of the visit, editor included.

### Wake Lock, then a silent video

The screen is kept on by the Wake Lock API where the page is allowed it (a secure context: `localhost`,
or a device told to treat the address as one), and otherwise by a silent video, the technique
NoSleep.js made known. When the browser hides the page, it lets go of both; they come back when the
page shows again.

- **The video covers the whole viewport**, transparent, behind the page and out of reach of touches:
  Chrome keeps the screen on for a muted video only while most of it is in view and it covers a good
  part of the viewport.
- **It's muted, except in Safari.** Chrome accepts a muted video, and on Android it keeps the screen on. Safari, on an iPhone, an iPad or a
  Mac, lets the screen turn off during a video that is muted, has no sound track or is set to loop: an
  iPad locked itself during one. So there the video plays a silent sound track, unmuted, and starts over
  without the loop setting. Don't make the two the same.
- **It mustn't pause the player's music.** Unmuted video normally does on iOS, so in Safari its sound is
  set to mix with other apps'. A Safari too old for that setting keeps the muted video, and its screen
  may turn off.

### Showing whether it works

Once engaged, the profile's header says whether the screen stays on
([Showing a profile](showing-a-profile.md#the-header-strip)): a sun, "Screen stays on", for the lock or
the video; a warning sign, "Screen may turn off", when the browser refused both. Its hint names how,
and for the video or nothing, points to the device's own settings, which are surest for a screen that
stays mounted. It's hidden before a tap, and in fullscreen with the rest of the header.

## On trial

- **Any tap in the app engaging it**, so a profile opened from the home page skips Tap to engage.
- **The unmuted video in Safari**: over the local network, on an iPhone and an iPad, does the screen stay
  on past auto-lock, and again after switching apps, and does music keep playing? In WebKit on a Mac it
  keeps the display on. iOS has changed inline video before: try again on each major release (issue
  [#118](https://github.com/MFDIY/mfdiy/issues/118)).

## Open

- **What to do when the screen may turn off**: device setup guides are agreed, not written (issue
  [#88](https://github.com/MFDIY/mfdiy/issues/88)).
