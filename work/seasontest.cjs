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
  if(s===2)await shot('ClockPanel')
  await click('#timeDone')
  await go(4)
 }
 await go(4)
 for(const [s,t,name] of [[0,0,'SpringRise'],[1,1,'SummerDay'],[2,2,'AutumnDusk'],[3,3,'WinterNight'],[3,1,'WinterDay']]){
  await set(s,t)
  await shot(name)
 }
 await page.keyboard.press('t');await go(2)
 await page.locator('#hourSlider').evaluate(el=>{el.value=1439;el.dispatchEvent(new Event('input'))})
 await click('#cycleTime');await page.keyboard.press('Escape');await go(28)
 assert.equal(await page.locator('#timeButton').innerText(),'00:00')
 assert.equal(await page.locator('[data-season="0"]').getAttribute('aria-pressed'),'true')
 await set(3,3)
 await page.keyboard.press('f');await go(3)
 await go(23,'w');await shot('WinterDrive')
 await page.keyboard.press('f');await go(2)
 await go(201,'w');await shot('NightShop')
 await page.setViewportSize({width:390,height:844});await go(2)
 await click('#timeButton');await shot('ClockMobile')
 await click('#timeClose')
 assert.deepEqual(errors,[])
 console.log('Seasons, presets, midnight rollover, driving and mobile controls passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
