Sainsbury’s | Interactive Three.js shop
Open docs/index.html from the project root in a browser with WebGL 2. No server or network connection is required.
WASD to walk, Shift to move faster, move the mouse to look (Esc for the cursor, Q to resume), E or click to pick up, B to inspect the basket, R to return to the entrance. Touch devices can walk with the left stick, swipe to look with the right thumb and tap a product.
During the 2.46 second pickup the view stays fixed until your hand releases the item.
The 3D basket displays the latest six products. Its list tracks every purchase.
Use the minus button to return an item to the shelf. Checkout is simulated. Shop again resets the shelves after driving away.

For a fresh installation run npm ci inside work, then npm run build. The main output is ../docs/index.html. See ../CONTRIBUTING.md for details.
Three.js (MIT). Hand mesh adapted from the WebXR Input Profiles generic-hand right.glb, MIT, copyright 2019 Amazon. See HandLicense.
https://github.com/immersive-web/webxr-input-profiles/tree/main/packages/assets/profiles/generic-hand
The fictional layout, illustrations and sample prices are for this interactive demonstration only.
Visual references
https://www.youtube.com/watch?v=7-gR8LvsU3w
https://www.thegrocer.co.uk/the-grocer-33/sainsburys-staff-impress-this-week-in-peaceful-and-calm-store/656341.article
https://corporate.sainsburys.co.uk/news/press-releases/new-fresh-taste-for-sainsbury-s-hempstead-valley-store/

Self checkout
Use Find self checkout in the basket to display a direction and distance. Follow the central aisle to one of the three card-only kiosks at the back.
Press E to set down the basket. Click products in the basket in any order, or press E once per product. The hand takes the item across the scanner and places it on the right. After scanning everything, choose Pay by card, then click the reader or press E to tap a virtual card. Open a bag, pack each item, take the printed receipt, then lift the bags. Walk down the aisle and through the exit.
Leave or Esc before payment restores the unscanned basket. Payments are simulated. No personal information is required.
Use Sound on/off to mute the prompts and effects. Original English voice prompts generated with Sound. Effects synthesised with Web Audio.
The 3D bagging tray displays up to 12 recent items. The running total and digital receipt include every scanned product.

Packing and departure
Use New bag to split purchases or fill each bag with six items. B opens the receipt while carrying bags. Walk to exit follows the centre aisle automatically. Manual walking cancels it. Find your vehicle in bay 04 after leaving.
The hand view shows a maximum of four shopping bags. All purchases remain recorded on the receipt.
Original bag, receipt, footstep and door effects generated with Sound and layered with Web Audio.

Car park
Walk to the rear of the black BMW X5 or select Walk to car. Use E or the orange action button at each stage. Open the boot, load one bag at a time, close the boot, get in, start the engine and drive away.
Use W to accelerate, A and D to steer, S to reverse and Space to brake. Stop at the gold marker outside No. 18. E pauses the delivery drive. F starts or ends a practice drive outside before shopping. V toggles the outdoor walking camera. Touch controls are also available.
Nine bags fit in the visible cargo area. Additional bags are tracked and reuse the display slots.
Vehicle sounds generated with Sound and mixed with procedural engine audio in Web Audio.

Photographic materials
The following 1K files are embedded in the offline build under CC0 (https://polyhaven.com/license).
Terrazzo tiles, colour and roughness — Amal Kumar, https://polyhaven.com/a/terrazzo_tiles
White plaster 02 — Rob Tuytel, https://polyhaven.com/a/white_plaster_02
Wood table 001 — Dimitrios Savva and Rico Cilliers, https://polyhaven.com/a/wood_table_001
Smooth concrete floor — Dimitrios Savva, https://polyhaven.com/a/smooth_concrete_floor
Clean asphalt — Dimitrios Savva, https://polyhaven.com/a/clean_asphalt
Urban street 01, London HDR panorama for window reflections — Andreas Mischok, https://polyhaven.com/a/urban_street_01
The scene uses adjusted colours and scale. These materials are not scans of the specific branch.

Outdoor environment
The baked trees use the MIT-licensed TreeGen Studio v2.33.0 by SamG-Coder and contributors (see TreeLicense).
https://samg-coder.github.io/ProcThreeTree/
Optional regeneration from work/ with the locked Three.js dependency installed: download https://github.com/SamG-Coder/ProcThreeTree/releases/download/v2.33.0/threejs-tree-gen-2.33.0.tgz, unpack it under grove/ so grove/package/src/index.js exists, and run node bakeTrees.mjs. The regular build uses trees.gz.
The sky and masonry are CC0 assets from Poly Haven.
https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky — Greg Zaal and Jarod Guest
https://polyhaven.com/a/brick_wall_001 — Dimitrios Savva and Rob Tuytel
Sainsbury's wordmark from https://commons.wikimedia.org/wiki/File:Sainsbury%27s_Logo.svg. Trademarks belong to their owners. Unofficial simulation.

Inside the store, press M to expand the map. Click the floor or a department, or drag on the map and release to walk there. Press Esc or select Stop to cancel.
