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
 const snap=async name=>{
  if(process.env.SHOTS)await page.screenshot({path:name+'.jpg',quality:93})
 }
 const check=async street=>assert.match(await page.locator('#place').innerText(),new RegExp(street+' .*22 mph'))
 await go(1);await page.keyboard.press('f');await go(2)
 for(const [n,road] of [[29,'Melbourne Road'],[89,'Grove Road']]){
  await page.keyboard.down('w')
  await go(23);await go(16,'d');await go(42);await go(13.2,'a')
  await go(n);await go(13.2,'a');await go(42)
  await check(road)
  if(n===89)await snap('GroveCrossing')
  await go(51);await go(13.2,'a');await go(n);await go(13.2,'a');await go(44)
  await check('Broadway')
  await page.keyboard.up('w')
  await page.keyboard.press('f');await go(2)
  await page.keyboard.press('f');await go(2)
 }
 await page.keyboard.down('w')
 await go(23);await go(16,'d');await go(42);await go(13.2,'a')
 await go(38);await check('Melbourne Road')
 await go(24);await snap('WestRow')
 await go(36);await check('Grove Road');await snap('GroveStreet')
 await go(32);await check('West Avenue');await snap('GardenSquare')
 await go(19);await go(13.2,'a')
 await go(24);await check('Park Lane');await snap('ParkLane')
 await go(69);await go(13.2,'a')
 await go(22);await check('East Avenue');await snap('EastRow')
 await go(31);await check('Grove Road')
 await go(60);await check('Melbourne Road')
 await go(36);await go(13.2,'a');await go(44)
 await check('Broadway');await snap('BackAtShop')
 await page.keyboard.up('w');await go(18,'Space')
 assert.match(await page.locator('#place').innerText(),/0 mph/)
 assert.deepEqual(errors,[])
 console.log('Full perimeter of three blocks and return to Broadway passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
