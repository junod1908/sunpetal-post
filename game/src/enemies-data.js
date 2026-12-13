// enemies-data.js — the grumpy garden and Madame Frostmoth. Each foe cycles a fixed,
// readable intent pattern: the bubble over its head always tells the truth. Some foes
// numb/freeze Pip's Power cards for a turn — an intent aimed straight at the Bloom.
export const ENEMIES = {
  beetle: { name: "Bramble Beetle", hp: 34, art: "beetle", blurb: "Hates mornings. And mail.",
    pattern: [["attack", 8], ["attack", 6], ["defend", 8], ["attack", 10]] },
  wasp: { name: "Sting Wasp", hp: 26, art: "wasp", blurb: "Fast, rude, allergic to letters.",
    pattern: [["attack", 5], ["freeze", 0], ["buff", 2], ["attack", 7]] },
  snail: { name: "Grumble Snail", hp: 44, art: "snail", blurb: "Slowly furious since spring.",
    pattern: [["defend", 10], ["attack", 9], ["debuff", 1], ["attack", 11]] },
  ant: { name: "Thorn Ant", hp: 24, art: "ant", blurb: "Tiny. Organised. Bites ankles.",
    pattern: [["attack", 6], ["buff", 2], ["attack", 8], ["attack", 6]] },
  frog: { name: "Puddle Frog", hp: 38, art: "frog", blurb: "Croaks at dawn. On purpose.",
    pattern: [["attack", 7], ["debuff", 1], ["attack", 9], ["defend", 7]] },
  mite: { name: "Velvet Mite", hp: 30, art: "mite", blurb: "Soft outside, spite inside.",
    pattern: [["freeze", 0], ["attack", 8], ["attack", 8], ["defend", 6]] },
  mantis: { name: "Elder Mantis", hp: 78, art: "mantis", elite: true, blurb: "Has judged every letter since 1902.",
    pattern: [["attack", 11], ["charge", 20], ["attack", 20], ["defend", 12], ["buff", 2]] },
  toad: { name: "Baron Bogtoad", hp: 92, art: "toad", elite: true, blurb: "Taxes every puddle crossing.",
    pattern: [["attack", 12], ["debuff", 2], ["attack", 14], ["defend", 14]] },
  frostmoth: { name: "Madame Frostmoth", hp: 165, art: "frostmoth", boss: true, blurb: "She froze the bell tower. Deliver anyway.",
    pattern: [["attack", 12], ["freeze", 0], ["charge", 24], ["attack", 24], ["defend", 16], ["buff", 2]] },
};
export const BATTLE_POOLS = [
  [["beetle"], ["wasp"], ["ant", "ant"]],
  [["beetle", "ant"], ["snail"], ["wasp", "mite"], ["frog"]],
  [["beetle", "wasp"], ["snail", "ant"], ["frog", "mite"], ["wasp", "wasp"]],
  [["snail", "frog"], ["beetle", "mite"], ["frog", "wasp"], ["beetle", "beetle"]],
];
export const ELITE_POOL = [["mantis"], ["toad"]];
export function intentLabel(intent, trueAmount, enemyKind) {
  if (!intent) return "";
  switch (intent.kind) {
    case "attack": return `⚔ Hits for ${trueAmount ?? intent.amount}`;
    case "defend": return `🛡 Blocks ${intent.amount}`;
    case "buff": return `💪 Gains +${intent.amount} Strength`;
    case "debuff": return `🍯 Weakens you ${intent.amount}`;
    case "charge": return `❄ Charging ${trueAmount ?? intent.amount}…`; // trueAmount = the hit that actually lands
    case "freeze": return enemyKind === "frostmoth" ? "❄ Freezes Powers" : "💉 Numbs Powers";
    default: return intent.kind;
  }
}
export function poolForFloor(floor) {
  if (floor <= 1) return BATTLE_POOLS[0];
  if (floor <= 4) return BATTLE_POOLS[1];
  if (floor <= 7) return BATTLE_POOLS[2];
  return BATTLE_POOLS[3];
}
