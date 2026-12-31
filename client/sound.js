import { playsOgg, toCaf } from "./opus.js";

const FILES = {
  jump: ["jump_a", "jump_b"],
  land: ["land"],
  boop: ["boop"],
  push: ["push_a", "push_b"],
  thud: ["thud"],
  key: ["key"],
  unlock: ["unlock"],
  enter: ["enter"],
  plate_on: ["plate_on"],
  plate_off: ["plate_off"],
  gate: ["gate"],
  spring: ["spring"],
  oops: ["oops"],
  tick: ["tick"],
  vote: ["vote"],
  clear: ["clear"],
  chapter: ["chapter"],
  finish: ["finish"],
  latch: ["latch_a", "latch_b"],
  heave: ["heave"],
  strain: ["strain_a", "strain_b"],
  creak: ["creak"],
  crack: ["crack_a", "crack_b"],
  crumble: ["crumble"],
  gust: ["gust"],
  stomp: ["stomp_a", "stomp_b"],
  fuse: ["fuse"],
  tock: ["tock"],
  pass: ["pass"],
  plant: ["plant"],
  blast: ["blast"],
  letter_ok: ["letter_ok"],
  letter_bad: ["letter_bad"],
  word: ["word"],
  flip: ["flip_a", "flip_b"],
  portal: ["portal"],
  ghost_wake: ["ghost_wake_a", "ghost_wake_b"],
  ghost_shy: ["ghost_shy_a", "ghost_shy_b"],
  ghost_big: ["ghost_big"],
  lamp: ["lamp"],
  rumble: ["rumble"],
  drum: ["drum"],
  burst: ["burst"],
  bubble: ["bubble"],
  pop: ["pop"],
  shove: ["shove"],
  freeze: ["freeze"],
  chip: ["chip"],
  thaw: ["thaw"],
  vine: ["vine"],
  shoot: ["shoot"],
  load: ["load"],
  stare: ["stare"],
  stone: ["stone"],
  swish: ["swish"],
  trip: ["trip"],
  hic: ["hic"],
  bone: ["bone"],
  gold: ["gold"],
  grow: ["grow"],
  shrink: ["shrink"],
  turn: ["turn"],
  burner: ["burner"],
};

const GAIN = {
  jump: 0.089, land: 0.108, boop: 0.05, push: 0.034, thud: 0.138, key: 0.085, unlock: 0.092, enter: 0.065, plate_on: 0.079, plate_off: 0.081,
  gate: 0.105, spring: 0.073, oops: 0.126, tick: 0.105, vote: 0.079, clear: 0.08, chapter: 0.082, finish: 0.079,
  latch: 0.053, heave: 0.072, strain: 0.043, creak: 0.045, crack: 0.1, crumble: 0.078, gust: 0.056, stomp: 0.071, fuse: 0.025, tock: 0.093,
  pass: 0.085, plant: 0.1, blast: 0.145, letter_ok: 0.072, letter_bad: 0.093, word: 0.089, flip: 0.052, portal: 0.063, ghost_wake: 0.073, ghost_shy: 0.05,
  ghost_big: 0.087, lamp: 0.064, rumble: 0.061,
  drum: 0.11, burst: 0.11, bubble: 0.09, pop: 0.13, shove: 0.12, freeze: 0.07, chip: 0.12, thaw: 0.075,
  vine: 0.091, shoot: 0.166, load: 0.123, stare: 0.114, stone: 0.126, swish: 0.058, trip: 0.082, hic: 0.056, bone: 0.051, gold: 0.079, grow: 0.063, shrink: 0.062, turn: 0.069, burner: 0.028,
};

const GAP = { jump: 60, land: 90, push: 120, plate_on: 80, plate_off: 80, gate: 150, tick: 40, strain: 420, creak: 700, crack: 120, gust: 500, stomp: 90, flip: 70, ghost_shy: 400, ghost_big: 1500, latch: 70, vine: 90, stare: 900, swish: 200 };

const LOOPS = { fuse: [0.25, 2.85], rumble: [0.25, 3.85], burner: [0.25, 3.25] };
const MUSIC = {
  meadow: { volume: 0.2, start: 0.4, end: 100.4 },
  pier: { volume: 0.2, start: 0.4, end: 104.7467 },
  vines: { volume: 0.2, start: 0.4, end: 102.8 },
  night: { volume: 0.2, start: 0.4, end: 104.036 },
  peaks: { volume: 0.2, start: 0.4, end: 102.2167 },
  fair: { volume: 0.2, start: 0.4, end: 100.4 },
  works: { volume: 0.2, start: 0.4, end: 98.971 },
  stars: { volume: 0.2, start: 0.4, end: 109.491 },
};
const FADE = 900;
const TURN = 200;

let audio = null;
let master = null;
let tunes = null;
let started = false;
let song = "";
let own = null;
let asked = false;
const buffers = new Map();
const tunesAt = new Map();
const last = new Map();
const hums = new Map();

function volume() {
  const v = window.wb && typeof window.wb.volume === "number" ? window.wb.volume : 1;
  return Math.max(0, Math.min(1, v));
}

const tuned = () => (own === null ? window.wb.musicVolume : window.wb.masterVolume * own);

function output(level) {
  const g = audio.createGain();
  g.gain.value = level;
  g.connect(audio.destination);
  return g;
}

function turn(node, level) {
  if (node) node.gain.setTargetAtTime(level, audio.currentTime, 0.05);
}

async function load(name, wait = 3000) {
  if (buffers.has(name)) return;
  buffers.set(name, null);
  try {
    const res = await fetch(`sounds/${name}.mp3`);
    if (!res.ok) throw new Error(name);
    buffers.set(name, await audio.decodeAudioData(await res.arrayBuffer()));
  } catch {
    buffers.delete(name);
    setTimeout(load, wait, name, wait * 2);
  }
}

export function initSound() {
  if (audio) return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  audio = new A();
  master = output(volume());
  tunes = output(tuned());
  const wake = () => {
    if (audio && audio.state === "suspended") audio.resume().catch(() => {});
    started = true;
  };
  window.addEventListener("keydown", wake, true);
  window.addEventListener("pointerdown", wake, true);
  if (window.wb && typeof window.wb.on === "function") {
    window.wb.on("volume", () => {
      turn(master, volume());
      if (asked && window.wb.masterVolume > 0) setMusic(true);
      else turn(tunes, tuned());
    });
  }
}

export function loadEffects() {
  if (audio) for (const list of Object.values(FILES)) for (const n of list) void load(n);
}

const awake = () => audio && started && audio.state === "running";
const line = { audio: null, tunes: null };

export function bus() {
  if (!awake()) return null;
  line.audio = audio;
  line.tunes = tunes;
  return line;
}

export function maker() {
  initSound();
  return audio;
}

export function effect(name, gain, rate, at) {
  const buf = buffers.get(FILES[name][0]);
  if (!buf) return;
  const src = audio.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = audio.createGain();
  g.gain.value = (GAIN[name] || 0.09) * gain;
  src.connect(g).connect(master);
  src.start(at);
}

export function sfx(name, gain = 1, rate = 1, pick = -1, from = 0) {
  if (gain <= 0.01 || !awake()) return null;
  const list = FILES[name];
  if (!list) return null;
  const now = performance.now();
  const gap = GAP[name] || 40;
  if (now - (last.get(name) ?? -1e9) < gap) return null;
  const buf = buffers.get(list[pick >= 0 ? pick % list.length : Math.floor(Math.random() * list.length)]);
  if (!buf) return null;
  last.set(name, now);
  const src = audio.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = audio.createGain();
  const level = (GAIN[name] || 0.09) * gain;
  g.gain.value = from ? 0 : level;
  if (from) g.gain.setTargetAtTime(level, audio.currentTime, 0.006);
  src.connect(g).connect(master);
  src.start(0, from);
  return { src, g };
}

export function hush(v) {
  v.g.gain.setTargetAtTime(0, audio.currentTime, 0.03);
  v.src.stop(audio.currentTime + 0.2);
}

export function hum(name, gain) {
  const h = hums.get(name);
  if (h) h.goal = Math.max(h.goal, gain);
  else if (gain > 0.02) hums.set(name, { src: null, gain: null, goal: gain, level: 0 });
}

export function tickHums(dt) {
  if (!hums.size) return;
  for (const [name, h] of hums) {
    const k = 1 - Math.exp(-dt / 120);
    h.level += (h.goal - h.level) * k;
    h.goal = 0;
    if (!awake()) continue;
    if (!h.src && h.level > 0.02) {
      const buf = buffers.get(FILES[name][0]);
      if (!buf) continue;
      h.src = audio.createBufferSource();
      h.src.buffer = buf;
      h.src.loop = true;
      [h.src.loopStart, h.src.loopEnd] = LOOPS[name];
      h.gain = audio.createGain();
      h.gain.gain.value = 0;
      h.src.connect(h.gain).connect(master);
      h.src.start(0, LOOPS[name][0]);
    }
    if (!h.src) continue;
    h.gain.gain.value = h.level * (GAIN[name] || 0.09);
    if (h.level < 0.01) {
      h.src.stop();
      hums.delete(name);
    }
  }
}

export function stopHums() {
  for (const h of hums.values()) if (h.src) hush({ src: h.src, g: h.gain });
  hums.clear();
}

export function wbSound(name, volume = 1, rate = 1) {
  if (!window.wb || typeof window.wb.playSound !== "function") return;
  const now = performance.now();
  if (now - (last.get(name) ?? -1e9) < 80) return;
  last.set(name, now);
  try {
    window.wb.playSound(name, { volume: Math.max(0, Math.min(2, volume)), rate });
  } catch {}
}

export async function oggOrCaf(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  const bytes = await res.arrayBuffer();
  return !audio || (await playsOgg(audio)) ? bytes : toCaf(bytes);
}

async function tuneAt(id) {
  const url = `sounds/music_${id}.ogg`;
  if (!audio || (await playsOgg(audio))) {
    await window.wb.loadSound(url);
    return url;
  }
  return URL.createObjectURL(new Blob([await oggOrCaf(url)], { type: "audio/x-caf" }));
}

function withTune(id, run, wait = 1000) {
  if (!tunesAt.has(id)) tunesAt.set(id, tuneAt(id));
  const at = tunesAt.get(id);
  at.then(run, () => {
    if (tunesAt.get(id) === at) tunesAt.delete(id);
    setTimeout(() => {
      if (song === id) withTune(id, run, Math.min(30000, wait * 2));
    }, wait);
  });
}

export function playMusic(id) {
  const { wb } = window;
  if (id === song || !wb || typeof wb.playLoop !== "function") return;
  const was = song;
  song = id;
  if (MUSIC[was]) {
    withTune(was, (url) => {
      if (song === was) return;
      wb.playLoop(url, { volume: 0, fade: FADE });
      setTimeout(() => {
        if (song !== was) wb.stopLoop(url);
      }, FADE + 100);
    });
  }
  const m = MUSIC[id];
  if (!m) return;
  withTune(id, (url) => {
    if (song !== id) return;
    wb.playLoop(url, { volume: 0, start: m.start, end: m.end, music: own ?? true });
    wb.playLoop(url, { volume: m.volume, fade: FADE });
  });
}

export const musicOn = () => asked || (own ?? window.wb.musicVolume) > 0;

export function setMusic(on) {
  const { wb } = window;
  asked = on && wb.masterVolume === 0;
  if (asked) own = null;
  else own = on ? wb.musicVolume / wb.masterVolume || 1 : 0;
  turn(tunes, tuned());
  const id = song;
  const m = MUSIC[id];
  if (m) {
    withTune(id, (url) => {
      if (song === id) wb.playLoop(url, { volume: m.volume, fade: TURN, start: m.start, end: m.end, music: own ?? true });
    });
  }
}

export function resumeMusic() {
  const id = song;
  song = "";
  if (id) playMusic(id);
}
