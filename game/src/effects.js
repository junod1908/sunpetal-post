// effects.js — damage, block, statuses, every card op, and the Bloom Chain:
// the ORDER of your three card types names the Bloom and pays its own bonus.
import { addFloater, addPetalBurst, say } from "./state.js";
import { sfx } from "./audio.js";
import { applyWeatherToStrike, weatherBloomDamageBonus, weatherSkillBlockBonus } from "./weather.js";
import { previewEnemyHit } from "./intents.js";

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
    if (dealt > 0) addFloater(state, `-${dealt}`, x, 205, dealt >= 14 ? "dmg big" : "dmg");
    else addFloater(state, "BLOCKED", x, 205, "blocked");
    if (enemy.hp <= 0) { addFloater(state, "💫 KO!", x, 148, "info"); say(state, `${enemy.name} is knocked out!`); }
  }
  // Boss phase two triggers the moment she crosses half HP — even mid player
  // turn — so the chip, her Strength and the intent bubble all tell the truth
  // at once: +2 Strength and +3 intent amount = her hits land for 5 more.
  if (enemy.boss && !enemy.phase2 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.str += 2;
    if (enemy.intent && (enemy.intent.kind === "attack" || enemy.intent.kind === "charge")) enemy.intent.amount += 3;
    addFloater(state, "❄ PHASE 2 · hits +5!", x, 148, "info");
    say(state, `${enemy.name} shrieks — phase 2! Her hits land for 5 more.`);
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
  if (dealt > 0) { addFloater(state, `-${dealt}`, PIP_X, 205, "hurt"); sfx.hurt(); }
  else { addFloater(state, "BLOCKED!", PIP_X, 205, "blocked"); sfx.block(); }
  say(state, `${sourceName} hits Pip for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  return dealt;
}
export function gainBlock(state, amount) {
  state.battle.block += amount;
  addFloater(state, `🛡 +${amount}`, PIP_X, 262, "blocked");
}
export function healPlayer(state, amount) {
  const healed = Math.min(state.maxHp - state.hp, amount);
  state.hp += healed;
  if (healed > 0) { addFloater(state, `+${healed} HP`, PIP_X, 168, "heal"); sfx.heal(); }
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
// Weather bends the numbers here: Sunny Strikes hit +2 (first hit of the card),
// Rainy Skills gain +3 Block on top of whatever the card itself does.
export function applyCardFx(state, def, targetIndex, xSpent = 0) {
  const b = state.battle;
  const target = b.enemies[targetIndex];
  let sunnyBonusPending = def.type === "Strike" && b.weather === "sunny";
  const strikeDamage = (base) => {
    const total = applyWeatherToStrike(sunnyBonusPending ? b.weather : null, base + b.str);
    if (sunnyBonusPending) {
      sunnyBonusPending = false;
      addFloater(state, "☀ +2", enemyX(targetIndex, b.enemies.length), 148, "info");
    }
    return total;
  };
  for (const [op, amount] of def.fx) {
    switch (op) {
      case "dmg": damageEnemy(state, targetIndex, strikeDamage(amount)); sfx.hit(); break;
      case "dmgAll": damageAllEnemies(state, strikeDamage(amount)); sfx.hit(); break;
      case "dmgX": for (let i = 0; i < xSpent; i++) damageEnemy(state, targetIndex, i === 0 ? strikeDamage(amount) : amount + b.str); sfx.hit(); break;
      case "dmgVulnDouble": damageEnemy(state, targetIndex, strikeDamage(target && target.vuln > 0 ? amount * 2 : amount)); sfx.hit(); break;
      case "block": gainBlock(state, amount); sfx.block(); break;
      case "blockIfRainy": if (b.weather === "rainy") { gainBlock(state, amount); sfx.block(); } break;
      case "blockIncoming": gainBlock(state, Math.max(4, biggestIncomingHit(state)) + amount); sfx.block(); break;
      case "draw": drawCards(state, amount); break;
      case "energy": b.energy += amount; addFloater(state, `⚡ +${amount}`, 84, 548, "info"); break;
      case "energyIfWeak": if (target && target.weak > 0) { b.energy += amount; addFloater(state, `⚡ +${amount}`, 84, 548, "info"); } break;
      case "energyIfWindy": if (b.weather === "windy") { b.energy += amount; addFloater(state, `💨 +${amount} ⚡`, 84, 548, "info"); } break;
      case "str": b.str += amount; addFloater(state, `💪 +${amount} STR`, PIP_X, 148, "info"); break;
      case "heal": healPlayer(state, amount); break;
      case "weak": if (target) { target.weak += amount; addFloater(state, `🍯 Weak ${amount}`, enemyX(targetIndex, b.enemies.length), 272, "info"); } break;
      case "weakAll": aliveEnemies(state).forEach((e) => { e.weak += amount; }); break;
      case "vuln": if (target) { target.vuln += amount; addFloater(state, `🎯 Vulnerable ${amount}`, enemyX(targetIndex, b.enemies.length), 272, "info"); } break;
      case "poison": if (target) { target.poison += amount; addFloater(state, `☠ Poison ${amount}`, enemyX(targetIndex, b.enemies.length), 272, "info"); } break;
      case "poisonIfRainy": if (target && b.weather === "rainy") { target.poison += amount; addFloater(state, `🌧 Poison ${amount}`, enemyX(targetIndex, b.enemies.length), 272, "info"); } break;
      case "burn": if (target) { target.burn += amount; addFloater(state, `🔥 Burn ${amount}`, enemyX(targetIndex, b.enemies.length), 272, "info"); } break;
      case "bloomUp": b.bloomBonus += amount; addFloater(state, `✿ Bloom +${amount}`, PIP_X, 118, "info"); break;
      case "energyIfBloomed": if (b.bloomed) { b.energy += amount; addFloater(state, `⚡ +${amount}`, 84, 548, "info"); } break;
      case "blockPerType": gainBlock(state, amount * Math.max(1, b.typesPlayed.length)); sfx.block(); break;
      case "dmgPerStatus": {
        const statuses = target ? [target.weak, target.vuln, target.poison, target.burn].filter((v) => v > 0).length : 0;
        damageEnemy(state, targetIndex, strikeDamage(amount + statuses * (amount >= 10 ? 5 : 4))); sfx.hit(); break;
      }
      case "rebloom": if (b.bloomed) {
        const dmg = amount + b.bloomBonus + weatherBloomDamageBonus(b.weather) + (state.relics.includes("petal-crown") ? 4 : 0);
        state.banner = { text: "🌷 SECOND BLOOM! 🌷", sub: `+1 Energy · ${dmg} damage to ALL · +6 Block`, cls: "" };
        addPetalBurst(state, 640, 240); b.energy += 1; b.block += 6; damageAllEnemies(state, dmg); sfx.bloom();
        say(state, `Second Bloom! ${dmg} damage to all enemies, +6 Block, +1 Energy.`);
        setTimeout(() => { if (state.banner && state.banner.text.includes("BLOOM")) { state.banner = null; state.render && state.render(); } }, 1400);
      } break;
      default: break;
    }
  }
  const rainyBlock = def.type === "Skill" ? weatherSkillBlockBonus(b.weather) : 0;
  if (rainyBlock > 0) { gainBlock(state, rainyBlock); say(state, `Rainy weather: +${rainyBlock} Block.`); }
}
// BLOOM CHAIN — the heart of the deck: play Strike + Skill + Power in one turn.
// Two decisions stack: the FINISHER (last type) pays its bonus, and the full
// ORDER of the three types names the Bloom and pays a second, distinct bonus.
// All six orders are real plans, previewed live in the Bloom tracker.
export const BLOOM_ORDERS = {
  "Strike,Skill,Power": { name: "Sunburst", icon: "☀️", text: "+5 damage to ALL", dmgAll: 5 },
  "Strike,Power,Skill": { name: "Petal Aegis", icon: "🛡️", text: "+8 Block", block: 8 },
  "Skill,Strike,Power": { name: "Dawn Relay", icon: "🌅", text: "draw 2", draw: 2 },
  "Skill,Power,Strike": { name: "Thorn Finale", icon: "🌵", text: "+4 damage to ALL, 1 Vulnerable to ALL", dmgAll: 4, vulnAll: 1 },
  "Power,Strike,Skill": { name: "Rooted Bloom", icon: "🌳", text: "heal 6 HP", heal: 6 },
  "Power,Skill,Strike": { name: "Solar Lance", icon: "🔆", text: "+8 damage to your target", dmgTarget: 8 },
};
export const BLOOM_FINISHER_BONUSES = {
  Strike: { text: "+6 damage to ALL", dmgAll: 6 },
  Skill: { text: "+8 Block", block: 8 },
  Power: { text: "+1 Energy, draw 1", energy: 1, draw: 1 },
};
export function bloomOrderFor(typesPlayed) {
  return typesPlayed.length === 3 ? BLOOM_ORDERS[typesPlayed.join(",")] || null : null;
}
// Every named Bloom still reachable from the types played so far this turn —
// the tracker previews these so the order you are building toward is visible.
export function possibleBloomOrders(typesPlayed) {
  const remaining = ["Strike", "Skill", "Power"].filter((t) => !typesPlayed.includes(t));
  // Every completion of the sequence: 6 orders from scratch, 2 after one
  // type, 1 after two — each with its named order actually resolved.
  const completions = remaining.length <= 1 ? [remaining]
    : remaining.flatMap((first) => remaining.filter((t) => t !== first)
        .map((second) => remaining.length === 2 ? [first, second]
          : [first, second, remaining.find((t) => t !== first && t !== second)]));
  return completions.map((tail) => {
    const sequence = [...typesPlayed, ...tail];
    return { sequence, finisher: sequence[2], order: BLOOM_ORDERS[sequence.join(",")] };
  });
}
export function maybeBloom(state, finisherType) {
  const b = state.battle;
  if (b.bloomed || b.typesPlayed.length < 3) return false;
  const order = bloomOrderFor(b.typesPlayed);
  const finisher = BLOOM_FINISHER_BONUSES[finisherType];
  b.bloomed = true; state.blooms += 1;
  b.bloomOrderName = order ? order.name : null;
  const frostyBonus = weatherBloomDamageBonus(b.weather);
  let dmg = 6 + b.bloomBonus + frostyBonus + (state.relics.includes("petal-crown") ? 4 : 0);
  let block = 6; let energy = 1; let draw = 0; let heal = 0; let lance = 0;
  if (finisher.dmgAll) dmg += finisher.dmgAll;
  if (finisher.block) block += finisher.block;
  if (finisher.energy) energy += finisher.energy;
  if (finisher.draw) draw += finisher.draw;
  if (order) {
    if (order.dmgAll) dmg += order.dmgAll;
    if (order.block) block += order.block;
    if (order.draw) draw += order.draw;
    if (order.heal) heal += order.heal;
    if (order.dmgTarget) lance += order.dmgTarget;
  }
  state.banner = {
    text: order ? `${order.icon} ${order.name.toUpperCase()} BLOOM!` : "🌸 BLOOM CHAIN! 🌸",
    sub: `${order ? `${order.name}: ${order.text} · ` : ""}${frostyBonus ? `❄ Frosty +${frostyBonus} · ` : ""}${dmg} damage to ALL · +${block} Block · +${energy} Energy${draw ? ` · draw ${draw}` : ""}`,
    cls: "",
  };
  addPetalBurst(state, 640, 240);
  b.energy += energy; b.block += block;
  damageAllEnemies(state, dmg);
  // Thorn Finale's Vulnerable lands AFTER the Bloom damage, so the preview,
  // the banner and the number that actually lands are the same number; the
  // Vulnerable then pays off on the cards that follow, not on the Bloom itself.
  if (order && order.vulnAll) aliveEnemies(state).forEach((e) => { e.vuln += order.vulnAll; });
  if (lance > 0 && b.enemies[b.targetIdx] && b.enemies[b.targetIdx].hp > 0) damageEnemy(state, b.targetIdx, lance);
  if (heal > 0) healPlayer(state, heal);
  if (draw) drawCards(state, draw);
  sfx.bloom();
  say(state, `${order ? `${order.name} Bloom` : "Bloom Chain"} (${b.typesPlayed.join(" → ")})! ${dmg} damage to all enemies, +${block} Block, +${energy} Energy.`);
  setTimeout(() => { if (state.banner && state.banner.text.includes("BLOOM")) { state.banner = null; state.render && state.render(); } }, 1500);
  return true;
}
