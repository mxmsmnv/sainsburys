# Credits and asset sources

[Project overview](README.md) · [Contributing](CONTRIBUTING.md)

**Grocery Run** was created by [Maxim Semenov](https://github.com/mxmsmnv). The original supermarket interior was inspired by the [West Ealing Superstore](https://stores.sainsburys.co.uk/0040/west-ealing), Melbourne Avenue, London W13 9BZ. Store branding, packaging and vehicle marks belong to their respective owners.

## Store and neighbourhood

The Knightsbridge district and its supermarket are fictional. The [Harrods evening panorama](https://www.360cities.net/en/image/harrods-and-topshop-night-london-uk) and [Hans Place street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4972,-0.1612&heading=90) informed the façades, lighting and garden railings. No imagery from either view is bundled in the game.

The [New Routemaster](https://factory.railisland.com/model/proc-vehicle-new-routemaster/) by Rail Island is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The game uses a compressed GLB export with the doors facing the kerb, custom route displays and reflective materials.

The [West Ealing store walk-through](https://www.youtube.com/watch?v=7-gR8LvsU3w) informed the entrance gates, customer service counter, fresh produce displays, ceiling lights, price rails and refrigerated cases. The floor plan is approximate. British Essentials catalogue photographs supply the pack fronts. The [new packshot manifest](assets/packs/range-sources.json) documents 42 products and the [shelf manifest](assets/packs/shelf-sources.json) documents the 122 packs that fill the aisles, with source URLs and conversion steps. The range also includes 36 generated designs and four types of loose fruit. See the [original 17 photograph credits and URLs](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/packs/sources.json). The photographs and trademarks belong to their respective owners. The artwork on the sides and backs is simulated. Small print, promotions and prices are illustrative. The shelf price is the amount charged in the simulation.

The [entrance](https://www.givefood.org.uk/needs/at/ealing/donationpoint/sainsburys-west-ealing/), [Sainsbury’s wordmark](https://commons.wikimedia.org/wiki/File:Sainsbury%27s_Logo.svg) and [Argos mark](https://commons.wikimedia.org/wiki/File:Argos_logo.svg) informed the shopfront. The locations draw on the [store listing](https://stores.sainsburys.co.uk/0040/west-ealing), [Ealing Council site plan](https://ealing.moderngov.co.uk/documents/s12021/LocalPlanReg19Chapter4EalingTownPlansandDevelopmentSites.pdf#page=48) and [Broadway planning report](https://ealing.moderngov.co.uk/Data/Planning%20Committee/201408131900/Agenda/06%20-%2067-75%20Broadway%20West%20Ealing%20W13%209BP.pdf#page=13).

## People and hands

The locomotion clips and shared skeleton use [Casual Walker v1 by tevy](https://tevy.dev/models/casual-walker) (CC0 1.0).

The player, pedestrians, cyclists, passengers, customers and shop staff use adults from [VALID](https://github.com/xrtlab/Validated-Avatar-Library-for-Inclusion-and-Diversity---VALID), the Validated Avatar Library for Inclusion and Diversity, copyright (c) 2022 Tiffany Do, under the MIT licence. See Do, Zelenty, Gonzalez-Franco and McMahan, “VALID: a perceptually validated Virtual Avatar Library for Inclusion and Diversity”, Frontiers in Virtual Reality, 2023, [doi:10.3389/frvir.2023.1248915](https://doi.org/10.3389/frvir.2023.1248915). The game adapts the [GLB conversion](https://github.com/c-frame/valid-avatars-glb/tree/c4719df7a2b60a96cc7f56d67e247674b68c4ea7) by c-frame (MIT).

Three children come from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), copyright 2020 Microsoft, under the MIT licence. All meshes are rebound to the Casual Walker skeleton, their textures are resized and recompressed, and staff clothing is recoloured in the game. The packed copy is `assets/people/crowd.gz`.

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

Trees were generated with [TreeGen Studio](https://samg-coder.github.io/ProcThreeTree/) (ProcThreeTree 2.33.1, commit 0a246af, MIT) by SamG-Coder and contributors. See the [licence](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/TreeLicense).

[Poly Haven CC0](https://polyhaven.com/license) photography supplies the [street reflection](https://polyhaven.com/a/urban_street_03), [decor shop](https://polyhaven.com/a/decor_shop) and [paving](https://polyhaven.com/a/rectangular_paving). These panoramas represent other locations. The rooms behind the shop windows are modelled in the game. The chilled doors use an existing shop panorama on mobile and a cube map captured in the game at startup on desktop.

The sky and exterior glass use five CC0 panoramas from Poly Haven. [Qwantani Dawn](https://polyhaven.com/a/qwantani_dawn_puresky) gives way to [Kloppenheim 03](https://polyhaven.com/a/kloppenheim_03_puresky) with stronger [overcast](https://polyhaven.com/a/kloofendal_overcast_puresky) in winter. [Belfast Sunset](https://polyhaven.com/a/belfast_sunset_puresky) fades into [Qwantani Night](https://polyhaven.com/a/qwantani_night_puresky). The [sky manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/retail/sky.json) and [street asset manifest](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/retail/assets.json) record source files and checksums.

Additional [Poly Haven](https://polyhaven.com/license) materials include [terrazzo](https://polyhaven.com/a/terrazzo_tiles) by Amal Kumar, [plaster](https://polyhaven.com/a/white_plaster_02) by Rob Tuytel, [timber](https://polyhaven.com/a/wood_table_001) by Dimitrios Savva and Rico Cilliers, [concrete](https://polyhaven.com/a/smooth_concrete_floor) and [asphalt](https://polyhaven.com/a/clean_asphalt) by Dimitrios Savva, and [Urban Street 01](https://polyhaven.com/a/urban_street_01) by Andreas Mischok.

The façades, roofs and lawns use further Poly Haven scans under CC0: [brick_wall_10](https://polyhaven.com/a/brick_wall_10), [red_brick](https://polyhaven.com/a/red_brick), [yellow_brick](https://polyhaven.com/a/yellow_brick), [large_sandstone_blocks](https://polyhaven.com/a/large_sandstone_blocks), [white_stucco](https://polyhaven.com/a/white_stucco), [roof_slates_02](https://polyhaven.com/a/roof_slates_02) and [leafy_grass](https://polyhaven.com/a/leafy_grass). Some of the furniture, plants, tableware, baskets, fruit, cakes and pastries in the flat, the shop and the bakery are Poly Haven models, also CC0.

The high street bakery windows use the [kernelCAD bakery display case](https://kernelcad.com/catalog/retail-store/bakery-display-case/) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The game fits the counter to each window and separates its glass from the stocked trays.

## Home, food and appliances

The following Sketchfab models, distributed through [Objaverse](https://huggingface.co/datasets/allenai/objaverse), are licensed under [Creative Commons Attribution](https://creativecommons.org/licenses/by/4.0/). They were scaled, simplified, recompressed and given game materials. The creators do not endorse this game.

Furniture and toys in the flat:

| Original | Creator |
| --- | --- |
| [Mid-Century Modern Chair](https://sketchfab.com/3d-models/afc4b601ed2d434982959be87526909f) | rcaicedo |
| [Poliform_Bed](https://sketchfab.com/3d-models/16070c2e6faa405391ab7ada8bb0aed6) | lex_ram |
| [Couch](https://sketchfab.com/3d-models/c48637d694b04666b93f892dfdc30cdc) | jeandiz |
| [Denim Whale Plush](https://sketchfab.com/3d-models/e099fdc80c954e44b784d9b9127ec4fc) | mattyu |
| [Rocking Horse](https://sketchfab.com/3d-models/cef5f4c0aece4e8f8d670c0f27114d69) | mervemacit |
| [My Edited 3D Scan - Tutorial](https://sketchfab.com/3d-models/328852a55f8a4fd88b7d7b459962e559) | nebulousflynn |
| [Wooden Train Toy](https://sketchfab.com/3d-models/3078ed18f3c444f3aadb9f7b48f1e1b5) | mattyu |
| [Prop Globe](https://sketchfab.com/3d-models/acbc64addc98410582d1f631dd9b6d5f) | RosbergenDesigns |
| [teddy_bear](https://sketchfab.com/3d-models/459ce5b99da947438d3ea11d7c0d4225) | colinethille |

Kitchen and laundry appliances:

| Original | Creator |
| --- | --- |
| [Washing Machine (new)](https://sketchfab.com/3d-models/82c91049303f4664a56cc0eaffa8d662) | bulgakov |
| [Dishwasher](https://sketchfab.com/3d-models/dbd9076c131f4d63b7b39490c560c173) | phoriakevin |
| [Refrigerator](https://sketchfab.com/3d-models/38a739d5361547b7b8b7d87ab73c9fa3) | patrakeevasveta |
| [Oven No.1](https://sketchfab.com/3d-models/be59c580bda64e63bd9e8520f431be55) | lutzwesterfeld |
| [Induction Stove No.1](https://sketchfab.com/3d-models/336d3327c28e4a1b905ea74f1e0b5a4b) | lutzwesterfeld |
| [Kitchen Hood Model 3D fbx](https://sketchfab.com/3d-models/0be84630c8e84508926c5922c541e1ce) | piotr.suchecki |
| [Water Kettle](https://sketchfab.com/3d-models/7075f67e22524936ad00939c0ef939ed) | AmarthGul |
| [Toaster](https://sketchfab.com/3d-models/0dd620043178479db6752ab103b1e04e) | temp0.crazy |
| [Microwave Oven](https://sketchfab.com/3d-models/3421e492257f40959859104f46128304) | Mustafa97 |

Bathrooms, air conditioning, the stairs from the street, and the food in the fridge and the pan:

| Model | Creator |
| --- | --- |
| [Toilet Suite Kohler Reach 5233A-0](https://sketchfab.com/3d-models/9ca4dbaced804954922d34d3b31dd6d7) | markstead |
| [Classic Bathtub](https://sketchfab.com/3d-models/7427e2c0c32c44b89deb058f6583742a) | renderartestudio |
| [Shower (middlepoly)](https://sketchfab.com/3d-models/c1278c38a0d345219ad3e04ad2fe0007) | knorke |
| [FREE Shower Tray, 90cm x 90cm](https://sketchfab.com/3d-models/a055f0ffe03d4a1e822e6f52fe79c49d) | marcin_malcherek |
| [Bathroom Sink](https://sketchfab.com/3d-models/894b6b2178ee4473aa3b3b8c72206c95) | Ali_Army107 |
| [Ge3d Mod01a - wash basin](https://sketchfab.com/3d-models/796d74f06af34ced92f2085f660c17b7) | vcbh |
| [Misturador Duplo Comando St. Claire - B02004G](https://sketchfab.com/3d-models/04b89268d6534b329d4abcfdf6e40730) | bracci |
| [PLAIN TOWEL RAIL cast-iron radiator](https://sketchfab.com/3d-models/4e8cefda91a14aa5b6d56f4a20f0307b) | termagroup |
| [Towel Rail](https://sketchfab.com/3d-models/c0ec4981fc8a44e3a3ca5fc80633ebde) | lonkplus |
| [Towel](https://sketchfab.com/3d-models/d33491d3eaf845a78028afa842bf9970) | maestronoov |
| [White Towel](https://sketchfab.com/3d-models/35b76b90614d49a3aa92eeeb6afec60f) | anezka |
| [Basic Bathroom Accessories](https://sketchfab.com/3d-models/f64505fbb1954c9b9222bc74e20a560a) | bjohndavid21 |
| [Actually Shampoo Bottles (V2)](https://sketchfab.com/3d-models/467054cb138243298b97651aedfff0bc) | Kenetics |
| [Toilet Paper + Holder](https://sketchfab.com/3d-models/43221ead48364d41977ee4e7ebbfcc04) | Ali_Army107 |
| [Laundry Basket 1  - 3D Scan](https://sketchfab.com/3d-models/34ba28d8a5a24f4ab67fd801ad74e1b6) | albentan2012 |
| [Kitchen sink](https://sketchfab.com/3d-models/7f0192b9afed4b569b80f5031b9ea598) | atori657 |
| [faucet kran](https://sketchfab.com/3d-models/db02f47eba9e49999066e1038bda4a4d) | felizchefe |
| [Frying Pan Ø28cm](https://sketchfab.com/3d-models/127e434667c54313b9a9300404f7f8bd) | Aullwen |
| [(Game-Ready Free) Broccoli](https://sketchfab.com/3d-models/37831c39556e472cbd722846573b0e38) | HaVe |
| [Carrot](https://sketchfab.com/3d-models/4cfcef5d26834657a0e1204d2ff32523) | meerschaumdigital |
| [Red Bell Pepper](https://sketchfab.com/3d-models/7dceb5e3fa574027b6b8c6ffff8c980c) | meerschaumdigital |
| [Cabbage](https://sketchfab.com/3d-models/654306fc3ae344c7b9e7a9a40faca45b) | meerschaumdigital |
| [A Tomato](https://sketchfab.com/3d-models/017eaa0c64f749dfbf60e16c67ebd421) | mhutzenbuhler |
| [Cucumber (Game Ready / 2K PBR)](https://sketchfab.com/3d-models/389e61e3fd1e4eacad0000f2e7c31f83) | meerschaumdigital |
| [Orange Juice Box - 3D mockup](https://sketchfab.com/3d-models/19f848c62bef44c0a3cbe72fbcd44ec6) | pityafinwe |
| [PB121 Butter Low](https://sketchfab.com/3d-models/4db1f5be40844a5a8127c4db42c28424) | scanimat |
| [mavesa butter container](https://sketchfab.com/3d-models/d09f222c97274d7f9789eafc16f6e7c9) | ezaguidark |
| [Meat raw Rib  game ready model](https://sketchfab.com/3d-models/7239ceff0bbf4510afe08656553978e0) | Eunsung.Kim |
| [Plastic Box](https://sketchfab.com/3d-models/025247ea296640be8b163361e7aa797e) | topfrank2013 |
| [Asahi Beer Bottle](https://sketchfab.com/3d-models/59d240f56a7e49f18704e5a6958bdb2d) | FatFreeBeefCake |
| [Air condition Daikin](https://sketchfab.com/3d-models/26b0f7c8472741f4b85b889cf3b1d870) | maxsbond.work |
| [Victorian Umbrella Stand](https://sketchfab.com/3d-models/08045f47cdba4206b6895e9f18952821) | cdm21b |
| [Brass Wall Lamp](https://sketchfab.com/3d-models/9339250362124477a1fce420652db30f) | hectopod |
| [Radiator](https://sketchfab.com/3d-models/cec6a4d3ac3a426e85cedf2ff80aee20) | yryabchenko |

Groceries and shop fittings:

| Original | Creator |
| --- | --- |
| [Display Case for Groceries](https://sketchfab.com/3d-models/2b777f898a3d4ee9bf124390f0440b31) | k.che4in |
| [Milk](https://sketchfab.com/3d-models/5e8d71045e2040ba8f6619d86d204cf5) | Multipainkiller_Studio |
| [Yogurt](https://sketchfab.com/3d-models/4579b3b552874f4899d47441aa30ce7d) | polfe3 |
| [Ketchup](https://sketchfab.com/3d-models/4e05b99389e44f71b22e284c05d380d5) | bobasrego |
| [Jam jar](https://sketchfab.com/3d-models/4e43eb29aa144bdbada1ec500d218a81) | Shrimp_Boy |
| [Egg box](https://sketchfab.com/3d-models/39fcb564613c45c1a2689410fb49c6f0) | adresen |
| [Water Bottle](https://sketchfab.com/3d-models/d17b8f44d1544364b8ad9fe2554ddfdf) | Blender3D |
| [Classic wine bottle with label](https://sketchfab.com/3d-models/7ce93c8c3db74d3eb6421b5579717938) | ilya.terekhin |
| [ACE](https://sketchfab.com/3d-models/79e0499328ca420783c8c98695732930) | rivpe69 |
| [Cheese Sticks](https://sketchfab.com/3d-models/18cccdb3986641b8bc205c203dc8b24e) | ritesh3 |

Bread:

| Original | Creator |
| --- | --- |
| [Bloomer](https://sketchfab.com/3d-models/daf4801f72ae4f9eba9c338afbbb2926) | Igrodev |
| [Tiger loaf](https://sketchfab.com/3d-models/3aa235f727a6456b8170e06a2138798c) | meerschaumdigital |
| [Bagel](https://sketchfab.com/3d-models/80eddf91ba0e490099a56a7da413d034) | meerschaumdigital |
| [Loaf](https://sketchfab.com/3d-models/8175832c9f0f45559de7aff797940d3e) | meerschaumdigital |
| [Nut loaf](https://sketchfab.com/3d-models/8b793c5ff4034c099fd29f8e63dbab1c) | meerschaumdigital |
| [Crusty loaf](https://sketchfab.com/3d-models/a605905280c54e90ae8876b50f93f2d1) | meerschaumdigital |
| [Baguette](https://sketchfab.com/3d-models/ba8e9641ce0b433bbcb0416e035a9079) | terrielsimmons |
| [Twisted loaf](https://sketchfab.com/3d-models/f5ac20ab3a984cc2a5a9e4ee72567bd1) | therendercode |
| [Long loaf](https://sketchfab.com/3d-models/ce86584fa4e240239f6325146be7d76f) | bogdanzloy20280 |

The layout of the Market Hall draws on published descriptions of the [Cobham](https://corporate.sainsburys.co.uk/news/press-releases/sainsburys-completes-transformation-of-flagship-cobham-superstore/) and [Tonbridge](https://corporate.sainsburys.co.uk/news/press-releases/sainsburys-transforms-its-tonbridge-supermarket-into-new-flagship-store/) stores. No imagery from either page is bundled.

## Interface and sound

The opening screen uses a photorealistic image generated with OpenAI ImageGen from the supplied London artwork. The street layout is fictional.

The interface follows Sainsbury’s published [Luna guidance](https://dev.luna.js-devops.co.uk/guidelines) for brand and monochrome colours, 2px and 4px corners, spacing, 48px targets and button emphasis. Labels use Arial. Headings, store signs, checkout screens and the car display use [Nunito](https://github.com/googlefonts/nunito) under the SIL Open Font License in place of the Mary Ann brand font. Signs use a local copy of Mary Ann when one is installed. The wordmark reuses the storefront vector. Controls use [Remix Icon](https://remixicon.com/) 4.9.1 by Remix Design under the Remix Icon License v1.0, with custom boot and pedal symbols.

The checkout prompts, bag, receipt, footstep, door and vehicle sounds were generated with Sound. The game mixes them with effects synthesised using Web Audio. Street and garden backgrounds are synthesised too.

These recordings from Freesound are released under CC0 1.0. They were cut, filtered, levelled and looped for `house.mp3`, `shoppers.mp3` and `kitchen.mp3`:

- [Supermarket Checkout Area (ASDA UK)](https://freesound.org/s/242958/) by acollier123
- [Screaching Supermarket Sliding Door](https://freesound.org/s/854877/) by qubodup
- [taking and parking a shopping cart](https://freesound.org/s/185123/) by qubodup
- [Receipt Printer 01](https://freesound.org/s/476011/) by thepodcastdoctor
- [AAD Front Door Open Interior 1](https://freesound.org/s/423758/) by AwenAudio
- [Modern light switch](https://freesound.org/s/613150/) by xkeril
- [Drawer Opening + Closing 1](https://freesound.org/s/803213/) by HECKFRICKER
- [Fridge Opening](https://freesound.org/s/443856/) by bwarpus99
- [Domestic fridge in a silent kitchen](https://freesound.org/s/851794/) by bruno.auzet
- [Cooking - Frying onions - sizzling - stirring](https://freesound.org/s/741620/) by GoatsheadCastle

The radio plays Chopin’s Nocturne Op. 9 No. 2 from the [Musopen Chopin collection](https://archive.org/details/musopen-chopin), CC0 1.0, reduced to mono. It contains no broadcast audio: its last position opens [BBC Sounds](https://www.bbc.co.uk/sounds) in a new tab.

## Software and notices

The game uses [Three.js](https://threejs.org/), [Meshoptimizer](https://github.com/mxmsmnv/sainsburys/blob/d9ba95f91d575d1493781c9b4af2bbab0b9d60ac/work/MeshoptLicense) and [Nunito](LICENSES.txt). See [LICENSES.txt](LICENSES.txt) for bundled notices. Manifest links above point to the source repository. Check the licence for each asset before reusing it. Keep private character files out of shared repositories.

[Inter Variable](https://rsms.me/inter/) by the Inter Project Authors, SIL Open Font License 1.1.

## District assets

See [map and LiDAR attribution](GEODATA.md) and [vehicle authors and adaptations](CAR_CREDITS.md).
