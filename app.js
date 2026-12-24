const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const icon=(id,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round">${icons[id]||''}</svg>`
const pad=n=>String(n).padStart(2,'0')
const escapeHtml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paragraphs=text=>text.split('|').map(p=>`<p>${p}</p>`).join('')
const btn=(label,glyph,action,cls='',extra='')=>`<button aria-label="${label}" title="${label}" data-action="${action}" class="iconbtn ${cls}" ${extra}>${icon(glyph)}</button>`
const key='flux.learn.v1'
let db={current:0,saved:[],notes:{},tasks:[],answers:[],settings:{}},volatile=false
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{volatile=true}
let current,unit,tab,inputs,view,showFlow=true,openChapters=[],chosen,inspectId,expanded=false
const completed=id=>db.tasks.includes(id)&&db.answers.includes(id)
const count=()=>lessons.filter((_,id)=>completed(id)).length
const goalClass=ok=>ok?'passed':''
const storeDb=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{volatile=true}}
let dismiss
function toast(t){
 clearTimeout(dismiss)
 $('#toast').innerHTML=t
 $('#toast').classList.add('show')
 dismiss=setTimeout(()=>$('#toast').classList.remove('show'),3100)
}
function sidebar(){
 const n=count(),pc=Math.round(100*n/lessons.length)
 $('#progress').innerHTML=`<div>Course progress<strong>${pc}%</strong></div><div class="track"><div style="width:${pc}%"></div></div><small>${n} of ${lessons.length} lessons complete</small>`
 $('#outline').innerHTML=chapters.map((name,k)=>{
  const active=unit===k,isOpen=openChapters.includes(k)
  return `<div class="chapter ${active?'here':''}"><button data-action="chapter" data-id="${k}" aria-expanded="${isOpen}"><span>${pad(k+1)}</span>${name}${icon(isOpen?'chevron-down':'chevron-right',16)}</button>${isOpen?`<div class="items">${lessons.slice(k*5,k*5+5).map(({title},j)=>{
   const id=k*5+j
   return `<a href="#${id+1}" class="${completed(id)?'done':''}" ${current===id?'aria-current="page"':''}><i>${completed(id)?icon('check',11):''}</i>${title}</a>`
  }).join('')}</div>`:''}</div>`
 }).join('')
}
const tabs=[['Overview','book-open'],['The math','sigma'],['Checkpoint','circle-check-big'],['Notes','notebook-pen']]
const saved=()=>db.saved.includes(current)
function render(){
 instrumentResize.disconnect();meterReset()
 stopMotion()
 unit=Math.floor(current/5)
 tab=0;view='hardware';chosen=null;inspectId=null
 const L=lessons[current],lab=labs[current]
 if(!L||!lab)return
 inputs=[...(db.settings[current]||lab.inputs.map(i=>i.value))]
 db.current=current;storeDb()
 document.title=`${L.title} · Flux`
 openChapters=[unit]
 sidebar()
 $('#main').innerHTML=`<div class="page">
 <div class="meta"><span>Chapter ${pad(unit+1)}</span><b>/</b>Lesson ${current%5+1} of 5<i></i>${icon('clock',15)} ${current<5?5:current<20?7:9} min
 <div class="grow"></div>${btn(saved()?'Remove bookmark':'Bookmark lesson','bookmark','save',saved()?'marked':'')}${btn('Previous lesson','chevron-left','prev','bordered',!current?'disabled':'')}${btn('Next lesson','chevron-right','next','bordered',current===lessons.length-1?'disabled':'')}</div>
 <h1>${L.title}</h1><p class="dek">${L.dek}</p>
 <section id="bench" aria-label="Interactive experiment">
 <div class="stage ${current===0?'first':''}">
 <div class="toolbar">${modes[current]?`<div class="modes"><button data-action="view" aria-pressed="true" data-id="hardware">${icon('box',17)}Hardware</button><button data-action="view" aria-pressed="false" data-id="schematic">${icon(current===0?'circuit-board':'activity',17)}${modes[current]}</button></div>`:`<div class="lab-title">${icon('flask-conical',17)} Interactive lab</div>`}
 <div class="grow"></div>${meterButton()}${current===0?`<label class="show-flow"><input class="switch" type="checkbox" ${showFlow?'checked':''} id="flow"/>Show current</label>`:''}
 ${btn('Reset experiment','rotate-ccw','reset')}${btn('Expand experiment','maximize','expand')}</div>
 <div id="scene"></div><div id="info"></div></div>
 <div id="controls" class="n${inputs.length}">${lab.inputs.map((opt,k)=>opt.on?
 `<label class="control toggle-name">${opt.label}<span><input type="checkbox" role="switch" class="switch" data-index="${k}" aria-label="${opt.label}"><output></output></span></label>`:
 `<label class="control"><span>${opt.label}<output></output></span><input type="range" aria-label="${opt.label}" min="${opt.min}" max="${opt.max}" step="${opt.step}" data-index="${k}"></label>`).join('')}
 <div id="meters" aria-live="polite"></div></div>
 <div id="instrument" hidden></div><div id="focus-task"></div></section>
 <div id="tabs" role="tablist" aria-label="Lesson sections">${tabs.map(([name,glyph],i)=>`<button role="tab" id="tab${i}" aria-controls="content" data-action="tab" data-id="${i}">${icon(glyph,18)}${name}</button>`).join('')}</div>
 <article id="content" role="tabpanel"></article>
 <footer><span id="status"></span><div class="grow"></div>${current<lessons.length-1?`<button class="primary" data-action="next">${current%5===4?'Next chapter':'Next lesson'} ${icon('arrow-right',17)}</button>`:`<button class="primary" data-action="report">Review progress ${icon('award',18)}</button>`}</footer>
 </div>`
 article()
 refresh()
 attachMeter();instrumentResize.observe($('#scene'))
 if(volatile)toast('Storage is unavailable. Progress will last for this session.')
 if(!matchMedia('(max-width:900px)').matches)$('#outline [aria-current]')?.scrollIntoView({block:'nearest'})
 window.scrollTo(0,0)
}
function inspect(){
 const parts=[
 ['Battery',`The terminals are ${inputs[1]} V apart whether the switch is open or closed. Set the black probe on battery − to use it as the 0 V reference.`],
 ['Light bulb',inputs[0]?'The filament converts electrical energy into heat and light. Its two ends are at different potentials when current flows.':`No current means the intact filament drops zero volts. Both ends are at ${inputs[1]} V relative to battery −.`],
 ['Switch',inputs[0]?'The closed blade joins both contacts at 0 V relative to battery −.':`The gap separates contacts at 0 V and ${inputs[1]} V. These are the same two potentials you measure at the battery.`]]
 $('#info').innerHTML=inspectId===null?'':`<div class="popover">${btn('Dismiss','x','dismiss')}<strong>${parts[inspectId][0]}</strong><p>${parts[inspectId][1]}</p>${inspectId===2?`<button class="link" data-action="switch">${inputs[0]?'Open':'Close'} switch</button>`:''}</div>`
}
function refresh(changed=false){
 const lab=labs[current]
 const [metrics,scene,passed]=lab.calc(...inputs)
 $('#scene').innerHTML=workbench(scene,lab.asset)
 if($('#wheel'))initMotion(scene)
 if(measuring)drawMeter()
 inspect()
 $$('#controls input').forEach((el,j)=>{
  const opt=lab.inputs[j],v=inputs[j],out=el.closest('label').querySelector('output')
  if(opt.on){el.checked=!!v;out.textContent=v?opt.on:opt.off}
  else{
   el.value=v;el.style.setProperty('--fill',`${(v-opt.min)/(opt.max-opt.min)*100}%`)
   out.textContent=`${fmt(v,(String(opt.step).split('.')[1]||'').length)} ${opt.unit}`.trim()
  }
 })
 $('#meters').innerHTML=metrics.map(({name,value,unit,digits},k)=>`<div><span>${icon(k?'zap':'activity',16)}${name}</span><strong>${fmt(value,digits)} <small>${unit}</small></strong></div>`).join('')
 if(changed){
  db.settings[current]=[...inputs]
  if(passed&&!db.tasks.includes(current)){
   db.tasks.push(current);reward()
  }
  storeDb()
 }
 const msg=db.tasks.includes(current)
 $$('.goal').forEach(el=>{
  el.classList.toggle('passed',msg)
  el.querySelector('.goal-state').innerHTML=msg?icon('circle-check-big')+' Lab complete':icon('target')+' Try it'
 })
 $('#focus-task').innerHTML=`<strong>${msg?'✓ Lab complete':'Try it'}</strong> ${lessons[current].task}`
 if($('#live'))$('#live').innerHTML=summary(metrics)
 statusText()
 window.refreshTutor?.()
}
function summary(ms){
 return `<div class="known"><div><b>Given</b>${labs[current].inputs.map((o,k)=>`${o.label} <strong>${o.on?(inputs[k]?o.on:o.off):`${inputs[k]} ${o.unit}`}</strong>`).join(' · ')}</div><div><b>Find</b>${ms.map(m=>`${m.name} <strong>${fmt(m.value,m.digits)} ${m.unit}</strong>`).join(' · ')}</div></div>`
}
const goal=()=>`<section class="goal ${goalClass(db.tasks.includes(current))}"><div class="goal-state">${icon(db.tasks.includes(current)?'circle-check-big':'target')}${db.tasks.includes(current)?'Lab complete':'Try it'}</div><p>${lessons[current].task}</p><details><summary>Hint</summary><p>${labs[current].hint}</p></details></section>`
const links=ids=>ids.map(i=>`<a class="ref" href="${books[i][2]}" target="_blank" rel="noopener noreferrer"><strong>${books[i][0]} ${icon('arrow-up-right',15)}</strong><span>${books[i][1]}</span></a>`).join('')
function article(){
 const L=lessons[current],D=depth[current],answered=db.answers.includes(current)
 $$('#tabs button').forEach((el,i)=>{el.setAttribute('aria-selected',String(i===tab));el.tabIndex=i===tab?0:-1})
 $('#content').setAttribute('aria-labelledby','tab'+tab)
 $('#content').innerHTML=[
 ()=>`<h2>${L.heading}</h2><p>${D.start}</p>${paragraphs(L.idea)}<p>${D.measure}</p>${current===0?'<h3>Where did the 3 volts go?</h3><p>Leave the switch open. Put the black probe on battery − and call that zero. Touch the red probe to one side of the bulb, then the other. Both read 3 V. The filament is still a conductor, and with no current through it there’s no voltage drop along it.</p><p>Now put the probes across the bulb. What does the meter do with two 3 V readings? It subtracts them. You get zero. Across the open switch the two readings are 3 V and 0 V, exactly as they are at the battery. You’ve measured the same difference in two places. One battery will do.</p>':'<p>'+D.bridge+'</p>'}${goal()}<h3>In the field</h3><p>${L.example}</p><details class="details"><summary>Model assumptions</summary><p>${L.limit}</p></details>${current%5===4?`<details class="details"><summary>Group exercise · ${chapters[unit]}</summary>${seminar(unit)}</details>`:''}<button class="link" data-action="section" data-id="1">Follow the math ${icon('arrow-right',17)}</button>`,
 ()=>`<h2>From the model to the equation</h2><p>${D.measure}</p><div id="live">${summary(labs[current].calc(...inputs)[0])}</div><p>${L.derive.split('|')[0]}</p><div class="formula">${katex.renderToString(L.math,{displayMode:true,throwOnError:false})}</div><p>${L.derive.split('|')[1]}</p><h3>Work through the numbers</h3><p>${D.worked}</p><h3>Where this model stops</h3><p>${L.limit}</p><details class="details"><summary>Further reading</summary>${links(reading[unit])}</details><button data-action="section" data-id="2" class="link">Test your understanding ${icon('arrow-right',17)}</button>`,
 ()=>`<h2>${completed(current)?'Lesson complete':'Check your understanding'}</h2>${goal()}<h3>${L.question}</h3><div class="choices">${orderedChoices(L,current).map(({text,j},pos)=>`<button data-action="answer" data-id="${j}" class="${answered&&j===current%3?'correct':chosen===j&&!answered?'incorrect':''}" ${answered?'disabled':''}><span>${String.fromCharCode(65+pos)}</span>${text}${answered&&j===current%3?icon('check'):''}</button>`).join('')}</div><div role="status">${answered?`<p class="feedback"><strong>Correct.</strong> ${L.why}</p>`:chosen!==null?`<p class="retry">Try again. ${coaching[current]}</p>`:''}</div>${answered&&!completed(current)?'<button class="link" data-action="lab">Return to the lab ↑</button>':''}`,
 ()=>`<h2>Lesson notes</h2><p>Record your prediction, what changed, and one question you still have.</p><textarea rows="7" aria-label="Lesson notes" placeholder="I expected…">${escapeHtml(db.notes[current]||'')}</textarea><div class="noteline"><span>${volatile?'Session only':'Saved in this browser'}</span><button class="link" data-action="download">Export all notes</button></div>`
 ][tab]()
 statusText()
}
function reward(){
 if(completed(current)) toast(icon('award',21)+(count()===lessons.length?'Course complete!':Array.from({length:5},(_,i)=>completed(5*unit+i)).every(Boolean)?`Chapter ${unit+1} complete!`:'Lesson complete!'))
 else toast(icon('circle-check-big')+(db.answers.includes(current)?'Correct! Finish the lab to complete this lesson.':'Lab complete! Answer the checkpoint to finish.'))
 sidebar()
 if(tab===2&&completed(current))article()
}
function statusText(){
 $('#status').innerHTML=completed(current)?icon('circle-check-big')+'Lesson complete':`${Number(db.tasks.includes(current))+Number(db.answers.includes(current))} of 2 tasks complete`
 $('#status').classList.toggle('passed',completed(current))
}
const modal=$('#modal')
function resultList(ids){
 return ids.map(k=>`<a href="#${k+1}" class="result"><span>${pad(Math.floor(k/5)+1)}.${k%5+1}</span><div><strong>${lessons[k].title}</strong><small>${chapters[Math.floor(k/5)]}</small></div>${completed(k)?icon('circle-check-big'):icon('chevron-right')}</a>`).join('')||'<p>No matching lessons.</p>'
}
function popup(title,body){
 modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2>${btn('Close','x','close')}</div><div class="modal-body">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function navigate(n){if(n>=0&&n<lessons.length)location.hash=n+1}
function toggleExpand(){
 expanded=!expanded
 $('#bench').classList.toggle('expanded',expanded)
 document.body.classList.toggle('zoom',expanded)
 const b=$('[data-action="expand"]')
 b.title=expanded?'Exit expanded view':'Expand experiment';b.setAttribute('aria-label',b.title)
 b.innerHTML=icon(expanded?'minimize':'maximize')
 for(const sel of ['header','aside','.meta','#tabs','#content','footer'])$(sel).inert=expanded
}
function switchTab(n){tab=n;article()}
function report(){
 const left=lessons.map((_,i)=>i).filter(i=>!completed(i))
 popup('Your progress',`<p>${count()} of ${lessons.length} lessons complete. ${left.length?'Finish the lab task and answer the checkpoint in each lesson to earn a check.':'You’ve completed the course. Discuss the limits of the model before proposing a real dispatch decision.'}</p><button class="link" data-action="download">Export progress and notes</button>${left.length?'<h3>Still to explore</h3>'+resultList(left):''}`)
}
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a')
 if(a){if(!a.target){modal.close();document.body.classList.remove('menu');if(a.hash===location.hash)window.scrollTo(0,0)}return}
 if(ev.target===modal&&ev.clientX<modal.getBoundingClientRect().left||ev.target===modal&&ev.clientX>modal.getBoundingClientRect().right)modal.close()
 const button=ev.target.closest('[data-action]')
 if(!button)return
 const {action,id}=button.dataset,n=Number(id)
 switch(action){
  case 'menu':document.body.classList.toggle('menu');break
  case 'chapter':openChapters=openChapters.includes(n)?openChapters.filter(k=>k!==n):[n];sidebar();$(`[data-action="chapter"][data-id="${n}"]`).focus({preventScroll:true});break
  case 'fold':openChapters=openChapters.length?[]:[unit];sidebar();break
  case 'save':db.saved=saved()?db.saved.filter(i=>i!==current):[...db.saved,current];storeDb();button.classList.toggle('marked',saved());button.title=saved()?'Remove bookmark':'Bookmark lesson';button.setAttribute('aria-label',button.title);toast(saved()?'Lesson bookmarked':'Bookmark removed');break
  case 'saved':popup('Bookmarks',db.saved.length?resultList([...db.saved].sort((a,b)=>a-b)):'<p>Use the bookmark beside a lesson title to keep it here.</p>');break
  case 'report':report();break
  case 'group':groupGuide();break
  case 'grid':openExplorer();break
  case 'part':focusPart=n;updateExplorer();break
  case 'library':popup('Resources',`<p>Work down the outline in order. Predict the result, change one input, then open The math. Each lesson has a lab task and a checkpoint.</p><button class="link" data-action="report">Review your progress ${icon('arrow-right',16)}</button><div><button class="link" data-action="group">Study together ${icon('arrow-right',16)}</button></div><h3>Reading room</h3>${links(books.map((_,i)=>i))}<h3>About the labs</h3><p>Hardware images are generated illustrations. Use the schematics, equations and stated assumptions for the model. All system data are synthetic. These simulations are for study only.</p>`);break
  case 'search':popup('Search lessons',`<input type="search" id="query" placeholder="Search a concept or component…" aria-label="Search lessons"><div id="results">${resultList(lessons.map((_,i)=>i))}</div>`);$('#query').focus();break
  case 'close':modal.close();break
  case 'prev':navigate(current-1);break
  case 'next':navigate(current+1);break
  case 'tab':switchTab(n);break
  case 'section':switchTab(n);$('#tabs').scrollIntoView({block:'start'});break
  case 'lab':$('#bench').scrollIntoView({block:'center'});break
  case 'answer':chosen=n;if(n===current%3&&!db.answers.includes(current)){db.answers.push(current);storeDb();reward()}article();break
  case 'motion':playMotion();break
  case 'view':stopMotion();view=id;inspectId=null;$$('.modes button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));refresh();break
  case 'inspect':inspectId=inspectId===n?null:n;inspect();break
  case 'dismiss':inspectId=null;inspect();break
  case 'switch':inputs[0]=1-inputs[0];inspectId=null;refresh(true);break
  case 'reset':stopMotion();redPoint=0;blackPoint=1;nextProbe='red';lcFraction=0;inputs=labs[current].inputs.map(i=>i.value);inspectId=null;refresh(true);break
  case 'expand':toggleExpand();break
  case 'download':{
   const blob=new Blob(['# Flux · Power Systems\n\n'+lessons.map((L,i)=>`## ${i+1}. ${L.title}\n\nLab ${db.tasks.includes(i)?'✓':'–'} · Checkpoint ${db.answers.includes(i)?'✓':'–'}\n\n${db.notes[i]||''}`).join('\n\n')],{type:'text/markdown'})
   const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Flux-notes.md';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);break
  }
 }
})
document.addEventListener('input',({target:el})=>{
 if(el.matches('.grid-sliders input'))updateExplorer()
 if(el.matches('[data-index]')){inputs[+el.dataset.index]=el.type==='checkbox'?Number(el.checked):+el.value;refresh(true)}
 if(el.id==='flow'){showFlow=el.checked;refresh()}
 if(el.id==='query'){
  const words=el.value.toLowerCase().trim().split(/\s+/)
  $('#results').innerHTML=resultList(lessons.map((_,i)=>i).filter(i=>words.every(w=>(chapters[Math.floor(i/5)]+' '+Object.values(lessons[i]).join(' ')+' '+Object.values(depth[i]).join(' ')).toLowerCase().includes(w))))
 }
 if(el.matches('#content textarea')){db.notes[current]=el.value;storeDb()}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open){if(expanded)toggleExpand();else if(inspectId!==null){inspectId=null;inspect()}else document.body.classList.remove('menu')}
 if(e.key==='Enter'&&e.target.id==='query')$('#results a')?.click()
 if(e.key==='/'&&!expanded&&!modal.open&&!e.target.matches('textarea,input')){e.preventDefault();$('[data-action="search"]').click()}
 if(e.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  switchTab((tab+(e.key==='ArrowLeft'?3:1))%4);$('#tab'+tab).focus()
 }
})
function route(){
 if(expanded)toggleExpand()
 const n=Number(location.hash.slice(1))-1
 current=Number.isInteger(n)&&lessons[n]?n:lessons[db.current]?db.current:0
 render()
}
window.addEventListener('hashchange',route)
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
route()
