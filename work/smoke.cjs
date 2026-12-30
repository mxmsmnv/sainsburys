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
 await page.goto(pathToFileURL(resolve(__dirname,'../outputs/Sainsburys.html')).href)
 await page.waitForSelector('canvas',{timeout:15000})
 await page.evaluate(()=>window.advance(1))
 await page.waitForSelector('#startShop:enabled')
 await page.keyboard.press('Enter')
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
 const click=id=>page.locator(id).click({force:true,timeout:3000})
 const check=async(id,pattern)=>assert.match(await page.locator(id).innerText(),pattern)
 // The optional practice drive can be exited without starting a purchase.
 await go(1);await page.keyboard.press('f');await go(2)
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
 if(process.env.INTERRUPT){
  const gear=process.env.BASKET?'Basket':'Trolley'
  await page.keyboard.press('f');await go(2)
  await check('#route',/End drive/)
  await go(7,'w');await page.keyboard.press('v');await go(2)
  await page.keyboard.press('f');await go(2)
  assert.equal(await page.locator('#bag').getAttribute('aria-label'),gear)
  assert(await page.locator('#equipment').isVisible())
 }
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
 await action(23);await shot("TillGear");await action(64)
 if(process.env.INTERRUPT){
  await page.keyboard.press('Escape');await go(2)
  assert(await page.locator('#controls').isHidden())
  await check('#count',/^2$/);await check('#sum',/£3\.40/)
  await action(23);await action(64)
 }
 await action(64)
 await check('#step',/Pay £3\.40/)
 await action(38);await action(85)
 await check('#step',/Open bag/)
 await action(38);await action(52)
 await click('#more');await go(38);await action(52)
 await check('#step',/Take receipt/)
 await action(62);await check('#receipt',/Paid by card · £3\.40/)
 await action(44);await click('#route');await go(273)
 await check('#place',/Bay 04/)
 await page.keyboard.press('b');await go(1)
 assert(await page.locator('#receipt').isVisible())
 await page.keyboard.press('b');await click('#route');await go(192)
 await check('#route',/Open boot/)
 await action(51);await check('#route',/Load bag 1 of 2/)
 await action(46);await check('#route',/Load bag 2 of 2/)
 await action(46);await check('#route',/Close boot/)
 await action(46);await check('#route',/Get in/)
 await action(110);await check('#route',/Start engine/)
 await action(48);await check('#route',/Drive away/)
 await action(4)
 if(process.env.INTERRUPT){
  await page.keyboard.press('b');await go(2)
  await check('#route',/Resume/)
  await shot('DrivingReceipt')
  await page.keyboard.press('Escape');await go(1)
  assert(await page.locator('#receipt').isHidden())
  await page.keyboard.press('b');await go(1)
  await page.locator('#closeReceipt').click({timeout:3000})
  assert(await page.locator('#receipt').isHidden())
  await action(2);await check('#route',/Pause/)
 }
 if(process.env.RUN_ROUTE==='east'){await page.keyboard.press('v');await go(1);await check('#carView',/Chase/)}
 // Accelerate, steer through three corners, then brake in the delivery area.
 const east=process.env.RUN_ROUTE==='east'
 const plan=east?[19,17,36,13,32,13,39]:[23,16,44,13,29,13,45]
 await page.keyboard.down('w')
 for(let i=0;i<plan.length;i++){
 const turnRight=(i===1)!==east
 await go(plan[i],i%2?(turnRight?'d':'a'):null)
 }
 await page.keyboard.up('w')
 await go(18,'Space')
 await check('#place',/Journey complete/)
 await click('#route');await go(4)
 await check('#sum',/£0\.00/)
 assert.deepEqual(errors,[])
 console.log('Passed shopping, payment, packing, receipt, exit, loading, driving, braking and restart')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
