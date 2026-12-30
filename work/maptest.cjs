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
 await page.goto(process.env.SITE||pathToFileURL(resolve(__dirname,'../outputs/Sainsburys.html')).href)
 await page.waitForSelector('canvas',{timeout:15000})
 await page.evaluate(()=>window.advance(1))
 await page.waitForSelector('#startShop:enabled')
 await page.locator('#startShop').click()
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

 const marker=()=>page.locator('#shopperDot').getAttribute('transform')
 async function shot(name){if(process.env.SHOTS)await page.screenshot({path:name+'.jpg',quality:94})}
 await go(1);await go(115,'w')
 assert(await page.locator('#storeMap').isVisible())
 await page.mouse.click(512,465);await go(2)
 await check('#mapAction',/Stop/)
 await page.keyboard.press('Escape');await go(1)
 await check('#mapAction',/Click to walk/)
 await page.keyboard.press('m')
 await shot('Plan')
 const zone=n=>page.locator('[data-zone="'+n+'"]')
 const dragFrom=await zone(1).boundingBox(),dragTo=await zone(2).boundingBox()
 await page.mouse.move(dragFrom.x+12,dragFrom.y+6)
 await page.mouse.down();await page.mouse.move(dragTo.x+18,dragTo.y+8,{steps:4})
 await page.mouse.up();await go(8)
 await check('#mapAction',/Breakfast/)
 await shot('Route')
 await go(105)
 assert(await page.locator('#hint').isVisible())
 await shot('BreakfastMap')
 await check('#mapAction',/Click to walk/)
 await check('#hint',/Pick up/)
 await action(1);await click('#smallBin');await go(56);await check('#count',/1/)
 for(const [n,x,y] of [[7,169,79],[0,73,190],[12,28,63],[3,169,165],[10,178,204],[8,120,36]]){
 await click('[data-zone="'+n+'"]')
 await go(185)
 const [,a,b]=(await marker()).match(/translate\(([\d.]+) ([\d.]+)/)
 assert(Math.hypot(a-x,b-y)<3,'Wrong destination '+n)
 await check('#mapAction',/Click to walk/)
 }
 await check('#hint',/Self checkout/)
 assert.deepEqual(errors,[])
 console.log('Map navigation passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
