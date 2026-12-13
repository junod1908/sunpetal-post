// intents.js — what each foe promises to do next, and the exact number that
// promise will land for. The bubble never lies: previewEnemyHit is the same
// math the enemy turn deals, weather (Windy −1), Weak and Vulnerable included.
// The anti-Bloom intent lives here too: "freeze" numbs Pip's Power cards for
// the next turn, so a Bloom planned for then has to happen now or not at all.
import { applyWeatherToEnemyHit } from "./weather.js";

// Advance one foe to its next pattern step, scaled by floor and boss phase.
export function setIntent(state, enemy, floor) {
  const [kind, base] = enemy.pattern[enemy.intentIdx % enemy.pattern.length];
  let amount = base;
  if (kind === "attack" || kind === "charge") amount = base + Math.floor(floor / 4) + (enemy.phase2 ? 3 : 0);
  if (kind === "defend") amount = base + Math.floor(floor / 4);
  enemy.intent = { kind, amount };
}
// The true incoming number for an attack/charge intent, right now.
export function previewEnemyHit(state, enemy) {
  let dmg = enemy.intent.amount + enemy.str;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (state.battle.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return applyWeatherToEnemyHit(state.battle.weather, dmg); // Windy blunts every hit by 1
}
