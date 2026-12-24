lab([C('Turns','',50,500,50,100),C('Flux change','mWb',-5,5,.5,2),C('Duration','ms',5,100,5,20)],'coil',(n,f,t)=>[
 [M('Induced emf',-n*f/t,'V',1),M('Flux rate',f/t,'Wb/s',3)],plot('Time (ms)','Flux per turn (mWb)',t,[['Flux',x=>f*x/t]]),n===100&&t===20&&f===-2
],'A positive voltage requires a negative flux change. Try −2 mWb.')
lab([C('Shaft speed','rpm',300,3600,60,1800),C('Pole pairs','',1,6,1,2)],'generator',(n,p)=>{
 const f=n*p/60,e=PI*f
 return [[M('Frequency',f,'Hz',0),M('Output RMS',e/sqrt(2),'V',1)],plot('Time (ms)','Induced voltage (V)',max(1000/f,min(50,3000/f)),[['EMF',t=>e*sin(.002*PI*f*t)]]),n===1200&&p===3]
},'At 1,200 rpm you get 20 revolutions each second. Three pole pairs produce 60 electrical cycles.')
lab([C('Secondary turns','',10,400,10,100),C('Load','Ω',2,50,1,12)],'transformer',(n,r)=>{
 const v=.6*n,i=v/r
 return [[M('Secondary',v,'V',0),M('Primary I',v*i/120,'A')],diagram('trafo',n,v,i,r),n===20&&r===6]
},'The voltage ratio equals the turns ratio. The primary has 200 turns.')
lab([C('Frequency','Hz',30,70,5,60),C('Rotor','rpm',0,2200,10,1740)],'generator',(f,n)=>{
 const ns=30*f,s=(ns-n)/ns
 return [[M('Slip',100*s,'%',2),M('Rotor field',abs(s)*f,'Hz',1)],diagram('rotor',ns,n),f===50&&n===1440]
},'Take 96% of the synchronous speed of a four-pole motor at 50 Hz.')
lab([C('DC bus','V',100,600,25,400),C('Duty cycle','%',0,100,5,60)],'solar',(v,d)=>{
 const mean=v*(2*d/100-1)
 return [[M('Mean',mean,'V',0),M('Pulse RMS',v,'V',0)],plot('Switching periods','Bridge voltage (V)',4,[['Switched',x=>x%1<d/100?v:-v],['Mean',()=>mean]]),v===400&&d===75]
},'The negative voltage counts against the positive part. Try three positive quarters and one negative quarter.')
lab([C('Delivered','MW',10,100,5,30),C('Line voltage','kV',30,350,10,100)],'tower',(p,v)=>{
 const loss=x=>3*sq(p/x)
 return [[M('Line current',1000*p/(sqrt(3)*v),'A',1),M('Heat loss',loss(v),'MW',3)],plot('Line voltage (kV)','Heat loss (MW)',350,[['Line loss',loss]],v,30),p===60&&loss(v)<=.3]
},'Set power to 60 MW and increase voltage to at least 190 kV.')
lab([C('Voltage base','kV',10,300,10,50),C('Impedance','Ω',1,50,1,10)],'utility',(v,z)=>{
 const base=v*v/100
 return [[M('Base Z',base,'Ω',0),M('Impedance',z/base,'pu',3)],diagram('base',v,z,base),v===100&&z===10]
},'For a base of 100 Ω, the square of the base voltage in kV must be 10,000.')
lab([C('Load P','pu',0,2,.1,.8),C('Load Q','pu',-.4,1.2,.1,.3)],null,(p,q)=>{
 const disc=1-q-.25*p*p,ok=disc>=-1e-9,u=ok?(1-.5*q+sqrt(max(0,disc)))/2:0,theta=atan2(-p*.25,u+.25*q)*180/PI
 return [[M('Voltage',ok?sqrt(u):'No root',ok?'pu':'',3),M('Angle',ok?theta:'—',ok?'°':'',1)],diagram('bus',p,q,ok?sqrt(u):null,theta,disc),near(p,.8)&&!ok]
},'At 0.8 pu real demand, try Q = 0.9 pu. The quadratic has no real root.')
lab([C('Transfer','MW',10,150,5,90),C('Direct X','pu',.05,.4,.05,.1)],null,(p,x)=>{
 const f=p*.2/(.2+x)
 return [[M('Direct',f,'MW',1),M('Via B',p-f,'MW',1)],diagram('mesh',p,x,f),p===100&&near(x,.2)]
},'The two legs via B add to 0.20 pu. Match the direct reactance to that number.')
lab([C('Demand P','pu',0,1.4,.1,.8),C('Support','pu',0,1,.1,.1)],'utility',(p,q)=>{
 const v=x=>1-.04*p-.08*(.4-x)
 return [[M('Voltage',v(q),'pu',3),M('Net Q',.4-q,'pu',1)],plot('Local support (pu)','End voltage (pu)',1,[['Feeder',v],['Target',()=>.97]],q),near(p,.8)&&near(q,.5)]
},'At 0.4 pu support, voltage is just below the target. Add one more step.')
lab([C('Lost power','MW',10,200,10,100),C('Inertia H','s',1,10,.5,5)],'generator',(p,h)=>{
 let slope=-50*p/(2*h*1000)
 return [[M('Initial rate',slope,'Hz/s',3),M('Stored',1000*h,'MJ',0)],plot('Time (s)','Frequency change (Hz)',.5,[['Initial tangent',x=>x*slope]]),p===120&&h===6]
},'More inertia reduces the slope. At 120 MW lost, try 6 s.')
lab([C('Source X','Ω',.2,3,.1,1),C('Fault R','Ω',0,3,.1,.5)],'utility',(x,r)=>{
 const i=a=>11/sqrt(3)/hypot(x,a)
 return [[M('Fault current',i(r),'kA'),M('Path |Z|',hypot(x,r),'Ω')],plot('Fault resistance (Ω)','Current (kA)',3,[['Fault',i]],r),r===0&&i(r)>=6&&i(r)<=7]
},'11/√3 is about 6.35 kV. Try a 1 Ω source.')
lab([C('Fault current','kA',1.5,8,.5,4),C('Backup scale','s',.2,2,.1,.8)],null,(i,k)=>{
 const t=x=>.4/(x-1),b=x=>k/(x-1)
 return [[M('Downstream',t(i),'s'),M('Margin',b(i)-t(i),'s')],plot('Fault current (kA)','Trip request (s)',8,[['Downstream',t],['Backup',b]],i,1.5),i===3&&k===1]
},'At 3 kA downstream requests a trip in 0.2 s. Aim for a 0.5 s backup request.')
lab([C('Demand','MW',80,200,5,110),C('Plant A','MW',0,80,1,35)],null,(d,a)=>{
 const cost=x=>10*x+.1*x*x+20*(d-x)+.05*(d-x)**2, best=min(80,(100+d)/3)
 return [[M('Cost',cost(a),'$/h',2),M('Optimum',cost(best),'$/h',2)],plot('Plant A (MW)','Hourly cost ($)',80,[['Total',cost],['Minimum',()=>cost(best)]],a),d===110&&a===70]
},'B supplies whatever A leaves over. Equal marginal cost requires A = (100 + D)/3 when neither limit binds.')
lab([toggle('Line 2','In service','Out'),C('Transfer','MW',0,180,5,120)],null,(s,p)=>{
 const f=p/(1+s)
 return [[M('Line 1',f,'MW',1),M('Headroom',80-f,'MW',1)],diagram('outage',s,p,f),!s&&p===80]
},'Take line 2 out and reduce the transfer until the headroom on line 1 is exactly zero.')
lab([toggle('Meter A','Enabled','Off',0),C('Trial load A','MW',0,100,5,30)],null,(m,a)=>[
 [M('Trial B',100-a,'MW',0),M('Rank',1+m,'/ 2',0)],diagram('observe',m,a),m&&a===60
],'The sum is fixed. Enable the independent reading and match A to it.')
lab([C('Meter σ₁','pu',.005,.05,.005,.015),C('Meter σ₂','pu',.005,.05,.005,.015)],null,(a,b)=>{
 const w=1/a**2,u=1/b**2,v=(.98*w+1.03*u)/(w+u)
 return [[M('Estimate',v,'pu',3),M('Uncertainty',1/sqrt(u+w),'pu',4)],plot('Trial voltage (pu)','Weighted squared error',1.06,[['Objective',x=>w*sq(x-.98)+u*sq(x-1.03)]],v,.95),near(a,.01)&&near(b,.02)]
},'A standard deviation twice as large gives one quarter the weight.')
const temperature=[22,27,25,29,31,26,23,28,33,25,24,32,29,27,29,32,30,26,28,33,31]
const demand=[67,76,70,79,83,73,66,76,87,71,67,83,80,73,78,85,79,73,76,88,81]
const avg=arr=>arr.reduce((sum,x)=>sum+x,0)/arr.length
function forecast(bias,days){
 const ts=temperature.slice(14-days,14),ys=demand.slice(14-days,14)
 const slope=avg(ts.map((t,j)=>(t-avg(ts))*(ys[j]-avg(ys))))/avg(ts.map(t=>sq(t-avg(ts))))
 const pred=temperature.slice(14).map(t=>avg(ys)+slope*(t+bias-avg(ts)))
 const test=demand.slice(14),base=demand.slice(13,20)
 const mae=arr=>avg(arr.map((v,j)=>abs(v-test[j])))
 const interp=a=>x=>{const j=min(5,Math.floor(x-1));return a[j]+(x-1-j)*(a[j+1]-a[j])}
 return [[M('Model MAE',mae(pred),'MW'),M('Baseline',mae(base),'MW')],plot('Test day','Peak demand (MW)',7,[['Actual',interp(test)],['Linear model',interp(pred)],['Yesterday',interp(base)]],null,1),mae(pred)<2&&mae(pred)<mae(base)]
}
lab([C('Weather bias','°C',-6,6,.5,4),C('Training days','',3,14,1,14)],null,forecast,'Remove the bias and use all 14 past observations. Then see how 4 °C of error changes the comparison.')
const residuals=[1,2,4,8,2,3,1,4,6,2,1,3,9,2,1,3],events=[3,8,12]
lab([C('Threshold','MW',0,10,.5,2),C('Noise scale','×',.5,2,.25,1)],null,(t,n)=>{
 const values=residuals.map((v,i)=>events.includes(i)?v:v*n),alerts=values.filter(x=>x>t).length,tp=events.filter(j=>values[j]>t).length
 return [[M('Precision',alerts?100*tp/alerts:'—',alerts?'%':'',1),M('Recall',100*tp/3,'%',1)],diagram('alarm',values,t,alerts,tp),n===1&&tp===alerts&&tp===3]
},'Events have scores of 6, 8 and 9 MW. At unit noise scale the others score 4 MW or less.')
lab([C('Solar','kW',0,80,5,50),C('Generator','kW',0,120,5,40),C('Battery','kW',0,60,5,30)],null,(s,g,b)=>{
 const balance=s+g+b-120,r=60-b
 return [[M('Balance',balance,'kW',0),M('Reserve',r,'kW',0)],diagram('island',s,g,b,balance,r),s===20&&balance===0&&r>=10&&g===50]
},'At 20 kW solar, 100 kW remains. Use the largest battery output that leaves 10 kW free, then supply the rest with the generator.')
