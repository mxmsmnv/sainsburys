const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')

async function test() {
  const browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']})
  try {
    for (const mobile of [false, true]) {
      const page = await browser.newPage({
        viewport: mobile ? {width:844,height:390} : {width:1280,height:720},
        hasTouch:mobile, isMobile:mobile,
        ...(mobile ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1', deviceScaleFactor: 3 } : {})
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
      await page.goto(pathToFileURL(__dirname + '/../index.html').href)
      await page.waitForSelector('canvas')
      await go(1)
      await page.waitForSelector('#startShop:enabled')
      if (mobile) {
        const startup = await page.evaluate(() => {
          const canvas = document.querySelector('body > canvas')
          return [document.getElementById('loadMeter').value, canvas.width * canvas.height]
        })
        assert.equal(startup[0], 100)
        assert(startup[1] > 0 && startup[1] <= 780000)
        await page.tap('#startShop')
      }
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
      if (mobile) {
        // Simulate the permission flow and screen-relative orientation without a real device.
        await page.evaluate(() => {
          window.allowMotion = false
          window.DeviceOrientationEvent = class extends Event {
            static async requestPermission() {
              return window.allowMotion ? 'granted' : 'denied'
            }
          }
          window.rotatePhone = alpha => {
            const event = new Event('deviceorientation')
            const angle = screen.orientation?.angle || 0
            event.alpha = alpha
            event.beta = angle === 0 ? 90 : 0
            event.gamma = angle === 90 ? -90 : angle === 0 ? 0 : 90
            dispatchEvent(event)
          }
        })
        await page.tap('#motionButton')
        await page.tap('#motionEnable')
        assert.match(await page.locator('#motionPanel [role=status]').innerText(), /blocked/)
        await page.evaluate(() => { window.allowMotion = true })
        await page.tap('#motionEnable')
        await page.evaluate(() => window.rotatePhone(0))
        await go(3)
        const facing = await marker()
        assert.equal(await page.locator('#motionButton').getAttribute('aria-pressed'), 'true')
        await page.evaluate(() => {
          window.rotatePhone(0)
          window.rotatePhone(10)
          window.advance(4)
        })
        assert.notEqual((await marker()).split('rotate')[1], facing.split('rotate')[1], 'Motion did not turn camera')
        await page.tap('#motionButton')
        await page.tap('#motionEnable')
        await page.evaluate(() => { window.rotatePhone(170); window.advance(2) })
        const centred = await marker()
        await page.tap('#motionButton')
        await page.tap('#motionOff')
        await page.evaluate(() => { window.rotatePhone(178); window.advance(2) })
        assert.equal(await marker(), centred)
        assert.equal(await page.locator('#motionButton').getAttribute('aria-pressed'), 'false')
        console.log('Simulated phone permission, camera turn, recenter and disable passed')
        // Hold two pedals like a driver would. A long press must not select text or open a menu.
        await page.reload()
        await page.waitForSelector('canvas')
        await go(1)
        await page.waitForSelector('#startDrive:enabled')
        await page.tap('#startDrive')
        await go(3)
        await page.evaluate(() => {
          window.menus = []
          window.addEventListener('contextmenu', e => window.menus.push(e.defaultPrevented))
        })
        const session = await page.context().newCDPSession(page)
        const touch = (type,...touchPoints) => session.send('Input.dispatchTouchEvent',{type,touchPoints})
        const at = async (id, n) => {
          const b = await page.locator(id).boundingBox()
          assert(b.width >= 48 && b.height >= 48, id + ' is too small to touch')
          return {id:n,x:b.x+b.width/2,y:b.y+b.height/2}
        }
        const gas = await at('#gas',1), left = await at('#left',2)
        await touch('touchStart',gas)
        await touch('touchStart',gas,left)
        await page.waitForTimeout(900)
        await go(12)
        assert.deepEqual(await page.locator('#pedals .held').evaluateAll(l => l.map(b => b.id)), ['left','gas'])
        assert.match(await page.locator('#dash').getAttribute('aria-label'), /^[1-9]\d* miles per hour, drive/)
        assert.equal(await page.evaluate(() => String(getSelection())), '')
        assert(await page.evaluate(() => window.menus.every(Boolean)), 'Long press opened a menu')
        assert(await page.evaluate(() => ['touchstart','contextmenu','selectstart'].every(type =>
          !document.querySelector('#gas').dispatchEvent(new Event(type,{bubbles:true,cancelable:true})))))
        await touch('touchEnd')
        await go(1)
        assert.equal(await page.locator('#pedals .held').count(), 0)
        console.log('Two-pedal touch driving passed')
        await page.setViewportSize({ width: 390, height: 664 })
        await go(3)
        const controls = await page.evaluate(() =>
          ['#hud .pill', '#route', '#carView', '#toolToggle', '#left', '#right', '#reverse', '#brake', '#gas'].map(selector => {
            const el = document.querySelector(selector)
            const { left, top, width, height, right, bottom } = el.getBoundingClientRect()
            const hit = document.elementFromPoint(left + width / 2, top + height / 2)
            return { selector, top, left, right, bottom, visible: el.contains(hit) || selector === '#hud .pill' }
          }))
        for (const [i, box] of controls.entries()) {
          assert(box.visible && box.left >= 0 && box.right <= 390, JSON.stringify(box))
          assert(i < 4 ? box.bottom <= 60 : box.top >= 520 && box.bottom <= 664, box.selector)
          assert(!controls.slice(i + 1).some(other => box.right > other.left && box.left < other.right &&
            box.bottom > other.top && box.top < other.bottom), 'Overlap with ' + box.selector)
        }
        await page.tap('#carView')
        await go(1)
        assert.match(await page.locator('#carView').innerText(), /Chase/)
        await page.tap('#toolToggle')
        assert(await page.locator('#tools').isVisible())
        await page.tap('#audio')
        assert(await page.locator('#tools').isHidden())
        console.log('Portrait driving HUD and camera passed')
      }
      assert.deepEqual(errors,[])
      console.log(mobile ? 'Two-finger walk and turn passed' : 'Hands-free mouse look, map and bag passed')
      await page.close()
    }
  } finally { await browser.close() }
}
test().catch(e => {console.error(e);process.exitCode=1})
