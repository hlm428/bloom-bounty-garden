// Bloom & Bounty — shots: deterministic staged scenes for the screenshots.
// Each ?shot= scene is a real state of this game's own code (the same world,
// the same render), set up so one frame shows the game at its best:
//   cover   — spring day 3: beds at three growth stages, gardener watering,
//             full HUD (coins, seeds, harvest, season calendar)
//   summer  — summer day 4: a sunflower field in bloom, bees, full basket
//   harvest — summer day 6: ripe pumpkins glowing, backpack open, market basket
//   autumn  — autumn day 6: one wilted crop, new pumpkin seed, orange dusk
import { newCrop } from "./crops.js";
import { spawnBees } from "./world.js";

function setPlot(state, i, { tilled = true, wet = false, crop = null, wateredDays = 0, wateredToday = false, wilted = false }) {
  const p = state.plots[i];
  p.tilled = tilled;
  p.wet = wet;
  p.wilted = wilted;
  p.crop = crop ? { ...newCrop(crop), wateredDays, wateredToday } : null;
}

function stageCommon(state, opts) {
  state.mode = "play";
  state.frozen = true; // time stands still: one clean frame
  state.day = opts.day;
  state.coins = opts.coins;
  state.seeds = { ...opts.seeds };
  state.harvest = { ...opts.harvest };
  state.unlocked = { ...opts.unlocked };
  state.stats.harvested = opts.harvested;
  state.backpackOpen = !!opts.backpackOpen;
  state.tool = opts.tool || "can";
  state.selectedCrop = opts.selectedCrop || "carrot";
  state.waterDrops = opts.drops || [];
  state.toast = opts.toast || "";
  state.toastUntil = 9999;
  if (opts.bees) spawnBees(state, opts.bees);
}

export function applyShot(state, player, name) {
  const all = { carrot: true, tomato: true, sunflower: true, pumpkin: true };
  if (name === "cover") {
    // Spring day 3: carrot sprout, tomato flowering, sunflower mature, plus
    // tilled wet beds waiting for seed — three stages in one frame.
    stageCommon(state, {
      day: 3, coins: 86, harvested: 4,
      seeds: { carrot: 5, tomato: 3, sunflower: 2, pumpkin: 0 },
      harvest: { carrot: 2, tomato: 1, sunflower: 0, pumpkin: 0 },
      unlocked: { carrot: true, tomato: true, sunflower: true, pumpkin: false },
      drops: [
        { x: 560, y: 300, vy: 100, life: 0.7 }, { x: 590, y: 320, vy: 100, life: 0.7 },
        { x: 620, y: 300, vy: 100, life: 0.7 }, { x: 575, y: 340, vy: 100, life: 0.7 },
        { x: 605, y: 345, vy: 100, life: 0.7 },
      ],
    });
    setPlot(state, 0, { crop: "carrot", wateredDays: 1, wateredToday: true, wet: true });
    setPlot(state, 1, { crop: "carrot", wateredDays: 1, wet: true });
    setPlot(state, 2, { crop: "tomato", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 3, { crop: "sunflower", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 4, { crop: "tomato", wateredDays: 2, wet: true });
    setPlot(state, 5, { crop: "carrot", wateredDays: 2, wateredToday: true, wet: true });
    setPlot(state, 6, { wet: true });
    setPlot(state, 7, { wet: true });
    setPlot(state, 8, { crop: "sunflower", wateredDays: 2, wet: true });
    setPlot(state, 9, { crop: "tomato", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 10, { wet: true });
    setPlot(state, 11, { tilled: false });
    player.x = 560;
    player.watering = 0.9;
    return true;
  }
  if (name === "summer") {
    // Summer day 4: sunflowers everywhere, bees, a full harvest basket.
    stageCommon(state, {
      day: 11, coins: 142, harvested: 9, bees: 4,
      seeds: { carrot: 2, tomato: 4, sunflower: 6, pumpkin: 2 },
      harvest: { carrot: 3, tomato: 2, sunflower: 4, pumpkin: 0 },
      unlocked: all,
      drops: [
        { x: 400, y: 300, vy: 100, life: 0.7 }, { x: 430, y: 320, vy: 100, life: 0.7 },
        { x: 460, y: 305, vy: 100, life: 0.7 },
      ],
    });
    setPlot(state, 0, { crop: "sunflower", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 1, { crop: "sunflower", wateredDays: 4, wet: true });
    setPlot(state, 2, { crop: "sunflower", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 3, { crop: "sunflower", wateredDays: 4, wet: true });
    setPlot(state, 4, { crop: "tomato", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 5, { crop: "sunflower", wateredDays: 2, wet: true });
    setPlot(state, 6, { crop: "carrot", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 7, { crop: "sunflower", wateredDays: 4, wet: true });
    setPlot(state, 8, { crop: "pumpkin", wateredDays: 3, wet: true });
    setPlot(state, 9, { crop: "sunflower", wateredDays: 1, wet: true });
    setPlot(state, 10, { crop: "tomato", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 11, { crop: "sunflower", wateredDays: 4, wet: true });
    player.x = 400;
    player.watering = 0.9;
    return true;
  }
  if (name === "harvest") {
    // Summer day 6: ripe pumpkins glowing, backpack open with seeds + harvest.
    stageCommon(state, {
      day: 13, coins: 118, harvested: 12, backpackOpen: true, tool: "hand",
      seeds: { carrot: 6, tomato: 4, sunflower: 3, pumpkin: 4 },
      harvest: { carrot: 4, tomato: 3, sunflower: 2, pumpkin: 1 },
      unlocked: all, selectedCrop: "pumpkin",
    });
    setPlot(state, 0, { crop: "pumpkin", wateredDays: 5, wateredToday: true, wet: true });
    setPlot(state, 1, { crop: "pumpkin", wateredDays: 5, wet: true });
    setPlot(state, 2, { crop: "tomato", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 3, { crop: "pumpkin", wateredDays: 4, wet: true });
    setPlot(state, 4, { crop: "carrot", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 5, { crop: "sunflower", wateredDays: 4, wet: true });
    setPlot(state, 6, { crop: "pumpkin", wateredDays: 5, wateredToday: true, wet: true });
    setPlot(state, 7, { crop: "tomato", wateredDays: 2, wet: true });
    setPlot(state, 8, { crop: "carrot", wateredDays: 1, wet: true });
    setPlot(state, 9, { crop: "sunflower", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 10, { wet: true });
    setPlot(state, 11, { crop: "pumpkin", wateredDays: 5, wet: true });
    player.x = 700;
    return true;
  }
  if (name === "autumn") {
    // Autumn day 6: orange dusk, one wilted crop as a warning, pumpkin unlocked.
    stageCommon(state, {
      day: 20, coins: 96, harvested: 16,
      seeds: { carrot: 3, tomato: 2, sunflower: 1, pumpkin: 5 },
      harvest: { carrot: 2, tomato: 4, sunflower: 1, pumpkin: 2 },
      unlocked: all, selectedCrop: "pumpkin",
      toast: "Pumpkin seeds unlocked — plant before Winter!",
    });
    setPlot(state, 0, { crop: "pumpkin", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 1, { crop: "pumpkin", wateredDays: 5, wet: true });
    setPlot(state, 2, { crop: "tomato", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 3, { crop: "carrot", wateredDays: 0, wilted: true });
    setPlot(state, 4, { crop: "carrot", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 5, { crop: "tomato", wateredDays: 3, wet: true });
    setPlot(state, 6, { crop: "pumpkin", wateredDays: 2, wet: true });
    setPlot(state, 7, { crop: "tomato", wateredDays: 4, wateredToday: true, wet: true });
    setPlot(state, 8, { wet: true });
    setPlot(state, 9, { crop: "carrot", wateredDays: 2, wet: true });
    setPlot(state, 10, { crop: "pumpkin", wateredDays: 3, wateredToday: true, wet: true });
    setPlot(state, 11, { tilled: false });
    player.x = 820;
    return true;
  }
  return false;
}
