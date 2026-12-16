# MFDIY

**Build your MFD. No code required.** · [mfdiy.app](https://mfdiy.app)

MFDIY is a no-code builder for custom multi-function displays (MFDs). Drag gauges, status lights and buttons onto a canvas, bind them to live game telemetry, and open the result in any browser: a phone, a tablet, or a Raspberry Pi with a touchscreen next to your HOTAS.

Buttons on the display can trigger in-game actions and are labelled on screen, so you stop memorising key layouts.

> 🚧 **Early days.** The project is taking shape. Nothing to install yet. Packages will be published under the [`@mfdiy`](https://www.npmjs.com/org/mfdiy) scope.

## How it works

```
Game (local gRPC telemetry) ──▶ MFDIY bridge (your PC) ──WebSocket──▶ MFD in your browser
```

- **Bridge**: a small app on your gaming PC that reads the game's local telemetry stream and serves it to devices on your home network.
- **Builder**: a drag-and-drop editor for laying out screens, widgets and actions.
- **Display**: a full-screen, touch-friendly page that renders your layout from live data.

## Development

Requires Git and Node 24. To contribute, you need a little more: see [Set up](CONTRIBUTING.md#set-up).

```sh
npm ci
npm run dev     # the bridge on simulated telemetry, and the app
```

Then open http://localhost:4000 and choose **Open** on the Demo profile to see its MFD.

To try it on a phone or tablet, build the app and let the bridge serve it on your network:

```sh
npm run build
npm start       # prints the addresses to open on other devices
```

The bridge currently runs a **simulator** that generates plausible telemetry; connecting to the game itself is next. See [`CLAUDE.md`](CLAUDE.md) for the repository layout, [`docs/adrs/`](docs/adrs/README.md) for decisions and [`docs/knowledge/`](docs/knowledge/README.md) for how each part works.

## Status

What's next is in the [issues](https://github.com/MFDIY/mfdiy/issues), and what must be finished for the first release is in the [milestones](https://github.com/MFDIY/mfdiy/milestones). The bridge runs on simulated telemetry until the game's telemetry feed returns.

## Contributing

**Code contributions are open.** [Find something to work on](CONTRIBUTING.md#find-something-to-work-on) lists the issues that are free to take, and [Make a change](CONTRIBUTING.md#make-a-change) says how to get from there to a pull request. Reporting a problem or trying MFDIY on your own devices helps too: [`CONTRIBUTING.md`](CONTRIBUTING.md) covers it all.

## Disclaimer

MFDIY is an unofficial fan project and is not affiliated with or endorsed by any game developer or publisher. Game telemetry interfaces may be undocumented and can change between game patches.

## License

[MIT](LICENSE)
