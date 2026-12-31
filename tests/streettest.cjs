// Inspect the real scene in a test-only bundle. Keep the offline game unchanged.
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const { chromium } = require('playwright-core')
const { build } = require('../build.cjs')

async function test() {
  const { game } = await build([
    {
      name: 'walking-test',
      setup(build) {
        build.onLoad({ filter: /shop[.]js$/ }, ({ path }) => ({
          contents: readFileSync(path, 'utf8').replace(
            'const loop = new GameLoop(tick)',
            'window.worldTest={T,space,traffic,scene};const loop = new GameLoop(tick)',
          ),
        }))
        build.onLoad({ filter: /people[.]js$/ }, ({ path }) => ({
          contents:
            'window.peopleTest=[];' +
            readFileSync(path, 'utf8').replace(
              'let time = offset,',
              'window.peopleTest.push({id,kid:!!kid,route,speed});let time = offset,',
            ),
        }))
      },
    },
  ])
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 820, height: 498 } })
    await page.route('**/dist/game.js', (r) =>
      r.fulfill({ body: game, contentType: 'application/javascript' }),
    )
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href)
    await page.click('#startShop', { timeout: 15000 })
    const result = await page.evaluate(() => {
      const { T, scene, space, traffic } = window.worldTest
      const m = new T.Matrix4(),
        pos = new T.Vector3(),
        q = new T.Quaternion(),
        scale = new T.Vector3(),
        holes = []
      let checked = 0
      for (const g of scene.children) {
        if (!g.isInstancedMesh || !/Box|Cylinder/.test(g.geometry.type)) continue
        for (let i = 0; i < g.count; i++) {
          g.getMatrixAt(i, m)
          m.decompose(pos, q, scale)
          const { x, y, z } = pos,
            { x: w, y: h, z: d } = scale
          if (y < 0.22 || y - h / 2 > 1.54 || h < 0.15 || w < 0.06 || d < 0.06) continue
          checked++
          if (space.open(x, z)) holes.push({ x, y, z })
        }
      }
      const routes = []
      for (const { id, kid, route, speed } of window.peopleTest) {
        for (let t = 0; t < 240; t += 0.025 / speed) {
          const { x, z, yaw, turn } = route(t)
          if (
            (kid ? [-0.306, 0.306] : [0]).some(
              (d) => !space.open(x + d * Math.cos(yaw + turn), z - d * Math.sin(yaw + turn)),
            )
          ) {
            routes.push({ id, x, z })
            break
          }
        }
      }
      const path = { x: -29.79, z: 55 }
      space.move(path, 0, 51)
      return {
        checked,
        holes: holes.slice(0, 12),
        routes,
        count: window.peopleTest.length,
        end: path.z,
        rightHandDrive: traffic.cars.every(({ body, cab, model }) => {
          const panels = body.children.filter((o) => o.userData.fleet)
          const driver = cab.children[0]
          if (!panels.length || !(driver.position.x > 0)) return false
          const wheels = []
          cab.traverse((o) => {
            if (o.geometry?.type === 'TorusGeometry') wheels.push(o)
          })
          // The Mini and the ambulance have no steering wheel in the imported mesh.
          if (/^(mini|ambulance)$/.test(model)) {
            return (
              panels.every((o) => o.scale.x > 0) &&
              wheels.length === 1 &&
              wheels[0].parent === driver &&
              wheels[0].position.z < 0
            )
          }
          return panels.every((o) => o.scale.x < 0) && wheels.length === 0
        }),
        traffic: traffic.cars.every((c) => !space.available(c.x, c.z)),
      }
    })
    assert(result.checked > 100)
    assert.deepEqual(result.holes, [])
    assert(result.count >= 14)
    assert.deepEqual(result.routes, [])
    assert(result.traffic)
    assert(result.rightHandDrive, "Use exactly one right-hand steering wheel per car")
    assert(result.end > 100)
    console.log(
      'Checked',
      result.checked,
      'solid geometry centres, moving cars, long walk and',
      result.count,
      'pedestrian routes',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
