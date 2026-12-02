// Bloom & Bounty — audio: every sound is synthesized with WebAudio, no files.
// A short pluck for planting, a splashy noise for watering, a chime for harvest.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(ac.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur, vol, filterFreq, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, "triangle", 0.12); },
  till() { noise(0.12, 0.18, 500); tone(180, 0.1, "sine", 0.1); },
  plant() { tone(520, 0.09, "sine", 0.14); tone(780, 0.12, "sine", 0.1, 0.07); },
  water() { noise(0.35, 0.14, 1800); tone(300, 0.2, "sine", 0.05, 0.05); },
  harvest() { tone(880, 0.1, "triangle", 0.14); tone(1174, 0.16, "triangle", 0.12, 0.08); },
  coin() { tone(988, 0.08, "square", 0.07); tone(1319, 0.14, "square", 0.07, 0.07); },
  unlock() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "triangle", 0.12, i * 0.09)); },
  wilt() { tone(220, 0.25, "sawtooth", 0.06); },
  error() { tone(160, 0.15, "square", 0.07); },
  day() { tone(392, 0.12, "sine", 0.1); tone(523, 0.18, "sine", 0.1, 0.1); },
};
