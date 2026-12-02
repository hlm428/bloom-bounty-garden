// Bloom & Bounty — render: the whole garden scene on one canvas.
// The beds are the hero: big, readable, with every crop stage visible.
import {
  CANVAS_W, CANVAS_H, SEASONS, PLOT_COLS, PLOT_ROWS, PLOT_W, PLOT_H,
  PLOT_GAP_X, PLOT_GAP_Y, PLOT_ORIGIN_X, PLOT_ORIGIN_Y,
} from "./config.js";
import { drawCrop, cropStage, isMature } from "./crops.js";
import { drawPlayer } from "./player.js";
import { seasonOf } from "./world.js";

export function plotRect(i) {
  const col = i % PLOT_COLS;
  const row = Math.floor(i / PLOT_COLS);
  return {
    x: PLOT_ORIGIN_X + col * (PLOT_W + PLOT_GAP_X),
    y: PLOT_ORIGIN_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W, h: PLOT_H,
  };
}

export function plotCenter(i) {
  const r = plotRect(i);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function drawScene(ctx, state, player) {
  const season = SEASONS[seasonOf(state.day)];
  const t = state.time;

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, "#eaf7d8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawSun(ctx, t);
  drawClouds(ctx, t);

  // Ground: lawn with a fence along the back.
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 150, CANVAS_W, CANVAS_H - 150);
  drawGrassTufts(ctx, t);
  drawFence(ctx);

  // Beds.
  for (let i = 0; i < state.plots.length; i++) drawPlot(ctx, state, i, t);

  // Bees drift over the garden in summer.
  for (const b of state.bees) drawBee(ctx, b, t);

  // The gardener with the watering can.
  drawPlayer(ctx, player, t);

  // Water droplets still falling.
  ctx.fillStyle = "rgba(90, 170, 255, 0.85)";
  for (const d of state.waterDrops) {
    ctx.beginPath(); ctx.ellipse(d.x, d.y, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Season tint washes the whole scene.
  ctx.fillStyle = season.tint;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function drawSun(ctx, t) {
  const x = 1120 + Math.sin(t * 0.05) * 8;
  const y = 62;
  ctx.save();
  ctx.fillStyle = "#ffd94d";
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255, 217, 77, 0.6)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.05;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 38, y + Math.sin(a) * 38);
    ctx.lineTo(x + Math.cos(a) * 50, y + Math.sin(a) * 50);
    ctx.stroke();
  }
  ctx.restore();
}

function drawClouds(ctx, t) {
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (const [bx, by, s] of [[180, 60, 1], [520, 40, 0.8], [830, 80, 1.1]]) {
    const x = bx + Math.sin(t * 0.07 + bx) * 10;
    ctx.beginPath();
    ctx.ellipse(x, by, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 28 * s, by + 6 * s, 28 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 30 * s, by + 6 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGrassTufts(ctx, t) {
  ctx.strokeStyle = "rgba(0, 0, 0, 0.12)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % CANVAS_W;
    const y = 620 + ((i * 97) % 140);
    const sway = Math.sin(t + i) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 3 + sway, y - 9);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 7 + sway, y - 10);
    ctx.stroke();
  }
}

function drawFence(ctx) {
  ctx.fillStyle = "#b08a5a";
  ctx.fillRect(0, 128, CANVAS_W, 8);
  ctx.fillStyle = "#c49a68";
  for (let x = 20; x < CANVAS_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 118); ctx.lineTo(x + 14, 118); ctx.lineTo(x + 7, 104);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x, 118, 14, 32);
  }
}

function drawPlot(ctx, state, i, t) {
  const p = state.plots[i];
  const r = plotRect(i);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;

  ctx.save();
  // Bed frame.
  ctx.fillStyle = "#8a6b45";
  ctx.beginPath(); ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.fill();
  // Soil: tilled dark loam, wet darker still, untilled grass.
  ctx.fillStyle = !p.tilled ? "#69a84f" : p.wet ? "#4a3220" : "#6b4a2f";
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
  if (p.tilled) {
    // Furrows.
    ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
    ctx.lineWidth = 3;
    for (let fy = r.y + 22; fy < r.y + r.h - 8; fy += 22) {
      ctx.beginPath(); ctx.moveTo(r.x + 10, fy); ctx.lineTo(r.x + r.w - 10, fy); ctx.stroke();
    }
  } else {
    // Grass tufts on an untilled bed.
    ctx.strokeStyle = "#4e8f3e";
    ctx.lineWidth = 2;
    for (let gx = r.x + 18; gx < r.x + r.w - 10; gx += 26) {
      ctx.beginPath(); ctx.moveTo(gx, r.y + r.h - 16); ctx.lineTo(gx - 3, r.y + r.h - 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx + 6, r.y + r.h - 16); ctx.lineTo(gx + 9, r.y + r.h - 30); ctx.stroke();
    }
  }

  if (p.wilted && p.crop) {
    // Wilted: drooping yellow stalks, a warning the player can see at once.
    ctx.strokeStyle = "#c9a227";
    ctx.lineWidth = 4;
    for (const dx of [-24, 0, 24]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, cy + 18);
      ctx.quadraticCurveTo(cx + dx - 8, cy - 6, cx + dx - 16, cy - 16); ctx.stroke();
    }
    ctx.fillStyle = "#c9a227";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", cx, cy - 26);
  } else if (p.crop) {
    const stage = cropStage(p);
    drawCrop(ctx, p.crop.key, stage, cx, cy + 16, PLOT_W, t);
    if (isMature(p)) {
      // Ripe glow + callout.
      const pulse = 0.5 + Math.sin(t * 4) * 0.2;
      ctx.strokeStyle = `rgba(255, 220, 80, ${pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8); ctx.stroke();
      ctx.fillStyle = "#ffcf3d";
      ctx.beginPath(); ctx.arc(cx + r.w / 2 - 14, r.y + 16, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7a4a00";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", cx + r.w / 2 - 14, r.y + 22);
    }
    if (p.crop.wateredToday && !isMature(p)) {
      // A small blue drop shows this crop was watered today.
      ctx.fillStyle = "#5aaaff";
      ctx.beginPath(); ctx.ellipse(r.x + 14, r.y + 14, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBee(ctx, b, t) {
  const x = b.x + Math.sin(t * 1.4 + b.phase) * 26;
  const y = b.y + Math.cos(t * 1.1 + b.phase) * 14;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#ffcf3d";
  ctx.beginPath(); ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3a2a12";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(-2, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(2, 4); ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  const flap = Math.sin(t * 30 + b.phase) * 0.6;
  ctx.beginPath(); ctx.ellipse(-3, -7, 5, 3, -0.5 + flap, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(3, -7, 5, 3, 0.5 - flap, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
