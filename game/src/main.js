// main.js — boot Sunpetal Post straight into the first fight, wire actions to screens.
// No title screen: Pip, the foe, its intent bubble, your hand and the route are
// all readable in the first three seconds. ?seed=N replays a run; ?shot= stages scenes.
import { newRun, say, makeCardInstance, addFloater, addPetalBurst } from "./state.js";
import { startBattle, playCard, requestEndTurn, toggleGust, gustRedraw, useTonic, makeEnemy } from "./battle.js";
import { weatherForFloor } from "./weather.js";
import { bloomOrderFor, possibleBloomOrders } from "./effects.js";
import { takeDraftCard, skipDraft } from "./draft.js";
import { enterNode, leaveRoomToMap, buyShopCard, buyShopRelic, buyShopTonic, removeDeckCard, restHeal, restUpgrade, chooseEvent } from "./rooms.js";
import { hudBarHtml, bannerHtml, floatersHtml, toastHtml } from "./hud.js";
import { battleHtml } from "./render-battle.js";
import { fullMapHtml } from "./render-map.js";
import { draftHtml, shopHtml, restHtml, eventHtml, endHtml } from "./render-rooms.js";
import { bindInput, fitStage } from "./input.js";
import { toggleMute, sfx } from "./audio.js";

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get("seed") ?? "", 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 900000) + 1000;
const shot = params.get("shot");

let state = newRun(seed);
const app = document.getElementById("app");
const status = document.getElementById("status");
fitStage(document.getElementById("stage"));

let floaterTimer = null;
function render() {
  let body = "";
  if (state.screen === "battle") body = battleHtml(state);
  else if (state.screen === "draft") body = draftHtml(state);
  else if (state.screen === "shop") body = shopHtml(state);
  else if (state.screen === "rest") body = restHtml(state);
  else if (state.screen === "event") body = eventHtml(state);
  else if (state.screen === "win") body = endHtml(state, true);
  else if (state.screen === "lose") body = endHtml(state, false);
  else if (state.screen === "map") body = fullMapHtml(state, true);
  const overlay = state.mapOverlay && state.screen !== "map" ? fullMapHtml(state, false) : "";
  // The HUD bar belongs to battle; draft/map/rooms run full-bleed so their
  // cards and route read as large as possible.
  const hud = state.screen === "battle" && !overlay ? hudBarHtml(state) : "";
  app.innerHTML = hud + body + overlay + bannerHtml(state) + floatersHtml(state) + toastHtml(state);
  const last = state.log[state.log.length - 1];
  if (last) status.textContent = last;
  // Floating numbers clean themselves up; shot scenes keep theirs for the camera.
  if (!shot && (state.floaters.length || state.petals.length)) {
    clearTimeout(floaterTimer);
    floaterTimer = setTimeout(() => { state.floaters = []; state.petals = []; render(); }, 1250);
  }
  if (state.toast && !shot) {
    const toast = state.toast;
    setTimeout(() => { if (state.toast === toast) { state.toast = null; render(); } }, 2600);
  }
}
function freshRun(newSeed) {
  state = newRun(newSeed ?? Math.floor(Math.random() * 900000) + 1000);
  state.render = render;
  const start = state.map[0][1] || state.map[0][0];
  start.done = true;
  startBattle(state, "battle");
  say(state, "Pip sets off with the sun-letter. First foe ahead — check its bubble!");
  render();
}
function dispatch(action, data) {
  const index = Number.parseInt(data.index ?? "", 10);
  switch (action) {
    case "play-card":
      // With Gust armed, clicking a hand card redraws it instead of playing it.
      if (state.battle?.gustArmed) { if (gustRedraw(state, index)) render(); }
      else if (playCard(state, index)) render();
      break;
    case "gust": if (toggleGust(state)) render(); break;
    case "hotkey-card":
      if (state.mapOverlay) break;
      if (state.screen === "battle" && state.battle?.gustArmed) { if (gustRedraw(state, index)) render(); }
      else if (state.screen === "battle" && playCard(state, index)) render();
      else if (state.screen === "draft" && index < 3) { takeDraftCard(state, index); render(); }
      break;
    case "target-enemy":
      if (state.battle && state.battle.enemies[index]?.hp > 0) { state.battle.targetIdx = index; sfx.pick(); render(); }
      break;
    case "cycle-target": {
      const b = state.battle; if (!b) break;
      const alive = b.enemies.map((e, i) => i).filter((i) => b.enemies[i].hp > 0);
      const at = alive.indexOf(b.targetIdx);
      b.targetIdx = alive[(at + 1) % alive.length] ?? 0;
      render();
      break;
    }
    case "end-turn": if (!state.mapOverlay && state.screen === "battle" && requestEndTurn(state)) render(); break;
    case "use-tonic": if (useTonic(state, index)) render(); break;
    case "draft-pick": takeDraftCard(state, index); render(); break;
    case "draft-skip": skipDraft(state); render(); break;
    case "pick-node": if (state.screen === "map") { enterNode(state, data.id); render(); } break;
    case "toggle-map": state.mapOverlay = !state.mapOverlay; render(); break;
    case "close-map": state.mapOverlay = false; render(); break;
    case "toggle-mute": toggleMute(); render(); break;
    case "new-run": freshRun(); break;
    case "leave-room": leaveRoomToMap(state); render(); break;
    case "shop-buy-card": if (buyShopCard(state, index)) render(); break;
    case "shop-buy-relic": if (buyShopRelic(state)) render(); break;
    case "shop-buy-tonic": if (buyShopTonic(state)) render(); break;
    case "shop-start-remove": state.shop.removing = true; render(); break;
    case "shop-cancel-remove": state.shop.removing = false; render(); break;
    case "shop-remove": if (removeDeckCard(state, index)) render(); break;
    case "rest-heal": restHeal(state); render(); break;
    case "rest-choose-upgrade": state.restMode = "upgrade"; render(); break;
    case "rest-back": state.restMode = null; render(); break;
    case "rest-upgrade": if (restUpgrade(state, index)) render(); break;
    case "event-choice": if (chooseEvent(state, index)) render(); break;
    default: break;
  }
}
state.render = render;
bindInput(app, dispatch);
if (shot) {
  document.getElementById("stage").classList.add("shot");
  stageShotScene(state, shot);
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  const start = state.map[0][1] || state.map[0][0];
  start.done = true;
  startBattle(state, "battle");
  say(state, "Pip sets off with the sun-letter. First foe ahead — check its bubble!");
  render();
}
// Test hook for automated playtests (handle on the live run and its rules).
window.__sunpetal = { get state() { return state; }, dispatch, startBattle, enterNode, weatherForFloor, bloomOrderFor, possibleBloomOrders };

// Screenshot staging (?shot=cover|draft|map|boss): real game state arranged
// mid-run, rendered by the same screens a player sees.
function stageShotScene(state, shot) {
  const advanceToFloor = (floor) => {
    for (const row of state.map) for (const node of row) if (node.floor < floor && node.col === 0) node.done = true;
    const node = state.map[floor][0];
    node.done = true;
    state.currentNodeId = node.id;
    state.floor = floor;
    return node;
  };
  const richDeck = () => {
    const extra = ["sunbeam", "ember-seed", "letter-rush", "dawn-chorus", "bark-mail", "triple-peck", "nectar-sip", "sticky-trap"];
    extra.forEach((id, i) => state.deck.push(makeCardInstance(id, i % 3 === 0)));
    state.relics = ["sun-seed", "petal-crown"];
    state.tonics = ["berry-tonic", "spark-tonic"];
    state.gold = 132;
  };
  if (shot === "draft") {
    advanceToFloor(3); richDeck();
    state.hp = 51;
    state.draft = { choices: ["sunshower", "second-bloom", "golden-hour"], relic: null, kind: "battle" };
    state.screen = "draft";
    return;
  }
  if (shot === "map") {
    advanceToFloor(5); richDeck();
    const branch = state.map[5].find((n) => n.next.length >= 2);
    if (branch) { branch.done = true; state.currentNodeId = branch.id; }
    state.hp = 47;
    state.screen = "map";
    return;
  }
  if (shot === "boss") {
    advanceToFloor(11); richDeck();
    state.hp = 44;
    startBattle(state, "boss"); // floor 12 is always Frosty: Blooms +4, Powers cost 1 less (Golden Hour shows 1)
    const b = state.battle;
    b.enemies[0].hp = 74; b.enemies[0].maxHp = 165; // below half: phase 2, hits +5
    b.enemies[0].phase2 = true; b.enemies[0].str = 2;
    b.enemies[0].intent = { kind: "charge", amount: 29 }; // 24 base +2 floor +3 phase 2; bubble previews the true 31
    b.enemies[0].vuln = 2; b.enemies[0].poison = 4;
    b.hand = ["rainbow-arc", "second-bloom", "golden-hour", "sunletter-surge", "dew-drop"].map((id) => makeCardInstance(id));
    b.energy = 3; b.block = 9; b.str = 2; b.bloomBonus = 3;
    b.typesPlayed = ["Strike", "Skill", "Power"]; b.bloomed = true; b.bloomOrderName = "Sunburst";
    b.drawPile = state.deck.slice(0, 7); b.discard = state.deck.slice(0, 4); b.exhaust = state.deck.slice(0, 2);
    // Sunburst order +5, Frosty +4, Bloom Ward +3, Petal Crown +4: 6+5+4+3+4 = 22.
    state.banner = { text: "☀️ SUNBURST BLOOM!", sub: "Sunburst +5 · ❄ Frosty +4 · 22 dmg to ALL · +6 Block · +1 Energy, draw 1", cls: "" };
    addPetalBurst(state, 640, 240);
    addFloater(state, "-22", 965, 196, "dmg big");
    addFloater(state, "🛡 +6", 185, 262, "blocked");
    return;
  }
  // cover: mid-turn Sunny battle — Bloom 2/3 with the Sunburst payoff previewed,
  // and the wasp about to numb Pip's Powers if the Bloom waits a turn.
  advanceToFloor(4); richDeck();
  state.hp = 58;
  startBattle(state, "battle");
  const b = state.battle;
  b.enemies = [makeEnemy(state, "beetle", 4), makeEnemy(state, "wasp", 4)];
  b.enemies[0].hp = 27; b.enemies[0].maxHp = 40; b.enemies[0].intent = { kind: "attack", amount: 8 };
  b.enemies[1].hp = 19; b.enemies[1].maxHp = 31; b.enemies[1].intent = { kind: "freeze", amount: 0 };
  b.enemies[0].vuln = 1; b.enemies[0].weak = 1; b.enemies[1].poison = 2;
  b.hand = ["vine-lash", "mirror-dew", "petal-relay", "bloom-ward", "sunbeam"].map((id, i) => makeCardInstance(id, i === 4));
  b.energy = 2; b.block = 7;
  addFloater(state, "-9", 790, 205, "dmg");
  addFloater(state, "☀ +2", 790, 148, "info");
  addFloater(state, "🛡 +7", 185, 262, "blocked");
  b.typesPlayed = ["Strike", "Skill"]; b.bloomed = false;
  b.drawPile = state.deck.slice(0, 8); b.discard = state.deck.slice(0, 4); b.exhaust = state.deck.slice(0, 1);
  b.targetIdx = 0;
}
