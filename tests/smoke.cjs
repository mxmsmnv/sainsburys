const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
async function test() {
  const bulk = !!process.env.BULK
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
      let cb,
        time = 0
      window.requestAnimationFrame = (f) => (cb = f)
      window.advance = (n) => {
        while (n--) cb((time += 50))
      }
    })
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
    await check('#place', /0 mph/)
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
      // Exceed the six basket slots, twelve scanner slots and two visible bags.
      for (const [x, y] of [
        [270, 293],
        [360, 290],
        [445, 280],
        [529, 285],
        [620, 274],
        [692, 278],
        [768, 280],
        [848, 277],
        [922, 279],
        [349, 461],
        [400, 460],
        [450, 464],
        [502, 466],
        [550, 465],
        [607, 465],
      ]) {
        await page.mouse.click(x, y)
        await go(53)
      }
      await page.keyboard.press('b')
      await go(2)
      await check('#bagSummary', /15 items · £24\.55/)
      await page.locator('#list .row button').first().click({ timeout: 3000 })
      await check('#bagSummary', /14 items · £23\.00/)
      await click('#pay')
      await go(345)
      await action(23)
      for (let i = 0; i < 14; i++) await action(64)
      await check('#step', /Pay £23\.00/)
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
      await check('#receipt', /Paid by card · £23\.00/)
      assert.deepEqual(await page.locator('.receiptLines small').allTextContents(), [
        '6 × £1.85',
        '5 × £1.45',
        '3 × £1.55',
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
      await check('#sum', /£3\.40/)
      await check('#list', /Eager Orange 1L/)
      await check('#list', /Cawston Apple & Elderflower 1L/)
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
        await check('#sum', /£3\.40/)
        await action(23)
        await action(64)
      }
      await action(64)
      await check('#step', /Pay £3\.40/)
      await click('#reviewItems')
      await check('#tillReview .total', /Subtotal · 2 items\s*£3\.40/)
      await check('#tillReview', /Cawston Apple & Elderflower 1L/)
      await page.keyboard.press('e')
      await page.keyboard.press('Escape')
      await page.locator('#tillReview').waitFor({ state: 'hidden', timeout: 3000 })
      await check('#step', /Pay £3\.40/)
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
      await check('#receipt', /Paid by card · £3\.40/)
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
      await action(135)
      await check('#place', /Flat 18/)
      // Walk around the foot of the bed into the window aisle.
      await go(24, 'w')
      await go(30, 'a')
      await go(17, 'w')
      await check('#flatTip', /Bedroom/)
      await go(15, 'a')
      await go(9, 'w')
      await go(17, 'ArrowLeft')
      await check('#cook', /Open window/)
      await action(18)
      await check('#cook', /Close window/)
      await click('#cook')
      await go(18)
      await check('#cook', /Open window/)
      await go(17, 'ArrowRight')
      await go(9, 's')
      await go(15, 'd')
      await go(17, 's')
      await go(30, 'd')
      await go(41,'w')
      await action(2)
      await check('#ingredients', /Eager Orange 1L/)
      await check('#ingredients', /Cawston Apple & Elderflower 1L/)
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
    // Let the second number 14 clear Hans Road before the fixed steering replay.
    if (!east) await go(310)
    const plan = east ? [19, 17, 36, 13, 32, 13, 39] : [23, 16, 44, 13, 29, 13, 45]
    await page.keyboard.down('w')
    for (let i = 0; i < plan.length; i++) {
      const turnRight = (i === 1) !== east
      await go(plan[i], i % 2 ? (turnRight ? 'd' : 'a') : null)
    }
    await page.keyboard.up('w')
    await go(18, 'Space')
    await check('#place', /Journey complete/)
    if (process.env.VISIT_FLAT) {
      await go(2)
      await page.keyboard.press('e')
      await go(134)
      await check('#place', /Flat 18/)
      await page.keyboard.press('l')
      assert.equal(await page.locator('#flatLight').getAttribute('aria-pressed'), 'false')
      await page.keyboard.press('l')
      await go(65, 'w')
      await page.keyboard.press('e')
      await go(2)
      await check('#ingredients', /Eager Orange 1L/)
      await check('#ingredients', /Cawston Apple & Elderflower 1L/)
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
    } else await click('#route')
    await go(4)
    await check('#sum', /£0\.00/)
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
