// Classic scripts allow the game to run from file:// without a web server.
const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
// The licensed player is private. Without it, the build uses the public fallback character.
const eric = fs.existsSync(path.join(__dirname, 'assets/eric/player.gz')) && !process.env.DEFAULT_PLAYER
const packs = { models: {}, images: {}, audio: {} }
const assets = {
  name: 'offline-assets',
  setup(build) {
    build.onLoad({ filter: /\.(glb|gz|hdr|mp3|jpg|png)$/ }, ({ path: original }) => {
      // Ship the smaller WebP copy when one sits beside the original picture.
      const compact = original.replace(/\.(jpg|png)$/, '.webp')
      const file = fs.existsSync(compact) ? compact : original
      const key = path.relative(__dirname, file).split(path.sep).join('/')
      const ext = path.extname(file).slice(1)
      const type = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[ext]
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
async function build() {
  const output = await esbuild.build({
    absWorkingDir: __dirname,
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    write: false,
    define: { ERIC_PLAYER: String(eric) },
    loader: { '.svg': 'text', '.glsl': 'text' },
    banner: { js: '(() => {' + takeAsset },
    footer: { js: '})();' },
    plugins: [assets],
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
  files['game.js'] = game
  require('./tools/publish.cjs')('dist', files)
}
module.exports = { build }
if (require.main === module)
  build().then(offline).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
