// battle.js — turns, energy, intents and the Bloom Chain (finisher decides the bonus).
import { CONFIG } from "./config.js";
import { cardDef } from "./cards-data.js";
import { ENEMIES, poolForFloor, ELITE_POOL } from "./enemies-data.js";
import { pick, randInt, shuffle } from "./rng.js";
import { hasRelic, say, addFloater } from "./state.js";
import { applyCardFx, damageEnemy, damagePlayer, drawCards, enemyX, healPlayer, maybeBloom, previewEnemyHit, PIP_X } from "./effects.js";
import { makeDraft } from "./draft.js";
import { weatherForFloor, weatherDef, weatherFirstTurnDrawBonus, weatherPoisonTickBonus } from "./weather.js";
import { sfx } from "./audio.js";

export function makeEnemy(state, kind, floor, eliteBoost = false) {
  const def = ENEMIES[kind];
  const scale = def.boss ? 1 : 1 + floor * 0.035 + (eliteBoost ? 0.12 : 0); // boss HP is tuned as-is
  const hp = Math.round(def.hp * scale);
  const enemy = {
    kind, name: def.name, art: def.art, blurb: def.blurb, boss: !!def.boss, elite: !!def.elite,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0, burn: 0,
    pattern: def.pattern, intentIdx: 0, intent: null, phase2: false, fx: null, fxAt: 0,
  };
  setIntent(state, enemy, floor);
  return enemy;
}
export function setIntent(state, enemy, floor) {
  const [kind, base] = enemy.pattern[enemy.intentIdx % enemy.pattern.length];
  let amount = base;
  if (kind === "attack" || kind === "charge") amount = base + Math.floor(floor / 4) + (enemy.phase2 ? 3 : 0);
  if (kind === "defend") amount = base + Math.floor(floor / 4);
  enemy.intent = { kind, amount };
}
export function startBattle(state, kind) {
  const floor = state.floor;
  let kinds;
  if (kind === "boss") kinds = ["frostmoth"];
  else if (kind === "elite") kinds = pick(state.rng, ELITE_POOL);
  else kinds = pick(state.rng, poolForFloor(floor));
  const weather = weatherForFloor(state.seed, floor);
  state.battle = {
    kind, turn: 1, busy: false, over: null, weather,
    powerFrozen: false, frozenNext: false, bloomOrderName: null,
    enemies: kinds.map((k) => makeEnemy(state, k, floor, kind === "elite")),
    hand: [], drawPile: shuffle(state.rng, state.deck), discard: [], exhaust: [],
    energy: CONFIG.baseEnergy + (hasRelic(state, "sun-seed") ? 1 : 0),
    maxEnergy: CONFIG.baseEnergy,
    block: hasRelic(state, "dew-charm") ? 8 : 0,
    str: hasRelic(state, "iron-quill") ? 1 : 0,
    weak: 0, vuln: 0, bloomBonus: 0, typesPlayed: [], bloomed: false,
    targetIdx: 0, pipFx: null, pipFxAt: 0,
  };
  drawCards(state, CONFIG.drawPerTurn + (hasRelic(state, "swift-wings") ? 1 : 0) + weatherFirstTurnDrawBonus(weather));
  state.screen = "battle";
  const names = state.battle.enemies.map((e) => e.name).join(" + ");
  const w = weatherDef(weather);
  say(state, `Floor ${floor + 1}: ${names}. ${w.icon} ${w.name} — ${w.longRule}.`);
}
export function cardCost(state, def) {
  return def.cost === "X" ? state.battle.energy : def.cost;
}
export function canPlay(state, handIndex) {
  const b = state.battle;
  if (!b || b.busy || b.over || state.screen !== "battle") return false;
  const inst = b.hand[handIndex];
  if (!inst) return false;
  const def = cardDef(inst);
  if (b.powerFrozen && def.type === "Power") return false; // numbed/frozen: no Bloom this turn
  return def.cost === "X" ? b.energy > 0 : b.energy >= def.cost;
}
export function playCard(state, handIndex) {
  const b = state.battle;
  if (!canPlay(state, handIndex)) return false;
  const [inst] = b.hand.splice(handIndex, 1);
  const def = cardDef(inst);
  const xSpent = def.cost === "X" ? b.energy : 0;
  b.energy -= def.cost === "X" ? b.energy : def.cost;
  if (b.enemies[b.targetIdx] && b.enemies[b.targetIdx].hp <= 0) {
    b.targetIdx = Math.max(0, b.enemies.findIndex((e) => e.hp > 0));
  }
  sfx.card();
  say(state, `Pip plays ${def.name}.`);
  const isNewType = !b.typesPlayed.includes(def.type);
  if (isNewType) b.typesPlayed.push(def.type); // before fx: type-counting cards count themselves
  applyCardFx(state, def, b.targetIdx, xSpent);
  (def.exhaust || def.type === "Power" ? b.exhaust : b.discard).push(inst);
  state.cardsPlayed += 1;
  maybeBloom(state, def.type); // finisher = the type that completed Strike+Skill+Power
  checkBattleEnd(state);
  return true;
}
export function useTonic(state, slot) {
  const b = state.battle;
  const tonic = state.tonics[slot];
  if (!tonic || !b || b.busy || b.over || state.screen !== "battle") return false;
  state.tonics[slot] = null;
  if (tonic === "berry-tonic") healPlayer(state, 12);
  if (tonic === "spark-tonic") { b.energy += 2; addFloater(state, "⚡ +2", 84, 548, "info"); }
  if (tonic === "bark-tonic") { b.block += 12; addFloater(state, "🛡 +12", PIP_X, 262, "blocked"); }
  if (tonic === "sting-tonic") b.enemies.forEach((e, i) => { if (e.hp > 0) damageEnemy(state, i, 10); });
  sfx.pick();
  say(state, `Pip drinks a tonic.`);
  checkBattleEnd(state);
  return true;
}
export function checkBattleEnd(state) {
  const b = state.battle;
  if (!b || b.over) return;
  if (state.hp <= 0) {
    b.over = "lost"; b.busy = true;
    state.banner = { text: "💌 The letter falls…", sub: "Pip is down. The meadow keeps the sun-letter — this time.", cls: "enemy-turn" };
    sfx.lose();
    setTimeout(() => { state.banner = null; state.screen = "lose"; state.render && state.render(); }, 1500);
    return;
  }
  if (b.enemies.every((e) => e.hp <= 0)) {
    b.over = "won"; b.busy = true;
    state.battlesWon += 1;
    const base = b.kind === "elite" ? randInt(state.rng, ...CONFIG.eliteGold) : randInt(state.rng, ...CONFIG.battleGold);
    const gold = Math.round(base * (hasRelic(state, "golden-stamp") ? 1.5 : 1));
    state.gold += gold;
    if (hasRelic(state, "amber-heart")) healPlayer(state, 6);
    const freeSlot = state.tonics.indexOf(null);
    let tonicNote = "";
    if (freeSlot >= 0 && state.rng() < 0.4) { state.tonics[freeSlot] = pick(state.rng, ["berry-tonic", "spark-tonic", "bark-tonic", "sting-tonic"]); tonicNote = " · +1 tonic"; }
    state.banner = { text: b.kind === "boss" ? "🔔 DELIVERED!" : "🌻 VICTORY!", sub: `+${gold} gold${tonicNote}`, cls: "" };
    sfx.win(); sfx.gold();
    say(state, `Victory! +${gold} gold.`);
    setTimeout(() => {
      state.banner = null;
      if (b.kind === "boss") state.screen = "win";
      else { state.draft = makeDraft(state, b.kind); state.screen = "draft"; }
      state.render && state.render();
    }, 1300);
  }
}
// End turn: hand discards, then each enemy does exactly what its bubble promised.
export function endTurn(state) {
  const b = state.battle;
  if (!b || b.busy || b.over || state.screen !== "battle") return false;
  b.busy = true;
  state.turnsTaken += 1;
  b.discard.push(...b.hand); b.hand = [];
  state.banner = { text: "🌙 Enemy turn", sub: "Here comes what the bubbles promised…", cls: "enemy-turn" };
  state.render && state.render();
  const queue = b.enemies.map((e, i) => i).filter((i) => b.enemies[i].hp > 0);
  // Damage over time ticks first, then blocks reset for the enemy phase.
  setTimeout(() => {
    for (const i of queue) {
      const e = b.enemies[i];
      if (e.poison > 0 && e.hp > 0) { damageEnemy(state, i, e.poison + weatherPoisonTickBonus(b.weather), { ignoreBlock: true }); e.poison = Math.max(0, e.poison - 1); }
      if (e.burn > 0 && e.hp > 0) { damageEnemy(state, i, e.burn, { ignoreBlock: true }); e.burn = Math.floor(e.burn / 2); }
      e.block = 0;
    }
    state.render && state.render();
    if (checkAfterDot(state)) return;
    actNext(state, queue, 0);
  }, 620);
  return true;
}
function checkAfterDot(state) {
  if (state.battle.enemies.every((e) => e.hp <= 0)) { state.banner = null; checkBattleEnd(state); state.render && state.render(); return true; }
  return false;
}
function actNext(state, queue, step) {
  const b = state.battle;
  if (step >= queue.length || state.hp <= 0) { finishEnemyTurn(state); return; }
  const enemy = b.enemies[queue[step]];
  if (enemy.hp > 0) {
    const intent = enemy.intent;
    if (intent.kind === "attack") damagePlayer(state, previewEnemyHit(state, enemy), enemy.name);
    else if (intent.kind === "defend") { enemy.block += intent.amount; addFloater(state, `🛡 +${intent.amount}`, enemyX(queue[step], b.enemies.length), 272, "blocked"); sfx.block(); }
    else if (intent.kind === "buff") { enemy.str += intent.amount; addFloater(state, `💪 +${intent.amount} STR`, enemyX(queue[step], b.enemies.length), 272, "info"); }
    else if (intent.kind === "debuff") { b.weak += intent.amount; b.debuffFresh = true; if (intent.amount >= 2) b.vuln += 1; addFloater(state, `🍯 Weak ${intent.amount}`, PIP_X, 300, "info"); }
    else if (intent.kind === "charge") { enemy.block += 6; addFloater(state, "❄ gathering frost…", enemyX(queue[step], b.enemies.length), 272, "info"); }
    else if (intent.kind === "freeze") {
      // The anti-Bloom intent: Pip's Power cards are frozen for the next turn,
      // so a Bloom planned for that turn has to happen now or not at all.
      b.frozenNext = true;
      addFloater(state, "❄ Powers frozen!", PIP_X, 240, "info");
      say(state, `${enemy.name} freezes Pip's Power cards for next turn — no Bloom!`);
    }
    // Boss phase two: below half HP the Frostmoth stops playing nice.
    if (enemy.boss && !enemy.phase2 && enemy.hp <= enemy.maxHp / 2) {
      enemy.phase2 = true; enemy.str += 2;
      state.banner = { text: "❄ Madame Frostmoth shrieks!", sub: "+2 Strength — her hits land harder now.", cls: "enemy-turn" };
    }
    enemy.intentIdx += 1;
    setIntent(state, enemy, state.floor);
  }
  state.render && state.render();
  if (state.hp <= 0) { finishEnemyTurn(state); return; }
  setTimeout(() => actNext(state, queue, step + 1), 560);
}
function finishEnemyTurn(state) {
  const b = state.battle;
  state.banner = null;
  if (state.hp <= 0) { b.busy = false; checkBattleEnd(state); state.render && state.render(); return; }
  b.enemies.forEach((e) => {
    if (e.intent && e.intent.kind === "charge") return; // weak/vuln must survive to the charged hit
    e.weak = Math.max(0, e.weak - 1); e.vuln = Math.max(0, e.vuln - 1);
  });
  if (b.debuffFresh) b.debuffFresh = false; // a debuff landed this enemy turn ticks from the next one
  else { b.weak = Math.max(0, b.weak - 1); b.vuln = Math.max(0, b.vuln - 1); }
  b.turn += 1;
  b.block = 0;
  b.energy = b.maxEnergy;
  b.typesPlayed = []; b.bloomed = false; b.bloomOrderName = null;
  b.powerFrozen = !!b.frozenNext; b.frozenNext = false;
  if (b.powerFrozen) say(state, "Pip's Power cards are frozen this turn — the Bloom must wait.");
  drawCards(state, CONFIG.drawPerTurn + (hasRelic(state, "swift-wings") ? 1 : 0));
  b.busy = false;
  say(state, `Turn ${b.turn}: Pip draws a fresh hand.`);
  state.render && state.render();
}
