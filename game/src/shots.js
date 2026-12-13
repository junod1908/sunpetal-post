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
    state.draft = { choices: ["petal-relay", "second-bloom", "sunletter-surge"], relic: null, kind: "battle" };
    state.screen = "draft";
    return;
  }
  if (shot === "map") {
    advanceToFloor(state, 5); richDeck(state);
    // Stand on a node that actually branches, so the route choice reads at a glance.
    const branch = state.map[5].find((n) => n.next.length >= 2);
    if (branch) { branch.done = true; state.currentNodeId = branch.id; }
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
    b.hand = ["rainbow-arc", "second-bloom", "golden-hour", "sunletter-surge", "dew-drop"].map((id) => makeCardInstance(id));
    b.energy = 3; b.block = 9; b.str = 2; b.bloomBonus = 3; // Bloom Ward already played: 6+3+4 crown = 13
    b.typesPlayed = ["Strike", "Skill", "Power"]; b.bloomed = true;
    b.drawPile = state.deck.slice(0, 7); b.discard = state.deck.slice(0, 4); b.exhaust = state.deck.slice(0, 2); // 5 hand + 7 + 4 + 2 = Deck 18
    state.banner = { text: "🌸 BLOOM CHAIN! 🌸", sub: "Power finisher: +1 Energy, draw 1 · 13 damage to ALL · +6 Block", cls: "" };
    addPetalBurst(state, 640, 300);
    addFloater(state, "-13", 965, 215, "dmg big");
    addFloater(state, "🛡 +6", 185, 290, "blocked");
    return;
  }
  // cover: mid-turn battle — two attacking foes, statuses, Bloom 2/3, a hand with a plan.
  advanceToFloor(state, 4); richDeck(state);
  state.hp = 58;
  startBattle(state, "battle");
  const b = state.battle;
  b.enemies = [makeEnemy(state, "beetle", 4), makeEnemy(state, "wasp", 4)];
  b.enemies[0].hp = 27; b.enemies[0].maxHp = 40; b.enemies[0].intent = { kind: "attack", amount: 8 };
  b.enemies[1].hp = 19; b.enemies[1].maxHp = 31; b.enemies[1].intent = { kind: "attack", amount: 6 };
  b.enemies[0].vuln = 1; b.enemies[0].weak = 1; b.enemies[1].poison = 2;
  // A hand with a plan: Vine Lash refunds Energy off the Weak beetle, Mirror Dew
  // answers the 14 incoming, Bloom Ward is the Power finisher for the Bloom.
  b.hand = ["vine-lash", "mirror-dew", "petal-relay", "bloom-ward", "sunbeam"].map((id, i) => makeCardInstance(id, i === 4));
  b.energy = 2; b.block = 7;
  addFloater(state, "-9", 790, 235, "dmg");
  b.typesPlayed = ["Strike", "Skill"]; b.bloomed = false;
  b.drawPile = state.deck.slice(0, 8); b.discard = state.deck.slice(0, 4); b.exhaust = state.deck.slice(0, 1); // 5 hand + 8 + 4 + 1 = Deck 18
  b.targetIdx = 0;
}
export { makeDraft };
