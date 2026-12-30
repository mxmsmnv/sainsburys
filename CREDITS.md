# Credits and asset sources

[Project overview](README.md) · [Contributing](CONTRIBUTING.md)

**Grocery Run** was created by [Maxim Semenov](https://github.com/mxmsmnv). This independent project is inspired by the [West Ealing Superstore](https://stores.sainsburys.co.uk/0040/west-ealing), Melbourne Avenue, London W13 9BZ. Store branding, packaging and vehicle marks belong to their respective owners.

## Store and neighbourhood

The [West Ealing store walk-through](https://www.youtube.com/watch?v=7-gR8LvsU3w) informed the entrance gates, customer service counter, fresh produce displays, ceiling lights, price rails and refrigerated cases. The floor plan is approximate. There are 57 product types. The front panels of 17 real products use catalogue photographs from British Essentials. The remaining range includes 36 generated designs and four types of loose fruit. See the [photograph credits and original URLs](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/packs/sources.json). The photographs and trademarks belong to their respective owners. The artwork on the sides and backs is simulated. Small print, promotions and prices are illustrative. The shelf price is the amount charged in the simulation.

The [entrance](https://www.givefood.org.uk/needs/at/ealing/donationpoint/sainsburys-west-ealing/), [Sainsbury’s wordmark](https://commons.wikimedia.org/wiki/File:Sainsbury%27s_Logo.svg) and [Argos mark](https://commons.wikimedia.org/wiki/File:Argos_logo.svg) informed the shopfront. The locations draw on the [store listing](https://stores.sainsburys.co.uk/0040/west-ealing), [Ealing Council site plan](https://ealing.moderngov.co.uk/documents/s12021/LocalPlanReg19Chapter4EalingTownPlansandDevelopmentSites.pdf#page=48) and [Broadway planning report](https://ealing.moderngov.co.uk/Data/Planning%20Committee/201408131900/Agenda/06%20-%2067-75%20Broadway%20West%20Ealing%20W13%209BP.pdf#page=13).

## People and hands

The published game uses Eric Rigged 001 by [Renderpeople](https://renderpeople.com/free-3d-people/) for the player. The character is integrated for gameplay only and is subject to [Renderpeople’s terms](https://renderpeople.com/general-terms-and-conditions/). The locomotion clips, shared skeleton and fallback player use [Casual Walker v1 by tevy](https://tevy.dev/models/casual-walker) (CC0 1.0).

The pedestrians, cyclists, children, customers and shop staff use 18 characters from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), copyright 2020 Microsoft, under the MIT licence. The meshes are rebound to the Casual Walker skeleton, their textures are resized and recompressed, and staff clothing is recoloured in the game. The packed copy is `assets/people/crowd.gz`.

Earlier versions used [Hiker](https://tevy.dev/models/hiker), [Dog Walker](https://tevy.dev/models/dog-walker) and [Cyclist](https://tevy.dev/models/cyclist) by tevy, CC0 1.0. Their GLBs remain in `assets/` but are no longer part of the build. See [walker preparation](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/prepareWalker.cjs) for conversion details.

The hand model adapts the [WebXR generic hand](https://github.com/immersive-web/webxr-input-profiles/tree/main/packages/assets/profiles/generic-hand), copyright 2019 Amazon, under the [MIT licence](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/HandLicense).

## Vehicles

Adapted from the following Sketchfab models under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The models are scaled, regrouped and optimised with modified materials and textures. The X5 also has a custom cabin, controls and animations.

- [BMW X5](https://sketchfab.com/3d-models/bmw-x5-f504f8723c5a468ebf0f594295dd75af) by luxorg
- [Audi A4 B5.5 Avant](https://sketchfab.com/3d-models/audi-a4-b55-avant-2f6aea1435bd4ad093146c019c8e0fb6) by Tomaso
- [Ford Focus ST (MK3)](https://sketchfab.com/3d-models/ford-focus-st-mk3-9a4b0859a3484e2ebfbc9eb54537b5eb) by Savelliy 07
- [Generic passenger car pack](https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5) by comrade1280, used for the compact, hatchback and minivan. The saloon is packed but not placed in the game

The [source manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/fleet/sources.json) covers the BMW, Audi and Ford and includes Objaverse download URLs, authors, dates and SHA-256 checksums. The game uses the packed GLBs directly.

## Environment

Trees were generated with [TreeGen Studio](https://samg-coder.github.io/ProcThreeTree/) by SamG-Coder and contributors. See the [licence](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/TreeLicense).

[Poly Haven CC0](https://polyhaven.com/license) photography supplies the [street reflection](https://polyhaven.com/a/urban_street_03), [café](https://polyhaven.com/a/comfy_cafe), [decor shop](https://polyhaven.com/a/decor_shop), [gear store](https://polyhaven.com/a/gear_store), [brick](https://polyhaven.com/a/red_brick_03) and [paving](https://polyhaven.com/a/rectangular_paving). These panoramas represent other locations. The chilled doors reflect a cube map captured in the game at startup.

The sky and exterior glass use five CC0 panoramas from Poly Haven. [Qwantani Dawn](https://polyhaven.com/a/qwantani_dawn_puresky) gives way to [Kloofendal clouds](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) with stronger [overcast](https://polyhaven.com/a/kloofendal_overcast_puresky) in winter. [Belfast Sunset](https://polyhaven.com/a/belfast_sunset_puresky) fades into [Qwantani Night](https://polyhaven.com/a/qwantani_night_puresky). The [sky manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/retail/sky.json) and [street asset manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/retail/assets.json) record source files and checksums.

Additional [Poly Haven](https://polyhaven.com/license) materials include [terrazzo](https://polyhaven.com/a/terrazzo_tiles) by Amal Kumar, [plaster](https://polyhaven.com/a/white_plaster_02) by Rob Tuytel, [timber](https://polyhaven.com/a/wood_table_001) by Dimitrios Savva and Rico Cilliers, [concrete](https://polyhaven.com/a/smooth_concrete_floor) and [asphalt](https://polyhaven.com/a/clean_asphalt) by Dimitrios Savva, [brickwork](https://polyhaven.com/a/brick_wall_001) by Dimitrios Savva and Rob Tuytel and [Urban Street 01](https://polyhaven.com/a/urban_street_01) by Andreas Mischok.

## Interface and sound

The interface follows the [Luna guidelines](https://dev.luna.js-devops.co.uk/guidelines) for Sainsbury’s orange, grey surfaces, rectangular buttons, type hierarchy and focus states. Menus, controls and interactive screens use [Mona Sans](https://github.com/github/mona-sans) under the SIL Open Font License. Store signs and product artwork keep their local Mary Ann and bundled Nunito fonts. The wordmark reuses the storefront vector. Controls use [Remix Icon](https://remixicon.com/) 4.9.1 by Remix Design under the Remix Icon License v1.0, with custom boot and pedal symbols.

The checkout prompts, bag, receipt, footstep, door and vehicle sounds were generated with Sound. The game mixes them with effects synthesised using Web Audio.

## Software and notices

The game uses [Three.js](https://threejs.org/), [Meshoptimizer](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/MeshoptLicense) and [Mona Sans](LICENSES.txt). See [LICENSES.txt](LICENSES.txt) for bundled notices. Manifest links above point to the source repository. Check the licence for each asset before reusing it. Keep private character files out of shared repositories.
