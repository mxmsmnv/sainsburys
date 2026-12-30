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
    const action = async (n) => {
      await page.keyboard.press('e')
      await go(n)
    }
    const click = (id) => page.locator(id).click({ force: true, timeout: 3000 })
    const check = async (id, pattern) => assert.match(await page.locator(id).innerText(), pattern)

    async function shot(name) {
      if (process.env.SHOTS) await page.screenshot({ path: name + '.jpg', quality: 94 })
    }
    await go(1)
    await go(201, 'w')
    assert(await page.locator('#storeMap').isVisible())
    await click('[data-zone="17"]')
    await go(375)
    await check('#hint', /Café & Bakery/)
    await shot('CafeCounter')
    const phase = async name => assert.equal(await page.locator('#cafe').getAttribute('data-state'),name)
    await action(3)
    await phase('order')
    await shot('CafeMenu')
    await click('#drink input[value="1"]')
    await check('#cafeAction', /£2.40/)
    await click('#drink input[value="0"]')
    await click('#pastry input[value="0"]')
    await check('#cafeAction', /£4.35/)
    await click('#cafeAction')
    await go(15)
    await phase('brew')
    await shot('CafePayment')
    await go(28)
    await shot('CafeBrew')
    await go(32)
    await phase('ready')
    await shot('CafeSeat')
    await click('#cafeAction')
    await go(22)
    await phase('sip')
    await shot('CafeSip')
    await go(55)
    await phase('snack')
    await check('#cafeAction', /Eat butter croissant/)
    await action(16)
    await phase('eat')
    await go(35)
    await phase('empty')
    await check('#cafeAction', /Recycle cup/)
    await action(29)
    await phase('recycle')
    await shot('CafeBin')
    await go(21)
    await phase('done')
    await check('#cafe output', /Cup recycled/)
    await click('#cafeAction')
    await go(4)
    assert(await page.locator('#cafe').isHidden())
    await check('#count', /^0$/)
    await check('#sum', /£0.00/)
    await page.setViewportSize({width:390,height:844})
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await go(4)
    await click('#hint')
    await go(3)
    await phase('order')
    await shot('CafePhone')
    await click('#leaveCafe')
    await go(2)
    assert(await page.locator('#cafe').isHidden())
    assert.deepEqual(errors, [])
    console.log('Café route, ordering, payment, coffee and mobile passed')
  } finally {
    await browser.close()
  }
}
test().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
