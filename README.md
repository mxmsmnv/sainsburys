# Sainsbury’s in Three.js

An unofficial, first-person supermarket simulation. Shop for groceries, scan each item at a self checkout, pay with a simulated contactless card, pack your bags, load your car and drive out of the car park. The layout, product artwork, prices and sounds were created for this demo.

[Download the offline shop](https://github.com/mxmsmnv/sainsburys-threejs/raw/refs/heads/main/outputs/Sainsburys.html) and open the downloaded file in a WebGL 2 browser. No web server, account or payment details are needed to run it.

![Central aisle looking towards the self checkout](outputs/MainAisle.jpg)

The [West Ealing store walk-through](https://www.youtube.com/watch?v=7-gR8LvsU3w) informed the entrance gates, customer service counter, fresh produce displays, ceiling lights, price rails and refrigerated cases. The floor plan is approximate. The store contains 40 product types, including 36 with generated package artwork. Small print, promotions and prices are illustrative. The shelf price is the amount charged in the simulation.

[Storefront](outputs/Storefront.jpg) · [Fruit and veg](outputs/Produce.jpg) · [Drinks aisle](outputs/Shelves.jpg) · [Chilled cabinets](outputs/Chilled.jpg)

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
| Find your car | Walk to the blue SUV in bay 04, or select Walk to car |
| Load up | Press E to open the boot, E once per bag and E to close it |
| Get in and start | Press E for each prompt |
| Drive | E to cruise or pause, A/D to steer within the exit lane, S or Space to brake, W to accelerate |
| Start over | Shop again after reaching the end of the exit lane |

On a touch screen use the virtual stick and drag to look. Sound starts after user input and can be muted at any time. Leave or Escape cancels checkout before payment. A paid receipt stays available on the walk outside.

![Loading a bag into the car](outputs/Boot.jpg)

The route through the car park follows the marked exit lane. Steering adjusts the car’s position within the lane. You can use the on-screen controls instead of a keyboard. The camera switches to an exterior view for the final section of the drive.

## Build

From the repository root, run:

```sh
cd work
npm ci
node build.cjs
```

The build embeds the scripts, graphics, hand mesh and sound into a single HTML file. For the end-to-end test, install Google Chrome and run `node smoke.cjs` in `work`. Set `CHROME_PATH` for a custom executable. See [project notes and credits](work/README.txt).
