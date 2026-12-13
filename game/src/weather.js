// weather.js — every floor of the route has a forecast, shown on the map before
// you commit to a room, and the weather bends more than numbers: each sky also
// changes a LINE of play, so the same hand plays differently floor to floor:
//   Sunny  ☀  Strike cards deal +2 damage; a Strike KO refunds 1 Energy
//             (once per turn) — finishing a foe funds the rest of the turn.
//   Rainy  🌧  Skill cards gain +3 Block, Poison ticks +1 harder, and leftover
//             Block CARRIES into next turn — stacking Block is a savings plan.
//   Frosty ❄  Bloom Chains deal +4 damage and Power cards cost 1 less
//             (min 0) — the Bloom order itself gets cheaper to start.
//   Windy  💨  draw +1 on turn one, enemy hits land for 1 less, and the GUST
//             button redraws 1 card of your choice once per turn.
// Floor 1 is always Sunny (a gentle start); the boss floor is always Frosty.
export const WEATHERS = {
  sunny: { id: "sunny", icon: "☀", name: "SUNNY", rule: "Strikes +2 · KO +1⚡", longRule: "Strike cards deal +2 damage; a Strike KO refunds 1 Energy (once per turn)" },
  rainy: { id: "rainy", icon: "🌧", name: "RAINY", rule: "Skills +3 Block · Block carries", longRule: "Skill cards gain +3 Block, Poison ticks +1, and leftover Block carries to next turn" },
  frosty: { id: "frosty", icon: "❄", name: "FROSTY", rule: "Blooms +4 · Powers −1⚡", longRule: "Bloom Chains deal +4 damage and Power cards cost 1 less Energy" },
  windy: { id: "windy", icon: "💨", name: "WINDY", rule: "Draw +1 · hits −1 · Gust redraw", longRule: "Draw +1 on turn one, enemy hits land for 1 less, and Gust redraws 1 card each turn" },
};
const WEATHER_ORDER = ["sunny", "rainy", "frosty", "windy"];

// Deterministic per run: the same seed always forecasts the same route, so
// planning around the weather is part of planning the road to the boss.
export function weatherForFloor(seed, floor) {
  if (floor <= 0) return "sunny";
  if (floor >= 11) return "frosty"; // Madame Frostmoth brings her own weather
  let h = (seed * 2654435761) ^ ((floor + 1) * 40503) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
  h ^= h >>> 15;
  return WEATHER_ORDER[(h >>> 0) % WEATHER_ORDER.length];
}
export function weatherForNode(state, node) {
  return weatherForFloor(state.seed, node.floor);
}
// The whole route's forecast, floor by floor — what the map badges draw.
export function forecastRouteWeather(state) {
  return state.map.map((row) => weatherForFloor(state.seed, row[0].floor));
}
export function weatherDef(weatherId) { return WEATHERS[weatherId] || WEATHERS.sunny; }
export function weatherPillText(weatherId) {
  const w = weatherDef(weatherId);
  return `${w.icon} ${w.name} · ${w.rule}`;
}
// The number-bending rules, named so battle/effects call exactly one place each.
export function applyWeatherToStrike(weatherId, baseDamage) {
  return weatherId === "sunny" ? baseDamage + 2 : baseDamage;
}
export function weatherSkillBlockBonus(weatherId) { return weatherId === "rainy" ? 3 : 0; }
export function weatherBloomDamageBonus(weatherId) { return weatherId === "frosty" ? 4 : 0; }
export function weatherPoisonTickBonus(weatherId) { return weatherId === "rainy" ? 1 : 0; }
export function weatherFirstTurnDrawBonus(weatherId) { return weatherId === "windy" ? 1 : 0; }
export function applyWeatherToEnemyHit(weatherId, baseDamage) {
  return weatherId === "windy" ? Math.max(0, baseDamage - 1) : baseDamage;
}
// The line-of-play rules: one named check per sky, called from battle/render.
export function weatherBlockCarries(weatherId) { return weatherId === "rainy"; }
export function weatherHasGust(weatherId) { return weatherId === "windy"; }
export function weatherStrikeKoRefund(weatherId) { return weatherId === "sunny" ? 1 : 0; }
// What a card actually costs under this sky. X stays X; Frosty Powers cost 1
// less (never below 0), so the card face, canPlay and the energy spent agree.
export function weatherEffectiveCost(weatherId, def) {
  if (def.cost === "X") return "X";
  if (weatherId === "frosty" && def.type === "Power") return Math.max(0, def.cost - 1);
  return def.cost;
}
