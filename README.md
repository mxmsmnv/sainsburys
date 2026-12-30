# Grocery Run · West Ealing

An unofficial supermarket game set in a compact fictional neighbourhood. Explore on foot in third person, then enter the shop for a first-person view. Shop for groceries, scan each item at a self checkout, pay with a simulated contactless card, pack your bags, load your car and drive home to No. 18. The layout and prices are illustrative.

[Download the offline shop](https://github.com/mxmsmnv/sainsburys-threejs/raw/refs/heads/main/outputs/Sainsburys.html) and open the downloaded file in a WebGL 2 browser. No web server, account or payment details are needed to run it.

![Starting outside the store](outputs/Run.jpg)

The [West Ealing store walk-through](https://www.youtube.com/watch?v=7-gR8LvsU3w) informed the entrance gates, customer service counter, fresh produce displays, ceiling lights, price rails and refrigerated cases. The floor plan is approximate. There are 57 product types. The front panels of 17 real products use catalogue photographs from British Essentials. The remaining range includes 36 generated designs and four types of loose fruit. See the [photograph credits and original URLs](work/packs/sources.json). The photographs and trademarks belong to their respective owners. The artwork on the sides and backs is simulated. Small print, promotions and prices are illustrative. The shelf price is the amount charged in the simulation.

![Breakfast cereal display](outputs/RealBreakfast.jpg)

[Picking up Corn Flakes](outputs/Grab.jpg) · [Twinings teas](outputs/RealTea.jpg) · [Cartons](outputs/RealDrinks.jpg)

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
| Outdoor view | V switches between third and first person |
| Free drive | Press F outside with an empty basket for a practice drive. Press F again to return to the entrance. |
| Drive | W accelerates, S brakes then reverses, A/D steer, Space brakes. E pauses and resumes during the mission. |
| Start over | Choose Shop again after parking inside the gold circle |

On a touch screen use the virtual stick and drag to look. Sound starts after user input and can be muted at any time. Leave or Escape cancels checkout before payment. A paid receipt stays available on the walk outside.

![Driving to the house](outputs/DriveHome.jpg)

Use either end of the high street to reach the residential road. The gold marker on the map shows your destination. Stop the SUV in the circle beside the orange front door. Delivery completes automatically.

## Build

From the repository root, run:

```sh
cd work
npm ci
node build.cjs
```

The build embeds the scripts, graphics, hand mesh and sound into a single HTML file. For the end-to-end test, install Google Chrome and run `node smoke.cjs` in `work`. Set `CHROME_PATH` for a custom executable. See [project notes and credits](work/README.txt).

The default smoke test follows the west road. Run `RUN_ROUTE=east node smoke.cjs` to test the other route.
