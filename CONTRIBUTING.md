# Contributing to Grocery Run

[Overview](README.md) · [Architecture](ARCHITECTURE.md) · [Project instructions](AGENTS.md)

## Set up

This is the source of the [GitHub project](https://github.com/mxmsmnv/sainsburys). Use its root for npm commands. The published site is served from `docs/`, which only `npm run site` updates. Pushing that folder to `main` publishes it. Verify your current directory and Git root before sharing changes.

Use Node.js 22.13 or later and npm. On a fresh installation, run `npm ci` once from the project root. It replaces the local dependency tree. Reuse an existing compatible installation. Chrome is required only for browser tests.

### Player model

The player is the Rocketbox character named by `PLAYER` in `src/avatar.js`. Any adult packed in `assets/people/crowd.gz` works there. Match the sleeve colours in `src/arms.js` and the clothes in `src/driver.js`, and keep the same character out of `src/people.js` and `src/service.js`.

## Make a change

1. Read [AGENTS.md](AGENTS.md) and inspect existing edits. Coordinate before touching files someone else is changing.
2. Find the owning module in [the code map](ARCHITECTURE.md). Keep interface text in English. Preserve keyboard, mouse and touch access to the action you change.
3. Edit `src/` and rebuild after changes to JavaScript or imported assets. For HTML and CSS changes, reload the page. Avoid hand-editing generated files.
4. Run the relevant checks below. Include the steps you tried and any checks you could not run in the handoff.
5. Update [CHANGELOG.md](CHANGELOG.md) under **Unreleased** for user-visible changes. Record new asset sources and permissions in [CREDITS.md](CREDITS.md).

## Verify

Run these commands from the project root.

| Command | What it checks or produces |
| --- | --- |
| `npm run build` | Creates `dist/game.js`, `dist/models.js`, `dist/images.js` and `dist/audio.js` |
| `npm run site` | Builds the game and packs the page, asset packs and fonts into `docs/` for GitHub Pages. Set `SITE_DIR` to write a trial copy elsewhere |
| `npm test` | Basket accounting, entrance sensors, movement collisions, animation scheduling and scratch cleanup |
| `npm run test:play` | Title screen, checkout through delivery, store map, families, conversations and customer services |
| `npm run clean` | Removes abandoned, marked task folders on this machine |

For a quick manual check, open `index.html` from disk. Take one product and return it. Scan two identical products, check the receipt total, then load the bags and finish the drive. Repeat the changed interaction at phone width.

Pictures under `assets/` can have a smaller `.webp` copy beside the original. The build ships the copy when it exists. After replacing a picture, recreate its copy with `cwebp -q 84 -m 6 -sharp_yuv picture.jpg -o picture.webp`, or delete the old one.

## Work with an AI assistant

Open the project folder in your client. The shared instructions are in [AGENTS.md](AGENTS.md). Claude, Gemini, Grok and DeepSeek have named instruction files. Cursor and Copilot have project rules. Automatic discovery depends on the client. If needed, attach AGENTS.md and README.md and use this prompt.

> Read both files and inspect the existing changes. Implement the requested change in the source. Run the relevant tests, clean your scratch files and summarise the results. Leave publishing to me.

Use `npm run scratch -- node -e "console.log(process.cwd())"` to try an isolated command. Its working directory is temporary. The child process receives the package path in `GAME_ROOT`. Use absolute input paths. Only files inside the managed scratch directory are automatically removed.

For temporary captures, run `SHOTS=1 npm run test:play` on macOS or Linux. Save requested deliverables outside scratch. Never include secrets, browser profiles, private model sources or raw diagnostics in a contribution.

## Report a problem

Include the browser, operating system, input device, launch mode, steps, expected behaviour and actual result. For a driving issue, specify the road and camera view. For checkout, include the number of items and the last successful step. Remove personal information from any screenshots.
