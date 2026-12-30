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
    async function shot(name) {
      if (process.env.SHOTS) await page.screenshot({ path: name + '.jpg', quality: 94 })
    }
    await go(1)
    await shot('PlayStreet')
    await page.keyboard.press('v')
    await go(53, 'w')
    await pan(0, 90)
    await go(70)
    await shot('Cycling')
    await go(25, 'w')
    await shot('PlayFamily')
    await pan(0, -90)
    await go(177, 'w')
    await go(19, 'ArrowRight')
    await pan(0, 94)
    assert(await page.locator('#storeMap').isVisible())
    await go(11, 'w')
    await shot('MotherAndSon')
    await page.keyboard.press('g')
    await go(14)
    assert(await page.locator('#neighbour').isVisible())
    assert.equal(await page.locator('#localName').textContent(), 'Kasia')
    await shot('Talk1')
    await page.locator('#askLocal').click({ timeout: 2300 })
    await go(7)
    assert.match(await page.locator('#localLine').textContent(), /map/)
    await shot('Tip')
    await page.keyboard.press('Escape')
    await go(72)
    await go(11, 's')
    await go(36, 'ArrowLeft')
    await shot('FamilyD')
    await go(5, 'w')
    await shot('FatherAndDaughter')
    await page.locator('#sayHello').click({ timeout: 3000 })
    await go(12)
    await shot('Talk2')
    assert.equal(await page.locator('#localName').textContent(), 'Samuel')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForFunction(() => document.querySelector('canvas').clientWidth === 390, null, {
      polling: 50,
      timeout: 3000,
    })
    await go(8)
    await shot('TalkMobile')
    await page.locator('#leaveLocal').click({ timeout: 3000 })
    await go(4)
    assert.equal(await page.locator('#neighbour').isVisible(), false)
    assert.deepEqual(errors, [])
    console.log('Street and family routes passed')
  } finally {
    await browser.close()
  }
}
test().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
