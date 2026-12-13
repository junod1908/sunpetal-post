// render-battle.js — the fight at a glance: Pip, grumpy foes with honest intent
// bubbles, the Bloom tracker previewing the named order you are building toward,
// the weather washing over the field, energy orb, hand, piles and a big END TURN.
import { CARD_TYPES, TYPE_ICONS } from "./config.js";
import { cardDef } from "./cards-data.js";
import { intentLabel } from "./enemies-data.js";
import { TONIC_BY_ID } from "./relics-data.js";
import { pipArt, enemyArt } from "./characters.js";
import { cardHtml, esc } from "./render-cards.js";
import { canPlay } from "./battle.js";
import { BLOOM_FINISHER_BONUSES, enemyX, incomingDamage, PIP_X, possibleBloomOrders } from "./effects.js";
import { previewEnemyHit } from "./intents.js";
import { weatherBlockCarries, weatherHasGust, weatherBloomDamageBonus } from "./weather.js";

function statusChips(fighter, isPip, battle) {
  const chips = [];
  const block = isPip ? battle.block : fighter.block;
  const str = isPip ? battle.str : fighter.str;
  const weak = isPip ? battle.weak : fighter.weak;
  const vuln = isPip ? battle.vuln : fighter.vuln;
  if (!isPip && fighter.boss) {
    chips.push(fighter.phase2
      ? `<span class="status-chip phase2">❄ PHASE 2 · hits +5</span>`
      : `<span class="status-chip phase">❄ PHASE 1 · shrieks at half HP</span>`);
  }
  if (isPip && battle.powerFrozen) chips.push(`<span class="status-chip phase2">❄ Powers frozen</span>`);
  if (isPip && battle.sunnyRefundUsed) chips.push(`<span class="status-chip str">☀ KO refund used</span>`);
  if (block > 0) chips.push(`<span class="status-chip block">🛡 Block ${block}${isPip && weatherBlockCarries(battle.weather) ? " · carries" : ""}</span>`);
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
// The tracker shows the sequence played so far (numbered), and previews the
// named Bloom(s) still reachable plus the finisher payoff — order is a plan
// you can read before you commit the third type, not a surprise afterwards.
function bloomTrackerHtml(state) {
  const b = state.battle;
  const petals = CARD_TYPES.map((type) => {
    const at = b.typesPlayed.indexOf(type);
    const lit = at >= 0;
    return `<span class="petal ${lit ? `lit-${type}` : ""}">${TYPE_ICONS[type]} ${type}${lit ? ` <b class="petal-num">${at + 1}</b>` : ""}</span>`;
  }).join("");
  let next;
  if (b.bloomed) {
    next = `<div class="bloom-next bloomed">🌸 ${esc(b.bloomOrderName || "Bloom")} Bloomed!</div>`;
  } else if (b.typesPlayed.length === 2) {
    const [{ finisher, order }] = possibleBloomOrders(b.typesPlayed);
    const fin = BLOOM_FINISHER_BONUSES[finisher];
    // The full total that will actually happen — base Bloom included, Frosty
    // and relic bonuses in — not just the order/finisher garnish on top.
    const frosty = weatherBloomDamageBonus(b.weather);
    const dmg = 6 + b.bloomBonus + frosty + (state.relics.includes("petal-crown") ? 4 : 0) + (fin.dmgAll || 0) + (order.dmgAll || 0);
    const block = 6 + (fin.block || 0) + (order.block || 0);
    const energy = 1 + (fin.energy || 0);
    const draw = (fin.draw || 0) + (order.draw || 0);
    const total = `${dmg} dmg ALL${frosty ? ` (❄+${frosty})` : ""} · +${block} Block · +${energy}⚡${draw ? ` · draw ${draw}` : ""}${order.heal ? ` · heal ${order.heal}` : ""}${order.dmgTarget ? ` · +${order.dmgTarget} target` : ""}${order.vulnAll ? ` · Vuln ALL` : ""}`;
    next = `<div class="bloom-next">Next <b>${finisher}</b> → ${order.icon} <b>${order.name}</b><small>${order.text} · finisher ${fin.text}</small><small class="bloom-total">Total: ${total}</small></div>`;
  } else if (b.typesPlayed.length === 1) {
    const options = possibleBloomOrders(b.typesPlayed);
    next = `<div class="bloom-next">Order matters!<small>${options.map((o) => `${o.order.icon} ${o.order.name}`).join(" or ")}</small></div>`;
  } else {
    next = `<div class="bloom-next">Strike+Skill+Power<small>6 named orders — order pays!</small></div>`;
  }
  return `<div id="bloom"><div class="bloom-title">🌸 BLOOM CHAIN ${b.typesPlayed.length}/3</div><div class="petals">${petals}</div>${next}</div>`;
}
export function battleHtml(state) {
  const b = state.battle;
  const incoming = incomingDamage(state);
  const pip = `<div class="fighter pip${fxClass(b.pipFx, b.pipFxAt)}" style="left:${PIP_X - 130}px">
    <div class="art">${pipArt()}</div><div class="shadow"></div>
    <div class="nameplate"><div class="fname">🐝 PIP <span class="you">— YOU</span></div>${hpBar(state.hp, state.maxHp)}${statusChips(null, true, b)}</div>
  </div>`;
  const foes = b.enemies.map((enemy, i) => {
    const x = enemyX(i, b.enemies.length);
    const dead = enemy.hp <= 0;
    const targeted = i === b.targetIdx && !dead;
    return `<div class="fighter enemy${enemy.boss ? " boss" : ""}${targeted ? " targeted" : ""}${dead ? " dead" : ""}${fxClass(enemy.fx, enemy.fxAt)}"
      style="left:${x - (enemy.boss ? 160 : 130)}px" data-action="target-enemy" data-index="${i}" title="${esc(enemy.name)} — ${esc(enemy.blurb)}">
      ${dead ? "" : `<div class="intent ${enemy.intent.kind}">${intentLabel(enemy.intent, previewEnemyHit(state, enemy), enemy.kind)}</div>`}
      <div class="art">${enemyArt(enemy.art)}</div><div class="shadow"></div>
      <div class="nameplate"><div class="fname">${enemy.boss ? "🦋 " : enemy.elite ? "👑 " : ""}${esc(enemy.name.toUpperCase())}${targeted ? " 🎯" : ""}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}${statusChips(enemy, false, b)}</div>
    </div>`;
  }).join("");
  const hand = b.hand.map((inst, i) => cardHtml(inst, {
    attrs: `data-action="play-card" data-index="${i}"`,
    cls: b.gustArmed ? "gust-target" : "",
    hotkey: i + 1, playable: b.gustArmed ? true : canPlay(state, i), weather: b.weather,
    frozen: b.powerFrozen && cardDef(inst).type === "Power",
  })).join("");
  const tonics = state.tonics.map((id, i) => id
    ? `<button class="tonic" data-action="use-tonic" data-index="${i}" title="${esc(TONIC_BY_ID[id].name)} — ${esc(TONIC_BY_ID[id].text)}">${TONIC_BY_ID[id].icon}</button>`
    : `<button class="tonic empty" disabled>empty</button>`).join("");
  const charging = b.enemies.find((e) => e.hp > 0 && e.intent.kind === "charge");
  const freezer = b.enemies.find((e) => e.hp > 0 && e.intent.kind === "freeze");
  const endArmed = !b.busy && b.endTurnArmedUntil > Date.now();
  const hint = b.busy
    ? `🌙 Enemy turn — watch the bubbles come true…`
    : endArmed
      ? `⚠️ <b>Energy left</b> and cards playable — <b>END TURN</b> again to confirm`
      : b.gustArmed
        ? `💨 <b>Gust armed</b> — click a card to discard it and draw 1`
        : b.powerFrozen
          ? `❄ <b>Power cards frozen</b> this turn — no Bloom. Improvise!`
          : charging
            ? `⚠️ <b>${esc(charging.name)}</b> charges <b>${previewEnemyHit(state, charging)} damage</b> — burst it or stack Block!`
            : freezer
              ? `💉 <b>${esc(freezer.name)}</b> numbs your <b>Powers</b> next turn — Bloom <b>THIS</b> turn!`
              : incoming > 0
                ? `Block the incoming <b>${incoming} damage</b>, then <b>END TURN</b> 🌸`
                : `No hit coming — go all-out, then <b>END TURN</b> 🌸`;
  const gustBtn = weatherHasGust(b.weather)
    ? `<button id="gust" class="${b.gustArmed ? "armed" : ""}" data-action="gust" ${b.busy || b.over || b.gustUsed || b.hand.length === 0 ? "disabled" : ""}>${b.gustUsed ? "💨 GUST used" : b.gustArmed ? "💨 Pick a card…" : "💨 GUST: redraw 1"}<small>${b.gustUsed ? "back next turn" : b.gustArmed ? "click GUST again to cancel" : "once/turn — press G, pick a card"}</small></button>`
    : "";
  return `
  <div id="field"><div class="weather-fx ${b.weather}"></div>${pip}${foes}</div>
  <div id="hint">${hint}</div>
  <div id="handzone">
    ${bloomTrackerHtml(state)}
    <div id="energy-orb"><div class="num">${b.energy}/${b.maxEnergy}</div><div class="lbl">⚡ ENERGY</div></div>
    <div id="tonics">${tonics}</div>
    <div id="hand">${hand || '<div style="font-weight:900;font-size:20px;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.5);padding-bottom:80px">Hand empty — END TURN ↻</div>'}</div>
    <div id="piles">
      ${gustBtn}
      <button id="endturn" class="${endArmed ? "armed" : ""}" data-action="end-turn" ${b.busy || b.over ? "disabled" : ""}>${endArmed ? "END TURN? Energy left!" : "END TURN ▶"}<small>${endArmed ? "click / press E again to confirm" : "press E — enemies act next"}</small></button>
      <div class="pile-row">
        <div class="pile"><div class="pnum">🂠 ${b.drawPile.length}</div><div class="plbl">DECK / DRAW</div></div>
        <div class="pile discard"><div class="pnum">${b.discard.length}</div><div class="plbl">DISCARD</div></div>
        <div class="pile exhaust"><div class="pnum">${b.exhaust.length}</div><div class="plbl">EXHAUST</div></div>
      </div>
    </div>
  </div>`;
}
