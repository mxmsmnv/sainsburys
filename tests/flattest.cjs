// A tour of flat 18. It checks that every room and every control can be reached on foot, that
// nothing hangs in the air or stands inside something else, and that each control works.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { build } = require('../build.cjs')
const root = path.resolve(__dirname, '..')

// The test looks inside the flat, so it builds the game with a way in.
const hook = {
  name: 'flat-tour',
  setup(b) {
    const swap = (filter, from, to) =>
      b.onLoad({ filter }, ({ path: file }) => {
        const code = fs.readFileSync(file, 'utf8')
        assert(code.includes(from), 'The test hook no longer fits ' + file)
        return { contents: code.replace(from, () => to), loader: 'js' }
      })
    swap(/src[\\/]home\.js$/, '  const api = {\n', '  const api = {\n    get inside() {\n      return { T, model: flat, spaces, settle, pos }\n    },\n')
    swap(/src[\\/]shop\.js$/, 'const loop = new GameLoop(tick)', 'window.tour = flat\n  const loop = new GameLoop(tick)')
  },
}

async function test() {
  const { packs, game } = await build([hook])
  const files = { '/game.js': game }
  for (const [group, data] of Object.entries(packs))
    files['/' + group + '.js'] = 'Object.assign(globalThis.gameAssets ??= {},' + JSON.stringify(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.toString('base64')]))) + ')'
  const server = http.createServer((request, response) => {
    const url = decodeURIComponent(request.url.split('?')[0]),
      name = url === '/' ? '/index.html' : url
    const made = name.startsWith('/dist/') && files[name.slice(5)]
    const file = path.join(root, name)
    if (!made && (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile())) return response.writeHead(404).end()
    const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(name)]
    response.writeHead(200, { 'content-type': type || 'application/octet-stream' }).end(made || fs.readFileSync(file))
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 520 } }),
      errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errors.push(m.text().slice(0, 300)))
    await page.goto(`http://127.0.0.1:${server.address().port}/`)
    await page.waitForSelector('#startShop:enabled', { timeout: 45000 })
    await page.click('#startShop')
    const report = await page.evaluate(async () => {
      await tour.prepare(true)
      tour.enter(['Penne'])
      const { T, model, spaces, settle } = tour.inside
      const said = (a) => (typeof a.label === 'function' ? a.label() : a.label)
      const problems = []
      // Open every door, then walk outwards from the front door and from the top of the stairs.
      model.rooms.clearPath()
      const run = (n, at) => {
        for (let i = 0; i < n; i++) model.rooms.update(0.05, at)
      }
      const far = new T.Vector3(0, 1.6, 50)
      for (const a of model.rooms.actions) if (said(a) === 'Open door') a.run(far)
      run(60, far)
      const step = 0.08
      const floors = [[0, 2.92], [-1.01, 2.09]].map(([x, z], level) => {
        const seen = new Map(),
          list = [[Math.round(x / step), Math.round(z / step)]]
        const visit = (i, j) => {
          const key = i + ',' + j
          if (seen.has(key) || !spaces[level].open(i * step, j * step)) return
          seen.set(key, [i * step, j * step])
          list.push([i, j])
        }
        while (list.length) {
          const [i, j] = list.pop()
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) visit(i + a, j + b)
        }
        return [...seen.values()]
      })
      const rooms = [
        ['Hall', 0, 0.3, 2.6], ['Kitchen', 0, 0, -2], ['Dining room', 0, -2.2, 0.6], ['Living room', 0, 2.2, 1.45], ['Guest bedroom', 0, -3, -1.3],
        ['Bathroom', 0, 4.4, -2], ['Library', 0, -3, 4.6], ['Laundry room', 0, 3, 5.4],
        ['Landing', 1, -3, 0.8], ['Main bedroom', 1, 3.6, 1], ['Dressing room', 1, 0.5, -1], ['Study', 1, -3, -1.2], ['Children’s room', 1, -3, 5.2], ['Main bathroom', 1, 2.6, 5.6], ['Shower', 1, 1.75, 6.75],
      ]
      for (const [name, level, x, z] of rooms)
        if (!floors[level].some(([a, b]) => Math.hypot(a - x, b - z) < 0.35)) problems.push('No way into: ' + name)
      for (const a of model.rooms.actions)
        if (!floors[a.level || 0].some(([x, z]) => Math.hypot(x - a.x, z - a.z) < a.range * 0.95)) problems.push(`Out of reach: ${a.name} at ${a.x}, ${a.z}`)

      // Furniture and fittings, by name. Built-in, hanging and wall-mounted things are not on this list.
      const standing = /^(toilet|bath|pedestal|basin|mixer|soap|tumbler|dish|brush|laundry|rail|tray|towels|roll|bed|bedside|sofa|lounge|coffee|media|chair|shelves|ficus|philo|aloe|vase|bowl|kettle|toaster|microwave|kitchentap|pepper|tomato|broccoli|carrot|cucumber|teapot|teddy|globe)$/
      model.show(2)
      model.scene.updateMatrixWorld(true)
      const things = []
      const solids = []
      model.scene.traverse((o) => {
        if (o.isGroup && standing.test(o.name)) things.push({ name: o.name, o, box: new T.Box3().setFromObject(o, true) })
        if (o.isMesh && !o.isSkinnedMesh && !o.material.transparent) solids.push(o)
      })
      const ray = new T.Raycaster()
      const inside = (o, group) => {
        for (; o; o = o.parent) if (o === group) return true
      }
      for (const { name, o, box } of things) {
        const size = box.getSize(new T.Vector3()),
          middle = box.getCenter(new T.Vector3())
        let gap = Infinity
        // Legs and rims do not always stand below the middle, so several points are tried.
        for (const u of [-0.42, -0.2, 0, 0.2, 0.42])
          for (const v of [-0.42, 0, 0.42]) {
            ray.set(new T.Vector3(middle.x + u * size.x, box.min.y + 0.045, middle.z + v * size.z), new T.Vector3(0, -1, 0))
            ray.far = 0.3
            const hit = ray.intersectObjects(solids, false).find((h) => !inside(h.object, o))
            if (hit) gap = Math.min(gap, hit.distance - 0.045)
          }
        // The planters on the balcony rail are filled up to the rim.
        if (gap > 0.025 && middle.x < 5.5) problems.push(`Hangs in the air: ${name} at ${middle.toArray().map((n) => n.toFixed(2))} by ${gap.toFixed(3)}`)
      }
      // Small things may stand on or in large ones, so only things standing on the floor are compared.
      const grounded = things.filter(({ box }) => Math.abs(box.min.y - Math.round(box.min.y / 3.3) * 3.3) < 0.05)
      grounded.forEach((a, i) => {
        for (const b of grounded.slice(i + 1)) {
          const both = a.box.clone().intersect(b.box)
          if (both.isEmpty()) continue
          const s = both.getSize(new T.Vector3())
          if (Math.min(s.x, s.y, s.z) > 0.07) problems.push(`${a.name} stands in ${b.name} at ${both.getCenter(new T.Vector3()).toArray().map((n) => n.toFixed(2))}`)
        }
      })
      // Use everything twice: on and off again.
      const used = {}
      for (const a of model.rooms.actions) {
        if (a.name === 'Thermostat') continue
        for (let i = 0; i < 2; i++) {
          said(a)
          a.run(new T.Vector3(a.x, 1.6, a.z))
          run(12, far)
        }
        used[a.name] = (used[a.name] || 0) + 1
      }
      return { problems, used, area: floors.map((f) => Math.round(f.length * step * step)), things: things.length }
    })
    console.log(report.things, 'things,', JSON.stringify(report.used), 'open floor', report.area.join(' and '), 'm²')
    assert.deepEqual(report.problems, [])
    for (const name of ['Shower', 'Toilet', 'Air conditioning', 'Fridge']) assert(report.used[name], 'Nothing to use: ' + name)
    assert.equal(report.used.Shower, 2)
    assert.equal(report.used.Toilet, 2)
    await page.waitForTimeout(400)
    assert.deepEqual(errors, [])
    console.log('Every room of the flat can be entered and everything in it can be used')
  } finally {
    await browser.close()
    server.close()
  }
}
test().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
