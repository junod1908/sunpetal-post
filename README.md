# Sunpetal Post

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/junod1908/sunpetal-post/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/junod1908/sunpetal-post/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entered in the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

Pip the bee courier must carry the sun-letter across a bright flower meadow
to the bell tower — past grumpy aphids, thorn beetles and the Frost Moth who
wants winter to come early. You start mid-battle: your hand, your energy,
the enemies and exactly what they will do next are all on screen at once.

**Play:** click a card (or press 1–9), click an enemy to aim it, then END
TURN (E). M opens the route map. Every run is a branching road of battles,
elites, rests, shops and odd little events that ends at the boss.

**Systems:** energy / draw / discard / exhaust piles · enemy intents with
exact numbers (attack, defend, buff, charge) · block, strength, weak,
vulnerable, poison and burn · the Bloom Chain — play Strike + Skill + Power
in one turn and the meadow blooms back, and the finisher type decides the
bonus (Strike +6 damage, Skill +8 Block, Power +1 Energy and a draw), so
type order is a decision · 36 cards including Bloom payoffs (Petal Relay,
Second Bloom, Sunletter Surge) · draft 1 of 3 after every battle,
upgrade or heal at rests, buy and remove cards at shops, relics from
elites, seeded runs (`?seed=N`) and a run summary at the bell tower.

Runs offline from `game/index.html`, no build step, no libraries.
One job per file under `game/src/`: card/enemy/relic data, run state,
map generation, battle rules, effects, draft and room logic, character
art, battle/map/card rendering, HUD, sound, input and screenshot staging.
