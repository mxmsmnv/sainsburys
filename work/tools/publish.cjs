// Replace only files produced by this build. Keep the old set until staging succeeds.
const fs = require('node:fs')
const path = require('node:path')
module.exports = function publish(folder, files) {
  const stage = require('./scratch.cjs').create()
  fs.mkdirSync(folder, { recursive: true })
  if (!fs.lstatSync(folder).isDirectory()) throw Error('Expected a real build directory')
  const written = []
  for (const [name, data] of Object.entries(files)) {
    if (!/^[\w.-]+$/.test(name) || !data.length) throw Error('Invalid build output: ' + name)
    const dest = path.join(folder, name)
    const prev = fs.lstatSync(dest, { throwIfNoEntry: false })
    if (prev && !prev.isFile()) throw Error('Unsafe destination: ' + dest)
    if (prev && fs.readFileSync(dest).equals(Buffer.from(data))) continue
    fs.writeFileSync(path.join(stage, name), data, { flag: 'wx' })
    if (prev) fs.linkSync(dest, path.join(stage, 'old-' + name))
    written.push({ name, dest, prev })
  }
  const replaced = []
  try {
    for (const item of written) {
      fs.renameSync(path.join(stage, item.name), item.dest)
      replaced.push(item)
    }
  } catch (error) {
    for (const { name, dest, prev } of replaced.reverse()) {
      if (prev) fs.renameSync(path.join(stage, 'old-' + name), dest)
      else fs.unlinkSync(dest)
    }
    throw error
  }
}
