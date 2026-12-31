# Credits and asset sources

[Project overview](README.md) · [Contributing](CONTRIBUTING.md)

**Grocery Run** was created by [Maxim Semenov](https://github.com/mxmsmnv). The original supermarket interior was inspired by the [West Ealing Superstore](https://stores.sainsburys.co.uk/0040/west-ealing), Melbourne Avenue, London W13 9BZ. Store branding, packaging and vehicle marks belong to their respective owners.

## Store and neighbourhood

The Knightsbridge district and its supermarket are fictional. The [Harrods evening panorama](https://www.360cities.net/en/image/harrods-and-topshop-night-london-uk) and [Hans Place street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4972,-0.1612&heading=90) informed the façades, lighting and garden railings. No imagery from either view is bundled in the game.

The [New Routemaster](https://factory.railisland.com/model/proc-vehicle-new-routemaster/) by Rail Island is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The game uses a compressed GLB export with the doors facing the kerb, custom route displays and reflective materials.

The [West Ealing store walk-through](https://www.youtube.com/watch?v=7-gR8LvsU3w) informed the entrance gates, customer service counter, fresh produce displays, ceiling lights, price rails and refrigerated cases. The floor plan is approximate. There are 99 grocery products. British Essentials catalogue photographs supply the front panels for 59 products. The [new packshot manifest](assets/packs/range-sources.json) documents 42 additional products, with source URLs, checksums and conversion steps. The remaining range includes 36 generated designs and four types of loose fruit. See the [original 17 photograph credits and URLs](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/packs/sources.json). The photographs and trademarks belong to their respective owners. The artwork on the sides and backs is simulated. Small print, promotions and prices are illustrative. The shelf price is the amount charged in the simulation.

The [entrance](https://www.givefood.org.uk/needs/at/ealing/donationpoint/sainsburys-west-ealing/), [Sainsbury’s wordmark](https://commons.wikimedia.org/wiki/File:Sainsbury%27s_Logo.svg) and [Argos mark](https://commons.wikimedia.org/wiki/File:Argos_logo.svg) informed the shopfront. The locations draw on the [store listing](https://stores.sainsburys.co.uk/0040/west-ealing), [Ealing Council site plan](https://ealing.moderngov.co.uk/documents/s12021/LocalPlanReg19Chapter4EalingTownPlansandDevelopmentSites.pdf#page=48) and [Broadway planning report](https://ealing.moderngov.co.uk/Data/Planning%20Committee/201408131900/Agenda/06%20-%2067-75%20Broadway%20West%20Ealing%20W13%209BP.pdf#page=13).

## People and hands

The locomotion clips and shared skeleton use [Casual Walker v1 by tevy](https://tevy.dev/models/casual-walker) (CC0 1.0).

The player, pedestrians, cyclists, children, customers and shop staff use 18 characters from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), copyright 2020 Microsoft, under the MIT licence. The meshes are rebound to the Casual Walker skeleton, their textures are resized and recompressed, and staff clothing is recoloured in the game. The packed copy is `assets/people/crowd.gz`.

The hand model adapts the [WebXR generic hand](https://github.com/immersive-web/webxr-input-profiles/tree/main/packages/assets/profiles/generic-hand), copyright 2019 Amazon, under the [MIT licence](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/HandLicense).

## Vehicles

Adapted from the following Sketchfab models under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The models are scaled, regrouped and optimised with modified materials and textures. The X5 also has a custom cabin, controls and animations.

- [BMW X5](https://sketchfab.com/3d-models/bmw-x5-f504f8723c5a468ebf0f594295dd75af) by luxorg
- [Audi A4 B5.5 Avant](https://sketchfab.com/3d-models/audi-a4-b55-avant-2f6aea1435bd4ad093146c019c8e0fb6) by Tomaso
- [Ford Focus ST (MK3)](https://sketchfab.com/3d-models/ford-focus-st-mk3-9a4b0859a3484e2ebfbc9eb54537b5eb) by Savelliy 07
- [Generic passenger car pack](https://sketchfab.com/3d-models/20f9af9b8a404d5cb022ac6fe87f21f5) by comrade1280, used for the compact, hatchback and minivan

The [source manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/fleet/sources.json) covers the BMW, Audi and Ford and includes Objaverse download URLs, authors, dates and SHA-256 checksums. The game uses the packed GLBs directly.

The drinks display uses the [Coca-Cola wordmark](https://commons.wikimedia.org/wiki/File:Coca-Cola_logo.svg). Coca-Cola is a trademark of The Coca-Cola Company.

## Environment

The entrance planters use [Gazania](https://polyhaven.com/a/flower_gazania) from Poly Haven (CC0), with local compressed geometry and WebP textures.

Trees were generated with [TreeGen Studio](https://samg-coder.github.io/ProcThreeTree/) by SamG-Coder and contributors. See the [licence](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/TreeLicense).

[Poly Haven CC0](https://polyhaven.com/license) photography supplies the [street reflection](https://polyhaven.com/a/urban_street_03), [café](https://polyhaven.com/a/comfy_cafe), [decor shop](https://polyhaven.com/a/decor_shop), [gear store](https://polyhaven.com/a/gear_store), [brick](https://polyhaven.com/a/red_brick_03) and [paving](https://polyhaven.com/a/rectangular_paving). These panoramas represent other locations. The chilled doors use an existing shop panorama on mobile and a cube map captured in the game at startup on desktop.

The sky and exterior glass use five CC0 panoramas from Poly Haven. [Qwantani Dawn](https://polyhaven.com/a/qwantani_dawn_puresky) gives way to [Kloppenheim 03](https://polyhaven.com/a/kloppenheim_03_puresky) with stronger [overcast](https://polyhaven.com/a/kloofendal_overcast_puresky) in winter. [Belfast Sunset](https://polyhaven.com/a/belfast_sunset_puresky) fades into [Qwantani Night](https://polyhaven.com/a/qwantani_night_puresky). The [sky manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/retail/sky.json) and [street asset manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/retail/assets.json) record source files and checksums.

Additional [Poly Haven](https://polyhaven.com/license) materials include [terrazzo](https://polyhaven.com/a/terrazzo_tiles) by Amal Kumar, [plaster](https://polyhaven.com/a/white_plaster_02) by Rob Tuytel, [timber](https://polyhaven.com/a/wood_table_001) by Dimitrios Savva and Rico Cilliers, [concrete](https://polyhaven.com/a/smooth_concrete_floor) and [asphalt](https://polyhaven.com/a/clean_asphalt) by Dimitrios Savva, [brickwork](https://polyhaven.com/a/brick_wall_001) by Dimitrios Savva and Rob Tuytel and [Urban Street 01](https://polyhaven.com/a/urban_street_01) by Andreas Mischok.

The high street bakery windows use the [kernelCAD bakery display case](https://kernelcad.com/catalog/retail-store/bakery-display-case/) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The game fits the counter to each window and separates its glass from the stocked trays.

## Interface and sound

The opening screen uses a photorealistic image generated with OpenAI ImageGen from the supplied London artwork. The street layout is fictional.

The interface follows Sainsbury’s published [Luna guidance](https://dev.luna.js-devops.co.uk/guidelines) for brand and monochrome colours, 2px and 4px corners, spacing, 48px targets and button emphasis. Labels use Arial. Headings, store signs, checkout screens and the car display use [Nunito](https://github.com/googlefonts/nunito) under the SIL Open Font License in place of the Mary Ann brand font. Signs use a local copy of Mary Ann when one is installed. The wordmark reuses the storefront vector. Controls use [Remix Icon](https://remixicon.com/) 4.9.1 by Remix Design under the Remix Icon License v1.0, with custom boot and pedal symbols.

The checkout prompts, bag, receipt, footstep, door and vehicle sounds were generated with Sound. The game mixes them with effects synthesised using Web Audio.

## Software and notices

The game uses [Three.js](https://threejs.org/), [Meshoptimizer](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/MeshoptLicense) and [Nunito](LICENSES.txt). See [LICENSES.txt](LICENSES.txt) for bundled notices. Manifest links above point to the source repository. Check the licence for each asset before reusing it. Keep private character files out of shared repositories.

[Inter Variable](https://rsms.me/inter/) by the Inter Project Authors, SIL Open Font License 1.1.

## District assets

See [map and LiDAR attribution](GEODATA.md) and [vehicle authors and adaptations](CAR_CREDITS.md).
