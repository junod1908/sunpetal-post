// hud.js — the always-on route strip and status bar: where you are, where the boss waits.
import { NODE_ICONS } from "./config.js";
import { RELIC_BY_ID } from "./relics-data.js";
import { isMuted } from "./audio.js";
import { esc } from "./render-cards.js";

// Mini route: one column per floor, nodes stacked, roads drawn, boss at the far end.
export function mapStripHtml(state) {
  const floors = state.map.length;
  const pos = (node) => {
    const row = state.map[node.floor];
    const idx = row.indexOf(node);
    const x = 26 + (node.floor / (floors - 1)) * 92; // percent-ish via px below
    const y = row.length === 1 ? 28 : 9 + (idx / (row.length - 1)) * 38;
    return { xPct: 2 + (node.floor / (floors - 1)) * 90, y, x };
  };
  let edges = "";
  let nodes = "";
  for (const row of state.map) for (const node of row) {
    const a = pos(node);
    for (const nextId of node.next) {
      const target = state.map[node.floor + 1]?.find((n) => n.id === nextId);
      if (!target) continue;
      const b = pos(target);
      const dxPct = b.xPct - a.xPct;
      edges += `<div class="strip-edge" style="left:${a.xPct}%;top:${a.y}px;width:${dxPct}%;transform:rotate(${Math.atan2(b.y - a.y, dxPct * 9)}rad)"></div>`;
    }
  }
  for (const row of state.map) for (const node of row) {
    const p = pos(node);
    const cls = node.type === "boss" ? "boss" : node.id === state.currentNodeId ? "here" : node.done ? "done" : "";
    const icon = node.id === state.currentNodeId ? "🐝" : NODE_ICONS[node.type];
    nodes += `<div class="strip-node ${cls}" style="left:${p.xPct}%;top:${p.y}px" title="Floor ${node.floor + 1}: ${node.type}">${icon}${node.type === "boss" ? '<span class="boss-tag">FROSTMOTH 🦋</span>' : ""}</div>`;
  }
  return `<div id="mapstrip">
    <div class="route-label">🗺 ROUTE<small>FLOOR ${state.floor + 1} / ${floors}</small></div>
    <div id="stripnodes">${edges}${nodes}</div>
  </div>`;
}
export function hudBarHtml(state) {
  const relics = state.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join("");
  return `<div id="hudbar">
    <span class="title">🌻 Sunpetal Post</span>
    <span class="hud-chip hp">❤️ Pip ${state.hp}/${state.maxHp}</span>
    <span class="hud-chip gold">🪙 ${state.gold} gold</span>
    <span class="hud-chip">🃏 Deck ${state.deck.length}</span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <button class="hud-btn" data-action="toggle-map">🗺 MAP (M)</button>
    <button class="hud-btn" data-action="toggle-mute">${isMuted() ? "🔇 SOUND OFF" : "🔊 SOUND ON"}</button>
    <button class="hud-btn" data-action="new-run">↻ NEW RUN</button>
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
