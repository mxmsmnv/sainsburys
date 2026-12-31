const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const { readFileSync } = require('node:fs')
const { build } = require('../build.cjs')
async function test() {
  const bulk = !!process.env.BULK
  // A test-only bundle shares the car position. The offline game stays unchanged.
  const { game } = await build([
    {
      name: 'driving-test',
      setup(build) {
        build.onLoad({ filter: /shop[.]js$/ }, ({ path }) => ({
          contents: readFileSync(path, 'utf8').replace(
            'const loop = new GameLoop(tick)',
            'window.driveTest=journey;const loop = new GameLoop(tick)',
          ),
        }))
      },
    },
  ])
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 640 } })
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 350))
    })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      // Originals of textures are dropped after the upload. None may be sent a second time.
      window.staleUploads = 0
      const send = WebGL2RenderingContext.prototype.texSubImage2D
      WebGL2RenderingContext.prototype.texSubImage2D = function (...args) {
        if (args.at(-1)?.released) window.staleUploads++
        return send.apply(this, args)
      }
      let cb,
        time = 0
      window.requestAnimationFrame = (f) => (cb = f)
      window.advance = (n) => {
        while (n--) cb((time += 50))
      }
    })
    await page.route('**/dist/game.js', (r) => r.fulfill({ body: game, contentType: 'application/javascript' }))
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href)
    await page.waitForSelector('canvas', { timeout: 15000 })
    await page.evaluate(() => window.advance(1))
    await page.waitForSelector('#startShop:enabled')
    // This fixed steering replay needs the same departure phase on every run.
    await page.evaluate(() => {
      document.querySelector('#startShop').addEventListener('click', () => {
        const random = Math.random
        Math.random = () => 0.25
        setTimeout(() => { Math.random = random }, 0)
      }, { capture: true, once: true })
    })
    await page.keyboard.press('Enter')
    await page.evaluate(() => document.exitPointerLock?.()) // Exercise cursor and drag controls.
    const go = async (n, k) => {
      if (k) await page.keyboard.down(k)
      await page.evaluate((n) => window.advance(n), n)
      if (k) await page.keyboard.up(k)
    }
    async function pan(dx, dy) {
      await page.mouse.move(512, 320)
      await page.mouse.down()
      await page.mouse.move(512 + dx, 320 + dy)
      await page.mouse.up()
      await go(1)
    }
    const action = async (n) => {
      await page.keyboard.press('e')
      await go(n)
    }
    const click = (id) => page.locator(id).click({ force: true, timeout: 3000 })
    const check = async (id, pattern) => assert.match(await page.locator(id).innerText(), pattern)
    // The optional practice drive can be exited without starting a purchase.
    await go(1)
    await page.keyboard.press('f')
    await go(2)
    await check('#route', /End drive/)
    await click('#carView')
    await go(1)
    await check('#carView', /Chase/)
    await go(9, 's')
    await check('#place', /Reverse/)
    await page.keyboard.press('v')
    await go(1)
    await check('#carView', /Cockpit/)
    await go(12, 'Space')
    assert.match(await page.locator('#dash').getAttribute('aria-label'), /^0 miles per hour/)
    await page.keyboard.press('f')
    await go(1)
    assert(await page.locator('#roam').isVisible())
    // Enter and collect two distinct cartons.
    await go(1)
    await go(133, 'w')
    await check('#bigBin', /Take trolley/)
    await page.keyboard.press('1')
    await go(15)
    await check('#smallBin', /Return basket/)
    await click('#smallBin')
    await go(1)
    await check('#smallBin', /Take basket/)
    await click(bulk || process.env.BASKET ? '#smallBin' : '#bigBin')
    await go(15)
    if (process.env.INTERRUPT) {
      const gear = process.env.BASKET ? 'Basket' : 'Trolley'
      await page.keyboard.press('f')
      await go(2)
      await check('#route', /End drive/)
      await go(7, 'w')
      await page.keyboard.press('v')
      await go(2)
      await page.keyboard.press('f')
      await go(2)
      assert.equal(await page.locator('#bag').getAttribute('aria-label'), gear)
      assert(await page.locator('#equipment').isVisible())
    }
    await go(67, 'w')
    await go(32, 'd')
    const shot = async (name) => {
      if (process.env.SHOTS) await page.screenshot({ path: name + '.jpg', quality: 94 })
    }
    if (bulk) {
      await shot('BulkShelf')
      // Exceed the six basket slots, twelve scanner slots and two visible bags.
      for (const [x, y] of [
        [235, 345],
        [361, 350],
        [397, 350],
        [437, 350],
        [476, 360],
        [533, 365],
        [574, 365],
        [712, 345],
        [757, 345],
        [812, 345],
        [877, 345],
        [932, 345],
        [440, 540],
        [487, 540],
        [648, 540],
      ]) {
        await page.mouse.click(x, y)
        await go(53)
      }
      await page.keyboard.press('b')
      await go(2)
      await check('#bagSummary', /15 items · £33\.30/)
      await page.locator('#list .row button').first().click({ timeout: 3000 })
      await check('#bagSummary', /14 items · £30\.75/)
      await click('#pay')
      await go(345)
      await action(23)
      for (let i = 0; i < 14; i++) await action(64)
      await check('#step', /Pay £30\.75/)
      await action(38)
      await action(85)
      for (let i = 0; i < 14; i++) {
        if (i % 6 === 0) {
          await check('#step', /Open bag/)
          await action(38)
        }
        await action(52)
      }
      await check('#step', /Take receipt/)
      await action(62)
      await check('#step', /Pick up 3 bags/)
      await check('#receipt', /Paid by card · £30\.75/)
      assert.deepEqual(await page.locator('.receiptLines small').allTextContents(), [
        '2 × £1.65',
        '2 × £1.55',
        '5 × £2.50',
        '4 × £2.55',
      ])
      await shot('BulkReceipt')
      await action(14)
      await shot('BulkLift')
      await go(30)
    } else {
      await shot(process.env.BASKET ? 'HandBasket' : 'Push')
      await pan(-35, process.env.BASKET ? 75 : -36)
      await action(32)
      await shot(process.env.BASKET ? 'BasketDrop' : 'CartDrop')
      await go(21)
      await pan(218, 0)
      await page.mouse.click(570, 327)
      await go(52)
      await pan(-148, -60)
      await page.keyboard.press('b')
      await go(1)
      await shot(process.env.BASKET ? 'FruitBasket' : 'CartFull')
      await page.keyboard.press('b')
      await go(1)
      await check('#sum', /£3\.55/)
      await check('#list', /Rubicon Mango 1L/)
      await check('#list', /Rubicon Deluxe Guava 1L/)
      await go(28, 'a')
      await go(193, 'w')
      await action(23)
      await shot('TillGear')
      await action(64)
      if (process.env.INTERRUPT) {
        await page.keyboard.press('Escape')
        await go(2)
        assert(await page.locator('#controls').isHidden())
        await check('#count', /^2$/)
        await check('#sum', /£3\.55/)
        await action(23)
        await action(64)
      }
      await action(64)
      await check('#step', /Pay £3\.55/)
      await click('#reviewItems')
      await check('#tillReview .total', /Subtotal · 2 items\s*£3\.55/)
      await check('#tillReview', /Rubicon Deluxe Guava 1L/)
      await page.keyboard.press('e')
      await page.keyboard.press('Escape')
      await page.locator('#tillReview').waitFor({ state: 'hidden', timeout: 3000 })
      await check('#step', /Pay £3\.55/)
      await action(38)
      await action(85)
      await check('#step', /Open bag/)
      await action(38)
      await action(52)
      await click('#more')
      await go(38)
      await action(52)
      await check('#step', /Take receipt/)
      await action(62)
      await check('#receipt', /Paid by card · £3\.55/)
      await action(44)
    }
    if (process.env.WALK_HOME) {
      await page.locator('#walkHome').click()
      await go(280)
      await check('#place', /Flat 18/)
      await page.keyboard.press('n')
      await go(2)
      await check('#route', /Walk to car/)
      await page.keyboard.press('n')
      await go(2)
      for (let i=0; i<25 && !(await page.locator('#enterFlat').isVisible()); i++) await go(50)
      await check('#place', /Flat 18$/)
      // The flat is prepared in real time, while this test runs the game clock by hand.
      await page.keyboard.press('e')
      await page.waitForFunction(() => document.body.classList.contains('atFlat'), null, { polling: 100, timeout: 60000 })
      await go(135)
      await check('#place', /Flat 18/)
      // Pass between the television and the coffee table to the window in the living room.
      await go(27, 'w')
      await go(36, 'd')
      await check('#flatTip', /Television|Living room/)
      await go(14, 's')
      await go(9, 'd')
      await go(17, 'ArrowRight')
      await check('#cook', /Open window/)
      await action(18)
      await check('#cook', /Close window/)
      await click('#cook')
      await go(18)
      await check('#cook', /Open window/)
      await go(17, 'ArrowLeft')
      await go(9, 'a')
      await go(14, 'w')
      await go(36, 'a')
      await go(40, 'w')
      await action(2)
      await check('#ingredients', /Rubicon Mango 1L/)
      await check('#ingredients', /Rubicon Deluxe Guava 1L/)
      assert.deepEqual(errors, [])
      console.log('Paid shopping delivered on foot to the kitchen')
      return
    }
    await click('#route')
    await go(273)
    await check('#place', /Bay 04/)
    await page.keyboard.press('b')
    await go(1)
    assert(await page.locator('#receipt').isVisible())
    await page.keyboard.press('b')
    await click('#route')
    await go(192)
    await check('#route', /Open boot/)
    const bags = bulk ? 3 : 2
    await action(51)
    for (let i = 1; i <= bags; i++) {
      await check('#route', new RegExp('Load bag ' + i + ' of ' + bags))
      await action(46)
    }
    await check('#route', /Close boot/)
    if (bulk) await shot('BulkBoot')
    await action(46)
    await check('#route', /Get in/)
    await action(110)
    await check('#route', /Start engine/)
    await action(48)
    await check('#route', /Drive away/)
    await action(4)
    if (process.env.INTERRUPT) {
      await page.keyboard.press('b')
      await go(2)
      await check('#route', /Resume/)
      await shot('DrivingReceipt')
      await page.keyboard.press('Escape')
      await go(1)
      assert(await page.locator('#receipt').isHidden())
      await page.keyboard.press('b')
      await go(1)
      await page.locator('#closeReceipt').click({ timeout: 3000 })
      assert(await page.locator('#receipt').isHidden())
      await action(2)
      await check('#route', /Pause/)
    }
    if (process.env.RUN_ROUTE === 'east') {
      await page.keyboard.press('v')
      await go(1)
      await check('#carView', /Chase/)
    }
    // Accelerate, steer through three corners, then brake in the delivery area.
    const east = process.env.RUN_ROUTE === 'east'
    // Keep left along real lanes and wait behind traffic, as a player would.
    const way = east
      ? [[-5.4, 20], [1, 22], [14, 22], [20.8, 28], [20.8, 42], [15, 48], [-7, 48.5]]
      : [[-5.4, 22], [-9, 25.6], [-28, 24.6], [-34.4, 29], [-33.6, 43.5], [-29, 46.9], [-7, 46.9]]
    await page.evaluate((way) => {
      const car = window.driveTest.vehicle
      const down = {}
      const set = (code, on) => {
        if (!!down[code] === on) return
        down[code] = on
        dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true }))
      }
      let i = 0
      for (let n = 0; n < 3000; n++) {
        const last = i === way.length - 1
        const x = way[i][0] - car.position.x,
          z = way[i][1] - car.position.z
        if (Math.hypot(x, z) < (last ? 1.8 : 3.2)) {
          if (last) break
          i++
          continue
        }
        const turn = Math.atan2(-x, -z) - car.rotation.y
        const off = Math.atan2(Math.sin(turn), Math.cos(turn))
        set('KeyW', true)
        set('KeyA', off > 0.06)
        set('KeyD', off < -0.06)
        window.advance(1)
      }
      for (const code in down) set(code, false)
    }, way)
    await go(18, 'Space')
    await check('#place', /Journey complete/)
    if (process.env.VISIT_FLAT) {
      await go(2)
      await page.keyboard.press('e')
      await page.waitForFunction(() => document.body.classList.contains('atFlat'), null, { polling: 100, timeout: 60000 })
      await go(134)
      await check('#place', /Flat 18/)
      await page.keyboard.press('l')
      assert.equal(await page.locator('#flatLight').getAttribute('aria-pressed'), 'false')
      await page.keyboard.press('l')
      await go(65, 'w')
      await page.keyboard.press('e')
      await go(2)
      await check('#ingredients', /Rubicon Mango 1L/)
      await check('#ingredients', /Rubicon Deluxe Guava 1L/)
      await page.locator('#ingredients button').first().click({ timeout: 3000 })
      await go(90)
      await check('#cook', /Drink/)
      await page.keyboard.press('e')
      await go(2)
      await check('#flatTip', /1 in cupboard/)
      await page.keyboard.press('r')
      await go(2)
      assert(await page.locator('#flatBar').isHidden())
      await go(230)
      assert.equal(await page.locator('body.atFlat').count(), 0)
    } else {
      await click('#route')
      await page.waitForFunction(() => document.querySelector('#sum').textContent === '£0.00', null, { polling: 100, timeout: 60000 })
    }
    await go(4)
    await check('#sum', /£0\.00/)
    assert.equal(await page.evaluate(() => window.staleUploads), 0)
    assert.deepEqual(errors, [])
    console.log(
      'Passed shopping, payment, packing, receipt, exit, loading, driving, braking and restart',
    )
  } finally {
    await browser.close()
  }
}
test().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
