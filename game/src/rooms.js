// rooms.js — entering map nodes: shop basket, rest tree, and risky meadow events.
import { CONFIG } from "./config.js";
import { draftableCards } from "./cards-data.js";
import { RELICS, TONICS } from "./relics-data.js";
import { shuffle } from "./rng.js";
import { hasRelic, makeCardInstance, say } from "./state.js";
import { nodeById } from "./map-gen.js";
import { startBattle } from "./battle.js";
import { gainRelic, randomRelicChoices } from "./draft.js";
import { sfx } from "./audio.js";

export function enterNode(state, nodeId) {
  const node = nodeById(state.map, nodeId);
  if (!node) return false;
  state.currentNodeId = nodeId;
  state.floor = node.floor;
  node.done = true;
  state.mapOverlay = false;
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    startBattle(state, node.type);
  } else if (node.type === "shop") {
    state.shop = makeShop(state); state.screen = "shop";
  } else if (node.type === "rest") {
    state.restMode = null; state.screen = "rest";
  } else if (node.type === "event") {
    state.event = makeEvent(state); state.screen = "event";
  }
  return true;
}
export function leaveRoomToMap(state) {
  state.shop = null; state.event = null; state.restMode = null;
  state.screen = "map";
}
function price(state, base) {
  return Math.round(base * (hasRelic(state, "lucky-clover") ? 0.75 : 1));
}
export function makeShop(state) {
  const cards = shuffle(state.rng, draftableCards()).slice(0, 3)
    .map((c) => ({ id: c.id, price: price(state, CONFIG.shopCardPrices[c.rarity]), sold: false }));
  const relicId = randomRelicChoices(state, 1)[0] || null;
  const tonic = TONICS[Math.floor(state.rng() * TONICS.length)];
  return {
    cards,
    relic: relicId ? { id: relicId, price: price(state, CONFIG.shopRelicPrice), sold: false } : null,
    tonic: { id: tonic.id, price: price(state, 35), sold: false },
    removePrice: price(state, CONFIG.shopRemovePrice), removed: false, removing: false,
  };
}
export function buyShopCard(state, index) {
  const item = state.shop.cards[index];
  if (!item || item.sold || state.gold < item.price) return false;
  state.gold -= item.price; item.sold = true;
  state.deck.push(makeCardInstance(item.id));
  sfx.gold(); say(state, "Bought a card at the basket shop.");
  return true;
}
export function buyShopRelic(state) {
  const item = state.shop.relic;
  if (!item || item.sold || state.gold < item.price) return false;
  state.gold -= item.price; item.sold = true;
  gainRelic(state, item.id);
  return true;
}
export function buyShopTonic(state) {
  const item = state.shop.tonic;
  const slot = state.tonics.indexOf(null);
  if (!item || item.sold || slot < 0 || state.gold < item.price) return false;
  state.gold -= item.price; item.sold = true;
  state.tonics[slot] = item.id;
  sfx.gold();
  return true;
}
export function removeDeckCard(state, deckIndex) {
  if (state.shop && state.shop.removing) {
    if (state.gold < state.shop.removePrice || state.shop.removed) return false;
    state.gold -= state.shop.removePrice;
    state.shop.removed = true; state.shop.removing = false;
    state.deck.splice(deckIndex, 1);
    sfx.pick(); say(state, "A card was composted. Deck trimmed.");
    return true;
  }
  return false;
}
export function restHeal(state) {
  const healed = Math.min(state.maxHp - state.hp, Math.round(state.maxHp * CONFIG.restHealFraction));
  state.hp += healed;
  state.toast = `🌳 Rested under the old oak: +${healed} HP`;
  sfx.heal();
  leaveRoomToMap(state);
  return healed;
}
export function restUpgrade(state, deckIndex) {
  const inst = state.deck[deckIndex];
  if (!inst || inst.up) return false;
  inst.up = true;
  state.toast = "🌳 Card upgraded under the old oak!";
  sfx.bloom();
  leaveRoomToMap(state);
  return true;
}
const EVENTS = [
  { id: "pond", icon: "🪷", title: "The Mirror Pond", text: "Your reflection winks and holds up a shinier letter. The pond wants a trade.",
    choices: [
      { label: "Trade 8 HP for a relic", hint: "The pond keeps the warmth, you keep the treasure.", run: (s) => { s.hp = Math.max(1, s.hp - 8); const r = randomRelicChoices(s, 1)[0]; if (r) gainRelic(s, r); return "The pond glitters. A relic floats up!"; } },
      { label: "Drink deeply", hint: "Heal 14 HP. It tastes like lemonade and courage.", run: (s) => { s.hp = Math.min(s.maxHp, s.hp + 14); return "Sweet, cold, brave. +14 HP."; } },
      { label: "Walk on", hint: "Reflections are trouble. Gain 20 gold from the path.", run: (s) => { s.gold += 20; return "Someone dropped 20 gold here. Finders keepers."; } },
    ] },
  { id: "hedgehog", icon: "🦔", title: "Madame Prickle's Stall", text: "A hedgehog in spectacles sells \"slightly used\" wonders from a wheelbarrow.",
    choices: [
      { label: "Buy a mystery card for 40 gold", hint: "Could be anything. She swears it is a good one.", run: (s) => { if (s.gold < 40) return "Not enough gold — she shrugs and polishes a thimble."; s.gold -= 40; const pool = draftableCards().filter((c) => c.rarity !== "Common"); s.deck.push(makeCardInstance(pool[Math.floor(s.rng() * pool.length)].id)); return "A fine card joins your deck!"; } },
      { label: "Help restock the stall", hint: "Lose 6 HP to thorns, gain 55 gold in tips.", run: (s) => { s.hp = Math.max(1, s.hp - 6); s.gold += 55; return "Ouch. Worth it: +55 gold."; } },
      { label: "Admire and leave", hint: "Heal 6 HP from pure good manners.", run: (s) => { s.hp = Math.min(s.maxHp, s.hp + 6); return "She beams. +6 HP."; } },
    ] },
  { id: "shrine", icon: "🌻", title: "Shrine of the First Postbee", text: "Stone wings, a bronze letterbox, and a plaque: \"Leave something heavy. Fly lighter.\"",
    choices: [
      { label: "Upgrade a random card", hint: "The shrine hums. One card glows gold.", run: (s) => { const opts = s.deck.filter((c) => !c.up); if (opts.length) opts[Math.floor(s.rng() * opts.length)].up = true; return "A card in your deck shines brighter."; } },
      { label: "Offer 30 gold", hint: "Gain +6 Max HP and heal 6.", run: (s) => { if (s.gold < 30) return "Your pockets are too light for the shrine."; s.gold -= 30; s.maxHp += 6; s.hp = Math.min(s.maxHp, s.hp + 6); return "Warmth spreads through your wings. +6 Max HP."; } },
      { label: "Ring the tiny bell", hint: "Gain a tonic, if you have a free slot.", run: (s) => { const slot = s.tonics.indexOf(null); if (slot < 0) return "Your bag is full; the bell just sounds pretty."; s.tonics[slot] = TONICS[Math.floor(s.rng() * TONICS.length)].id; return "A tonic appears in your bag!"; } },
    ] },
  { id: "storm", icon: "⛈️", title: "A Sudden Petal Storm", text: "Wind tears through the meadow, petals everywhere. Your letter flaps like a flag.",
    choices: [
      { label: "Ride the storm", hint: "50/50: gain 70 gold, or lose 10 HP.", run: (s) => { if (s.rng() < 0.5) { s.gold += 70; return "You surf the petals to a lost coin purse! +70 gold."; } s.hp = Math.max(1, s.hp - 10); return "The storm wins this round. -10 HP."; } },
      { label: "Shelter in a tulip", hint: "Heal 10 HP while petals drum overhead.", run: (s) => { s.hp = Math.min(s.maxHp, s.hp + 10); return "Cosy. +10 HP."; } },
    ] },
];
export function makeEvent(state) {
  const def = EVENTS[Math.floor(state.rng() * EVENTS.length)];
  return { def, outcome: null };
}
export function chooseEvent(state, index) {
  const choice = state.event.def.choices[index];
  if (!choice || state.event.outcome) return false;
  state.event.outcome = choice.run(state);
  sfx.pick();
  return true;
}
export { RELICS };
