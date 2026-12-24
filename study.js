// The original option index stays attached to each choice when the display order varies.
function orderedChoices(lesson,id){
 const order=[0,1,2]
 if(id%2)order.reverse()
 const pivot=[1,0,2,1,2,2,0,0,1,1,0,2,2][id%13]
 return order.slice(pivot).concat(order.slice(0,pivot)).map(j=>({text:lesson.options[j],j}))
}
const coaching=[
 'Use V = IR on the bulb when current is zero. The remaining voltage must appear somewhere.',
 'Imagine different currents at the two ends of a short wire. What would accumulate there?',
 'Write the difference of the terminal potentials before and after the shift.',
 'Consider the area of a circle and how it depends on diameter.',
 'Write power entirely in terms of current and resistance.',
 'Which quantity is common to both resistors in a series circuit?',
 'Check what stays fixed across the first branch.',
 'What choice did you make before writing the branch equation?',
 'Try making the meter draw as little current as possible.',
 'Sketch the terminal voltage versus current for both networks.',
 'Use the area under the voltage versus charge graph.',
 'The same fraction of the gap survives each equal interval.',
 'Count how many currents pass through your integration loop.',
 'Consider the area under the voltage pulse needed to change current.',
 'Look for the square root in the natural frequency.',
 'Compare the mean square over one whole cycle in each case.',
 'Differentiate a sine wave and track its frequency multiplier.',
 'Evaluate the cosine of the angle.',
 'The reactive current changes direction when you pass the minimum.',
 'Add the instantaneous values of all three sinusoids.',
 'Check the slope of the flux graph once the magnet stops.',
 'Draw a tangent to the crest of a cosine.',
 'Find the new secondary voltage before using V²/R.',
 'What relative motion does the rotor see?',
 'Compare the signed areas of the two pulses.',
 'Calculate line current first, then square it.',
 'Work out how the base impedance changes.',
 'Cross out the two letters already specified by the bus type.',
 'The angle difference is the same on both routes.',
 'Which quantity appears on the left side of the feeder estimate?',
 'What has to happen to the steady deficit in MW?',
 'Keep the source impedance in your equivalent circuit.',
 'Separate the sensing and decision step from physical interruption.',
 'Consider moving 1 MW from one plant to the other.',
 'The total transfer is unchanged after the outage.',
 'Test whether a second copy of a row changes matrix rank.',
 'Compute the weight before and after halving σ.',
 'Check which measurements exist at the time of prediction.',
 'Count the real events detected by a silent alarm.',
 'Who checks the physical feasibility of a proposed schedule?'
]
const groupWork=[
 ['A lamp is dark. Is the battery empty?',
  'Compare an open switch with a zero-volt battery and a closed switch. Both produce zero current. Choose just one more voltage measurement that distinguishes the two cases.',
  'Measure across the battery. A working ideal source still shows its voltage when the switch is open. In this pair of cases the gap voltage would also distinguish them. More failure modes would require more tests.',0],
 ['Can you reconstruct a sealed box?',
  'A box measures 12 V unloaded and 10 V while delivering 1 A. Predict its voltage at 2 A. Can the terminal data tell you how many resistors are inside?',
  'Assuming linearity, the slope is −2 Ω and the prediction is 8 V. These measurements identify a Thévenin equivalent. Many different networks realize that same terminal line.',9],
 ['Two sensors, one response',
  'A charging trace reaches 63.2% in 1 second. Find two R and C pairs giving that trace. What else would let you distinguish them?',
  '10 kΩ with 100 µF and 20 kΩ with 50 µF have the same time constant. With the same step voltage, measuring initial current reveals R. C then follows from RC.',11],
 ['The motor and the long cable',
  'At 240 V a 10 kW motor draws 7.5 kvar. Estimate how much cable loss disappears when its reactive demand is compensated at the motor.',
  'The apparent power falls from 12.5 to 10 kVA. Current becomes 80% of its former value and heat loss becomes 64%. The saving is 36% of cable loss, while the motor still takes 10 kW.',18],
 ['Design the route to 60 Hz',
  'A shaft turns at 600 rpm. Choose a synchronous generator pole count for 60 Hz. Would doubling the secondary turns on a transformer change that frequency?',
  'Ten revolutions per second need six electrical cycles each. Six pole pairs mean twelve poles. The transformer changes voltage while the windings share the same flux frequency.',21],
 ['Follow a megawatt',
  'Open Grid explorer. Keep the town at 30 MW while moving from 60 to 120 kV. Which current changes? What stays fixed at the town? Choose two meters that could confirm the saving.',
  'Long-line current halves. The town’s voltage and current are unchanged. Simultaneous real-power readings at both ends give losses of 0.75 and 0.1875 MW. An estimated load alone cannot verify them.',25],
 ['Cheap, but feasible?',
  'Two identical 80 MW lines carry 120 MW together. If a cheap remote plant supplies it all, how much generation must move to the load side before either line can be lost?',
  'Move at least 40 MW in this model. The surviving line then carries at most 80 MW. An economic optimum that ignores network constraints can be infeasible.',34],
 ['Who decides when the sun disappears?',
  'An island scheduled 50 kW solar, 40 kW generation and 30 kW battery. Actual solar is 20 kW. Find the shortfall. Assign a role to forecasting, physical estimation, optimization and an operator.',
  'The deficit is 30 kW. The forecast estimates uncertainty, meters and an estimator verify the current state, and the optimizer can schedule 50 kW each from generation and the battery. The operator checks remaining reserve and tests limits omitted from this one-bus model.',39]
]
function seminar(j){
 const [title,prompt,answer,id]=groupWork[j]
 return `<section class="seminar"><h3>${title}</h3><p>${prompt}</p><details><summary>Compare your reasoning</summary><p>${answer}</p></details><a class="link" href="#${id+1}">${lessons[id].title} ${icon('arrow-right',14)}</a></section>`
}
function groupGuide(){
 popup('Study together',`<p>Take turns predicting the result, operating the lab and questioning the assumptions. Compare the result with your prediction before opening the worked answer.</p>${groupWork.map((g,j)=>`<details class="details"><summary>${pad(j+1)} · ${chapters[j]}</summary>${seminar(j)}</details>`).join('')}`)
}
function notation(){
 const terms=[
 ['DC and AC','Direct current flows one way. Alternating current reverses periodically. Most steady AC readings here are root mean square (RMS) values.'],
 ['q, I, V','Charge in coulombs (C), current in amperes (A = C/s), potential difference in volts (V = J/C). Lowercase i and v often denote instantaneous values.'],
 ['P and W','Power in watts (W = J/s), energy in joules or watt-hours. One Wh is 3,600 J. An italic W in an equation can also denote work.'],
 ['R, C, L','Resistance in ohms (Ω = V/A), capacitance in farads (F = C/V), inductance in henries (H = V·s/A).'],
 ['B, Φ, N','Magnetic field in teslas, flux in webers (Wb = V·s), number of winding turns.'],
 ['f, ω, φ','Frequency in cycles per second (Hz), angular frequency in radians per second (ω = 2πf), relative phase angle.'],
 ['Z, j, *','Impedance Z = R + jX, where X is reactance and j² = −1. Underlining denotes a complex phasor. A superscript star means complex conjugation.'],
 ['P, Q, S','Real power in W, reactive power in var, complex power S = P + jQ in VA. The magnitude of S is apparent power.'],
 ['pu, LL, ph','Per unit means divided by a chosen base. LL means line-to-line and ph means per phase. A bus is a group of terminals represented by one voltage.'],
 ['Prefixes','µ is 10⁻⁶, m is 10⁻³, k is 10³, M is 10⁶, and p in a unit such as pF is 10⁻¹².']
 ]
 return `<details class="details"><summary>Units and notation</summary><dl>${terms.map(([t,s])=>`<dt>${t}</dt><dd>${s}</dd>`).join('')}</dl></details>`
}
