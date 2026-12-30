# Grocery Run contributor instructions

These instructions apply to human contributors and all AI assistants. Read README.md and inspect current changes before editing. Keep existing work intact, including untracked files. Check whether another contributor is working on the same files. Coordinate overlapping work and run one build or browser suite at a time.

## Project

This folder is the main source of the GitHub project. `docs/index.html` is the published site. Leave it unchanged unless asked to publish. Launch `index.html` directly. Edit the ES modules in `src/`, styles in `styles/` and source assets in `assets/`. Start at `src/main.js`. The four scripts in `dist/` are generated and required for offline play. Treat this folder as a standalone project. Verify the Git root before any Git command.

Keep the game UI in English. Preserve keyboard, pointer and touch controls, offline loading, attribution and licenses. Never publish credentials, browser profiles or private model sources. Do not commit, push, deploy or rewrite Git history without explicit approval.

## Work and cleanup

Run commands from the project root. Use Node.js 22.13+ and the npm lockfile. Reuse installed dependencies. Run `npm ci` only when a fresh install is needed.

1. Keep scratch files, screenshots and diagnostics inside an isolated run. For example, `npm run scratch -- node -e "console.log(process.cwd())"` starts a command in its own temporary directory. The package directory is available as `GAME_ROOT`. Use absolute paths to input scripts. Never put a requested deliverable in the temporary directory.
2. Run `npm run build` after source changes. Reuse the fixed output names and keep only the latest successful build. Never generate timestamped bundles, old builds, duplicate copies, ZIP files or recordings unless requested.
3. Run `npm test`. For gameplay or rendering changes run `npm run test:play` with Chrome installed. Use `SHOTS=1 npm run test:play` on macOS for temporary captures. A run removes its scratch files on exit, including on ordinary test failure.
4. Before finishing, stop only processes you started, remove your own temporary artifacts, then run `npm run clean`. It removes only abandoned, marked local sessions under `.ai-tmp/`. Inspect changes and report what was verified and any unresolved issues.
5. Never delete unknown files, user data, another task's files, dependencies, shared caches, licensed assets, the current playable build or Git history. Never follow links during cleanup. Do not run broad delete, prune or reset commands. Ask before removing any pre-existing data outside the managed scratch area.
