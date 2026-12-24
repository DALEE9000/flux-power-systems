// Each lesson introduces its symbols through the measurement that calls for them.
const depth=[]
function unfold(start,measure,bridge,worked){depth.push({start,measure,bridge,worked})}
unfold(
 'Open the switch. The lamp, as you’d expect, goes out. Now put the voltmeter across the battery. It still reads 3 V. Put it across the gap in the switch and, oddly enough, there’s the 3 V again. Have we somehow acquired a second battery?',
 'We’ll call the battery voltage V, in volts, and the current I, in amperes (A). With the switch closed the current goes one way all the time. That’s direct current, or DC. For our bulb a 6 V drop would give us 1 A. We describe this by saying its resistance R is 6 ohms (Ω).',
 'Follow a single coulomb, our unit of charge, around the drawing. The source gives it energy and the bulb receives that energy. The same amount of charge leaves the bulb as enters it. Power P records the rate of energy delivery in watts (W), one joule each second.',
 'With the switch closed, 3 V divided by 6 Ω gives 0.5 A. Multiply the 3 joules per coulomb by the 0.5 coulombs per second. That makes 1.5 joules each second. Now open the switch in Schematic view. Which two terminals are still at different potentials?')
unfold(
 'If you could paint one electron red and watch it wiggle about in a wire, you’d have a dreadful time deciding which way the current went. Fortunately, the ammeter has a much easier job.',
 'Let q be the net charge that’s crossed your line, in coulombs (C), and t the time in seconds (s). A change Δq of one coulomb in one second gives an average current of one ampere, 1 A = 1 C/s. Pick the opposite direction for your arrow and the very same current comes out negative.',
 'The graph plots accumulated charge. Its height tells you how much has crossed so far. Its slope tells you how rapidly charge is crossing now. If the current were to stop, the curve would become horizontal at its last height.',
 'At 1.5 A, a two-second count records 3 C. Leave the current unchanged and extend the count to four seconds. The total doubles, while the slope stays fixed. This explains why a battery rating in ampere-hours measures charge, although a bill in watt-hours measures energy.')
unfold(
 'Suppose I tell you that a point in a circuit is at 7 volts. You’re entitled to ask, “Seven volts above what?” Try giving the negative terminal of a 3 V battery the value 4 V. What value must you give the positive terminal?',
 'Electric potential energy U is measured in joules (J). Dividing an energy change by charge gives a potential difference ΔV in volts, with 1 V = 1 J/C. The electric field E tells you the force per unit positive charge at a point.',
 'The tiny directed step dℓ in the integral matters. Only the part of the field parallel to a displacement can do work. Move along an equipotential surface and the field can be large while the voltage change is zero.',
 'Carry 2 C through a 3 V rise and the energy gain is 6 J. Carry the same charge back down through a resistor and the field delivers 6 J to the material. A complete round trip returns the charge to its original potential while the battery’s chemical energy decreases.')
unfold(
 'You want half an ampere from a 3 V supply. You could try pieces of wire until you got lucky. It would be much nicer to know what length to cut and how thick to make it.',
 'Conductivity σ describes the material. Its unit is siemens per meter (S/m). Conductance is the property of the entire piece, in siemens (S), where 1 S = 1 A/V. A millisiemens (mS) is one thousandth of a siemens.',
 'Current density J counts amperes per square meter. Here A in a formula for geometry denotes area and ℓ denotes length. Keeping the symbols distinct from their units helps when several physical quantities share a letter.',
 'A 10 Ω resistor has conductance 0.1 S, or 100 mS. Increasing the voltage from 2 to 4 V increases the current from 0.2 to 0.4 A. Now change only the resistance to 20 Ω. The straight line becomes half as steep.')
unfold(
 'Which uses more energy, a 1,200 W kettle or a 10 W lamp? If you’ve already picked the kettle, I should mention that I switched it on for one minute and left the lamp on all evening.',
 'We write P for power. A watt (W) is one joule per second. Work or energy is sometimes also written W in an equation. After a number, Wh means watt-hour. One hour contains 3,600 seconds, so 1 Wh is 3,600 J.',
 'The rate and the accumulated total tell different stories. A slope on the energy graph is power. For a changing load, imagine slicing time into short intervals, multiplying each interval by its power and adding those contributions.',
 'For a 6 Ω load at 6 V the current is 1 A, so the power is 6 W. Four hours gives 24 Wh. At 12 V the same resistor takes 24 W. It reaches the original energy total in one hour, making the higher instantaneous demand visible.')
unfold(
 'Set the first resistor to 8 Ω and the second to 4 Ω. Surely the first resistor, having made life difficult for the charges, must leave less current for the second one? Well, suppose it did. Where would the extra charge go?',
 'We’ll write R₁ and R₂ for the resistances, in ohms, and V₁ and V₂ for their voltage drops, in volts. Now we’ve earned the right to use a single letter I for both currents, in amperes.',
 'Does an electron have to hurry from one resistor to the other to arrange all this? No. There are mobile electrons in both resistors already. A change in the electromagnetic field travels along the circuit at a substantial fraction of the speed of light, while the electrons drift quite slowly. During that brief adjustment the two currents can differ. Our meters show the steady result.',
 'Use the voltmeter on each resistor in turn. With 8 Ω followed by 4 Ω, you should get 8 V and 4 V. Infer the currents separately. One is 8 V ÷ 8 Ω and the other is 4 V ÷ 4 Ω. Both give 1 A. Now interchange the resistors. Before you touch a probe, predict what the middle terminal will read relative to the return.')
unfold(
 'Take the very same two resistors and join their left ends together. Now join their right ends together. We’ve done nothing to either resistor, yet we’ve changed what they must have in common.',
 'A node is a set of points connected by ideal wire. A branch connects two nodes. Let I₁ and I₂ be the branch currents in amperes and Rₑq the resistance in ohms that would draw their combined current alone.',
 'It helps to ask how much current each path admits per volt. The source sees both opportunities at once. This explains why the reciprocal resistance, or conductance, is the convenient quantity to add here.',
 'With 8 Ω and 4 Ω branches, the 12 V source sends 1.5 A down one branch and 3 A down the other. A replacement taking 4.5 A must have 12/4.5 ≈ 2.67 Ω. The answer is smaller than the smallest original resistance, a useful check.')
unfold(
 'A 12 V source and a 6 V source each feed a junction through a resistor. Which way does current go in the 6 V branch? Resist the temptation to draw the arrow just yet.',
 'Use v for the junction potential in volts relative to the return, labeled 0 V. A positive branch reading means current along its assigned arrow. The sum of currents at the junction has units of amperes and must vanish when incoming and outgoing signs are included.',
 'The loop rule assumes any changing magnetic flux has already been represented by circuit elements. If an external changing field threads the loop, we must include its induced voltage. We will return to this issue when building a generator.',
 'Set both input resistors to 6 Ω. At v = 6 V the 12 V branch delivers 1 A, the 6 V branch carries zero and the load takes 1 A. Reduce only the first resistance. The extra incoming current drives v upward until the load and lower source can take it.')
unfold(
 'Two identical resistors divide 10 V neatly in half. You connect a voltmeter to check, and it reports 3.33 V. Before you send the instrument back, draw it into the circuit.',
 'The prefix k means one thousand. A 10 kΩ resistor has 10,000 Ω. Dividing volts by kilohms gives milliamperes (mA), where 1 mA = 0.001 A. The symbol ∥ combines parallel resistors, and the subscript m labels the meter.',
 'Compare the output of the unconnected divider with the reading after connection. Their difference is systematic. Repeating the measurement a hundred times will reproduce the same bias unless you change the measurement model.',
 'At 10 kΩ on both arms and 100 kΩ at the meter, the lower arm becomes 9.09 kΩ. The indicated voltage is about 4.76 V. A meter ten times the lower resistance can still shift this reading by almost five percent.')
unfold(
 'I’ve put a circuit in a box and left just two terminals sticking out. You may connect any resistor you please, and your meters are perfect. Could you reconstruct the circuit inside?',
 'The subscript th labels the Thévenin source voltage and resistance. The subscript L labels the external load. The slope of a voltage-versus-current line has units V/A, so its magnitude can be interpreted as an internal resistance.',
 'Maximum delivered power and maximum efficiency are different design goals. Increasing the load resistance reduces the fraction wasted inside the source. Take this too far and the current becomes so small that the load receives almost no power.',
 'A 4 Ω source resistance and a 4 Ω load on 12 V give 1.5 A. Each resistor dissipates 9 W. At a 12 Ω load the current drops to 0.75 A. The load receives 6.75 W, yet its share of the source power has increased from one half to three quarters.')
unfold(
 'Take two sheets of metal and put a very good insulator between them. As a way of getting charge from one sheet to the other, this seems a spectacularly bad design. Why would anyone build such a thing?',
 'Capacitance C means charge stored on one plate per volt across the gap. One farad (F) is one coulomb per volt. The lab uses picofarads (pF), each 10⁻¹² F. The letter C after a number still means coulombs. The context tells you which meaning applies.',
 'How would you build a bigger capacitor? Bring the plates closer and a given field acts over a shorter distance. Make the plates wider and a given charge spreads out, weakening the field. Either change lowers the voltage for the same charge, which means a larger capacitance. In the formula, A is area in m², d is spacing in m, and ε₀ ≈ 8.85 × 10⁻¹² F/m is the permittivity of vacuum. A nanojoule (nJ) is a billionth of a joule.',
 'An area of 100 cm² is 0.01 m². A 1 mm gap is 0.001 m. Dividing area by gap gives 10 m, so C is about 88.5 pF. With 10 V maintained, halving the spacing doubles both the charge and the stored energy. The connected source supplies additional charge.')
unfold(
 'The capacitor is charging from a 5 V battery. It’s just reached 4 V. How much voltage is left to push charge through the resistor? One volt. Now suppose it’s reached 4.9 V.',
 'The time constant τ, pronounced tau, is the product RC. Microfarads (µF) are millionths of a farad. Check the dimensions using Ω = V/A and F = C/V. The volts cancel and C/A is seconds.',
 'The capacitor voltage v cannot jump under finite current. At the moment of connection the full 5 V falls across the resistor. The two traces add to 5 V at every instant. Their crossing means the voltage is divided equally, which happens before one time constant.',
 'Set R to 10 kΩ and C to 100 µF. Their product is 1 s. After 1 s the capacitor has 3.16 V, leaving 1.84 V across the resistor. One more second reduces the remaining 1.84 V to about 0.68 V. Each interval removes the same fraction of what remains.')
unfold(
 'Put a compass beside a wire and switch on the current. The needle turns. We’d like a much stronger field at one spot, but the wire is already carrying as much current as we care to give it.',
 'Magnetic flux density B is measured in teslas (T). The lab reads milliteslas (mT), or 10⁻³ T. N is the number of turns. The product NI is measured in ampere-turns, a reminder that the same current passes around the core many times.',
 'Magnetic flux Φ measures the field passing through a surface. A uniform 1 T field perpendicular to 1 m² gives 1 weber (Wb). Tilt the surface and it intercepts less flux even when B stays the same. This geometric distinction makes rotating machines possible.',
 'With 200 turns and 1 A over 0.20 m, the turns per meter are 1,000. Multiplying by the vacuum permeability μ₀ gives about 1.26 mT. Using 400 turns and 0.5 A gives the same field. The second winding uses more wire, though, so don’t assume it has the same resistance.')
unfold(
 'Replace a short piece of wire by a coil of ideal wire. Neither has any resistance. After a long wait your ammeter can’t tell which one you used. Try looking just after you close the switch.',
 'Inductance L is measured in henries (H). A one-henry coil develops 1 V for a current changing at 1 A each second. A millihenry (mH) is 10⁻³ H. The product V·s is a weber, so linkage λ has units of flux times turns.',
 'Compare the coil with the capacitor. A finite voltage cannot make the coil current jump, just as a finite current cannot make capacitor voltage jump. These continuous quantities carry the circuit’s memory from one instant to the next.',
 'Take 100 mH and 10 Ω. The time constant is 0.1 H divided by 10 Ω, or 10 ms. The final current is 1.2 A. After one time constant the current is about 0.76 A. Doubling R speeds up the approach while cutting the final value in half.')
unfold(
 'A charged capacitor has just discharged through a coil. The voltage across the capacitor is zero. Is the experiment over? Look at the current. It’s now as large as it ever gets.',
 'Two dots above q mean a second time derivative. Angular frequency ω counts radians per second. The frequency f counts cycles per second, measured in hertz (Hz). One cycle spans 2π radians. The period T is the time for that cycle.',
 'At the first zero of capacitor voltage, all the energy is magnetic. The voltage then changes sign. Each energy trace has two peaks per full electrical cycle because both energies depend on squared quantities. Watch the time scale as you tune the components.',
 'Setting L to 100 mH and C to 100 µF gives about 50.3 Hz, or 19.9 ms per cycle. Peak coil energy first occurs about 5 ms after release. At roughly 10 ms the capacitor has recovered all the energy with reversed polarity.')
unfold(
 'The average voltage of a sine wave over a whole cycle is zero. On that evidence alone, an electric heater on an alternating supply ought to leave you rather cold.',
 'Write v(t) for the instantaneous voltage and Vₚₖ for the largest magnitude reached. The subscript rms stands for root mean square. Both readings are in volts. A 50 Hz source repeats 50 times each second, so one period occupies 20 milliseconds (ms).',
 'In Phasor view, move the angle through a full turn. The tip’s vertical projection gives the signed instantaneous voltage after scaling by the peak. The horizontal RMS line gives a constant comparison value. Its intersections with the wave have no special switching meaning.',
 'A sine wave peaking at 100 V has RMS voltage 70.71 V. Across 50 Ω, its peak instantaneous power is 200 W. Mean power is 100 W, exactly what 70.71 V DC would deliver. Doubling frequency changes how often the peaks arrive while leaving that average intact.')
unfold(
 'The current in a resistor and a coil is the same sinusoid. The resistor’s voltage peaks when the current peaks. The coil’s voltage peaks when the current is changing fastest. Would you add the two peak readings?',
 'Engineers use j for the square root of −1 because i often means current. Multiplying a phasor by j turns it through 90°. An underline denotes a complex phasor. Its length here is an RMS magnitude and its angle records timing. The lab wheel normalizes both lengths for comparison.',
 'Here’s the reward for using complex numbers. Differentiating a sinusoid advances it by a quarter turn and multiplies its amplitude by the angular frequency ω. That’s exactly what multiplying its phasor by jω does. The ratio of voltage to current is the impedance Z, in ohms. A resistor contributes R, a coil jωL and a capacitor 1/(jωC). We call the imaginary part the reactance.',
 'At 60 Hz, choose 12 Ω and 32 mH. The inductive reactance is about 12.06 Ω. The two drops combine at right angles, so the magnitude of Z is about 17 Ω. A 120 V source supplies about 7.05 A, lagging by roughly 45° or 2.1 ms.')
unfold(
 'Watch the power curve for a motor. Every so often it dips below zero. For that brief interval, which way is the energy going?',
 'Draw the complex power as an arrow. Its horizontal projection P is the average power, in watts. The vertical projection Q is the reactive power, in volt-amperes reactive (var). It’s positive here for an inductive load. The length of the arrow is the apparent power in volt-amperes (VA). The star in the formula takes the complex conjugate, reversing the current angle.',
 'A useful visual test is to compare the areas above and below zero over one full cycle. The difference is the energy absorbed. A power factor of one means the full voltage-current product contributes to average power. A low power factor means more current for the same useful transfer.',
 'At 120 V and 10 A with a 60° lag, the product of magnitudes is 1,200 VA. Its real projection is 600 W and its reactive projection is about 1,039 var. Reverse only the angle. Real power stays the same while the sign of Q changes.')
unfold(
 'Your motor is doing the same job at the same voltage. You put a capacitor beside it and the ammeter back at the power station falls. Has the motor suddenly become more efficient?',
 'We use kW for thousands of watts and kvar for thousands of var. Power factor is the ratio of real to apparent power. Both are measured on the same scale, so the ratio has no unit. In this sinusoidal case it equals cos φ.',
 'A capacitor and an inductor draw quadrature currents with opposite signs. The motor still exchanges energy with its field, but some of the exchange now happens between neighboring components. This is why where you place the capacitor matters.',
 'At 10 kW and 7.5 kvar the apparent power is 12.5 kVA. Correcting to unity power factor brings it down to 10 kVA. Cable current falls to 80% of its old value. Squaring that ratio gives 64% of the original cable heat loss.')
unfold(
 'One winding of an AC generator supplies a resistor. Twice in every cycle the voltage is zero and, for that instant, so is the power. How would you arrange things so the shaft felt a steady load?',
 'A phase is one of the three related AC waveforms. Vₚₕ denotes the voltage from one phase to neutral in our wye connection. Vₗₗ is the voltage between two lines. Both are RMS measurements. A voltmeter between A and B measures their instantaneous difference before taking the RMS.',
 'The neutral is a common reference. In balanced operation, whatever current enters on one line can return through the others. Use the phase view to check that the vertical projections sum to zero even though the three squared projections sum to a positive constant.',
 'At 400 V line-to-line, set the probes to A and neutral. Expect about 231 V. Move the black probe to B and the reading returns to 400 V. Neither a scalar sum of 462 V nor a scalar difference of zero accounts for the 120° separation.')
unfold(
 'Hold a magnet quite still inside a coil. Your voltmeter reads zero. Get impatient and pull the magnet out. There’s a kick on the meter, just as you’re taking away the very thing you expected to produce a voltage.',
 'The script letter ℰ stands for electromotive force. Despite the name we measure it in volts, since it tells us about work per charge. Call the flux through one turn Φ, in webers (Wb), and the number of turns N. The lab uses milliwebers and milliseconds. The two factors of a thousand cancel, so 1 mWb/ms gives 1 V per turn.',
 'Choose a surface normal first. Reversing it reverses the sign of the flux, and the positive direction around the boundary changes with it. Reversing the voltmeter probes changes the displayed sign without changing what the magnet does.',
 'An increase of 2 mWb over 20 ms is a rate of 0.1 Wb/s. Each turn contributes −0.1 V. With 100 turns the terminal reading is −10 V for the chosen orientation. Once the ramp ends and the flux becomes constant, the induced voltage falls to zero.')
unfold(
 'You can generate a pulse by pushing a magnet into a coil, and another by pulling it out. That’s going to get rather tiresome if you’re supposed to keep a city lit. Let’s put the magnet on a shaft.',
 'The shaft speed n is in revolutions per minute (rpm). One pole pair, p = 1, produces one electrical cycle per mechanical revolution. The subscript m on Φ means maximum flux per turn. The output E is the RMS induced voltage of one winding.',
 'Pause Field view at zero electrical degrees. The flux projection is at its crest and the voltage projection vanishes. Advance by 90°. The flux is passing through zero most rapidly and the voltage reaches its peak. These two observations distinguish flux from its derivative.',
 'With two pole pairs and 1,800 rpm, the rotor turns 30 times per second and produces 60 Hz. For 100 turns and 5 mWb peak flux, the peak voltage is about 188.5 V. Dividing by √2 gives 133.3 V RMS at the open terminals.')
unfold(
 'Wind two separate coils on the same iron core. Leave the insulation intact. Connect a lamp to one coil and an alternating supply to the other. The lamp lights. Which electrons got across from the supply to the lamp?',
 'Subscripts p and s label the primary and secondary windings. We define the dimensionless ratio a as secondary turns divided by primary turns. Some texts use its reciprocal. Check which side is in the numerator before applying a remembered rule.',
 'There is no conducting path between the ideal windings. You can measure the voltage across either winding. A reading between a primary lead and an isolated secondary lead would require information about grounding or stray capacitance. A turns ratio alone cannot determine it.',
 'With 200 primary turns and 20 secondary turns, each turn sees 120/200 = 0.6 V. The secondary gives 12 V. A 6 Ω load takes 2 A. The primary supplies 24 VA at 120 V, so its current is 0.2 A. Seen from the primary, the load behaves like 600 Ω.')
unfold(
 'There’s a rather amusing difficulty with an induction motor. Suppose its rotor managed to catch up with the rotating magnetic field. What would keep it turning against the load?',
 'The subscript s in nₛ means synchronous, the mechanical speed of the rotating field. The subscript r denotes the rotor. Slip s is a fractional speed difference. A displayed 4% means use 0.04 in the equation. Rotor frequency is measured in the moving rotor frame.',
 'The sign distinguishes ways of exchanging energy. With positive slip, torque tends to accelerate the rotor in the direction of the field. Drive the rotor faster than the field and the induced torque resists the external drive. Mechanical work can then be returned electrically.',
 'At 50 Hz and two pole pairs, the field turns at 1,500 rpm. At a rotor speed of 1,440 rpm, one relative mechanical revolution occurs each second. Two pole pairs cross the bars in that interval, giving a rotor frequency of 2 Hz.')
unfold(
 'I give you a switch with two positions, +400 V and −400 V, and ask for 80 V. There’s no third position. Would it help if I told you that my meter averages over many switch operations?',
 'Duty cycle D is the fraction of a switching interval spent in the positive state. A displayed 75% means D = 0.75. The bar over v denotes a time average. The modulation index m sets the peak of a slowly varying target relative to the DC bus voltage.',
 'Distinguish what a slow meter and a heating element respond to. A slow DC reading follows the signed average. A bare resistor responds to the square of voltage. A filter between the switches and the load changes which high-frequency components reach it.',
 'For a 400 V bus and 75% duty, the two weighted contributions are +300 V and −100 V. The average is +200 V. Both raw states have magnitude 400 V, so the unfiltered RMS is still 400 V. At 50% duty that RMS persists even when average voltage vanishes.')
unfold(
 'Your town needs 30 MW. Halfway to the generating station you find a very long stretch of warm wire. You’d like to send less current through it, but the town rather insists on getting its 30 MW.',
 'A megawatt (MW) is a million watts. A kilovolt (kV) is a thousand volts. Dividing MW by kV gives kiloamperes (kA), so multiply by 1,000 to compare with the meter in amperes. The line resistance R refers to one phase.',
 'In Grid explorer, hold demand steady and raise the receiving voltage. The current at the town stays fixed because its local transformer returns the voltage to 11 kV. The current in the long line falls. This separation is precisely what the two transformers buy us.',
 'At 30 MW and 60 kV, each conductor carries about 288.7 A. In 3 Ω that gives 250 kW of heating per conductor. All three together lose 750 kW, so the plant supplies 30.75 MW. At 120 kV the total loss falls to 187.5 kW.')
unfold(
 'A colleague telephones to say that the voltage has fallen by 1 kV. Should you be worried? You’d probably like to know which side of the transformer your colleague is standing on.',
 'The subscript b means base. A quantity in per unit (pu) is its physical value divided by its base, so 0.95 pu means 95% of that base. The power base Sᵦ is in megavolt-amperes (MVA), with 1 MVA = 10⁶ VA.',
 'A transformer changes the scale of both voltage and impedance. Once voltage bases follow the turns ratios and the power base is common, you can sum impedances referred through an ideal transformer without repeatedly moving them across the windings.',
 'Choose 100 kV and 100 MVA. The impedance base is 100 Ω, so 10 Ω becomes 0.10 pu. On a 10 kV winding, the base is 1 Ω and the same referred impedance becomes 0.10 Ω. Both descriptions read 0.10 pu.')
unfold(
 'You’ve drawn the network and written a voltage beside every bus. Where did those numbers come from? At a town drawing a specified amount of power, finding the voltage is usually the point of the whole calculation.',
 'Use ∣V∣ for RMS voltage magnitude and θ for phase angle relative to the slack bus. The pair is often written ∣V∣∠θ. Here P and Q are positive for consumption. Reactance X and the other electrical quantities are in per unit on compatible bases.',
 'The two-bus example reduces to a quadratic, so it exposes something a large numerical solver can obscure. One set of inputs can admit two voltage magnitudes. Increase demand and those roots approach each other. Once they merge, even a small change can matter greatly.',
 'At P = 0.8 and Q = 0.3 the discriminant is 1 − 0.3 − 0.25 × 0.8² = 0.54. The higher root gives u ≈ 0.792 and a voltage of 0.890 pu. At Q = 0.9 the discriminant is negative. A failed solution here carries physical information about the model.')
unfold(
 'Station A sells 90 MW to station C. Station B buys nothing, sells nothing, and has a substantial power flow through it. How would you explain this to the accountant?',
 'The indices i and j name the sending and receiving buses. Pᵢⱼ is positive from i to j. The angles θᵢ and θⱼ enter in radians. The reactance Xᵢⱼ is in pu. Multiply per-unit real flow by the numerical MVA base to report MW.',
 'The word DC names a linear approximation to an AC power flow. The approximation uses the fact that sin δ is close to δ for small angles. It keeps track of real power and angle differences, so asking it to predict reactive support would exceed its scope.',
 'With 90 MW on a 100 MVA base, injection is 0.9 pu. A direct reactance of 0.1 pu and an indirect route of 0.2 pu split that into 0.6 and 0.3 pu. Either path gives the same 0.06 radian angle difference, about 3.44°.')
unfold(
 'Your lights dim for an instant when a neighbor’s motor starts. Your own lamp hasn’t changed and you’ve touched no switch. What piece of equipment do you and your neighbor have in common?',
 'Write R for resistance and X for reactance in the feeder impedance R + jX. The subscript r denotes the receiving end. Δ∣V∣ is an approximate magnitude drop. A value of 0.03 pu represents three percent of nominal voltage.',
 'Reactive support is useful because X multiplies the net reactive demand in this estimate. With substantial line resistance, real power matters too. A feeder exporting solar power can even show a voltage rise. The sign of each flow matters.',
 'At P = 0.8 and no support, both RP and XQ contribute 0.032 pu. Removing the full reactive flow eliminates only the second term. To exceed 0.97 pu, inject a little more reactive power than the load consumes and inspect the resulting sign of Q.')
unfold(
 'At noon a generator delivering 100 MW trips. The lamps in the next town don’t all go out, and the remaining turbines can’t admit more steam in zero time. Who supplies the missing energy in that first instant?',
 'The inertia constant H expresses stored energy divided by machine rating, in seconds. Here a rating of 1,000 MVA with H = 5 s corresponds to 5,000 megajoules (MJ). The initial slope df/dt is measured in hertz per second (Hz/s).',
 'A subtle factor of two comes from differentiating the square of speed. A small one percent speed reduction releases nearly two percent of stored kinetic energy. This explains why a system with large rotating masses can initially supply appreciable power with a small frequency change.',
 'A 100 MW shortfall lasting half a second requires 50 MJ, about one percent of 5,000 MJ. The expected fractional frequency reduction is roughly half a percent. Starting at 50 Hz, that means a 0.25 Hz drop. The graph gives the same initial estimate.')
unfold(
 'Set the resistance of the fault to zero. If you’re about to divide the supply voltage by zero and declare the current infinite, take another look at the path back to the generator.',
 'Subscript f denotes the fault. The bars around an impedance mean complex magnitude in ohms. A kiloampere (kA) is a thousand amperes. Balanced three-phase faults let us examine one phase using its line-to-neutral voltage.',
 'Strong sources resist normal voltage changes because their impedances are small. The same property allows a large fault current. A design decision that improves voltage regulation can therefore increase the stress on equipment during a fault.',
 'At 1 Ω source reactance and 1 Ω fault resistance, the path impedance magnitude is √2 Ω. The 6.35 kV phase voltage produces about 4.49 kA. Adding the two impedance magnitudes arithmetically would underestimate the result because their angles differ.')
unfold(
 'Two relays, one just up the street and one back at the substation, see exactly the same fault current. Both are quite capable of calling for a breaker to open. Would you want them to do it at the same instant?',
 'The pickup current Iₚ is the threshold above which this timer runs. The ratio I/Iₚ has no units. The scale k has units of seconds. The margin Δt is the backup operating time tᵦ minus the downstream time t𝒹.',
 'The margin is a difference between two decisions. A real coordination study also accounts for the time the breaker mechanism takes to interrupt current. Comparing one pair of times at one current cannot establish coordination across the full fault range.',
 'Set the backup scale to 1 s. For 3 kA and 1 kA pickup, divide each time scale by two. At 5 kA divide each by four. Even though neither relay setting changed, the original 0.3 s separation is now 0.15 s. A negative margin would put the backup first.')
unfold(
 'The town needs 110 MW and you have two power plants. I propose that we turn up plant A by 1 MW. You should immediately object that we’ve just made a megawatt nobody asked for.',
 'Lowercase a and b represent plant outputs in MW. Demand D is their required sum. C is a cost rate in dollars per hour. Dividing a change in that rate by a change in MW gives a marginal cost in dollars per megawatt-hour ($/MWh).',
 'Imagine sliding along the line a + b = D in a plane of possible dispatches. At an interior optimum the altitude of the cost surface is locally flat along that line. At a limit, a cheaper direction may exist mathematically but lead outside the feasible region.',
 'At 110 MW demand try 50 MW from A and 60 MW from B. Their marginal costs are $20 and $26 per MWh. Shift a little production to A. Continue until the slopes match at $24 per MWh, with A producing 70 MW.')
unfold(
 'Two lines can each carry 80 MW. We’re sending 120 MW, shared equally between them. That leaves 20 MW to spare on each line. Would you sign off on the arrangement?',
 'N represents the intact collection of elements. N−1 asks what remains after removing one. Flow F and headroom m are in MW in this example. Loading is the absolute flow divided by its limit, expressed as a percentage.',
 'Think of an outage study as a sequence of counterfactual calculations. Keep the same scheduled injections, change which branches exist, solve again and compare. Knowing the switch states is as important as having a good estimate of demand.',
 'A transfer of 100 MW puts 50 MW on each line, leaving 30 MW of normal headroom per line. After the outage the surviving line is 20 MW over its limit. Moving 20 MW of generation to the receiving end would just restore feasibility in this model.')
unfold(
 'A hospital and a housing development draw 100 MW between them. I’ll give you a perfect meter at the substation, readings every millisecond and all the computing power you like. How much is the hospital using right now?',
 'The state vector x contains the unknown loads in MW. The measurement vector z contains meter readings in MW. Each row of the matrix H specifies the linear combination a meter sees. A superscript T or ⊤ turns a row into a column.',
 'Write (1, −1) beside your proposed loads. Adding any multiple of that vector leaves the sum alone. It’s a null vector of the first measurement row. The second row sees it perfectly well. When the matrix has full column rank, no nonzero change of state can hide from every meter. We say the state is observable.',
 'With only a 100 MW total, both (30, 70) and (60, 40) produce the same observation. Add the 60 MW branch reading. The first candidate now misses that observation by 30 MW. The second agrees with both. The branch reading adds a new independent constraint.')
unfold(
 'Two instruments on the same bus say 0.98 and 1.03 per unit. Shall we split the difference? Before you do, I ought to tell you that one of these instruments is generally twice as noisy as the other.',
 'A reading zᵢ has standard deviation σᵢ in the same units, here per unit of voltage. A residual zᵢ − v is the difference from a proposed voltage v. Dividing by σᵢ makes that residual dimensionless. A hat over v marks an estimate.',
 'Squaring normalized residuals makes large discrepancies costly. Moving the estimate just a little away from a precise meter costs more than the same movement away from a noisy one. The graph shows the combined cost for every trial voltage.',
 'Choose standard deviations 0.01 and 0.02 pu. The weights are 10,000 and 2,500, or four to one. The estimate lies a fifth of the way from 0.98 to 1.03, giving 0.99 pu. A bias common to both sensors could shift this answer without making them disagree.')
unfold(
 'I’ve built a marvelous predictor of tomorrow’s peak demand. All I need is tomorrow’s high temperature. There’s a small difficulty. You want the prediction this afternoon.',
 'Here T is a daily high temperature in degrees Celsius (°C) and y is peak demand in MW. A bar means a training average. A hat marks a prediction. The fitted slope has units MW/°C. Mean absolute error (MAE) stays in MW, making the result easy to compare with spare capacity.',
 'Fit the line only on earlier days. At each later day, predict with the weather information available for that day. A forecast bias means every temperature estimate is systematically high or low. It changes the forecasts without changing the trained coefficients.',
 'Use 14 training days and start at zero weather bias. On these synthetic data the line misses by about 0.95 MW on average. Add 4 °C of forecast bias. Its error rises to about 8.08 MW, worse than simply repeating yesterday’s peak. Check why the baseline stays fixed.')
unfold(
 'Here’s a fault detector that never misses a fault. It rings all day. If that strikes you as a rather poor invention, you’ve already seen why we need two measures of success.',
 'The score here is an absolute residual in MW. TP counts correctly detected events, FP counts false alerts and FN counts missed events. Precision and recall are proportions, displayed as percentages. An alert identifies an interval for review and leaves the physical cause open.',
 'Look separately at the intervals that raised an alert and the intervals in which an event actually occurred. The first group supplies the denominator of precision. The second supplies the denominator of recall. The same correctly identified events appear in both numerators.',
 'At unit noise, move the threshold to 6 MW. The rule is strictly greater than the threshold, so an event of exactly 6 MW is missed. Two alerts are correct and none are false. Precision is 100%, but recall is only two thirds.')
unfold(
 'An island needs 120 kW for the next hour. The solar forecast says 50 kW, the generator is set to 40 kW and the battery is supplying 30 kW. The arithmetic is impeccable. Then a cloud comes along.',
 'Pₛ, P𝓰 and Pᵦ are solar generation, generator output and battery discharge in kW. Stored energy is in kWh. A 10 kW reserve sustained for one hour requires 10 kWh of available energy as well as 10 kW of unused inverter capacity.',
 'Start with the forecast schedule. Move only solar downward to simulate an unexpected cloud. The negative balance is unmet load. Fixing that number alone is insufficient, since a second disturbance could arrive before the hour ends.',
 'With solar at 20 kW, another 100 kW must be scheduled. The battery has 70 kWh usable but its inverter limits total discharge to 60 kW. Holding 10 kW in reserve leaves 50 kW schedulable. The generator supplies the other 50 kW and 40 kWh remains after the hour.')
