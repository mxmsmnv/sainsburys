# Sainsbury’s in Three.js

An unofficial, first-person supermarket simulation. Shop for groceries, scan each item at a self checkout, pay with a simulated contactless card, pack your bags and walk outside. The layout, product artwork, prices and sounds were created for this demo.

[Download the offline shop](https://github.com/mxmsmnv/sainsburys-threejs/raw/refs/heads/main/outputs/Sainsburys.html) and open the downloaded file in a WebGL 2 browser. No web server, account or payment details are needed to run it.

![Packing groceries at the self checkout](outputs/Packing.jpg)

## Controls

| Action | Control |
| --- | --- |
| Walk and look | WASD, drag to turn, Shift to hurry |
| Pick up a product | Click a nearby item or aim at it and press E |
| Inspect basket or receipt | B |
| Return an unpaid item | Minus button in the basket |
| Start checkout | Approach the kiosks at the rear and press E |
| Scan a product | Click the item or press E for the next one |
| Pay | Pay by card, then click the reader or press E |
| Pack | Open a bag, then click items on the tray or press E for each one |
| Change bags | New bag, or open the next one after six items |
| Collect purchases | Take receipt, then Pick up bags |
| Leave | Walk along the centre aisle or use Walk to exit |
| Reset outside | Shop again |

On a touch screen use the virtual stick and drag to look. Sound starts after user input and can be muted at any time. Leave or Escape cancels checkout before payment. A paid receipt stays available on the walk outside.

## Build

From the repository root, run:

```sh
cd work
npm ci
node build.cjs
```

The build embeds the scripts, graphics, hand mesh and sound into a single HTML file. For the end-to-end test, install Google Chrome and run `node smoke.cjs` in `work`. Set `CHROME_PATH` for a custom executable. See [project notes and credits](work/README.txt).
