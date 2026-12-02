// Bloom & Bounty — input: mouse clicks and keyboard shortcuts.
// Clicks hit-test the UI regions first, then the garden beds; the tool in hand
// decides what a click on a bed does.
import { CROP_KEYS, TOOLS } from "./config.js";
import {
  tillPlot, clearPlot, plantSeed, waterPlot, harvestPlot,
  buySeed, sellAll, endDay, setToast,
} from "./world.js";
import { isMature } from "./crops.js";
import { hitRegion } from "./ui.js";
import { plotCenter } from "./render.js";
import { startWatering } from "./player.js";
import { sfx, setMuted } from "./audio.js";

export function attachInput(canvas, game) {
  const state = game.state;
  const player = game.player;

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener("mousemove", (e) => {
    const p = canvasPos(e);
    game.mouseX = p.x;
    game.mouseY = p.y;
  });

  canvas.addEventListener("click", (e) => {
    const p = canvasPos(e);
    game.mouseX = p.x;
    game.mouseY = p.y;
    handleClick(game, p.x, p.y);
  });

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (state.mode === "title" && (k === "enter" || k === " ")) { startGame(game); return; }
    if (state.mode === "summary" && k === "r") { restartGame(game); return; }
    if (k === "p" || k === "escape") {
      if (state.mode === "play") { state.mode = "paused"; sfx.click(); }
      else if (state.mode === "paused") { state.mode = "play"; sfx.click(); }
      return;
    }
    if (state.mode !== "play") return;
    if (k >= "1" && k <= "4") {
      const crop = CROP_KEYS[Number(k) - 1];
      if (state.unlocked[crop]) { state.selectedCrop = crop; state.tool = "seed"; sfx.click(); }
      else setToast(state, `${crop} is still locked`);
      return;
    }
    if (k === "h") { state.tool = "hoe"; sfx.click(); }
    else if (k === "c") { state.tool = "can"; sfx.click(); }
    else if (k === "v") { state.tool = "hand"; sfx.click(); }
    else if (k === "b") { state.backpackOpen = !state.backpackOpen; sfx.click(); }
    else if (k === "m") { state.muted = !state.muted; setMuted(state.muted); }
    else if (k === "enter" && state.mode === "play") { doEndDay(game); }
  });
}

export function startGame(game) {
  game.state.mode = "play";
  sfx.day();
}

export function restartGame(game) {
  const { resetWorld } = game.worldApi;
  resetWorld(game.state);
  game.state.mode = "play";
  sfx.day();
}

function doEndDay(game) {
  const state = game.state;
  const result = endDay(state);
  sfx.day();
  if (result === "summary") {
    setToast(state, `Season complete! Score ${state.finalScore}`);
  } else {
    const wilted = state.plots.filter((p) => p.wilted).length;
    if (wilted > 0) { setToast(state, `${wilted} crop${wilted > 1 ? "s" : ""} wilted — hoe the yellow beds to clear them`); sfx.wilt(); }
  }
}

function handleClick(game, x, y) {
  const state = game.state;
  const id = hitRegion(state, x, y);
  if (state.mode === "title") {
    if (id === "start") startGame(game);
    return;
  }
  if (state.mode === "summary") {
    if (id === "restart") restartGame(game);
    return;
  }
  if (state.mode !== "play") return;
  if (!id) return;

  if (id === "backpack") { state.backpackOpen = !state.backpackOpen; sfx.click(); return; }
  if (id === "endday") { doEndDay(game); return; }
  if (id === "sell") { if (sellAll(state)) sfx.coin(); else sfx.error(); return; }
  if (id.startsWith("tool:")) { state.tool = id.slice(5); sfx.click(); return; }
  if (id.startsWith("seed:")) {
    const k = id.slice(5);
    if (!state.unlocked[k]) { setToast(state, `${k} is still locked`); sfx.error(); return; }
    state.selectedCrop = k;
    state.tool = "seed";
    sfx.click();
    return;
  }
  if (id.startsWith("buy:")) {
    const k = id.slice(4);
    if (buySeed(state, k)) sfx.coin(); else sfx.error();
    return;
  }
  if (id.startsWith("plot:")) {
    const i = Number(id.slice(5));
    applyToolToPlot(game, i);
  }
}

function applyToolToPlot(game, i) {
  const state = game.state;
  const p = state.plots[i];
  const c = plotCenter(i);
  if (state.tool === "hoe") {
    if (p.wilted || (p.crop && !p.tilled)) { /* fall through */ }
    if (p.wilted) { clearPlot(state, i); sfx.till(); return; }
    if (!p.tilled) { tillPlot(state, i); sfx.till(); return; }
    setToast(state, "This bed is already tilled");
    sfx.error();
    return;
  }
  if (state.tool === "seed") {
    if (plantSeed(state, i)) sfx.plant();
    else sfx.error();
    return;
  }
  if (state.tool === "can") {
    if (waterPlot(state, i, c.x, c.y)) {
      startWatering(game.player);
      sfx.water();
    } else sfx.error();
    return;
  }
  // Hand: harvest ripe crops, or clear wilted ones.
  if (p.wilted) { clearPlot(state, i); sfx.till(); return; }
  if (p.crop && isMature(p)) {
    if (harvestPlot(state, i)) sfx.harvest();
    return;
  }
  if (p.crop) { setToast(state, "Not ripe yet — keep watering it"); sfx.error(); return; }
  setToast(state, "Nothing to harvest here — hoe, then plant a seed");
  sfx.error();
}
