// map-gen.js — a branching 12-floor route through the meadow to the bell tower.
import { CONFIG } from "./config.js";
import { randInt, weightedPick } from "./rng.js";

export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < CONFIG.mapFloors; f++) {
    if (f === CONFIG.mapFloors - 1) {
      floors.push([{ id: `n${f}-0`, floor: f, col: 0, x: 0.5, type: "boss", next: [], done: false }]);
      continue;
    }
    const count = f === 0 ? 3 : randInt(rng, 2, 4);
    const row = [];
    for (let c = 0; c < count; c++) {
      row.push({
        id: `n${f}-${c}`, floor: f, col: c,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * c) / (count - 1) + (rng() - 0.5) * 0.05,
        type: nodeTypeFor(rng, f), next: [], done: false,
      });
    }
    floors.push(row);
  }
  // Guarantee the road breathes: a rest before the boss, shops and elites along the way.
  floors[CONFIG.mapFloors - 2].forEach((n, i) => { if (i % 2 === 0) n.type = "rest"; });
  ensureType(floors, rng, "shop", 3, 8);
  ensureType(floors, rng, "elite", 4, 9);
  ensureType(floors, rng, "event", 2, 9);
  // Wire each node to the nearest one or two nodes on the next floor.
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const sorted = floors[f + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && Math.abs(sorted[1].x - node.x) < 0.34 && rng() < 0.75) node.next.push(sorted[1].id);
    }
    // No orphan rooms: every next-floor node gets at least one road in.
    for (const target of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(target.id))) {
        const nearest = floors[f].slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return floors;
}
function nodeTypeFor(rng, floor) {
  if (floor === 0) return "battle";
  if (floor === 1) return weightedPick(rng, [["battle", 7], ["event", 2], ["shop", 1]]);
  return weightedPick(rng, [["battle", 52], ["elite", 13], ["rest", 12], ["shop", 11], ["event", 12]]);
}
function ensureType(floors, rng, type, lo, hi) {
  const rows = floors.slice(lo, hi + 1);
  if (rows.some((row) => row.some((n) => n.type === type))) return;
  const row = rows[randInt(rng, 0, rows.length - 1)];
  row[randInt(rng, 0, row.length - 1)].type = type;
}
export function nodeById(map, id) {
  for (const row of map) for (const node of row) if (node.id === id) return node;
  return null;
}
export function reachableFrom(map, currentId) {
  const current = nodeById(map, currentId);
  return current ? current.next.slice() : [];
}
