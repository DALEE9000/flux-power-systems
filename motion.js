const modes={0:'Schematic',15:'Phasor',16:'Phasors',17:'Phasors',19:'Phasors',21:'Field view'}
let angle=35,running=false,frame=0,tick=0,sceneNow
function stopMotion(){
 cancelAnimationFrame(frame)
 angle=35;running=false
}
function wheelPanel(plot){
 return `<div class="paired"><div class="sample motion">
 <div id="wheel"></div><div class="playback"><button data-action="motion" class="iconbtn"></button>
 <input type="range" min="0" max="360" step="1" value="${angle}" aria-label="Electrical angle in degrees" id="angle">
 <output id="deg"></output></div></div><div class="drawing">${plot}</div></div>`
}
function motionButton(){
 const button=$('[data-action=motion]')
 button.innerHTML=icon(running?'pause':'play',17)
 button.title=running?'Pause':'Play in slow motion'
 button.setAttribute('aria-label',button.title)
}
function initMotion(scene){
 sceneNow=scene
 $('#angle').oninput=e=>{
  if(running)playMotion()
  angle=Number(e.target.value)
  drawMotion()
 }
 motionButton();drawMotion()
}
function playMotion(){
 running=!running
 motionButton()
 if(!running){cancelAnimationFrame(frame);return}
 tick=performance.now()
 const update=now=>{
  if(!running||!$('#wheel'))return
  angle=(angle+min(now-tick,100)*.06)%360;tick=now
  drawMotion();frame=requestAnimationFrame(update)
 }
 frame=requestAnimationFrame(update)
}
function drawMotion(){
 const [a,b]=inputs
 const frequency=current===15?b:current===19?50:current===21?a*b/60:60
 const time=angle/360*1000/frequency
 const rad=angle*PI/180
 const phi=current===16?atan2(.12*PI*b,a):b*PI/180
 const [blue,gold,teal]=palette
 const vectors=current===19?[[rad,blue],[rad-2*PI/3,gold],[rad-4*PI/3,teal]]:
  current===21?[[rad,blue],[rad+PI/2,gold]]:
  current===15?[[rad,blue]]:[[rad,blue],[rad-phi,gold]]
 const [caption,subtitle]={
  15:['Voltage projection',`v = ${fmt(a*sin(rad),1)} V`],
  16:['Voltage · Current',`Lag  ${fmt(phi*180/PI,1)}°`],
  17:['Voltage · Current',`p = ${fmt(sceneNow.traces[0][1](time),0)} W`],
  19:['Phase voltages A · B · C','Each separated by 120°'],
  21:['EMF · Flux',`Flux  ${fmt(5*cos(rad))} mWb`]
 }[current]
 let wheel=circle(145,118,87,'#ffffffbd','#c4cedf')+line('M38 118H253 M145 17V218','#a9b9d1',1.5)
 vectors.forEach(([r,col],j)=>{
  const x=145+87*cos(r),y=118-87*sin(r)
  wheel+=line(`M145 118L${x} ${y}`,col,3.8)+circle(x,y,5,col)+line(`M${x} ${y}H260`,col,1.6,'stroke-dasharray="3 4"')+circle(260,y,4,col)
 })
 wheel+=circle(145,118,4,'#344663')+txt(145,242,caption,'#21395b',16,650)+txt(145,265,subtitle,'#526580',15)
 $('#wheel').innerHTML=svg(290,277,wheel)
 const {low,high}=$('.chart').dataset
 const x=86+444*time/sceneNow.xmax
 $('#sweep').innerHTML=line(`M${x} 48V236`,'#95a1b7',1.5)+sceneNow.traces.map(([,f],k)=>circle(x,236-182*(f(time)-low)/(high-low),5,palette[k],'white',1.7)).join('')
 $('#deg').textContent=Math.round(angle)+'°'
 $('#angle').value=Math.round(angle)
 $('#angle').style.setProperty('--fill',angle/3.6+'%')
}
