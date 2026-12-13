// render-map.js — the full branching route: pick the next room, see the road to the boss.
import { NODE_ICONS, NODE_LABELS } from "./config.js";
import { reachableFrom } from "./map-gen.js";
import { bellTowerArt } from "./characters.js";

function nodePos(node, floors) {
  return {
    x: 90 + (node.floor / (floors - 1)) * 1030,
    y: 150 + node.x * 400,
  };
}
export function fullMapHtml(state, picking) {
  const floors = state.map.length;
  const pickable = picking ? reachableFrom(state.map, state.currentNodeId) : [];
  let edges = "";
  let nodes = "";
  for (const row of state.map) for (const node of row) {
    const a = nodePos(node, floors);
    for (const nextId of node.next) {
      const target = state.map[node.floor + 1]?.find((n) => n.id === nextId);
      if (!target) continue;
      const b = nodePos(target, floors);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const lit = node.id === state.currentNodeId && pickable.includes(nextId);
      edges += `<div class="map-edge ${lit ? "lit" : ""}" style="left:${a.x}px;top:${a.y}px;width:${len}px;transform:rotate(${ang}rad)"></div>`;
    }
  }
  for (const row of state.map) for (const node of row) {
    const p = nodePos(node, floors);
    const isHere = node.id === state.currentNodeId;
    const canPick = pickable.includes(node.id);
    const cls = [node.type === "boss" ? "boss" : "", isHere ? "here" : node.done ? "done" : "", canPick ? "pickable" : "", !canPick && !node.done && !isHere ? "dim" : ""].join(" ");
    const icon = isHere ? "🐝" : NODE_ICONS[node.type];
    const label = node.type === "boss" ? "FROSTMOTH" : NODE_LABELS[node.type];
    nodes += `<div class="map-node ${cls}" style="left:${p.x}px;top:${p.y}px" ${canPick ? `data-action="pick-node" data-id="${node.id}"` : ""} title="Floor ${node.floor + 1}: ${label}">${icon}<span class="mlbl">${label}</span></div>`;
  }
  const heading = picking ? "🗺 Choose Pip's next room" : "🗺 The road to the bell tower";
  const sub = picking
    ? "Glowing rooms are reachable. ⚔ Battle · 👑 Elite (relic!) · 🌳 Rest · 🧺 Shop · ❓ Event · 🦋 Boss"
    : "You are the bee. The Frostmoth waits at the tower. Press M or MAP to return.";
  return `<div id="fullmap">
    <h1>${heading}</h1><h2>${sub}</h2>
    <div style="position:absolute;right:6px;top:120px;opacity:.95">${bellTowerArt()}</div>
    ${edges}${nodes}
    ${picking ? "" : '<div class="btn-row" style="position:absolute;left:0;right:0;bottom:18px"><button class="big-btn" data-action="toggle-map">← BACK</button></div>'}
  </div>`;
}
