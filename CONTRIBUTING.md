# Contributing to Grocery Run

[Overview](README.md) · [Architecture](ARCHITECTURE.md) · [Controls](PLAYING.md)

## Set up

This repository builds a standalone HTML game. Use the `work/` directory for npm commands. The published entry is `docs/index.html`.

Use Node.js 22.13 or later and npm. On a fresh installation, run `npm ci` once from work/. It replaces the local dependency tree. Reuse an existing compatible installation. Chrome is required only for browser tests.

### Player model

The default public checkout uses Casual Walker. If a private `eric/player.gz` is present, the builder selects it automatically. Use `DEFAULT_PLAYER=1 npm run build` on macOS or Linux to force the public fallback.

For Eric on macOS, extract your own licensed `rp_eric_rigged_001_yup_t.fbx` into `work/eric/` and the matching diffuse and normal JPEGs into `work/eric/tex/`. Run `node prepareEric.mjs` from `work/` after installing dependencies and before building. The script remaps Eric to the gameplay skeleton. Keep the source assets and generated character data private.

## Make a change

1. Read any local project instructions and inspect existing edits. Coordinate before touching files someone else is changing.
2. Find the owning module in [the code map](ARCHITECTURE.md). Keep interface text in English. Preserve keyboard, mouse and touch access to the action you change.
3. Edit the source or template in `work/`. Rebuild after changes. Avoid hand-editing generated files.
4. Run the relevant checks below. Include the steps you tried and any checks you could not run in the handoff.
5. Update [CHANGELOG.md](CHANGELOG.md) under **Unreleased** for user-visible changes. Record new asset sources and permissions in [CREDITS.md](CREDITS.md).

## Verify

Run these commands from work/.

| Command | What it checks or produces |
| --- | --- |
| `npm run build` | Writes `docs/index.html` and, for a regular output directory, `outputs/Sainsburys.html` |
| `npm test` | Entrance sensors, walking collisions and scratch cleanup |
| `npm run test:play` | Title screen, checkout through delivery, store map, families, conversations and customer services |
| `npm run clean` | Removes abandoned, marked task folders on this machine |

For a quick manual check, open `docs/index.html` from disk. Take one product and return it. Scan two identical products, check the receipt total, then load the bags and finish the drive. Repeat the changed interaction at phone width.

### Focused checks

Run these from `work/`, one at a time. The environment variable examples use a POSIX shell.

| Scenario | Command |
| --- | --- |
| Large basket and three bags | `BULK=1 node smoke.cjs` |
| Interrupt and resume checkout or driving | `INTERRUPT=1 node smoke.cjs` |
| East road | `RUN_ROUTE=east node smoke.cjs` |
| Steering and street layout | `node steeringtest.cjs` then `node blocktest.cjs` |
| Checkout and trolley | `node checkouttest.cjs` then `node wheeltest.cjs` |
| Seasons and weather | `node seasontest.cjs` then `node weathertest.cjs` |
| Footsteps | `node gaittest.cjs` |

### Optional asset preparation

The standard build uses preprocessed assets. For tree and character preparation see [project notes](work/README.txt) and [walker conversion](work/prepareWalker.cjs). The [sky script](work/retail/sky.mjs) uses the [sky manifest](work/retail/sky.json). For vehicles see [fleet preparation](work/fleet/pack.mjs) and the [source manifest](work/fleet/sources.json). Regenerate assets only when the originals and usage rights are available.

## Work with an AI assistant

Attach README.md and CONTRIBUTING.md to your assistant, along with any local instructions. Try this prompt.

> Read both files and inspect the existing changes. Implement the requested change in the source. Run the relevant tests, clean your scratch files and summarise the results. Leave publishing to me.

Use `npm run scratch -- node -e "console.log(process.cwd())"` to try an isolated command. Its working directory is temporary. The child process receives the package path in `GAME_ROOT`. Use absolute input paths. Only files inside the managed scratch directory are automatically removed.

For temporary captures, run `SHOTS=1 npm run test:play` on macOS or Linux. Save requested deliverables outside scratch. Never include secrets, browser profiles, private model sources or raw diagnostics in a contribution.

## Report a problem

Include the browser, operating system, input device, launch mode, steps, expected behaviour and actual result. For a driving issue, specify the road and camera view. For checkout, include the number of items and the last successful step. Remove personal information from any screenshots.
