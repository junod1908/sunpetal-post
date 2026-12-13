// render-battle.js — the fight at a glance: Pip, grumpy foes with honest intent
// bubbles, the Bloom petals, energy orb, hand, piles and a big END TURN.
import { CARD_TYPES, TYPE_ICONS } from "./config.js";
import { intentLabel } from "./enemies-data.js";
import { TONIC_BY_ID } from "./relics-data.js";
import { pipArt, enemyArt } from "./characters.js";
import { cardHtml, esc } from "./render-cards.js";
import { canPlay } from "./battle.js";
import { enemyX, incomingDamage, PIP_X, previewEnemyHit } from "./effects.js";

function statusChips(fighter, isPip, battle) {
  const chips = [];
  const block = isPip ? battle.block : fighter.block;
  const str = isPip ? battle.str : fighter.str;
  const weak = isPip ? battle.weak : fighter.weak;
  const vuln = isPip ? battle.vuln : fighter.vuln;
  if (block > 0) chips.push(`<span class="status-chip block">🛡 Block ${block}</span>`);
  if (str > 0) chips.push(`<span class="status-chip str">💪 +${str} Strength</span>`);
  if (weak > 0) chips.push(`<span class="status-chip weak">🍯 Weak ${weak}</span>`);
  if (vuln > 0) chips.push(`<span class="status-chip vuln">🎯 Vulnerable ${vuln}</span>`);
  if (!isPip && fighter.poison > 0) chips.push(`<span class="status-chip poison">☠ Poison ${fighter.poison}</span>`);
  if (!isPip && fighter.burn > 0) chips.push(`<span class="status-chip burn">🔥 Burn ${fighter.burn}</span>`);
  return `<div class="status-row">${chips.join("")}</div>`;
}
function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(1, hp / maxHp));
  return `<div class="hpbar"><div class="fill" style="transform:scaleX(${pct})"></div><div class="hptext">❤️ ${hp} / ${maxHp}</div></div>`;
}
function fxClass(fx, fxAt) {
  return fx && Date.now() - fxAt < 450 ? ` ${fx}` : "";
}
export function battleHtml(state) {
  const b = state.battle;
  const incoming = incomingDamage(state);
  const pip = `<div class="fighter pip${fxClass(b.pipFx, b.pipFxAt)}" style="left:${PIP_X - 125}px">
    <div class="art">${pipArt()}</div><div class="shadow"></div>
    <div class="nameplate"><div class="fname">🐝 PIP <span class="you">— YOU</span></div>${hpBar(state.hp, state.maxHp)}${statusChips(null, true, b)}</div>
  </div>`;
  const foes = b.enemies.map((enemy, i) => {
    const x = enemyX(i, b.enemies.length);
    const dead = enemy.hp <= 0;
    const targeted = i === b.targetIdx && !dead;
    return `<div class="fighter enemy${enemy.boss ? " boss" : ""}${targeted ? " targeted" : ""}${dead ? " dead" : ""}${fxClass(enemy.fx, enemy.fxAt)}"
      style="left:${x - 125}px" data-action="target-enemy" data-index="${i}" title="${esc(enemy.name)} — ${esc(enemy.blurb)}">
      ${dead ? "" : `<div class="intent ${enemy.intent.kind}">${intentLabel(enemy.intent, previewEnemyHit(state, enemy))}</div>`}
      <div class="art">${enemyArt(enemy.art)}</div><div class="shadow"></div>
      <div class="nameplate"><div class="fname">${enemy.boss ? "🦋 " : enemy.elite ? "👑 " : ""}${esc(enemy.name.toUpperCase())}${targeted ? " 🎯" : ""}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}${statusChips(enemy, false, b)}</div>
    </div>`;
  }).join("");
  const petals = CARD_TYPES.map((type) => {
    const lit = b.typesPlayed.includes(type);
    return `<span class="petal ${lit ? `lit-${type}` : ""}">${TYPE_ICONS[type]} ${type}${lit ? " ✓" : ""}</span>`;
  }).join("");
  const hand = b.hand.map((inst, i) => cardHtml(inst, {
    attrs: `data-action="play-card" data-index="${i}"`,
    hotkey: i + 1, playable: canPlay(state, i),
  })).join("");
  const tonics = state.tonics.map((id, i) => id
    ? `<button class="tonic" data-action="use-tonic" data-index="${i}" title="${esc(TONIC_BY_ID[id].name)} — ${esc(TONIC_BY_ID[id].text)}">${TONIC_BY_ID[id].icon}</button>`
    : `<button class="tonic empty" disabled>empty</button>`).join("");
  const charging = b.enemies.find((e) => e.hp > 0 && e.intent.kind === "charge");
  const hint = b.busy
    ? `🌙 Enemy turn — watch the bubbles come true…`
    : charging
      ? `⚠️ <b>${esc(charging.name)}</b> is charging a <b>${previewEnemyHit(state, charging)}-damage</b> hit for next turn — burst it down or stack Block!`
      : incoming > 0
      ? `Play cards, then <b>END TURN</b> — block the incoming <b>${incoming} damage</b>! ${b.bloomed ? "🌸 Bloomed — Relay pays off!" : "🌸 Bloom finisher = bonus"}`
      : `No hit coming — go all-out, then <b>END TURN</b>. ${b.bloomed ? "🌸 Bloomed — Relay pays off!" : "🌸 Bloom finisher = bonus"}`;
  return `
  <div id="field">${pip}${state.banner ? "" : '<div class="vs-badge">⚔ VS ⚔</div>'}${foes}</div>
  <div id="hint">${hint}</div>
  <div id="handzone">
    <div id="bloom"><div class="bloom-title">🌸 BLOOM CHAIN ${b.typesPlayed.length}/3</div><div class="petals">${petals}</div></div>
    <div id="energy-orb"><div class="num">${b.energy}/${b.maxEnergy}</div><div class="lbl">⚡ ENERGY</div></div>
    <div id="tonics">${tonics}</div>
    <div id="hand">${hand || '<div style="font-weight:900;font-size:20px;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.5);padding-bottom:80px">Hand empty — END TURN ↻</div>'}</div>
    <div id="piles">
      <button id="endturn" data-action="end-turn" ${b.busy || b.over ? "disabled" : ""}>END TURN ▶<small>press E — enemies act next</small></button>
      <div class="pile-row">
        <div class="pile"><div class="pnum">🂠 ${b.drawPile.length}</div><div class="plbl">DECK / DRAW</div></div>
        <div class="pile discard"><div class="pnum">${b.discard.length}</div><div class="plbl">DISCARD</div></div>
        <div class="pile exhaust"><div class="pnum">${b.exhaust.length}</div><div class="plbl">EXHAUST</div></div>
      </div>
    </div>
  </div>`;
}
