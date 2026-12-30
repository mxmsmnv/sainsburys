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
 const page=await browser.newPage({hasTouch:true,viewport:{width:1024,height:640}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,350))})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
  window.steps=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(args[1]>=7.98&&args[1]<=10&&args[2]<.36)window.steps.push(this.playbackRate.value)
   return start.apply(this,args)
  }
  let cb,time=0
  window.requestAnimationFrame=f=>cb=f
  window.advance=n=>{while(n--)cb(time+=50)}
 })
 await page.goto(process.env.SITE||pathToFileURL(resolve(__dirname,'../docs/index.html')).href)
 await page.waitForSelector('canvas',{timeout:15000})
 await page.evaluate(()=>window.advance(1))
 await page.waitForSelector('#startShop:enabled')
 await page.locator('#startShop').click()
 await page.evaluate(() => document.exitPointerLock?.()) // Exercise cursor and drag controls.
 const go=async(n,k)=>{
  if(k)await page.keyboard.down(k)
  await page.evaluate(n=>window.advance(n),n)
  if(k)await page.keyboard.up(k)
 }
 await go(1)
 await page.waitForTimeout(250)
 const rates=()=>page.evaluate(()=>window.steps)
 await go(40,'w')
 const walking=await rates()
 assert.equal(walking.length,5)
 await go(10)
 assert.deepEqual(await rates(),walking)
 await page.keyboard.press('v')
 await page.keyboard.down('Shift')
 await go(40,'w')
 await page.keyboard.up('Shift')
 const running=(await rates()).slice(walking.length)
 assert(running.length>=6&&running.length<=7)
 assert(Math.max(...running)>Math.max(...walking))
 await go(14)
 assert.equal((await rates()).length,walking.length+running.length)
 assert.deepEqual(errors,[])
 console.log('Footfalls over two seconds',walking.length,running.length)
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
