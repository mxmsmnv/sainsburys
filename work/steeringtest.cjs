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
 const page=await browser.newPage({hasTouch:true,viewport:{width:1280,height:800}})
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
 // Read position and heading from the game's live minimap marker.
 await page.evaluate(()=>{
  const radar=document.getElementById('radar').getContext('2d')
  const translate=radar.translate.bind(radar),rotate=radar.rotate.bind(radar)
  radar.translate=(x,z)=>{window.car={x,z};translate(x,z)}
  radar.rotate=a=>{window.car.angle=-a;rotate(a)}
 })
 const pose=()=>page.evaluate(()=>window.car)
 const press=async key=>{await page.keyboard.press(key);await go(2)}
 await go(1)
 for(const side of [-1,1]){
  await press('f')
  await page.mouse.move(640,450);await page.mouse.down()
  await page.mouse.move(640+side*96,352);await go(36)
  assert(await page.locator('#drivePad').isVisible())
  await page.mouse.move(640,352);await go(12)
  const end=await pose()
  console.log(side,end)
  assert((end.x+5.4)*side< -6&&end.z>19&&end.z<28)
  await page.mouse.up();await go(18,'Space')
  assert(!await page.locator('#drivePad').isVisible())
  const before=await pose()
  await page.mouse.move(640,450);await page.mouse.down()
  await page.mouse.move(640+side*96,550);await go(13)
  const reverse=await pose()
  assert.match(await page.locator('#place').innerText(),/Reverse/)
  assert((reverse.angle-before.angle)*side>.1)
  await page.mouse.up();await press('f')
 }
 await press('f')
 await page.keyboard.down('ArrowUp')
 await go(36,'ArrowRight');await go(12)
 await page.keyboard.up('ArrowUp')
 assert((await pose()).x< -11.4)
 await press('f');await press('f')
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
 const touch=await page.context().newCDPSession(page)
 const finger=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
 await finger('touchStart',188,492)
 await finger('touchMove',90,380);await go(36)
 assert(await page.locator('#drivePad').isVisible())
 await finger('touchMove',188,380);await go(12)
 await finger('touchEnd')
 assert((await pose()).x>2)
 assert(!await page.locator('#drivePad').isVisible())
 await go(16,'Space');await press('v')
 const parked=await pose()
 await finger('touchStart',188,492)
 await finger('touchMove',275,350);await go(12);await finger('touchEnd')
 assert(!await page.locator('#drivePad').isVisible())
 assert.deepEqual(await pose(),parked)
 await touch.detach()
 assert.deepEqual(errors,[])
 console.log('Drag steering, reverse turns, arrow keys, touch and cockpit passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
