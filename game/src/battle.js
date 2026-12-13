// battle.js — turns, energy, card play and the weather's line-of-play rules
// (Sunny KO refund, Rainy Block carry, Frosty Power discount, Windy Gust),
// plus the two-step END TURN guard. Intent math lives in intents.js, the
// status clock in statuses.js, card effects and the Bloom Chain in effects.js.
import { CONFIG } from "./config.js";
import { cardDef } from "./cards-data.js";
import { ENEMIES, poolForFloor, ELITE_POOL } from "./enemies-data.js";
import { pick, randInt, shuffle } from "./rng.js";
import { hasRelic, say, addFloater } from "./state.js";
import { applyCardFx, damageEnemy, damagePlayer, drawCards, enemyX, healPlayer, maybeBloom, PIP_X } from "./effects.js";
import { setIntent, previewEnemyHit } from "./intents.js";
import { tickDamageOverTime, decayStatuses } from "./statuses.js";
import { makeDraft } from "./draft.js";
import { weatherForFloor, weatherDef, weatherFirstTurnDrawBonus, weatherBlockCarries, weatherHasGust, weatherStrikeKoRefund, weatherEffectiveCost } from "./weather.js";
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
    gustUsed: false, gustArmed: false, sunnyRefundUsed: false, endTurnArmedUntil: 0,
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
// What this card costs right now: X spends all Energy, Frosty Powers cost 1 less.
export function cardCost(state, def) {
  const cost = weatherEffectiveCost(state.battle.weather, def);
  return cost === "X" ? state.battle.energy : cost;
}
export function canPlay(state, handIndex) {
  const b = state.battle;
  if (!b || b.busy || b.over || state.screen !== "battle") return false;
  const inst = b.hand[handIndex];
  if (!inst) return false;
  const def = cardDef(inst);
  if (b.powerFrozen && def.type === "Power") return false; // numbed/frozen: no Bloom this turn
  return def.cost === "X" ? b.energy > 0 : b.energy >= cardCost(state, def);
}
export function playCard(state, handIndex) {
  const b = state.battle;
  if (!canPlay(state, handIndex)) return false;
  b.endTurnArmedUntil = 0; // playing a card cancels a pending END TURN confirm
  const [inst] = b.hand.splice(handIndex, 1);
  const def = cardDef(inst);
  const xSpent = def.cost === "X" ? b.energy : 0;
  b.energy -= def.cost === "X" ? b.energy : cardCost(state, def);
  if (b.enemies[b.targetIdx] && b.enemies[b.targetIdx].hp <= 0) {
    b.targetIdx = Math.max(0, b.enemies.findIndex((e) => e.hp > 0));
  }
  sfx.card();
  say(state, `Pip plays ${def.name}.`);
  const isNewType = !b.typesPlayed.includes(def.type);
  if (isNewType) b.typesPlayed.push(def.type); // before fx: type-counting cards count themselves
  const aliveBefore = b.enemies.map((e) => e.hp > 0);
  applyCardFx(state, def, b.targetIdx, xSpent);
  // Sunny line of play: a Strike that scores a KO refunds 1 Energy, once per
  // turn — finishing a foe funds the Bloom or the Block that follows it.
  const refund = weatherStrikeKoRefund(b.weather);
  if (def.type === "Strike" && refund > 0 && !b.sunnyRefundUsed
      && b.enemies.some((e, i) => aliveBefore[i] && e.hp <= 0)) {
    b.sunnyRefundUsed = true;
    b.energy += refund;
    addFloater(state, `☀ KO +${refund}⚡`, 84, 548, "info");
    say(state, `Sunny KO! Pip refunds ${refund} Energy.`);
  }
  (def.exhaust || def.type === "Power" ? b.exhaust : b.discard).push(inst);
  state.cardsPlayed += 1;
  maybeBloom(state, def.type); // finisher = the type that completed Strike+Skill+Power
  checkBattleEnd(state);
  return true;
}
// Windy line of play: GUST redraws one chosen card, once per turn. Click GUST
// (or press G) to arm it, then click the card to throw to the wind; clicking
// GUST again cancels. The discarded card goes to the discard pile, then draw 1.
export function toggleGust(state) {
  const b = state.battle;
  if (!b || b.busy || b.over || state.screen !== "battle") return false;
  if (!weatherHasGust(b.weather) || b.gustUsed || b.hand.length === 0) return false;
  b.gustArmed = !b.gustArmed;
  if (b.gustArmed) say(state, "Gust armed — pick a card to redraw.");
  return true;
}
export function gustRedraw(state, handIndex) {
  const b = state.battle;
  if (!b || !b.gustArmed || b.gustUsed || b.busy || b.over || state.screen !== "battle") return false;
  const inst = b.hand[handIndex];
  if (!inst) return false;
  b.hand.splice(handIndex, 1);
  b.discard.push(inst);
  b.gustArmed = false;
  b.gustUsed = true;
  b.endTurnArmedUntil = 0;
  drawCards(state, 1);
  sfx.pick();
  say(state, `Gust! Pip redraws ${cardDef(inst).name}.`);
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
// END TURN guard: with Energy left AND a playable card in hand, the first
// press only arms the button ("END TURN? Energy left!") for a few seconds;
// a second press confirms. Nothing playable (or no Energy) ends at once, so
// a deliberate pass is still one click and a mis-click never wastes a turn.
export function requestEndTurn(state) {
  const b = state.battle;
  if (!b || b.busy || b.over || state.screen !== "battle") return false;
  const playableLeft = b.energy > 0 && b.hand.some((_, i) => canPlay(state, i));
  if (playableLeft && Date.now() > b.endTurnArmedUntil) {
    b.endTurnArmedUntil = Date.now() + 3000;
    say(state, "Energy left and cards playable — press END TURN again to confirm.");
    const battle = b;
    setTimeout(() => {
      if (state.battle === battle && battle.endTurnArmedUntil && Date.now() > battle.endTurnArmedUntil) {
        battle.endTurnArmedUntil = 0;
        state.render && state.render();
      }
    }, 3100);
    return true;
  }
  b.endTurnArmedUntil = 0;
  return endTurn(state);
}
// End turn: hand discards, then each enemy does exactly what its bubble promised.
export function endTurn(state) {
  const b = state.battle;
  if (!b || b.busy || b.over || state.screen !== "battle") return false;
  b.busy = true;
  b.gustArmed = false;
  state.turnsTaken += 1;
  b.discard.push(...b.hand); b.hand = [];
  state.banner = { text: "🌙 Enemy turn", sub: "Here comes what the bubbles promised…", cls: "enemy-turn" };
  state.render && state.render();
  const queue = b.enemies.map((e, i) => i).filter((i) => b.enemies[i].hp > 0);
  setTimeout(() => {
    tickDamageOverTime(state, queue);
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
      state.banner = { text: "❄ Madame Frostmoth shrieks!", sub: "Phase 2 — her hits land for 5 more now.", cls: "enemy-turn" };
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
  decayStatuses(state);
  b.turn += 1;
  // Rainy line of play: leftover Block carries into the new turn instead of
  // expiring, so over-blocking one turn is next turn's head start.
  if (weatherBlockCarries(b.weather)) {
    if (b.block > 0) addFloater(state, `🌧 Block ${b.block} carries`, PIP_X, 262, "blocked");
  } else b.block = 0;
  b.energy = b.maxEnergy;
  b.typesPlayed = []; b.bloomed = false; b.bloomOrderName = null;
  b.gustUsed = false; b.gustArmed = false; b.sunnyRefundUsed = false; b.endTurnArmedUntil = 0;
  b.powerFrozen = !!b.frozenNext; b.frozenNext = false;
  if (b.powerFrozen) say(state, "Pip's Power cards are frozen this turn — the Bloom must wait.");
  drawCards(state, CONFIG.drawPerTurn + (hasRelic(state, "swift-wings") ? 1 : 0));
  b.busy = false;
  say(state, `Turn ${b.turn}: Pip draws a fresh hand.`);
  state.render && state.render();
}
