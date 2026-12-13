// render-rooms.js — draft, shop, rest, event and the run's end screens.
import { RELIC_BY_ID, TONIC_BY_ID } from "./relics-data.js";
import { makeCardInstance, runMinutes } from "./state.js";
import { cardHtml, deckGridHtml, esc } from "./render-cards.js";
import { bellTowerArt, pipArt } from "./characters.js";

export function draftHtml(state) {
  const draft = state.draft;
  const relic = draft.relic ? RELIC_BY_ID[draft.relic] : null;
  return `<div class="panel">
    <h1>🌻 Victory! Draft a card</h1>
    <h2>Pick 1 of 3 to grow Pip's deck (now ${state.deck.length} cards) — or skip for 8 gold. ❤️ ${state.hp}/${state.maxHp} · 🪙 ${state.gold}${state.relics.length ? ` · Relics ${state.relics.map((id) => RELIC_BY_ID[id].icon).join(" ")}` : ""}${relic ? ` Elite spoil: ${relic.icon} <b>${esc(relic.name)}</b> — ${esc(relic.text)}` : ""}</h2>
    <div class="draft-row">${draft.choices.map((id, i) =>
      cardHtml(makeCardInstance(id), { cls: "big", attrs: `data-action="draft-pick" data-index="${i}"`, hotkey: i + 1 })).join("")}</div>
    <div class="btn-row"><button class="big-btn ghost" data-action="draft-skip">Skip → +8 gold 🪙</button></div>
  </div>`;
}
export function shopHtml(state) {
  const shop = state.shop;
  if (shop.removing) {
    return `<div class="panel"><h1>🧺 Compost a card</h1>
      <h2>Pay ${shop.removePrice} gold to remove one card from your deck forever. Thinner deck = better draws.</h2>
      ${deckGridHtml(state, "shop-remove")}
      <div class="btn-row"><button class="big-btn ghost" data-action="shop-cancel-remove">← Keep them all</button></div></div>`;
  }
  const cards = shop.cards.map((item, i) => `<div class="shop-item">
    ${cardHtml(makeCardInstance(item.id), { attrs: item.sold ? "" : `data-action="shop-buy-card" data-index="${i}"`, cls: item.sold ? "unplayable" : "playable" })}
    <div class="price">${item.sold ? "SOLD ✓" : `🪙 ${item.price}`}</div></div>`).join("");
  const relic = shop.relic ? `<div class="shop-item"><div class="relic-offer">
    <div class="ricon">${RELIC_BY_ID[shop.relic.id].icon}</div>
    <div class="rname">${esc(RELIC_BY_ID[shop.relic.id].name)}</div>
    <div class="rtext">${esc(RELIC_BY_ID[shop.relic.id].text)}</div></div>
    <div class="price">${shop.relic.sold ? "SOLD ✓" : `<button class="big-btn alt" data-action="shop-buy-relic" ${state.gold < shop.relic.price ? "disabled" : ""}>🪙 ${shop.relic.price}</button>`}</div></div>` : "";
  const tonic = `<div class="shop-item"><div class="relic-offer">
    <div class="ricon">${TONIC_BY_ID[shop.tonic.id].icon}</div>
    <div class="rname">${esc(TONIC_BY_ID[shop.tonic.id].name)}</div>
    <div class="rtext">${esc(TONIC_BY_ID[shop.tonic.id].text)}</div></div>
    <div class="price">${shop.tonic.sold ? "SOLD ✓" : `<button class="big-btn alt" data-action="shop-buy-tonic" ${state.gold < shop.tonic.price || !state.tonics.includes(null) ? "disabled" : ""}>🪙 ${shop.tonic.price}</button>`}</div></div>`;
  return `<div class="panel">
    <h1>🧺 The Basket Shop</h1>
    <h2>"Fresh cards, fair prices!" — you carry 🪙 ${state.gold} gold. Click a card to buy it.</h2>
    <div class="shop-grid">${cards}${relic}${tonic}</div>
    <div class="btn-row">
      <button class="big-btn alt" data-action="shop-start-remove" ${shop.removed || state.gold < shop.removePrice ? "disabled" : ""}>🌱 Compost a card (🪙 ${shop.removePrice})</button>
      <button class="big-btn" data-action="leave-room">Onward to the map 🗺</button>
    </div></div>`;
}
export function restHtml(state) {
  if (state.restMode === "upgrade") {
    return `<div class="panel"><h1>🌳 Upgrade a card</h1>
      <h2>Click a card to upgrade it forever (stronger numbers, same Pip).</h2>
      ${deckGridHtml(state, "rest-upgrade")}
      <div class="btn-row"><button class="big-btn ghost" data-action="rest-back">← Back</button></div></div>`;
  }
  const heal = Math.round(state.maxHp * 0.3);
  return `<div class="panel" style="width:820px">
    <h1>🌳 The Old Oak</h1>
    <h2>Pip parks the letter in a sunbeam. Rest, or sharpen the deck?</h2>
    <div class="choice-list">
      <button class="choice" data-action="rest-heal">😴 Nap in the sunbeam<small>Heal ${heal} HP (30% of max). Now: ${state.hp}/${state.maxHp} HP.</small></button>
      <button class="choice" data-action="rest-choose-upgrade">✨ Upgrade a card<small>Pick one card in your deck to make permanently stronger.</small></button>
    </div></div>`;
}
export function eventHtml(state) {
  const ev = state.event;
  const body = ev.outcome
    ? `<div class="choice-list"><div class="choice" style="cursor:default">${esc(ev.outcome)}</div></div>
       <div class="btn-row"><button class="big-btn" data-action="leave-room">Onward to the map 🗺</button></div>`
    : `<div class="choice-list">${ev.def.choices.map((c, i) =>
        `<button class="choice" data-action="event-choice" data-index="${i}">${esc(c.label)}<small>${esc(c.hint)}</small></button>`).join("")}</div>`;
  return `<div class="panel" style="width:880px">
    <h1>${ev.def.icon} ${esc(ev.def.title)}</h1>
    <h2>${esc(ev.def.text)}</h2>${body}</div>`;
}
export function endHtml(state, won) {
  const cells = [
    [won ? "12/12" : `${state.floor + 1}/12`, "FLOORS"],
    [state.battlesWon, "BATTLES WON"],
    [state.deck.length, "CARDS IN DECK"],
    [state.blooms, "BLOOM CHAINS"],
    [state.turnsTaken, "TURNS"],
    [`${runMinutes(state)}m`, "RUN TIME"],
  ].map(([v, l]) => `<div class="summary-cell"><div class="sv">${v}</div><div class="sl">${l}</div></div>`).join("");
  return `<div class="panel" style="width:920px;top:36px">
    <div style="display:flex;justify-content:center;gap:26px;align-items:flex-end">${pipArt()}${won ? bellTowerArt() : ""}</div>
    <h1>${won ? "🔔 The sun-letter is delivered!" : "💌 The letter falls in the meadow…"}</h1>
    <h2>${won
      ? "Madame Frostmoth thaws, the bell rings noon, and every flower turns to watch Pip fly home. Run complete!"
      : `Pip reached floor ${state.floor + 1} of 12. The route reshuffles — a new draft, a new road, another dawn.`}
      Seed <b>${state.seed}</b> (replay it with ?seed=${state.seed}).</h2>
    <div class="summary-grid">${cells}</div>
    <div class="btn-row"><button class="big-btn" data-action="new-run">🌻 New run — new route, new draft</button></div>
  </div>`;
}
