// Bloom & Bounty — entrypoint (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library. The grader runs this program twice; both runs must write
// the same bytes. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync, openSync, readSync, closeSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest refuse
// an entry the scorer would refuse (more than 4 screenshots or one over
// 256 KiB; more than 993 files in game/ or 48 MiB of game files, in all, or a
// path under game/ over 1000 bytes).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of dossierRefusals(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// Every refusal buildDossier would make of `dir`, one line each, where
// buildDossier itself stops at the first: a cap with the path over it, or
// another rule a file breaks. Reads only directory listings and each
// screenshot's first 8 bytes.
function dossierRefusals(dir) {
  const found = [];
  const n = (v) => v.toLocaleString("en-US");
  const gameDir = join(dir, "game");
  let entries = 0;
  let bytes = 0;
  let indexBytes = -1;
  try {
    const stack = [""];
    while (stack.length > 0) {
      const rel = stack.pop();
      for (const e of readdirSync(rel === "" ? gameDir : join(gameDir, rel), { withFileTypes: true })) {
        const path = rel === "" ? e.name : `${rel}/${e.name}`;
        if (Buffer.byteLength(path) > 1000) found.push(`dossier cap: game/${path} is over 1000 bytes`);
        entries++;
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) {
          bytes += st.size;
          if (path === "index.html") indexBytes = st.size;
        } else found.push(`dossier: game/${path} is a symbolic link or special file`);
      }
    }
  } catch {
    found.push("dossier: game/ cannot be read");
  }
  if (entries > 993) found.push(`dossier cap: game/ has ${n(entries)} files and directories (max 993)`);
  if (bytes > 50331648) found.push(`dossier cap: game/'s files come to ${n(bytes)} bytes (max 50,331,648)`);
  if (indexBytes === -1) found.push("dossier: game/index.html is missing");
  else if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${n(indexBytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);

  const shotsDir = join(dir, "screenshots");
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith("."))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push("dossier: screenshots/ holds no image");
    if (shots.length > Math.min(4, DOSSIER_MAX_IMAGES)) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: bad name`);
      const st = lstatSync(join(shotsDir, name));
      if (st.size > Math.min(262144, DOSSIER_MAX_BYTES)) found.push(`dossier cap: screenshots/${name} is ${n(st.size)} bytes (max 262,144)`);
      const head = Buffer.alloc(8);
      const fd = openSync(join(shotsDir, name), "r");
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  } catch {
    found.push("dossier: screenshots/ is missing or not a directory");
  }
  void GAME_PATH_MAX_BYTES;
  return found;
}
