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
  treat: ["treat"],
  oops: ["oops"],
  tick: ["tick"],
  vote: ["vote"],
  clear: ["clear"],
  chapter: ["chapter"],
  finish: ["finish"],
};

const GAIN = {
  jump: 0.089, land: 0.108, boop: 0.05, push: 0.034, thud: 0.138, key: 0.085, unlock: 0.092, enter: 0.065, plate_on: 0.079, plate_off: 0.081,
  gate: 0.105, spring: 0.073, treat: 0.145, oops: 0.126, tick: 0.105, vote: 0.079, clear: 0.08, chapter: 0.082, finish: 0.079,
};

const GAP = { jump: 60, land: 90, push: 120, plate_on: 80, plate_off: 80, gate: 150, tick: 40 };
const MUSIC = ["color_guesser_music", "pirate_music", "chairs_music"];

let audio = null;
let master = null;
const buffers = new Map();
const last = new Map();
let started = false;
let music = "";

function volume() {
  const v = window.wb && typeof window.wb.volume === "number" ? window.wb.volume : 1;
  return Math.max(0, Math.min(1, v));
}

async function load(name) {
  if (buffers.has(name)) return;
  buffers.set(name, null);
  try {
    const res = await fetch(`sounds/${name}.mp3`);
    if (!res.ok) return;
    const data = await res.arrayBuffer();
    const buf = await audio.decodeAudioData(data);
    buffers.set(name, buf);
  } catch {
    buffers.set(name, null);
  }
}

export function initSound() {
  if (audio) return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  audio = new A();
  master = audio.createGain();
  master.gain.value = volume();
  master.connect(audio.destination);
  for (const list of Object.values(FILES)) for (const n of list) void load(n);
  const wake = () => {
    if (audio && audio.state === "suspended") audio.resume().catch(() => {});
    started = true;
  };
  window.addEventListener("keydown", wake, true);
  window.addEventListener("pointerdown", wake, true);
  if (window.wb && typeof window.wb.on === "function") {
    window.wb.on("volume", () => {
      if (master) master.gain.setTargetAtTime(volume(), audio.currentTime, 0.05);
    });
  }
}

export function sfx(name, gain = 1, rate = 1) {
  if (!audio || !started || audio.state !== "running") return;
  const list = FILES[name];
  if (!list) return;
  const now = performance.now();
  const gap = GAP[name] || 40;
  if (now - (last.get(name) || 0) < gap) return;
  last.set(name, now);
  const file = list.length > 1 ? list[Math.floor(Math.random() * list.length)] : list[0];
  const buf = buffers.get(file);
  if (!buf) return;
  const src = audio.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = audio.createGain();
  g.gain.value = (GAIN[name] || 0.5) * gain;
  src.connect(g).connect(master);
  src.start();
}

export function wbSound(name, volume = 1, rate = 1) {
  if (!window.wb || typeof window.wb.playSound !== "function") return;
  const now = performance.now();
  if (now - (last.get(name) || 0) < 80) return;
  last.set(name, now);
  try {
    window.wb.playSound(name, { volume: Math.max(0, Math.min(2, volume)), rate });
  } catch {}
}

export function playMusic(chapter) {
  const name = chapter >= 0 ? MUSIC[chapter % MUSIC.length] : "";
  if (name === music || !window.wb || typeof window.wb.playLoop !== "function") return;
  try {
    if (music) window.wb.stopLoop(music);
    if (name) window.wb.playLoop(name);
  } catch {}
  music = name;
}

export function resumeMusic() {
  const name = music;
  music = "";
  playMusic(name ? MUSIC.indexOf(name) : -1);
}
