const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')

async function test() {
  const browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']})
  try {
    for (const mobile of [false, true]) {
      const page = await browser.newPage({
        viewport: mobile ? {width:844,height:390} : {width:1280,height:720},
        hasTouch:mobile, isMobile:mobile
      })
      page.setDefaultTimeout(18000)
      const errors = []
      page.on('pageerror', e => { errors.push(e.message); console.error(e.message.slice(0,180)) })
      await page.addInitScript(() => {
        let cb, time = 0
        window.requestAnimationFrame = f => cb = f
        window.advance = n => { while(n--) cb(time += 50) }
      })
      const go = n => page.evaluate(n => window.advance(n), n)
      const marker = () => page.locator('#shopperDot').getAttribute('transform')
      const lock = state => page.waitForFunction(s => !!document.pointerLockElement === s, state, {polling:50,timeout:3500})
      await page.goto(pathToFileURL(__dirname + '/../docs/index.html').href)
      await page.waitForSelector('canvas')
      await go(1)
      await page.waitForSelector('#startShop:enabled')
      if (mobile) await page.tap('#startShop')
      else await page.click('#startShop')
      await go(1)
      await lock(!mobile)
      let release, turn
      if (mobile) {
        const session = await page.context().newCDPSession(page)
        const touch = (type,...touchPoints) => session.send('Input.dispatchTouchEvent',{type,touchPoints})
        const stick = await page.locator('#stick').boundingBox()
        const left = {id:1,x:stick.x+stick.width/2,y:stick.y+stick.height/2-30}
        const right = {id:2,x:595,y:205}
        await touch('touchStart',left)
        turn = async () => {
          await touch('touchStart',left,right)
          await touch('touchMove',left,{...right,x:655})
        }
        release = () => touch('touchEnd')
      } else {
        await page.keyboard.down('w')
        turn = () => page.mouse.move(700,360)
        release = () => page.keyboard.up('w')
      }
      await go(201)
      assert(await page.isVisible('#storeMap'))
      const before = await marker()
      await turn()
      await go(5)
      const after = await marker()
      await release()
      assert.notEqual(before.split(' rotate')[0],after.split(' rotate')[0], 'Walking stopped')
      assert.notEqual(before.split('rotate')[1],after.split('rotate')[1], 'Camera did not turn')
      if (!mobile) {
        await page.keyboard.press('m')
        await go(1)
        await lock(false)
        await page.keyboard.press('m')
        await page.keyboard.press('q')
        await lock(true)
        await page.keyboard.press('b')
        await go(1)
        await lock(false)
      }
      assert.deepEqual(errors,[])
      console.log(mobile ? 'Two-finger walk and turn passed' : 'Hands-free mouse look, map and bag passed')
      await page.close()
    }
  } finally { await browser.close() }
}
test().catch(e => {console.error(e);process.exitCode=1})
