// Pack the current source into docs/ for GitHub Pages: a small page, three binary packs and the game.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { build } = require('../build.cjs')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file))
// Fixed file names stay tidy in Git. The query changes with the content, so browsers never mix versions.
const tagged = (name, data) => name + '?v=' + createHash('sha256').update(data).digest('hex').slice(0, 10)

async function site() {
  const { packs, game } = await build()
  const files = {}
  const add = (name, data) => {
    files[name] = data
    return tagged(name, data)
  }
  const manifest = { packs: [], game: add('game.js', game) }
  for (const [group, data] of Object.entries(packs)) {
    let at = 0
    const keys = Object.keys(data).sort()
    const list = keys.map((key) => [key, at, (at += data[key].length) && data[key].length])
    const bytes = Buffer.concat(keys.map((key) => data[key]))
    manifest.packs.push({ src: add(group + '.bin', bytes), size: bytes.length, files: list })
  }
  const style = (file) =>
    '<style>\n' +
    read(file)
      .toString()
      .replace(/url\(\.\.\/(assets\/[\w./-]+)\)/g, (_, asset) => 'url(' + add(path.basename(asset), read(asset)) + ')') +
    '</style>'
  const inline = (text) => '<script>' + text.replace(/<\/script/gi, '<\\/script') + '</script>'
  let page = read('index.html')
    .toString()
    .replace(/href="(assets\/[\w.-]+\.webp)"/g, (_, file) => 'href="' + add(path.basename(file), read(file)) + '"')
    .replace(/<link rel="stylesheet" href="(styles\/[\w.-]+)" \/>/g, (_, file) => style(file))
    .replace(
      '<script src="src/startup.js"></script>',
      () => inline('globalThis.gamePacks=' + JSON.stringify(manifest)) + '\n    ' + inline(read('src/startup.js').toString()),
    )
    .replace(/ *<script src="dist\/[\w.-]+"><\/script>\n/g, '')
    .replace('</title>', () => '</title>\n    <link rel="preload" as="script" href="' + manifest.game + '" />')
  const left = page.match(/(?:src|href)="(?:src|dist|styles|assets)\/[^"]*"|url\(\.\.\/[^)]*\)/)
  if (left) throw Error('Not packed: ' + left[0])
  const notices = read('LICENSES.txt').toString().replace(/--+/g, (dashes) => '='.repeat(dashes.length))
  files['index.html'] = page.trimEnd() + '\n<!--\n' + notices + '\n-->\n'
  // SITE_DIR writes a trial copy elsewhere and leaves the published folder alone.
  require('./publish.cjs')(process.env.SITE_DIR || path.join(root, 'docs'), files)
}
site().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
