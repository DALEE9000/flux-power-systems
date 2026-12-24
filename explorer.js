// Balanced 3φ power path. Dimensions use MW, kV, kA, and ohms.
function corridor(demand,voltage,resistance=3){
 const current=demand/(sqrt(3)*voltage),loss=3*current**2*resistance
 const sending=voltage+sqrt(3)*current*resistance
 return {current,loss,sending,output:demand+loss}
}
let focusPart=2
function openExplorer(){
 popup('Grid explorer',`<div id="explorer"><h3>From a spinning shaft to a town</h3><p>Keep the town supplied while changing the voltage on the long line. Select a component to see what it does and which measurements matter.</p>
 <div class="pathway">${['generator','transformer','tower','utility','resistor'].map((asset,j)=>{
 const [x,y,name,field]=photos[asset]
 return `<button class="component" data-action="part" data-id="${j}"><div class="object ${field?'field':'parts'}" style="background-position:${x*100}% ${y*100}%" role="img" aria-label="${name}"></div><span>${['Generator','Step-up','Long line','Step-down','Town load'][j]}</span><strong></strong></button>`
 }).join(icon('arrow-right',16))}</div>
 <div class="grid-sliders"><label class="control"><span>Town demand<output></output></span><input aria-label="Town demand" type="range" min="5" max="60" step="5" value="30" id="town"></label>
 <label class="control"><span>Receiving voltage<output></output></span><input aria-label="Receiving voltage" type="range" min="30" max="300" step="10" value="60" id="receiving"></label></div>
 <div id="balance" aria-live="polite"></div><div id="part"></div>
 <details class="details"><summary>Model assumptions</summary><p>A balanced three-phase system with unity power factor. Each line has 3 Ω resistance per phase and no reactance. The generator and town buses both operate at 11 kV. Ideal transformer ratios adjust to hold these voltages. All voltages are line-to-line RMS. This is a design comparison at steady state.</p></details></div>`)
 updateExplorer()
}
function updateExplorer(){
 const p=+$('#town').value,v=+$('#receiving').value
 const {current:i,loss,sending,output}=corridor(p,v)
 const path=[`${fmt(output)} MW`,`${fmt(sending,1)} kV`,`${fmt(i*1000,1)} A`,'11 kV',`${p} MW`]
 const steps=[
  ['Supply the load and the losses',`The shaft must deliver at least ${fmt(output)} MW. The generator supplies ${fmt(output/(sqrt(3)*11)*1000,1)} A per line at 11 kV. A real turbine would also have to cover conversion losses.`,'Use terminal voltage, current and power factor to check electrical output. Compare against shaft power to estimate conversion losses.',21],
  ['Raise the sending voltage',`The generator bus is fixed at 11 kV. The sending end needs ${fmt(sending,2)} kV to cover the resistive drop. The step-up ratio must therefore be ${fmt(sending/11)} to one.`,'A known turns ratio and primary voltage predict the ideal secondary voltage. Under load, a mismatch can indicate omitted series impedance or a different tap setting.',22],
  ['Carry power across the distance',`For ${p} MW delivered at ${v} kV, each phase carries ${fmt(1000*i,1)} A. The three conductors dissipate ${fmt(loss)} MW together. Double the receiving voltage at the same demand and check what happens to the loss.`,'Synchronized power meters at both ends give a loss estimate. A large residual can also come from meter bias, timing errors or an incorrect line model.',25],
  ['Return to distribution voltage',`At the receiving end the transformer reduces ${v} kV to 11 kV. The local circuit carries ${fmt(p/(sqrt(3)*11)*1000,1)} A. Lower voltage means higher current for the same delivered power.`,'Knowing the transformer ratio and local demand lets you solve for line current. A voltage sensor helps test whether the ideal model holds.',29],
  ['Aggregate the town’s demand',`The town takes ${p} MW in total. At this operating point its balanced load is equivalent to ${fmt(121/p)} Ω per phase in wye. The town would use ${p} MWh over an hour at this rate.`,'A feeder meter gives the total. Inferring individual loads needs more measurements or assumptions. A forecast supplies a future estimate and carries uncertainty.',37]
 ]
 $$('.component').forEach((el,j)=>{el.setAttribute('aria-pressed',String(focusPart===j));el.querySelector('strong').textContent=path[j]})
 $$('.grid-sliders input').forEach((el,j)=>{
 el.style.setProperty('--fill',100*(el.value-el.min)/(el.max-el.min)+'%')
 el.closest('label').querySelector('output').textContent=el.value+(j?' kV':' MW')
 })
 $('#balance').innerHTML=`<b>${fmt(output)} MW generated</b> = ${p} MW delivered + ${fmt(loss)} MW heat`
 const [name,detail,test,id]=steps[focusPart]
 $('#part').innerHTML=`<h3>${name}</h3><p>${detail}</p><p><strong>How to check it</strong> · ${test}</p><a class="link" href="#${id+1}">${lessons[id].title} ${icon('arrow-right',16)}</a>`
}
