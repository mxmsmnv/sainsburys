const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
async function test() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      const record = () => {
        const bar = document.querySelector('#loadMeter')
        if (bar && window.stages.at(-1) !== bar.value) window.stages.push(bar.value)
      }
      window.stages = []
      new MutationObserver(record).observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['value'],
      })
    })
    await page.goto(process.env.SITE || pathToFileURL(__dirname + '/../index.html').href)
    await page.waitForSelector('#startLondon:enabled', { timeout: 20000 })
    assert(await page.evaluate(() => [['body', 'Inter'], ['#opening h1', 'Inter'], ['#startLondon', 'Inter']].every(([selector, font]) =>
      getComputedStyle(document.querySelector(selector)).fontFamily.includes(font))))
    assert(await page.evaluate(() => [...document.fonts].some(face =>
      face.family.includes('Inter') && face.status === 'loaded')))


    const stages = await page.evaluate(() => window.stages)
    assert.equal(stages.at(-1), 100)
    assert(stages.some((n) => n > 0 && n < 100))
    assert.deepEqual(
      stages,
      [...stages].sort((a, b) => a - b),
    )
    assert(await page.locator('#loadPanel').isHidden())
    await page.locator('#menuSound').tap()
    assert.equal(await page.locator('#audio').textContent(), 'Sound off')
    await page.locator('#menuSound').tap()
    assert.equal(await page.locator('#audio').textContent(), 'Sound on')
    await page.locator('#menuHelp').tap()
    assert(await page.locator('#help').isVisible())
    await page.locator('#resume').tap()
    assert(await page.locator('#help').isHidden())
    for (const [width, height, name] of [
      [1366, 768, 'Splash'],
      [390, 844, 'Mobile'],
      [667, 375, 'Compact'],
    ]) {
      await page.setViewportSize({ width, height })
      assert(
        await page
          .locator('#opening')
          .evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight),
      )
      const styles = await page.locator('#startLondon').evaluate((el) => {
        const css = getComputedStyle(el)
        return [css.backgroundColor, css.borderRadius, el.getBoundingClientRect().height >= 48]
      })
      assert.deepEqual(styles, ['rgb(240, 108, 0)', '2px', true])
      if (process.env.SHOTS) await page.screenshot({ path: name + '.jpg', quality: 92 })
      await page.locator('#aboutButton').tap()
      assert.match(await page.locator('#about').innerText(), /Maxim Semenov/)
      assert.match(await page.locator('#about').innerText(), /SW1X/)
      if (process.env.SHOTS) await page.screenshot({ path: name + 'About.jpg', quality: 92 })
      if (width === 390) await page.locator('#aboutDone').tap()
      else if (width === 667) {
        await page.locator('#about').evaluate((el) => (el.scrollTop = el.scrollHeight))
        await page.locator('#aboutClose').click()
      } else await page.keyboard.press('Escape')
      await page.waitForSelector('#about', { state: 'hidden' })
    }
    await page.locator('#startDrive').tap()
    await page.waitForSelector('#route')
    assert.match(await page.locator('#route').innerText(), /End drive/)
    assert.deepEqual(errors, [])
    console.log('Title and free drive passed')
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
