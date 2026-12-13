// shots.js — deterministic screenshot staging via ?shot=cover|draft|map|boss&seed=N.
// Each scene is real game state (same renderers, same rules), arranged mid-run.
import { makeCardInstance } from "./state.js";
import { startBattle, makeEnemy } from "./battle.js";
import { makeDraft } from "./draft.js";
import { addFloater, addPetalBurst } from "./state.js";

function advanceToFloor(state, floor) {
  for (const row of state.map) for (const node of row) if (node.floor < floor && node.col === 0) node.done = true;
  const node = state.map[floor][0];
  node.done = true;
  state.currentNodeId = node.id;
  state.floor = floor;
  return node;
}
function richDeck(state) {
  const extra = ["sunbeam", "ember-seed", "letter-rush", "dawn-chorus", "bark-mail", "triple-peck", "nectar-sip", "sticky-trap"];
  extra.forEach((id, i) => state.deck.push(makeCardInstance(id, i % 3 === 0)));
  state.relics = ["sun-seed", "petal-crown"];
  state.tonics = ["berry-tonic", "spark-tonic"];
  state.gold = 132;
}
export function stageShot(state, shot) {
  if (shot === "draft") {
    advanceToFloor(state, 3); richDeck(state);
    state.hp = 51;
    state.draft = { choices: ["solar-flare", "dawn-chorus", "mirror-dew"], relic: null, kind: "battle" };
    state.screen = "draft";
    return;
  }
  if (shot === "map") {
    advanceToFloor(state, 5); richDeck(state);
    state.hp = 47;
    state.screen = "map";
    return;
  }
  if (shot === "boss") {
    advanceToFloor(state, 11); richDeck(state);
    state.hp = 44;
    startBattle(state, "boss");
    const b = state.battle;
    b.enemies[0].hp = 96; b.enemies[0].maxHp = 165; b.enemies[0].intent = { kind: "charge", amount: 24 };
    b.enemies[0].vuln = 2; b.enemies[0].poison = 4;
    b.hand = ["rainbow-arc", "petal-guard", "golden-hour", "thorn-kick", "dew-drop"].map((id) => makeCardInstance(id));
    b.energy = 3; b.block = 9; b.str = 2;
    b.typesPlayed = ["Strike", "Skill", "Power"]; b.bloomed = true;
    b.drawPile = state.deck.slice(0, 9); b.discard = state.deck.slice(0, 7); b.exhaust = state.deck.slice(0, 2);
    state.banner = { text: "🌸 BLOOM CHAIN! 🌸", sub: "+1 Energy · 13 damage to ALL · +6 Block", cls: "" };
    addPetalBurst(state, 640, 300);
    addFloater(state, "-13", 965, 215, "dmg big");
    addFloater(state, "🛡 +6", 185, 290, "blocked");
    return;
  }
  // cover: mid-turn battle — two foes, two intents, Bloom 2/3, everything readable.
  advanceToFloor(state, 4); richDeck(state);
  state.hp = 58;
  startBattle(state, "battle");
  const b = state.battle;
  b.enemies = [makeEnemy(state, "beetle", 4), makeEnemy(state, "wasp", 4)];
  b.enemies[0].hp = 27; b.enemies[0].maxHp = 40; b.enemies[0].intent = { kind: "attack", amount: 8 };
  b.enemies[1].hp = 19; b.enemies[1].maxHp = 31; b.enemies[1].intent = { kind: "buff", amount: 2 };
  b.enemies[0].vuln = 1;
  b.hand = ["sun-jab", "petal-guard", "spark-pollen", "honey-snare", "dawn-chorus"].map((id) => makeCardInstance(id));
  b.energy = 3; b.block = 7;
  b.typesPlayed = ["Strike", "Skill"]; b.bloomed = false;
  b.drawPile = state.deck.slice(0, 14); b.discard = state.deck.slice(0, 6); b.exhaust = state.deck.slice(0, 1);
  b.targetIdx = 0;
}
export { makeDraft };
