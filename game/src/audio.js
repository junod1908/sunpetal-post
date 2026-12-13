// audio.js — tiny WebAudio synth: card snaps, hits, blocks, blooms, fanfares. No files.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function ensureCtx() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(); const amp = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
export const sfx = {
  card() { tone(520, 0.09, "triangle", 0.14, 880); },
  hit() { tone(180, 0.16, "square", 0.15, 70); tone(90, 0.2, "sine", 0.2, 45); },
  block() { tone(330, 0.14, "triangle", 0.16, 240); tone(660, 0.1, "sine", 0.08); },
  hurt() { tone(300, 0.2, "sawtooth", 0.12, 130); },
  bloom() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, "triangle", 0.16, null, i * 0.07)); },
  gold() { tone(988, 0.12, "sine", 0.14); tone(1318, 0.2, "sine", 0.14, null, 0.09); },
  heal() { tone(440, 0.25, "sine", 0.14, 660); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, "triangle", 0.17, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.15, null, i * 0.16)); },
  pick() { tone(700, 0.1, "triangle", 0.13, 990); },
};
