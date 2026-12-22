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

if(typeof module !== 'undefined') module.exports=answers
else document.querySelectorAll('[data-recall]').forEach(section=>{
 window.WrittenRecall.mount(section,answers[section.dataset.recall])
})
})()
