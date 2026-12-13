// hud.js — the battle HUD bar: route pill (floor → boss), Pip's status, and the
// big weather pill that states this floor's rule where the numbers change.
import { isMuted } from "./audio.js";
import { esc } from "./render-cards.js";
import { weatherForFloor, weatherPillText } from "./weather.js";

// Compact route pill instead of a full strip: the branching map itself is one
// keypress away (M), and the freed vertical space belongs to the fighters.
export function routePillHtml(state) {
  const floors = state.map.length;
  const dots = state.map.map((_, f) =>
    `<span class="route-dot${f < state.floor ? " done" : f === state.floor ? " here" : ""}"></span>`).join("");
  return `<span class="hud-chip route" title="Route progress to Madame Frostmoth — press M for the full branching map">🗺 Floor ${state.floor + 1}/${floors} <span class="route-dots">${dots}</span> → 🦋</span>`;
}
export function weatherPillHtml(state) {
  const weather = state.battle && state.screen === "battle" ? state.battle.weather : weatherForFloor(state.seed, state.floor);
  return `<span class="hud-chip weather ${weather}" title="This floor's weather bends the battle numbers">${esc(weatherPillText(weather))}</span>`;
}
export function hudBarHtml(state) {
  return `<div id="hudbar">
    <span class="title">🌻 Sunpetal Post</span>
    ${routePillHtml(state)}
    <span class="hud-chip hp">❤️ Pip ${state.hp}/${state.maxHp}</span>
    <span class="hud-chip gold">🪙 ${state.gold}</span>
    <span class="hud-chip">🃏 Deck ${state.deck.length}</span>
    <span class="spacer"></span>
    ${weatherPillHtml(state)}
    <button class="hud-btn" data-action="toggle-map">🗺 MAP (M)</button>
    <button class="hud-btn" data-action="toggle-mute" title="Toggle sound">${isMuted() ? "🔇" : "🔊"}</button>
    <button class="hud-btn" data-action="new-run">↻ NEW</button>
  </div>`;
}
export function bannerHtml(state) {
  if (!state.banner) return "";
  return `<div id="banner" class="${state.banner.cls || ""}">${esc(state.banner.text)}${state.banner.sub ? `<small>${esc(state.banner.sub)}</small>` : ""}</div>`;
}
export function floatersHtml(state) {
  const fl = state.floaters.map((f) => `<div class="floater ${f.cls}" style="left:${f.x}px;top:${f.y}px">${esc(f.text)}</div>`).join("");
  const petals = state.petals.map((p) => `<div class="petal-burst" style="left:${p.x}px;top:${p.y}px;--dx:${p.dx}px;--dy:${p.dy}px">${p.g}</div>`).join("");
  return fl + petals;
}
export function toastHtml(state) {
  return state.toast ? `<div id="toast">${esc(state.toast)}</div>` : "";
}
