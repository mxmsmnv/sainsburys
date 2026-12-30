const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
async function test(){
 const browser=await chromium.launch({
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
  headless:true,args:['--enable-unsafe-swiftshader']
 })
 try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,350))})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
  let cb,time=0
  window.requestAnimationFrame=f=>cb=f
  window.advance=n=>{while(n>0){cb(time+=50*Math.min(1,n));n--}}
 })
 await page.goto(process.env.SITE||pathToFileURL(resolve(__dirname,'../docs/index.html')).href)
 await page.waitForSelector('canvas',{timeout:15000})
 await page.evaluate(()=>window.advance(1))
 await page.waitForSelector('#startShop:enabled')
 await page.keyboard.press('Enter')
 await page.evaluate(() => document.exitPointerLock?.()) // Exercise cursor and drag controls.
 const go=async(n,k)=>{
  if(k)await page.keyboard.down(k)
  await page.evaluate(n=>window.advance(n),n)
  if(k)await page.keyboard.up(k)
 }
 const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:name+'.jpg',quality:94})}
 const click=async q=>{await page.locator(q).click({timeout:3000});await go(2)}
 const set=async(s,t)=>{
  await click('#timeButton')
  await click('[data-season="'+s+'"]')
  await click('[data-time="'+t+'"]')

  await click('#timeDone')
  await go(4)
 }
 await go(4)
 await click('#timeButton')
 const choose=async name=>click('[data-weather="'+name+'"]')
 await choose('rain')
 await page.locator('#strength').evaluate(el=>{el.value=90;el.dispatchEvent(new Event('input'))})
 const fits = () => page.locator('#timePanel').evaluate(el =>
   el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)
 assert(await fits(), 'Rain controls fit without scrolling')
 await shot('RainPanel')
 await click('#timeDone')
 await go(7)
 await shot('Shower')
 const current=()=>page.locator('#timeButton').getAttribute('data-weather')
 assert.equal(await current(),'rain')
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('grocery.sky')).strength),90)
 await set(2,2)
 assert.equal(await current(),'rain')
 await go(3);await shot('RainDusk')
 await page.keyboard.press('f');await go(30)
 await page.keyboard.press('v');await go(5);await shot('RainCabin')
 await page.keyboard.press('f');await go(3)
 await click('#timeButton')
 await choose('dry')
 assert.equal(await current(),null)
 await choose('snow')
 assert.equal(await current(),'snow')
 await choose('auto')
 assert.equal(await current(),null)
 await click('[data-season="3"]')
 assert.equal(await current(),'snow')
 await page.setViewportSize({width:390,height:844});await go(2)
 await choose('rain');await shot('RainMobile')
 for(const [width,height] of [[320,568],[844,390],[390,844]]){
  await page.setViewportSize({width,height})
  assert(await fits(), 'Weather controls fit at '+width+' × '+height)
 }
 await click('#timeDone')
 await page.setViewportSize({width:1280,height:800})
 await page.waitForFunction(()=>document.querySelector('canvas').clientWidth===1280,null,{polling:50,timeout:3000})
 await go(155,'w');await go(2);await shot('RainShop')
 assert.deepEqual(errors,[])
 console.log('Precipitation, intensity, seasonal mode, driving and mobile passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
