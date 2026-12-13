// characters.js — hand-drawn SVG portraits: Pip the post-bee and the grumpy garden.
const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#263238"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
const brow = (x, y, flip = 1) => `<path d="M ${x - 14 * flip} ${y - 8} L ${x + 12 * flip} ${y + 4}" stroke="#263238" stroke-width="6" stroke-linecap="round"/>`;
const frown = (x, y) => `<path d="M ${x - 14} ${y + 8} Q ${x} ${y - 6} ${x + 14} ${y + 8}" stroke="#263238" stroke-width="5" fill="none" stroke-linecap="round"/>`;

export function pipArt() {
  return `<svg viewBox="0 0 240 230" width="235" height="225" role="img" aria-label="Pip the post bee">
    <ellipse cx="70" cy="62" rx="52" ry="26" fill="#dff6ff" opacity=".9" transform="rotate(-28 70 62)"/>
    <ellipse cx="176" cy="56" rx="48" ry="24" fill="#dff6ff" opacity=".85" transform="rotate(24 176 56)"/>
    <path d="M104 34 Q92 6 70 8" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M140 34 Q152 6 174 10" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="68" cy="9" r="9" fill="#ff5d8f"/><circle cx="176" cy="11" r="9" fill="#ff5d8f"/>
    <ellipse cx="122" cy="128" rx="72" ry="82" fill="#ffd93b"/>
    <path d="M56 108 Q122 128 188 108 L188 140 Q122 160 56 140 Z" fill="#37474f"/>
    <path d="M64 168 Q122 186 180 168 L172 196 Q122 210 72 196 Z" fill="#37474f"/>
    <circle cx="96" cy="78" r="17" fill="#fff"/><circle cx="150" cy="78" r="17" fill="#fff"/>
    ${eye(98, 80, 8)}${eye(152, 80, 8)}
    <circle cx="72" cy="102" r="11" fill="#ffb3c1"/><circle cx="174" cy="102" r="11" fill="#ffb3c1"/>
    <path d="M106 100 Q123 116 140 100" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M52 128 Q122 152 192 124 L196 146 Q122 176 48 150 Z" fill="#e23b3b"/>
    <path d="M176 140 L206 196 L182 204 L162 152 Z" fill="#c62828"/>
    <rect x="150" y="158" width="66" height="52" rx="10" fill="#a9713a" transform="rotate(8 183 184)"/>
    <rect x="158" y="166" width="50" height="34" rx="5" fill="#fff8e1" transform="rotate(8 183 184)"/>
    <path d="M160 168 L183 186 L206 168" stroke="#e8b93b" stroke-width="5" fill="none" transform="rotate(8 183 184)"/>
    <circle cx="183" cy="192" r="8" fill="#ffd93b" stroke="#e07b00" stroke-width="3"/>
    <path d="M58 150 Q30 168 26 192" stroke="#37474f" stroke-width="11" fill="none" stroke-linecap="round"/>
    <ellipse cx="92" cy="216" rx="17" ry="9" fill="#37474f"/><ellipse cx="152" cy="216" rx="17" ry="9" fill="#37474f"/>
  </svg>`;
}

const ART = {
  beetle: () => `<svg viewBox="0 0 240 230" width="230" height="220">
    <path d="M120 30 Q112 2 84 4 M120 30 Q128 2 156 4" stroke="#263238" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M120 18 L104 58 L136 58 Z" fill="#8e6cc8"/>
    <ellipse cx="120" cy="132" rx="86" ry="80" fill="#7e57c2"/>
    <path d="M120 56 L120 208" stroke="#5e35b1" stroke-width="7"/>
    <path d="M44 110 Q120 138 196 110 L196 150 Q120 178 44 150 Z" fill="#9575cd"/>
    <circle cx="76" cy="96" r="10" fill="#b39ddb"/><circle cx="164" cy="96" r="10" fill="#b39ddb"/><circle cx="120" cy="178" r="12" fill="#b39ddb"/>
    ${eye(92, 84, 9)}${eye(148, 84, 9)}${brow(92, 66, 1)}${brow(148, 66, -1)}${frown(120, 112)}
    <path d="M44 168 L16 196 M196 168 L224 196 M58 198 L40 220 M182 198 L200 220" stroke="#263238" stroke-width="10" stroke-linecap="round"/></svg>`,
  wasp: () => `<svg viewBox="0 0 240 230" width="225" height="216">
    <ellipse cx="62" cy="52" rx="56" ry="24" fill="#dff6ff" opacity=".9" transform="rotate(-30 62 52)"/>
    <ellipse cx="182" cy="48" rx="50" ry="22" fill="#dff6ff" opacity=".85" transform="rotate(26 182 48)"/>
    <ellipse cx="120" cy="122" rx="58" ry="84" fill="#ff8a3d"/>
    <path d="M66 104 Q120 122 174 104 L174 132 Q120 150 66 132 Z" fill="#37474f"/>
    <path d="M74 156 Q120 172 166 156 L158 184 Q120 196 82 184 Z" fill="#37474f"/>
    <path d="M120 204 L106 230 L134 230 Z" fill="#263238"/>
    ${eye(98, 74, 9)}${eye(144, 74, 9)}${brow(98, 56, 1)}${brow(144, 56, -1)}${frown(121, 98)}
    <path d="M104 40 Q94 12 72 12 M138 40 Q148 12 170 14" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M66 140 Q34 156 28 184 M174 140 Q206 156 212 184" stroke="#37474f" stroke-width="10" fill="none" stroke-linecap="round"/></svg>`,
  snail: () => `<svg viewBox="0 0 240 230" width="235" height="225">
    <ellipse cx="128" cy="196" rx="104" ry="28" fill="#8fd0a8"/>
    <circle cx="104" cy="118" r="82" fill="#ff8a65"/>
    <circle cx="104" cy="118" r="58" fill="#ffb74d"/><circle cx="104" cy="118" r="36" fill="#ff8a65"/><circle cx="104" cy="118" r="17" fill="#ffe0b2"/>
    <path d="M196 196 Q216 130 202 84" stroke="#8fd0a8" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M192 84 Q178 44 156 40 M206 80 Q210 40 232 32" stroke="#5da87c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="154" cy="40" r="13" fill="#c8f2d8"/>${eye(154, 40, 6)}
    <circle cx="234" cy="32" r="13" fill="#c8f2d8"/>${eye(234, 32, 6)}
    ${frown(202, 108)}
    <path d="M60 60 Q40 40 52 24 M150 52 Q166 30 156 14" stroke="#7cb342" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="22" r="10" fill="#aed581"/><circle cx="156" cy="12" r="10" fill="#aed581"/></svg>`,
  ant: () => `<svg viewBox="0 0 240 230" width="220" height="211">
    <circle cx="70" cy="150" r="52" fill="#a1887f"/><circle cx="138" cy="132" r="40" fill="#8d6e63"/><circle cx="192" cy="104" r="42" fill="#a1887f"/>
    <path d="M182 66 Q172 30 146 26 M204 64 Q212 28 236 24" stroke="#4e342e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="144" cy="26" r="9" fill="#6d4c41"/><circle cx="238" cy="24" r="9" fill="#6d4c41"/>
    ${eye(182, 96, 8)}${eye(212, 94, 8)}${brow(182, 80, 1)}${brow(212, 78, -1)}
    <path d="M186 124 Q198 114 212 124" stroke="#263238" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M120 168 L96 214 M146 166 L146 216 M66 194 L44 222 M92 196 L84 224" stroke="#4e342e" stroke-width="10" stroke-linecap="round"/>
    <path d="M40 120 L14 92 M52 104 L34 66" stroke="#7cb342" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="30" cy="76" rx="20" ry="12" fill="#aed581" transform="rotate(-40 30 76)"/></svg>`,
  frog: () => `<svg viewBox="0 0 240 230" width="232" height="222">
    <ellipse cx="120" cy="150" rx="92" ry="66" fill="#66bb6a"/>
    <ellipse cx="120" cy="172" rx="56" ry="40" fill="#dcedc8"/>
    <circle cx="72" cy="86" r="26" fill="#66bb6a"/><circle cx="168" cy="86" r="26" fill="#66bb6a"/>
    <circle cx="72" cy="84" r="17" fill="#fff"/><circle cx="168" cy="84" r="17" fill="#fff"/>
    ${eye(72, 86, 8)}${eye(168, 86, 8)}
    <path d="M52 62 L92 74 M188 62 L148 74" stroke="#2e7d32" stroke-width="8" stroke-linecap="round"/>
    <path d="M78 140 Q120 122 162 140" stroke="#263238" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="128" r="12" fill="#a5d6a7"/><circle cx="188" cy="128" r="12" fill="#a5d6a7"/>
    <circle cx="96" cy="106" r="7" fill="#43a047"/><circle cx="146" cy="102" r="6" fill="#43a047"/>
    <ellipse cx="44" cy="208" rx="30" ry="13" fill="#43a047"/><ellipse cx="196" cy="208" rx="30" ry="13" fill="#43a047"/>
    <path d="M92 52 Q120 30 148 52 Q120 66 92 52Z" fill="#81c784"/></svg>`,
  mite: () => `<svg viewBox="0 0 240 230" width="222" height="213">
    <circle cx="120" cy="130" r="84" fill="#e53935"/>
    <path d="M52 92 Q40 60 62 44 M188 92 Q200 60 178 44 M120 48 Q120 22 140 12" stroke="#b71c1c" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="82" cy="104" r="15" fill="#fff"/><circle cx="158" cy="104" r="15" fill="#fff"/>
    ${eye(84, 106, 8)}${eye(156, 106, 8)}${brow(82, 84, 1)}${brow(158, 84, -1)}${frown(120, 148)}
    <circle cx="66" cy="140" r="13" fill="#ef9a9a"/><circle cx="174" cy="140" r="13" fill="#ef9a9a"/>
    <path d="M48 186 L22 214 M192 186 L218 214 M84 206 L72 226 M156 206 L168 226" stroke="#7f1010" stroke-width="10" stroke-linecap="round"/></svg>`,
  mantis: () => `<svg viewBox="0 0 240 230" width="235" height="225">
    <ellipse cx="120" cy="158" rx="44" ry="62" fill="#7cb342"/>
    <path d="M120 96 L76 40 L164 40 Z" fill="#9ccc65"/>
    ${eye(98, 62, 10)}${eye(144, 62, 10)}${brow(98, 44, 1)}${brow(144, 44, -1)}
    <path d="M104 88 Q121 78 138 88" stroke="#263238" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M96 40 Q84 8 58 6 M146 40 Q158 8 184 8" stroke="#558b2f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M84 128 Q34 118 22 66 L48 60 Q56 98 92 104 Z" fill="#8bc34a"/>
    <path d="M156 128 Q206 118 218 66 L192 60 Q184 98 148 104 Z" fill="#8bc34a"/>
    <path d="M22 66 L8 40 M218 66 L232 40" stroke="#558b2f" stroke-width="9" stroke-linecap="round"/>
    <path d="M92 206 L70 228 M148 206 L170 228" stroke="#558b2f" stroke-width="10" stroke-linecap="round"/>
    <path d="M92 22 L104 6 L118 20 L132 4 L144 22 L140 34 L96 34 Z" fill="#ffd93b" stroke="#e07b00" stroke-width="3"/></svg>`,
  toad: () => `<svg viewBox="0 0 240 230" width="240" height="230">
    <ellipse cx="120" cy="152" rx="100" ry="68" fill="#8d7b4f"/>
    <ellipse cx="120" cy="176" rx="60" ry="40" fill="#d7c9a3"/>
    <circle cx="66" cy="88" r="28" fill="#8d7b4f"/><circle cx="174" cy="88" r="28" fill="#8d7b4f"/>
    <circle cx="66" cy="86" r="18" fill="#fff8e1"/><circle cx="174" cy="86" r="18" fill="#fff8e1"/>
    ${eye(66, 88, 9)}${eye(174, 88, 9)}
    <path d="M40 60 L92 76 M200 60 L148 76" stroke="#5d4c2a" stroke-width="9" stroke-linecap="round"/>
    <path d="M70 146 Q120 126 170 146" stroke="#263238" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="112" r="10" fill="#a08c5a"/><circle cx="152" cy="108" r="8" fill="#a08c5a"/><circle cx="120" cy="96" r="7" fill="#a08c5a"/>
    <path d="M84 44 L98 24 L114 42 L130 22 L144 44 L138 58 L90 58 Z" fill="#ffd93b" stroke="#e07b00" stroke-width="3"/>
    <ellipse cx="36" cy="212" rx="32" ry="13" fill="#6d5c36"/><ellipse cx="204" cy="212" rx="32" ry="13" fill="#6d5c36"/></svg>`,
  frostmoth: () => `<svg viewBox="0 0 300 260" width="292" height="253">
    <path d="M148 90 Q40 6 14 66 Q-2 132 92 148 Q40 168 66 216 Q96 256 148 190 Z" fill="#bfe6ff" stroke="#7fc4ea" stroke-width="5"/>
    <path d="M152 90 Q260 6 286 66 Q302 132 208 148 Q260 168 234 216 Q204 256 152 190 Z" fill="#bfe6ff" stroke="#7fc4ea" stroke-width="5"/>
    <circle cx="72" cy="96" r="20" fill="#e8f7ff"/><circle cx="228" cy="96" r="20" fill="#e8f7ff"/>
    <circle cx="96" cy="186" r="14" fill="#e8f7ff"/><circle cx="204" cy="186" r="14" fill="#e8f7ff"/>
    <text x="52" y="66" font-size="30" fill="#fff">❄</text><text x="222" y="60" font-size="30" fill="#fff">❄</text>
    <ellipse cx="150" cy="150" rx="46" ry="82" fill="#eaf7ff"/>
    <path d="M108 150 Q150 166 192 150 L192 178 Q150 194 108 178 Z" fill="#a8d8f8"/>
    <path d="M118 196 Q150 208 182 196 L176 220 Q150 230 124 220 Z" fill="#a8d8f8"/>
    <path d="M132 66 Q112 26 82 22 M168 66 Q188 26 218 24" stroke="#5aa7d6" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="22" r="11" fill="#dff3ff"/><circle cx="220" cy="24" r="11" fill="#dff3ff"/>
    ${eye(132, 96, 9)}${eye(170, 96, 9)}
    <path d="M116 76 L146 86 M186 76 L156 86" stroke="#2f6f9f" stroke-width="7" stroke-linecap="round"/>
    <path d="M136 128 Q151 118 166 128" stroke="#2f6f9f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="114" cy="116" r="11" fill="#cfeaff"/><circle cx="188" cy="116" r="11" fill="#cfeaff"/>
    <path d="M124 48 L138 28 L152 46 L166 26 L178 48 L172 60 L130 60 Z" fill="#dff3ff" stroke="#5aa7d6" stroke-width="3"/></svg>`,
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
