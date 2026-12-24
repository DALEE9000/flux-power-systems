import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { generateKeyPair, SignJWT } from 'jose'
import { start, checkClaude, checkGoogle, geminiRequest, localAgent, streamed, direct } from './tutor-server.mjs'

async function tests(){
 assert.equal(direct('openid resource.invoke'),false)
 assert.throws(()=>checkClaude({loggedIn:true,apiProvider:'firstParty',authMethod:'api_key',subscriptionType:'max'}))
 assert.throws(()=>checkClaude({loggedIn:true,apiProvider:'firstParty',authMethod:'claude.ai',subscriptionType:'max',apiKeySource:'console'}))
 assert.equal(checkClaude({loggedIn:true,apiProvider:'firstParty',authMethod:'claude.ai',subscriptionType:'max'}),'max')
 await assert.rejects(streamed(new Response('data: {"type":"response.failed"}\n')))
 await assert.rejects(streamed(new Response('data: {"type":"response.output_text.delta","delta":"incomplete"}\n')))
 assert.throws(()=>checkGoogle('Gemini Enterprise'))
 assert.throws(()=>checkGoogle('Google AI Pro (pay-as-you-go)'))
 assert.throws(()=>checkGoogle('unrecognized tier'))
 const simulated=async(name,fn)=>fn(async(args,error,input)=>{
  assert.equal(name,'agy')
  if(args.includes('login'))return 'signed in'
  const settings=JSON.parse(args[args.indexOf('--settings')+1])
  assert.equal(settings.useG1Credits,false)
  assert.equal(settings.toolPermission,'strict')
  if(args.includes('usage'))return 'PLAN\nGoogle AI Pro'
  if(args.includes('models'))return 'gemini-example  Gemini Test\nunrelated-model   Other'
  assert.ok(!args.join(' ').includes('private question'))
  assert.equal(JSON.parse(input).message.content,'private question')
  return JSON.stringify({event:'result',result:{status:'SUCCESS',response:'Example response'}})
 })
 assert.equal(await geminiRequest('private question','gemini-example',simulated),'Example response')
 await assert.rejects(geminiRequest('test','unrelated-model',simulated))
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
  for(const source of ['chatgpt','claude','gemini','ollama']){
   await click(`[data-source=${source}]`)
   const target=await page.locator('#open-connected').getAttribute('href')
   assert.equal(target,`http://127.0.0.1:4173/?agent=${source}#1`)
   assert.doesNotMatch(await page.locator('#setup').innerText(),/copy|paste/i)
   await click('#choices-back')
  }
  await click('[data-source=offline]')
  await ask('Why is there no voltage drop across the bulb when the switch is open?')
  assert.match(await page.locator('.bubble:not(.mine)').last().innerText(),/both bulb leads are at 3 V/)
  assert.equal(await page.locator('.tutor-figure').count(),1)
  await ask('What if I close the switch and double the voltage?')
  assert.match(await page.locator('.bubble:not(.mine)').last().innerText(),/6 V/)
  await ask('Why is the current the same in two resistors in series? Is it the speed of light?')
  assert.match(await page.locator('.bubble:not(.mine)').last().innerText(),/electrons drift/)
  assert.ok(await page.locator('.bubble:not(.mine)').last().locator('.katex').count())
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
  console.log('Offline chat, connection links, safe diagrams, 40 expanded lessons and',checks.count,'meter labs passed.')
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
  let signedIn=false,claudePrompt='',googlePrompt=''
  const instance=await start({port:0,dir,keys:publicKey,provider:async (prompt,model)=>{
   if(!prompt)return 'max'
   assert.equal(model,'sonnet')
   claudePrompt=prompt;calls.push('claude');return 'The voltage is $3\\,V$.'
  },login:async name=>{assert.equal(name,'gemini');signedIn=true},gemini:async(prompt,model)=>{
   if(!signedIn)throw Error('unavailable')
   if(!prompt)return {plan:'Google AI Pro',models:[{name:'Gemini sample',slug:'gemini-sample'}]}
   assert.equal(model,'gemini-sample')
   googlePrompt=prompt;calls.push('gemini')
   return 'Check $I=V/R$. <img src=x onerror=alert(1)>\n```flux\n{"type":"chain","steps":["Battery","Bulb","Return"]}\n```'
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
   if(dest==='http://127.0.0.1:11434/api/tags')return Response.json({models:[{name:'my-tutor',size:2e9,details:{format:'gguf'}},{name:'cloud-model',remote_host:'remote',size:1e9,details:{format:'gguf'}}]})
   if(dest==='http://127.0.0.1:11434/api/show')return Response.json({details:{format:'gguf'}})
   if(dest==='http://127.0.0.1:11434/api/chat'){
    assert.equal(JSON.parse(o.body).model,'my-tutor')
    calls.push('ollama');return Response.json({done:true,message:{content:'My local answer.'}})
   }
   throw Error('Unexpected network request')
  }
  await page.context().route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort())
  await assert.rejects(localAgent('test','cloud-model'))
  await page.goto(instance.launchURL)
  assert.equal((await originalFetch(instance.launchURL)).status,403)
  await page.setViewportSize({width:1380,height:925})
  await page.locator('#setup .provider').first().waitFor()
  await page.screenshot({path:'.qa/choose-tutor.png'})
  await click('#measure')
  await click('#tab3')
  await page.fill('#content textarea','Sentinel private note')
  await click('#tab0')
  await click('[data-source=claude]')
  await page.locator('#use-plan').waitFor()
  assert.equal(await page.locator('#use-plan').isDisabled(),true)
  await page.selectOption('#engine','sonnet')
  await click('#agree');await click('#use-plan')
  await ask('What is a volt?')
  await page.locator('#thread .katex').first().waitFor()
  assert.match(claudePrompt,/Meter from red/)
  assert.ok(!claudePrompt.includes('Sentinel private note'))
  assert.match(await page.locator('#connection').innerText(),/Claude · Sonnet/)
  await click('#connection');await click('[data-source=gemini]')
  await page.locator('#app-login').waitFor()
  await click('#app-login')
  await page.locator('#use-plan').waitFor()
  await click('#agree');await click('#use-plan')
  await ask('Show a diagram and equation')
  await page.locator('.tutor-figure').waitFor()
  assert.equal(await page.locator('#thread img').count(),0)
  assert.ok(await page.locator('#thread .katex').count())
  assert.equal(await page.locator('.tutor-figure').last().locator('div').count(),3)
  assert.equal(await page.locator('.bubble.mine').count(),1)
  await ask('Can you explain it?')
  await page.locator('.tutor-figure').nth(1).waitFor()
  assert.match(googlePrompt,/Show a diagram and equation/)
  assert.ok(!googlePrompt.includes('What is a volt?'))
  await click('#connection');await click('[data-source=ollama]')
  await click('#use-local')
  await ask('How much power?')
  await page.getByText('My local answer.',{exact:false}).first().waitFor()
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
  assert.deepEqual(calls,['claude','gemini','gemini','ollama','gpt','gpt'])
  await click('#connection');await click('[data-source=chatgpt]');await click('#logout')
  await page.locator('[data-source=chatgpt]').waitFor()
  assert.ok(!(await readFile(join(dir,'registrations.json'),'utf8')).includes('mock-session'))
  await click('#stop-flux');await click('#stop-flux')
  await page.getByText('Server stopped').waitFor()
  assert.equal(server.listening,false)
  assert.deepEqual(errors,[])
  console.log('Local sign-in, permissions, quota stop, sign-out and mocked provider conversations passed.')
 }finally{
  globalThis.fetch=originalFetch;server?.closeAllConnections();server?.close()
  await browser.close()
 }
}
await tests()
