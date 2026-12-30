# How Grocery Run works

[Overview](README.md) · [Development and tests](CONTRIBUTING.md)

## From source to browser

[build.cjs](work/build.cjs) bundles [shop.js](work/shop.js) with esbuild, fills the [page template](work/page) and embeds styles, fonts, models, textures and audio. The browser opens a single file, [docs/index.html](docs/index.html).

A regular `outputs/` directory receives the same build under `Sainsburys.html`. When that path is a symbolic link, the builder skips the copy. Browser tests always use the Pages entry.

[Startup](work/startup.js) opens the menu before the game bundle runs. The progress bar counts completed loading stages, including asset preparation and the first rendered frame. The two play buttons stay unavailable until the scene is ready.

## Where to make changes

| Area | Source | Responsibility |
| --- | --- | --- |
| Runtime | [shop.js](work/shop.js) | Input, interaction priority, camera and frame updates |
| Shop floor | [hall.js](work/hall.js), [stock.js](work/stock.js), [signage.js](work/signage.js) | Aisles, stock and price tickets |
| Equipment | [hands.js](work/hands.js), [equipment.js](work/equipment.js) | Reaching, carrying and pushing |
| Wayfinding | [storemap.js](work/storemap.js), [collision.js](work/collision.js) | Route planning and collision checks |
| People | [people.js](work/people.js), [locals.js](work/locals.js), [service.js](work/service.js) | Pedestrians, greetings and the service desk |
| Checkout | [till.js](work/till.js), [checkoutDisplay.js](work/checkoutDisplay.js), [carriers.js](work/carriers.js) | Scanning, payment, receipt and bagging |
| Driving | [parking.js](work/parking.js), [vehicle.js](work/vehicle.js), [district.js](work/district.js) | Loading the car, driving and returning home |
| Automatic entrance | [entrance.js](work/entrance.js) | Sliding glass, safety sensors and passable door width |
| Street details | [streetDetails.js](work/streetDetails.js) | Road surfaces, signs, benches, plants and lighting |
| Atmosphere | [sky.js](work/sky.js), [seasons.js](work/seasons.js), [windows.js](work/windows.js) | Lighting, precipitation and glass |
| Sound | [sound.js](work/sound.js) | Playback, synthesis and volume controls |

## Trace one item

1. The picking logic in `shop.js` checks reach and visibility. The hand animation moves it from shelf to basket.
2. The basket holds the physical units. `purchaseLines` in `till.js` groups them for display. Prices stay in integer pence. Returning one unit restores that unit to its shelf.
3. The checkout scans units individually, then groups them on the receipt. Cancelling before payment must preserve the shopping list.
4. Paid items are packed into bags. The driving sequence tracks bags until the boot is loaded and the player can leave.

## Runtime state

The browser can store time and weather preferences under `grocery.sky` in local storage. Shopping progress belongs to the current session. A page reload starts a new trip. The card reader is simulated.

## Build hygiene

[Publication](work/tools/publish.cjs) stages changed outputs before replacing files. [Scratch management](work/tools/scratch.cjs) checks the run marker, host and process before reclaiming an abandoned directory. A failed test and an interrupted run are covered by the [cleanup tests](work/cleanup.test.cjs).
