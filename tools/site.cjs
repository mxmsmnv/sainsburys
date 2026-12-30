// Pack the current build into docs/index.html, the single page served by GitHub Pages.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(root, file), encoding)
const mime = { '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.woff2': 'font/woff2' }

function style(file) {
  const css = read(file).replace(/url\(\.\.\/(assets\/[\w./-]+)\)/g, (_, asset) => {
    const type = mime[path.extname(asset)]
    if (!type) throw Error('Unknown asset type: ' + asset)
    return 'url(data:' + type + ';base64,' + read(asset, 'base64') + ')'
  })
  return '<style>\n' + css + '</style>'
}
const script = (file) => '<script>' + read(file).replace(/<\/script/gi, '<\\/script') + '</script>'

const page = read('index.html')
  .replace(/<link rel="stylesheet" href="(styles\/[\w.-]+)" \/>/g, (_, file) => style(file))
  .replace(/<script src="((?:src|dist)\/[\w.-]+)"><\/script>/g, (_, file) => script(file))
const left = page.match(/(?:src|href)="(?:src|dist|styles|assets)\/[^"]*"|url\(\.\.\/[^)]*\)/)
if (left) throw Error('Not packed: ' + left[0])
const notices = read('LICENSES.txt').replace(/--+/g, (dashes) => '='.repeat(dashes.length))
require('./publish.cjs')(path.join(root, 'docs'), { 'index.html': page.trimEnd() + '\n<!--\n' + notices + '\n-->\n' })
