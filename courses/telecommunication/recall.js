(function(){
"use strict";
const terms=[
 ['SS7',[
  '[Signaling System No. 7] [uses a separate channel] [for signaling] [in telephone and mobile networks].',
  '[It carries messages] [for call setup], [routing], [roaming], [SMS] [and billing].'
 ]],
 ['SIGTRAN',[
  '[SIGTRAN carries] [SS7 signaling messages] [over IP networks].',
  '[It uses SCTP] ([Stream Control Transmission Protocol]) [to deliver messages] [reliably and in order].'
 ]],
 ['Radio Relay',[
  '[A radio relay link] [uses directional microwaves] [between towers] [with a clear line of sight].',
  '[It connects exchanges] [and base stations] [where laying fiber] [would cost too much].'
 ]],
 ['Grade of Service (GoS)',[
  '[GoS measures the probability] [that a call is blocked] [or delayed] [during the busy hour] [because all channels are busy].',
  '[In a loss system], [the Erlang-B formula] [gives the blocking probability] [B]([A], [n]).',
  '[Planners choose] [the number of trunks] [to meet a blocking target], [such as 1]%.'
 ]],
 ['Channel Reuse (CR)',[
  '[Cells reuse] [the same frequencies] [when they are far enough apart] [to limit interference].',
  '[This lets the network] [serve more users] [without extra spectrum].'
 ]]
]

const interference=[
 ['Co-channel interference (CCI)',[
  '[Two cells transmit] [on the same frequency].',
  '[If their coverage overlaps], [the receiver picks up] [both signals].',
  '[Greater reuse distance] [and directional antennas] [reduce the interference].'
 ],true],
 ['Adjacent channel interference (ACI)',[
  '[A transmitter operates] [on a neighboring channel].',
  '[Imperfect transmitter filtering] [or limited receiver selectivity] [lets unwanted energy] [into the desired channel].'
 ],true],
 ['Intermodulation (IM)',[
  '[Two or more signals] [mix in a nonlinear device], [such as a power amplifier].',
  '[The resulting frequencies] ([e.g., 2f₁ − f₂]) [can fall inside] [the desired channel].'
 ],true],
 ['Out-of-band and spurious emissions',[
  '[Modulation sidelobes] [can spread energy] [just outside the assigned band].',
  '[Spurious emissions], [such as oscillator harmonics], [can interfere with services] [farther away in frequency].'
 ],true],
 ['Effect on SINR and BER',[
  '[In all four cases], [unwanted power] [in the receiver passband] [increases interference] [I].',
  '[For fixed signal and noise power], [SINR = S / (I + N)] [decreases].',
  '[With the same modulation and coding], [a lower SINR] [usually increases] [the bit error rate] ([BER]).'
 ]]
]

// Brackets mark individual phrase cards. A third value of true hides the title too.
const answers={
 terms, interference,
 fading:[
  ['Paths',['[Reflections and scattering] [create delayed copies] [of the transmitted signal].','[Path lengths determine] [relative delays and phases].']],
  ['Superposition',['[In-phase signals] [add constructively].','[Opposite phases] [cause destructive interference].','[Nearly equal amplitudes] [and opposite phases] [can produce a deep fade].']]
 ],
 protection:[
  ...interference.slice(0,2),
  ['Inter-symbol interference',['[Delayed copies overlap] [the next symbol].'],true],
  ['Self-interference',['[A transmitter leaks power] [into its own receiver].'],true],
  ['Protection',['[The ITU coordinates] [international spectrum allocations].','[Egypt’s NTRA handles] [national licensing], [frequency assignment] [and interference monitoring].']]
 ],
 fdr:[
  ['Definition',['[Frequency dependent rejection] [measures how much interfering power] [the receiver filter rejects].']],
  ['Calculation',['[Weight the emission spectrum] [by the shifted receiver power response].','[FDR = 10 log₁₀] [of total interfering power] [divided by passed power].']],
  ['Protection',['[Emission masks limit leakage].','[Greater frequency separation] [and better selectivity] [reduce spectral overlap] [and increase rejection].']]
 ],
 duplex:[
  ['Resource allocation',['[FDD separates frequency bands].','[TDD separates time slots].','[IBFD transmits and receives] [simultaneously in one band], [ideally doubling spectral efficiency].']],
  ['Design challenge',['[Local transmitter leakage] [can overwhelm the receiver].','[Antenna isolation], [analog cancellation] [and digital subtraction] [reduce leakage] [at added cost and power].']]
 ],
 relay:[
  ['Signal path',['[Transmitter] → [relay station] → [destination].','[The relay receives], [regenerates or amplifies], [then retransmits the signal].']],
  ['Why repeaters help',['[Short hops overcome] [Earth curvature and terrain] [and reduce path loss per hop].','[Keep the Fresnel zone clear] [and allow a fade margin] [for rain and multipath].']]
 ],
 emissions:[
  ['In-band',['[Useful radiation lies] [within the intended channel].']],
  ['Out-of-band',['[Modulation sidelobes] [extend beyond the assigned band].','[Filtering reduces leakage] [into adjacent channels], [improving SINR] [and lowering BER].']]
 ],
 noma:[
  ['Power allocation',['[Superpose both signals] [in one time and frequency resource].','[Give more power] [to the weaker far user].']],
  ['Decoding',['[The far user decodes its signal] [treating the other as noise].','[The near user decodes] [the far signal first], [subtracts it using SIC], [then decodes its own signal].']]
 ],
 irs:[
  ['Paths',['[The receiver combines] [a direct path] [and a path reflected by the IRS].','[PIN diodes switch] [the reflection phase] [to align the waves constructively].']],
  ['Received signal',['[Y = hᵣPᵣ + h_d P_d + n].','[The terms represent] [reflected signal], [direct signal] [and noise].']]
 ],
 ran:[
  ['Architecture',['[Basic RAN combines] [radio and baseband equipment] [at the cell site].','[Split RAN connects] [a baseband unit (BBU)] [to a remote radio unit (RRU)] [near the antenna] [via fronthaul].']],
  ['Local exchange',['[Switching], [signaling], [transmission] [and numbering].']]
 ],
 lastMile:[
  ['Coverage',['[The last mile connects] [the access network] [to the subscriber].']],
  ['Why wireless',['[Wireless avoids trenching], [reduces deployment time] [and reaches difficult terrain].']]
 ],
 spatial:[
  ['Multiplexing',['[Send independent data streams] [over different spatial paths] [to increase throughput].']],
  ['Diversity',['[Send or receive redundant copies] [over independently fading paths] [to improve reliability].']]
 ],
 learning:[
  ['Supervised',['[Learn from labeled pairs], [such as pilots and known channels] [for channel estimation].']],
  ['Unsupervised',['[Discover structure in unlabeled data], [such as clusters of users].']],
  ['Reinforcement',['[Learn from rewards] [after sequential decisions], [such as adjusting transmit power].']]
 ],
 leastSquares:[
  ['Objective',['[For y = Sh + n], [minimize the residual energy] [J(w) = ‖y − Sw‖²].']],
  ['Normal equations',['[Set the gradient to zero] [to obtain SᴴS ĥ = Sᴴy].','[For full column rank], [ĥ = (SᴴS)⁻¹ Sᴴy].']]
 ],
 neural:[
  ['Signal flow',['[Feed received pilots] [to dense or convolutional layers].','[Output channel estimates] [or detect symbols directly].','[An autoencoder learns] [an encoder and decoder] [through a channel model].']],
  ['Advantages',['[Learn nonlinear impairments] [and exploit correlations] [to suppress noise].']]
 ],
 equalizer:[
  ['Linear methods',['[ZF can amplify noise] [near spectral nulls].','[Linear MMSE balances] [noise and residual distortion].']],
  ['Learned equalizer',['[Train on distorted samples] [paired with transmitted symbols].','[Nonlinear layers can learn] [channel distortion and memory] [to recover the symbols].']]
 ],
 power:[
  ['Agent and environment',['[The controller chooses power] [in a cellular radio network].'],true],
  ['State',['[Observe SINR], [interference] [and queue length].'],true],
  ['Action',['[Select the next transmit power].'],true],
  ['Reward',['[Reward target throughput] [and penalize excess power], [interference and dropped calls].'],true]
 ],
 distribution:[
  ['Primary network',['[Local exchange] → [main distribution frame] → [feeder cable] → [street cabinet].']],
  ['Secondary network',['[Distribution cable] → [distribution point] → [drop wire] → [subscriber telephone].']]
 ],
 tst:[['TST',['[Time] → [space] → [time].','[Reorder input slots], [route between highways], [then assign the output slot].']]],
 traffic:[
  ['One Erlang',['[One circuit occupied continuously] [throughout the observation interval].']],
  ['Grade of service',['[For fixed offered traffic], [a lower blocking target] [requires more trunks].','[Relaxing the target] [can reduce trunk count] [and increase utilization].']]
 ],
 scanning:[
  ['Image conversion',['[Light creates a charge pattern] [on the camera target].','[A scanning beam converts it] [into a time-varying video voltage].']],
  ['Raster',['[Horizontal sweeps] [with vertical deflection] [form a raster].','[Rapid repetition reduces flicker].']],
  ['Synchronization',['[Horizontal sync aligns each line].','[Vertical sync aligns each field].']]
 ],
 analog:[
  ['Information',['[Luminance conveys brightness], [chrominance conveys color], [and sync pulses control timing].','[Blanking suppresses retrace].','[Sound travels on a separate carrier].']],
  ['Modulation',['[VSB-AM saves video bandwidth] [while preserving low frequencies].','[FM sound rejects amplitude noise] [better than AM].']]
 ],
 interlace:[
  ['Aspect ratio',['[A wider horizontal field of view] [and early film formats] [favored 4:3].']],
  ['Interlacing',['[Alternate odd and even lines] [in two fields per frame].','[At 25 frames per second], [50 fields per second] [reduce flicker] [without doubling the line rate].']]
 ],
 middleware:[
  ['Top to bottom',['[Applications provide viewer services].','[The API exposes standard calls].','[Middleware manages applications] [and abstracts hardware differences].','[Resources include the tuner], [decoder and operating system].']],
  ['Purpose',['[A common interface lets applications] [run across different receivers].']]
 ],
 uniform:[['Uniform',['[Equal step size] [Δ = 2xₘₐₓ / L].','[Place levels at cell midpoints].','[For nonuniform inputs], [cell probabilities generally differ].']]],
 mmse:[['MMSE',['[Use conditional means] [as reconstruction levels].','[Set each threshold halfway] [between neighboring levels].','[Iterate to reduce mean squared error] [and increase SQNR].']]],
 gps:[['GPS timing',['[A shared time reference] [aligns base station frames] [and TDD switching instants], [reducing cross-link interference].']]],
 carriers:[['Channel 5',['[The channel spans 174–181 MHz].','[Picture at 175.25 MHz], [color at 179.68 MHz], [sound at 180.75 MHz].']]],
 quality:[['SQNR',['[10 log₁₀ of signal power] [divided by quantization noise power].']]]
}
answers.spc=[
 ['Control blocks',['[Call Store Register] [holds call states].','[Common Control Processing] [executes switching logic].','[Program Control Memory] [stores instructions].']],
 ...answers.tst
]
answers.quantizers=[
 ...answers.uniform,...answers.mmse,
 ['Maximum entropy',['[Choose equal-probability cells] [using PDF quantiles].','[Four equally likely outputs] [give two bits of entropy] [without guaranteeing minimum error].']]
]
answers.access=[...answers.lastMile,...answers.relay]
answers.planning=[
 ['Planning',['[Use link budgets] [to predict coverage].','[Estimate busy-hour demand] [to size capacity].','[Plan frequency reuse] [and sector antennas] [to control interference].']],
 ...answers.gps
]
answers.estimation=[...answers.leastSquares,...answers.neural]
answers.loss=[
 ['Loss model',['[Poisson arrivals], [exponential holding times], [n trunks] [and no waiting room].','[A call finding all trunks busy] [is lost].','[Choose the smallest n] [with Erlang-B blocking] [at or below the target].']]
]
answers.tv=[...answers.carriers,...answers.middleware]
answers.five=[
 ['Five levels',['[A symmetric mid-tread design] [has a central zero level] [and two pairs of opposite levels].']],
 ...answers.uniform,...answers.mmse,...answers.quality
]
answers.systems=[
 ['DTMF',['[Each key sends two tones], [one row frequency] [and one column frequency].']],
 answers.ran[0],...answers.fdr,...answers.gps
]
answers.forecast=[
 ...terms.slice(0,4),
 ['Sector models',['[Industrial demand grows linearly] [Y = M + bt].','[Business demand compounds] [Yₖ = M(1 + b)ᵏ⁻¹].','[Residential demand saturates] [Y = S / (1 + exp(−(t − t₀)))].']]
]
answers.numbering=[
 answers.traffic[1],
 ['Numbering plan',['[Country code] → [area code] → [exchange prefix] → [subscriber number].']],
 ...answers.equalizer
]
answers.switching=[
 ['Crosspoints',['[A single nonblocking matrix] [requires N² crosspoints].','[Three stages use] [2Nk + k(N/n)² crosspoints].','[For groups of n inputs], [k ≥ 2n − 1 middle switches] [guarantee strict nonblocking operation].']],
 ...answers.tst
]
answers.six=[
 ['Mid-rise',['[Six cells span the input range].','[Zero is a threshold], [not a reconstruction level].']],
 ...answers.uniform,...answers.quality,...answers.mmse
]
answers.broadcast=[answers.analog[1],...answers.tv]
answers.networkPlanning=[answers.planning[0]]
answers.dtmf=[answers.systems[0]]
answers.ss7Sigtran=[terms[0],terms[1]]
answers.numberingPlan=[answers.numbering[1],['Digit sizing',['[Use ceil(log₁₀ N)] [for each hierarchy level].','[Area X: 20 LEs need 2 digits] [and 38,000 users fit in 5 total digits] ([or prefix + subscriber]).','[Area Y: 15 LEs need 2 digits] [and 12,000 users fit in 5 total digits].']]]
answers.tandemGos=[['Tandem rule',['[For small independent blocking probabilities B₁, B₂, …],','[overall GoS is approximately the sum:] [B_total ≈ B₁ + B₂ + … + B_k].','[Exact non-blocking path probability is] [∏(1 − Bᵢ)], [so B_total = 1 − ∏(1 − Bᵢ)].']]]
answers.dtvStandards=[
 ['Major standards',['[DVB] ([Europe and Egypt]), [ATSC] ([North America]), [ISDB] ([Japan]) [and DTMB] ([China]).']],
 ['Advantages over analog',['[Better noise immunity], [higher spectral efficiency], [nonlinear time-shift features] [and interactive services].']]
]
answers.nyquist=[
 ['Theorem',['[To reconstruct a bandlimited signal] [with maximum frequency f_max], [sample at f_s ≥ 2 f_max].','[Critical sampling uses] [f_s = 2 f_max].']],
 ['Aliasing & voice',['[Sampling below 2 f_max] [causes spectral copies to overlap] ([aliasing]).','[Human voice up to 3.4 kHz] [uses f_s = 8 kHz] ([above 6.8 kHz Nyquist rate]).']]
]
answers.jpeg=[
 ['Pipeline',['[RGB → YCbCr with chroma subsampling] → [8×8 DCT] → [quantization matrix] → [zigzag scan] → [RLC / Huffman coding].']],
 ['Why it compresses',['[The eye is less sensitive to color] [and high spatial frequencies], [so quantization zeroes most high-frequency AC terms].']]
]
answers.mpegFrames=[
 ['Spatial vs. temporal',['[Intra-frame removes spatial redundancy] [within one frame using DCT].','[Inter-frame removes temporal redundancy] [using motion estimation and compensation].']],
 ['Frame types',['[I-frame: intra-coded reference].','[P-frame: forward-predicted from past I or P].','[B-frame: bidirectionally predicted from past and future frames].']]
]
answers.dvbtChain=[
 ['Digital cliff',['[Digital TV looks clean until SNR drops below a threshold], [then the picture cuts out completely] ([unlike gradual analog snow]).']],
 ['IP transport',['[Encapsulate MPEG-2 TS packets in] [RTP / UDP / IP] [to carry timing and handle packet delivery over IP].']],
 ['ARQ vs. FEC',['[ARQ adapts via retransmissions] [but adds delay].','[FEC adds redundant bits for broadcast] [without a return channel].']],
 ['Interleaving',['[Spread consecutive bits across time and frequency] [so burst fading errors become isolated errors] [that FEC can correct].']]
]

answers.channelParams=[
 ['Delay spread & Doppler',['[Delay spread τ_d = τ_max − τ_min] [measures multipath dispersion] [between first and last arriving copies].','[Doppler shift f_d = v / λ] [shifts carrier frequency as f_cr = f_ct ± f_d] [due to relative motion].']],
 ['Coherence limits',['[Coherence bandwidth B_c] [varies inversely with delay spread] [and marks where fading stays flat].','[Coherence time T_c] [varies inversely with Doppler shift] [and marks how long the channel stays constant].']],
 ['Channel classification',['[Flat vs. frequency-selective:] [flat when signal BW < B_c], [selective when BW > B_c] ([causing ISI]).','[Slow vs. fast fading:] [slow when symbol time T_s < T_c], [fast when T_s > T_c] ([channel changes within one symbol]).']]
]

answers.diversityMrc=[
 ['Three diversity types',['[Frequency diversity:] [send copies on carriers separated by Δf > B_c].','[Time diversity:] [repeat symbols separated by τ > T_c].','[Space diversity:] [use multiple antennas spaced at least λ/2 apart] [in SIMO, MISO or MIMO].']],
 ['MRC / Cophase combining',['[Receiver multiplies each branch by] [α = (1 / |H|) e^(jθ)] [to cancel phase shift and weight stronger paths higher].','[Coherent addition boosts SNR] [and sharply reduces the probability of a deep fade].']]
]

answers.mimoSvd=[
 ['Decomposition',['[Factor the MIMO channel matrix] [H = U D Vᵀ], [where U and V are unitary] [and D is diagonal with singular values].','[Requires channel state information] [known at both transmitter and receiver].']],
 ['Precoding & post-coding',['[Transmitter precodes the symbol vector as] [S̃ = V S].','[Receiver post-codes as] [Ỹ_r = Uᵀ H S̃ = Uᵀ U D Vᵀ V S = D S], [yielding parallel interference-free streams].']]
]

answers.beamforming=[
 ['Massive MIMO',['[Uses 32 to 64+ antenna elements] [spaced at least λ/2 apart] [at high frequencies where λ is small].','[Narrower beams raise antenna gain] [and allow multi-user spatial multiplexing on the same frequency].']],
 ['Beamforming vs. beamsteering',['[Beamforming shapes the radiation pattern] [with a strong main lobe and weak sidelobes] [using phase shifts φᵢ].','[Beamsteering tilts the main lobe dynamically] [toward a moving user using progressive time delays ΔT, 2ΔT, …, KΔT].']]
]

answers.aptSeparation=[
 ['Acceptable Protection Target',['[APT defines the minimum SINR or receiver sensitivity] [needed to protect a licensed victim link] [from harmful interference].']],
 ['Distance vs. frequency trade-off',['[In rural areas], [large physical separation d] [allows a smaller frequency gap Δf].','[In congested cities], [small distance d] [requires a larger Δf and tighter emission masks] [to meet the APT].']]
]

answers.imageChannel=[
 ['Superheterodyne mixing',['[The local oscillator runs at] [f_LO = f_c + f_IF] [to shift the desired signal down to IF].','[An unwanted image signal at] [f_image = f_c + 2f_IF] [also mixes to the same IF] [and causes co-channel interference].']],
 ['Mitigation',['[Apply RF preselection filtering before the mixer] [to attenuate the image band].','[Plan channel spacing] [such as f_c2 = f_c1 + f_IF/2 or 3f_IF/2] [so active carriers avoid image frequencies].']]
]

answers.linkBudget=[
 ['Gains & transmit side',['[Start with transmitter output power P_t], [subtract cable and connector losses], [then add transmit antenna gain G_t].']],
 ['Path & environmental losses',['[Subtract free-space path loss (FSPL)], [building penetration loss] [and body loss] [along with fading and interference margins].']],
 ['Receive side',['[Add receive antenna gain G_r] [and verify received power exceeds] [receiver sensitivity] [to close the link reliably].']]
]

answers.cognitiveRadio=[
 ['Underlay vs. overlay',['[Primary users are licensed]; [secondary users opportunistically reuse empty white spectrum holes].','[Underlay allows simultaneous use below an interference cap]; [overlay uses only unoccupied channels].']],
 ['Fusion AP 4 functions',['[1) Sense and scan channels] [across FDMA/TDMA grids].','[2) Analyze SINR and bandwidth].','[3) Build a database table of free holes].','[4) Broadcast the sensing table to secondary users].']],
 ['Diversity-based sensing',['[Combines multiple antenna or cooperative observations] [so multipath fading does not hide a weak primary user].']]
]

answers.ibfdSic=[
 ['Analog cancellation',['[λ/2 antenna spacing:] [creates a 180° phase shift] [but leaves residual SI over wide bands].','[Hybrid transformer:] [balances impedance Z_b] [but is bulky and expensive].','[Circulator:] [magnetically directs TX to antenna and antenna to RX], [leaving mismatch leakage].']],
 ['Digital residual SIC',['[After down-conversion and A/D], [subtract a modeled copy of the transmitted self-interference X_SI] [in baseband] [to recover the weak far-end signal].']]
]

answers.ibfdSecurity=[
 ['Jamming eavesdroppers',['[Because an IBFD radio can transmit and receive on the same channel simultaneously], [it sends useful data while radiating jamming noise toward a nearby eavesdropper].','[Own receiver cancels the known jamming signal], [while the hacker suffers severe SINR degradation].']]
]

answers.ranEvolution=[
 ['V-RAN & C-RAN',['[V-RAN pools BBUs in virtualized servers] [to lower deployment cost].','[C-RAN centralizes baseband processing in the cloud], [though legacy interfaces remain vendor-specific].']],
 ['Open RAN (O-RAN)',['[O-RAN standardizes open interfaces] [between RRU and BBU].','[Breaks vendor lock-in] [and lets operators mix hardware and cloud software from different vendors].']]
]

answers.repeatersDuplexer=[
 ['Passive vs. active repeaters',['[Hops stay near ~50 km] [due to the radio optical horizon].','[Passive repeater only filters, amplifies and retransmits].','[Active repeater demodulates the signal] [so traffic can be dropped or added locally].']],
 ['Full-duplex FDMA duplexer',['[Uses LC bandpass filters] [to separate low and high subbands separated by a guard band], [allowing simultaneous TX and RX on one antenna or cable].']]
]

answers.gpsLocalization=[
 ['Pseudorange vs. true range',['[24 GPS satellites in 6 orbits] [broadcast timing signals].','[3 satellites give geometric position (x_u, y_u, z_u)], [but receiver clock error biases the pseudorange].','[A 4th satellite solves the clock offset Δt_u·c] [to obtain true range].']],
 ['Differential GPS',['[A fixed reference station compares its known position with GPS measurements] [and broadcasts correction offsets] [to improve accuracy].']]
]

answers.uavFso=[
 ['UAV flying base station',['[Acts as a non-terrestrial relay] [to bypass shadowing from buildings or mountains].','[Key blocks: GPS, comm interface, solar cell, sensors and repeater payload] [for telemetry and emergency coverage].']],
 ['FSO block diagram',['[Data source → optical modulator → telescope/lens] [→ free-space light beam → optical RX photodiode → electrical signal].']]
]

answers.backprop=[
 ['Gradient chain rule',['[Loss is J(w) = ‖ŷ − y‖²] [with sigmoid ŷ = 1 / (1 + e⁻ᶻ)] [and z = WᵀX].','[By the chain rule:] [∂J/∂w = 2(ŷ − y) · ŷ(1 − ŷ) · X].']],
 ['Weight update',['[Steepest descent updates weights as] [W_new = W_old − η · ∂J/∂w], [where η is the learning rate].']]
]

answers.cnnPooling=[
 ['Feature extraction',['[Small convolutional kernels (e.g., 3×3)] [slide across the input image] [to detect edges and spatial patterns].','[Vertical and horizontal kernels] [produce strong responses only where matching edges appear].']],
 ['Max pooling',['[Partitions the feature map into blocks] [such as 4×4 → 2×2] [and keeps only the maximum value per block].','[Compresses dimensions] [and preserves the strongest detected features].']]
]

answers.autoencoder=[
 ['Bottleneck structure',['[Encoder compresses high-dimensional input X] [into a compact latent vector Z].','[Decoder expands Z back to reconstruct the input].']],
 ['Reconstruction objective',['[Trained to minimize reconstruction error] [so E(G(Z)) ≈ X], [learning compact features without needing class labels].']]
]

answers.adaptiveTracking=[
 ['Tracking cost',['[Given reference estimate h_opt from LS], [minimize J(w) = ‖h_opt − W y‖²] [as the wireless channel changes].']],
 ['Weight update',['[Closed-form adaptive update is] [W_new ≈ (Y Yᵀ)⁻¹ h_opt Yᵀ], [tracking slow time variations continuously].']]
]

answers.nationalHierarchy=[
 ['Exchange order',['[Subscriber → Local Exchange (LE/BS)] [→ Primary (PE) → Secondary (SE)] [→ Tertiary (TE) → International Gateway].']],
 ['Link types',['[Junction links connect local exchanges] [within the same city or area].','[Trunk links carry long-distance aggregated traffic] [between higher-tier exchanges].']]
]

answers.busyHour=[
 ['British Standard rule',['[Find the peak 1-hour continuous traffic interval] [for each day of the month].']],
 ['Average formula',['[Average the 30 daily peaks:] [A_BH = (1/30) Σ A_Pi], [and dimension trunks so blocking stays below target during the busy hour].']]
]

answers.erlangApprox=[
 ['General approximation',['[For large offered traffic], [B(A, n) ≈ 1 − (A + 2)n / ((A + 1)² + A)].']],
 ['High-traffic limit',['[When A ≫ 1], [this simplifies to] [B(A, n) ≈ 1 − n / (A + 1)], [giving a fast check without computing factorials].']]
]

answers.ertOverflow=[
 ['Parallel vs. tandem',['[Tandem blocking adds:] [B_t = 1 − (1 − B₁)(1 − B₂)].','[Parallel high-usage + alternate route multiplies:] [B_t = B_H · B_A].']],
 ['Overflow & Wilkinson ERT',['[Blocked overflow traffic is peaky and bursty], [NOT Poissonian], [so Erlang-B cannot be applied directly].','[ERT replaces the overflow with an equivalent random source] [described by mean Ā, variance V, A*, n*, q and m*].']]
]

answers.trafficMatrix=[
 ['Compression (merging)',['[When two LEs merge into one], [sum their corresponding rows and columns] [to shrink an N×N matrix to (N−1)×(N−1)].']],
 ['Expansion (offloading)',['[When b% of an LE is offloaded to a new LE], [split traffic using fractions b and z = 1 − b] [and add a tie-line entry between them].']]
]

answers.opt3sss=[
 ['Optimal group size',['[Differentiating C₃ = 2kN + k(N/n)² with k = 2n − 1] [gives the optimum input switch size] [n_opt = √(N / 2)].']],
 ['Minimum crosspoints',['[Substituting n_opt yields] [C_min ≈ 4N(√(2N) − 1)], [far smaller than N² for large switches].']]
]

answers.numberingLosses=[
 ['Reserved prefixes & losses',['[Special digits like 0 (trunk), 1 (services) and 9 (mobile)] [cannot be assigned to subscribers], [creating wasted numbering capacity].']],
 ['GS/SS & localization',['[Adding Group/Subswitches (GS/SS)] [packs local areas tightly and drastically cuts numbering losses].','[A Geographic Matrix and Sender translate] [a dialed software number into a physical hardware address] [(Cabinet, Pillar, DB)].']]
]

answers.planningCosts=[
 ['Depreciation vs. O&M',['[Buying extra capacity upfront raises depreciation cost] [but reduces frequent upgrades].','[Delaying investment lowers initial depreciation] [but drives up annual Operation & Maintenance (O&M) costs].']],
 ['Optimal dimensioning',['[Service area dimensioning balances trunk cost against lost-call revenue].','[Overflow networks balance high-usage trunk cost against alternate-route capacity].']]
]

answers.resolvingAngle=[
 ['Resolving angle',['[With viewing ratio D/H = 4] [and eye resolving angle α = 1/60°], [N_v = 1 / (α ρ) = 860 lines].','[Multiplying by Kell factor k = 0.7] [gives effective resolution N_r = 602 lines].']],
 ['Retrace blanking',['[At 64 µs per line], [1.28 ms vertical retrace consumes 20 lines per field] [(40 per frame)], [leaving 585 active lines in a 625-line system].']]
]

answers.dvbx2=[
 ['Standards by medium',['[DVB-S2 serves satellite], [DVB-T2 serves terrestrial broadcast] [and DVB-C2 serves cable networks].']],
 ['Key parameters',['[All three use strong concatenated FEC] [(LDPC + BCH)], [higher-order QAM/PSK modulation], [guard intervals (OFDM for T2/C2)] [and time/frequency interleaving].']]
]

answers.middlewareLayers=[
 ['Layer interaction',['[Applications invoke standard calls through the API layer].','[Middleware translates API requests] [into hardware-independent commands for the OS, tuner and decoder].']],
 ['Benefit',['[Separates viewer apps from receiver hardware], [letting the same app run on different set-top boxes].']]
]

answers.quantizer5Level=[
 ['Mid-tread design',['[Symmetric 5-level uniform quantizer] [uses a central zero reconstruction level] [and two pairs of opposite levels across [−1, 1]].']],
 ['MMSE comparison',['[For a peaked triangular PDF], [Lloyd-Max (MMSE) places levels closer to zero] [where probability is highest], [achieving lower MSE and higher SQNR than uniform spacing].','[Needs log₂(5) ≈ 2.32 bits/sample (3 bits uncoded)].']]
]

answers.quantizer6Level=[
 ['Mid-rise design',['[Symmetric 6-level uniform quantizer] [places zero at a decision threshold], [giving three positive and three negative levels across [−1, 1]].']],
 ['KPI & improvement',['[KPI = SQNR_dB / n] [measures dB quality gained per bit].','[Improve KPI by moving levels toward high-density regions via MMSE] [or using entropy coding to lower average bits n].']]
]

answers.chromaMpeg=[
 ['YCbCr & chroma subsampling',['[Convert RGB to luminance Y and chrominance Cb, Cr] [because human vision is less sensitive to color detail].','[4:4:4 keeps full chroma], [4:2:2 halves horizontal chroma] [and 4:2:0 halves both horizontal and vertical chroma].']],
 ['Macroblocks & MPEG family',['[Each 16×16 macroblock holds four 8×8 luminance blocks]; [DC coefficients use DPCM].','[MPEG-1: VCD/MP3; MPEG-2: DVD/DVB broadcast; MPEG-4: streaming/objects; HEVC (H.265): 4K/8K high efficiency].']]
]

answers.hamming74=[
 ['Parity equations',['[Hamming (7,4) adds 3 even-parity bits to 4 data bits:] [p₁ = x₁ ⊕ x₂ ⊕ x₃], [p₂ = x₂ ⊕ x₃ ⊕ x₄], [p₃ = x₃ ⊕ x₄ ⊕ x₁].','[At the receiver, the 3-bit syndrome points directly to any single-bit error position].']],
 ['(31,26) BER note',['[For QPSK at E_b/N_0 = 10 dB], [the lecture computes exact block error P_e = 1.9 × 10⁻⁷] [and assumes half the bits fail per bad block], [giving BER = P_e / 2 = 9.5 × 10⁻⁸].']]
]

if(typeof module !== 'undefined') module.exports=answers
else document.querySelectorAll('[data-recall]').forEach(section=>{
 window.WrittenRecall.mount(section,answers[section.dataset.recall])
})
})()
