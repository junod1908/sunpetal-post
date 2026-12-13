// render-cards.js — one card face, used in hand, draft, shop and deck lists.
import { cardDef } from "./cards-data.js";
import { TYPE_ICONS } from "./config.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export function cardHtml(inst, { cls = "", attrs = "", hotkey = null, playable = null, weather = null, frozen = false } = {}) {
  const def = cardDef(inst);
  const stateCls = (playable === null ? "" : playable ? " playable" : " unplayable") + (frozen ? " frozen" : "");
  // Honest previews on the card face: weather bends this card's numbers, say so.
  const weatherBadge = frozen ? '<div class="frozen-badge">❄ FROZEN</div>'
    : weather === "sunny" && def.type === "Strike" ? '<div class="weather-badge sunny">☀ +2 damage</div>'
    : weather === "rainy" && def.type === "Skill" ? '<div class="weather-badge rainy">🌧 +3 Block</div>'
    : "";
  return `<div class="card type-${def.type}${stateCls} ${cls}" ${attrs} title="${esc(def.name)} — ${esc(def.text)}">
    <div class="cost">${def.cost}</div>
    <div class="chead">${TYPE_ICONS[def.type]} ${def.type.toUpperCase()}</div>
    ${hotkey !== null ? `<div class="hotkey">${hotkey}</div>` : ""}
    <div class="cicon">${def.icon}</div>
    <div class="cname">${esc(def.name)}</div>
    <div class="ctext">${esc(def.text)}</div>${weatherBadge}
    <div class="crarity ${def.rarity}">◆ ${def.rarity.toUpperCase()} · ${def.target === "all" ? "→ ALL" : def.target === "enemy" ? "→ ENEMY" : "→ PIP"} ◆</div>
  </div>`;
}
export function deckGridHtml(state, action) {
  const sorted = state.deck.slice().sort((a, b) => a.id.localeCompare(b.id));
  return `<div class="deck-grid">${sorted.map((inst) => {
    const realIndex = state.deck.indexOf(inst);
    const alreadyUpgraded = action === "rest-upgrade" && inst.up;
    return cardHtml(inst, {
      cls: alreadyUpgraded ? "unplayable" : "",
      attrs: alreadyUpgraded ? "" : `data-action="${action}" data-index="${realIndex}"`,
    });
  }).join("")}</div>`;
}
