const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
async function test() {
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
    await page.goto(process.env.SITE || pathToFileURL(resolve(__dirname, '../index.html')).href)
    await page.waitForSelector('canvas', { timeout: 15000 })
    await page.evaluate(() => window.advance(1))
    await page.waitForSelector('#startShop:enabled')
    await page.locator('#startShop').click()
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

    const marker = () => page.locator('#shopperDot').getAttribute('transform')
    async function shot(name) {
      if (process.env.SHOTS) await page.screenshot({ path: name + '.jpg', quality: 94 })
    }
    const cursor = (selector) => page.locator(selector).evaluate(el => getComputedStyle(el).cursor)
    const scene = 'body > canvas:not(#radar)'
    await go(1)
    await page.mouse.move(510, 320)
    await page.waitForFunction(() => document.querySelector('body > canvas:not(#radar)').matches('.cursor-idle'), null, { polling: 100, timeout: 4000 })
    assert.equal(await cursor(scene), 'none')
    await page.mouse.move(512, 320)
    assert.equal(await cursor(scene), 'grab')
    await go(201, 'w')
    assert(await page.locator('#storeMap').isVisible())
    assert(await page.locator('#dot').isHidden(), 'No fixed centre dot in the aisle')
    await shot('AisleView')
    // The cursor hides during a long walk and returns with the mouse.
    await page.mouse.move(514, 322)
    assert.equal(await cursor(scene), 'grab')
    await page.mouse.move(512, 465)
    await page.mouse.down()
    assert.equal(await cursor(scene), "grabbing")
    await page.mouse.up()
    assert.equal(await cursor(scene), "grab")
    await go(2)
    await check('#mapAction', /Stop/)
    await page.keyboard.press('Escape')
    await go(1)
    await check('#mapAction', /Click to walk/)
    await page.keyboard.press('m')
    await shot('Plan')
    const zone = (n) => page.locator('[data-zone="' + n + '"]')
    const dragFrom = await zone(1).boundingBox(),
      dragTo = await zone(2).boundingBox()
    await page.mouse.move(dragFrom.x + 12, dragFrom.y + 6)
    assert.equal(await cursor('#floorPlan'), 'grab')
    await page.mouse.down()
    await page.mouse.move(dragTo.x + 18, dragTo.y + 8, { steps: 4 })
    assert.equal(await cursor('#floorPlan'), 'grabbing')
    await page.mouse.up()
    await go(8)
    await check('#mapAction', /Breakfast/)
    await shot('Route')
    await go(184)
    assert(await page.locator('#hint').isVisible())
    assert(await page.locator('#dot').isVisible())
    const neighbours = await page.locator('#interactions i:visible').count()
    assert(neighbours >= 1 && neighbours <= 3)
    await page.locator('#interactions .actionBar > button:last-child').click()
    assert(await page.locator('#priceCheck').isVisible())
    assert(await page.locator('#hint').isHidden())
    await page.keyboard.press('Escape')
    await go(2)
    await shot('BreakfastMap')
    await check('#mapAction', /Click to walk/)
    await check('#hint', /£/)
    await page.keyboard.press('l')
    const ticket = page.locator('#priceCheck')
    assert(await ticket.isVisible())
    assert.match(await ticket.getAttribute('aria-label'), /Special K Red Berries 500g · £3\.95 · 79p/)
    await shot('LargeTicket')
    await page.keyboard.press('Escape')
    await page.mouse.click(365, 205)
    assert(await ticket.isVisible())
    assert.match(await ticket.getAttribute('aria-label'), /Crunchy Nut Crunchies 420g · £3\.50 · 83\.3p/)
    await page.keyboard.press('Escape')
    await page.mouse.click(965, 422)
    assert(await ticket.isVisible())
    assert.match(await ticket.getAttribute('aria-label'), /Crunchy Nut 460g · £3\.50 · 76\.1p/)
    await check('#priceCheck small', /Nectar price applied/)
    await shot('OfferTicket')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await shot('MobileTicket')
    await page.locator('#priceCheck button').click()
    await page.setViewportSize({ width: 1024, height: 640 })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await go(2)
    await check('#count', /^0$/)
    await action(1)
    assert(await page.locator('#hint').isHidden())
    await click('#smallBin')
    await go(56)
    await check('#count', /1/)
    await check('#sum', /£3\.95/)
    for (const [n, x, y] of [
      [7, 169, 79],
      [0, 73, 190],
      [12, 28, 63],
      [3, 169, 165],
      [10, 178, 204],
      [8, 120, 36],
    ]) {
      await click('[data-zone="' + n + '"]')
      await go(324)
      const [, a, b] = (await marker()).match(/translate\(([\d.]+) ([\d.]+)/)
      assert(Math.hypot(a - x, b - y) < 3, 'Wrong destination ' + n)
      await check('#mapAction', /Click to walk/)
    }
    await check('#hint', /Self checkout/)
    await action(23)
    await action(64)
    await check('#step', /Pay £3\.95/)
    await action(38)
    await action(85)
    await action(38)
    await action(52)
    await action(62)
    await check('#receipt', /Paid by card · £3\.95/)
    assert.deepEqual(errors, [])
    console.log('Map, price labels, basket, checkout and receipt passed')
  } finally {
    await browser.close()
  }
}
test().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
