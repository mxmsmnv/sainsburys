const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(process.env.SITE||pathToFileURL(__dirname+'/../outputs/Sainsburys.html').href)
 await page.waitForSelector('#startShop:enabled',{timeout:20000})
 for(const [width,height,name] of [[1366,768,'Splash'],[390,844,'Mobile'],[667,375,'Compact']]){
 await page.setViewportSize({width,height})
 const styles=await page.locator('#startShop').evaluate(el=>{
 const css=getComputedStyle(el)
 return [css.backgroundColor,css.borderRadius,el.getBoundingClientRect().height>=48]
 })
 assert.deepEqual(styles,['rgb(240, 108, 0)','2px',true])
 if(process.env.SHOTS)await page.screenshot({path:name+'.jpg',quality:92})
 await page.locator('#aboutButton').tap()
 assert.match(await page.locator('#about').innerText(),/Maxim Semenov/)
 assert.match(await page.locator('#about').innerText(),/W13 9BZ/)
 if(process.env.SHOTS)await page.screenshot({path:name+'About.jpg',quality:92})
 if(width===390)await page.locator('#aboutDone').tap()
 else if(width===667){
 await page.locator('#about').evaluate(el=>el.scrollTop=el.scrollHeight)
 await page.locator('#aboutClose').click()
 }
 else await page.keyboard.press('Escape')
 await page.waitForSelector('#about',{state:'hidden'})
 }
 await page.locator('#startDrive').tap()
 await page.waitForSelector('#route')
 assert.match(await page.locator('#route').innerText(),/End drive/)
 assert.deepEqual(errors,[])
 console.log('Title and free drive passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
