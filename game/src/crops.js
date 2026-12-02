// Bloom & Bounty — crops: growth rules and how each crop looks at each stage.
// Every crop is drawn from code (no images): the same stage index means the
// same drawing for every crop, with that crop's own colours and fruit.
import {
  CROPS, CROP_KEYS, STAGE_COUNT, STAGE_NAMES, WILT_AFTER_DRY_DAYS,
} from "./config.js";

// Stage a crop has reached after `wateredDays` watered days of growth.
export function stageFor(cropKey, wateredDays) {
  const days = CROPS[cropKey].days;
  if (wateredDays >= days) return STAGE_COUNT - 1;
  return Math.min(STAGE_COUNT - 2, Math.floor((wateredDays / days) * (STAGE_COUNT - 1)));
}

export function stageName(stage) {
  return STAGE_NAMES[stage] ?? "?";
}

// Can this crop grow in this season (0 Spring .. 3 Winter)?
export function growsInSeason(cropKey, season) {
  return CROPS[cropKey].seasons.includes(season);
}

export function seasonNamesFor(cropKey) {
  return CROPS[cropKey].seasons;
}

// A fresh plot: untilled grass. tilled: loose soil. planted: a crop record.
export function newPlot() {
  return {
    tilled: false, wet: false, crop: null, // crop: { key, wateredDays, dryDays, wateredToday }
    wilted: false,
  };
}

export function newCrop(key) {
  return { key, wateredDays: 0, dryDays: 0, wateredToday: false };
}

export function cropStage(plot) {
  if (!plot.crop) return -1;
  return stageFor(plot.crop.key, plot.crop.wateredDays);
}

export function isMature(plot) {
  return plot.crop !== null && cropStage(plot) === STAGE_COUNT - 1;
}

// One night passes for a plot. Watered crops grow; dry ones count toward wilt.
export function overnight(plot) {
  if (!plot.crop || plot.wilted) return;
  if (plot.crop.wateredToday) {
    plot.crop.wateredDays += 1;
    plot.crop.dryDays = 0;
  } else {
    plot.crop.dryDays += 1;
    if (plot.crop.dryDays >= WILT_AFTER_DRY_DAYS) plot.wilted = true;
  }
  plot.crop.wateredToday = false;
  plot.wet = false;
}

// ---- drawing: one crop, centred at (cx, cy), `size` is the plot width ----
export function drawCrop(ctx, cropKey, stage, cx, cy, size, t) {
  const c = CROPS[cropKey];
  const s = size / 150; // scale against the 150px plot the art was drawn for
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (stage === 0) {
    // Seeds: three dots just under the soil line.
    ctx.fillStyle = "#5a3d24";
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(dx, -2, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    drawLeaf(ctx, -8, -6, -0.7, 16, c.leaf);
    drawLeaf(ctx, 8, -6, 0.7, 16, c.leaf);
    ctx.strokeStyle = "#3a7d3a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.stroke();
  } else if (stage === 2) {
    // Growing: a leafy bush, no fruit yet.
    drawLeaf(ctx, -16, -12, -0.9, 26, c.leaf);
    drawLeaf(ctx, 16, -12, 0.9, 26, c.leaf);
    drawLeaf(ctx, 0, -20, 0, 26, c.leaf);
    ctx.strokeStyle = "#2f7d3a"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18); ctx.stroke();
  } else if (stage === 3) {
    // Flowering / fruiting: leaves plus the crop's flower or young fruit.
    drawLeaf(ctx, -20, -14, -0.9, 30, c.leaf);
    drawLeaf(ctx, 20, -14, 0.9, 30, c.leaf);
    drawLeaf(ctx, 0, -24, 0, 30, c.leaf);
    if (cropKey === "sunflower") {
      drawSunflowerHead(ctx, 0, -38, 20, t);
    } else if (cropKey === "carrot") {
      drawFlower(ctx, 0, -34, 7, "#ffffff");
      drawFlower(ctx, -12, -28, 6, "#fff3b0");
      drawFlower(ctx, 12, -28, 6, "#fff3b0");
    } else {
      // Tomato / pumpkin: small young fruit among the leaves.
      ctx.fillStyle = c.color;
      for (const [fx, fy, r] of [[-10, -26, 7], [10, -24, 7], [0, -34, 6]]) {
        ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else {
    // Mature: the full crop, big and unmistakable.
    if (cropKey === "carrot") {
      drawLeaf(ctx, -16, -30, -0.8, 34, c.leaf);
      drawLeaf(ctx, 16, -30, 0.8, 34, c.leaf);
      drawLeaf(ctx, 0, -38, 0, 34, "#57b25e");
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.moveTo(-13, -6); ctx.lineTo(13, -6); ctx.lineTo(0, 34); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d95f16"; ctx.lineWidth = 2;
      for (const y of [4, 14, 24]) { ctx.beginPath(); ctx.moveTo(-7, y); ctx.lineTo(7, y); ctx.stroke(); }
    } else if (cropKey === "tomato") {
      drawLeaf(ctx, -18, -16, -0.9, 30, c.leaf);
      drawLeaf(ctx, 18, -16, 0.9, 30, c.leaf);
      drawLeaf(ctx, 0, -26, 0, 30, c.leaf);
      ctx.fillStyle = c.color;
      for (const [fx, fy, r] of [[-12, -8, 12], [12, -6, 12], [0, -18, 11]]) {
        ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ff6b6b";
        ctx.beginPath(); ctx.arc(fx - 3, fy - 3, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c.color;
      }
    } else if (cropKey === "sunflower") {
      ctx.strokeStyle = "#3f7d33"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -30, 0, -52); ctx.stroke();
      drawLeaf(ctx, -14, -18, -1.0, 24, c.leaf);
      drawLeaf(ctx, 14, -14, 1.0, 24, c.leaf);
      drawSunflowerHead(ctx, 0, -58, 26, t);
    } else {
      // Pumpkin: one big ribbed pumpkin on the soil.
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.ellipse(0, 2, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d96f0e"; ctx.lineWidth = 2;
      for (const dx of [-16, 0, 16]) {
        ctx.beginPath(); ctx.ellipse(dx * 0.4, 2, 10, 24, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      }
      ctx.strokeStyle = "#2e6b34"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(4, -30, 12, -30); ctx.stroke();
      drawLeaf(ctx, -20, -20, -0.8, 22, c.leaf);
    }
  }
  ctx.restore();
}

function drawLeaf(ctx, x, y, angle, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFlower(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#ffcf3d";
  ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, Math.PI * 2); ctx.fill();
}

function drawSunflowerHead(ctx, x, y, r, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.8) * 0.05); // gentle sway, frozen in screenshots
  ctx.fillStyle = "#ffc93c";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, -r * 0.85, r * 0.22, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#6b4423";
  ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a5a2b";
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Small crop icon for the seed bar / inventory (a mature mini version).
export function drawCropIcon(ctx, cropKey, x, y, r) {
  drawCrop(ctx, cropKey, 4, x, y + r * 0.4, r * 3.4, 0);
}

export function unlockedCropKeys(state) {
  return CROP_KEYS.filter((k) => state.unlocked[k]);
}
