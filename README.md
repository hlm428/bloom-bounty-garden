# Bloom & Bounty — a four-season garden game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/hlm428/bloom-bounty-garden/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/hlm428/bloom-bounty-garden/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

[Bloom & Bounty on make.fun](https://make.fun/c/best-gardening-game-20261201-2200)

Hoe a bed, plant a seed, water it every day. Crops grow through four visible
stages — harvest when they glow gold. Sell the harvest at the market basket,
buy more seeds, unlock Sunflower (harvest 5 crops) and Pumpkin (Summer).
Let a crop go two dry days and it wilts. Four seasons, seven days each,
28 days a game.

**Score = coins + harvests × 20 + unlocked seeds × 50**, printed with its
breakdown on the season summary screen.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). No build step, no network requests, no libraries:
plain Canvas 2D + vanilla JS, all art and sounds drawn and synthesized in code.

- **Mouse:** click a bed to use the tool in hand. Click the toolbar to switch
  tools, click a seed slot to pick a seed.
- **Keys:** 1–4 pick a seed · H hoe · C watering can · V harvest · B backpack ·
  Enter end day · P pause · M mute · R restart after the season ends.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop + state machine
- `game/src/config.js` — every number: prices, growth days, score formula
- `game/src/world.js` — garden state and rules (till / plant / water / harvest / sell)
- `game/src/crops.js` — growth stages and hand-drawn crop art
- `game/src/player.js` — the gardener and the watering can
- `game/src/render.js` — the garden scene (beds, sky, fence, bees, season tint)
- `game/src/ui.js` — HUD, calendar, backpack, market, title / pause / summary
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/shots.js` — deterministic staged scenes for the screenshots
- `main.ts` — builds `/output` (game + screenshots + dossier.json)

## Screenshots

1. **Cover** — Spring day 3: beds at three growth stages, gardener watering,
   coins, seed + harvest inventory, season calendar.
2. **Summer** — a sunflower field in bloom, bees, watering can at work.
3. **Harvest** — ripe pumpkins glowing, backpack open, market basket.
4. **Autumn** — orange dusk, one wilted crop, pumpkin seeds newly unlocked.

Built for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200?ref=400yns85) — $100, top 50 share.
