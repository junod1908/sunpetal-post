// config.js — every tuning number for a Sunpetal Post run, in one place.
export const CONFIG = {
  stageWidth: 1280,
  stageHeight: 720,
  playerMaxHp: 70,
  baseEnergy: 3,
  drawPerTurn: 5,
  handLimit: 10,
  startingGold: 60,
  mapFloors: 12,            // floor 12 (index 11) is the Frostmoth
  restHealFraction: 0.3,
  bloomDamage: 6,           // Bloom Chain: play Strike + Skill + Power in one turn
  bloomBlock: 6,
  bloomEnergy: 1,
  tonicSlots: 2,
  shopCardPrices: { Common: 45, Uncommon: 70, Rare: 120 },
  shopRelicPrice: 140,
  shopRemovePrice: 75,
  battleGold: [14, 24],
  eliteGold: [35, 50],
};
export const CARD_TYPES = ["Strike", "Skill", "Power"];
export const TYPE_ICONS = { Strike: "⚔", Skill: "🛡", Power: "✿" };
export const NODE_ICONS = { battle: "⚔", elite: "👑", rest: "🌳", shop: "🧺", event: "❓", boss: "🦋" };
export const NODE_LABELS = { battle: "BATTLE", elite: "ELITE", rest: "REST", shop: "SHOP", event: "EVENT", boss: "BOSS" };
