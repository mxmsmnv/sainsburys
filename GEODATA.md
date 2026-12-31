# Archived Knightsbridge map

These notes cover the experimental large district. The compact neighbourhood runs independently of this dataset.

The playable area covers about 1.24 km². The game boundary follows the shopping district with short extensions into the parks and towards South Kensington station. This is a gameplay boundary. It does not define an administrative district. The offline file includes a scenery buffer.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived database [src/london.json](src/london.json) is available under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Source for distributed builds at https://github.com/mxmsmnv/sainsburys/blob/main/src/london.json

Environment Agency LiDAR Composite Last Return DSM and DTM, 2022, 1 m. © Environment Agency copyright and/or database right 2022. Contains OS data © Crown copyright and database right 2022. Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

## Geometry

OpenStreetMap ways provide street centre lines, building outlines, paths and green spaces. Coordinates use British National Grid metres with x = E − 526250 and z = 180000 − N. For each footprint, take the 75th percentile of surface height minus terrain height. This gives 1,890 height estimates for 1,911 footprints. The remaining buildings use storey counts or defaults. Passage cuts allow walking beneath buildings. The ground is flat. Roofs, windows, signs, some planting, parking, traffic, children at play and the Tube ride are visual approximations. The fictional store near Brompton Road connects to the original shopping scene.

## Neighbourhood destinations

The additional [place list](src/londonPlaces.js) uses © OpenStreetMap contributors under the same ODbL 1.0 licence. Positions are adjusted to nearby walkable viewpoints. The fictional supermarket is the only shop with a playable interior. The [churches and school façades](src/londonLandmarks.js) use hand-built architectural details. Towers, roof shapes, colours, window spacing and shop displays are illustrative. The museum, concert hall, department store, campus and station details in src/londonArchitecture.js use street photographs as visual references. Residential terraces share designs based on neighbourhood streets. They are not individual surveys. No photographs, panorama pixels, photogrammetry or proprietary map tiles are bundled.

## Input manifest

Retrieved 2026-12-30. The OSM endpoint returns current data, so later exports can differ.

| Local name | Source | SHA-256 |
| --- | --- | --- |
| area.osm | [OSM bounding box](https://api.openstreetmap.org/api/0.6/map?bbox=-0.181,51.493,-0.157,51.504) | 97b0f462198662c4ea1799af1fde7eb6890171f83da09a0aa92bc1a499331379 |
| lidar_composite_dtm.zip | [TQ2575 terrain](https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_dtm/2022/1/TQ2575) | fcbcdfa9ce70931717258c1ca260f6d808fc4f5e226b31bf23d4e008e8797c56 |
| lidar_composite_last_return_dsm.zip | [TQ2575 surface](https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_last_return_dsm/2022/1/TQ2575) | 1eb625f91bc8811accd6e26be7933255fb18bb689129fefb1750a2dc06178344 |

## Rebuild the database

The normal npm build uses the checked-in JSON. To regenerate it, create a fresh scratch directory two levels below the repository root, e.g. .ai-tmp/map-import. Place the three inputs there, activate an isolated Python environment with NumPy, Shapely 2.2, pyproj, tifffile and imagecodecs, then run the following from that directory. These commands replace src/london.json. Review the diff, especially station order and street coverage, before building.

```sh
python ../../tools/london/lidar.py
python ../../tools/london/bake.py
python ../../tools/london/patch.py --write
```

Run npm run build and npm test from the repository root. Set ALL_STREETS=1 and FULL_TUBE=1 for the extended npm run test:play checks.
