// Run an arbitrary tool with an isolated working directory, including screenshots.
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const args = process.argv.slice(2)
if (!args.length) throw Error('Expected a command or --play')
const dir = require('./scratch.cjs').create()
const options = {
  cwd: dir,
  stdio: 'inherit',
  env: { ...process.env, TMPDIR: dir, TEMP: dir, TMP: dir, GAME_ROOT: root },
}
const runs =
  args[0] === '--play'
    ? ['starttest', 'looktest', 'smoke', 'maptest', 'familytest', 'flattest', 'servicetest', 'cafetest', 'bustest', 'streettest', 'neighbourhood', 'weather', 'districtLife'].map((name) => [
        process.execPath,
        path.join(root, 'tests', name + '.cjs'),
      ])
    : [args]
for (const [cmd, ...params] of runs) {
  const result = spawnSync(cmd, params, options)
  if (result.error) throw result.error
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1
    break
  }
}
