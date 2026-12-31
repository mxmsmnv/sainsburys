const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
async function test() {
  const { game } = await require('../build.cjs').build([{
    name: 'weather-frames',
    setup(build) {
      build.onLoad({filter: /shop[.]js$/}, ({path}) => ({
        contents: require('node:fs').readFileSync(path, 'utf8').replace(
          'const loop = new GameLoop(tick)', 'window.skyTest={T,scene,weather,renderShop};const loop = new GameLoop(tick)'),
      }))
    },
  }])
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
        while (n--) { cb((time += 50)) }
      }
    })
    await page.route('**/dist/game.js', route => route.fulfill({body: game, contentType: 'application/javascript'}))
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href)
    await page.waitForSelector('body > canvas:not(#radar)')
    const step = (n) => page.evaluate((n) => window.go(n), n)
    const press = (k) => page.keyboard.press(k)
    await step(1)
    await page.waitForSelector('#startShop:enabled')
    await press('Enter')
    await step(4)
    const count = await page.evaluate(() => {
      const { scene, weather } = window.skyTest
      const points = scene.getObjectByName('London weather')
      const { lampField, crossingBeacons, streetLeds } = scene.userData
      if (!lampField || !crossingBeacons || !streetLeds) throw Error('Missing lighting')
      const colours = new Set()
      let frames = 0
      for (const season of document.querySelectorAll('#timePanel [data-season]')) {
        season.click()
        for (const time of document.querySelectorAll('#timePanel [data-time]')) {
          time.click()
          for (const button of document.querySelectorAll('#timePanel [data-weather]')) {
            button.click()
            const slider = document.getElementById('strength')
            slider.value = time.dataset.time % 2 ? 100 : 10
            slider.dispatchEvent(new Event('input'))
            window.go(1)
            const mode = button.dataset.weather
            const rain = mode === 'rain', snow = mode === 'snow' || (mode === 'auto' && season.dataset.season === '3')
            const amount = slider.value / 100
            const expected = rain ? 13500 * amount : snow ? 7000 * amount : [560,0,800,0][season.dataset.season]
            if (weather.value.x !== (rain ? amount : 0) || weather.value.y !== (snow ? amount : 0) ||
                points.geometry.drawRange.count !== expected || points.visible !== !!expected)
              throw Error([season.textContent,time.textContent,mode,expected,points.geometry.drawRange.count].join(' '))
            colours.add(crossingBeacons.color.getHex())
            frames++
          }
        }
      }
      if (colours.size !== 2) throw Error('Static crossing light')
      return frames
    })
    assert.equal(count,64)
    if (process.env.SHOTS) for (const [name,season,time,mode,position,target] of [
      ['speed',1,1,'dry',[16,2.2,69.6],[14.37,2.3,66]],
      ['park',2,3,'rain',[-66,1.86,77],[-71,2,86]],
      ['cross',3,2,'snow',[6,2,23],[2,1.9,18.9]],
      ['street',0,1,'dry',[46,2,79],[46,3,91]],
    ]) {
      const data = await page.evaluate(([season,time,mode,position,target]) => {
        const { T,scene,renderShop } = window.skyTest
        for (const [key,value] of Object.entries({season,time,weather:mode}))
          document.querySelector('#timePanel [data-'+key+'="'+value+'"]').click()
        const view = new T.PerspectiveCamera(54,667/375,.035,110)
        view.position.set(...position)
        view.lookAt(...target)
        view.updateMatrixWorld()
        renderShop(scene,view)
        return document.querySelector('body>canvas:not(#radar)').toDataURL('image/jpeg',.92).split(',')[1]
      },[season,time,mode,position,target])
      require('node:fs').writeFileSync(name+'.jpg',Buffer.from(data,'base64'))
    }
    assert.deepEqual(errors,[])
    console.log(count,'weather combinations passed')
  } finally { await browser.close() }
}
test().catch(e => { console.error(e); process.exitCode = 1 })
