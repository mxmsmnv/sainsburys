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
    build.onLoad({ filter: /\.(glb|gz|hdr|mp3|jpg|png)$/ }, ({ path: file }) => {
      const key = path.relative(__dirname, file).split(path.sep).join('/')
      const ext = path.extname(file).slice(1)
      const image = ['jpg', 'png'].includes(ext)
      const group = image ? 'images' : ext === 'mp3' ? 'audio' : 'models'
      packs[group][key] = fs.readFileSync(file, 'base64')
      const get = 'globalThis.gameAssets[' + JSON.stringify(key) + ']'
      const value = image
        ? JSON.stringify('data:image/' + (ext === 'jpg' ? 'jpeg' : 'png') + ';base64,') + '+' + get
        : 'decodeAsset(' + get + ')'
      return { contents: 'module.exports = ' + value + '; delete ' + get }
    })
  },
}
async function build() {
  const output = await esbuild.build({
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    write: false,
    define: { ERIC_PLAYER: String(eric) },
    loader: { '.svg': 'text', '.glsl': 'text' },
    banner: {
      js: '(() => {function decodeAsset(text){if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);const raw=atob(text),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes;}',
    },
    footer: { js: '})();' },
    plugins: [assets],
    legalComments: 'none',
    minify: true,
  })
  const files = {}
  for (const [group, data] of Object.entries(packs)) {
    files[group + '.js'] = 'Object.assign(globalThis.gameAssets ??= {},' + JSON.stringify(data, Object.keys(data).sort()) + ');\n'
  }
  files['game.js'] = output.outputFiles[0].text
  require('./tools/publish.cjs')('dist', files)
}
build().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
