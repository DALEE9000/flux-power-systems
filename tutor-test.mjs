import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { generateKeyPair, SignJWT } from 'jose'
import { start, checkClaude, streamed, direct } from './tutor-server.mjs'

async function tests(){
 assert.equal(direct('openid resource.invoke'),false)
 assert.throws(()=>checkClaude({loggedIn:true,apiProvider:'firstParty',authMethod:'api_key',subscriptionType:'max'}))
 assert.throws(()=>checkClaude({loggedIn:true,apiProvider:'firstParty',authMethod:'claude.ai',subscriptionType:'max',apiKeySource:'console'}))
 assert.equal(checkClaude({loggedIn:true,apiProvider:'firstParty',authMethod:'claude.ai',subscriptionType:'max'}),'max')
 await assert.rejects(streamed(new Response('data: {"type":"response.failed"}\n')))
 await assert.rejects(streamed(new Response('data: {"type":"response.output_text.delta","delta":"incomplete"}\n')))
 const originalFetch=globalThis.fetch
 const errors=[],calls=[]
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const contextForTests=await browser.newContext({viewport:{width:1366,height:920}})
 const page=await contextForTests.newPage()
 page.setDefaultTimeout(6000)
 page.on('pageerror',e=>errors.push(e.message))
 const click=x=>page.locator(x).click()
 const ask=async q=>{await page.fill('#question',q);await page.locator('#question').press('Enter')}
 let server
 try{
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve('Flux - Power Systems.html')).href)
  await page.locator('#tab3').click()
  await page.fill('#content textarea','Sentinel private note')
  await click('#tab0')
  await click('#measure')
  const lcd=()=>page.locator('.lcd output').textContent()
  assert.equal(await lcd(),'3.00 V')
  await click('.blade-hit')
  await click('[data-pair="2,3"]');assert.equal(await lcd(),'0.00 V')
  await click('.testPoint[aria-label$="Right contact"]')
  await click('.testPoint[aria-label$="Left contact"]')
  assert.equal(await lcd(),'3.00 V')
  await click('#reverse');assert.equal(await lcd(),'-3.00 V')
  await click('[data-id=schematic]')
  assert.equal(await page.locator('.testPoint').count(),6)
  await click('#tutor-launch')
  await ask('Why is there no voltage drop across the bulb when the switch is open?')
  assert.match(await page.locator('.bubble:not(.mine)').last().innerText(),/both bulb leads are at 3 V/)
  assert.equal(await page.locator('.tutor-figure').count(),1)
  await ask('What if I close the switch and double the voltage?')
  assert.match(await page.locator('.bubble:not(.mine)').last().innerText(),/6 V/)
  await click('#connection');await click('[data-source=transfer]')
  await page.selectOption('#manual-service','Gemini');await click('#manual-start')
  await ask('Draw this')
  const context=await page.locator('.prepared').inputValue()
  assert.match(context,/Left contact/);assert.ok(!context.includes('Sentinel private note'))
  await click('.import-reply')
  await page.fill('[aria-label="Paste an assistant answer"]','Check $I=V/R$. <img src=x onerror=alert(1)>\n```flux\n{"type":"chain","steps":["Battery","Bulb","Return"]}\n```')
  await page.getByRole('button',{name:'Add answer'}).click()
  assert.equal(await page.locator('#thread img').count(),0)
  assert.ok(await page.locator('#thread .katex').count())
  assert.equal(await page.locator('.tutor-figure').last().locator('div').count(),3)
  await click('#tutor-close')
  const checks=await page.evaluate(()=>{
   const issues=[];let count=0
   for(let j=0;j<lessons.length;j++){
    current=j;render()
    if(!depth[j].measure||!$('#content').innerText.includes(depth[j].start))issues.push('missing depth '+j)
    if(!$('#measure'))continue
    count++
    $('#measure').click()
    const points=terminals(j,inputs,labs[j].calc(...inputs),view)
    points.forEach((_,a)=>points.forEach((_,b)=>{
     const value=difference(j,points,a,b)
     if(/NaN|Infinity|undefined/.test(JSON.stringify(value)))issues.push('bad probe '+j)
    }))
    if(j===22&&difference(j,points,0,2).read!=='—')issues.push('floating reference')
    if(j===19&&difference(j,points,0,2).read!=='400.00 V RMS')issues.push('line voltage')
    if(j===8&&difference(j,points,0,1).read!=='3.33 V')issues.push('divider')
   }
   return {issues,count}
  })
  assert.deepEqual(checks.issues,[])
  console.log('Offline chat, handoff, safe diagrams, 40 expanded lessons and',checks.count,'meter labs passed.')
  for(const w of [1440,1280,1100,935,825,565,435,390,320]){
   await page.setViewportSize({width:w,height:840})
   const issues=await page.evaluate(async()=>{
    const errors=[]
    current=0;render();$('#measure').click()
    for(const el of $$('#top,.toolbar,#instrument,.meter-box,#scene'))if(el.scrollWidth>el.clientWidth+3)errors.push(el.id||el.className)
    $('#tutor-launch').click()
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    for(const el of $$('#tutor,#composer,.toolbar,#instrument,#top,#scene'))if(el.scrollWidth>el.clientWidth+3)errors.push(el.id||el.className)
    $('#tutor-close').click()
    return errors
   })
   assert.deepEqual(issues,[],`layout at ${w}: ${issues.join(',')}`)
  }
  await page.context().setOffline(false)
  await mkdir('.qa',{recursive:true})
  const dir=await mkdtemp('.qa/test-tutor-')
  const {privateKey,publicKey}=await generateKeyPair('RS256')
  const instance=await start({port:0,dir,keys:publicKey,provider:async prompt=>{
   if(!prompt)return 'max'
   calls.push('claude');return 'The voltage is $3\\,V$.'
  }})
  server=instance.server
  const base=new URL(instance.launchURL).origin
  assert.equal((await originalFetch(base)).status,403)
  let nonce='',exhausted=false
  globalThis.fetch=async(url,o)=>{
   const dest=String(url)
   if(dest.startsWith(base))return originalFetch(url,o)
   if(dest.endsWith('/oauth/token')){
    const id_token=await new SignJWT({nonce,email_verified:true,email:'student@example.org'}).setProtectedHeader({alg:'RS256'}).setIssuedAt().setIssuer('https://auth.openai.com').setAudience('oaiapp_test').setSubject('student').setExpirationTime('5m').sign(privateKey)
    return Response.json({id_token,scope:'resource.invoke chatgpt.tokens.use.direct',expires_in:1000,access_token:'mock-session-access',refresh_token:'mock-session-refresh'})
   }
   if(dest.endsWith('/models'))return Response.json({models:[{slug:'test-model',visibility:'list',display_name:'Test Model'}]})
   if(dest.endsWith('/responses')){
    const body=JSON.parse(o.body)
    assert.equal(body.store,false);assert.equal(body.stream,true)
    assert.equal(body.model,'test-model')
    calls.push('gpt')
    if(exhausted)return new Response('{}',{status:429})
    const events=[{type:'response.output_text.delta',delta:'Two meters, one potential difference.'},{type:'response.completed'}]
    return new Response(events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join(''))
   }
   if(dest.endsWith('openid-configuration'))return Response.json({revocation_endpoint:'https://auth.openai.com/api/accounts/oauth/revoke'})
   if(dest.endsWith('/oauth/revoke'))return new Response('')
   throw Error('Unexpected network request')
  }
  await page.context().route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort())
  await page.goto(instance.launchURL)
  assert.equal((await originalFetch(instance.launchURL)).status,403)
  await click('#tutor-launch');await click('#connection');await click('[data-source=claude]')
  await click('#check-claude')
  await page.locator('#use-plan').waitFor()
  assert.equal(await page.locator('#use-plan').isDisabled(),true)
  await click('#agree');await click('#use-plan')
  await ask('What is a volt?')
  await page.locator('#thread .katex').first().waitFor()
  await click('#connection');await click('[data-source=chatgpt]');await click('#login')
  const link=new URL(await page.locator('#authlink a').getAttribute('href'))
  assert.equal(link.searchParams.get('client_id'),'dynamic_agent_client')
  assert.equal(link.searchParams.get('code_challenge_method'),'S256')
  nonce=link.searchParams.get('nonce')
  const callback=link.searchParams.get('redirect_uri')
  const authTab=await page.context().newPage()
  assert.equal((await authTab.goto(callback+'?state=wrong&code=test')).status(),400)
  await authTab.goto(callback+'?state='+link.searchParams.get('state')+'&code=test&client_id=oaiapp_test')
  await authTab.close()
  await page.locator('#engine').waitFor()
  await click('#agree');await click('#use-plan')
  await ask('How is this possible?')
  await page.getByText('Two meters, one potential difference.',{exact:false}).first().waitFor()
  exhausted=true
  await ask('Why?')
  await page.getByText('ChatGPT plan limit reached.',{exact:false}).waitFor()
  assert.deepEqual(calls,['claude','gpt','gpt'])
  await click('#connection');await click('[data-source=chatgpt]');await click('#logout')
  await page.locator('#composer').waitFor()
  assert.ok(!(await readFile(join(dir,'registrations.json'),'utf8')).includes('mock-session'))
  assert.deepEqual(errors,[])
  console.log('Local sign-in, permissions, quota stop, sign-out and mocked provider conversations passed.')
 }finally{
  globalThis.fetch=originalFetch;server?.closeAllConnections();server?.close()
  await browser.close()
 }
}
await tests()
