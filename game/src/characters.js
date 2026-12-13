// characters.js — hand-drawn SVG portraits: Pip the post-bee and the grumpy garden,
// with shell plates, wing veins, ice crystals and outlines so they read at a glance.
const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#263238"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
const brow = (x, y, flip = 1) => `<path d="M ${x - 14 * flip} ${y - 8} L ${x + 12 * flip} ${y + 4}" stroke="#263238" stroke-width="6" stroke-linecap="round"/>`;
const frown = (x, y) => `<path d="M ${x - 14} ${y + 8} Q ${x} ${y - 6} ${x + 14} ${y + 8}" stroke="#263238" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const shine = (x, y, rx, ry, rot = -24) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".38" transform="rotate(${rot} ${x} ${y})"/>`;

export function pipArt() {
  return `<svg viewBox="0 0 240 230" width="248" height="238" role="img" aria-label="Pip the post bee">
    <ellipse cx="66" cy="60" rx="56" ry="27" fill="#dff6ff" opacity=".92" transform="rotate(-28 66 60)"/>
    <ellipse cx="180" cy="54" rx="52" ry="25" fill="#dff6ff" opacity=".88" transform="rotate(24 180 54)"/>
    <path d="M30 78 Q66 58 104 44 M142 42 Q182 52 214 70" stroke="#9fd8f2" stroke-width="4" fill="none"/>
    <path d="M104 34 Q92 6 70 8" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M140 34 Q152 6 174 10" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="68" cy="9" r="10" fill="#ff5d8f" stroke="#c2185b" stroke-width="3"/><circle cx="176" cy="11" r="10" fill="#ff5d8f" stroke="#c2185b" stroke-width="3"/>
    <ellipse cx="122" cy="128" rx="73" ry="83" fill="#ffd93b" stroke="#d99a06" stroke-width="5"/>
    <path d="M55 106 Q122 128 189 106 L189 140 Q122 162 55 140 Z" fill="#37474f"/>
    <path d="M63 167 Q122 186 181 167 L172 197 Q122 212 72 197 Z" fill="#37474f"/>
    ${shine(88, 66, 26, 12)}
    <circle cx="96" cy="78" r="18" fill="#fff"/><circle cx="150" cy="78" r="18" fill="#fff"/>
    ${eye(98, 80, 8)}${eye(152, 80, 8)}
    <circle cx="70" cy="103" r="12" fill="#ffb3c1"/><circle cx="176" cy="103" r="12" fill="#ffb3c1"/>
    <path d="M105 100 Q123 118 141 100" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M50 126 Q122 152 194 122 L198 146 Q122 178 46 150 Z" fill="#e23b3b" stroke="#b71c1c" stroke-width="3"/>
    <path d="M64 134 L74 152 M96 142 L106 160 M130 144 L140 160" stroke="#ffd93b" stroke-width="6" stroke-linecap="round"/>
    <path d="M176 140 L208 198 L182 207 L160 152 Z" fill="#c62828"/>
    <path d="M182 168 L196 174 M188 186 L202 192" stroke="#ffd93b" stroke-width="5" stroke-linecap="round"/>
    <rect x="148" y="156" width="70" height="56" rx="10" fill="#a9713a" stroke="#7a4d1e" stroke-width="4" transform="rotate(8 183 184)"/>
    <rect x="157" y="165" width="52" height="36" rx="5" fill="#fff8e1" transform="rotate(8 183 184)"/>
    <path d="M159 167 L183 187 L207 167" stroke="#e8b93b" stroke-width="5" fill="none" transform="rotate(8 183 184)"/>
    <circle cx="183" cy="194" r="9" fill="#ffd93b" stroke="#e07b00" stroke-width="3"/>
    <path d="M56 152 Q26 170 22 196" stroke="#37474f" stroke-width="12" fill="none" stroke-linecap="round"/>
    <ellipse cx="90" cy="218" rx="18" ry="9" fill="#37474f"/><ellipse cx="154" cy="218" rx="18" ry="9" fill="#37474f"/>
  </svg>`;
}

const ART = {
  beetle: () => `<svg viewBox="0 0 240 230" width="244" height="234">
    <path d="M104 36 Q88 4 56 2 M136 36 Q152 4 184 2" stroke="#263238" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="54" cy="4" r="8" fill="#5e35b1"/><circle cx="186" cy="4" r="8" fill="#5e35b1"/>
    <path d="M120 14 L100 60 L140 60 Z" fill="#8e6cc8" stroke="#5e35b1" stroke-width="4"/>
    <path d="M52 176 L14 202 L34 210 M188 176 L226 202 L206 210 M66 200 L44 224 M174 200 L196 224" stroke="#263238" stroke-width="11" fill="none" stroke-linecap="round"/>
    <ellipse cx="120" cy="134" rx="88" ry="82" fill="#7e57c2" stroke="#4a2a8a" stroke-width="6"/>
    <path d="M120 54 L120 214" stroke="#4a2a8a" stroke-width="7"/>
    <path d="M40 104 Q120 132 200 104 L200 140 Q120 168 40 140 Z" fill="#9575cd"/>
    <path d="M52 164 Q120 188 188 164 L180 192 Q120 212 60 192 Z" fill="#9575cd" opacity=".8"/>
    <circle cx="72" cy="92" r="11" fill="#b39ddb"/><circle cx="168" cy="92" r="11" fill="#b39ddb"/>
    <circle cx="82" cy="180" r="9" fill="#b39ddb"/><circle cx="158" cy="180" r="9" fill="#b39ddb"/><circle cx="120" cy="196" r="8" fill="#d1c4e9"/>
    ${shine(80, 76, 30, 13)}
    ${eye(92, 84, 9)}${eye(148, 84, 9)}${brow(92, 64, 1)}${brow(148, 64, -1)}${frown(120, 114)}
    <path d="M96 126 Q84 140 70 140 M144 126 Q156 140 170 140" stroke="#263238" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`,
  wasp: () => `<svg viewBox="0 0 240 230" width="240" height="230">
    <ellipse cx="58" cy="50" rx="60" ry="25" fill="#dff6ff" opacity=".92" transform="rotate(-30 58 50)"/>
    <ellipse cx="186" cy="46" rx="54" ry="23" fill="#dff6ff" opacity=".88" transform="rotate(26 186 46)"/>
    <path d="M14 66 Q58 44 104 36 M138 34 Q188 42 228 62" stroke="#9fd8f2" stroke-width="4" fill="none"/>
    <path d="M104 40 Q94 10 70 10 M138 40 Q148 10 172 12" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="68" cy="11" r="8" fill="#37474f"/><circle cx="174" cy="13" r="8" fill="#37474f"/>
    <path d="M72 150 Q38 168 30 198 M168 150 Q202 168 210 198 M86 176 Q64 196 60 218 M154 176 Q176 196 180 218" stroke="#37474f" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse cx="120" cy="124" rx="60" ry="86" fill="#ff8a3d" stroke="#c2510a" stroke-width="6"/>
    <path d="M64 100 Q120 120 176 100 L176 130 Q120 150 64 130 Z" fill="#37474f"/>
    <path d="M72 152 Q120 170 168 152 L160 182 Q120 196 80 182 Z" fill="#37474f"/>
    ${shine(94, 62, 22, 10)}
    <path d="M120 206 L102 230 L138 230 Z" fill="#263238"/>
    <path d="M112 214 L128 214" stroke="#90a4ae" stroke-width="4"/>
    ${eye(98, 74, 9)}${eye(144, 74, 9)}${brow(98, 54, 1)}${brow(144, 54, -1)}${frown(121, 98)}
    <circle cx="76" cy="92" r="9" fill="#ffb74d"/><circle cx="166" cy="92" r="9" fill="#ffb74d"/></svg>`,
  snail: () => `<svg viewBox="0 0 240 230" width="244" height="234">
    <ellipse cx="128" cy="198" rx="106" ry="28" fill="#8fd0a8" stroke="#4c9a6c" stroke-width="4"/>
    <circle cx="104" cy="118" r="84" fill="#ff8a65" stroke="#d84315" stroke-width="6"/>
    <circle cx="104" cy="118" r="60" fill="#ffb74d"/><circle cx="104" cy="118" r="38" fill="#ff8a65"/><circle cx="104" cy="118" r="18" fill="#ffe0b2"/>
    <path d="M104 34 A84 84 0 0 1 188 118 M104 58 A60 60 0 0 1 164 118" stroke="#d84315" stroke-width="5" fill="none" opacity=".6"/>
    ${shine(66, 66, 26, 12)}
    <path d="M196 196 Q218 128 202 82" stroke="#8fd0a8" stroke-width="36" fill="none" stroke-linecap="round"/>
    <path d="M192 84 Q178 42 154 38 M208 80 Q212 38 234 30" stroke="#5da87c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="152" cy="38" r="14" fill="#c8f2d8" stroke="#4c9a6c" stroke-width="3"/>${eye(152, 38, 6)}
    <circle cx="236" cy="30" r="14" fill="#c8f2d8" stroke="#4c9a6c" stroke-width="3"/>${eye(236, 30, 6)}
    ${frown(202, 108)}
    <circle cx="186" cy="94" r="8" fill="#b9e7c9"/>
    <path d="M56 58 Q36 38 50 20 M152 50 Q168 28 158 12" stroke="#7cb342" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="18" r="11" fill="#aed581" stroke="#558b2f" stroke-width="3"/><circle cx="158" cy="10" r="11" fill="#aed581" stroke="#558b2f" stroke-width="3"/></svg>`,
  ant: () => `<svg viewBox="0 0 240 230" width="238" height="228">
    <path d="M118 168 L92 216 M146 166 L146 218 M64 196 L40 224 M94 198 L84 226" stroke="#4e342e" stroke-width="11" stroke-linecap="round"/>
    <circle cx="68" cy="150" r="54" fill="#a1887f" stroke="#5d4037" stroke-width="5"/>
    <path d="M34 122 Q68 140 102 122 M28 152 Q68 170 108 152" stroke="#6d4c41" stroke-width="6" fill="none"/>
    <circle cx="138" cy="132" r="41" fill="#8d6e63" stroke="#5d4037" stroke-width="5"/>
    <circle cx="194" cy="104" r="44" fill="#a1887f" stroke="#5d4037" stroke-width="5"/>
    ${shine(52, 116, 22, 10)}${shine(180, 78, 16, 8)}
    <path d="M184 64 Q174 28 146 24 M208 62 Q216 26 240 22" stroke="#4e342e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="144" cy="24" r="9" fill="#6d4c41"/><circle cx="240" cy="22" r="9" fill="#6d4c41"/>
    ${eye(184, 96, 8)}${eye(214, 94, 8)}${brow(184, 78, 1)}${brow(214, 76, -1)}
    <path d="M188 126 Q200 114 214 126" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M40 118 L12 88 M54 102 L34 62" stroke="#7cb342" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="28" cy="72" rx="22" ry="13" fill="#aed581" stroke="#558b2f" stroke-width="3" transform="rotate(-40 28 72)"/></svg>`,
  frog: () => `<svg viewBox="0 0 240 230" width="244" height="234">
    <ellipse cx="120" cy="152" rx="94" ry="68" fill="#66bb6a" stroke="#2e7d32" stroke-width="6"/>
    <ellipse cx="120" cy="176" rx="58" ry="42" fill="#dcedc8"/>
    <circle cx="72" cy="86" r="27" fill="#66bb6a" stroke="#2e7d32" stroke-width="4"/><circle cx="168" cy="86" r="27" fill="#66bb6a" stroke="#2e7d32" stroke-width="4"/>
    <circle cx="72" cy="84" r="18" fill="#fff"/><circle cx="168" cy="84" r="18" fill="#fff"/>
    ${eye(72, 86, 8)}${eye(168, 86, 8)}
    <path d="M50 60 L94 74 M190 60 L146 74" stroke="#2e7d32" stroke-width="9" stroke-linecap="round"/>
    <path d="M76 142 Q120 122 164 142" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="130" r="13" fill="#a5d6a7"/><circle cx="190" cy="130" r="13" fill="#a5d6a7"/>
    <circle cx="94" cy="106" r="8" fill="#43a047"/><circle cx="148" cy="102" r="7" fill="#43a047"/><circle cx="120" cy="118" r="6" fill="#43a047"/>
    ${shine(76, 104, 24, 11)}
    <ellipse cx="42" cy="210" rx="32" ry="13" fill="#43a047"/><ellipse cx="198" cy="210" rx="32" ry="13" fill="#43a047"/>
    <path d="M90 52 Q120 28 150 52 Q120 68 90 52Z" fill="#81c784" stroke="#2e7d32" stroke-width="3"/></svg>`,
  mite: () => `<svg viewBox="0 0 240 230" width="240" height="230">
    <path d="M50 190 L20 218 M190 190 L220 218 M84 208 L70 228 M156 208 L170 228" stroke="#7f1010" stroke-width="11" stroke-linecap="round"/>
    <circle cx="120" cy="130" r="86" fill="#e53935" stroke="#8e1414" stroke-width="6"/>
    <path d="M50 92 Q36 56 62 40 M190 92 Q204 56 178 40 M120 46 Q120 18 142 8 M72 62 Q58 34 78 22 M168 62 Q182 34 162 22" stroke="#b71c1c" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${shine(82, 76, 28, 13)}
    <circle cx="82" cy="104" r="16" fill="#fff"/><circle cx="158" cy="104" r="16" fill="#fff"/>
    ${eye(84, 106, 8)}${eye(156, 106, 8)}${brow(82, 82, 1)}${brow(158, 82, -1)}${frown(120, 150)}
    <circle cx="64" cy="142" r="14" fill="#ef9a9a"/><circle cx="176" cy="142" r="14" fill="#ef9a9a"/>
    <circle cx="120" cy="182" r="9" fill="#ef9a9a"/><circle cx="84" cy="196" r="7" fill="#ef9a9a"/><circle cx="156" cy="196" r="7" fill="#ef9a9a"/></svg>`,
  mantis: () => `<svg viewBox="0 0 240 230" width="246" height="236">
    <ellipse cx="120" cy="160" rx="45" ry="64" fill="#7cb342" stroke="#33691e" stroke-width="5"/>
    <path d="M84 140 Q120 154 156 140 M86 172 Q120 186 154 172" stroke="#558b2f" stroke-width="6" fill="none"/>
    <path d="M120 98 L74 38 L166 38 Z" fill="#9ccc65" stroke="#33691e" stroke-width="5"/>
    ${eye(98, 62, 10)}${eye(144, 62, 10)}${brow(98, 42, 1)}${brow(144, 42, -1)}
    <path d="M104 90 Q121 79 138 90" stroke="#263238" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M96 38 Q84 6 56 4 M146 38 Q158 6 186 6" stroke="#558b2f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M84 130 Q32 120 20 64 L48 57 Q56 98 92 105 Z" fill="#8bc34a" stroke="#33691e" stroke-width="4"/>
    <path d="M156 130 Q208 120 220 64 L192 57 Q184 98 148 105 Z" fill="#8bc34a" stroke="#33691e" stroke-width="4"/>
    <path d="M20 64 L6 36 M220 64 L234 36" stroke="#558b2f" stroke-width="9" stroke-linecap="round"/>
    <path d="M92 208 L68 230 M148 208 L172 230" stroke="#558b2f" stroke-width="10" stroke-linecap="round"/>
    <path d="M90 20 L103 4 L118 18 L132 2 L146 20 L141 33 L95 33 Z" fill="#ffd93b" stroke="#e07b00" stroke-width="3"/></svg>`,
  toad: () => `<svg viewBox="0 0 240 230" width="250" height="240">
    <ellipse cx="120" cy="154" rx="102" ry="70" fill="#8d7b4f" stroke="#4e3f22" stroke-width="6"/>
    <ellipse cx="120" cy="180" rx="62" ry="42" fill="#d7c9a3"/>
    <circle cx="66" cy="88" r="29" fill="#8d7b4f" stroke="#4e3f22" stroke-width="4"/><circle cx="174" cy="88" r="29" fill="#8d7b4f" stroke="#4e3f22" stroke-width="4"/>
    <circle cx="66" cy="86" r="19" fill="#fff8e1"/><circle cx="174" cy="86" r="19" fill="#fff8e1"/>
    ${eye(66, 88, 9)}${eye(174, 88, 9)}
    <path d="M38 58 L94 76 M202 58 L146 76" stroke="#5d4c2a" stroke-width="10" stroke-linecap="round"/>
    <path d="M68 148 Q120 126 172 148" stroke="#263238" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="112" r="11" fill="#a08c5a"/><circle cx="152" cy="108" r="9" fill="#a08c5a"/><circle cx="120" cy="96" r="8" fill="#a08c5a"/>
    <circle cx="52" cy="140" r="9" fill="#a08c5a"/><circle cx="190" cy="140" r="9" fill="#a08c5a"/>
    ${shine(72, 104, 26, 12)}
    <path d="M82 42 L97 20 L114 40 L130 18 L146 42 L139 57 L89 57 Z" fill="#ffd93b" stroke="#e07b00" stroke-width="3"/>
    <ellipse cx="34" cy="214" rx="34" ry="13" fill="#6d5c36"/><ellipse cx="206" cy="214" rx="34" ry="13" fill="#6d5c36"/></svg>`,
  frostmoth: () => `<svg viewBox="0 0 320 280" width="314" height="275">
    <path d="M158 96 Q36 2 12 70 Q-4 144 96 162 Q38 184 66 236 Q98 280 158 204 Z" fill="#bfe6ff" stroke="#2f6f9f" stroke-width="7"/>
    <path d="M162 96 Q284 2 308 70 Q324 144 224 162 Q282 184 254 236 Q222 280 162 204 Z" fill="#bfe6ff" stroke="#2f6f9f" stroke-width="7"/>
    <path d="M150 110 Q84 62 40 76 M170 110 Q236 62 280 76 M148 160 Q92 168 66 204 M172 160 Q228 168 254 204" stroke="#7fc4ea" stroke-width="5" fill="none"/>
    <circle cx="74" cy="104" r="23" fill="#e8f7ff" stroke="#7fc4ea" stroke-width="4"/><circle cx="246" cy="104" r="23" fill="#e8f7ff" stroke="#7fc4ea" stroke-width="4"/>
    <circle cx="74" cy="104" r="10" fill="#5aa7d6"/><circle cx="246" cy="104" r="10" fill="#5aa7d6"/>
    <circle cx="100" cy="202" r="16" fill="#e8f7ff" stroke="#7fc4ea" stroke-width="4"/><circle cx="220" cy="202" r="16" fill="#e8f7ff" stroke="#7fc4ea" stroke-width="4"/>
    <path d="M44 150 L56 122 L68 150 L56 172 Z M252 150 L264 122 L276 150 L264 172 Z" fill="#dff3ff" stroke="#5aa7d6" stroke-width="3"/>
    <text x="46" y="66" font-size="34" fill="#fff">❄</text><text x="238" y="60" font-size="34" fill="#fff">❄</text>
    <text x="112" y="238" font-size="26" fill="#e8f7ff">❄</text><text x="186" y="238" font-size="26" fill="#e8f7ff">❄</text>
    <ellipse cx="160" cy="162" rx="49" ry="88" fill="#eaf7ff" stroke="#2f6f9f" stroke-width="6"/>
    <path d="M114 162 Q160 180 206 162 L206 192 Q160 210 114 192 Z" fill="#a8d8f8"/>
    <path d="M124 212 Q160 226 196 212 L189 240 Q160 252 131 240 Z" fill="#a8d8f8"/>
    <path d="M118 128 Q160 104 202 128 Q186 146 160 142 Q134 146 118 128Z" fill="#fff" stroke="#a8d8f8" stroke-width="3"/>
    <path d="M140 70 Q118 26 84 20 M180 70 Q202 26 236 22" stroke="#2f6f9f" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M84 20 L72 2 L96 8 Z M236 22 L248 4 L224 10 Z" fill="#dff3ff" stroke="#5aa7d6" stroke-width="3"/>
    ${eye(141, 102, 10)}${eye(181, 102, 10)}
    <path d="M123 80 L156 92 M199 80 L166 92" stroke="#2f6f9f" stroke-width="8" stroke-linecap="round"/>
    <path d="M145 136 Q161 125 177 136" stroke="#2f6f9f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="121" cy="124" r="12" fill="#cfeaff"/><circle cx="201" cy="124" r="12" fill="#cfeaff"/>
    <path d="M130 50 L146 26 L161 48 L177 24 L190 50 L183 64 L137 64 Z" fill="#dff3ff" stroke="#2f6f9f" stroke-width="4"/>
    <circle cx="161" cy="54" r="6" fill="#5aa7d6"/></svg>`,
};
export function enemyArt(kind) { return (ART[kind] || ART.beetle)(); }
export function bellTowerArt() {
  return `<svg viewBox="0 0 200 260" width="170" height="221">
    <rect x="62" y="86" width="76" height="164" fill="#fff3d6" stroke="#d9a441" stroke-width="5"/>
    <path d="M48 92 L100 30 L152 92 Z" fill="#e07b00"/>
    <rect x="80" y="104" width="40" height="52" rx="18" fill="#8a5a00"/>
    <circle cx="100" cy="130" r="17" fill="#ffd93b" stroke="#e07b00" stroke-width="4"/>
    <rect x="88" y="196" width="24" height="54" rx="11" fill="#a9713a"/>
    <circle cx="100" cy="26" r="10" fill="#ffd93b"/></svg>`;
}
