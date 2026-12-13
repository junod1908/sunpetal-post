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
TURN (E) — with Energy and a playable card left, END TURN asks once before
it commits, so a mis-click never wastes a turn. M opens the route map. Every run is a branching road of battles,
elites, rests, shops and odd little events that ends at the boss.

**Systems:** energy / draw / discard / exhaust piles · enemy intents with
exact numbers (attack, defend, buff, charge — and foes that numb your Power
cards to break next turn's Bloom) · block, strength, weak, vulnerable,
poison and burn · the Bloom Chain — play Strike + Skill + Power in one turn
and the meadow blooms back; the finisher type pays a bonus (Strike +6
damage, Skill +8 Block, Power +1 Energy and a draw) and the full ORDER of
the three types names the Bloom with a second bonus (Sunburst, Petal Aegis,
Dawn Relay, Thorn Finale, Rooted Bloom, Solar Lance), previewed live in the
tracker (at 2/3 it totals the whole Bloom, base included) · **weather** —
every floor forecasts its sky on the map before you pick a room, and each
sky changes a line of play, not just a number: Sunny (Strikes +2, a Strike
KO refunds 1 Energy once per turn), Rainy (Skills +3 Block, Poison ticks
+1, leftover Block carries into next turn), Frosty (Blooms +4, Power cards
cost 1 less), Windy (draw +1, enemy hits −1, and a GUST button redraws one
chosen card each turn) · 39 cards including Bloom and weather payoffs (Petal Relay, Second
Bloom, Rain Barrel, Gale Post) · draft 1 of 3 after every battle, upgrade or
heal at rests, buy and remove cards at shops, relics from elites, seeded
runs (`?seed=N`) and a run summary at the bell tower.

Runs offline from `game/index.html`, no build step, no libraries.
One job per file under `game/src/`: card/enemy/relic data, weather forecast
and rules, run state, map generation, battle rules, enemy intents, the
status clock, effects and Bloom orders, draft and room logic, character
art, battle/map/card rendering,
HUD, sound and input; styling lives in `game/style.css`.
