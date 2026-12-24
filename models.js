// Inputs are in the displayed engineering units. Outputs and drawings share the same solution.
const {PI, sqrt, hypot, sin, cos, exp, atan2, asin, abs, min, max}=Math
const labs=[]
const control=(label,unit,min,max,step,value)=>({label,unit,min,max,step,value})
const toggle=(label,on,off,value=1)=>({label,on,off,value})
const metric=(name,value,unit='',digits=2)=>({name,value,unit,digits})
const plot=(xaxis,yaxis,xmax,traces,at=null,xmin=0)=>({xaxis,yaxis,xmax,traces,at,xmin})
const diagram=(kind,...values)=>({kind,values})
function lab(inputs,asset,calc,hint){labs.push({inputs,asset,calc,hint})}
const vIn=control('Voltage','V',0,12,.5,3), rIn=control('Resistance','Ω',1,24,1,6)
const r1=control('Resistance R₁','Ω',1,24,1,8),r2=control('Resistance R₂','Ω',1,24,1,4)
const M=metric,C=control
const p=(a,b)=>a*b/(a+b)
const sq=x=>x*x
const near=(a,b,eps=.00001)=>abs(a-b)<eps
lab([toggle('Switch','Closed','Open'),vIn,rIn],null,(s,v,r)=>{
 const i=s*v/r
 return [[M('Current',i,'A'),M('Power',i*v,'W')],diagram('loop',s,v,r,i),!s&&v>0]
},'Click the brass switch or its control. A gap anywhere breaks the loop.')
lab([C('Current','A',0,3,.1,.8),C('Time','s',1,10,.5,5)],'wire',(i,t)=>[
 [M('Charge',i*t,'C'),M('Charge rate',i,'C/s',1)],plot('Time (s)','Charge (C)',10,[['Transferred',x=>i*x]],t),near(i*t,6)&&t===4
],'Divide the target charge by the time.')
lab([vIn,C('Charge','C',1,10,.5,2)],'battery',(v,q)=>[
 [M('Energy',v*q,'J'),M('Per coulomb',v,'J/C',1)],plot('Charge (C)','Energy (J)',10,[['Supplied',x=>x*v]],q),v===6&&q===4
],'Each coulomb receives 6 joules.')
lab([vIn,rIn],'resistor',(v,r)=>[
 [M('Current',v/r,'A'),M('Conductance',1000/r,'mS',1)],plot('Voltage (V)','Current (A)',12,[['Ohmic load',x=>x/r]],v),v===4&&r===20
],'For the required resistance, divide volts by amperes.')
lab([{...vIn,value:6},rIn,C('Run time','h',.5,24,.5,4)],'bulb',(v,r,t)=>[
 [M('Power',v*v/r,'W'),M('Energy',v*v*t/r,'Wh',1)],plot('Run time (h)','Energy (Wh)',24,[['Consumed',x=>v*v*x/r]],t),v===12&&r===12&&t===2
],'Aim for 12 W. At 12 V that requires 1 A.')
lab([{...r1,value:6},{...r2,value:6}],null,(a,b)=>{
 let i=12/(a+b)
 return [[M('Drop V₁',i*a,'V'),M('Drop V₂',i*b,'V')],diagram('series',a,b,i),a===2*b]
},'The two resistance values should have the same ratio as the two drops.')
lab([r1,r2],null,(a,b)=>[[M('Total current',12/p(a,b),'A'),M('Equivalent',p(a,b),'Ω')],diagram('parallel',a,b,12/a,12/b),a===12&&b===12],'Set both sliders to the same value. Compare one branch with the total.')
lab([r1,r2],null,(a,b)=>{
 const v=(12/a+6/b)/(1/a+1/b+1/6)
 return [[M('Node voltage',v,'V'),M('From 6 V',(6-v)/b,'A')],diagram('node',a,b,v),v>6.00001]
},'Reduce R₁ so the 12 V supply pulls the node upward.')
lab([C('Lower R₂','kΩ',1,30,1,10),C('Meter','kΩ',10,500,10,10)],null,(a,b)=>{
 const v=10*p(a,b)/(10+p(a,b))
 return [[M('Unloaded',10*a/(10+a),'V'),M('Measured',v,'V')],diagram('divider',a,b,v),a===10&&near(v,5,.1)]
},'Increase the input resistance of the meter until the loading is small.')
lab([C('Source','Ω',1,12,1,4),C('Load','Ω',1,24,1,10)],'resistor',(r,l)=>[
 [M('Load power',144*l/sq(l+r),'W'),M('Efficiency',100*l/(l+r),'%',1)],plot('Load (Ω)','Load power (W)',24,[['Load',x=>144*x/sq(r+x)]],l),r===4&&l===4
],'Find the summit of the curve by matching the two resistances.')
lab([C('Plate area','cm²',10,200,5,100),C('Gap','mm',.5,5,.1,2)],'cap',(a,d)=>{
 let c=.88541878*a/d
 return [[M('Capacitance',c,'pF',1),M('Energy',.05*c,'nJ')],diagram('plates',a,d,c),c>100]
},'A gap of 1 mm and an area above 113 cm² will do it.')
lab([C('Resistance','kΩ',1,20,1,5),C('Capacitance','µF',10,200,10,100),C('Time','s',0,10,.1,.5)],'cap',(r,c,t)=>{
 const tau=r*c/1000, fn=x=>5*(1-exp(-x/tau))
 return [[M('Time constant',tau,'s'),M('Capacitor',fn(t),'V')],plot('Time (s)','Voltage (V)',10,[['Capacitor',fn],['Resistor',x=>5-fn(x)]],t),r===10&&c===100&&t===1]
},'Multiply resistance in ohms by capacitance in farads.')
lab([C('Turns','',10,500,10,200),C('Current','A',-2,2,.1,1)],'coil',(n,i)=>{
 const field=x=>4*PI*1e-4*n*x/.2
 return [[M('Field',field(i),'mT'),M('Excitation',n*i,'A·turn',0)],plot('Current (A)','Field (mT)',2,[['Axial field',field]],i,-2),field(i)<-2]
},'Choose negative current and increase the number of turns.')
lab([C('Inductance','mH',10,250,10,100),{...rIn,value:10},C('Time','ms',0,100,1,20)],'coil',(l,r,t)=>{
 const fn=x=>12*(1-exp(-x*r/l))/r
 return [[M('Coil current',fn(t),'A'),M('Energy',l*sq(fn(t))/2,'mJ',1)],plot('Time (ms)','Current (A)',100,[['Coil',fn]],t),l===100&&r===10&&t===10]
},'When L is in mH and R is in Ω, L/R is in milliseconds.')
lab([C('Inductance','mH',10,200,5,50),C('Capacitance','µF',10,300,5,50)],'coil',(l,c)=>{
 const f=1/(2*PI*sqrt(l*c*1e-9)), u=x=>sq(cos(2*PI*f*x/1000))
 return [[M('Frequency',f,'Hz',1),M('Period',1000/f,'ms')],plot('Time (ms)','Energy (%)',2000/f,[['Electric',x=>100*u(x)],['Magnetic',x=>100*(1-u(x))]]),near(f,50,2)]
},'Try the same numerical setting near 100 for each slider.')
lab([C('Peak','V',10,350,5,100),C('Frequency','Hz',10,100,5,50)],'generator',(v,f)=>[
 [M('RMS',v/sqrt(2),'V',1),M('Period',1000/f,'ms',1)],plot('Time (ms)','Voltage (V)',max(50,1000/f),[['AC',x=>v*sin(2*PI*f*x/1000)],['RMS',()=>v/sqrt(2)]]),f===60&&near(v/sqrt(2),120,1)
],'Multiply the desired RMS value by √2 and round to 5 V.')
lab([C('Resistance','Ω',2,40,1,12),C('Inductance','mH',0,100,1,50)],'coil',(r,l)=>{
 const x=2*PI*.06*l, phi=atan2(x,r)
 return [[M('Current',120/hypot(x,r),'A'),M('Lag',phi*180/PI,'°',1)],plot('Time (ms)','Relative amplitude',33.333,[['Voltage',t=>sin(.12*PI*t)],['Current',t=>sin(.12*PI*t-phi)]]),near(phi*180/PI,45,2)]
},'Make reactance 2πfL about equal to R. Try 12 Ω and 32 mH.')
lab([C('Current','A',1,20,1,10),C('Lag','°',-90,90,5,30)],'generator',(i,deg)=>{
 const a=deg*PI/180,s=120*i,w=s*cos(a)
 return [[M('Real',w,'W',0),M('Reactive',s*sin(a),'var',0)],plot('Time (ms)','Power (W)',33.333,[['Instantaneous',t=>w-s*cos(.24*PI*t-a)],['Mean',()=>w]]),i===10&&deg===60]
},'VI is 1,200 VA at 10 A. Pick a positive angle whose cosine is 0.5.')
lab([C('Motor Q','kvar',0,15,.5,7.5),C('Capacitor','kvar',0,15,.5,2)],'cap',(q,c)=>{
 const s=hypot(10,q-c)
 return [[M('Line current',s/.24,'A'),M('Power factor',10/s,'',3)],plot('Capacitor (kvar)','Current (A)',15,[['Line',x=>hypot(10,q-x)/.24]],c),q===8&&c===8]
},'At the bottom of the curve, net reactive power is zero.')
lab([C('Line voltage','V',100,600,10,400),C('Line current','A',1,50,1,10)],'utility',(v,i)=>{
 const p=sqrt(3)*v*i/1000
 return [[M('Phase voltage',v/sqrt(3),'V',1),M('Total power',p,'kW')],plot('Time (ms)','Power (kW)',30,[...[0,1,2].map(k=>['ABC'[k],x=>p*2/3*sq(sin(.1*PI*x-2*k*PI/3))]),['Total',()=>p]]),v===400&&i===20]
},'At fixed voltage and power factor, double the 10 A current.')
