// Bloom & Bounty — config: every number the garden runs on lives here.
// One source of truth: prices, sell values, growth days and the score formula
// are read from this file everywhere (HUD, market, summary), never re-typed.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const SEASONS = [
  { name: "Spring", tint: "rgba(120, 200, 120, 0.10)", sky: "#aee2ff", ground: "#7ec850" },
  { name: "Summer", tint: "rgba(255, 210, 80, 0.12)", sky: "#8fd4ff", ground: "#86c94a" },
  { name: "Autumn", tint: "rgba(255, 140, 40, 0.16)", sky: "#f7c98a", ground: "#c98a3e" },
  { name: "Winter", tint: "rgba(200, 220, 255, 0.18)", sky: "#cfd8e6", ground: "#9aa78f" },
];
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT; // 28

// Crop catalogue. days = watered days from seed to mature. seasons = indexes
// into SEASONS where the crop grows; planting out of season is refused.
export const CROPS = {
  carrot: {
    name: "Carrot", seedPrice: 5, sellPrice: 12, days: 3,
    seasons: [0, 1, 2], color: "#ff7a2f", leaf: "#3f9e4d",
    unlockedAtStart: true, unlockHint: "",
  },
  tomato: {
    name: "Tomato", seedPrice: 8, sellPrice: 20, days: 4,
    seasons: [0, 1, 2], color: "#e23b3b", leaf: "#2f7d3a",
    unlockedAtStart: true, unlockHint: "",
  },
  sunflower: {
    name: "Sunflower", seedPrice: 12, sellPrice: 26, days: 4,
    seasons: [0, 1], color: "#ffc93c", leaf: "#4a7d2f",
    unlockedAtStart: false, unlockHint: "Harvest 5 crops to unlock",
  },
  pumpkin: {
    name: "Pumpkin", seedPrice: 15, sellPrice: 38, days: 5,
    seasons: [1, 2], color: "#ff8c1a", leaf: "#2e6b34",
    unlockedAtStart: false, unlockHint: "Unlocks in Summer",
  },
};
export const CROP_KEYS = ["carrot", "tomato", "sunflower", "pumpkin"];

// Growth stages every crop draws through: 0 seed, 1 sprout, 2 growing,
// 3 flowering / fruiting, 4 mature (glows, ready to harvest).
export const STAGE_COUNT = 5;
export const STAGE_NAMES = ["Seed", "Sprout", "Growing", "Flowering", "Mature"];

// A planted crop wilts after this many dry days in a row.
export const WILT_AFTER_DRY_DAYS = 2;

// Score printed on the season summary, with its formula:
//   score = coins + harvests x 20 + unlocked seeds x 50
export const SCORE_PER_HARVEST = 20;
export const SCORE_PER_UNLOCK = 50;

export const START_COINS = 40;
export const START_SEEDS = { carrot: 4, tomato: 3, sunflower: 0, pumpkin: 0 };

// Garden grid geometry (canvas pixels).
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_W = 150;
export const PLOT_H = 108;
export const PLOT_GAP_X = 18;
export const PLOT_GAP_Y = 16;
export const PLOT_ORIGIN_X = 90;
export const PLOT_ORIGIN_Y = 178;

// Tools the player picks from the bottom toolbar.
export const TOOLS = ["hoe", "seed", "can", "hand"];
export const TOOL_NAMES = { hoe: "Hoe", seed: "Seeds", can: "Watering Can", hand: "Harvest" };
