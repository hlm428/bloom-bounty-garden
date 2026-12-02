// Bloom & Bounty — player: the gardener who walks the front path with a
// watering can in hand. The can is always visible: it is the game's emblem.
import { PLOT_ORIGIN_Y, PLOT_ROWS, PLOT_H, PLOT_GAP_Y } from "./config.js";

// The gardener stands on the path in front of the beds and follows the mouse.
export function newPlayer() {
  return {
    x: 640, y: pathY(), // on the front path from the first frame (shots freeze time)
    face: 1, // 1 right, -1 left
    watering: 0, // seconds left of the watering animation
    walkPhase: 0,
    moving: false,
  };
}

export function pathY() {
  return PLOT_ORIGIN_Y + PLOT_ROWS * PLOT_H + (PLOT_ROWS - 1) * PLOT_GAP_Y + 46;
}

export function updatePlayer(player, targetX, dt, frozen) {
  const dx = targetX - player.x;
  if (Math.abs(dx) > 4) {
    player.face = dx > 0 ? 1 : -1;
    player.moving = true;
    player.x += Math.sign(dx) * Math.min(Math.abs(dx), 420 * dt);
    player.walkPhase += dt * 10;
  } else {
    player.moving = false;
  }
  if (player.watering > 0 && !frozen) player.watering -= dt;
  player.y = pathY();
}

export function startWatering(player) {
  player.watering = 0.9;
}

// Draw the gardener at (x, y): straw hat, green apron, watering can in hand,
// droplets when watering. Facing follows `face`.
export function drawPlayer(ctx, player, t) {
  const { x, y, face } = player;
  const bob = player.moving ? Math.sin(player.walkPhase) * 2 : Math.sin(t * 2) * 1;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(face, 1);

  // Legs (little walk cycle).
  const step = player.moving ? Math.sin(player.walkPhase) * 5 : 0;
  ctx.strokeStyle = "#5a4632";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-5, -26); ctx.lineTo(-8 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -26); ctx.lineTo(8 - step, 0); ctx.stroke();

  // Apron body.
  ctx.fillStyle = "#4e9a51";
  ctx.beginPath();
  ctx.moveTo(-13, -52); ctx.lineTo(13, -52); ctx.lineTo(16, -22); ctx.lineTo(-16, -22);
  ctx.closePath(); ctx.fill();
  // Shirt sleeves.
  ctx.fillStyle = "#f2e3c6";
  ctx.beginPath(); ctx.arc(-14, -46, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -46, 6, 0, Math.PI * 2); ctx.fill();
  // Apron pocket.
  ctx.fillStyle = "#3d7f41";
  ctx.fillRect(-7, -34, 14, 10);

  // Head + straw hat.
  ctx.fillStyle = "#f6c89f";
  ctx.beginPath(); ctx.arc(0, -62, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8b64c";
  ctx.beginPath(); ctx.ellipse(0, -68, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -70, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#c98f2e";
  ctx.fillRect(-10, -72, 20, 3);
  // Smile.
  ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(3, -60, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

  // Watering can, held out in front, tilted when watering.
  const tilt = player.watering > 0 ? -0.5 : -0.15;
  ctx.save();
  ctx.translate(20, -40);
  ctx.rotate(tilt);
  ctx.fillStyle = "#7d9bb5";
  ctx.beginPath(); ctx.roundRect(-4, -10, 22, 18, 4); ctx.fill();
  ctx.fillStyle = "#5f7f9e";
  ctx.fillRect(14, -8, 12, 4); // spout
  ctx.beginPath(); ctx.arc(28, -6, 3.5, 0, Math.PI * 2); ctx.fill(); // rose head
  ctx.strokeStyle = "#5f7f9e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-6, -1, 8, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke(); // handle
  ctx.restore();

  // Droplets while watering.
  if (player.watering > 0) {
    ctx.fillStyle = "rgba(90, 170, 255, 0.85)";
    for (let i = 0; i < 6; i++) {
      const dx = 34 + i * 7 + Math.sin(t * 6 + i) * 3;
      const dy = -34 + i * 9;
      ctx.beginPath(); ctx.ellipse(dx, dy, 3, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
