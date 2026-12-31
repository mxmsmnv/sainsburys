const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
async function test() {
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
        while (n--) cb((time += 50))
      }
    })
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href)
    await page.waitForSelector('body > canvas:not(#radar)')
    const step = (n) => page.evaluate((n) => window.go(n), n)
    const press = (k) => page.keyboard.press(k)
    await step(1)
    await page.locator('#startLondon').tap()
    await page.evaluate(() => document.exitPointerLock?.())
    await step(2)
    assert.equal(await page.locator('body.inLondon').count(), 1)
    const text = (id) => page.locator('#' + id).innerText()
    await press('f')
    await page.keyboard.down('w')
    await step(24)
    await page.keyboard.up('w')
    assert.match(await text('driveDistrict'), /Walk/)
    await press('f')
    await step(2)
    const visit = async (i) => {
      await press('m')
      await page.selectOption('#streetPick', String(i))
      await page.locator('#jumpStreet').tap()
      await step(2)
    }
    await visit(5)
    assert.match(await text('districtUse'), /South Kensington/)
    await press('e')
    await step(3)
    assert.match(await text('place'), /Piccadilly/)
    await step(process.env.FULL_TUBE ? 248 : 3)
    if (!process.env.FULL_TUBE) await press('e')
    await step(3)
    assert.match(await text('districtUse'), /Knightsbridge/)
    await press('e')
    await step(12)
    await press('e')
    await step(3)
    assert.match(await text('districtUse'), /South Kensington/)
    const names = await page.locator('#streetPick option').allTextContents()
    console.log(names.length - 8, 'named routes in map selector')
    if (process.env.ALL_STREETS) {
      assert.ok(names.length >= 133)
      for (let i = 8; i < names.length; i += 10) {
        await page.evaluate((start) => {
          for (let n = start; n < Math.min(start + 10, streetPick.options.length); n++) {
            streetPick.selectedIndex = n
            jumpStreet.click()
            window.go(1)
            window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
            window.go(3)
            window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
          }
        }, i)
        assert.deepEqual(errors, [])
      }
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await visit(0)
    assert.match(await text('districtUse'), /Enter store/)
    await page.locator('#districtUse').tap()
    await step(3)
    assert.equal(await page.locator('body.inLondon').count(), 0)
    assert.deepEqual(errors, [])
    console.log('District, Mini, Piccadilly line in both directions and return to store passed')
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
