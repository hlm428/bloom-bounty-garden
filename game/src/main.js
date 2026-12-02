// Bloom & Bounty — main: the game loop, the state machine and the debug handle
// the play-tests drive (window.__game). Canvas 1280x800, no network requests.
import { CANVAS_W, CANVAS_H } from "./config.js";
import { newWorld, resetWorld } from "./world.js";
import { newPlayer, updatePlayer } from "./player.js";
import { drawScene } from "./render.js";
import { drawHUD, drawTitle, drawPaused, drawSummary } from "./ui.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const state = newWorld();
const player = newPlayer();
const Game = { state, player, mouseX: 640, mouseY: 400, worldApi: { resetWorld } };
window.__game = { Game, state, player };

attachInput(canvas, Game);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    state.time += dt;
    if (state.mode === "play") {
      updatePlayer(player, Game.mouseX, dt, false);
      // Droplets fall and fade.
      for (const d of state.waterDrops) { d.y += d.vy * dt; d.life -= dt; }
      state.waterDrops = state.waterDrops.filter((d) => d.life > 0);
    }
  }
  render();
  requestAnimationFrame(frame);
}

function render() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.mode === "title") {
    // Title over a quiet garden: the same scene, day 1, a few sprouts.
    drawScene(ctx, state, player);
    drawTitle(ctx, state);
  } else {
    drawScene(ctx, state, player);
    drawHUD(ctx, state);
    if (state.mode === "paused") drawPaused(ctx);
    if (state.mode === "summary") drawSummary(ctx, state);
  }
  if (statusEl) {
    statusEl.textContent =
      state.mode === "title"
        ? "Bloom and Bounty. Press Enter to start gardening."
        : `Day ${state.day} of 28. ${state.coins} coins.`;
  }
}

// A ?shot= name stages a fixed scene for screenshots (see shots.js).
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(state, player, shot);

requestAnimationFrame(frame);
export { Game };
