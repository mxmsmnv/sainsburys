// Only remove marked, local task directories. Never follow a symlink at the root.
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const base = path.resolve(__dirname, '..', '.ai-tmp')
const marker = '.sainsburys-task'
const stat = (file) => fs.lstatSync(file, { throwIfNoEntry: false })

function checkRoot() {
  const info = stat(base)
  if (info && !info.isDirectory()) throw Error('Unsafe scratch path: ' + base)
  return !!info
}
function tag(name) {
  return JSON.stringify([os.hostname(), name, 'sainsburys/v1'])
}
function remove(name) {
  if (!checkRoot() || !/^run-\d+-[a-zA-Z0-9]{6}$/.test(name)) return false
  const dir = path.join(base, name)
  const file = path.join(dir, marker)
  if (!stat(dir)?.isDirectory() || !stat(file)?.isFile() || fs.readFileSync(file, 'utf8') !== tag(name))
    return false
  fs.rmSync(dir, { recursive: true, force: true })
  return true
}
function clean() {
  let removed = 0
  if (!checkRoot()) return removed
  for (const name of fs.readdirSync(base)) {
    const match = /^run-(\d+)-[a-zA-Z0-9]{6}$/.exec(name)
    if (!match) continue
    try {
      process.kill(Number(match[1]), 0)
    } catch (err) {
      if (err.code === 'ESRCH' && remove(name)) removed++
    }
  }
  return removed
}
function create() {
  clean()
  if (!checkRoot()) fs.mkdirSync(base, { recursive: true, mode: 0o700 })
  checkRoot()
  const dir = fs.mkdtempSync(path.join(base, 'run-' + process.pid + '-'))
  const name = path.basename(dir)
  fs.writeFileSync(path.join(dir, marker), tag(name), { flag: 'wx' })
  process.once('exit', () => remove(name))
  return dir
}
module.exports = { create, clean }
if (require.main === module) console.log('Abandoned task directories removed:', clean())
