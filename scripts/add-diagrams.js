'use strict';

const fs = require('fs');
const path = require('path');

const LESSONS_DIR = path.join(__dirname, '..', 'lessons');

function fig(caption, w, h, body) {
  return `<figure class="drill-diagram">
        <svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${caption.replace(/"/g, '&quot;')}" xmlns="http://www.w3.org/2000/svg">
          <style>
            .lbl { font: 600 11.5px ui-sans-serif, system-ui, sans-serif; fill: currentColor; }
            .sub { font: 500 10.5px ui-serif, Georgia, serif; fill: currentColor; opacity: 0.85; }
            .wire { stroke: currentColor; stroke-width: 2; fill: none; }
            .dim { stroke: currentColor; stroke-width: 1; opacity: 0.6; stroke-dasharray: 3,3; fill: none; }
          </style>
          ${body}
        </svg>
        <figcaption>${caption}</figcaption>
      </figure>`;
}

// Reusable EM geometry SVG builders
const D = {
  parallelPlateBattery: (S, d, er, V) => fig(
    `Parallel-plate capacitor connected to V₀ = ${V} with removable dielectric (εᵣ = ${er})`,
    380, 150,
    `
    <!-- Battery -->
    <line class="wire" x1="55" y1="35" x2="55" y2="62"/>
    <line class="wire" x1="55" y1="88" x2="55" y2="115"/>
    <line x1="40" y1="62" x2="70" y2="62" stroke="#ef4444" stroke-width="2.5"/>
    <line x1="48" y1="72" x2="62" y2="72" stroke="currentColor" stroke-width="2"/>
    <line x1="40" y1="78" x2="70" y2="78" stroke="#ef4444" stroke-width="2.5"/>
    <line x1="48" y1="88" x2="62" y2="88" stroke="currentColor" stroke-width="2"/>
    <text class="lbl" x="14" y="79" text-anchor="start">${V}</text>
    <text class="lbl" x="74" y="59" fill="#ef4444">+</text>
    <!-- Leads -->
    <polyline class="wire" points="55,35 200,35 200,48"/>
    <polyline class="wire" points="55,115 200,115 200,102"/>
    <!-- Plates -->
    <rect x="125" y="48" width="150" height="8" rx="1" fill="#3b82f6" opacity="0.85"/>
    <rect x="125" y="94" width="150" height="8" rx="1" fill="#3b82f6" opacity="0.85"/>
    <!-- Dielectric slab being pulled out -->
    <rect x="135" y="56" width="130" height="38" fill="#f59e0b" fill-opacity="0.28" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4,2"/>
    <text class="lbl" x="200" y="79" text-anchor="middle">εᵣ = ${er}</text>
    <!-- Pull arrow -->
    <line x1="272" y1="75" x2="322" y2="75" stroke="#10b981" stroke-width="2"/>
    <polygon points="322,71 330,75 322,79" fill="#10b981"/>
    <text class="sub" x="300" y="66" text-anchor="middle">pull out</text>
    <!-- Dimensions -->
    <line class="dim" x1="112" y1="56" x2="112" y2="94"/>
    <text class="sub" x="106" y="79" text-anchor="end">d=${d}</text>
    <text class="sub" x="200" y="25" text-anchor="middle">Area S = ${S}</text>
    `
  ),

  plateSeparation: () => fig(
    `Air-filled capacitor connected to constant V₀ while separation increases d → 10d`,
    380, 140,
    `
    <!-- Left: initial d -->
    <text class="lbl" x="95" y="22" text-anchor="middle">Initial (d)</text>
    <rect x="45" y="48" width="100" height="7" fill="#3b82f6" opacity="0.85"/>
    <rect x="45" y="75" width="100" height="7" fill="#3b82f6" opacity="0.85"/>
    <line class="dim" x1="154" y1="55" x2="154" y2="75"/>
    <text class="sub" x="160" y="69">d</text>
    <text class="sub" x="95" y="102" text-anchor="middle">V₀ fixed, air (εᵣ=1)</text>
    <!-- Arrow -->
    <line x1="180" y1="65" x2="215" y2="65" stroke="#10b981" stroke-width="2"/>
    <polygon points="215,61 223,65 215,69" fill="#10b981"/>
    <!-- Right: 10d -->
    <text class="lbl" x="295" y="22" text-anchor="middle">Final (10d)</text>
    <rect x="245" y="34" width="100" height="7" fill="#3b82f6" opacity="0.85"/>
    <rect x="245" y="108" width="100" height="7" fill="#3b82f6" opacity="0.85"/>
    <line class="dim" x1="354" y1="41" x2="354" y2="108"/>
    <text class="sub" x="360" y="79">10d</text>
    <text class="sub" x="295" y="130" text-anchor="middle">V₀ fixed (connected)</text>
    `
  ),

  threeLayerSeries: () => fig(
    `Three dielectric layers in series (same D normal to plates)`,
    360, 155,
    `
    <rect x="85" y="18" width="190" height="8" fill="#3b82f6" opacity="0.9"/>
    <rect x="85" y="26" width="190" height="40" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1"/>
    <rect x="85" y="66" width="190" height="40" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b" stroke-width="1"/>
    <rect x="85" y="106" width="190" height="22" fill="#3b82f6" fill-opacity="0.18" stroke="#3b82f6" stroke-width="1"/>
    <rect x="85" y="128" width="190" height="8" fill="#3b82f6" opacity="0.9"/>
    <text class="lbl" x="180" y="50" text-anchor="middle">Region 3: εᵣ₃ (variable)</text>
    <text class="lbl" x="180" y="90" text-anchor="middle">Region 2: εᵣ₂ = 4 (2 mm)</text>
    <text class="lbl" x="180" y="121" text-anchor="middle">Region 1: εᵣ₁ = 2.5 (1 mm)</text>
    <text class="sub" x="78" y="25" text-anchor="end">y = 5 mm</text>
    <text class="sub" x="78" y="70" text-anchor="end">y = 3 mm</text>
    <text class="sub" x="78" y="110" text-anchor="end">y = 1 mm</text>
    <text class="sub" x="78" y="135" text-anchor="end">y = 0</text>
    <text class="sub" x="285" y="80">D same</text>
    `
  ),

  slabsSeriesVsParallel: () => fig(
    `Three 1×3×6 cm slabs stacked flat (series) vs. standing side-by-side (parallel)`,
    410, 145,
    `
    <!-- Series (flat) -->
    <text class="lbl" x="95" y="20" text-anchor="middle">Series (Flat Stack)</text>
    <rect x="35" y="34" width="120" height="7" fill="#3b82f6" opacity="0.9"/>
    <rect x="35" y="41" width="120" height="22" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6"/>
    <rect x="35" y="63" width="120" height="22" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b"/>
    <rect x="35" y="85" width="120" height="22" fill="#10b981" fill-opacity="0.22" stroke="#10b981"/>
    <rect x="35" y="107" width="120" height="7" fill="#3b82f6" opacity="0.9"/>
    <text class="sub" x="95" y="56" text-anchor="middle">εᵣ = 1 (1 cm)</text>
    <text class="sub" x="95" y="78" text-anchor="middle">εᵣ = 2 (1 cm)</text>
    <text class="sub" x="95" y="100" text-anchor="middle">εᵣ = 3 (1 cm)</text>
    <text class="sub" x="95" y="132" text-anchor="middle">1/C = 1/C₁ + 1/C₂ + 1/C₃</text>

    <!-- Parallel (side-by-side) -->
    <text class="lbl" x="305" y="20" text-anchor="middle">Parallel (Side-by-Side)</text>
    <rect x="245" y="34" width="120" height="7" fill="#3b82f6" opacity="0.9"/>
    <rect x="245" y="41" width="40" height="66" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6"/>
    <rect x="285" y="41" width="40" height="66" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b"/>
    <rect x="325" y="41" width="40" height="66" fill="#10b981" fill-opacity="0.22" stroke="#10b981"/>
    <rect x="245" y="107" width="120" height="7" fill="#3b82f6" opacity="0.9"/>
    <text class="sub" x="265" y="78" text-anchor="middle">ε₁=1</text>
    <text class="sub" x="305" y="78" text-anchor="middle">ε₂=2</text>
    <text class="sub" x="345" y="78" text-anchor="middle">ε₃=3</text>
    <text class="sub" x="305" y="132" text-anchor="middle">C = C₁ + C₂ + C₃</text>
    `
  ),

  twoParallelDielectrics: () => fig(
    `Two side-by-side dielectrics sharing the same voltage (parallel: C = C₁ + C₂)`,
    340, 140,
    `
    <rect x="70" y="30" width="200" height="8" fill="#3b82f6" opacity="0.9"/>
    <rect x="70" y="38" width="100" height="62" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b"/>
    <rect x="170" y="38" width="100" height="62" fill="#10b981" fill-opacity="0.22" stroke="#10b981"/>
    <rect x="70" y="100" width="200" height="8" fill="#3b82f6" opacity="0.9"/>
    <text class="lbl" x="120" y="70" text-anchor="middle">εᵣ₁ = 3</text>
    <text class="sub" x="120" y="85" text-anchor="middle">0 &lt; x &lt; 5 cm</text>
    <text class="lbl" x="220" y="70" text-anchor="middle">εᵣ₂ = 4</text>
    <text class="sub" x="220" y="85" text-anchor="middle">5 &lt; x &lt; 10 cm</text>
    <line class="dim" x1="280" y1="38" x2="280" y2="100"/>
    <text class="sub" x="286" y="73">d = 3 mm</text>
    <text class="sub" x="170" y="126" text-anchor="middle">Same E &amp; V → Parallel capacitors</text>
    `
  ),

  coaxLayers: (caption, ra, rb, rc, label1, label2) => fig(
    caption,
    300, 175,
    `
    <circle cx="135" cy="88" r="68" fill="#10b981" fill-opacity="0.16" stroke="#3b82f6" stroke-width="2.5"/>
    <circle cx="135" cy="88" r="44" fill="#f59e0b" fill-opacity="0.24" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4,2"/>
    <circle cx="135" cy="88" r="18" fill="#3b82f6" fill-opacity="0.7" stroke="#3b82f6" stroke-width="1.5"/>
    <line x1="135" y1="88" x2="153" y2="88" stroke="currentColor" stroke-width="1.4"/>
    <line x1="135" y1="88" x2="167" y2="57" stroke="currentColor" stroke-width="1.4"/>
    <line x1="135" y1="88" x2="195" y2="118" stroke="currentColor" stroke-width="1.4"/>
    <text class="lbl" x="142" y="83">${ra}</text>
    <text class="lbl" x="170" y="54">${rb}</text>
    <text class="lbl" x="198" y="123">${rc}</text>
    <text class="sub" x="220" y="74">${label1}</text>
    <text class="sub" x="220" y="92">${label2}</text>
    `
  ),

  concentricSpheres: (caption, ra, rb, extra) => fig(
    caption,
    320, 175,
    `
    <circle cx="120" cy="88" r="66" fill="#10b981" fill-opacity="0.14" stroke="#3b82f6" stroke-width="2.5"/>
    ${extra || ''}
    <circle cx="120" cy="88" r="24" fill="#3b82f6" fill-opacity="0.65" stroke="#3b82f6" stroke-width="1.5"/>
    <line x1="120" y1="88" x2="144" y2="88" stroke="currentColor" stroke-width="1.4"/>
    <line x1="120" y1="88" x2="166" y2="41" stroke="currentColor" stroke-width="1.4"/>
    <text class="lbl" x="130" y="83">${ra}</text>
    <text class="lbl" x="170" y="39">${rb}</text>
    `
  ),

  wedgeCapacitor: () => fig(
    `Two radial flat conducting plates separated by angle α from r = a to r = b`,
    300, 165,
    `
    <line x1="60" y1="130" x2="240" y2="130" stroke="#3b82f6" stroke-width="3"/>
    <line x1="60" y1="130" x2="205" y2="28" stroke="#3b82f6" stroke-width="3"/>
    <path d="M 105 130 A 45 45 0 0 0 96 104" fill="none" stroke="#f59e0b" stroke-width="2"/>
    <path d="M 130 130 A 70 70 0 0 0 117 90" fill="none" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3,2"/>
    <path d="M 215 130 A 155 155 0 0 0 187 41" fill="none" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3,2"/>
    <text class="lbl" x="112" y="118">α</text>
    <text class="sub" x="132" y="144" text-anchor="middle">r = a</text>
    <text class="sub" x="215" y="144" text-anchor="middle">r = b</text>
    <text class="sub" x="180" y="96">E along âφ</text>
    `
  ),

  twoSemiInfiniteWires: () => fig(
    `Two semi-infinite filaments along z-axis with a gap (−a < z < +a)`,
    320, 160,
    `
    <line class="dim" x1="160" y1="10" x2="160" y2="150"/>
    <line class="dim" x1="30" y1="80" x2="290" y2="80"/>
    <line x1="160" y1="12" x2="160" y2="52" stroke="#3b82f6" stroke-width="3.5"/>
    <line x1="160" y1="108" x2="160" y2="148" stroke="#3b82f6" stroke-width="3.5"/>
    <polygon points="155,22 160,12 165,22" fill="#ef4444"/>
    <polygon points="155,120 160,110 165,120" fill="#ef4444"/>
    <circle cx="240" cy="80" r="4" fill="#10b981"/>
    <text class="lbl" x="148" y="55" text-anchor="end">z = +a</text>
    <text class="lbl" x="148" y="112" text-anchor="end">z = −a</text>
    <text class="lbl" x="172" y="34">I</text>
    <text class="lbl" x="172" y="132">I</text>
    <text class="lbl" x="248" y="76">P(ρ, z=0)</text>
    <text class="sub" x="200" y="94" text-anchor="middle">ρ</text>
    `
  ),

  helmholtzLoops: () => fig(
    `Two coaxial circular loops of radius a at z = ±h (Helmholtz pair when 2h = a)`,
    340, 155,
    `
    <line class="dim" x1="25" y1="78" x2="315" y2="78"/>
    <text class="sub" x="318" y="82">z</text>
    <ellipse cx="110" cy="78" rx="18" ry="52" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
    <ellipse cx="230" cy="78" rx="18" ry="52" fill="none" stroke="#3b82f6" stroke-width="2.5"/>
    <line class="dim" x1="110" y1="26" x2="110" y2="78"/>
    <text class="lbl" x="115" y="55">a</text>
    <text class="sub" x="110" y="144" text-anchor="middle">z = −h</text>
    <text class="sub" x="230" y="144" text-anchor="middle">z = +h</text>
    <circle cx="170" cy="78" r="3.5" fill="#10b981"/>
    <text class="lbl" x="170" y="68" text-anchor="middle">z=0</text>
    <text class="sub" x="92" y="22" text-anchor="middle">I (âφ)</text>
    <text class="sub" x="248" y="22" text-anchor="middle">I (âφ)</text>
    `
  ),

  rotatingDisk: () => fig(
    `Rotating charged disk (surface charge ρₛ, radius a, angular speed ω)`,
    300, 165,
    `
    <line class="dim" x1="150" y1="12" x2="150" y2="155"/>
    <text class="lbl" x="156" y="22">z</text>
    <ellipse cx="150" cy="108" rx="95" ry="26" fill="#f59e0b" fill-opacity="0.22" stroke="#3b82f6" stroke-width="2"/>
    <ellipse cx="150" cy="108" rx="54" ry="15" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="4,2"/>
    <line x1="150" y1="108" x2="204" y2="108" stroke="currentColor" stroke-width="1.3"/>
    <text class="lbl" x="176" y="103">ρ</text>
    <text class="sub" x="248" y="112">a</text>
    <path d="M 132 34 A 22 8 0 1 1 168 34" fill="none" stroke="#ef4444" stroke-width="1.8"/>
    <polygon points="168,30 174,36 164,37" fill="#ef4444"/>
    <text class="lbl" x="178" y="34">ω</text>
    <circle cx="150" cy="52" r="3.5" fill="#10b981"/>
    <text class="lbl" x="158" y="56">P(0,0,z)</text>
    <text class="sub" x="85" y="148">K = ρₛωρ âφ</text>
    `
  ),

  finiteWireAndBent: () => fig(
    `Finite z-axis filament (z₁ to z₂) and angle definitions α₁, α₂ to point P`,
    320, 165,
    `
    <line class="dim" x1="90" y1="10" x2="90" y2="155"/>
    <line x1="90" y1="28" x2="90" y2="132" stroke="#3b82f6" stroke-width="3.5"/>
    <polygon points="85,40 90,28 95,40" fill="#ef4444"/>
    <line class="dim" x1="90" y1="88" x2="245" y2="88"/>
    <line x1="90" y1="28" x2="245" y2="88" stroke="#10b981" stroke-width="1.4"/>
    <line x1="90" y1="132" x2="245" y2="88" stroke="#10b981" stroke-width="1.4"/>
    <circle cx="245" cy="88" r="4" fill="#10b981"/>
    <text class="lbl" x="80" y="32" text-anchor="end">z₂</text>
    <text class="lbl" x="80" y="136" text-anchor="end">z₁</text>
    <text class="lbl" x="253" y="92">P(ρ)</text>
    <text class="sub" x="175" y="82">ρ</text>
    <text class="sub" x="188" y="66">α₂</text>
    <text class="sub" x="190" y="110">α₁</text>
    <text class="lbl" x="102" y="45">I</text>
    `
  ),

  twoWiresTriangle: () => fig(
    `Two parallel conductors carrying I₁ = I₂ = 3 A into the page (5-12-13 cm right triangle)`,
    320, 155,
    `
    <line x1="80" y1="115" x2="240" y2="115" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4,3"/>
    <line x1="80" y1="115" x2="145" y2="38" stroke="#10b981" stroke-width="1.8"/>
    <line x1="240" y1="115" x2="145" y2="38" stroke="#10b981" stroke-width="1.8"/>
    <circle cx="80" cy="115" r="10" fill="#3b82f6" fill-opacity="0.25" stroke="#3b82f6" stroke-width="2"/>
    <circle cx="240" cy="115" r="10" fill="#3b82f6" fill-opacity="0.25" stroke="#3b82f6" stroke-width="2"/>
    <text class="lbl" x="80" y="119" text-anchor="middle">⊗</text>
    <text class="lbl" x="240" y="119" text-anchor="middle">⊗</text>
    <circle cx="145" cy="38" r="4" fill="#ef4444"/>
    <text class="lbl" x="145" y="25" text-anchor="middle">P</text>
    <text class="sub" x="80" y="140" text-anchor="middle">I₁ = 3 A</text>
    <text class="sub" x="240" y="140" text-anchor="middle">I₂ = 3 A</text>
    <text class="sub" x="160" y="130" text-anchor="middle">13 cm</text>
    <text class="sub" x="98" y="68">5 cm</text>
    <text class="sub" x="200" y="68">12 cm</text>
    `
  ),

  toroid: (caption, a, b, h, N) => fig(
    caption,
    360, 160,
    `
    <circle cx="115" cy="82" r="56" fill="none" stroke="#3b82f6" stroke-width="18" opacity="0.28"/>
    <circle cx="115" cy="82" r="65" fill="none" stroke="#3b82f6" stroke-width="2"/>
    <circle cx="115" cy="82" r="47" fill="none" stroke="#3b82f6" stroke-width="2"/>
    <line x1="115" y1="82" x2="162" y2="82" stroke="currentColor" stroke-width="1.3"/>
    <line x1="115" y1="82" x2="160" y2="37" stroke="currentColor" stroke-width="1.3"/>
    <text class="lbl" x="135" y="77">${a}</text>
    <text class="lbl" x="164" y="36">${b}</text>
    <text class="sub" x="115" y="86" text-anchor="middle">${N}</text>
    <!-- Cross section -->
    <rect x="245" y="46" width="52" height="72" fill="#f59e0b" fill-opacity="0.2" stroke="#3b82f6" stroke-width="2"/>
    <text class="sub" x="271" y="135" text-anchor="middle">b − a</text>
    <text class="sub" x="304" y="86">${h}</text>
    <text class="sub" x="271" y="36" text-anchor="middle">Cross-section</text>
    `
  ),

  wireAndLoop: () => fig(
    `Long straight wire carrying I coplanar with rectangular loop (h, w, L)`,
    360, 155,
    `
    <!-- Long wire -->
    <line x1="65" y1="15" x2="65" y2="142" stroke="#3b82f6" stroke-width="3.5"/>
    <polygon points="60,28 65,16 70,28" fill="#ef4444"/>
    <text class="lbl" x="52" y="45" text-anchor="end">I</text>
    <!-- Rectangular loop -->
    <rect x="130" y="34" width="145" height="90" fill="#10b981" fill-opacity="0.14" stroke="#10b981" stroke-width="2.2"/>
    <line class="dim" x1="65" y1="78" x2="130" y2="78"/>
    <text class="lbl" x="98" y="72" text-anchor="middle">h</text>
    <text class="lbl" x="202" y="27" text-anchor="middle">w</text>
    <text class="lbl" x="285" y="82">L</text>
    <text class="sub" x="202" y="83" text-anchor="middle">B(ρ) = μ₀I / (2πρ)</text>
    `
  ),

  magCoreAirGap: () => fig(
    `Square iron core with air gap l₉ = 0.5 cm, N = 500 turns, and flux fringing`,
    320, 165,
    `
    <!-- Core U-shape left/top/bottom/right with gap -->
    <path d="M 85 28 L 235 28 L 235 66 L 200 66 L 200 56 L 118 56 L 118 110 L 200 110 L 200 96 L 235 96 L 235 138 L 85 138 Z" fill="#3b82f6" fill-opacity="0.22" stroke="#3b82f6" stroke-width="2"/>
    <!-- Coil windings -->
    <g stroke="#ef4444" stroke-width="2.4">
      <line x1="78" y1="54" x2="125" y2="58"/>
      <line x1="78" y1="68" x2="125" y2="72"/>
      <line x1="78" y1="82" x2="125" y2="86"/>
      <line x1="78" y1="96" x2="125" y2="100"/>
      <line x1="78" y1="110" x2="125" y2="114"/>
    </g>
    <!-- Gap fringing arcs -->
    <path d="M 200 66 Q 192 81 200 96" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3,2"/>
    <path d="M 235 66 Q 243 81 235 96" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3,2"/>
    <text class="lbl" x="68" y="88" text-anchor="end">N=500</text>
    <text class="lbl" x="248" y="85">l₉=0.5 cm</text>
    <text class="sub" x="160" y="156" text-anchor="middle">2×3 cm core · fringing widens gap area</text>
    `
  ),

  slidingBar: () => fig(
    `Sliding bar at x(t) = 5t + 2t³ on parallel rails (l = 20 cm) in non-uniform B(x) = 0.8x² âz`,
    360, 145,
    `
    <rect x="45" y="28" width="270" height="86" fill="#3b82f6" fill-opacity="0.06" stroke="none"/>
    <!-- Rails -->
    <polyline class="wire" points="65,36 295,36"/>
    <polyline class="wire" points="65,106 295,106"/>
    <line class="wire" x1="65" y1="36" x2="65" y2="106"/>
    <!-- Voltmeter -->
    <circle cx="65" cy="71" r="14" fill="var(--surface, #fff)" stroke="#3b82f6" stroke-width="2"/>
    <text class="lbl" x="65" y="75" text-anchor="middle">V</text>
    <!-- Moving bar -->
    <line x1="215" y1="30" x2="215" y2="112" stroke="#10b981" stroke-width="4.5"/>
    <line x1="219" y1="71" x2="262" y2="71" stroke="#ef4444" stroke-width="2"/>
    <polygon points="262,67 270,71 262,75" fill="#ef4444"/>
    <text class="lbl" x="248" y="62" text-anchor="middle">v(t)</text>
    <text class="sub" x="215" y="128" text-anchor="middle">x(t)</text>
    <text class="sub" x="140" y="74" text-anchor="middle">⊙ B(x) = 0.8x² âz</text>
    <text class="sub" x="304" y="74">20 cm</text>
    `
  ),

  dielectricInterface: () => fig(
    `Dielectric interface at y = 0: E₁ refracts into E₂ (Et continuous, Dn continuous)`,
    340, 155,
    `
    <rect x="30" y="16" width="280" height="62" fill="#f59e0b" fill-opacity="0.12"/>
    <rect x="30" y="78" width="280" height="62" fill="#3b82f6" fill-opacity="0.12"/>
    <line x1="30" y1="78" x2="310" y2="78" stroke="currentColor" stroke-width="2"/>
    <line class="dim" x1="170" y1="16" x2="170" y2="140"/>
    <!-- E1 vector -->
    <line x1="170" y1="78" x2="118" y2="30" stroke="#ef4444" stroke-width="2.4"/>
    <polygon points="113,26 123,28 117,35" fill="#ef4444"/>
    <!-- E2 vector -->
    <line x1="170" y1="78" x2="214" y2="118" stroke="#10b981" stroke-width="2.4"/>
    <polygon points="219,122 209,120 215,113" fill="#10b981"/>
    <text class="lbl" x="42" y="34">Region 1: εᵣ₁ = 2.5 (y &gt; 0)</text>
    <text class="lbl" x="42" y="128">Region 2: εᵣ₂ = 4 (y &lt; 0)</text>
    <text class="lbl" x="108" y="45" text-anchor="end">E₁</text>
    <text class="lbl" x="224" y="114">E₂</text>
    <text class="sub" x="176" y="42">θ₁</text>
    <text class="sub" x="176" y="120">θ₂</text>
    `
  ),

  lineSheetSuperposition: () => fig(
    `Two line charges (ρL₁, ρL₂) and sheet charge (ρₛ at z = 0) acting at P(1, 1, 2)`,
    340, 155,
    `
    <rect x="45" y="112" width="250" height="22" fill="#3b82f6" fill-opacity="0.16" stroke="#3b82f6"/>
    <text class="sub" x="170" y="127" text-anchor="middle">Sheet ρₛ = 5 nC/m² (z = 0)</text>
    <circle cx="95" cy="48" r="7" fill="#ef4444"/>
    <circle cx="245" cy="84" r="7" fill="#3b82f6"/>
    <circle cx="168" cy="54" r="5" fill="#10b981"/>
    <line class="dim" x1="95" y1="48" x2="168" y2="54"/>
    <line class="dim" x1="245" y1="84" x2="168" y2="54"/>
    <line class="dim" x1="168" y1="112" x2="168" y2="54"/>
    <text class="lbl" x="95" y="34" text-anchor="middle">ρL₁ (+10)</text>
    <text class="lbl" x="245" y="70" text-anchor="middle">ρL₂ (−15)</text>
    <text class="lbl" x="168" y="40" text-anchor="middle">P(1,1,2)</text>
    `
  ),

  twoPointCharges: () => fig(
    `Point charges Q₁ = +10 nC at (3,0) and Q₂ = −16 nC at (0,4) acting at the origin`,
    300, 160,
    `
    <line class="wire" x1="70" y1="130" x2="255" y2="130"/>
    <line class="wire" x1="70" y1="130" x2="70" y2="20"/>
    <circle cx="205" cy="130" r="7" fill="#ef4444"/>
    <circle cx="70" cy="42" r="7" fill="#3b82f6"/>
    <circle cx="70" cy="130" r="5" fill="#10b981"/>
    <text class="lbl" x="205" y="150" text-anchor="middle">Q₁ = +10 nC (3,0)</text>
    <text class="lbl" x="82" y="46">Q₂ = −16 nC (0,4)</text>
    <text class="lbl" x="58" y="148" text-anchor="end">O(0,0)</text>
    `
  ),
};

// Map: filename -> { 1-based card index: svg string }
const DIAGRAM_MAP = {
  '0001-capacitance-energy-multidielectrics.html': {
    1: D.parallelPlateBattery('100 mm²', '3 mm', '12', '6 V'),
    2: D.plateSeparation(),
    3: D.threeLayerSeries(),
    4: D.slabsSeriesVsParallel(),
    5: D.twoParallelDielectrics(),
  },
  '0002-coaxial-spherical-capacitors.html': {
    1: D.coaxLayers('Coaxial cylinders a = 2 cm, b = 4 cm with inner dielectric layer (εᵣ = 4)', 'a', 'c', 'b', 'εᵣ = 4 (c < ρ < b)', 'Air (a < ρ < c)'),
    2: D.concentricSpheres('Concentric spherical shells (a = 3 cm, b = 6 cm, εᵣ = 8)', 'a=3cm', 'b=6cm', '<text class="sub" x="195" y="92">εᵣ = 8 (or quarter wedge)</text>'),
    3: D.coaxLayers('Coaxial cable with dielectric a < ρ < b (εᵣ = 2.5) and outer shell b < ρ < c', 'a', 'b', 'c', 'εᵣ = 2.5', 'ρL = 50 nC/m'),
    5: D.concentricSpheres('Two concentric spherical dielectric layers (4–7 cm and 7–9 cm)', 'a=4cm', 'b=9cm', '<circle cx="120" cy="88" r="46" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b" stroke-dasharray="4,2"/><text class="sub" x="196" y="78">εᵣ₁ = 2 (4–7 cm)</text><text class="sub" x="196" y="96">εᵣ₂ = 5 (7–9 cm)</text>'),
    7: D.wedgeCapacitor(),
  },
  '0004-biot-savart.html': {
    2: D.twoSemiInfiniteWires(),
    3: D.helmholtzLoops(),
    5: D.rotatingDisk(),
    6: D.finiteWireAndBent(),
    7: D.twoWiresTriangle(),
  },
  '0005-ampere-curl-flux-potentials.html': {
    1: D.toroid('Rectangular toroid: ρ = 2–3 cm, z = 1–2.5 cm, K = −50 âz A/m', '2 cm', '3 cm', '1.5 cm', 'toroid'),
    3: D.toroid('N-turn rectangular toroid (inner radius a, outer radius b, height h)', 'a', 'b', 'h', 'N turns'),
    4: D.coaxLayers('Coaxial cable carrying +I on inner core (ρ ≤ a) and −I on outer shell', 'a', 'b', 'c', 'Outer shell −I', 'Inner core +I'),
    9: D.wireAndLoop(),
  },
  '0006-magnetic-forces-inductance-circuits.html': {
    1: D.wireAndLoop(),
    2: D.magCoreAirGap(),
  },
  '0007-faraday-motional-emf-maxwell.html': {
    1: D.wireAndLoop(),
    2: D.slidingBar(),
  },
  '0008-ch2-5-rapid-refresher.html': {
    1: D.lineSheetSuperposition(),
    2: D.dielectricInterface(),
    3: D.concentricSpheres('Point charge Q = 20 nC inside two spherical dielectric regions (r = 2 m interface)', 'r=2m', 'Region 2', '<text class="sub" x="195" y="76">r &lt; 2: εᵣ₁ = 2</text><text class="sub" x="195" y="94">r &gt; 2: εᵣ₂ = 5</text>'),
  },
  '0009-exam-final-61.html': {
    1: D.lineSheetSuperposition(),
    2: D.coaxLayers('Coaxial cable: a = 1 mm, b = 5 mm (εᵣ = 2.5), c = 6 mm (grounded)', 'a', 'b', 'c', 'εᵣ = 2.5', 'ρL = 50 nC/m'),
    3: D.concentricSpheres('Point charge Q = 20 nC in two spherical dielectrics (r = 2 m boundary)', 'r=2m', 'Region 2', '<text class="sub" x="195" y="76">r &lt; 2: εᵣ₁ = 2</text><text class="sub" x="195" y="94">r &gt; 2: εᵣ₂ = 5</text>'),
    4: D.finiteWireAndBent(),
    5: D.wireAndLoop(),
    6: D.toroid('Rectangular-cross-section toroid (N turns, radii a & b, height h)', 'a', 'b', 'h', 'N turns'),
  },
  '0010-exam-mid-62-61.html': {
    1: D.twoPointCharges(),
  },
};

let totalInserted = 0;

for (const [file, cardMap] of Object.entries(DIAGRAM_MAP)) {
  const full = path.join(LESSONS_DIR, file);
  let src = fs.readFileSync(full, 'utf8');
  let fileInserted = 0;
  let cardIdx = 0;

  src = src.replace(/<article class="card[\s\S]*?<\/article>/g, (card) => {
    cardIdx++;
    const svg = cardMap[cardIdx];
    if (!svg || card.includes('class="drill-diagram"')) return card;

    // Insert right after the last <p>...</p> before num-check or steps-container
    const markerIdx = (() => {
      const nc = card.indexOf('<div class="num-check"');
      const sc = card.indexOf('<div class="steps-container"');
      if (nc !== -1 && sc !== -1) return Math.min(nc, sc);
      return nc !== -1 ? nc : sc;
    })();

    if (markerIdx === -1) return card;
    fileInserted++;
    totalInserted++;
    return `${card.slice(0, markerIdx)}${svg}\n\n      ${card.slice(markerIdx)}`;
  });

  if (fileInserted > 0) {
    fs.writeFileSync(full, src, 'utf8');
    console.log(`${file}: inserted ${fileInserted} diagram(s)`);
  }
}

console.log(`TOTAL diagrams inserted: ${totalInserted}`);
