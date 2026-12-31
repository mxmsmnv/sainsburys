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
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true })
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
    const label = () => page.locator('#busLabel').innerText()
    const stop = () => page.locator('#busStop').innerText()
    const seated = () => page.locator('body.onBus').count()
    const tap = () => page.locator('#busAction').tap({ timeout: 4000 })
    await go(18, 's')
    // A bus already pulling away will complete a circuit before its next call.
    for (let i = 0; i < 100 && (await label()) !== 'Board bus'; i++) await go(20)
    assert.equal(await label(), 'Board bus')
    await tap()
    await go(4)
    assert.equal(await seated(), 1)
    await page.keyboard.press('v')
    await go(3)
    assert.equal(await page.locator('#place').innerText(), 'Bus 14')
    await page.keyboard.press('v')
    await go(240)
    assert.equal(await label(), 'Request stop')
    assert.equal(await stop(), 'Sloane Street')
    await page.keyboard.press('e')
    await go(2)
    assert.equal(await label(), 'Cancel stop')
    await tap()
    await go(2)
    assert.equal(await label(), 'Request stop')
    await tap()
    // Crossing pedestrians can delay the bus. Allow up to 5 extra seconds.
    await go(195)
    for (let i = 0; i < 20 && (await seated()); i++) await go(5)
    assert.equal(await seated(), 0)
    assert.equal(await stop(), 'Sloane Street')
    assert.equal(await label(), 'Board bus')
    await page.keyboard.press('e')
    // Traffic can delay a turn. A displayed next stop does not mean doors are open.
    for (const name of ['Hans Crescent', 'Hans Road', 'Sainsbury’s']) {
      await go(230)
      for (let i = 0; i < 28 && (await label()) !== 'Get off'; i++) await go(15)
      assert.equal(await stop(), name)
      assert.equal(await label(), 'Get off', 'Doors did not open at ' + name)
    }
    assert.equal(await seated(), 1)
    await tap()
    await go(3)
    assert.equal(await seated(), 0)
    await go(64, 's')
    assert(await page.locator('#busPanel').isHidden())
    assert.deepEqual(errors, [])
    console.log('Bus loop, mobile boarding, camera, stop bell, cancel, exit and reboarding passed')
  } finally {
    await browser.close()
  }
}
test().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
