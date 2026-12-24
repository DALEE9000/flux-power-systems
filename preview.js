const { chromium }=require('playwright-core'),path=require('path'),fs=require('fs')
;(async()=>{
 fs.mkdirSync('.qa',{recursive:true})
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage()
 page.on('console',m=>console.log(m.text().slice(0,130)))
 page.on('pageerror',m=>console.log(m))
 for(const x of process.argv.slice(2)){
 await page.goto('about:blank')
 const [w,h,id,mode]=x.split('-')
 await page.setViewportSize({width:+w,height:+h})
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href+'#'+id)
 await page.evaluate(()=>document.fonts.ready)
 if(mode==='off')await page.locator('[data-index="0"]').click()
 if(mode==='math')await page.locator('#tab1').click()
 if(mode==='grid')await page.locator('[data-action="grid"]').click()
 if(mode==='focus')await page.locator('[data-action="expand"]').click()
 if(mode==='motion')await page.locator('[data-id="schematic"]').click()
 if(mode?.includes('meter')){if(mode.includes('schematic'))await page.locator('[data-id=schematic]').click();if(id==='1')await page.locator('[data-index="0"]').click();await page.locator('#measure').click()}
 if(mode?.includes('tutor')){
  await page.locator('#tutor-launch').click()
  if(mode.includes('ask')){await page.locator('[data-source=offline]').click();await page.locator('#thread .suggestion').click()}
  if(mode.includes('connect'))await page.locator('[data-source=chatgpt]').click()
 }
 await page.waitForTimeout(300)
 await page.screenshot({path:`.qa/${x}.png`,fullPage:mode==='math'})
 }
 }finally{await browser.close()}
})()
