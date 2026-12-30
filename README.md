# Grocery Run · West Ealing

**[Play online](https://mxmsmnv.github.io/sainsburys/)** · [Controls and walkthrough](PLAYING.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

Take a trolley through a West Ealing supermarket, scan every item at the self checkout and drive your shopping home. Grocery Run is a single-player Three.js game for desktop and touch browsers.

[![West Ealing supermarket in Grocery Run](work/arrival.jpg)](https://mxmsmnv.github.io/sainsburys/)

## Choose a trip

| Mode | Where to start | Goal |
| --- | --- | --- |
| **Start shopping** | Press Enter and walk through the automatic doors | Buy groceries, load the black X5 in bay 04 and park at No. 18 |
| **Free drive** | Select it on the title screen | Explore three connected blocks from the cockpit or chase camera |

Select **How to play** to check the controls or use the speaker icon to mute sound before starting. For a quick first run, choose a basket with **1**, take one product with **E** and press **B** to find the checkout. Follow the **E** prompts through payment and packing. Look for the gold marker on the drive home.

## Essential controls

| Move | Look | Interact | Store map | Help |
| --- | --- | --- | --- | --- |
| WASD | Move mouse · Esc for cursor · Q to resume | E or tap | M | H or ? |

On a phone, move with the stick and swipe to look. Try **G** near a neighbour, **L** at a price ticket or **T** to switch from summer noon to a snowy night.

## Play offline

Open [docs/index.html](docs/index.html) from a local checkout in a WebGL 2 browser. You can also [download the standalone HTML](https://github.com/mxmsmnv/sainsburys/raw/refs/heads/main/docs/index.html) and open it directly. The file includes the models, textures and sound. No server or account is required.

## Build from source

From a fresh checkout, run the following with Node.js 22.13 or newer and npm. Skip `npm ci` if the locked dependencies are already installed.

```sh
cd work
npm ci
npm run build
npm test
```

The build updates `docs/index.html`. A clean checkout uses the bundled Casual Walker character. For the full shopping and driving tests, run `npm run test:play` with Google Chrome installed.

[Code map](ARCHITECTURE.md) · [Contributor guide](CONTRIBUTING.md) · [Credits and licences](CREDITS.md)

---

Created by [Maxim Semenov](https://github.com/mxmsmnv). An unofficial simulation inspired by [Sainsbury’s West Ealing](https://stores.sainsburys.co.uk/0040/west-ealing). The layout and prices are illustrative. Card payments are simulated and require no payment information.
