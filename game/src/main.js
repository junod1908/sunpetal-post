// main.js — boot Sunpetal Post straight into the first fight, wire actions to screens.
// No title screen: Pip, the foe, its intent bubble, your hand and the route are
// all readable in the first three seconds. ?seed=N replays a run; ?shot= stages scenes.
import { newRun, say } from "./state.js";
import { startBattle, playCard, endTurn, useTonic } from "./battle.js";
import { takeDraftCard, skipDraft } from "./draft.js";
import { enterNode, leaveRoomToMap, buyShopCard, buyShopRelic, buyShopTonic, removeDeckCard, restHeal, restUpgrade, chooseEvent } from "./rooms.js";
import { mapStripHtml, hudBarHtml, bannerHtml, floatersHtml, toastHtml } from "./hud.js";
import { battleHtml } from "./render-battle.js";
import { fullMapHtml } from "./render-map.js";
import { draftHtml, shopHtml, restHtml, eventHtml, endHtml } from "./render-rooms.js";
import { bindInput, fitStage } from "./input.js";
import { stageShot } from "./shots.js";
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
  app.innerHTML = mapStripHtml(state) + hudBarHtml(state) + body + overlay + bannerHtml(state) + floatersHtml(state) + toastHtml(state);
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
    case "play-card": if (playCard(state, index)) render(); break;
    case "hotkey-card":
      if (state.mapOverlay) break;
      if (state.screen === "battle" && playCard(state, index)) render();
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
    case "end-turn": if (!state.mapOverlay && state.screen === "battle" && endTurn(state)) render(); break;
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
  stageShot(state, shot);
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  const start = state.map[0][1] || state.map[0][0];
  start.done = true;
  startBattle(state, "battle");
  say(state, "Pip sets off with the sun-letter. First foe ahead — check its bubble!");
  render();
}
// Test hook for automated playtests (read-only handle on the live run).
window.__sunpetal = { get state() { return state; }, dispatch };
