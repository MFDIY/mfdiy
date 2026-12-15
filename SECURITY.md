# Security

## Report a vulnerability

**Report it privately, never in a public issue or pull request:**
[report a vulnerability](https://github.com/MFDIY/mfdiy/security/advisories/new). Only you and the
maintainers can see the report, and we talk it through and agree when to publish it there.

Say what someone could do with it, how to reproduce it, and the version or commit you tried. A guess
at the cause or a fix helps, but isn't needed. If you'd like credit when it's published, say how.

Not sure whether it's a vulnerability? Report it privately anyway.

## What's covered

Everything in this repository, at the latest release or on `main`: the bridge, the app, the builder,
the packages, the landing page and the beta signup. Fixes go into the next release, not into older
ones.

The bridge trusts every device on the player's own network, with no login and no encryption, so that a
device on that network can press buttons or change profiles isn't a vulnerability by itself. A website
doing so through the player's browser is, and so is a shared theme or profile that does more than
change an MFD. [Who can reach the bridge](docs/knowledge/bridge/security.md) says what it guards
against and why.

A problem in the game itself goes to its developer.
