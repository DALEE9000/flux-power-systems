;(()=>{
const pane=$('#tutor'),launch=$('#tutor-launch')
const localServer=!!$('meta[name="flux-local"]')&&location.hostname==='127.0.0.1'
const labels={offline:'Course guide',chatgpt:'ChatGPT',claude:'Claude Code',nano:'Gemini Nano',transfer:'Use another chat'}
const history=new Map()
let provider='offline',included=false,busy=false,scope=-1,model='',status={},timer,session,assistantMode,selectedChat='ChatGPT'
const chats={ChatGPT:'https://chatgpt.com/',Claude:'https://claude.ai/new',Gemini:'https://gemini.google.com/app',Other:''}
const usage=`<a target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/settings/usage">Manage usage ${icon('arrow-up-right',13)}</a>`
const smallButton=(id,sym,title)=>`<button type="button" class="iconbtn" id="${id}" title="${title}" aria-label="${title}">${icon(sym)}</button>`
const list=()=>history.get(current)??[]
const sendTo=async(path,data={})=>{
 if(!localServer)throw Error('Start the local tutor to use this connection.')
 const r=await fetch('/tutor/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Flux':'study'},body:JSON.stringify(data)})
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
 if(m.role==='notice')return `<div class="tutor-notice">${escapeHtml(m.text)}</div>`
 if(m.role==='export')return `<div class="bubble"><strong>Take this to ${m.chat}</strong><p>Copy the prompt, paste it into your existing conversation and send it there. You can paste the answer back here to render diagrams.</p><textarea class="prepared" aria-label="Prepared course context" readonly rows="3">${escapeHtml(m.text)}</textarea><div><button type="button" class="link copy-prompt">${icon('copy',14)}Copy prompt</button> ${chats[m.chat]?`<a href="${chats[m.chat]}" target="_blank" rel="noopener noreferrer">Open ${m.chat} ↗</a>`:''}</div><button type="button" class="link import-reply">Paste an answer</button></div>`
 return `<div class="bubble"><b class="from">${escapeHtml(m.name||'Course guide')}</b>${formatReply(m.text)}${m.figure?teachingGraphic(m.figure):''}${Number.isInteger(m.id)&&m.id!==current?`<a class="related" href="#${m.id+1}">Open ${lessons[m.id].title} →</a>`:''}</div>`
}
function updateThread(){
 const items=list()
 const chips=['Explain these readings','Draw a diagram','Work an example','Explain the units']
 const suggested=current===0?'Why is there voltage across the open switch but not the bulb?':lessons[current].heading
 thread.innerHTML=(items.length?items.map(bubble).join(''):`<div class="welcome"><h3>What are you curious about?</h3><p>I can use the current lesson, your settings and the meter readings. Start with a question or try one of these.</p><button class="suggestion">${escapeHtml(suggested)}</button></div>`)+(busy?'<div class="waiting" role="status">Preparing a reply…</div>':'')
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
 $('#connection').setAttribute('aria-expanded',isSetup)
 $('#connection span').textContent=isSetup?'Choose a tutor':(provider==='transfer'?selectedChat+' · copy and paste':labels[provider])
 $('#privacy').innerHTML=({offline:'Offline · Searches the course and runs its models. Choose a tutor above for open-ended AI.',nano:'On device · Gemini Nano answers can be wrong.',chatgpt:`Using ChatGPT plan · ${usage}`,claude:'Using Claude plan · <a target="_blank" rel="noopener noreferrer" href="https://claude.ai/settings/usage">Manage usage ↗</a>',transfer:'Manual exchange · No automatic sending.'})[provider]
}
function toggle(open){
 if(open&&expanded)toggleExpand()
 pane.hidden=!open;launch.hidden=open;launch.setAttribute('aria-expanded',open)
 document.body.classList.toggle('tutoring',open)
 if(open){sync();question.focus({preventScroll:true})}
 else launch.focus({preventScroll:true})
}
function sync(){
 if(pane.hidden)return
 $('#tutor-topic').textContent=`Lesson ${unit+1}.${current%5+1} · ${lessons[current].title}`
 const snapshot=liveData(current,inputs)
 $('#tutor-data').textContent=[...snapshot.data,...snapshot.results].join('  ·  ')+(measuring?'  ·  '+snapshot.readings.at(-1):'')
 if(scope!==current){scope=current;question.value='';updateThread();showPanel(false)}
}
window.refreshTutor=sync
function choose(id){
 provider=id;included=['chatgpt','claude'].includes(id)
 showPanel(false);updateThread();question.focus({preventScroll:true})
}
const providerChoices=[
 ['offline','book-open','Offline answers, lesson lookup and calculations'],
 ['chatgpt','messages-square','Use an eligible personal ChatGPT plan'],
 ['claude','messages-square','Use a local Claude Code subscription sign-in'],
 ['nano','brain-circuit','On-device AI in supported browsers'],
 ['transfer','copy','ChatGPT, Claude, Gemini or your custom assistant']
]
function chooseProvider(){
 clearInterval(timer)
 showPanel(true)
 setup.innerHTML=`<p>Flux has no usage fees, API keys or automatic paid fallback. Your provider’s existing limits apply.</p>${providerChoices.map(([id,sym,desc])=>`<button class="provider" data-source="${id}">${icon(sym,18)}<span><strong>${labels[id]}</strong><small>${desc}</small></span>${icon(id===provider?'check':'chevron-right',16)}</button>`).join('')}<p>Only a question you send to a connected assistant shares course excerpts, current settings and up to six recent messages from this lesson. Private lesson notes stay out of the prompt.</p><button class="link" id="back-to-chat">Back to chat</button>`
 $('#back-to-chat').onclick=()=>showPanel(false)
 setup.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>configure(b.dataset.source))
}
function setupView(heading,content){
 showPanel(true)
 setup.innerHTML=`<button class="link" id="choices-back">${icon('arrow-left',15)}All options</button><h3>${heading}</h3>${content}<p id="setup-msg" role="status"></p>`
 $('#choices-back').onclick=chooseProvider;setup.scrollTop=0
}
function notifySetup(s){if($('#setup-msg'))$('#setup-msg').textContent=s}
function includeGate(id,caption){
 const action=$('#use-plan')
 action.disabled=true;action.textContent=caption
 $('#agree').onchange=e=>action.disabled=!e.target.checked
 action.onclick=()=>{if($('#agree').checked){if(id==='chatgpt')model=$('#engine').value;choose(id)}}
}
const gate=`<label class="agree"><input type="checkbox" id="agree">I’m using a personal subscription and have disabled credit spending and overages. Flux cannot check this setting for me.</label><button class="primary" id="use-plan" disabled>Continue</button>`
function manual(){
 setupView('Use your existing conversation',`<p>Choose a chat service. Flux prepares a question with the lab values and relevant lessons. You decide what to copy into your conversation. No API, account connection or automatic transfer is involved.</p>
 <label>Chat service<select id="manual-service">${Object.keys(chats).map(k=>`<option ${selectedChat===k?'selected':''}>${k}</option>`).join('')}</select></label><button id="manual-start" class="primary">Prepare questions here</button>`)
 $('#manual-start').onclick=()=>{selectedChat=$('#manual-service').value;choose('transfer')}
}
async function configure(id){
 assistantMode=id;clearInterval(timer)
 if(id==='offline'){choose(id);return}
 if(id==='transfer'){manual();return}
 try{
  if(id==='nano'){
   setupView('Gemini Nano on this device','<p>Uses a browser model when available. It does not sign into your Gemini account. A first-time model download may be required.</p><button id="nano-start" class="primary" disabled>Check availability</button>')
   const api=globalThis.LanguageModel
   if(!api)throw Error('This browser does not expose an on-device model. Choose Course guide or Use another chat.')
   const available=await api.availability()
   if(!$('#nano-start'))return
   if(available==='unavailable')throw Error('The browser reports that Gemini Nano is unavailable on this device.')
   const btn=$('#nano-start');btn.disabled=false;btn.textContent=available==='available'?'Use on-device AI':'Download and use model'
   btn.onclick=async()=>{
    try{btn.disabled=true;notifySetup('Preparing model…');session=await api.create();if($('#nano-start'))choose('nano')}
    catch{notifySetup('Unable to load the local model. Try the offline guide.');btn.disabled=false}
   }
   return
  }
  if(!localServer){
   setupView(labels[id],`<p>Direct sign-in needs the local Flux server to protect your account. The standalone file can prepare a question for your existing assistant.</p><button class="primary" id="manual-now">Use copy and paste</button>
   <h3>For connected replies</h3><p>Download the <a href="https://github.com/DALEE9000/flux-power-systems" target="_blank" rel="noopener noreferrer">full repository</a>. In its folder, with Node.js 22.12 or later installed, run these commands.</p><pre>npm ci --omit=dev --ignore-scripts\nnpm run tutor</pre><p>Open the private link printed in the terminal. Choose ${labels[id]} in that window. ${id==='claude'?'Claude Code must be installed and signed into your personal subscription.':''}</p>`)
   $('#manual-now').onclick=()=>{selectedChat=id==='claude'?'Claude':'ChatGPT';manual()}
   return
  }
  if(id==='claude'){
   setupView('Connect Claude Code',`<p>Use the official Claude Code CLI already signed into a personal plan. Disable extra usage and usage credits in <a href="https://claude.ai/settings/usage" target="_blank" rel="noopener noreferrer">Claude settings ↗</a>. The tutor runs in text-only mode with tools disabled.</p><button class="primary" id="check-claude">Check local sign-in</button><div id="confirm-claude"></div>`)
   $('#check-claude').onclick=async()=>{
    try{
     notifySetup('Checking the subscription sign-in…')
     const {plan}=await sendTo('claude')
     if(!$('#confirm-claude'))return
     $('#confirm-claude').innerHTML=`<p>Personal plan · ${escapeHtml(plan)}</p>`+gate
     $('#check-claude').hidden=true;notifySetup('');includeGate(id,'Use Claude Code')
    }catch(e){notifySetup(e.message)}
   }
   return
  }
  setupView('Connect ChatGPT','<p>Checking the local session…</p>')
  status=await sendTo('status')
  if(assistantMode!==id||setup.hidden)return
  if(status.active){
   setupView('Using your ChatGPT plan',`<p>${escapeHtml(status.active)} · ${usage}</p><p>Disable app credit use in ChatGPT Settings → Usage. If available, set the Flux app limit below 100% to block credits. This connection does not read your ChatGPT conversations.</p><label>Model<select id="engine">${status.models.map(m=>`<option value="${escapeHtml(m.slug)}" ${m.slug===model?'selected':''}>${escapeHtml(m.name)}</option>`).join('')}</select></label>${gate}<div><button class="link" id="logout">Sign out of ChatGPT in Flux</button></div>`)
   includeGate(id,'Use ChatGPT')
   $('#logout').onclick=async()=>{
    try{const {revoked}=await sendTo('logout');choose('offline');if(!revoked)toast('Local sign-out complete. Check the connection in ChatGPT Settings.')}catch(e){notifySetup(e.message)}
   }
   return
  }
  const accounts=(await sendTo('accounts')).accounts
  if(assistantMode!==id||setup.hidden)return
  setupView('Connect ChatGPT',`<p>Sign in with ChatGPT and authorize plan usage. Keep app credit spending off in Settings → Usage. Flux never requests a separate API key.</p>
  <label>Registration<select id="account">${accounts.map(a=>`<option>${escapeHtml(a)}</option>`).join('')}<option value="">Add a personal account</option></select></label><button class="primary" id="login">Continue with ChatGPT</button><div id="authlink"></div>`)
  notifySetup(status.error||'')
  $('#login').onclick=async()=>{
   try{
    const reply=await sendTo('login',{label:$('#account').value})
    if(!$('#authlink'))return
    const link=document.createElement('a');link.href=reply.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open secure sign-in ↗'
    $('#authlink').replaceChildren(link);link.click()
    notifySetup('Finish in the sign-in tab, then return here. If the tab did not open, use the link above.')
    clearInterval(timer)
    timer=setInterval(async()=>{
     try{const state=await sendTo('status');if(!state.pending){clearInterval(timer);if(!setup.hidden)configure('chatgpt')}}catch{clearInterval(timer);notifySetup('Local server disconnected.')}
    },2000)
   }catch(e){notifySetup(e.message)}
  }
 }catch(e){notifySetup(e.message)}
}
async function ask(text){
 if(!text.trim()||busy)return
 const id=current,items=list(),q=text.trim().slice(0,2600),source=provider
 const recent=items.filter(m=>['assistant','user'].includes(m.role))
 const prompt=tutorPrompt(q,recent,source==='nano')
 items.push({role:'user',text:q});history.set(id,items)
 question.value='';busy=true;updateThread()
 try{
  if(source==='offline')items.push(localResponse(q,recent))
  else if(source==='transfer')items.push({role:'export',text:prompt,chat:selectedChat})
  else{
   let answer
   if(source==='nano'){
    // A fresh session per turn avoids carrying material between lessons.
    answer=await session.prompt(prompt);session.destroy();session=await globalThis.LanguageModel.create()
   }else{
    if(!included)throw Error('Check the plan settings first.')
    answer=(await sendTo('ask',{provider:source,prompt,model,includedOnly:included})).text
   }
   items.push({role:'assistant',text:answer,name:labels[source]})
  }
 }catch(e){items.push({role:'notice',text:e.message+' You can switch to the offline guide.'})}
 finally{busy=false;updateThread();if(current===id&&!pane.hidden)question.focus({preventScroll:true})}
}
pane.addEventListener('click',async e=>{
 const button=e.target.closest('button')
 if(!button)return
 if(button.matches('.suggestion'))ask(button.textContent)
 if(button.matches('.copy-prompt')){
  const el=button.closest('.bubble').querySelector('textarea')
  try{await navigator.clipboard.writeText(el.value);button.textContent='Copied'}catch{el.select();button.textContent='Press Ctrl+C or ⌘C'}
 }
 if(button.matches('.import-reply')){
  const box=button.closest('.bubble')
  const el=document.createElement('textarea');el.placeholder='Paste the assistant’s answer here';el.rows=4;el.maxLength=16000
  el.setAttribute('aria-label','Paste an assistant answer')
  button.before(el);button.className='link';button.textContent='Add answer'
  button.onclick=()=>{if(el.value.trim()){list().push({role:'assistant',text:el.value.trim(),name:'Imported answer'});updateThread()}}
  el.focus();thread.scrollTop=thread.scrollHeight
 }
})
$('#connection').onclick=()=>{if(setup.hidden)chooseProvider();else showPanel(false)}
$('#tutor-clear').onclick=()=>{history.delete(current);updateThread()}
$('#tutor-close').onclick=()=>toggle(false)
$('#composer').onsubmit=e=>{e.preventDefault();ask(question.value)}
question.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(question.value)}}
launch.onclick=()=>toggle(true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden&&!modal.open&&!expanded)toggle(false)},true)
})()
