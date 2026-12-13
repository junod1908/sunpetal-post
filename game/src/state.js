// state.js — one run of Sunpetal Post: Pip, the deck, the map, the battle in progress.
import { CONFIG } from "./config.js";
import { STARTER_DECK } from "./cards-data.js";
import { makeRng } from "./rng.js";
import { generateMap } from "./map-gen.js";

let uidCounter = 1;
export function makeCardInstance(id, up = false) { return { uid: uidCounter++, id, up }; }

export function newRun(seed) {
  const rng = makeRng(seed);
  const map = generateMap(rng);
  const startNode = map[0][1] || map[0][0];
  return {
    seed, rng, map,
    screen: "battle",           // battle | draft | map | shop | rest | event | win | lose
    mapOverlay: false,
    currentNodeId: startNode.id,
    floor: 0,
    hp: CONFIG.playerMaxHp, maxHp: CONFIG.playerMaxHp,
    gold: CONFIG.startingGold,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [], tonics: ["berry-tonic", null],
    turnsTaken: 0, battlesWon: 0, cardsPlayed: 0, blooms: 0,
    startedAt: Date.now(),
    battle: null, draft: null, shop: null, event: null, restMode: null,
    banner: null, toast: null, floaters: [], petals: [],
    log: [],
  };
}
export function hasRelic(state, id) { return state.relics.includes(id); }
export function currentNode(state) {
  for (const row of state.map) for (const node of row) if (node.id === state.currentNodeId) return node;
  return null;
}
export function say(state, message) {
  state.log.push(message);
  if (state.log.length > 40) state.log.shift();
}
let floaterId = 1;
export function addFloater(state, text, x, y, cls = "info") {
  state.floaters.push({ id: floaterId++, text, x, y, cls });
  if (state.floaters.length > 14) state.floaters.shift();
}
export function addPetalBurst(state, x, y) {
  const glyphs = ["🌸", "🌼", "✿", "🌺", "✨", "🌸", "🌼", "✿"];
  glyphs.forEach((g, i) => {
    const angle = (i / glyphs.length) * Math.PI * 2;
    state.petals.push({ id: floaterId++, g, x, y, dx: Math.cos(angle) * 190, dy: Math.sin(angle) * 130 - 60 });
  });
}
export function runMinutes(state) {
  return Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
}
