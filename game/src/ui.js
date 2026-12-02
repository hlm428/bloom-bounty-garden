// Bloom & Bounty — ui: every panel the player reads, drawn on the canvas so
// the screenshots show the full game: coins, seed + harvest inventory, the
// season calendar, the tool bar, the market basket and the day button.
// Also owns hit-testing: regions(state) lists every clickable rect with an id.
import {
  CANVAS_W, CANVAS_H, SEASONS, CROPS, CROP_KEYS, DAYS_PER_SEASON,
  TOOLS, TOOL_NAMES, SCORE_PER_HARVEST, SCORE_PER_UNLOCK,
} from "./config.js";
import { drawCropIcon } from "./crops.js";
import { seasonOf, dayInSeason, scoreBreakdown, harvestValue, isLastDay } from "./world.js";

const FONT = "sans-serif";

function panel(ctx, x, y, w, h, fill = "rgba(255, 251, 235, 0.94)") {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(90, 60, 20, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function text(ctx, s, x, y, size, color = "#3a2a12", weight = "bold", align = "left") {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
  ctx.restore();
}

// ---- the in-game HUD ----
export function drawHUD(ctx, state) {
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawBackpack(ctx, state);
  drawToolbar(ctx, state);
  drawToast(ctx, state);
}

function drawTopBar(ctx, state) {
  panel(ctx, 16, 12, 560, 52, "rgba(255, 251, 235, 0.92)");
  text(ctx, "🌻 Bloom & Bounty", 32, 46, 24, "#2e6b34");
  // Coins.
  ctx.fillStyle = "#ffcf3d";
  ctx.beginPath(); ctx.arc(330, 38, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c98f2e"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "¢", 330, 43, 15, "#7a4a00", "bold", "center");
  text(ctx, `${state.coins}`, 350, 46, 22, "#7a4a00");
  text(ctx, `Day ${state.day} / 28`, 440, 46, 18, "#5a4632");
}

function drawCalendar(ctx, state) {
  const season = seasonOf(state.day);
  const x = CANVAS_W - 300, y = 12, w = 284, h = 118;
  panel(ctx, x, y, w, h);
  text(ctx, "Season Calendar", x + 14, y + 24, 15, "#2e6b34");
  // Four season chips; the current one is filled.
  const names = ["Spring", "Summer", "Autumn", "Winter"];
  const colors = ["#7ec850", "#ffc93c", "#ff8c1a", "#bcd2e8"];
  names.forEach((name, i) => {
    const cx = x + 16 + i * 66;
    const cy = y + 44;
    ctx.fillStyle = i === season ? colors[i] : "rgba(0,0,0,0.08)";
    ctx.beginPath(); ctx.roundRect(cx, cy, 58, 26, 8); ctx.fill();
    text(ctx, name.slice(0, 4), cx + 29, cy + 18, 13, i === season ? "#3a2a12" : "#6b5a44", "bold", "center");
    if (i < season) { text(ctx, "✓", cx + 50, cy + 12, 12, "#2e6b34", "bold", "center"); }
  });
  text(ctx, `${SEASONS[season].name} — Day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}`,
    x + 14, y + 96, 17, "#3a2a12");
  // Day dots for this season.
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    ctx.fillStyle = d < dayInSeason(state.day) ? "#2e6b34" : "rgba(0,0,0,0.15)";
    ctx.beginPath(); ctx.arc(x + 24 + d * 36, y + 112, d === dayInSeason(state.day) - 1 ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBackpack(ctx, state) {
  const x = CANVAS_W - 300, y = 142, w = 284;
  const h = state.backpackOpen ? 250 : 132;
  panel(ctx, x, y, w, h);
  text(ctx, "🎒 Backpack — click to open", x + 14, y + 24, 15, "#2e6b34");
  // Seeds row: label on its own line, then icons, then counts.
  text(ctx, "Seeds", x + 14, y + 50, 14, "#5a4632");
  CROP_KEYS.forEach((k, i) => {
    const sx = x + 20 + i * 66;
    drawCropIcon(ctx, k, sx + 16, y + 66, 10);
    text(ctx, `${state.seeds[k]}`, sx + 16, y + 100, 15, state.unlocked[k] ? "#3a2a12" : "#a08a70", "bold", "center");
    if (!state.unlocked[k]) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(sx, y + 52, 44, 42);
      text(ctx, "🔒", sx + 22, y + 80, 15, "#7a6a55", "bold", "center");
    }
  });
  if (!state.backpackOpen) {
    // Harvest summary line when closed.
    const total = CROP_KEYS.reduce((n, k) => n + state.harvest[k], 0);
    text(ctx, `Harvest: ${total} crops  •  Sell value ${harvestValue(state)}¢`,
      x + 14, y + 122, 13, "#5a4632");
    return;
  }
  // Open: harvest counts with sell prices, seed prices, buy + sell buttons.
  text(ctx, "Harvest", x + 14, y + 122, 14, "#5a4632");
  CROP_KEYS.forEach((k, i) => {
    const sy = y + 130 + i * 26;
    drawCropIcon(ctx, k, x + 30, sy + 2, 8);
    text(ctx, `${CROPS[k].name} ×${state.harvest[k]} — ${CROPS[k].sellPrice}¢ ea`,
      x + 52, sy + 16, 14, "#3a2a12", "normal");
    // Buy-one-seed button for this crop (locked crops show the lock instead).
    if (state.unlocked[k]) {
      ctx.fillStyle = "#2e6b34";
      ctx.beginPath(); ctx.roundRect(x + 200, sy - 6, 70, 24, 7); ctx.fill();
      text(ctx, `Buy ${CROPS[k].seedPrice}¢`, x + 235, sy + 11, 12, "#ffffff", "bold", "center");
    } else {
      text(ctx, "🔒 locked", x + 235, sy + 11, 12, "#a08a70", "bold", "center");
    }
  });
}

function drawToolbar(ctx, state) {
  const y = CANVAS_H - 96;
  panel(ctx, 16, y, 880, 80);
  // Tool buttons.
  TOOLS.forEach((tool, i) => {
    const bx = 32 + i * 108;
    const active = state.tool === tool;
    ctx.fillStyle = active ? "#ffd94d" : "rgba(0,0,0,0.07)";
    ctx.beginPath(); ctx.roundRect(bx, y + 12, 96, 56, 10); ctx.fill();
    ctx.strokeStyle = active ? "#c98f2e" : "rgba(0,0,0,0.15)";
    ctx.lineWidth = 2; ctx.stroke();
    drawToolIcon(ctx, tool, bx + 48, y + 32);
    text(ctx, TOOL_NAMES[tool], bx + 48, y + 60, 12, "#3a2a12", "bold", "center");
  });
  // Selected seed slots (click to pick which seed the Seeds tool plants).
  text(ctx, "Seeds:", 470, y + 30, 14, "#5a4632");
  CROP_KEYS.forEach((k, i) => {
    const sx = 540 + i * 78;
    const sel = state.selectedCrop === k;
    ctx.fillStyle = sel ? "#bfe3a8" : "rgba(0,0,0,0.06)";
    ctx.beginPath(); ctx.roundRect(sx, y + 12, 66, 56, 10); ctx.fill();
    ctx.strokeStyle = sel ? "#2e6b34" : "rgba(0,0,0,0.15)";
    ctx.lineWidth = 2; ctx.stroke();
    drawCropIcon(ctx, k, sx + 33, y + 22, 9);
    text(ctx, `${CROPS[k].name} ${state.seeds[k]}`, sx + 33, y + 60, 11, state.unlocked[k] ? "#3a2a12" : "#a08a70", "bold", "center");
    text(ctx, `${CROPS[k].seedPrice}¢`, sx + 33, y + 46, 10, "#7a4a00", "normal", "center");
    if (!state.unlocked[k]) text(ctx, "🔒", sx + 56, y + 26, 12, "#7a6a55", "bold", "center");
  });
  // End Day + Sell buttons on the right.
  const ex = 920;
  ctx.fillStyle = "#2e6b34";
  ctx.beginPath(); ctx.roundRect(ex, y + 12, 150, 56, 10); ctx.fill();
  text(ctx, isLastDay(state) ? "Finish Season ✓" : "End Day →", ex + 75, y + 47, 18, "#ffffff", "bold", "center");
  const mx = 1086;
  ctx.fillStyle = "#c98f2e";
  ctx.beginPath(); ctx.roundRect(mx, y + 12, 150, 56, 10); ctx.fill();
  text(ctx, `🧺 Sell All (${harvestValue(state)}¢)`, mx + 75, y + 47, 15, "#ffffff", "bold", "center");
  // Hint line.
  text(ctx, "Click a bed to use the tool • 1-4 pick a seed • H hoe • C can • V harvest • P pause • M mute",
    32, CANVAS_H - 6, 13, "rgba(58,42,18,0.75)", "normal");
}

function drawToolIcon(ctx, tool, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (tool === "hoe") {
    ctx.strokeStyle = "#8a6b45"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(8, -8); ctx.stroke();
    ctx.fillStyle = "#9aa5ad";
    ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(16, -4); ctx.lineTo(10, 2); ctx.lineTo(2, -6); ctx.closePath(); ctx.fill();
  } else if (tool === "seed") {
    ctx.fillStyle = "#5a3d24";
    for (const [dx, dy] of [[-8, 4], [0, -4], [8, 4]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "#3f9e4d"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -14); ctx.stroke();
  } else if (tool === "can") {
    ctx.fillStyle = "#7d9bb5";
    ctx.beginPath(); ctx.roundRect(-12, -6, 20, 14, 3); ctx.fill();
    ctx.fillStyle = "#5f7f9e";
    ctx.fillRect(6, -4, 10, 3);
    ctx.beginPath(); ctx.arc(18, -2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5aaaff";
    ctx.beginPath(); ctx.ellipse(20, 8, 2.5, 4, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // Hand.
    ctx.fillStyle = "#f6c89f";
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff7a2f";
    ctx.beginPath(); ctx.arc(2, -10, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toastUntil) return;
  ctx.save();
  ctx.font = "bold 16px sans-serif";
  const w = ctx.measureText(state.toast).width + 32;
  const x = (CANVAS_W - w) / 2;
  const y = 78;
  ctx.fillStyle = "rgba(58, 42, 18, 0.88)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 34, 10); ctx.fill();
  ctx.fillStyle = "#fff8e0";
  ctx.textAlign = "center";
  ctx.fillText(state.toast, CANVAS_W / 2, y + 23);
  ctx.restore();
}

// ---- full screens ----

export function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = "rgba(30, 50, 20, 0.45)";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 290, 150, 700, 440, "rgba(255, 251, 235, 0.97)");
  text(ctx, "🌻 Bloom & Bounty", 640, 225, 44, "#2e6b34", "bold", "center");
  text(ctx, "A four-season garden game", 640, 265, 20, "#5a4632", "normal", "center");
  const lines = [
    "Hoe a bed, plant a seed, water it every day.",
    "Crops grow through 4 stages — harvest when they glow.",
    "Sell the harvest, buy more seeds, unlock Sunflower & Pumpkin.",
    "Let a crop go 2 dry days and it wilts. Mind the seasons!",
    "",
    "Score = coins + harvests × 20 + unlocked seeds × 50",
    "One season is 7 days — play all 4 seasons (28 days).",
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 310 + i * 26, 16, "#3a2a12", "normal", "center"));
  ctx.fillStyle = "#2e6b34";
  ctx.beginPath(); ctx.roundRect(490, 510, 300, 54, 12); ctx.fill();
  text(ctx, "▶  Start Gardening", 640, 545, 22, "#ffffff", "bold", "center");
  text(ctx, "Click or press Enter", 640, 575, 14, "#6b5a44", "normal", "center");
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = "rgba(30, 50, 20, 0.5)";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, "Paused", 640, 360, 48, "#ffffff", "bold", "center");
  text(ctx, "Press P or Esc to keep gardening", 640, 410, 18, "#ffffff", "normal", "center");
  ctx.restore();
}

export function drawSummary(ctx, state) {
  const b = scoreBreakdown(state);
  ctx.save();
  ctx.fillStyle = "rgba(30, 50, 20, 0.45)";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 340, 130, 600, 500, "rgba(255, 251, 235, 0.97)");
  text(ctx, "🌻 Season Complete!", 640, 195, 36, "#2e6b34", "bold", "center");
  text(ctx, "Four seasons of gardening, all done.", 640, 230, 17, "#5a4632", "normal", "center");
  const rows = [
    [`Coins in hand`, `${b.coins}¢`],
    [`Crops harvested  × ${SCORE_PER_HARVEST}`, `${b.harvested}  →  ${b.harvestPoints}`],
    [`Seeds unlocked  × ${SCORE_PER_UNLOCK}`, `${b.unlockedCount}  →  ${b.unlockPoints}`],
    [`Crops sold`, `${state.stats.sold}  (earned ${state.stats.earned}¢)`],
    [`Crops wilted`, `${state.stats.wilted}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 285 + i * 36;
    text(ctx, label, 400, y, 18, "#3a2a12", "normal");
    text(ctx, value, 880, y, 18, "#3a2a12", "bold", "right");
  });
  ctx.strokeStyle = "rgba(90, 60, 20, 0.35)";
  ctx.beginPath(); ctx.moveTo(400, 480); ctx.lineTo(880, 480); ctx.stroke();
  text(ctx, "Score = coins + harvests × 20 + unlocked × 50", 640, 510, 16, "#5a4632", "normal", "center");
  text(ctx, `Final Score: ${b.total}`, 640, 555, 30, "#2e6b34", "bold", "center");
  ctx.fillStyle = "#2e6b34";
  ctx.beginPath(); ctx.roundRect(490, 580, 300, 50, 12); ctx.fill();
  text(ctx, "↻  Play Again (R)", 640, 612, 20, "#ffffff", "bold", "center");
  ctx.restore();
}

// ---- hit-testing: every clickable rect, in priority order ----
export function regions(state) {
  const list = [];
  if (state.mode === "title") {
    list.push({ id: "start", x: 490, y: 510, w: 300, h: 54 });
    return list;
  }
  if (state.mode === "summary") {
    list.push({ id: "restart", x: 490, y: 580, w: 300, h: 50 });
    return list;
  }
  if (state.mode === "paused") return list;
  // Backpack header strip toggles the panel open/closed. Buy buttons (added
  // below) come first in the list order only if they overlap it — they do not:
  // the header is y 142..172, the buy rows start at y 266.
  list.push({ id: "backpack", x: CANVAS_W - 300, y: 142, w: 284, h: 30 });
  // Tool buttons.
  TOOLS.forEach((tool, i) => {
    list.push({ id: `tool:${tool}`, x: 32 + i * 108, y: CANVAS_H - 84, w: 96, h: 56 });
  });
  // Seed slots (also buy when clicked while backpack open? No: pick seed).
  CROP_KEYS.forEach((k, i) => {
    list.push({ id: `seed:${k}`, x: 540 + i * 78, y: CANVAS_H - 84, w: 66, h: 56 });
  });
  // Buy-one-seed buttons live inside the open backpack: one per crop row.
  if (state.backpackOpen) {
    CROP_KEYS.forEach((k, i) => {
      list.push({ id: `buy:${k}`, x: CANVAS_W - 300 + 200, y: 142 + 130 + i * 26 - 6, w: 70, h: 24 });
    });
  }
  // End Day / Sell All.
  list.push({ id: "endday", x: 920, y: CANVAS_H - 84, w: 150, h: 56 });
  list.push({ id: "sell", x: 1086, y: CANVAS_H - 84, w: 150, h: 56 });
  // Plots last (under the panels).
  state.plots.forEach((_, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    list.push({
      id: `plot:${i}`,
      x: 90 + col * 168, y: 178 + row * 124, w: 150, h: 108,
    });
  });
  return list;
}

export function hitRegion(state, x, y) {
  for (const r of regions(state)) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.id;
  }
  return null;
}
