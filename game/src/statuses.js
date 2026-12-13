// statuses.js — the clock on every lingering effect: Poison and Burn tick at
// the start of the enemy phase (Rainy Poison ticks +1 harder), enemy Block
// resets for that phase, and Weak/Vulnerable decay as the turn rolls over.
// Extracted from battle.js unchanged: same order, same numbers.
import { damageEnemy } from "./effects.js";
import { weatherPoisonTickBonus } from "./weather.js";

// Damage over time first, then blocks reset for the enemy phase. Returns
// nothing; battle.js checks afterwards whether the ticks ended the fight.
export function tickDamageOverTime(state, queue) {
  const b = state.battle;
  for (const i of queue) {
    const e = b.enemies[i];
    if (e.poison > 0 && e.hp > 0) { damageEnemy(state, i, e.poison + weatherPoisonTickBonus(b.weather), { ignoreBlock: true }); e.poison = Math.max(0, e.poison - 1); }
    if (e.burn > 0 && e.hp > 0) { damageEnemy(state, i, e.burn, { ignoreBlock: true }); e.burn = Math.floor(e.burn / 2); }
    e.block = 0;
  }
}
// Weak/Vulnerable lose a stack as a new player turn begins. A charging foe
// keeps its stacks so they still shape the charged hit, and a debuff that
// landed this enemy turn only starts ticking from the next one.
export function decayStatuses(state) {
  const b = state.battle;
  b.enemies.forEach((e) => {
    if (e.intent && e.intent.kind === "charge") return; // weak/vuln must survive to the charged hit
    e.weak = Math.max(0, e.weak - 1); e.vuln = Math.max(0, e.vuln - 1);
  });
  if (b.debuffFresh) b.debuffFresh = false; // a debuff landed this enemy turn ticks from the next one
  else { b.weak = Math.max(0, b.weak - 1); b.vuln = Math.max(0, b.vuln - 1); }
}
