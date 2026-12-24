import { createServer } from 'node:http'
import { randomUUID, randomBytes, createHash } from 'node:crypto'
import { readFile, writeFile, mkdir, rename, mkdtemp, rmdir } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { createRemoteJWKSet, jwtVerify } from './vendor/jose.mjs'

const issuer='https://auth.openai.com',resource='https://api.openai.com/v1'
const jwks=createRemoteJWKSet(new URL(issuer+'/.well-known/jwks.json'))
const random=()=>randomBytes(32).toString('base64url')
const noPlan='An included personal plan is required. Flux will not use an API key or another billing method.'
class Notice extends Error {}
const requireTrue=(ok,message)=>{if(!ok)throw new Notice(message)}
async function configuration(dir){
 await mkdir(dir,{recursive:true,mode:0o700})
 const path=join(dir,'registrations.json')
 const save=async data=>{
  const temp=path+'.'+random()
  await writeFile(temp,JSON.stringify(data),{mode:0o600,flag:'wx'})
  await rename(temp,path)
 }
 let data
 try{data=JSON.parse(await readFile(path,'utf8'))}
 catch(e){
  if(e.code!=='ENOENT')throw e
  data={host:'urn:uuid:'+randomUUID(),accounts:[]};await save(data)
 }
 return {data,save}
}
const direct=scope=>typeof scope==='string'&&scope.split(/\s+/).includes('chatgpt.tokens.use.direct')
const scopes='openid profile email offline_access resource.invoke chatgpt.tokens.use.direct'
async function exchange(fields){
 const res=await fetch(issuer+'/api/accounts/oauth/token',{method:'POST',redirect:'error',body:new URLSearchParams({...fields,resource}),signal:AbortSignal.timeout(25000)})
 requireTrue(res.ok,'ChatGPT authorization expired or was declined. Connect again.')
 return res.json()
}
async function validate(id,client,nonce,keys){
 const {payload}=await jwtVerify(id,keys,{issuer,audience:client,algorithms:['RS256','ES256'],requiredClaims:['sub','exp','iat','nonce'],clockTolerance:10})
 requireTrue(payload.nonce===nonce&&(!payload.azp||payload.azp===client),'ChatGPT sign-in could not be verified.')
 return payload
}
function installTokens(t,session){
 requireTrue(t.access_token&&t.expires_in>0&&direct(t.scope??session.scope),noPlan)
 Object.assign(session,{access:t.access_token,refresh:t.refresh_token||session.refresh,until:Date.now()+1000*t.expires_in,scope:t.scope??session.scope})
}
async function revoke(session){
 if(!session?.refresh)return true
 try{
  const get=await fetch(issuer+'/.well-known/openid-configuration',{signal:AbortSignal.timeout(5000),redirect:'error'})
  const {revocation_endpoint:url}=await get.json()
  if(new URL(url).origin!==issuer)return false
  const form={token:session.refresh,token_type_hint:'refresh_token',client_id:session.client}
  const r=await fetch(url,{method:'POST',body:new URLSearchParams(form),signal:AbortSignal.timeout(5000),redirect:'error'})
  return r.status===200
 }catch{return false}
}
async function planRequest(session,path,payload){
 requireTrue(session&&direct(session.scope),noPlan)
 if(Date.now()>session.until-60000){
  requireTrue(session.refresh,'Sign in again to continue.')
  installTokens(await exchange({grant_type:'refresh_token',refresh_token:session.refresh,client_id:session.client}),session)
 }
 const result=await fetch(resource+path,{
  headers:{Authorization:'Bearer '+session.access,'Content-Type':'application/json'},
  method:payload?'POST':'GET',body:payload?JSON.stringify(payload):undefined,
  redirect:'error',signal:AbortSignal.timeout(120000)
 })
 if(result.status===429)throw new Notice('ChatGPT plan limit reached. Check Settings → Usage or continue offline.')
 requireTrue(result.ok,'ChatGPT declined the request. Check your plan, app limit and model or sign in again.')
 return result
}
async function streamed(response){
 let output='',buffer='',complete=false
 for await (const chunk of response.body.pipeThrough(new TextDecoderStream())){
  buffer+=chunk
  let pos
  while((pos=buffer.indexOf('\n'))!==-1){
   const row=buffer.slice(0,pos).trim();buffer=buffer.slice(pos+1)
   if(!row.startsWith('data:')||row.endsWith('[DONE]'))continue
   const evt=JSON.parse(row.slice(5))
   if(evt.type==='response.output_text.delta')output+=evt.delta
   if(evt.type==='response.completed')complete=true
   if(['response.failed','response.incomplete','error'].includes(evt.type))throw new Notice('ChatGPT could not complete this turn. Check your usage limit. No fallback was used.')
  }
 }
 requireTrue(complete&&output.trim(),'Incomplete ChatGPT reply. No retry was made.')
 return output
}
function checkClaude(status){
 requireTrue(status.loggedIn&&status.authMethod==='claude.ai'&&status.apiProvider==='firstParty'&&!status.apiKeySource&&['pro','max','ultra'].includes(String(status.subscriptionType).toLowerCase()),'Run claude auth login with a personal Claude subscription. '+noPlan)
 return status.subscriptionType
}
// Only invoke the selected provider's native CLI. Never inherit API keys, proxy
// endpoints or shell customization, and never put a student's text in argv.
async function withClient(name,fn){
 const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>/^(HOME|PATH|USERPROFILE|SYSTEMROOT|LOCALAPPDATA|APPDATA|TEMP|TMP|TMPDIR|LANG|USER|HOMEDRIVE|HOMEPATH|PATHEXT|WINDIR|XDG_CONFIG_HOME)$/i.test(key)))
 const cwd=await mkdtemp(join(tmpdir(),'flux-study-'))
 const title=name==='agy'?'Antigravity CLI':'Claude Code'
 const run=(params,error,content='')=>new Promise((done,reject)=>{
  const child=spawn(process.platform==='win32'?name+'.exe':name,params,{cwd,env,windowsHide:true,timeout:180000,shell:false})
  const fail=msg=>reject(new Notice(msg))
  let data=''
  child.on('error',e=>fail(e.code==='ENOENT'?`Install ${title} on this computer and reopen Flux.`:error))
  child.stdout.setEncoding('utf8')
  child.stdout.on('data',s=>{data+=s;if(data.length>1000000){child.kill();fail(error)}})
  child.stderr.resume();child.stdin.on('error',()=>{});child.stdin.end(content)
  child.on('close',code=>code===0?done(data):fail(error))
 })
 try{return await fn(run)}
 finally{await rmdir(cwd).catch(()=>{})}
}
const signIn=id=>id==='claude'?
 withClient('claude',run=>run(['auth','login','--claudeai'],'Could not finish Claude sign-in. Use Claude Code to sign in and try again.')):
 withClient('agy',run=>run(['login'],'Could not finish Google sign-in. Use Antigravity CLI to sign in with your personal plan.'))
async function claudeRequest(prompt,model='default'){
 return withClient('claude',async run=>{
  const plan=checkClaude(JSON.parse(await run(['auth','status'],'Sign in to Claude Code with a personal plan.')))
  if(!prompt)return plan
  requireTrue(['default','sonnet','opus','haiku'].includes(model),'Choose a Claude model.')
  const params=['--safe-mode','--print','--no-session-persistence','--tools','','--strict-mcp-config','--disable-slash-commands','--no-chrome','--permission-mode','dontAsk','--output-format','json','--max-turns','1']
  if(model!=='default')params.push('--model',model)
  const raw=await run(params,'Claude Code stopped. Check your model access and subscription limits.',prompt)
  const response=JSON.parse(raw)
  requireTrue(!response.is_error&&typeof response.result==='string'&&response.result.trim(),'Claude stopped. Check your subscription usage.')
  return response.result
 })
}
function checkGoogle(text){
 // The usage report is unavailable for API-key logins. Also reject business
 // billing or an unrecognized plan rather than risk a metered request.
 const clean=text.replace(/\x1b\[[0-9;]*m/g,'')
 const plan=clean.match(/\bGoogle AI (?:Plus|Pro|Ultra)\b|\bAntigravity (?:Free|Pro|Ultra)\b|\bFree (?:tier|plan)\b/i)
 requireTrue(plan&&!/pay.as.you.go|api.key|workspace|enterprise|google cloud|team plan/i.test(clean),'Antigravity could not verify a personal plan. Sign in with a personal Google account. No question was sent.')
 return plan[0]
}
async function geminiRequest(prompt,model,runner=withClient){
 return runner('agy',async run=>{
  const args=['--no-server','--settings',JSON.stringify({useG1Credits:false,toolPermission:'strict'})]
  await run(['login','--status'],'Sign in to Antigravity with a personal Google account.')
  const plan=checkGoogle(await run([...args,'usage'],'Unable to check the Google plan. Update Antigravity CLI and sign in with a personal plan.'))
  const listing=await run([...args,'models'],'Unable to load Gemini models from Antigravity.')
  const models=Array.from(listing.matchAll(/^[ \t]*(gemini-[\w.-]+)[ \t]+(Gemini [^\r\n]+)/gm),m=>({slug:m[1],name:m[2].trim()}))
  requireTrue(models.length,'No Gemini models are available for this plan.')
  if(!prompt)return {plan,models}
  requireTrue(models.some(m=>m.slug===model),'Choose an available Gemini model.')
  const frames=await run([...args,'--input-format','stream-json','--output-format','stream-json','--model',model,'--disable-slash-commands','--sandbox','--print-timeout','150s'],
   'Gemini stopped. Check your plan and model access.',JSON.stringify({event:'user',message:{content:prompt}})+'\n')
  const result=frames.trim().split(/\r?\n/).map(line=>JSON.parse(line)).find(m=>m.event==='result')?.result
  requireTrue(result?.status==='SUCCESS'&&typeof result.response==='string'&&result.response.trim(),'Gemini returned no answer. Check your plan and model access.')
  return result.response
 })
}
async function localAgent(prompt,model){
 const query=async(path,data)=>{
  try{
   const res=await fetch('http://127.0.0.1:11434/api/'+path,{redirect:'error',signal:AbortSignal.timeout(path==='chat'?180000:5000),
    method:data?'POST':'GET',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
   if(res.ok)return await res.json()
  }catch{}
  throw new Notice('Start Ollama with a downloaded model on this computer, then try again.')
 }
 const list=(await query('tags')).models||[]
 const installed=list.filter(m=>m.size>1000000&&m.details?.format==='gguf'&&!m.remote_host&&!m.remote_model&&!/cloud/i.test(m.name))
 const models=installed.map(({name})=>({slug:name,name}))
 requireTrue(models.length,'No downloaded Ollama model found. Install a local model first.')
 if(!prompt)return {models}
 requireTrue(models.some(m=>m.slug===model),'Select a locally installed model.')
 const info=await query('show',{model})
 requireTrue(info.details?.format==='gguf'&&!info.remote_model&&!info.remote_host&&!/^\s*FROM\s+.*cloud/im.test(info.modelfile||''),'Cloud models are disabled.')
 const reply=await query('chat',{model,messages:[{role:'user',content:prompt}],stream:false})
 requireTrue(reply.done&&typeof reply.message?.content==='string'&&reply.message.content.trim(),'The selected local model returned no text.')
 return reply.message.content
}
async function start({port=4173,dir=join(homedir(),'.flux-tutor'),provider=claudeRequest,gemini=geminiRequest,ollama=localAgent,login=signIn,keys=jwks,onOpen}={}){
 const html=(await readFile(new URL('./Flux - Power Systems.html',import.meta.url),'utf8')).replace('<head>','<head><meta name="flux-local" content="yes">')
 let base,launch=random(),session,pending,store,error='',busy=false
 const cookie='fluxTutor='+random()
 const server=createServer(async(req,res)=>{
  const send=(code,data,type='application/json')=>{
   res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; font-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"})
   res.end(type==='application/json'?JSON.stringify(data):data)
  }
  const redirect=path=>{res.setHeader('Location',path);send(303,'','text/plain')}
  try{
   if('http://'+req.headers.host!==base)return send(403,{})
   const {pathname:path,searchParams:q}=new URL(req.url,base)
   if(launch&&path==='/open/'+launch&&req.method==='GET'){
    launch=null;onOpen?.();res.setHeader('Set-Cookie',cookie+'; HttpOnly; SameSite=Lax; Path=/');return redirect('/')
   }
   if(!req.headers.cookie?.split(/;\s*/).includes(cookie))return send(403,'Open the private launch link printed by the Flux server. Restart it if necessary.','text/plain')
   if(req.method==='GET'&&path==='/')return send(200,html,'text/html')
   if(path==='/auth/callback'&&req.method==='GET'){
    const attempt=pending
    if(!attempt||attempt.locked||q.get('state')!==attempt.state||attempt.expiry<Date.now())return send(400,'Invalid or expired sign-in. Return to Flux.','text/plain')
    attempt.locked=true
    try{
     const client=q.get('client_id')||attempt.previous?.client
     requireTrue(q.get('code')&&!q.has('error')&&client&&client!=='dynamic_agent_client'&&(!attempt.previous||attempt.previous.client===client),'Sign-in canceled or incomplete.')
     const t=await exchange({grant_type:'authorization_code',client_id:client,code:q.get('code'),code_verifier:attempt.verifier,redirect_uri:base+'/auth/callback'})
     const identity=await validate(t.id_token,client,attempt.nonce,keys)
     const prior=store.data.accounts.find(a=>a.client===client)
     requireTrue(!prior||prior.subject===identity.sub,'Account mismatch. Select the correct registration.')
     const account=prior||{client,subject:identity.sub,label:'Account '+(store.data.accounts.length+1)+' · '+client.slice(-5)}
     if(!prior){store.data.accounts.push(account);await store.save(store.data)}
     const next={client,email:identity.email_verified?identity.email:account.label}
     installTokens(t,next)
     const catalog=await (await planRequest(next,'/models')).json()
     next.models=catalog.models.filter(m=>m.visibility==='list').map(({slug,display_name})=>({slug,name:display_name||slug}))
     requireTrue(next.models.length,'No eligible ChatGPT models are available.')
     if(pending===attempt)session=next
    }catch(e){error=e instanceof Notice?e.message:'Could not verify this ChatGPT connection. Use another method or sign in again.'}
    finally{if(pending===attempt)pending=null}
    return redirect('/auth/finished')
   }
   if(req.method==='GET'&&path==='/auth/finished')return send(200,'Return to the Flux tutor tab to check your connection. You can close this window.','text/plain')
   if(req.method!=='POST'||req.headers.origin!==base||req.headers['x-flux']!=='study'||req.headers['content-type']!=='application/json')return send(403,{})
   let bytes=0,parts=[]
   for await(const part of req){bytes+=part.length;if(bytes>90000)return send(413,{});parts.push(part)}
   const data=JSON.parse(Buffer.concat(parts).toString())
   if(path==='/tutor/status'){
    if(pending&&!pending.locked&&pending.expiry<Date.now()){pending=null;error='Sign-in expired.'}
    return send(200,{accounts:store?.data.accounts.map(({label})=>label),active:session?.email,models:session?.models,pending:Boolean(pending),error})
   }
   if(busy)return send(409,{error:'Another request is still running.'})
   busy=true
   try{
    if(path==='/tutor/stop'){
     pending=null;session=null
     server.close()
     return send(200,{stopped:true})
    }
    if(path==='/tutor/accounts'){
     store??=await configuration(dir)
     return send(200,{accounts:store.data.accounts.map(({label})=>label)})
    }
    if(path==='/tutor/login'){
     requireTrue(!session&&!pending?.locked,'Finish signing out or signing in first.')
     store??=await configuration(dir)
     const previous=store.data.accounts.find(a=>a.label===data.label)
     requireTrue(!data.label||previous,'Choose a valid account.')
     error=''
     pending={previous,verifier:random(),state:random(),nonce:random(),expiry:Date.now()+600000}
     const query=new URLSearchParams({
      ...(previous?{client_id:previous.client}:{client_id:'dynamic_agent_client',agent_name_hint:'Flux Power Systems'}),
      ext_agent_host_id:store.data.host,redirect_uri:base+'/auth/callback',resource,scope:scopes,response_type:'code',
      state:pending.state,nonce:pending.nonce,code_challenge_method:'S256',code_challenge:createHash('sha256').update(pending.verifier).digest('base64url')
     })
     return send(200,{url:issuer+'/api/accounts/authorize?'+query})
    }
    if(path==='/tutor/logout'){
     pending=null;error='';const old=session;session=null
     return send(200,{revoked:await revoke(old)})
    }
    if(path==='/tutor/signin'){
     requireTrue(['claude','gemini'].includes(data.provider),'Choose an available app.')
     await login(data.provider)
     return send(200,{ok:true})
    }
    if(path==='/tutor/ollama')return send(200,await ollama())
    if(path==='/tutor/gemini')return send(200,await gemini())
    if(path==='/tutor/claude')return send(200,{plan:await provider()})
    if(path==='/tutor/ask'){
     requireTrue((data.provider==='ollama'||data.includedOnly===true)&&typeof data.prompt==='string'&&data.prompt.trim()&&data.prompt.length<40000,'Confirm included usage only and check the message length.')
     if(data.provider==='gemini')return send(200,{text:await gemini(data.prompt,data.model)})
     if(data.provider==='ollama')return send(200,{text:await ollama(data.prompt,data.model)})
     if(data.provider==='claude')return send(200,{text:await provider(data.prompt,data.model)})
     requireTrue(data.provider==='chatgpt'&&session?.models.some(m=>m.slug===data.model),noPlan)
     const request={model:data.model,input:[{role:'user',content:data.prompt}],store:false,stream:true}
     return send(200,{text:await streamed(await planRequest(session,'/responses',request))})
    }
    send(404,{})
   }finally{busy=false}
  }catch(e){send(400,{error:e instanceof Notice?e.message:'Unable to complete that request. No fallback was used.'})}
 })
 await new Promise((done,fail)=>server.once('error',fail).listen(port,'127.0.0.1',done))
 base='http://127.0.0.1:'+server.address().port
 return {server,launchURL:base+'/open/'+launch}
}
function openCourse(url){
 const [command,...args]=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler']:process.platform==='darwin'?['/usr/bin/open']:['xdg-open']
 const child=spawn(command,[...args,url],{stdio:'ignore',windowsHide:true,shell:false})
 child.on('error',()=>console.log('Open the private link above in a browser.'))
 child.unref()
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 const desktop=process.argv.includes('--desktop')
 let unattended
 start({onOpen:()=>{clearTimeout(unattended);console.log('Flux opened.')}}).then(({launchURL,server})=>{
  if(desktop)unattended=setTimeout(()=>server.close(),60000).unref()
  else console.log('Flux is running. Keep this window open while studying. Press Ctrl+C to stop.\nPrivate one-time link if the browser does not open\n'+launchURL)
  if(!process.argv.includes('--no-open'))openCourse(launchURL)
 }).catch(e=>{
  console.error(e.code==='EADDRINUSE'?'Port 4173 is in use. If Flux is already running, return to its course tab or close the old launcher first.':'Cannot start the Flux tutor. Extract the entire course folder and check your Node.js installation.')
  process.exitCode=1
 })
}
export { start, checkClaude, checkGoogle, geminiRequest, localAgent, streamed, direct }
