import { SONGS } from "./levels/songs.js";
import { bus, effect, maker } from "./sound.js";

const LEVEL = 0.2;
const LEAP = 0.06;
const BEND = 0.005;
const LOOSE = 0.006;
const TIGHT = 0.0015;
const SETTLE = 0.28;
const SOON = 0.03;
const CUT = 0.012;
const RISE = 0.35;
const LOW_RATE = 32000;
const SOFT = 0.4;
const small = window.matchMedia("(pointer: coarse)").matches;

const kept = new Map();
const live = new Set();
export const S = { id: "", on: false, off: 0, rate: 1, jumps: 0, open: true };

let play = null;
let gate = null;
let mix = null;
let skew = 0;
let heard = false;
let odd = 0;
let looks = 0;
let err = 0;
let wild = 0;
let lastWant = 0;
let lastNow = 0;
let steady = 0;

async function bytes(id, part) {
  const res = await fetch(`sounds/song_${id}_${part}.mp3`);
  if (!res.ok) throw new Error(`${id} ${part} ${res.status}`);
  return res.arrayBuffer();
}

function decoder() {
  if (small) {
    try {
      return new OfflineAudioContext(2, 1, LOW_RATE);
    } catch {}
  }
  return maker();
}

function lose(id, s) {
  s.failed = true;
  setTimeout(() => {
    if (kept.get(id) === s) kept.delete(id);
  }, 5000);
}

export function fetchSong(id) {
  if (!SONGS[id]) return;
  let s = kept.get(id);
  if (s) return;
  s = { band: null, lead: null, raw: null, busy: false, failed: false };
  kept.set(id, s);
  s.raw = Promise.all([bytes(id, "band"), bytes(id, "lead").catch(() => null)]);
  s.raw.catch(() => lose(id, s));
}

export function readySong(id) {
  fetchSong(id);
  const s = kept.get(id);
  if (!s || s.busy || s.failed) return;
  const by = decoder();
  if (!by) return;
  s.busy = true;
  s.raw
    .then(async ([band, lead]) => {
      s.raw = null;
      const [b, l] = await Promise.all([by.decodeAudioData(band), lead ? by.decodeAudioData(lead) : null]);
      s.lead = l;
      s.band = b;
    })
    .catch(() => lose(id, s));
}

export function dropSongs(a, b) {
  for (const id of kept.keys()) if (id !== a && id !== b) kept.delete(id);
}

function wire(audio, tunes) {
  if (gate) return;
  mix = audio.createGain();
  mix.gain.value = LEVEL;
  mix.connect(tunes);
  gate = audio.createGain();
  gate.gain.value = 1;
  gate.connect(mix);
}

function ear(audio, now) {
  if (heard && ++looks % 5) return now / 1000 + skew;
  const seen = typeof audio.getOutputTimestamp === "function" ? audio.getOutputTimestamp() : null;
  const here = performance.now() / 1000;
  const lag = audio.outputLatency || audio.baseLatency || 0;
  let d = audio.currentTime - lag - here;
  if (seen && seen.contextTime > 0 && seen.performanceTime > 0) {
    const q = seen.contextTime - seen.performanceTime / 1000;
    const late = audio.currentTime - (here + q);
    if (late > -0.02 && late < 0.6) d = q;
  }
  if (!heard || (Math.abs(d - skew) > 0.04 && ++odd > 3)) {
    skew = d;
    heard = true;
    odd = 0;
  } else if (Math.abs(d - skew) <= 0.04) {
    odd = 0;
    skew += (d - skew) * 0.1;
  }
  return now / 1000 + skew;
}

const placeAt = (t) => play.pos + (t - play.at) * play.rate;
const timeOf = (pos) => play.at + (pos - play.pos) / play.rate;

function voice(audio, buffer, to, at, from, rate, fade) {
  const src = audio.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = rate;
  const g = audio.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(1, at + fade);
  src.connect(g).connect(to);
  src.start(at, from);
  live.add(src);
  src.onended = () => {
    g.disconnect();
    live.delete(src);
  };
  return { src, g };
}

function end(audio, fade) {
  if (!play) return;
  const t = audio.currentTime;
  for (const v of play.voices) {
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(0, t, fade / 4);
    v.src.stop(t + fade * 1.5);
  }
  play = null;
  S.on = false;
}

function begin(audio, id, s, want, hear, fade) {
  let at = audio.currentTime + SOON;
  let pos = want + at - hear;
  if (pos < 0) {
    at -= pos;
    pos = 0;
  }
  if (pos >= s.band.duration - 0.05) return;
  const rise = pos < 0.05 ? 0.002 : fade;
  const voices = [voice(audio, s.band, mix, at, pos, 1, rise)];
  if (s.lead) voices.push(voice(audio, s.lead, gate, at, pos, 1, rise));
  play = { id, at, pos, rate: 1, voices };
  err = 0;
  wild = 0;
  S.on = true;
  S.id = id;
}

function bend(audio, rate) {
  if (rate === play.rate) return;
  const t = audio.currentTime + 0.01;
  play.pos = placeAt(t);
  play.at = t;
  play.rate = rate;
  for (const v of play.voices) v.src.playbackRate.setValueAtTime(rate, t);
}

export function cutSong() {
  for (const src of live) src.stop();
  live.clear();
  play = null;
  S.on = false;
  steady = 0;
}

export function stopSong(fade = 0.35) {
  const b = bus();
  if (!b) return cutSong();
  end(b.audio, fade);
  steady = 0;
}

export function followSong(id, want, now) {
  const b = bus();
  const s = kept.get(id);
  if (!s) readySong(id);
  if (!b || document.hidden || !s || !s.band) {
    if (b && play) end(b.audio, CUT);
    heard = false;
    steady = 0;
    return;
  }
  const { audio, tunes } = b;
  wire(audio, tunes);
  if (play && play.id !== id) end(audio, SETTLE);
  steady = Math.abs(want - lastWant - (now - lastNow) / 1000) < 0.02 ? steady + 1 : 0;
  lastWant = want;
  lastNow = now;
  const hear = ear(audio, now);
  if (!play) {
    if (steady > 1 && want > -1) begin(audio, id, s, want, hear, RISE);
    return;
  }
  const off = want - placeAt(hear);
  S.off = off;
  if (Math.abs(off) > LEAP) {
    wild++;
    if (wild > 6 && steady > 1) {
      end(audio, CUT);
      begin(audio, id, s, want, hear, CUT);
      S.jumps++;
    }
    return;
  }
  wild = 0;
  err += (off - err) * 0.06;
  const far = Math.abs(err);
  const goal = far > LOOSE || (play.rate !== 1 && far > TIGHT) ? 1 + Math.sign(err) * Math.max(0.001, Math.min(BEND, Math.round(far * 400) / 1000)) : 1;
  bend(audio, goal);
  S.rate = play.rate;
}

export function ahead() {
  const b = bus();
  if (!b || !play) return -1;
  return placeAt(b.audio.currentTime);
}

export function openLead(on, pos) {
  if (S.open === on) return;
  S.open = on;
  const b = bus();
  if (!b || !gate) return;
  const t = play ? Math.max(b.audio.currentTime, timeOf(pos)) : b.audio.currentTime;
  gate.gain.setTargetAtTime(on ? 1 : SOFT, t, on ? 0.03 : 0.04);
}

export function hitAt(name, pos, gain, rate = 1) {
  const b = bus();
  if (!b || !play || gain <= 0.01) return;
  const t = timeOf(pos);
  if (t > b.audio.currentTime - 0.03) effect(name, gain, rate, Math.max(t, b.audio.currentTime));
}
