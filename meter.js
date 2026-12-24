// Node potential phasors use RMS values. A separate reference per isolated winding
// prevents a floating common-mode voltage from being silently invented.
let measuring=false,redPoint=0,blackPoint=1,nextProbe='red'
const hasMeter=id=>[0,2,3,4,5,6,7,8,9,10,11,13,14,15,16,17,18,19,20,21,22,24,27,29].includes(id)
const point=(name,v,x,y,group=0)=>({name,v:Array.isArray(v)?v:[v,0],x,y,group})
function terminals(id,args,result,mode){
 const [a,b,c]=args, [metrics,scene]=result
 const zero=point('Return',0)
 const pair=(value,label='Positive',ref='Negative')=>[point(label,value),point(ref,0)]
 const phase=(mag,radians)=>[mag*cos(radians),mag*sin(radians)]
 switch(id){
  case 0:{
   const u=b*(1-a)
   const coords=mode==='hardware'?[[475,104],[157,452],[1478,318],[1726,319],[1053,609],[724,610]]:[[142,83],[142,181],[588,86],[588,174],[420,230],[310,230]]
   return ['Battery +','Battery −','Bulb in','Bulb out','Right contact','Left contact'].map((n,j)=>point(n,[b,0,b,u,u,0][j],...coords[j]))
  }
  case 2:return pair(a)
  case 3: case 4:return [point('Supply +',a),zero,point('Load in',a),point('Load out',0)]
  case 5:return [point('Supply +',12,102,67),point('Middle',metrics[1].value,385,67),point('Return',0,610,230)]
  case 6:return [point('R₁ top',12,336,56),point('R₁ bottom',0,336,250),point('R₂ top',12,580,56),point('R₂ bottom',0,580,250),point('Supply +',12,110,56),point('Supply −',0,110,250)]
  case 7:return [point('Junction',metrics[0].value,365,60),point('Return',0,365,251),point('Left source',12,103,60),point('Right source',6,626,60)]
  case 8:return [point('Output',metrics[1].value,336,56),point('Return',0,336,250),point('Supply +',10,110,56),point('Meter input',metrics[1].value,580,56),point('Meter low',0,580,250)]
  case 9:return [point('Load in',12*b/(a+b)),zero,point('Ideal source',12)]
  case 10:return pair(10,'Left plate','Right plate')
  case 11:return [point('Capacitor +',metrics[1].value),zero,point('Supply +',5)]
  case 13:return [point('Coil in',12-b*metrics[0].value),zero,point('Supply +',12)]
  case 14:return pair(5*cos(2*PI*lcFraction),'C top','C bottom')
  case 15:return pair(metrics[0].value,'Line','Neutral')
  case 16:{
   const x=.12*PI*b,scale=120/(a*a+x*x)
   return [point('Supply',120),zero,point('R–L junction',[scale*x*x,scale*a*x])]
  }
  case 17:return pair(120,'Line','Neutral')
  case 18:return pair(240,'Line','Neutral')
  case 19:return [point('Phase A',a/sqrt(3)),point('Neutral',0),point('Phase B',phase(a/sqrt(3),-2*PI/3)),point('Phase C',phase(a/sqrt(3),2*PI/3))]
  case 20:return pair(metrics[0].value,'Lead A','Lead B')
  case 21:return pair(metrics[1].value,'Lead A','Lead B')
  case 22:return [point('Primary top',120,66,54),point('Primary base',0,66,247),point('Secondary top',metrics[0].value,380,54,1),point('Secondary base',0,380,247,1)]
  case 24:return pair(metrics[0].value,'Output A','Output B')
  case 27:return [point('PQ bus',scene.values[2]===null?NaN:phase(scene.values[2],scene.values[3]*PI/180),598,128),point('Reference',0),point('Slack',1,128,128)]
  case 29:return [point('Receiving',metrics[0].value,undefined,undefined,1),point('Local neutral',0,undefined,undefined,1),point('Sending',1),point('Source neutral',0)]
 }
}
let lcFraction=0
function difference(id,points,red,black){
 const r=points[red],k=points[black]
 const ac=[15,16,17,18,19,21,22,27,29].includes(id),unit=id===27||id===29?'pu':'V'
 if(r.group!==k.group)return {read:'—',explain:id===29?'This feeder model gives magnitudes only. Select both probes at the same end.':'The windings are isolated. The model gives no shared voltage reference.'}
 const dx=r.v[0]-k.v[0],dy=r.v[1]-k.v[1]
 if(!Number.isFinite(dx+dy))return {read:'—',explain:'No steady voltage exists for this operating point.'}
 const value=ac?hypot(dx,dy):dx
 let explain=ac?'AC RMS is the magnitude of the phasor difference. Swapping probes preserves that magnitude.':`Red minus black gives ${short(r.v[0])} − (${short(k.v[0])}) ${unit}.`
 if(id===0&&value===0)explain=`Both probes are at ${short(r.v[0])} V relative to battery −. The meter reads their difference.`
 if(id===0&&value!==0&&points[3].v[0]===points[2].v[0])explain+=' The battery and open switch span the same two potentials.'
 if(id===8)explain+=' This ideal probe adds no load. The meter resistance slider represents a second, real meter.'
 if(id===24)explain+=' DC mode averages the switched waveform.'
 if(id===16)explain+=' The resistor sits between the supply and the R–L junction.'
 if(id===14)explain+=' This example starts at 5 V. The energy graph is normalized.'
 return {read:`${fmt(value,unit==='pu'?3:2)} ${unit}${ac?' RMS':''}`,explain}
}
function meterButton(){
 return hasMeter(current)?`<button id="measure" class="meter-toggle" title="Voltmeter" aria-label="Voltmeter" aria-expanded="false" aria-controls="instrument"><b>V</b><span>Voltmeter</span></button>`:''
}
function meterReset(){
 measuring=false;redPoint=0;blackPoint=1;nextProbe='red';lcFraction=0
}
function attachMeter(){
 const button=$('#measure')
 if(!button)return
 button.onclick=()=>{
  measuring=!measuring;button.setAttribute('aria-expanded',measuring)
  drawMeter()
 }
}
function drawMeter(){
 const host=$('#instrument')
 if(!host)return
 window.refreshTutor?.()
 $$('.testPoint').forEach(el=>el.remove())
 host.hidden=!measuring
 if(!measuring){host.innerHTML='';return}
 const points=terminals(current,inputs,labs[current].calc(...inputs),view)
 const measured=difference(current,points,redPoint,blackPoint)
 const choose=(color,n)=>`<label class="selector ${color}"><span>${color==='red'?'Red (+)':'Black (COM)'}</span><select aria-label="${color} probe" data-probe="${color}">${points.map(({name},j)=>`<option value="${j}" ${j===n?'selected':''}>${String.fromCharCode(65+j)} · ${name}</option>`).join('')}</select></label>`
 const marked=points.some(p=>p.x!==undefined)
 const shortcuts={0:[['Battery',0,1],['Bulb',2,3],['Switch',4,5]],5:[['R₁',0,1],['R₂',1,2],['Supply',0,2]],6:[['R₁',0,1],['R₂',2,3]],8:[['Upper arm',2,0],['Lower arm',0,1]],11:[['Resistor',2,0],['Capacitor',0,1]],13:[['Resistor',2,0],['Inductor',0,1]],16:[['Resistor',0,2],['Inductor',2,1]],19:[['Line to line',0,2],['Phase to neutral',0,1]],22:[['Primary',0,1],['Secondary',2,3]],29:[['Source',2,3],['Receiving end',0,1]]}
 const choices=shortcuts[current]||[]
 const prior=document.activeElement?.dataset?.probe
 host.innerHTML=`<div class="meter-box"><div class="lcd"><span>Ideal voltmeter</span><output aria-live="polite">${measured.read}</output></div>${choose('red',redPoint)}<button title="Swap probes" aria-label="Swap probes" id="reverse" class="bordered iconbtn">${icon('arrow-left-right')}</button>${choose('black',blackPoint)}</div>
 <div class="meter-tools">${choices.map(([name,i,j])=>`<button class="probe-pair" data-pair="${i},${j}" aria-pressed="${redPoint===i&&blackPoint===j}">${name}</button>`).join('')}${marked?`<span>Tap a point to place the <strong>${nextProbe}</strong> probe.</span>`:''}</div>
 ${current===14?`<label>Time in cycle <input id="phaseMeter" type="range" min="0" max="100" value="${lcFraction*100}" style="--fill:${lcFraction*100}%"></label>`:''}<p>${measured.explain}</p>`
 if(prior)host.querySelector(`[data-probe="${prior}"]`)?.focus({preventScroll:true})
 host.querySelectorAll('select').forEach(el=>el.onchange=()=>setProbe(+el.value,el.dataset.probe))
 $('#reverse').onclick=()=>{[redPoint,blackPoint]=[blackPoint,redPoint];drawMeter();$('#reverse').focus({preventScroll:true})}
 host.querySelectorAll('[data-pair]').forEach(el=>el.onclick=()=>{
  [redPoint,blackPoint]=el.dataset.pair.split(',').map(Number);nextProbe='red';drawMeter()
  host.querySelector(`[data-pair="${el.dataset.pair}"]`).focus({preventScroll:true})
 })
 if($('#phaseMeter'))$('#phaseMeter').onchange=e=>{lcFraction=e.target.value/100;drawMeter();$('#phaseMeter').focus({preventScroll:true})}
 if(!marked)return
 const root=$('#scene')
 const diagram=root.querySelector('.rigsvg,.schematic,.drawing svg')
 if(!diagram)return
 const rect=root.getBoundingClientRect(),matrix=diagram.getScreenCTM()
 points.forEach(({name,x,y},j)=>{
  if(x===undefined)return
  const pos=new DOMPoint(x,y).matrixTransform(matrix)
  const el=document.createElement('button')
  el.className='testPoint '+(j===redPoint?'red ':'')+(j===blackPoint?'black':'')
  el.textContent=String.fromCharCode(65+j)
  el.setAttribute('aria-label',`Place ${nextProbe} probe on ${name}`)
  el.title=name
  el.style.left=pos.x-rect.left+'px';el.style.top=pos.y-rect.top+'px'
  el.onclick=()=>setProbe(j,nextProbe)
  root.append(el)
 })
}
function setProbe(index,which){
 if(which==='red')redPoint=index
 else blackPoint=index
 nextProbe=which==='red'?'black':'red'
 drawMeter()
}
const instrumentResize=new ResizeObserver(()=>{if(measuring)drawMeter()})
