// Bloom & Bounty — world: the garden state and every rule that changes it.
// The UI calls these actions; the numbers always come from config.js.
import {
  CROPS, CROP_KEYS, PLOT_COLS, PLOT_ROWS, START_COINS, START_SEEDS,
  DAYS_PER_SEASON, TOTAL_DAYS, SCORE_PER_HARVEST, SCORE_PER_UNLOCK,
} from "./config.js";
import { newPlot, newCrop, isMature, overnight, growsInSeason } from "./crops.js";

export function newWorld() {
  const plots = [];
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i++) plots.push(newPlot());
  return {
    plots,
    day: 1, // 1..28
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    unlocked: { carrot: true, tomato: true, sunflower: false, pumpkin: false },
    stats: { harvested: 0, wilted: 0, sold: 0, earned: 0 },
    toast: "",
    toastUntil: 0,
    mode: "title", // title | play | paused | summary
    finalScore: 0,
    waterDrops: [], // {x, y, vy} particles from the watering can
    bees: [], // {x, y, phase} ambient summer bees
    selectedCrop: "carrot",
    tool: "hoe",
    backpackOpen: false,
    muted: false,
    time: 0, // seconds since play started (drives sway / bees)
    frozen: false, // screenshot staging: time does not advance
  };
}

export function seasonOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON);
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isLastDay(state) {
  return state.day >= TOTAL_DAYS;
}

export function scoreOf(state) {
  const unlockedCount = CROP_KEYS.filter((k) => state.unlocked[k]).length;
  return state.coins + state.stats.harvested * SCORE_PER_HARVEST + unlockedCount * SCORE_PER_UNLOCK;
}

export function scoreBreakdown(state) {
  const unlockedCount = CROP_KEYS.filter((k) => state.unlocked[k]).length;
  return {
    coins: state.coins,
    harvested: state.stats.harvested,
    harvestPoints: state.stats.harvested * SCORE_PER_HARVEST,
    unlockedCount,
    unlockPoints: unlockedCount * SCORE_PER_UNLOCK,
    total: scoreOf(state),
  };
}

export function setToast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 2.6;
}

// ---- plot actions (each returns true when it did something) ----

export function tillPlot(state, i) {
  const p = state.plots[i];
  if (p.tilled || p.crop) return false;
  p.tilled = true;
  return true;
}

export function clearPlot(state, i) {
  const p = state.plots[i];
  if (!p.wilted && !p.crop) return false;
  if (p.wilted) state.stats.wilted += 1;
  p.crop = null;
  p.wilted = false;
  p.tilled = true;
  p.wet = false;
  return true;
}

export function plantSeed(state, i) {
  const p = state.plots[i];
  const key = state.selectedCrop;
  if (!p.tilled || p.crop || p.wilted) return false;
  if (!state.unlocked[key]) { setToast(state, `${CROPS[key].name} is still locked`); return false; }
  if (!growsInSeason(key, seasonOf(state.day))) {
    setToast(state, `${CROPS[key].name} is out of season now`);
    return false;
  }
  if (state.seeds[key] <= 0) { setToast(state, `No ${CROPS[key].name} seeds — buy more at the market`); return false; }
  state.seeds[key] -= 1;
  p.crop = newCrop(key);
  p.wet = false;
  return true;
}

export function waterPlot(state, i, gx, gy) {
  const p = state.plots[i];
  if (!p.crop || p.wilted) return false;
  if (p.crop.wateredToday) { setToast(state, "Already watered today"); return false; }
  p.crop.wateredToday = true;
  p.wet = true;
  // Spawn a little burst of droplets over the plot (drawn by render.js).
  for (let n = 0; n < 10; n++) {
    state.waterDrops.push({
      x: gx + (Math.random() - 0.5) * 90, y: gy - 30 - Math.random() * 30,
      vy: 90 + Math.random() * 60, life: 0.7,
    });
  }
  return true;
}

export function harvestPlot(state, i) {
  const p = state.plots[i];
  if (!p.crop || p.wilted || !isMature(p)) return false;
  const key = p.crop.key;
  state.harvest[key] += 1;
  state.stats.harvested += 1;
  p.crop = null;
  p.wet = false;
  checkUnlocks(state);
  return true;
}

// ---- market ----

export function buySeed(state, key) {
  const price = CROPS[key].seedPrice;
  if (!state.unlocked[key]) return false;
  if (state.coins < price) { setToast(state, "Not enough coins — sell some harvest first"); return false; }
  state.coins -= price;
  state.seeds[key] += 1;
  return true;
}

export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const k of CROP_KEYS) {
    total += state.harvest[k] * CROPS[k].sellPrice;
    count += state.harvest[k];
    state.harvest[k] = 0;
  }
  if (count === 0) { setToast(state, "Nothing to sell yet — harvest a ripe crop first"); return false; }
  state.coins += total;
  state.stats.sold += count;
  state.stats.earned += total;
  setToast(state, `Sold ${count} crops for ${total} coins`);
  checkUnlocks(state);
  return true;
}

export function harvestValue(state) {
  let total = 0;
  for (const k of CROP_KEYS) total += state.harvest[k] * CROPS[k].sellPrice;
  return total;
}

// ---- unlocks ----

export function checkUnlocks(state) {
  if (!state.unlocked.sunflower && state.stats.harvested >= 5) {
    state.unlocked.sunflower = true;
    state.seeds.sunflower += 2;
    setToast(state, "Unlocked Sunflower seeds! (+2 free seeds)");
  }
  if (!state.unlocked.pumpkin && seasonOf(state.day) >= 1) {
    state.unlocked.pumpkin = true;
    state.seeds.pumpkin += 2;
    setToast(state, "Summer is here — Pumpkin seeds unlocked! (+2 free seeds)");
  }
}

// ---- days ----

export function endDay(state) {
  for (const p of state.plots) overnight(p);
  const wasSeason = seasonOf(state.day);
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.finalScore = scoreOf(state);
    state.mode = "summary";
    state.day = TOTAL_DAYS;
    return "summary";
  }
  if (seasonOf(state.day) !== wasSeason) checkUnlocks(state);
  // A few bees drift in during summer days.
  if (seasonOf(state.day) === 1) spawnBees(state, 3);
  return "play";
}

export function spawnBees(state, n) {
  state.bees = [];
  for (let i = 0; i < n; i++) {
    state.bees.push({
      x: 150 + Math.random() * 900, y: 200 + Math.random() * 260,
      phase: Math.random() * Math.PI * 2,
    });
  }
}

export function resetWorld(state) {
  const fresh = newWorld();
  Object.assign(state, fresh, { mode: "play" });
}
