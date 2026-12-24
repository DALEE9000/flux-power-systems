;(()=>{
const pane=$('#tutor'),launch=$('#tutor-launch')
const localServer=!!$('meta[name="flux-local"]')&&location.hostname==='127.0.0.1'
const labels={chatgpt:'ChatGPT',claude:'Claude',gemini:'Gemini',ollama:'Ollama',nano:'Gemini Nano',offline:'Course guide'}
const history=new Map()
let provider='',busy=false,scope=-1,model='',modelName='',timer,session,assistantMode='',selection=0
const chatId=()=>JSON.stringify([current,provider,model])
const list=()=>history.get(chatId())??[]
const usage=`<a target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/settings/usage">Manage usage ${icon('arrow-up-right',13)}</a>`
const smallButton=(id,sym,title)=>`<button type="button" class="iconbtn" id="${id}" title="${title}" aria-label="${title}">${icon(sym)}</button>`
const sendTo=async(path,data={})=>{
 if(!localServer)throw Error('Open Start Flux to use this connection.')
 let r
 try{r=await fetch('/tutor/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Flux':'study'},body:JSON.stringify(data)})}
 catch{throw Error('The connection to Flux closed. Reopen Start Flux and use the new course tab.')}
 if(r.status===403)throw Error('This session has expired. Reopen Start Flux and use the new course tab.')
 if(r.status===413)throw Error('The lesson and question are too long. Shorten your question or clear this chat.')
 const result=await r.json()
 if(!r.ok)throw Error(result.error||'Reconnect to the local tutor.')
 return result
}
launch.innerHTML=icon('messages-square',19)+'<span>Ask tutor</span>'
pane.innerHTML=`<div class="tutor-head"><div class="tutor-title">${icon('messages-square',20)}Course tutor</div>${smallButton('tutor-clear','trash-2','Clear this lesson chat')}${smallButton('tutor-close','x','Close tutor')}</div>
 <div class="tutor-context"><strong id="tutor-topic"></strong><div id="tutor-data"></div></div>
 <button id="connection">${icon('settings-2',16)}<span></span>${icon('chevron-down',16)}</button>
 <div id="setup" hidden></div>
 <div id="thread" role="log" aria-live="polite"></div>
 <form id="composer"><div id="actions"></div><div id="entry"><textarea id="question" aria-label="Question for the tutor" maxlength="2600" rows="2" placeholder="Ask about this experiment…"></textarea><button id="ask" aria-label="Send question">${icon('send-horizontal',19)}</button></div><div id="privacy"></div></form>`
const setup=$('#setup'),thread=$('#thread'),question=$('#question')
function bubble(m){
 if(m.role==='user')return `<div class="bubble mine">${escapeHtml(m.text)}</div>`
 if(m.role==='notice')return `<div class="tutor-notice">${escapeHtml(m.text)}<br><button class="link change-agent">Change tutor</button></div>`
 return `<div class="bubble"><b class="from">${escapeHtml(m.name||'Course guide')}</b>${formatReply(m.text)}${m.figure?teachingGraphic(m.figure):''}${Number.isInteger(m.id)&&m.id!==current?`<a class="related" href="#${m.id+1}">Open ${lessons[m.id].title} →</a>`:''}</div>`
}
function updateThread(){
 const items=list()
 const chips=['Explain these readings','Draw a diagram','Work an example','Explain the units']
 const suggested=current===0?'Why is there voltage across the open switch but not the bulb?':lessons[current].heading
 thread.innerHTML=(items.length?items.map(bubble).join(''):`<div class="welcome"><h3>${provider==='offline'?'Explore this lesson':`Ask ${labels[provider]}`}</h3><p>${provider==='offline'?'This guide searches the lessons and runs calculations. Choose a connected tutor above for open-ended questions.':'Ask about the circuit or change a control and ask what happened. Your readings are included automatically.'}</p><button class="suggestion">${escapeHtml(suggested)}</button></div>`)+(busy?`<div class="waiting" role="status">Waiting for ${labels[provider]}…</div>`:'')
 $('#actions').innerHTML=chips.map(ch=>`<button type="button" class="suggestion">${ch}</button>`).join('')
 $('#ask').disabled=busy
 $('#connection').disabled=busy
 $('#tutor-clear').disabled=busy||!items.length
 $('#actions').querySelectorAll('button').forEach(b=>b.disabled=busy)
 thread.querySelectorAll('.bubble a.related').forEach(a=>a.onclick=()=>{if(innerWidth<850)toggle(false)})
 if(items.length){
  const target=thread.lastElementChild
  thread.scrollTop=target.scrollHeight>thread.clientHeight-25?target.offsetTop-thread.offsetTop-10:thread.scrollHeight
 }
}
function showPanel(isSetup){
 setup.hidden=!isSetup
 thread.hidden=isSetup
 $('#composer').hidden=isSetup
 $('#connection').hidden=isSetup
 $('#connection span').textContent=[labels[provider],modelName].filter(Boolean).join(' · ')
 $('#connection').title='Change tutor'
 $('#privacy').innerHTML=({offline:'Offline course search and calculations',nano:'On this device · Gemini Nano',ollama:'On this computer · Local Ollama model',chatgpt:`ChatGPT plan · ${usage}`,claude:'Claude plan · <a target="_blank" rel="noopener noreferrer" href="https://claude.ai/settings/usage">Manage usage ↗</a>',gemini:'Google plan · AI credit overages disabled for this request'})[provider]||''
 $('#tutor-clear').hidden=isSetup
}
function toggle(open){
 if(open&&expanded)toggleExpand()
 pane.hidden=!open;launch.hidden=open;launch.setAttribute('aria-expanded',open)
 document.body.classList.toggle('tutoring',open)
 if(open){
  sync()
  if(!provider&&!setup.innerHTML)chooseProvider()
  if(setup.hidden)question.focus({preventScroll:true})
 }
 else launch.focus({preventScroll:true})
}
function sync(){
 if(pane.hidden)return
 $('#tutor-topic').textContent=`Lesson ${unit+1}.${current%5+1} · ${lessons[current].title}`
 const snapshot=liveData(current,inputs)
 $('#tutor-data').textContent=[...snapshot.data,...snapshot.results].join('  ·  ')+(measuring?'  ·  '+snapshot.readings.at(-1):'')
 if(scope!==current){
  scope=current;question.value=''
  if(provider){updateThread();if(!setup.innerHTML)showPanel(false)}
  if($('#open-connected'))$('#open-connected').href=connectedLink(assistantMode)
 }
}
window.refreshTutor=sync
function choose(id){
 ++selection;clearInterval(timer)
 if(session&&id!=='nano'){session.destroy();session=null}
 const picker=$('#engine')
 model=picker?.value||''
 modelName=picker?.selectedOptions[0]?.textContent||''
 provider=id;assistantMode=''
 setup.innerHTML=''
 showPanel(false);updateThread();question.focus({preventScroll:true})
}
const providerChoices=[
 ['chatgpt','messages-square','Sign in with your ChatGPT account'],
 ['claude','messages-square','Use your Claude Code sign-in'],
 ['gemini','sparkles','Use your Google account via Antigravity CLI'],
 ['ollama','brain-circuit','Choose a model installed on this computer'],
 ['nano','brain-circuit','Run AI in a supported browser'],
 ['offline','book-open','Offline lesson search and calculations']
]
const connectedLink=id=>`http://127.0.0.1:4173/?agent=${id}#${current+1}`
const launcher=/Mac/.test(navigator.platform)?'Start Flux.command':'Start Flux.cmd'
function chooseProvider(){
 ++selection;assistantMode='';clearInterval(timer)
 showPanel(true)
 const items=providerChoices.filter(([id])=>id!=='nano'||globalThis.LanguageModel)
 const row=([id,sym,desc])=>`<button class="provider" data-source="${id}"><i>${icon(sym,19)}</i><span><strong>${labels[id]}</strong><small>${desc}</small></span>${icon(id===provider?'check':'chevron-right',16)}</button>`
 setup.innerHTML=`<h3>Choose your tutor</h3><p>${localServer?'Ask questions here. Your tutor sees the lesson and live readings when you send a message.':`This is the offline file. For connected replies, double-click <strong>${launcher}</strong> in the course folder.`}</p>
 ${provider?`<button class="link" id="back-to-chat">Return to ${labels[provider]}</button>`:''}
 <div class="group-label">${localServer?'Your accounts':'Requires Start Flux'}</div>${items.slice(0,3).map(row).join('')}
 <div class="group-label">On this device</div>${items.slice(3).map(row).join('')}
 <p class="privacy-note">Each tutor has a separate chat for this lesson. Private notes stay on this device.</p>
 ${localServer?'<button class="link" id="stop-flux">Stop local server</button>':''}`
 setup.scrollTop=0
 if(localServer)$('#stop-flux').onclick=async()=>{
  const button=$('#stop-flux')
  if(button.dataset.confirm!=='yes'){button.dataset.confirm='yes';button.textContent='End connected session for all Flux tabs? Click to confirm';return}
  button.disabled=true
  try{
   await sendTo('stop')
   clearInterval(timer);++selection
   setup.innerHTML='<h3>Server stopped</h3><p>Double-click Start Flux to reconnect. You can keep studying in this tab.</p>'
   setup.scrollTop=0
   provider='';history.clear()
  }catch(e){button.textContent=e.message;button.disabled=false}
 }
 if(provider)$('#back-to-chat').onclick=()=>{setup.innerHTML='';showPanel(false);question.focus({preventScroll:true})}
 setup.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>configure(b.dataset.source))
}
function setupView(heading,content){
 showPanel(true)
 setup.innerHTML=`<button class="link" id="choices-back">${icon('arrow-left',15)}All tutors</button><h3>${heading}</h3>${content}<p id="setup-msg" role="status"></p>`
 $('#choices-back').onclick=chooseProvider;setup.scrollTop=0
}
function notifySetup(s){if($('#setup-msg'))$('#setup-msg').textContent=s}
function includeGate(id,caption){
 const action=$('#use-plan')
 action.disabled=true;action.textContent=caption
 $('#agree').onchange=e=>action.disabled=!e.target.checked
 action.onclick=()=>{if($('#agree').checked)choose(id)}
}
const gate=`<label class="agree"><input type="checkbox" id="agree">I’m using a personal plan and have disabled extra spending. Flux can’t verify my spending settings.</label><button class="primary" id="use-plan" disabled>Continue</button>`
const engines=models=>`<label>Model<select id="engine">${models.map(m=>`<option value="${escapeHtml(m.slug)}" ${m.slug===model?'selected':''}>${escapeHtml(m.name)}</option>`).join('')}</select></label>`
function showLauncher(id){
 setupView(`Use ${labels[id]} in Flux`,`<p>The offline file can’t connect to ${labels[id]}. Open the connected course once for this study session.</p>
 <ol><li>In the extracted course folder, double-click <strong>${launcher}</strong>.</li><li>Choose <strong>${labels[id]}</strong> in the new course tab. Replies appear beside your lesson.</li></ol>
 <p>Already started Flux in this browser?</p><a class="primary" id="open-connected" href="${connectedLink(id)}">Open lesson ${current+1} in Flux ${icon('arrow-right',16)}</a>
 <p>Only have the HTML file? <a href="https://github.com/DALEE9000/flux-power-systems/archive/refs/heads/master.zip">Download the full course</a> and unzip it. The launcher needs <a target="_blank" rel="noopener noreferrer" href="https://nodejs.org/en/download">Node.js 22.12+</a>.</p>`)
}
const apps={
 claude:{name:'Claude Code',url:'https://code.claude.com/docs/en/setup',spend:'Turn off <a href="https://claude.ai/settings/usage" target="_blank" rel="noopener noreferrer">extra usage in Claude settings ↗</a> before chatting.'},
 gemini:{name:'Antigravity CLI',url:'https://antigravity.google/docs/install/?tab=cli',spend:'Use your personal Google plan. Turn off AI credit overages in Antigravity settings. Flux also requests no credit use.'},
 ollama:{name:'Ollama',url:'https://ollama.com/download'}
}
async function connectApp(id,attempt,login=false){
 const app=apps[id]
 setupView(`Connect ${labels[id]}`,`<p>${login?'Complete sign-in in the browser.':`Checking ${app.name} on this computer…`}</p>`)
 try{
  if(login)await sendTo('signin',{provider:id})
  if(selection!==attempt)return
  const result=await sendTo(id)
  if(selection!==attempt)return
  if(id==='ollama'){
   setupView('Choose a local model',`<p>Only downloaded Ollama models are listed.</p>${engines(result.models)}<button class="primary" id="use-local">Use Ollama</button>`)
   $('#use-local').onclick=()=>choose(id)
   return
  }
  const models=id==='claude'?[{name:'Plan default',slug:'default'},...['Sonnet','Opus','Haiku'].map(name=>({name,slug:name.toLowerCase()}))]:result.models
  setupView(`Use ${labels[id]}`,`<p class="ready">Signed in · ${escapeHtml(result.plan)}</p>${engines(models)}<p>${app.spend}</p>${gate}`)
  includeGate(id,`Use ${labels[id]}`)
 }catch(e){
  if(selection!==attempt)return
  const canLogin=id!=='ollama'&&!e.message.startsWith('Install ')
  setupView(`Connect ${labels[id]}`,`<p>${escapeHtml(e.message)}</p>
   ${canLogin?`<button class="primary" id="app-login">Sign in with ${labels[id]}</button>`:''}
   <p><a href="${app.url}" target="_blank" rel="noopener noreferrer">Get ${app.name} ↗</a></p>
   <button class="link" id="check-again">Check again</button>`)
  if(canLogin)$('#app-login').onclick=()=>connectApp(id,++selection,true)
  $('#check-again').onclick=()=>configure(id)
 }
}
async function configure(id){
 const attempt=++selection
 assistantMode=id;clearInterval(timer)
 if(id==='offline'){choose(id);return}
 try{
  if(id==='nano'){
   setupView('Gemini Nano on this device','<p>Uses a browser model when available. It does not sign into your Gemini account. A first-time model download may be required.</p><button id="nano-start" class="primary" disabled>Check availability</button>')
   const api=globalThis.LanguageModel
   if(!api)throw Error('This browser does not expose an on-device model. Choose another tutor.')
   const available=await api.availability()
   if(selection!==attempt||!$('#nano-start'))return
   if(available==='unavailable')throw Error('The browser reports that Gemini Nano is unavailable on this device.')
   const btn=$('#nano-start');btn.disabled=false;btn.textContent=available==='available'?'Use on-device AI':'Download and use model'
   btn.onclick=async()=>{
    try{btn.disabled=true;notifySetup('Preparing model…');session=await api.create();if($('#nano-start'))choose('nano')}
    catch{notifySetup('Unable to load the local model. Try the offline guide.');btn.disabled=false}
   }
   return
  }
  if(!localServer)return showLauncher(id)
  if(Object.hasOwn(apps,id))return connectApp(id,attempt)
  setupView('Connect ChatGPT','<p>Checking the local session…</p>')
  const status=await sendTo('status')
  if(selection!==attempt||setup.hidden)return
  if(status.active){
   setupView('Using your ChatGPT plan',`<p>${escapeHtml(status.active)} · ${usage}</p><p>Disable app credit use in ChatGPT Settings → Usage. If available, set the Flux app limit below 100% to block credits. This connection does not read your ChatGPT conversations.</p>${engines(status.models)}${gate}<div><button class="link" id="logout">Sign out of ChatGPT in Flux</button></div>`)
   includeGate(id,'Use ChatGPT')
   $('#logout').onclick=async()=>{
    try{const {revoked}=await sendTo('logout');history.clear();provider='';model=modelName='';chooseProvider();if(!revoked)toast('Local sign-out complete. Check the connection in ChatGPT Settings.')}catch(e){if(selection===attempt)notifySetup(e.message)}
   }
   return
  }
  const accounts=(await sendTo('accounts')).accounts
  if(selection!==attempt||setup.hidden)return
  setupView('Connect ChatGPT',`<p>Sign in with ChatGPT and authorize plan usage. Keep app credit spending off in Settings → Usage. Flux never requests a separate API key.</p>
  <label ${accounts.length?'':'hidden'}>Registration<select id="account">${accounts.map(a=>`<option>${escapeHtml(a)}</option>`).join('')}<option value="">Add a personal account</option></select></label><button class="primary" id="login">Continue with ChatGPT</button><div id="authlink"></div>`)
  notifySetup(status.error||'')
  $('#login').onclick=async()=>{
   try{
    const reply=await sendTo('login',{label:$('#account').value})
    if(selection!==attempt||!$('#authlink'))return
    const link=document.createElement('a');link.href=reply.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open secure sign-in ↗'
    $('#authlink').replaceChildren(link);link.click()
    notifySetup('Finish in the sign-in tab, then return here. If the tab did not open, use the link above.')
    clearInterval(timer)
    timer=setInterval(async()=>{
     try{const state=await sendTo('status');if(selection===attempt&&!state.pending){clearInterval(timer);if(!setup.hidden)configure('chatgpt')}}catch{clearInterval(timer);notifySetup('Local server disconnected.')}
    },2000)
   }catch(e){if(selection===attempt)notifySetup(e.message)}
  }
 }catch(e){if(selection===attempt)notifySetup(e.message)}
}
async function ask(text){
 if(!provider||!text.trim()||busy||!setup.hidden)return
 const id=current,items=list(),q=text.trim().slice(0,2600),source=provider
 const recent=items.filter(m=>['assistant','user'].includes(m.role)&&!m.failed)
 const prompt=tutorPrompt(q,recent,source==='nano'||source==='ollama')
 const message={role:'user',text:q}
 items.push(message);history.set(chatId(),items)
 question.value='';busy=true;updateThread()
 try{
  if(source==='offline')items.push(localResponse(q,recent))
  else{
   let answer
   if(source==='nano'){
    const run=session||await globalThis.LanguageModel.create()
    try{answer=await run.prompt(prompt)}finally{run.destroy();session=null}
   }else{
    answer=(await sendTo('ask',{provider:source,prompt,model,includedOnly:source!=='ollama'})).text
   }
   if(typeof answer!=='string'||!answer.trim())throw Error('The selected tutor returned no answer.')
   items.push({role:'assistant',text:answer,name:labels[source]})
  }
 }catch(e){
  message.failed=true
  items.push({role:'notice',text:e.message})
  if(id===current&&!question.value)question.value=q
 }
 finally{busy=false;updateThread();if(current===id&&!pane.hidden)question.focus({preventScroll:true})}
}
pane.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(button?.matches('.suggestion'))ask(button.textContent)
 if(button?.matches('.change-agent')&&!busy)chooseProvider()
})
$('#connection').onclick=chooseProvider
$('#tutor-clear').onclick=()=>{history.delete(chatId());updateThread()}
$('#tutor-close').onclick=()=>toggle(false)
$('#composer').onsubmit=e=>{e.preventDefault();ask(question.value)}
question.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(question.value)}}
launch.onclick=()=>toggle(true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden&&!modal.open&&!expanded)toggle(false)},true)
if(localServer){
 toggle(true)
 const requested=new URLSearchParams(location.search).get('agent')
 if(['chatgpt','claude','gemini','ollama'].includes(requested))configure(requested)
}
})()
