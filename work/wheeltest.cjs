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
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop&&Math.abs(this.buffer.duration-3.6)<.001){
    const level=this.context.createAnalyser()
    level.fftSize=2048
    this.connect(level)
    window.wheelLevel=()=>{
     const data=new Float32Array(level.fftSize)
     level.getFloatTimeDomainData(data)
     return Math.sqrt(data.reduce((a,v)=>a+v*v,0)/data.length)
    }
   }
   return start.apply(this,args)
  }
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
 const click=id=>page.locator(id).click({force:true,timeout:3000})

 async function shot(name){if(process.env.SHOTS)await page.screenshot({path:name+'.jpg',quality:94})}

 await go(1);await go(44,'w')
 await page.mouse.move(140,300);await page.mouse.down({button:'right'})
 await page.mouse.move(472,300);await page.mouse.up({button:'right'})
 await page.mouse.wheel(0,-600);await page.waitForTimeout(120);await go(14)
 await shot('Portrait')
 await page.mouse.wheel(0,600);await page.waitForTimeout(110)
 await go(26,'w')
 assert(await page.evaluate(()=>document.fonts.check('800 24px Nunito')))
 assert(await page.locator('#bigBin').evaluate(el=>getComputedStyle(el,'::before').maskImage!=='none'))
 await shot('Shopper');await click('#bigBin');await go(14)
 await shot('AtDoor')
 await pan(0,-298);await shot('LookUp')
 await pan(0,298);await shot('LookBack')
 await page.keyboard.press('v');await go(4)
 await go(2,'w')
 await shot('Rolling')
 await page.waitForTimeout(180)
 const on=await page.evaluate(()=>window.wheelLevel())
 assert(on>.01,on)
 await go(5)
 await page.waitForTimeout(420)
 const off=await page.evaluate(()=>window.wheelLevel())
 assert(off<.001,off)
 await page.keyboard.press('v');await go(2)
 await go(39,'w');await go(4);await shot('InShop')
 await page.keyboard.press('v');await go(8);await shot('MarketWalk')
 await page.keyboard.press('v');await go(1)
 await page.keyboard.press('b');await go(2);await shot('InspectCart')
 assert.deepEqual(errors,[])
 console.log('Wheel signal while moving and after stop',on,off)
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
