// relics-data.js — passive treasures from elites, events and the shop basket.
export const RELICS = [
  { id: "sun-seed", name: "Sun Seed", icon: "🌻", text: "+1 Energy on the first turn of each battle." },
  { id: "dew-charm", name: "Dew Charm", icon: "💎", text: "Start each battle with 8 Block." },
  { id: "swift-wings", name: "Swift Wings", icon: "🪽", text: "Draw 1 extra card each turn." },
  { id: "amber-heart", name: "Amber Heart", icon: "🧡", text: "Heal 6 HP after every battle." },
  { id: "golden-stamp", name: "Golden Stamp", icon: "🏅", text: "Gain 50% more gold from battles." },
  { id: "petal-crown", name: "Petal Crown", icon: "👑", text: "Your Bloom Chain deals +4 damage." },
  { id: "iron-quill", name: "Iron Quill", icon: "🪶", text: "Start each battle with 1 Strength." },
  { id: "lucky-clover", name: "Lucky Clover", icon: "🍀", text: "Shop prices are 25% cheaper." },
  { id: "bell-charm", name: "Bell Charm", icon: "🔔", text: "+12 Max HP, and heal 12 now." },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const TONICS = [
  { id: "berry-tonic", name: "Berry Tonic", icon: "🍓", text: "Heal 12 HP." },
  { id: "spark-tonic", name: "Spark Tonic", icon: "⚡", text: "Gain 2 Energy." },
  { id: "bark-tonic", name: "Bark Tonic", icon: "🛡️", text: "Gain 12 Block." },
  { id: "sting-tonic", name: "Sting Tonic", icon: "🐝", text: "Deal 10 damage to ALL enemies." },
];
export const TONIC_BY_ID = Object.fromEntries(TONICS.map((t) => [t.id, t]));
