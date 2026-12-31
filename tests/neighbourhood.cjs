const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
async function test() {
  // Simulate the full crossing, drawing only the final frame of each batch.
  const { game } = await require('../build.cjs').build([{
    name: 'walk-frames',
    setup(build) {
      build.onLoad({filter: /shop[.]js$/}, ({path}) => ({
        contents: require('node:fs').readFileSync(path, 'utf8').replace(
          '    renderShop(scene, (', '    if (!window.fastForward) renderShop(scene, ('),
      }))
    },
  }])
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage({ viewport: { width: 667, height: 375 }, hasTouch: true })
    const errors = []
    page.setDefaultTimeout(15000)
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 360))
    })
    page.on('pageerror', (e) => {
      console.log(e.message)
      errors.push(e.message)
    })
    await page.addInitScript(() => {
      let cb,
        time = 0
      window.requestAnimationFrame = (f) => (cb = f)
      window.go = (n) => {
        while (n--) { window.fastForward = n > 0; cb((time += 50)) }
      }
    })
    await page.route('**/dist/game.js', route => route.fulfill({body: game, contentType: 'application/javascript'}))
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href)
    await page.waitForSelector('body > canvas:not(#radar)')
    const step = (n) => page.evaluate((n) => window.go(n), n)
    const press = (k) => page.keyboard.press(k)
    await step(1)
    await page.waitForSelector('#startShop:enabled')
    await press('Enter')
    await step(4)
    const text = id => page.locator('#' + id).textContent()
    assert.equal(await text('place'), 'Entrance')
    for (const id of ['walkLocal', 'homeOnFoot', 'roam']) assert(await page.locator('#' + id).isVisible(), id)
    const capture = async name => {
      if (process.env.SHOTS) await page.screenshot({path:name+'.jpg',quality:90})
    }
    await capture('start')
    await press('k')
    await step(6)
    assert.match(await text('task'), /Pont Mews/)
    await press('w')
    await step(3)
    assert.match(await text('walkLocal'), /Walk to/)
    await page.evaluate(() => document.exitPointerLock?.())
    await page.tap('#walkLocal')
    const arrive = async (place, label) => {
      for (let i = 0; i < 22; i++) {
        await step(100)
        if (!(await text('walkLocal')).startsWith('Stop')) break
      }
      assert.equal(await text('place'), place, [await text('place'),await text('toast'),await text('task')].join(' '))
      assert.match(await text('walkLocal'), label)
    }
    await arrive('Pont Mews', /Back to store/)
    await capture('mews')
    await press('k')
    await arrive('Entrance', /Walk to/)
    await capture('return')
    const visit = async (id, place, shot) => {
      await press('m')
      await page.waitForSelector('#walkMap[open]')
      if (id === 3) await capture('map')
      await page.tap('#walkMap li button[data-id="' + id + '"]')
      await page.tap('#walkMap .go')
      await step(2)
      assert.match(await text('walkLocal'), /Stop/, shot + ' ' + await text('toast'))
      await arrive(place, /Back to store/)
      await capture(shot)
    }
    await visit(3, 'Lennox Gardens', 'pond')
    await visit(10, 'Lennox Gardens', 'station')
    await page.tap('#rideTube')
    await step(105)
    await capture('tube')
    await step(160)
    assert.equal(await text('place'), 'Brompton Walk')
    await visit(5, 'Brompton Walk', 'church')
    await visit(6, 'Brompton Walk', 'arcade')
    await visit(7, 'Brompton Walk', 'school')
    await visit(8, 'Brompton Walk', 'hotel')
    await visit(11, 'Cadogan Court', 'offices')
    await visit(9, 'Brompton Walk', 'tubeEast')
    await press('e')
    await step(2)
    await press('e')
    await step(3)
    assert.equal(await text('place'), 'Lennox Gardens')
    assert.deepEqual(errors, [])
    console.log('Forecourt, mews, gardens, shops, school, church and Tube in both directions passed')
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
