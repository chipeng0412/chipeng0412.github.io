// Custom adit.io-style SVG illustrations for hero & essay cards

export const HERO_SVG = `
<svg viewBox="0 0 380 245" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Control, Robotics and Air-Ground Networks Map">
  <rect x="4" y="4" width="372" height="237" rx="14" fill="#FCF9F1" stroke="#E2DAC8" stroke-width="1.5"/>
  <!-- Connecting dashed paths -->
  <path d="M105 80 C 155 48, 225 48, 275 80" fill="none" stroke="#D65A31" stroke-width="2" stroke-dasharray="5 4"/>
  <path d="M98 110 L 164 166" fill="none" stroke="#265885" stroke-width="2" stroke-dasharray="5 4"/>
  <path d="M282 110 L 216 166" fill="none" stroke="#2F7354" stroke-width="2" stroke-dasharray="5 4"/>

  <!-- Node 1: Control & Math -->
  <g transform="translate(22, 46)">
    <rect width="138" height="66" rx="11" fill="#FDF1EC" stroke="#D65A31" stroke-width="1.8"/>
    <text x="69" y="25" text-anchor="middle" font-size="11.5" font-weight="700" fill="#A63E1B">Control &amp; RL Math</text>
    <text x="69" y="43" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#4C5551">ẋ = Ax + Bu</text>
    <text x="69" y="57" text-anchor="middle" font-size="10" font-family="monospace" fill="#767F7A">x* = f(x*), γ &lt; 1</text>
  </g>

  <!-- Node 2: Air-Ground / NTN -->
  <g transform="translate(220, 46)">
    <rect width="138" height="66" rx="11" fill="#EDF4FA" stroke="#265885" stroke-width="1.8"/>
    <text x="69" y="25" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1C466B">NTN &amp; Air-Ground</text>
    <text x="69" y="43" text-anchor="middle" font-size="10.5" fill="#4C5551">Civil Aviation · CKM</text>
    <text x="69" y="57" text-anchor="middle" font-size="10" font-family="monospace" fill="#767F7A">τ &lt; τ_max · JEIT'26</text>
  </g>

  <!-- Node 3: Embodied Robotics -->
  <g transform="translate(102, 152)">
    <rect width="176" height="70" rx="11" fill="#ECF6F0" stroke="#2F7354" stroke-width="1.8"/>
    <text x="88" y="25" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F593D">Embodied Robotics</text>
    <text x="88" y="43" text-anchor="middle" font-size="10.5" fill="#4C5551">ADORA2 Dual-Arm · Booster T1</text>
    <text x="88" y="58" text-anchor="middle" font-size="10" font-family="monospace" fill="#767F7A">ROS 2 · Dora · Eye-in-Hand</text>
  </g>

  <!-- Center spark -->
  <circle cx="190" cy="116" r="15" fill="#1E2321"/>
  <text x="190" y="120" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FCFAF5">ZP</text>
</svg>
`;

export const THUMB_SVGS = {
  oop: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CS 61A OOP Inheritance & Interface">
    <rect x="92" y="14" width="96" height="36" rx="8" fill="#FDF1EC" stroke="#D65A31" stroke-width="1.8"/>
    <text x="140" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#A63E1B">Insect (HP)</text>
    <path d="M122 50 L82 78 M158 50 L198 78" stroke="#4C5551" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="34" y="78" width="90" height="36" rx="8" fill="#EDF4FA" stroke="#265885" stroke-width="1.6"/>
    <text x="79" y="100" text-anchor="middle" font-size="11" font-weight="700" fill="#265885">Ant.action()</text>
    <rect x="156" y="78" width="90" height="36" rx="8" fill="#ECF6F0" stroke="#2F7354" stroke-width="1.6"/>
    <text x="201" y="100" text-anchor="middle" font-size="11" font-weight="700" fill="#2F7354">Bee.action()</text>
  </svg>`,

  contraction: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Contraction Mapping Illustration">
    <circle cx="82" cy="66" r="52" fill="#FDF1EC" stroke="#E7B3A0" stroke-width="1.4" stroke-dasharray="4 3"/>
    <circle cx="82" cy="66" r="33" fill="#FADFD4" stroke="#DF8E70" stroke-width="1.4" stroke-dasharray="4 3"/>
    <circle cx="82" cy="66" r="15" fill="#F6C5B2" stroke="#D65A31" stroke-width="1.5"/>
    <circle cx="82" cy="66" r="4.5" fill="#D65A31"/>
    <text x="91" y="63" font-size="10" font-weight="700" fill="#A63E1B">x*</text>
    <circle cx="34" cy="48" r="3.5" fill="#1E2321"/>
    <circle cx="53" cy="55" r="3.5" fill="#1E2321"/>
    <circle cx="69" cy="61" r="3.5" fill="#1E2321"/>
    <path d="M37 49 L50 54 M56 56 L66 60" stroke="#1E2321" stroke-width="1.4"/>
    <line x1="152" y1="66" x2="180" y2="66" stroke="#767F7A" stroke-width="1.8"/>
    <text x="166" y="57" text-anchor="middle" font-size="10" font-weight="700" fill="#4C5551">Δt → 0</text>
    <rect x="188" y="34" width="78" height="64" rx="10" fill="#EDF4FA" stroke="#265885" stroke-width="1.6"/>
    <text x="227" y="59" text-anchor="middle" font-size="12" font-weight="700" fill="#265885">ẋ = 0</text>
    <text x="227" y="79" text-anchor="middle" font-size="9.5" fill="#4C5551">Equilibrium</text>
  </svg>`,

  swarms: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AIM Collision Warning Snapshot">
    <rect x="14" y="20" width="252" height="92" rx="10" fill="#EDF4FA" stroke="#B6D2EA" stroke-width="1.4"/>
    <rect x="28" y="52" width="44" height="22" rx="4" fill="#265885"/>
    <text x="50" y="67" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">v₁</text>
    <rect x="206" y="52" width="46" height="22" rx="4" fill="#D65A31"/>
    <text x="229" y="67" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">v₂</text>
    <line x1="76" y1="63" x2="142" y2="63" stroke="#2F7354" stroke-width="2.4"/>
    <text x="109" y="47" text-anchor="middle" font-size="8.5" font-weight="700" fill="#2F7354">d_buffer</text>
    <line x1="146" y1="63" x2="202" y2="63" stroke="#B07419" stroke-width="2.4" stroke-dasharray="4 3"/>
    <text x="174" y="47" text-anchor="middle" font-size="8.5" font-weight="700" fill="#B07419">d_safe</text>
    <text x="140" y="96" text-anchor="middle" font-size="9" font-weight="600" fill="#1C466B">AIM Snapshot: τ &lt; τ_max</text>
  </svg>`,

  eyeinhand: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Eye-in-Hand Coordinate Transform">
    <rect x="14" y="96" width="64" height="18" rx="5" fill="#1E2321"/>
    <rect x="36" y="30" width="22" height="14" rx="3" fill="#265885"/>
    <line x1="47" y1="44" x2="47" y2="96" stroke="#1E2321" stroke-width="4"/>
    <path d="M62 96 L 116 56 L 176 68" fill="none" stroke="#D65A31" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="116" cy="56" r="5" fill="#1E2321"/>
    <rect x="166" y="53" width="18" height="11" rx="2.5" fill="#2F7354"/>
    <rect x="224" y="84" width="22" height="22" rx="4" fill="#FCF6E8" stroke="#B07419" stroke-width="2"/>
    <path d="M58 37 L 222 86" stroke="#265885" stroke-width="1.4" stroke-dasharray="4 3"/>
    <path d="M184 62 L 222 90" stroke="#2F7354" stroke-width="1.8"/>
    <text x="144" y="34" font-size="9.5" font-weight="700" fill="#265885">1. Head Coarse</text>
    <text x="186" y="48" font-size="9.5" font-weight="700" fill="#2F7354">2. Wrist Fine</text>
  </svg>`,

  vla: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LLM to VLM to VLA">
    <rect x="16" y="42" width="68" height="48" rx="8" fill="#EDF4FA" stroke="#265885" stroke-width="1.6"/>
    <text x="50" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#265885">LLM</text>
    <text x="50" y="79" text-anchor="middle" font-size="8.5" fill="#4C5551">Text → Text</text>
    <path d="M88 66 L 104 66" stroke="#1E2321" stroke-width="1.8"/>
    <rect x="106" y="42" width="68" height="48" rx="8" fill="#FCF6E8" stroke="#B07419" stroke-width="1.6"/>
    <text x="140" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#B07419">VLM</text>
    <text x="140" y="79" text-anchor="middle" font-size="8.5" fill="#4C5551">+ Vision</text>
    <path d="M178 66 L 194 66" stroke="#1E2321" stroke-width="1.8"/>
    <rect x="196" y="42" width="68" height="48" rx="8" fill="#ECF6F0" stroke="#2F7354" stroke-width="1.6"/>
    <text x="230" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#2F7354">VLA</text>
    <text x="230" y="79" text-anchor="middle" font-size="8.5" fill="#4C5551">→ Action Δx</text>
  </svg>`,

  git: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Git Commit DAG">
    <line x1="48" y1="74" x2="226" y2="74" stroke="#1E2321" stroke-width="2.2"/>
    <path d="M104 74 C 122 74, 124 38, 144 38 L 190 38 C 208 38, 210 74, 226 74" fill="none" stroke="#D65A31" stroke-width="2"/>
    <circle cx="52" cy="74" r="8" fill="#EDF4FA" stroke="#265885" stroke-width="2"/>
    <circle cx="104" cy="74" r="8" fill="#EDF4FA" stroke="#265885" stroke-width="2"/>
    <circle cx="166" cy="38" r="8" fill="#FDF1EC" stroke="#D65A31" stroke-width="2"/>
    <circle cx="226" cy="74" r="8" fill="#ECF6F0" stroke="#2F7354" stroke-width="2"/>
    <text x="226" y="102" text-anchor="middle" font-size="9.5" font-family="monospace" font-weight="700" fill="#2F7354">HEAD → main</text>
  </svg>`,

  agent: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minimal Agent Loop">
    <rect x="34" y="42" width="84" height="48" rx="9" fill="#FDF1EC" stroke="#D65A31" stroke-width="1.6"/>
    <text x="76" y="64" text-anchor="middle" font-size="10.5" font-weight="700" fill="#A63E1B">LLM Think</text>
    <text x="76" y="79" text-anchor="middle" font-size="8.5" font-family="monospace" fill="#4C5551">while True:</text>
    <rect x="162" y="42" width="84" height="48" rx="9" fill="#EDF4FA" stroke="#265885" stroke-width="1.6"/>
    <text x="204" y="64" text-anchor="middle" font-size="10.5" font-weight="700" fill="#265885">Run Tool</text>
    <text x="204" y="79" text-anchor="middle" font-size="8.5" font-family="monospace" fill="#4C5551">obs → ctx</text>
    <path d="M118 52 C 136 32, 144 32, 162 52" fill="none" stroke="#1E2321" stroke-width="1.8"/>
    <path d="M162 80 C 144 100, 136 100, 118 80" fill="none" stroke="#2F7354" stroke-width="1.8"/>
  </svg>`,

  dh: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DH Kinematic Parameters">
    <line x1="62" y1="96" x2="62" y2="34" stroke="#265885" stroke-width="2.4"/>
    <text x="50" y="38" font-size="10" font-weight="700" fill="#265885">z_{i-1}</text>
    <line x1="62" y1="74" x2="196" y2="54" stroke="#1E2321" stroke-width="4" stroke-linecap="round"/>
    <line x1="196" y1="96" x2="196" y2="26" stroke="#D65A31" stroke-width="2.4"/>
    <text x="206" y="34" font-size="10" font-weight="700" fill="#D65A31">z_i</text>
    <text x="132" y="54" text-anchor="middle" font-size="10" font-family="monospace" font-weight="700" fill="#2F7354">(a, α, d, θ)</text>
  </svg>`,

  depth: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stereo Depth Triangulation">
    <rect x="44" y="88" width="28" height="16" rx="3" fill="#265885"/>
    <rect x="196" y="88" width="28" height="16" rx="3" fill="#265885"/>
    <line x1="58" y1="108" x2="210" y2="108" stroke="#1E2321" stroke-width="1.5"/>
    <text x="134" y="121" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4C5551">Baseline B</text>
    <circle cx="134" cy="28" r="7" fill="#D65A31"/>
    <line x1="58" y1="88" x2="134" y2="28" stroke="#D65A31" stroke-width="1.6" stroke-dasharray="4 3"/>
    <line x1="210" y1="88" x2="134" y2="28" stroke="#D65A31" stroke-width="1.6" stroke-dasharray="4 3"/>
    <text x="188" y="48" font-size="10" font-family="monospace" font-weight="700" fill="#2F7354">Z = f·B / d</text>
  </svg>`,

  uat: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Universal Approximation Step Pulses">
    <line x1="28" y1="98" x2="252" y2="98" stroke="#767F7A" stroke-width="1.5"/>
    <!-- Step approximation blocks -->
    <rect x="48" y="72" width="28" height="26" fill="#EDF4FA" stroke="#265885"/>
    <rect x="76" y="46" width="28" height="52" fill="#EDF4FA" stroke="#265885"/>
    <rect x="104" y="34" width="28" height="64" fill="#EDF4FA" stroke="#265885"/>
    <rect x="132" y="52" width="28" height="46" fill="#EDF4FA" stroke="#265885"/>
    <rect x="160" y="68" width="28" height="30" fill="#EDF4FA" stroke="#265885"/>
    <rect x="188" y="50" width="28" height="48" fill="#EDF4FA" stroke="#265885"/>
    <!-- Target smooth curve -->
    <path d="M38 92 C 74 20, 122 20, 152 62 C 176 92, 202 36, 236 60" fill="none" stroke="#D65A31" stroke-width="2.4"/>
  </svg>`,

  middleware: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ROS2 and Dora Dataflow">
    <rect x="20" y="46" width="64" height="40" rx="7" fill="#EDF4FA" stroke="#265885" stroke-width="1.5"/>
    <text x="52" y="70" text-anchor="middle" font-size="9.5" font-weight="700" fill="#265885">Camera</text>
    <rect x="108" y="46" width="64" height="40" rx="7" fill="#FCF6E8" stroke="#B07419" stroke-width="1.5"/>
    <text x="140" y="70" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B07419">Planner</text>
    <rect x="196" y="46" width="64" height="40" rx="7" fill="#ECF6F0" stroke="#2F7354" stroke-width="1.5"/>
    <text x="228" y="70" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2F7354">Actuator</text>
    <line x1="84" y1="66" x2="108" y2="66" stroke="#1E2321" stroke-width="2"/>
    <line x1="172" y1="66" x2="196" y2="66" stroke="#1E2321" stroke-width="2"/>
    <text x="140" y="108" text-anchor="middle" font-size="9" font-family="monospace" fill="#4C5551">ROS 2 DDS · Dora Zero-Copy</text>
  </svg>`,

  zip: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Information Entropy and Zip">
    <rect x="26" y="34" width="88" height="64" rx="8" fill="#FDF1EC" stroke="#D65A31" stroke-width="1.5"/>
    <text x="70" y="60" text-anchor="middle" font-size="10" font-family="monospace" fill="#A63E1B">AAAAABBB</text>
    <text x="70" y="79" text-anchor="middle" font-size="9" fill="#767F7A">Redundant</text>
    <path d="M122 66 L 158 66" stroke="#1E2321" stroke-width="2"/>
    <text x="140" y="56" text-anchor="middle" font-size="9" font-weight="700" fill="#2F7354">.zip</text>
    <rect x="166" y="44" width="84" height="44" rx="8" fill="#ECF6F0" stroke="#2F7354" stroke-width="1.6"/>
    <text x="208" y="70" text-anchor="middle" font-size="10.5" font-family="monospace" font-weight="700" fill="#1F593D">H(X) bits</text>
  </svg>`,

  matlab: `
  <svg viewBox="0 0 280 132" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="MATLAB 3D Simulation Animation">
    <rect x="22" y="24" width="112" height="84" rx="9" fill="#EDF4FA" stroke="#265885" stroke-width="1.6"/>
    <circle cx="78" cy="64" r="23" fill="#FADFD4" stroke="#D65A31" stroke-width="1.6"/>
    <ellipse cx="78" cy="64" rx="23" ry="8" fill="none" stroke="#D65A31" stroke-width="1.2" stroke-dasharray="3 2"/>
    <ellipse cx="78" cy="64" rx="8" ry="23" fill="none" stroke="#D65A31" stroke-width="1.2" stroke-dasharray="3 2"/>
    <path d="M142 66 L 166 66" stroke="#1E2321" stroke-width="2"/>
    <rect x="172" y="36" width="86" height="60" rx="8" fill="#ECF6F0" stroke="#2F7354" stroke-width="1.6"/>
    <polygon points="207,54 207,78 227,66" fill="#2F7354"/>
    <text x="215" y="112" text-anchor="middle" font-size="8.8" font-family="monospace" fill="#4C5551">VideoWriter · 30fps</text>
  </svg>`
};
