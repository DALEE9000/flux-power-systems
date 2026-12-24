const palette=['#265ee8','#d26b17','#078676','#7842be']
const photos={cap:[0,0,'Capacitors'],coil:[1,0,'Copper winding'],generator:[0,1,'Alternator'],transformer:[1,1,'Transformer'],resistor:[0,0,'Resistors',1],utility:[1,0,'Power transformer',1],tower:[0,1,'Transmission lines',1],solar:[1,1,'Solar and storage',1],wire:[1,0,'Conducting wire'],battery:[0,0,'Battery pack',2],bulb:[1,0,'Lamp',2]}
const fmt=(n,d=2)=>typeof n==='number'?(abs(n)<.5*10**-d?0:n).toFixed(d):n
const short=n=>typeof n==='string'?n:Number(fmt(n,abs(n)<.1?4:abs(n)<4?3:abs(n)<100?2:1)).toString()
const svg=(width,height,contents,cls='')=>`<svg class="${cls}" viewBox="0 0 ${width} ${height}" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">${contents}</svg>`
const line=(d,color='#344666',w=3,attr='')=>`<path d="${d}" stroke="${color}" stroke-width="${w}" ${attr}/>`
const txt=(x,y,t,fill='#394c68',size=17,weight=550,anchor='middle')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}">${t}</text>`
const circle=(x,y,r,fill='#265ee8',stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" stroke-width="${w}" fill="${fill}"/>`
const flow=(d,i,w)=>!i?'':line(d,'#fff9c9',w,`class="flow" stroke-dasharray="1 ${w*9}" style="animation-duration:${max(.35,min(4,.61/sqrt(abs(i))))}s;--cycle:-${1+w*9}px"`)
const hot=(id,x,y,label)=>`<button class="pin pin${id}" data-action="inspect" data-id="${id}" style="left:${x}%;top:${y}%">${label}</button>`
function hardware([s,v,r,i]){
 const volts=n=>`<small>${fmt(n,1)} V</small>`
 const glow=min(1.25,Math.pow(v*i/2,.52))
 const gap=`
 <defs>
 <linearGradient id="handle" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#111"/><stop offset=".26" stop-color="#4a494a"/><stop offset=".45" stop-color="#111"/><stop offset="1" stop-color="#070608"/></linearGradient>
 <linearGradient id="blade" x1="0" x2=".1" y1="0" y2="1"><stop stop-color="#fff5be"/><stop offset=".12" stop-color="#9a5c1c"/><stop offset=".3" stop-color="#e2b554"/><stop offset=".9" stop-color="#ffdb81"/><stop offset="1" stop-color="#7a4915"/></linearGradient></defs>
 <path fill="#353332" d="M756 600h246v46H756z"/><path d="M757 596h244v10H757z" fill="#ebecef"/>
 <path fill="#eaebee" d="M1104 545h164v107l-128 5-6-42-29-5z"/>
 <g transform="rotate(-33 726 620)"><rect x="725" y="590" width="390" height="48" rx="3" fill="url(#blade)" stroke="#7c511b" stroke-width="3"/><rect x="1100" y="580" width="140" height="68" rx="24" fill="url(#handle)"/></g>
 ${circle(726,612,31,'url(#blade)','#a67932',3)}${line('M708 614l37 -7','#593909',8)}`
 const wires='M507 88 C637 -30 1168 35 1355 264 Q1401 318 1436 321 M1767 368 C1870 426 1820 654 1571 699 S1192 667 1112 675 M663 673 C576 670 500 760 303 707 Q82 643 138 485'
 return `<div class="rig">
 <div class="photo"></div>
 <div class="glow" style="opacity:${min(1,glow*1.23)};transform:translate(-50%,-50%) scale(${.68+glow*.48})"></div>
 ${svg(1903,826,`${s?'':gap}
 ${i?`<g opacity="${min(1,glow*1.6)}">${line('M1571 139H1641','#ffb227',20,'style="filter:blur(18px)"')}${line('M1571 139l7 -6 7 12 7 -12 7 12 7 -12 7 12 7 -12 7 12 7 -12 7 6','#fffefa',6)}</g>`:''}
 ${showFlow?flow(wires,i,11):''}
 ${[['M-16 232H83L195 311',195,311],['M1930 221H1840L1692 178',1692,178],['M1328 846H1202L1050 749',1050,749]].map(([d,x,y])=>line(d,'#697890',2.6)+circle(x,y,11,'#3367ed','white',4)).join('')}`,'rigsvg')}
 <button class="blade-hit" data-action="switch" aria-label="${s?'Open':'Close'} the physical switch"></button>
 ${hot(0,-1,28,'Battery'+volts(v))}${hot(1,101,26.7,'Light bulb'+volts(v*s))}${hot(2,69.7,102.4,'Switch'+volts(v*(1-s)))}</div>`
}
function schematic([s,v,r,i]){
 const d='M142 112V45H588V94 M588 166V230H420 M310 230H142V149'
 const hi=v?'#be451d':'#265ee8',lo='#265ee8'
 return svg(730,280,line('M142 112V45H588V94',hi,4)+line('M588 166V230H420',s?lo:hi,4)+line('M310 230H142V149',lo,4)+line('M99 112H185 M119 149H165','#152642',5)+txt(83,112,'+')+txt(101,157,'−')+
 circle(588,130,36,i?'#ffe9a0':'white','#344666',3)+line('M563 105l50 50M563 155l50 -50')+
 line(`M310 230L420 ${s?230:184}`,'#275ad7',5)+circle(310,230,6)+circle(420,230,6,s?lo:hi)+
 txt(140,24,'Battery')+txt(220,138,`${fmt(v,1)} V`,hi,21)+txt(588,24,`Bulb · ${r} Ω`)+txt(509,138,`${fmt(s*v,1)} V`,hi,21)+txt(365,265,s?'Closed':'Open')+txt(250,214,'0 V',lo)+txt(481,214,`${fmt(s?0:v,1)} V`,s?lo:hi)+
 txt(365,100,`${fmt(i)} A`,'#235bdb',23,650)+txt(365,148,`Switch  ${fmt(s?0:v,1)} V`)+
 circle(588,86,5,hi)+circle(588,174,5,s?lo:hi)+txt(648,92,`+${fmt(v,1)} V`,hi,18)+txt(648,180,`${!s&&v?'+':''}${fmt(s?0:v,1)} V`,s?lo:hi,18)+
 (showFlow?flow(d,i,5):'')+(showFlow&&i?line('M329 45h72l-10 -7m10 7-10 7',hi,3):''),'schematic')
}
function chart({xmin,xmax,xaxis,yaxis,traces,at}){
 const n=360,xs=Array.from({length:n+1},(_,k)=>xmin+(xmax-xmin)*k/n)
 const series=traces.map(([,fn])=>xs.map(fn))
 const data=series.flat()
 const top=max(...data),base=min(...data)
 // Keep comparable scales during parameter sweeps. Zoom into changes near nominal values.
 const axes={1:[0,30],2:[0,120],3:[0,top<=2?2:top<=4?4:12],4:[0,top<=300?300:top<=1200?1200:3600],
  12:[-6.4,6.4],15:[-360,360],16:[-1,1],20:[-5,5],21:[-max(500,top),max(500,top)],24:[-620,620],
  29:[.90,1.06],30:[-2.5,0],33:[base-50,top+50],37:[min(50,base),max(104,top)]}
 const [low,high]=axes[current]||[min(0,base),max(0,top)||(base<0?0:1)]
 const scale=x=>86+(x-xmin)*444/(xmax-xmin)
 const Y=y=>236-(y-low)*182/(high-low)
 let plot=txt(86,26,yaxis,'#435475',16,600,'start')+txt(308,292,xaxis,'#435475',15)
 for(let k=0;k<=4;k++){
  const y=low+(high-low)*k/4
  plot+=line(`M86 ${Y(y)}H530`,'#dbe1eb',1)+txt(74,Y(y)+5,short(y),'#60708a',15,500,'end')
 }
 const ticks=current===37?6:4
 for(let k=0;k<=ticks;k++){
  const x=xmin+(xmax-xmin)*k/ticks
  plot+=line(`M${scale(x)} 54V236`,'#dbe1eb',1)+txt(scale(x),259,short(x),'#60708a',15)
 }
 if(low<=0&&high>=0)plot+=line(`M86 ${Y(0)}H530`,'#97a7bf',1.4)
 if(at!=null)plot+=line(`M${scale(at)} 49V236`,'#71809b',1.6,'stroke-dasharray="4 5"')
 traces.forEach(([name,fn],k)=>{
  const data=series[k],col=palette[k]
  plot+=line(data.map((y,j)=>(j?'L':'M')+fmt(scale(xs[j]),1)+' '+fmt(Y(y),2)).join(' '),col,3.2,k===1&&traces.length===2?'stroke-dasharray="9 6"':'')
  if(at!=null)plot+=circle(scale(at),Y(fn(at)),6,col,'white',2)
 })
 return `<div class="chart" role="group" data-low="${low}" data-high="${high}" aria-label="${yaxis} versus ${xaxis}">${svg(565,310,plot+'<g id="sweep"></g><g id="probe"></g>')}<div class="legend">${traces.map(([name],k)=>`<span style="--trace:${palette[k]}">${name}</span>`).join('')}</div><div class="readout" hidden></div></div>`
}
document.addEventListener('pointermove',event=>{
 const host=document.querySelector('.chart')
 if(!host)return
 const graph=host.querySelector('svg'),tip=host.querySelector('.readout'),probe=host.querySelector('#probe')
 const cursor=new DOMPoint(event.clientX,event.clientY).matrixTransform(graph.getScreenCTM().inverse())
 if(cursor.x<86||cursor.x>530||cursor.y<50||cursor.y>240){
  tip.hidden=true;probe.innerHTML='';return
 }
 const {xmin,xmax,traces,xaxis}=labs[current].calc(...inputs)[1]
 let x=xmin+(cursor.x-86)*(xmax-xmin)/444
 if(current===37)x=Math.round(x)
 const pos=86+444*(x-xmin)/(xmax-xmin)
 probe.innerHTML=line(`M${pos} 52V236`,'#172a47',1.6,'stroke-dasharray="3 4"')
 tip.innerHTML=`<b>${xaxis} · ${short(x)}</b>`+traces.map(([name,fn])=>`<div>${name}  ${short(fn(x))}</div>`).join('')
 tip.hidden=false;tip.style.left=cursor.x>305?'5%':'auto';tip.style.right=cursor.x>305?'auto':'5%'
})
function drawing({kind,values}){
 const [a,b,c,d,e]=values
 if(kind==='plates'){
  let x=238-b*23,u=238+b*23,h=155*sqrt(a/200)
  return svg(480,350,txt(238,30,'10 V across the plates')+line(`M30 183H${x} M${u} 183H445`)+
  line(`M${x} ${183-h*.8}v${h*1.6}`,'#255deb',12)+line(`M${u} ${183-h*.8}v${h*1.6}`,'#d26b17',12)+
  Array.from({length:5},(_,j)=>{let y=183+(j-2)*h*.3;return txt(x-19,y+4,'+','#225add',13)+txt(u+19,y+4,'−','#a45b00',13)+line(`M${x+7} ${y}H${u-8}l-6 -4m6 4-6 4`,'#6981ad',1.6)}).join('')+
  txt(238,342,`Gap  ${b} mm   ·   Charge  ${short(c*10)} pC`))
 }
 const z=(x,y,label,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${line('M-65 0H-45l9 -13 18 26 18 -26 18 26 18 -26 9 13H65','#235bdb',3)}<g transform="rotate(${-angle})">${txt(angle?28:0,angle?5:-29,label,'#235bdb',17,650,angle?'start':'middle')}</g></g>`
 const cell=(x,y,v)=>circle(x,y,28,'white','#344666',3)+txt(x,y-5,'+')+txt(x,y+19,'−')+txt(x-64,y+5,v)
 let contents=''
 if(kind==='series')contents=cell(102,145,'12 V')+line('M102 117V67H209 M339 67H428 M558 67H610V230H102V173')+z(274,67,`${a} Ω`)+z(493,67,`${b} Ω`)+txt(365,164,`I = ${fmt(c)} A →`,'#285be7',24)
 if(kind==='parallel'||kind==='divider'){
  let div=kind==='divider'
  contents=cell(110,161,div?'10 V':'12 V')+line(`M110 133V56H${div?154:580} M110 189V250H580V218 M580 88V56H${div?284:336} M336 56V88 M336 218V250`)+z(336,153,div?`${a} kΩ`:`${a} Ω`,90)+z(580,153,div?`${b} kΩ`:`${b} Ω`,90)+circle(336,56,5)+circle(336,250,5)
  contents+=div?z(219,56,'10 kΩ')+txt(450,37,`Output  ${fmt(c)} V`)+txt(580,276,'Meter'):txt(336,37,`↓ ${fmt(c)} A`)+txt(580,37,`↓ ${fmt(d)} A`)
 }
 if(kind==='node'){
  contents=cell(103,155,'12 V')+cell(626,155,'6 V')+z(232,60,`${a} Ω`)+z(498,60,`${b} Ω`)+z(365,157,'6 Ω',90)+line('M103 127V60H167 M297 60H433 M563 60H626V127 M103 183V251H626V183 M365 60V92 M365 222V251')+circle(365,60,6)+txt(365,40,`${fmt(c)} V`)+txt(365,275,'0 V')+txt(230,128,`${fmt((12-c)/a)} A →`)+txt(515,128,`← ${fmt((6-c)/b)} A`)
 }
 if(!contents)return systemDrawing(kind,values)
 return svg(730,290,contents,'schematic')
}
function workbench(scene,asset){
 if(scene.kind==='loop')return view==='hardware'?hardware(scene.values):schematic(scene.values)
 const picture=photos[asset]
 const plot=scene.kind?drawing(scene):chart(scene)
 if(modes[current]&&view==='schematic')return wheelPanel(plot)
 if(!picture)return `<div class="solo">${plot}</div>`
 const [x,y,name,file]=picture
 return `<div class="paired"><div class="sample"><div role="img" aria-label="${name}" class="object ${file===1?'field':file===2?'pack':'parts'}" style="background-position:${x*100}% ${y*100}%"></div><div>${name}</div></div><div class="drawing">${plot}</div></div>`
}
function systemDrawing(kind,[a,b,c,d,e]){
 const blue=palette[0],gold=palette[1],teal=palette[2],red='#bc3b35',dark='#253950'
 const label=(x,y,t,col=dark,sz=18)=>txt(x,y,t,col,sz,600)
 const disc=(x,y,t,col=blue)=>circle(x,y,27,'white',col,3)+label(x,y+7,t,col,21)
 const arrow=(x,y,col=blue)=>line(`M${x-10} ${y-7}l10 7-10 7`,col,3)
 const bar=(x,y,w,h,col)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${col}"/>`
 const box=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="#ffffffef" stroke="#d7e0f0"/>`
 const coil=(x,y,w)=>line(`M${x} ${y} ${'a'+w+' 20 0 0 1 0 40 '}`.repeat(1)+Array.from({length:2},()=>`a${w} 20 0 0 1 0 40`).join(''),'#b76627',5)
 let g=''
 if(kind==='trafo'){
  g=line('M170 92V54H66V247H170V212 M273 92V54H380V113 M380 188V247H273V212')+
  line('M216 79V222 M227 79V222',dark,5)+coil(170,92,29)+
  `<g transform="translate(443 0) scale(-1 1)">${coil(170,92,29)}</g>`+
  circle(66,150,28,'white',dark,3)+line('M48 150q9 -22 18 0t18 0',blue)+
  line('M380 113l13 8-26 13 26 13-26 13 26 13-13 15',blue)+
  label(115,30,'200 turns')+label(335,30,`${a} turns`)+label(118,279,'120 V',blue)+label(335,279,`${b} V`,blue)+label(318,150,`${d} Ω`)+label(225,322,`Load current  ${short(c)} A`,teal,21)
  return svg(450,350,g)
 }
 if(kind==='base'){
  g=box(14,14,425,312)+label(226,61,'Three-phase base')+label(226,110,`${a} kV   ·   100 MVA`,blue,24)+line('M52 143H400','#d8e1ef',2)+label(226,183,`Base current   ${short(100000/(sqrt(3)*a))} A`)+label(226,222,`Base impedance   ${c} Ω`)+label(226,286,`${b} Ω ÷ ${c} Ω = ${short(b/c)} pu`,teal,23)
  return svg(450,345,g)
 }
 if(kind==='rotor'){
  for(let j=0;j<24;j++){
   const angle=j*PI/12
   g+=circle(232+116*cos(angle),146+116*sin(angle),10,'#d38947','#995629',1.5)
  }
  const rotating=(n,r,col)=>`<g style="transform-origin:232px 146px;animation:rotation ${n?3600/n:0}s linear infinite;animation-play-state:${n?'running':'paused'}">${circle(232,146,r,'none',col,4)}${line(`M232 ${146+r}V${146-r}`,col,6)}${circle(232,146-r,11,col)}</g>`
  g+=circle(232,146,74,'#fff')+rotating(a,93,blue)+rotating(b,60,teal)+circle(232,146,9,dark)+label(112,302,`Field  ${a} rpm`,blue)+label(343,302,`Rotor  ${b} rpm`,teal)+label(232,342,`${a===b?'Synchronous':a>b?'Motoring':'Generating'}  ·  1/60 speed`,dark,16)
  return svg(465,360,g)
 }
 if(kind==='bus'){
  g=line('M128 128H598',blue,4)+line('M128 70V186 M598 70V186',dark,8)+
  label(128,42,'Slack bus')+label(598,42,'PQ bus')+label(128,220,'1.00 pu   ∠ 0°',blue)+label(598,220,c===null?'No real solution':`${fmt(c,3)} pu   ∠ ${fmt(d,1)}°`,c===null?red:blue)+label(360,96,'X = 0.25 pu')+label(360,170,`P = ${a}    Q = ${b}`)+arrow(477,128)+label(365,274,`Discriminant  ${fmt(e,4)}`,c===null?red:teal)
 }
 if(kind==='mesh'){
  const side=a-c,angles=side/100*.1*180/PI
  g=line('M110 222L365 61L620 222',teal,2+side/15)+line('M110 222H620',blue,2+c/15)+
  flow('M110 222L365 61L620 222',side/80,5)+flow('M110 222H620',c/80,5)+disc(110,222,'A')+disc(365,61,'B',teal)+disc(620,222,'C')+
  label(110,278,`+${a} MW`)+label(620,278,`−${a} MW`)+label(365,196,`${fmt(c,1)} MW →`,blue)+label(365,257,`X = ${b} pu`)+
  label(160,103,`${fmt(side,1)} MW`,teal)+label(568,103,`${fmt(side,1)} MW`,teal)+label(365,134,`Δθ AC = ${fmt(2*angles,2)}°`,dark,16)
 }
 if(kind==='outage'){
  const col=c>80?red:teal
  g=line('M120 145V75H610V145',col,6)+line('M120 145V216H610V145',a?col:'#9aa9bd',6,a?'':'stroke-dasharray="8 10"')+
  disc(120,145,'A')+disc(610,145,'B')+label(365,44,`Line 1    ${fmt(c,1)} MW`,col)+label(365,258,a?`Line 2    ${fmt(c,1)} MW`:'Line 2 out',a?col:dark)+label(365,140,`${b} MW transfer`)+label(365,170,`${fmt(c/80*100,1)}% of rating per active line`,col)+arrow(500,75,col)
 }
 if(kind==='observe'){
  g=line('M104 147H344V62H585 M344 147V231H585',blue)+disc(104,147,'Σ')+circle(344,147,7)+disc(585,62,'A')+disc(585,231,'B')+
  label(212,121,'100 MW')+label(585,118,`Trial  ${b} MW`)+label(585,286,`Trial  ${100-b} MW`)+label(380,30,a?'Meter A    60 MW':'Meter A off',a?teal:dark)+label(224,213,a?`Mismatch  ${abs(b-60)} MW`:'Many splits fit',a&&b===60?teal:gold)
 }
 if(kind==='alarm'){
  g=label(365,25,'Residual magnitude (MW)   ·   Events in orange')+line('M66 48V227H678','#8899b0',2)
  a.forEach((v,j)=>{g+=bar(83+j*37,227-v*17,24,v*17,events.includes(j)?gold:blue)+label(95+j*37,246,j+1,dark,13)})
  g+=line(`M66 ${227-b*17}H678`,red,2,'stroke-dasharray="6 4"')+label(38,232-b*17,b,red,15)+label(365,283,`Caught  ${d}     ·     Missed  ${3-d}     ·     False alerts  ${c-d}`,dark,17)
 }
 if(kind==='island'){
  g=line('M156 69V160H576V69 M365 69V205',blue,4)+circle(365,160,7)+
   ['Solar','Generator','Battery'].map((t,j)=>box(67+210*j,8,177,84)+label(155+210*j,39,t)+label(155+210*j,72,`${[a,b,c][j]} kW`,blue,23)).join('')+
   box(264,202,202,64)+label(365,242,'Load  120 kW')+label(148,136,'Forecast  50 kW',gold,16)+label(574,136,`End  ${90-c} kWh`,teal,16)+
   label(365,302,d?d<0?`Short by ${-d} kW`:`Surplus of ${d} kW`:e<10?'Balanced, reserve too low':'Balanced with reserve',d||e<10?red:teal)
 }
 return svg(730,kind==='island'?320:304,g,'schematic')
}
