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
 const page=await browser.newPage({viewport:{width:1024,height:640}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,350))})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
  let cb,time=0
  window.requestAnimationFrame=f=>cb=f
  window.advance=n=>{while(n--)cb(time+=50)}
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
 async function pan(dx,dy){
  await page.mouse.move(512,320);await page.mouse.down()
  await page.mouse.move(512+dx,320+dy);await page.mouse.up();await go(1)
 }
 const action=async n=>{await page.keyboard.press('e');await go(n)}
 const click=id=>page.locator(id).click({timeout:3000})
 const check=async(id,pattern)=>assert.match(await page.locator(id).innerText(),pattern)
 // The optional practice drive can be exited without starting a purchase.
 await go(1)
 await page.locator('#aboutLink').click()
 assert(await page.locator('#about').isVisible())
 await page.keyboard.press('Escape')
 await page.waitForSelector('#about',{state:'hidden'})
 await page.keyboard.press('f');await go(2)
 await check('#route',/End drive/)
 await click('#carView');await go(1)
 await check('#carView',/Chase/)
 await go(9,'s');await check('#place',/Reverse/)
 await page.keyboard.press('v');await go(1)
 await check('#carView',/Cockpit/)
 await go(12,'Space');await check('#place',/0 mph/)
 await page.keyboard.press('f');await go(1)
 assert(await page.locator('#roam').isVisible())
 // Enter and collect two distinct cartons.
 await go(1);await go(133,'w')
 await check('#bigBin',/Take trolley/)
 await page.keyboard.press('1');await go(15)
 await check('#smallBin',/Return basket/)
 await click('#smallBin');await go(1)
 await check('#smallBin',/Take basket/)
 await click(process.env.BASKET?'#smallBin':'#bigBin');await go(15)
 await go(67,'w');await go(32,'d')
 const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:name+'.jpg',quality:94})}
 await shot(process.env.BASKET?'HandBasket':'Push')
 await pan(-35,process.env.BASKET?75:-36);await action(32);await shot(process.env.BASKET?'BasketDrop':'CartDrop');await go(21);await pan(218,0)
 await page.mouse.click(570,327);await go(52);await pan(-148,-60)
 await page.keyboard.press('b');await go(1)
 await shot(process.env.BASKET?'FruitBasket':'CartFull')
 await page.keyboard.press('b');await go(1)
 await check('#sum',/£3\.40/)
 await check('#list',/Eager Orange 1L/)
 await check('#list',/Cawston Apple & Elderflower 1L/)
 await go(28,'a');await go(193,'w')
 const view=async(width,height)=>{await page.setViewportSize({width,height});await page.evaluate(()=>window.dispatchEvent(new Event('resize')));await go(3)}
 await shot('Approach')
 // Looking away and clicking a clear spot must not start the checkout behind us.
 await pan(400,0);await pan(385,0)
 await page.mouse.click(512,420);await go(1)
 assert(await page.locator('#controls').isHidden())
 await pan(-385,0);await pan(-400,0)
 await action(23);await shot('TillGear')
 await view(390,844);await shot('PhoneTill')
 assert(await page.locator('#step').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.clientHeight<=64))
 await click('#tillTouch');await go(65);await shot('PhoneScan')
 await click('#tillMini');await go(65);await shot('PhonePay')
 await check('#step',/Pay £3\.40/)
 await view(1280,800);await shot('CardTotal')
 await click('#step');await go(4);await shot('Reader')
 await click('#tillTouch');await go(28);await shot('TapCard');await go(58)
 await check('#step',/Open bag/);await shot('Paper')
 await click('#tillTouch');await go(38);await shot('PackTill')
 await click('#tillTouch');await go(55)
 await click('#more');await go(38);await click('#step');await go(54)
 await check('#step',/Take receipt/);await shot('PrintTill')
 await click('#tillTouch');await go(62);await shot('Invoice')
 await check('#receipt',/Paid by card · £3\.40/)
 await click('#step');await go(44)
 assert.deepEqual(errors,[])
 console.log('Click and mobile checkout passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
