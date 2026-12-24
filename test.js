const {chromium}=require('playwright-core')
const path=require('path'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const bundle=path.resolve("Flux - Power Systems.html")
const scripts=['course','systems','models','grid'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')
const {labs,lessons,corridor}=vm.runInNewContext(scripts+'\n'+fs.readFileSync('explorer.js','utf8')+'\n;({labs,lessons,corridor})')
const answers=[[0,3,6],[1.5,4],[6,4],[4,20],[12,12,2],[8,4],[12,12],[4,4],[10,300],[4,4],
 [150,1],[10,100,1],[400,-1],[100,10,10],[100,100],[170,60],[12,32],[10,60],[8,8],[400,20],
 [100,-2,20],[1200,3],[20,6],[50,1440],[400,75],[60,190],[100,10],[.8,.9],[100,.2],[.8,.5],
 [120,6],[1,0],[3,1],[110,70],[0,80],[1,60],[.01,.02],[0,14],[5,1],[20,50,50]]
const render=require('katex').renderToString
assert.equal(labs.length,40)
for(const [k,l] of lessons.entries()){
 assert.equal(l.idea.split('|').length,2,l.title)
 assert.equal(l.derive.split('|').length,2,l.title)
 assert.equal(l.options.length,3)
 render(l.math,{displayMode:true,strict:'error',throwOnError:true})
 const lab=labs[k]
 assert.ok(lab.calc(...answers[k])[2],l.title)
 assert.ok(!lab.calc(...lab.inputs.map(o=>o.value))[2],l.title)
 function boundaries(arr){
  const o=lab.inputs[arr.length]
  if(o){for(const n of o.on?[0,1]:[o.min,o.value,o.max])boundaries([...arr,n]);return}
  const [metrics,s]=lab.calc(...arr)
  for(const m of metrics)assert.ok(typeof m.value==='string'||Number.isFinite(m.value),l.title)
  if(s.traces)for(const [_,f] of s.traces)for(let j=0;j<=20;j++)assert.ok(Number.isFinite(f(s.xmin+(s.xmax-s.xmin)*j/20)),l.title)
 }
 boundaries([])
}
assert.equal(labs[0].calc(1,3,6)[0][1].value,1.5)
assert.equal(labs[27].calc(.8,1)[0][0].value,'No root')
assert.ok(labs[37].calc(4,14)[0][0].value>6.57)
const equal=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} differs from ${b}`)
for(const x of [1,5,10,24])for(const y of [1,6,12,24]){
 const [drops]=labs[5].calc(x,y)
 equal(drops[0].value+drops[1].value,12)
 const [node]=labs[7].calc(x,y)
 equal((12-node[0].value)/x+node[1].value,node[0].value/6)
}
equal(labs[11].calc(10,100,1)[0][1].value,5*(1-Math.exp(-1)))
equal(labs[22].calc(20,6)[0][1].value,.2)
for(const p of [10,30,60])for(const v of [30,60,120]){
 const path=corridor(p,v)
 equal(path.loss,labs[25].calc(p,v)[0][1].value)
 equal(path.output,Math.sqrt(3)*path.sending*path.current)
 equal(path.loss,4*corridor(p,2*v).loss)
}
for(const p of [.1,.8,1.2])for(const q of [-.2,.1,.4]){
 const [v,t]=labs[27].calc(p,q)[0].map(m=>m.value)
 equal(-4*v*Math.sin(t*Math.PI/180),p)
 equal(4*v*(Math.cos(t*Math.PI/180)-v),q)
}
equal(labs[36].calc(.01,.02)[0][0].value,.99)
assert.ok(labs[39].calc(20,50,50)[2])
assert.ok(!labs[39].calc(20,40,60)[2])
console.log('40 derivations, boundary values and lab targets verified')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const errors=[]
 try{
 const page=await browser.newPage({viewport:{width:1360,height:900}})
 await page.context().setOffline(true)
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 page.on('requestfailed',r=>errors.push('Failed '+r.url().slice(0,100)))
 await page.goto(require('url').pathToFileURL(bundle).href)
 await page.evaluate(()=>document.fonts.ready)
 await page.locator('.pin0').click()
 assert.ok(await page.locator('.popover').isVisible())
 await page.keyboard.press('Escape')
 await page.locator('[data-id=schematic]').click()
 assert.ok(await page.locator('#scene').getByText('0.50 A').isVisible())
 await page.locator('[data-id=hardware]').click()
 await page.locator('.blade-hit').click()
 assert.match(await page.locator('#meters').innerText(),/0.00 A/)
 await page.locator('[data-action=reset]').click()
 await page.locator('[data-action=expand]').click()
 await page.keyboard.press('Escape')
 await page.locator('[data-action=grid]').click()
 assert.match(await page.locator('#balance').innerText(),/30.75 MW/)
 await page.locator('#receiving').fill('120')
 assert.match(await page.locator('#balance').innerText(),/30.19 MW/)
 for(const button of await page.locator('.component').all())await button.click()
 await page.keyboard.press('Escape')
 await page.locator('[data-action=library]').click()
 await page.locator('[data-action=group]').click()
 assert.equal(await page.locator('.seminar').count(),8)
 await page.keyboard.press('Escape')
 await page.locator('[data-action=save]').click()
 await page.locator('#tab3').click()
 await page.locator('#content textarea').fill('Notes <test> & É ±')
 await page.reload()
 await page.locator('#tab3').click()
 assert.equal(await page.locator('#content textarea').inputValue(),'Notes <test> & É ±')
 await page.locator('[data-action=saved]').click()
 assert.equal(await page.locator('.result').count(),1)
 await page.keyboard.press('Escape')
 await page.keyboard.press('/')
 await page.locator('#query').fill('observability')
 await page.keyboard.press('Enter')
 await page.locator('h1').getByText('Observability').or(page.getByRole('heading',{name:'Observability'})).first().waitFor({timeout:3000})
 await page.evaluate(()=>document.fonts.ready)
 for (const w of [1360,1050,915,768,390,320]){
  await page.setViewportSize({width:w,height:850})
  const result=await page.evaluate(({w,answers})=>{
   let issues=[]
   const issue=(n,field)=>issues.push(`${w} #${n+1} ${field}`)
   for(let n=0;n<lessons.length;n++){
    current=n;render()
    function check(){
     if(document.documentElement.scrollWidth>innerWidth+1)issue(n,'page overflow')
     for(const el of $$('#meters, .toolbar, #controls, .control, #tabs, .meta, #scene, .page')){
      if(el.scrollWidth>el.clientWidth+3)issue(n,el.className+' overflow '+el.scrollWidth+' > '+el.clientWidth)
     }
     if($('#scene').innerHTML.match(/undefined|NaN|Infinity/))issue(n,'invalid visual')
     if(!$('#scene svg'))issue(n,'missing drawing')
    }
    check()
    if(w===1360){
     if(modes[n]&&n!==0){
      $('[data-id=schematic]').click()
      $('[data-action=motion]').click()
      $('[data-action=motion]').click()
      $('#angle').value=90;$('#angle').dispatchEvent(new Event('input'))
      if($('#deg').textContent!=='90°'||!$('#sweep circle'))issue(n,'motion failed')
      check();$('[data-id=hardware]').click()
     }
     $('#tab1').click()
     if(!$('.katex')||$('.katex-error'))issue(n,'bad math')
     $('#tab2').click()
     const controls=$$('#controls input')
     for(const [i,el] of controls.entries()){
      if(el.type==='checkbox')el.checked=!!answers[n][i]
      else el.value=answers[n][i]
      el.dispatchEvent(new Event('input',{bubbles:true}))
     }
     if(!db.tasks.includes(n))issue(n,'missed goal '+inputs)
     $('.choices button[data-id="'+(n+1)%3+'"]').click()
     if(!$('.retry'))issue(n,'missed feedback')
     $('.choices button[data-id="'+n%3+'"]').click()
     if(!completed(n))issue(n,'incomplete')
     check()
    }
   }
   return issues
  },{w,answers})
  console.log(w,'layout warnings',result.length,result.slice(0,20))
  errors.push(...result)
 }
 assert.match(await page.locator('#progress').textContent(),/100%/)
 console.log('Browser and interaction issues:',errors.length,errors.slice(0,10))
 assert.equal(errors.length,0)
 } finally {await browser.close()}
})()
