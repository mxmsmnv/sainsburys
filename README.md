# Grocery Run · West Ealing

[Play Grocery Run](https://mxmsmnv.github.io/sainsburys/)

An unofficial supermarket game set in a compact fictional neighbourhood. Explore on foot in third person, then enter the shop for a first-person view. Shop for groceries, scan each item at a self checkout, pay with a simulated contactless card, pack your bags, load your car and drive home to No. 18. The layout and prices are illustrative.

[Download the offline shop](https://github.com/mxmsmnv/sainsburys/raw/refs/heads/main/outputs/Sainsburys.html) and open the downloaded file in a WebGL 2 browser. No web server, account or payment details are needed to run it.

![Grocery Run title screen](outputs/Splash.jpg)

Choose **Start shopping** or press Enter for the grocery run. **Free drive** starts you in the X5. [Mobile title screen](outputs/Mobile.jpg)

In **Free drive**, leave bay 04 and take Broadway to either side of the shops. Continue past Melbourne Road and [Grove Road](outputs/GroveCrossing.jpg), then turn onto [Park Lane](outputs/ParkLane.jpg) for a full circuit of all three blocks. Use either cross street for a shorter loop. These streets form a fictional driving layout inspired by West Ealing.

Walk through [Melbourne Avenue](outputs/Passage.jpg) to reach the [Broadway shops](outputs/Block.jpg) and bus stop. The [library](outputs/Library.jpg) and multi-storey car park flank the shop. Their exteriors and the distances are fictionalised to fit the driving loop. The locations draw on the [store listing](https://stores.sainsburys.co.uk/0040/west-ealing), [Ealing Council site plan](https://ealing.moderngov.co.uk/documents/s12021/LocalPlanReg19Chapter4EalingTownPlansandDevelopmentSites.pdf#page=48) and [Broadway planning report](https://ealing.moderngov.co.uk/Data/Planning%20Committee/201408131900/Agenda/06%20-%2067-75%20Broadway%20West%20Ealing%20W13%209BP.pdf#page=13).

The [West Ealing store walk-through](https://www.youtube.com/watch?v=7-gR8LvsU3w) informed the entrance gates, customer service counter, fresh produce displays, ceiling lights, price rails and refrigerated cases. The floor plan is approximate. There are 57 product types. The front panels of 17 real products use catalogue photographs from British Essentials. The remaining range includes 36 generated designs and four types of loose fruit. See the [photograph credits and original URLs](work/packs/sources.json). The photographs and trademarks belong to their respective owners. The artwork on the sides and backs is simulated. Small print, promotions and prices are illustrative. The shelf price is the amount charged in the simulation.

![Breakfast cereal display](outputs/RealBreakfast.jpg)

[Picking up Corn Flakes](outputs/Grab.jpg) · [Twinings teas](outputs/RealTea.jpg) · [Cartons](outputs/RealDrinks.jpg)

[Storefront](outputs/Storefront.jpg) · [Fruit and veg](outputs/Produce.jpg) · [Drinks aisle](outputs/Shelves.jpg) · [Chilled cabinets](outputs/Chilled.jpg)

## Aisles and shelf prices

The eight [hanging signs](outputs/SignsCereal.jpg) match the numbered store map. Click or tap a shelf label to inspect it, or aim at a nearby product and press **L**. Close with **Esc** or the cross. The label, basket and checkout share one price in pence. Items with a known weight or volume also show a comparison price. The [Nectar tickets](outputs/OfferTicket.jpg) are illustrative, with the displayed price applied automatically. The barcodes are internal game references.

## About the project

Choose **About** on the title screen or the **S** icon during play. The [About panel](outputs/About.jpg) links to the creator [Maxim Semenov](https://github.com/mxmsmnv), the source code and the [West Ealing Superstore](https://stores.sainsburys.co.uk/0040/west-ealing) on Melbourne Avenue, London W13 9BZ, United Kingdom.

## Customer services

Turn left just inside the entrance or select **Services** on the store map. Press **E** or tap **Talk** at the desk. Maya can guide you to an in-stock product, put an unpaid item back or show you the self checkouts. Close the conversation with **Esc** or the cross. The [collection point](outputs/WideDesk.jpg) beside Maya shows Sam checking a parcel for a waiting customer.

![Talking to Maya](outputs/ServiceHelp.jpg)

## Self checkout

![Scanning at the self checkout](outputs/TillGear.jpg)

Select an item or the orange action marker to scan it. The screen tracks the last three items and running total. Select the card reader to [pay by card](outputs/TapCard.jpg), pack your bags and [collect your receipt](outputs/PrintTill.jpg). On narrow screens the [enlarged display](outputs/PhonePay.jpg) also advances the current action. Press E as a keyboard alternative.

The basket and [receipt](outputs/BulkReceipt.jpg) group identical products at the same price. The paper slip combines extra lines into a subtotal if more than five product lines are needed. The on-screen receipt keeps the full breakdown. Each bag holds six items. The counter shows the last three bags, and you load [each bag](outputs/BulkBoot.jpg) individually.

## Shopper

Press **V** or tap the camera to see your [shopper](outputs/Portrait.jpg). Scroll up for first person or the cockpit. Scroll down for third person or the chase camera. In third person, drag with the right mouse button to orbit and use Shift + wheel to zoom. The shopper pushes the trolley or carries the basket. Close interactions switch to first person.

![Pushing a trolley into the supermarket](outputs/MarketWalk.jpg)

The published game uses Eric Rigged 001 by [Renderpeople](https://renderpeople.com/free-3d-people/) for the player. The character is integrated for gameplay only and is subject to [Renderpeople’s terms](https://renderpeople.com/general-terms-and-conditions/). The pedestrians, locomotion and fallback player use [Casual Walker v1 by tevy](https://tevy.dev/models/casual-walker) (CC0 1.0).

The source builds with Casual Walker by default. For Eric on macOS, extract your own licensed `rp_eric_rigged_001_yup_t.fbx` into `work/eric/` and the matching diffuse and normal JPEGs into `work/eric/tex/`. Run `node prepareEric.mjs` from `work/` after installing dependencies and before building. The script remaps Eric to the gameplay skeleton. Keep the source assets and generated character data private.

## Neighbours

Eight shoppers share the aisles, including two families. Outside, eight adult pedestrians, two children and two cyclists follow routes around the neighbourhood. The bikes have rotating wheels and cranks, with the riders’ hands and feet positioned by inverse kinematics. Families share a route and yield together. These are scripted routes, so pedestrians can still overlap in tight spaces.

Fourteen fictional adults have individual looks, greetings and short stories about where they grew up. Their appearances use variations of the existing rigged models. Walk up to someone with a speech bubble and press **G** or tap the bubble. Choose **Any local tips?** for a suggestion. Press **G**, **Escape** or **×** to leave the text conversation. Some pedestrians follow distant routes beyond the walking area.

[Meet Kasia](outputs/Talk1.jpg) · [Meet Samuel](outputs/Talk2.jpg)

![Shopping with family](outputs/MotherAndSon.jpg)

[Father and daughter](outputs/FatherAndDaughter.jpg) · [Cycling past the entrance](outputs/Cycling.jpg)

The crowd uses [Hiker](https://tevy.dev/models/hiker), [Dog Walker](https://tevy.dev/models/dog-walker), [Cyclist](https://tevy.dev/models/cyclist) and [Casual Walker](https://tevy.dev/models/casual-walker) by tevy, CC0 1.0. The child characters adapt the adult meshes with different proportions, accessories and stride lengths. The game includes the converted GLBs. To reproduce them, see `work/prepareWalker.cjs`.

## Baskets and trolleys

![Trolleys and hand baskets at the entrance](outputs/Bay.jpg)

Choose at the entrance or when picking your first item. Use the entrance controls again to exchange or return empty equipment. The view switches to first person while carrying a [basket](outputs/FruitBasket.jpg) or pushing a [trolley](outputs/CartFull.jpg). Move with WASD, the touchscreen stick or a click on the floor. Drag to look around. The trolley stays on its wheels and steers as you walk. Press V outside for an [over-the-shoulder view](outputs/Rolling.jpg). Press B to inspect your shopping. The rolling sound and wire rattle follow travel speed and stop when the wheels stop. Up to six basket items or twelve trolley items are shown at once. The list and checkout include every product.

![Pushing the trolley through the shop](outputs/InShop.jpg)

[Putting an item in the trolley](outputs/CartDrop.jpg)

The interface follows the [Luna guidelines](https://dev.luna.js-devops.co.uk/guidelines) for Sainsbury’s orange, grey surfaces, rectangular buttons, type hierarchy and focus states. The local theme prefers installed Mary Ann fonts ([Luna CSS](https://dev.luna.js-devops.co.uk/4.main.fd1fb97911edf2ed40fa.css), Regular 400, Medium 500, ExtraBold 700) and falls back to [Nunito](https://github.com/google/fonts/tree/main/ofl/nunito) under the SIL Open Font License. The wordmark reuses the storefront vector. Controls use [Remix Icon](https://remixicon.com/) 4.9.1 by Remix Design under the Remix Icon License v1.0, with custom boot and pedal symbols. The game embeds the font, icon artwork and license notices so it works offline. Hover over an action to see its label.

## Time and seasons

Press **T** or use the sun or moon button to open [Time & weather](outputs/ClockPanel.jpg). Select a season, choose dawn, noon, dusk or night, or drag the clock slider. The game starts at summer noon and remembers the last selection in this browser when storage is available.

Choose **Rain** or **Snow** in any season. **Intensity** ranges from 10% to 100%. **Dry** stops precipitation and **Auto** restores seasonal effects (spring petals, dry summer, autumn leaves and winter snow). The browser saves the weather setting when you close the panel. Rain darkens the sky and pavement, creates ripples and sounds softer indoors and inside the car. Run `node weathertest.cjs` from `work` to exercise these controls.

**Auto cycle** advances one in-game minute per second of play and changes the season at midnight. Choose a preset or drag the slider to pause the cycle. Day length varies by season. Watch the trees at [autumn dusk](outputs/AutumnDusk.jpg) or try the [winter night drive](outputs/WinterDrive.jpg). These are simulated conditions. Run `node seasontest.cjs` in `work` to test the controls and midnight rollover.

The sky and exterior glass use five CC0 panoramas from Poly Haven. [Qwantani Dawn](https://polyhaven.com/a/qwantani_dawn_puresky) gives way to [Kloofendal clouds](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) with stronger [overcast](https://polyhaven.com/a/kloofendal_overcast_puresky) in winter. [Belfast Sunset](https://polyhaven.com/a/belfast_sunset_puresky) fades into [Qwantani Night](https://polyhaven.com/a/qwantani_night_puresky). To restore missing sky textures, run `node retail/sky.mjs` from `work` after installing dependencies. The [manifest](work/retail/sky.json) records source and output checksums.

## BMW X5 · Bay 04

![Black X5 and neighbouring cars](outputs/X5.jpg)

Press F outside with an empty basket. In chase view, drag up to accelerate or down to reverse. Move left or right during the same drag to steer. Release to coast, or press Space to brake. The X5 stays straight while clearing bay 04. Press V for the driver's seat. Drag to look around the cabin. Press V again for the chase camera. Touch controls offer the same views. The central mirror renders the scene behind the car. Gear and speed are live, while the dashboard navigation artwork is illustrative. Use the HUD map for directions.

[Driver’s seat](outputs/Cabin.jpg) · [Passenger side](outputs/Leather.jpg) · [Tailgate](outputs/Tailgate.jpg)

The X5 uses a separate animated tailgate, driver’s door and four wheel hubs, plus the game's right-hand-drive dashboard, working mirror and cargo area. The six parked cars use three additional models.

### Vehicle credits

Adapted from the following Sketchfab models under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The models are scaled, regrouped and optimised with modified materials and textures. The X5 also has custom controls, interior trim and animations.

- [BMW X5](https://sketchfab.com/3d-models/bmw-x5-f504f8723c5a468ebf0f594295dd75af) by luxorg
- [Audi A4 B5.5 Avant](https://sketchfab.com/3d-models/audi-a4-b55-avant-2f6aea1435bd4ad093146c019c8e0fb6) by Tomaso
- [Mini Cooper S](https://sketchfab.com/3d-models/mini-cooper-s-b262744901a04cda823f17289d1a4847) by cenobyte
- [Ford Focus ST (MK3)](https://sketchfab.com/3d-models/ford-focus-st-mk3-9a4b0859a3484e2ebfbc9eb54537b5eb) by Savelliy 07

The [source manifest](work/fleet/sources.json) includes Objaverse download URLs, authors, dates and SHA-256 checksums. The game uses the packed GLB directly. To regenerate it from the original files on macOS, run `mkdir -p carwork && node fleet/pack.mjs` in `work` after installing dependencies. This uses curl and sips and leaves the originals in carwork.

## Controls

Press **H** or **?** to pause and open the [controls guide](outputs/Guide.jpg). The gamepad button opens the same guide during walking and driving. Use **Escape** or **Resume game** to return. Touch controls show gestures instead of keyboard shortcuts. Push the stick fully to run. While driving, steer with the left thumb and use the pedals with the right.

![Selecting a product](outputs/ShoppingControls.jpg)

| Action | Control |
| --- | --- |
| Store map | Press M inside to expand the map. Click a department or drag the destination marker and release to walk there. Press Esc or select Stop to cancel. |
| Walk and look | Click the floor to walk or use WASD, hold the left mouse button and drag to turn, hold Shift to run or push the mobile stick fully forward. Baskets, bags and trolleys reduce top speed |
| Pick up a product | Click a nearby item or aim at it and press E. In third person the ring marks the selected product. Tap the product label to pick it up. |
| Return to the starting point on foot | R before payment. Keeps your items and realigns the trolley. |
| Take or return empty equipment at the entrance | Click the basket stack or a trolley, or press 1 for a basket or 2 for a trolley |
| Inspect basket, trolley or receipt | B |
| Return an unpaid item | Minus button in the basket |
| Start checkout | Approach the kiosks at the rear and press E |
| Scan a product | Click the item or press E for the next one |
| Pay | Pay by card, then click the reader or press E |
| Pack | Open a bag, then click items on the tray or press E for each one |
| Change bags | New bag, or open the next one after six items |
| Collect purchases | Take receipt, then Pick up bags |
| Leave | Walk along the centre aisle or use Walk to exit |
| Find your car | Walk to the black BMW X5 in bay 04, or select Walk to car |
| Load up | Press E to open the boot, E once per bag and E to close it |
| Get in and start | Press E for each prompt |
| Outdoor view | V switches between third and first person |
| Free drive | Press F outside with an empty basket for a practice drive. Press F again to resume at your previous spot with the same view and shopping equipment. |
| Drive | W accelerates, S brakes then reverses, A/D steer, Space brakes. E pauses and resumes during the mission. |
| Start over | Choose Shop again after parking inside the gold circle |

On a touch screen use the virtual stick and drag to look. Sound starts after user input and can be muted at any time. Leave or Escape cancels checkout before payment. Press B to read your receipt after collecting your bags. Close it with B, Escape or the × button. Opening the receipt while driving pauses the car. Choose Resume or press E to continue.

![Driving to the house](outputs/DriveHome.jpg)

Use either end of the high street to reach the residential road. The gold marker on the map shows your destination. Stop the SUV in the circle beside the orange front door. Delivery completes automatically.

## Outdoors

The entrance has a raised sign, a lit canopy and a landscaped forecourt. The trees are generated with [TreeGen Studio](https://samg-coder.github.io/ProcThreeTree/) and stored as compact meshes. See [credits](work/README.txt) and the [TreeGen licence](work/TreeLicense).

![Storefront](outputs/Storefront.jpg)

## Build

From the repository root, run:

```sh
cd work
npm ci
node build.cjs
```

The build writes the offline HTML and the matching GitHub Pages entry in docs/index.html. It embeds the scripts, graphics, hand mesh and sound into a single HTML file. For the end-to-end test, install Google Chrome and run `node smoke.cjs` in `work`. Set `CHROME_PATH` for a custom executable. See [project notes and credits](work/README.txt).

Run `node steeringtest.cjs` to check turns, reverse and pointer controls. Run `node blocktest.cjs` to drive the X5 around one, two and three blocks and return to Broadway. Run `node collisiontest.cjs` to check pedestrian movement against trees, cars, pedestrians and bicycles. Run `node gaittest.cjs` to check footstep timing.

Run `BULK=1 node smoke.cjs` to pick 15 items, return one, pay £23, load three bags and drive home. Run `node checkouttest.cjs` to exercise the checkout controls and mobile display. Run `node wheeltest.cjs` to test the trolley controls and wheel audio. Run `INTERRUPT=1 node smoke.cjs` to check practice driving with a trolley, cancelling a partial scan and reopening the receipt in the car. The default smoke test follows the west road. Run `RUN_ROUTE=east node smoke.cjs` to test the other route.

## Shop windows and street materials

The facade takes cues from the [West Ealing entrance](https://www.givefood.org.uk/needs/at/ealing/donationpoint/sainsburys-west-ealing/). The [Argos mark](https://commons.wikimedia.org/wiki/File:Argos_logo.svg) and other trademarks belong to their respective owners. Campaign artwork and prices are fictional.

[Poly Haven CC0](https://polyhaven.com/license) photography supplies the [street reflection](https://polyhaven.com/a/urban_street_03), [café](https://polyhaven.com/a/comfy_cafe), [decor shop](https://polyhaven.com/a/decor_shop), [gear store](https://polyhaven.com/a/gear_store), [brick](https://polyhaven.com/a/red_brick_03) and [paving](https://polyhaven.com/a/rectangular_paving). These panoramas represent other locations. The chilled doors reflect a cube map captured in the game at startup.

The game includes the processed images for offline play. See [the asset manifest](work/retail/assets.json) for checksums and optional regeneration steps.

[Exterior glazing](outputs/FrontPane.jpg) and [entrance glass from inside](outputs/InPane.jpg) use the cached directional shadow map plus soft frame shadows. [Chilled displays](outputs/CasePane.jpg) use local shading for handles and seals with separate shelf shadows that remain when [the glass slides open](outputs/ColdGlass.jpg). Nearby people cast approximate soft silhouettes.
