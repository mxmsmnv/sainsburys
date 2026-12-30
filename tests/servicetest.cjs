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

    async function shot(name) {
      if (process.env.SHOTS) await page.screenshot({ path: name + '.jpg', quality: 94 })
    }
    await go(1)
    await go(201, 'w')
    assert(await page.locator('#storeMap').isVisible())
    const desk = async () => {
      await click('[data-zone="9"]')
      await go(184)
      await check('#hint', /Customer services/)
    }
    await desk()
    await go(7, 'ArrowLeft')
    await go(18, 's')
    await pan(0, -17)
    await page.setViewportSize({ width: 1440, height: 680 })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await go(3)
    await shot('WideDesk')
    await page.setViewportSize({ width: 1024, height: 640 })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await go(3)
    await desk()
    await shot('ServiceCounter')
    await action(14)
    await shot('ServiceHelp')
    await click('.findItem')
    await page.locator('#service input').fill('Eager')
    await shot('ServiceSearch')
    await click('.showWay')
    await go(298)
    await shot('ServiceProduct')
    await check('#hint', /Eager/)
    await action(1)
    await click('#smallBin')
    await go(56)
    await check('#count', /1/)
    await desk()
    await click('#hint')
    await go(20)
    await click('.takeBack')
    await click('.results button')
    await go(4)
    await check('#count', /0/)
    await page.keyboard.press('Escape')
    await go(2)
    assert(!(await page.locator('#service').isVisible()))
    await action(10)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await go(4)
    await shot('MobileService')
    await click('.findTill')
    await go(394)
    await check('#hint', /Self checkout/)
    assert.deepEqual(errors, [])
    console.log('Customer service passed')
  } finally {
    await browser.close()
  }
}
test().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
