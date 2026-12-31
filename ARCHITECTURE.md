# How Grocery Run works

[Overview](README.md) · [Development and tests](CONTRIBUTING.md)

## From source to browser

[index.html](index.html) links the styles and loads four classic scripts. The generated asset packs populate a temporary lookup table. [build.cjs](build.cjs) bundles the ES modules into the last script, which reads assets as needed. This keeps file-based loading compatible with offline use.

[Game](src/main.js) loads assets and hands them to [buildStore](src/shop.js). [StoreScene](src/StoreScene.js) owns the renderer, camera and lights. [buildWorld](src/world.js) assembles the shop and streets. [GameLoop](src/GameLoop.js) schedules frames and waits at the title screen until a mode is selected.

[Startup](src/startup.js) opens the menu before the game bundle runs. From disk, the progress bar counts completed loading stages, including asset preparation and the first rendered frame. On the published site it first follows the download of the asset packs, which [site.cjs](tools/site.cjs) writes as raw bytes. The two play buttons stay unavailable until the scene is ready.

## Where to make changes

| Area | Source | Responsibility |
| --- | --- | --- |
| Runtime | [shop.js](src/shop.js) | Input, interaction priority, camera and frame updates |
| Shop floor | [hall.js](src/hall.js), [stock.js](src/stock.js), [signage.js](src/signage.js) | Aisles, stock and price tickets |
| Shelves and packs | [planogram.js](src/planogram.js), [shelving.js](src/shelving.js), [shots.js](src/shots.js), [packshots.js](src/packshots.js) | What stands where, gaps and facings, measured packs |
| Market Hall | [foodHall.js](src/foodHall.js), [clothesHall.js](src/clothesHall.js), [hallStaff.js](src/hallStaff.js), [hallBounds.js](src/hallBounds.js) | Counters, clothing, homeware, staff and boundaries |
| Shop interiors | [shopRooms.js](src/shopRooms.js), [shopWindows.js](src/shopWindows.js), [shopPeople.js](src/shopPeople.js), [roomLight.js](src/roomLight.js) | Furnished rooms behind the glass, shared staff and guests, indoor light |
| Equipment | [hands.js](src/hands.js), [equipment.js](src/equipment.js), [basket.js](src/basket.js) | Reaching, carrying and pushing |
| First-person body | [arms.js](src/arms.js), [driver.js](src/driver.js) | Arm bending, finger grip and the seated driver |
| Modelling helpers | [forms.js](src/forms.js) | Shared finishes, rounded boxes, tubes and merged parts |
| Wayfinding | [storemap.js](src/storemap.js), [collision.js](src/collision.js) | Route planning and collision checks |
| People | [people.js](src/people.js), [locals.js](src/locals.js), [service.js](src/service.js) | Pedestrians, greetings and the service desk |
| Characters | [figures.js](src/figures.js), [avatar.js](src/avatar.js) | Unpacking the crowd, walking clips and arm poses |
| Checkout | [till.js](src/till.js), [checkoutDisplay.js](src/checkoutDisplay.js), [carriers.js](src/carriers.js) | Scanning, payment, receipt and bagging |
| Walking and traffic | [collision.js](src/collision.js), [streetLife.js](src/streetLife.js), [pedestrianRoutes.js](src/pedestrianRoutes.js) | Static clearance, moving bodies, traffic and pedestrian itineraries |
| Upper floor | [upstairs.js](src/upstairs.js), [spiral.js](src/spiral.js), [library.js](src/library.js), [radio.js](src/radio.js), [television.js](src/television.js) | Bedroom, dressing room, study, balcony, stairs, library and media |
| Bathrooms and comfort | [bathrooms.js](src/bathrooms.js), [comfort.js](src/comfort.js), [cookware.js](src/cookware.js), [fridge.js](src/fridge.js) | Both bathrooms, air conditioning, radiators, the pan and its dishes, groceries |
| Car park | [carPark.js](src/carPark.js), [carParkSite.js](src/carParkSite.js), [traffic.js](src/traffic.js) | Bays, round trips, right of way and the site itself |
| No. 18 | [home.js](src/home.js), [apartmentModel.js](src/apartmentModel.js) | Stairwell, apartment scene, furniture boundaries and session cupboard |
| Bus 14 | [busRoute.js](src/busRoute.js), [transit.js](src/transit.js), [busModel.js](src/busModel.js) | Loop geometry and collision checks, stops and passengers, moving Routemaster and upper deck |
| Neighbourhood | [extensions.js](src/extensions.js), [westPark.js](src/westPark.js), [ducks.js](src/ducks.js), [civic.js](src/civic.js), [highStreet.js](src/highStreet.js), [pontMews.js](src/pontMews.js) | Pedestrian streets, gardens, civic buildings and courtyards |
| Landmarks | [landmarks.js](src/landmarks.js), [frenchCourt.js](src/frenchCourt.js), [postal.js](src/postal.js) | Bank, post office, hotel, cinema, courtyard and postman |
| Walking map | [walks.js](src/walks.js), [areaMap.js](src/areaMap.js), [storemap.js](src/storemap.js), [tubeRide.js](src/tubeRide.js) | Destination pins, routing and train journey |
| Driving | [parking.js](src/parking.js), [vehicle.js](src/vehicle.js), [district.js](src/district.js) | Loading the car, driving and returning home |
| Car models | [motors.js](src/motors.js), [cabin.js](src/cabin.js), [upholstery.js](src/upholstery.js) | Parked cars, paint and plates, X5 interior and its materials |
| Store front | [outside.js](src/outside.js), [displays.js](src/displays.js) | Sign, canopy, brickwork and posters |
| Automatic entrance | [entrance.js](src/entrance.js) | Sliding glass, safety sensors and passable door width |
| Street details | [streetDetails.js](src/streetDetails.js) | Road surfaces, signs, benches, plants and lighting |
| Atmosphere | [sky.js](src/sky.js), [seasons.js](src/seasons.js), [windows.js](src/windows.js) | Lighting, precipitation and glass |
| Sound | [sound.js](src/sound.js), [ambience.js](src/ambience.js) | Playback, recordings, synthesis and volume controls |
| Memory and loading | [release.js](src/release.js), [warmUp.js](src/warmUp.js) | Frees texture originals after upload. Use `keep(map)` for a canvas that is redrawn. Builds shaders in small steps before a place is first shown |

## Trace one item

1. [Shelf](src/Shelf.js) uses a raycaster to find the visible item and updates its mesh instances. The hand animation moves it from shelf to basket.
2. [ShoppingCart](src/ShoppingCart.js) tracks physical units. [CartView](src/CartView.js) displays groups by product name and price. Prices stay in integer pence. Returning one unit restores that unit to its shelf.
3. The checkout scans units individually, then groups them on the receipt. Cancelling before payment must preserve the shopping list.
4. Paid items are packed into bags. The driving sequence tracks bags until the boot is loaded and the player can leave.

## Runtime state

The browser can store time and weather preferences under `grocery.sky` in local storage. Shopping progress belongs to the current session. A page reload starts a new trip. The card reader is simulated.

## Build hygiene

[Publication](tools/publish.cjs) stages changed outputs before replacing files. [Scratch management](tools/scratch.cjs) checks the run marker, host and process before reclaiming an abandoned directory. A failed test and an interrupted run are covered by the [cleanup tests](tests/cleanup.test.js).
