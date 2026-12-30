import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

test('Cleanup protects other work and removes interrupted scratch sessions', (t) => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'sainsburys-test-'))
  t.after(() => fs.rmSync(project, { recursive: true, force: true }))
  const tools = path.join(project, 'tools')
  fs.cpSync(fileURLToPath(new URL('../tools/', import.meta.url)), tools, { recursive: true })
  function run(name, ...args) {
    return spawnSync(process.execPath, [path.join(tools, name + '.cjs'), ...args], {
      cwd: project,
      encoding: 'utf8',
    })
  }
  const scratch = path.join(project, '.ai-tmp')
  for (const status of [0, 1]) {
    const result = run(
      'run',
      process.execPath,
      '-e',
      "require('fs').writeFileSync('scratch.jpg','tmp');process.exit(" + status + ')',
    )
    assert.equal(result.status, status, result.stderr)
    assert.deepEqual(fs.readdirSync(scratch), [])
  }
  const abandoned = spawnSync(
    process.execPath,
    [
      '-e',
      "const p=require('./tools/scratch.cjs').create();process.removeAllListeners('exit');console.log(p)",
    ],
    { cwd: project, encoding: 'utf8' },
  ).stdout.trim()
  assert.ok(abandoned.startsWith(fs.realpathSync(scratch) + path.sep))
  const unrelated = path.join(scratch, 'run-2147483647-abcdef')
  fs.mkdirSync(unrelated)
  fs.writeFileSync(path.join(unrelated, 'keep'), 'safe')
  const active = path.join(scratch, 'run-' + process.pid + '-abcdef')
  fs.mkdirSync(active)
  fs.writeFileSync(
    path.join(active, '.sainsburys-task'),
    JSON.stringify([os.hostname(), path.basename(active), 'sainsburys/v1']),
  )
  if (process.platform !== 'win32')
    fs.symlinkSync(unrelated, path.join(scratch, 'run-2147483646-abcdef'))
  assert.equal(run('scratch').status, 0)
  assert.equal(fs.existsSync(abandoned), false)
  assert.ok(fs.existsSync(active))
  assert.ok(fs.existsSync(path.join(unrelated, 'keep')))
  const build = (source) =>
    spawnSync(process.execPath, ['-e', "require('./tools/publish.cjs')('dist'," + source + ')'], {
      cwd: project,
    })
  assert.equal(build("{'game.js':'old'}").status, 0)
  assert.notEqual(build("{'game.js':'bad','models.js':''}").status, 0)
  assert.equal(fs.readFileSync(path.join(project, 'dist/game.js'), 'utf8'), 'old')
  assert.equal(build("{'game.js':'new'}").status, 0)
  assert.deepEqual(fs.readdirSync(path.join(project, 'dist')), ['game.js'])
  assert.equal(fs.readFileSync(path.join(project, 'dist/game.js'), 'utf8'), 'new')
})
