// Classic scripts allow the game to run from file:// without a web server.
const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const packs = { models: {}, images: {}, audio: {} }
const assets = {
  name: 'offline-assets',
  setup(build) {
    build.onLoad({ filter: /\.(glb|gz|hdr|mp3|webp)$/ }, ({ path: file }) => {
      const key = path.relative(__dirname, file).split(path.sep).join('/')
      const ext = path.extname(file).slice(1)
      const type = ext === 'webp' && 'image/webp'
      const group = type ? 'images' : ext === 'mp3' ? 'audio' : 'models'
      packs[group][key] = fs.readFileSync(file)
      // An ES export keeps esbuild from copying every byte of a typed array as a property.
      const args = [key, type].filter(Boolean).map((v) => JSON.stringify(v))
      return { contents: 'export default takeAsset(' + args + ')', loader: 'js' }
    })
  },
}
// Offline packs hold base64 text. The published site supplies raw bytes instead.
function takeAsset(key, type) {
  const data = globalThis.gameAssets[key]
  delete globalThis.gameAssets[key]
  if (typeof data !== 'string') return type ? URL.createObjectURL(new Blob([data], { type })) : data
  if (type) return 'data:' + type + ';base64,' + data
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data)
  return Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
}
async function build(plugins = []) {
  const output = await esbuild.build({
    absWorkingDir: __dirname,
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    write: false,
    loader: { '.svg': 'text', '.glsl': 'text' },
    banner: { js: '(() => {' + takeAsset },
    footer: { js: '})();' },
    plugins: [...plugins, assets],
    legalComments: 'none',
    minify: true,
  })
  return { packs, game: output.outputFiles[0].text }
}
function offline({ packs, game }) {
  const files = {}
  for (const [group, data] of Object.entries(packs)) {
    const text = Object.fromEntries(Object.keys(data).sort().map((key) => [key, data[key].toString('base64')]))
    files[group + '.js'] = 'Object.assign(globalThis.gameAssets ??= {},' + JSON.stringify(text) + ');\n'
  }
  // Only the offline pack can opt in. The Pages builder calls build() directly.
  const studio = fs.existsSync(path.join(__dirname, '.local/player-studio.jpg'))
  const personal = path.join(__dirname, studio ? '.local/player-studio.jpg' : '.local/player.jpg')
  if (fs.existsSync(personal))
    files['images.js'] += 'globalThis.studioPortrait=' + studio + ';globalThis.localPortrait="data:image/jpeg;base64,' + fs.readFileSync(personal).toString('base64') + '";\n'
  files['game.js'] = game
  require('./tools/publish.cjs')('dist', files)
}
module.exports = { build }
if (require.main === module)
  build().then(offline).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
