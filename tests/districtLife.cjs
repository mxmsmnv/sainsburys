const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
async function test() {
  const { game } = await require('../build.cjs').build([{
    name: 'district-frames',
    setup(build) {
      build.onLoad({filter: /shop[.]js$/}, ({path}) => ({
        contents: require('node:fs').readFileSync(path, 'utf8').replace(
          'const loop = new GameLoop(tick)', 'window.lifeTest={T,scene,p,traffic,bus,weather,renderShop,space};const loop = new GameLoop(tick)'),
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
    const visit=async (x,z,season=1)=>{
      await page.evaluate(([x,z,season])=>{
        const {p}=window.lifeTest
        document.querySelector('#timePanel [data-season="'+season+'"]').click()
        document.querySelector('#timePanel [data-time="1"]').click()
        document.querySelector('#timePanel [data-weather="dry"]').click()
        p.set(x,1.61,z)
        window.go(3)
      },[x,z,season])
    }
    const capture=async (name,eye,goal)=>{
      if(!process.env.SHOTS) return
      const data=await page.evaluate(([eye,goal])=>{
        const {T,scene,renderShop}=window.lifeTest
        const view=new T.PerspectiveCamera(49,667/375,.035,108)
        view.position.set(...eye)
        view.lookAt(...goal)
        view.updateMatrixWorld()
        renderShop(scene,view)
        return document.querySelector('body>canvas:not(#radar)').toDataURL('image/jpeg',.94).split(',')[1]
      },[eye,goal])
      require('node:fs').writeFileSync(name+'.jpg',Buffer.from(data,'base64'))
    }
    await visit(-71,77)
    assert(await page.locator('#restBench').isVisible())
    await press('e')
    await step(4)
    assert.equal(await page.locator('body.resting').count(),1)
    await capture('seat',[-69.68,1.15,78.1],[-71,.96,75.8])
    await capture('portrait',[-71,1.41,76.36],[-71,1.36,75.82])
    await page.locator('#restBench').tap()
    await step(2)
    assert.equal(await page.locator('body.resting').count(),0)
    await capture('jets',[-64,2.37,79],[-64,1.36,87])
    const state=()=>page.evaluate(()=>{
      const {scene,bus,traffic}=window.lifeTest
      return [scene.getObjectByName('Children playing').userData.game,
        scene.getObjectByName('Teen rally').userData.game,
        scene.getObjectByName('Lennox fountain').visible,bus.routes.length,traffic.cars.length]
    })
    await visit(-67,101,0)
    assert.deepEqual(await state(),['Badminton','Badminton',true,2,18])
    await capture('games',[-63,1.34,102],[-63,1.3,97])
    await visit(-67,101,3)
    assert.deepEqual(await state(),['Snowballs','Snowballs',true,2,18])
    await capture('snow',[-63,1.34,102],[-63,1.3,97])
    await visit(-49,88,2)
    assert.deepEqual(await state(),['Catch','Catch',true,2,18])
    await visit(-49,71)
    const [ax,az]=await page.evaluate(()=>{
      const anna=window.lifeTest.scene.getObjectByName('anna')
      if(!anna.visible)throw Error('Missing pushchair')
      return [anna.position.x,anna.position.z]
    })
    await capture('pram',[ax+2.55,1.36,az+1.26],[ax,.96,az+.4])
    await visit(0,82)
    const bikes=await page.evaluate(()=>window.lifeTest.scene.children.filter(a=>a.visible && ['Scooter','Bicycle'].includes(a.name)).map(a=>[a.name,...a.position.toArray()]))
    assert(bikes.some(([name])=>name==='Scooter'))
    assert(bikes.some(([name])=>name==='Bicycle'))
    for(const [name,x,y,z] of bikes) if(name==='Scooter')await capture('scoot',[x+2,1.5,z+3],[x,1,z])
    await visit(19,61)
    await capture('lights',[20,1.82,57],[20,1.83,67])
    for(const [i,name] of [[7,'police'],[8,'ambulance']]){
      const {x,z,dx,dz}=await page.evaluate(i=>{
        const {x,z,dx,dz}=window.lifeTest.traffic.cars[i]
        return {x,z,dx,dz}
      },i)
      await capture(name,[x-4*dz+2*dx,1.78,z+4*dx+2*dz],[x,1,z])
    }
    assert.deepEqual(errors,[])
    console.log('Bench, two services, street fleet, seasonal park games and fountain passed')
  } finally {await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
