// draft.js — the 1-of-3 card reward after a battle, plus elite relic spoils.
import { draftableCards } from "./cards-data.js";
import { RELICS } from "./relics-data.js";
import { weightedPick, shuffle } from "./rng.js";
import { makeCardInstance, say } from "./state.js";
import { sfx } from "./audio.js";

export function makeDraft(state, kind) {
  const pool = draftableCards();
  const choices = [];
  const weights = kind === "elite" ? [["Common", 3], ["Uncommon", 5], ["Rare", 3]] : [["Common", 6], ["Uncommon", 3.4], ["Rare", 1.1]];
  let guard = 0;
  while (choices.length < 3 && guard++ < 60) {
    const rarity = weightedPick(state.rng, weights);
    const options = pool.filter((c) => c.rarity === rarity && !choices.includes(c.id));
    if (options.length) choices.push(options[Math.floor(state.rng() * options.length)].id);
  }
  let relic = null;
  if (kind === "elite") {
    const unowned = RELICS.filter((r) => !state.relics.includes(r.id));
    if (unowned.length) relic = unowned[Math.floor(state.rng() * unowned.length)].id;
  }
  return { choices, relic, kind };
}
export function takeDraftCard(state, index) {
  const id = state.draft.choices[index];
  if (!id) return false;
  state.deck.push(makeCardInstance(id));
  say(state, `Drafted a new card. Deck is now ${state.deck.length} cards.`);
  sfx.pick();
  finishDraft(state);
  return true;
}
export function skipDraft(state) {
  state.gold += 8;
  say(state, "Skipped the draft for 8 gold.");
  sfx.gold();
  finishDraft(state);
}
function finishDraft(state) {
  if (state.draft && state.draft.relic) gainRelic(state, state.draft.relic);
  state.draft = null;
  state.screen = "map";
}
export function gainRelic(state, relicId) {
  if (state.relics.includes(relicId)) { state.gold += 40; return; }
  state.relics.push(relicId);
  if (relicId === "bell-charm") { state.maxHp += 12; state.hp = Math.min(state.maxHp, state.hp + 12); }
  say(state, `Relic gained: ${relicId}.`);
  sfx.bloom();
}
export function randomRelicChoices(state, count = 1) {
  const unowned = shuffle(state.rng, RELICS.filter((r) => !state.relics.includes(r.id)));
  return unowned.slice(0, count).map((r) => r.id);
}
