// effects.js — damage, block, statuses and every card op, with floating numbers.
import { addFloater, addPetalBurst, say } from "./state.js";
import { sfx } from "./audio.js";

export const PIP_X = 185;
export function enemyX(index, count) {
  if (count <= 1) return 965;
  if (count === 2) return index === 0 ? 790 : 1085;
  return [665, 915, 1140][index] || 965;
}
export function aliveEnemies(state) { return state.battle.enemies.filter((e) => e.hp > 0); }
export function biggestIncomingHit(state) {
  // Mirror Dew's promise: the single biggest hit coming, charge included.
  return aliveEnemies(state).reduce((max, e) => Math.max(max,
    e.intent && (e.intent.kind === "attack" || e.intent.kind === "charge") ? previewEnemyHit(state, e) : 0), 0);
}
export function incomingDamage(state) {
  return aliveEnemies(state).reduce((sum, e) => sum + (e.intent && e.intent.kind === "attack" ? previewEnemyHit(state, e) : 0), 0);
}
export function previewEnemyHit(state, enemy) {
  let dmg = enemy.intent.amount + enemy.str;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (state.battle.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return dmg;
}
export function damageEnemy(state, index, base, { ignoreBlock = false, silent = false } = {}) {
  const b = state.battle; const enemy = b.enemies[index];
  if (!enemy || enemy.hp <= 0) return 0;
  let dmg = base;
  if (!ignoreBlock) {
    if (b.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  }
  const blocked = ignoreBlock ? 0 : Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  enemy.fx = dealt > 0 ? "shake" : "flash"; enemy.fxAt = Date.now();
  const x = enemyX(index, b.enemies.length);
  if (!silent) {
    if (dealt > 0) addFloater(state, `-${dealt}`, x, 235, dealt >= 14 ? "dmg big" : "dmg");
    else addFloater(state, "BLOCKED", x, 235, "blocked");
    if (enemy.hp <= 0) { addFloater(state, "💫 KO!", x, 180, "info"); say(state, `${enemy.name} is knocked out!`); }
  }
  return dealt;
}
export function damageAllEnemies(state, base) {
  state.battle.enemies.forEach((e, i) => { if (e.hp > 0) damageEnemy(state, i, base); });
}
export function damagePlayer(state, base, sourceName) {
  const b = state.battle;
  const blocked = Math.min(b.block, base);
  b.block -= blocked;
  const dealt = base - blocked;
  state.hp = Math.max(0, state.hp - dealt);
  b.pipFx = dealt > 0 ? "shake" : "flash"; b.pipFxAt = Date.now();
  if (dealt > 0) { addFloater(state, `-${dealt}`, PIP_X, 235, "hurt"); sfx.hurt(); }
  else { addFloater(state, "BLOCKED!", PIP_X, 235, "blocked"); sfx.block(); }
  say(state, `${sourceName} hits Pip for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  return dealt;
}
export function gainBlock(state, amount) {
  state.battle.block += amount;
  addFloater(state, `🛡 +${amount}`, PIP_X, 290, "blocked");
}
export function healPlayer(state, amount) {
  const healed = Math.min(state.maxHp - state.hp, amount);
  state.hp += healed;
  if (healed > 0) { addFloater(state, `+${healed} HP`, PIP_X, 200, "heal"); sfx.heal(); }
  return healed;
}
export function drawCards(state, count) {
  const b = state.battle;
  for (let i = 0; i < count; i++) {
    if (b.hand.length >= 10) break;
    if (b.drawPile.length === 0) {
      if (b.discard.length === 0) break;
      b.drawPile = shufflePile(state, b.discard); b.discard = [];
      say(state, "Discard shuffled back into the deck.");
    }
    b.hand.push(b.drawPile.pop());
  }
}
function shufflePile(state, pile) {
  const out = pile.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// Runs one card's fx list against the chosen target. xSpent feeds X-cost cards.
export function applyCardFx(state, def, targetIndex, xSpent = 0) {
  const b = state.battle;
  const target = b.enemies[targetIndex];
  for (const [op, amount] of def.fx) {
    switch (op) {
      case "dmg": damageEnemy(state, targetIndex, amount + b.str); sfx.hit(); break;
      case "dmgAll": damageAllEnemies(state, amount + b.str); sfx.hit(); break;
      case "dmgX": for (let i = 0; i < xSpent; i++) damageEnemy(state, targetIndex, amount + b.str); sfx.hit(); break;
      case "dmgVulnDouble": damageEnemy(state, targetIndex, (target && target.vuln > 0 ? amount * 2 : amount) + b.str); sfx.hit(); break;
      case "block": gainBlock(state, amount); sfx.block(); break;
      case "blockIncoming": gainBlock(state, Math.max(4, biggestIncomingHit(state)) + amount); sfx.block(); break;
      case "draw": drawCards(state, amount); break;
      case "energy": b.energy += amount; addFloater(state, `⚡ +${amount}`, 86, 520, "info"); break;
      case "energyIfWeak": if (target && target.weak > 0) { b.energy += amount; addFloater(state, `⚡ +${amount}`, 86, 520, "info"); } break;
      case "str": b.str += amount; addFloater(state, `💪 +${amount} STR`, PIP_X, 180, "info"); break;
      case "heal": healPlayer(state, amount); break;
      case "weak": if (target) { target.weak += amount; addFloater(state, `🍯 Weak ${amount}`, enemyX(targetIndex, b.enemies.length), 300, "info"); } break;
      case "weakAll": aliveEnemies(state).forEach((e) => { e.weak += amount; }); break;
      case "vuln": if (target) { target.vuln += amount; addFloater(state, `🎯 Vulnerable ${amount}`, enemyX(targetIndex, b.enemies.length), 300, "info"); } break;
      case "poison": if (target) { target.poison += amount; addFloater(state, `☠ Poison ${amount}`, enemyX(targetIndex, b.enemies.length), 300, "info"); } break;
      case "burn": if (target) { target.burn += amount; addFloater(state, `🔥 Burn ${amount}`, enemyX(targetIndex, b.enemies.length), 300, "info"); } break;
      case "bloomUp": b.bloomBonus += amount; addFloater(state, `✿ Bloom +${amount}`, PIP_X, 150, "info"); break;
      case "energyIfBloomed": if (b.bloomed) { b.energy += amount; addFloater(state, `⚡ +${amount}`, 86, 520, "info"); } break;
      case "blockPerType": gainBlock(state, amount * Math.max(1, b.typesPlayed.length)); sfx.block(); break;
      case "dmgPerStatus": {
        const statuses = target ? [target.weak, target.vuln, target.poison, target.burn].filter((v) => v > 0).length : 0;
        damageEnemy(state, targetIndex, amount + statuses * (amount >= 10 ? 5 : 4) + b.str); sfx.hit(); break;
      }
      case "rebloom": if (b.bloomed) {
        const dmg = amount + b.bloomBonus + (state.relics.includes("petal-crown") ? 4 : 0);
        state.banner = { text: "🌷 SECOND BLOOM! 🌷", sub: `+1 Energy · ${dmg} damage to ALL · +6 Block`, cls: "" };
        addPetalBurst(state, 640, 300); b.energy += 1; b.block += 6; damageAllEnemies(state, dmg); sfx.bloom();
        say(state, `Second Bloom! ${dmg} damage to all enemies, +6 Block, +1 Energy.`);
        setTimeout(() => { if (state.banner && state.banner.text.includes("BLOOM")) { state.banner = null; state.render && state.render(); } }, 1400);
      } break;
      default: break;
    }
  }
}
// BLOOM CHAIN — the heart of the deck: Strike + Skill + Power in one turn.
// The FINISHER (the type that completes the chain) decides the bonus, so the
// order you play your types is a real decision, not a ritual:
//   Strike finisher: +6 damage to ALL   Skill finisher: +8 Block
//   Power finisher: +1 Energy, draw 1
export function maybeBloom(state, finisherType) {
  const b = state.battle;
  if (b.bloomed || b.typesPlayed.length < 3) return false;
  b.bloomed = true; state.blooms += 1;
  let dmg = 6 + b.bloomBonus + (state.relics.includes("petal-crown") ? 4 : 0);
  let block = 6; let energy = 1; let draw = 0;
  if (finisherType === "Strike") dmg += 6;
  if (finisherType === "Skill") block += 8;
  if (finisherType === "Power") { energy += 1; draw = 1; }
  const finisherNote = finisherType === "Strike" ? "Strike finisher: +6 damage"
    : finisherType === "Skill" ? "Skill finisher: +8 Block" : "Power finisher: +1 Energy, draw 1";
  state.banner = { text: "🌸 BLOOM CHAIN! 🌸", sub: `${finisherNote} · ${dmg} damage to ALL · +${block} Block · +${energy} Energy`, cls: "" };
  addPetalBurst(state, 640, 300);
  b.energy += energy; b.block += block;
  damageAllEnemies(state, dmg);
  if (draw) drawCards(state, draw);
  sfx.bloom();
  say(state, `Bloom Chain (${finisherType} finisher)! ${dmg} damage to all enemies, +${block} Block, +${energy} Energy.`);
  setTimeout(() => { if (state.banner && state.banner.text.includes("BLOOM")) { state.banner = null; state.render && state.render(); } }, 1400);
  return true;
}
