import { TILE, canvas, frames, sprite } from "../art.js";
import { beatX, shoveAt } from "../world.js";
import { V, blit, fill, flipped, g, part, shake, spun } from "../view.js";
import { P } from "../picture.js";
import { R, beatOf, bonk, passed, pathY } from "../runner.js";
import * as fx from "../fx.js";

const TAU = Math.PI * 2;
const INK = 0x1d1f33;
const PITCHES = [71, 74, 76, 79, 82];
const TYPES = { hero: [72, 36, 9], ring: [96, 48, 3], c20: [40, 20, 6], c12: [24, 12, 6], c8: [16, 8, 6], s16: [20, 16, 6], s12: [15, 12, 6], s8: [10, 8, 6] };
const RUNS = [[16, 62, 2], [64, 143, 2], [144, 167, 4], [184, 215, 2], [216, 249.5, 2]];
const METALS = [[0xd69a3a, 0x96602a, 0xffdc84, 0x6a4224], [0xc4683e, 0x86402e, 0xf4a272, 0x5c2c28], [0x5c6a80, 0x3c475c, 0x96a6b8, 0x2a3246]];
const DYES = {
  copper: [0xc4683e, 0x86402e, 0xf4a272, 0x5c2c28, INK],
  iron: [0x5c6a80, 0x3c475c, 0x96a6b8, 0x2a3246, INK],
  sleep: [0x28505a, 0x22454f, 0x2f5e6a, 0x1b3c46, 0x193a44],
  dusk: [0x4e564e, 0x3c4b4a, 0x636552, 0x2d4144, 0x1d3b44],
  gold: [0x6c7450, 0x55614a, 0x8c8a58, 0x405242, 0x2b4a46],
  heat: [0x54262c, 0x401c24, 0x6a3030, 0x2e141c, 0x28121a],
  dark: [0x1b3641, 0x162d37, 0x234450, 0x10242d, 0x0d1e27],
  gate: [0x8e6836, 0x6c4c2c, 0xb48844, 0x4c3c2c, 0x16323a],
  wake: [0x4c5448, 0x38463f, 0x64664c, 0x233832, 0x12262f],
};
const FLAT = { sleep: ["#28505a", "#22454f", "#2f5e6a"], dusk: ["#28505a", "#22454f", "#2f5e6a"], gold: ["#4a6a58", "#38544a", "#64805e"], heat: ["#44202a", "#331820", "#58282e"], dark: ["#1a323c", "#142832", "#22404c"] };
const SPARK = { angle: -Math.PI / 2, spread: 2.8, speed: 95, life: 420, gravity: 190, size: 1, jitter: 10, colors: ["#fff0b0", "#ffb03a", "#ff7a3a"] };
const GLOW = { angle: -Math.PI / 2, spread: 1.6, speed: 60, life: 900, gravity: -20, size: 2, jitter: 60, colors: ["#ffdc84", "#e8ac48", "#fff0b0"] };
const SHOTS = [["#ffdc84", "#fff6d0", "#e8ac48"], ["#7fe0cc", "#d8fff4", "#3aa8a0"], ["#ff9a7a", "#ffe0c8", "#d8583a"]].map((colors) => ({ angle: 0, spread: TAU, speed: 105, life: 1250, gravity: 42, size: 2, jitter: 1, colors }));
const FIRE = [[192, 0.62, 0.2, 0], [192.5, 0.86, 0.34, 1], [193, 0.42, 0.14, 2], [196, 0.8, 0.18, 1], [198, 0.55, 0.12, 0], [200, 0.88, 0.28, 2], [201.5, 0.5, 0.2, 1], [204, 0.72, 0.14, 0], [206, 0.9, 0.24, 2], [208, 0.4, 0.16, 1], [208.5, 0.84, 0.2, 0], [248, 0.2, 0.18, 0], [248.25, 0.45, 0.1, 1], [248.5, 0.85, 0.16, 2], [252, 0.3, 0.14, 2], [252.25, 0.8, 0.12, 0], [253, 0.5, 0.1, 1]];
const RIVETS = [145.5, 147, 149.5, 151.5, 153.5, 155, 157.5, 159.5, 161.5, 163, 164.5, 165.5, 166.5];
const FALLEN = 252;
const DUD = 50;
const SPAN = 2.5;
const KEYS = ["ivory", "ebony", "chime", "sharp"];

const A = {};
const dyed = new Map();
const push = { x: 0, y: 0 };
let L = null;
let C = null;
let rides = [];
let trains = [];
let floors = [];
let reds = [];
let deadAt = 0;
let glow = new Float64Array(0);
let pops = new Float64Array(0);

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => v * v * (3 - 2 * v);
const mod = (a, n) => ((a % n) + n) % n;
const pitch = (midi) => {
  let c = 0;
  for (const m of PITCHES) if (midi >= m) c++;
  return c;
};

function jerk(t, n) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const i = Math.floor(t * n);
  return (i + ease(Math.min(1, (t * n - i) * 2.2))) / n;
}

function dye(src, id, name) {
  const key = `${id}|${name}`;
  const old = dyed.get(key);
  if (old && old.src === src[0]) return old.out;
  const to = DYES[name];
  const map = new Map([[INK, to[4]]]);
  for (const metal of METALS) metal.forEach((c, i) => map.set(c, to[i]));
  const out = src.map((img) => {
    const c = canvas(img.width, img.height);
    const q = c.getContext("2d");
    q.drawImage(img, 0, 0);
    const data = q.getImageData(0, 0, c.width, c.height);
    const px = new Uint32Array(data.data.buffer);
    let was = 0;
    let now = 0;
    for (let i = 0; i < px.length; i++) {
      const p = px[i];
      if (p >>> 24 === 0) continue;
      if (p !== was) {
        const v = map.get(((p & 255) << 16) | (p & 0xff00) | ((p >> 16) & 255));
        was = p;
        now = v === undefined ? p : ((255 << 24) | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
      }
      px[i] = now;
    }
    q.putImageData(data, 0, 0);
    return c;
  });
  dyed.set(key, { src: src[0], out });
  return out;
}

const skin = (type, name) => {
  const src = frames(`clock/${type}`, TYPES[type][2]);
  return name === "brass" ? src : dye(src, type, name);
};

function teeth(b) {
  let sum = 0;
  for (let i = 0; i < RUNS.length; i++) sum += Math.max(0, Math.min(b, RUNS[i][1]) - RUNS[i][0]) * RUNS[i][2];
  return sum;
}

function notch(n) {
  if (n <= 0) return 0;
  const whole = Math.floor(n + 1e-6);
  const f = n - whole;
  return whole * 3 + (f < 0.1 ? 1 : f < 0.2 ? 2 : 3);
}

function turned(b) {
  let extra = 0;
  for (let i = 0; i < rides.length; i++) {
    const s = rides[i];
    if (b >= s.b + SPAN) extra += s.n - 5;
    else if (b > s.b) {
      const x = beatX(b) - s.cx;
      const k = (Math.asin(Math.max(-1, Math.min(1, x / s.r))) - s.a0) / (s.a1 - s.a0);
      return Math.round((teeth(s.b) + extra + s.n * k) * 3) + 3;
    }
  }
  return notch(teeth(b)) + extra * 3;
}

const since = (b, from) => notch(teeth(b) - teeth(from));

function awake(b) {
  if (b < 3) return 2.8;
  if (b < 16) return b;
  for (let i = RUNS.length - 1; i >= 0; i--) if (b >= RUNS[i][0]) return b < RUNS[i][1] ? b : RUNS[i][1] - 0.7;
  return b;
}

function cog(set, x, y, pos) {
  const img = set[mod(pos, set.length)];
  blit(img, x - img.width / 2, y - img.height / 2);
}

function meet(a, b, aim) {
  let best = null;
  const want = aim / 360;
  for (let q = -30; q <= 30; q++) {
    const at = want + q / 1500;
    for (let phase = 0; phase < 3; phase++) {
      const ua = at * a.T - a.phase / 3;
      const ub = (at + 0.5) * b.T - phase / 3;
      const u = mod(ua + ub - 0.5, 1);
      const off = Math.min(u, 1 - u) + Math.abs(q) / 900;
      if (!best || off < best.off) best = { off, at, phase };
    }
  }
  const d = a.R + b.R;
  b.phase = best.phase;
  b.dx = a.dx + Math.cos(best.at * TAU) * d;
  b.dy = a.dy + Math.sin(best.at * TAU) * d;
  b.way = -a.way;
}

function train(list, more) {
  const out = [];
  list.forEach(([type, aim, from, back], i) => {
    const [r, T] = TYPES[type];
    const w = { type, R: r, T, from, phase: 0, dx: 0, dy: 0, way: 1, on: null, off: null };
    if (i) meet(out[i - (back || 1)], w, aim);
    out.push(w);
  });
  return { list: out, x: 0, y: 0, pumps: [], ...more };
}

function plan() {
  trains = [
    train([["c20", 0, 16], ["c12", 40, 16], ["c8", -30, 24]], { b: 19.5, up: 62, look: "dusk" }),
    train([["c20", 0, 32], ["c12", 150, 32], ["c20", -20, 36, 2]], { b: 34.5, up: 58, look: "dusk", pumps: [[-78, 0]] }),
    train([["hero", 0, 48], ["c20", 25, 48], ["c12", -40, 48]], { b: 54, up: 66, look: "dusk" }),
    train([["c20", 0, 48], ["hero", -25, 48], ["c12", 60, 48]], { b: 72, up: 52, look: "dusk", pumps: [[-64, 0.5]] }),
    train([["hero", 0, 80], ["c20", 35, 80], ["c20", -38, 80]], { b: 88, up: 70, look: "dusk", to: 112, pumps: [[-96, 0], [-116, 1]] }),
    train([["c20", 0, 80], ["c12", 45, 80], ["hero", -20, 80, 2]], { b: 104, up: 64, look: "dusk", to: 112, pumps: [[-66, 0.5]] }),
    train([["c20", 0, 112], ["hero", 25, 112], ["c12", -60, 112]], { b: 127, up: 74, look: "gold", from: 109, to: 143.5 }),
    train([["hero", 0, 128], ["c20", 24, 128]], { b: 144, up: 60, look: "gold", from: 118, to: 143.5 }),
    train([["c20", 0, 144], ["hero", -22, 144], ["c12", 70, 144]], { b: 149, up: 60, look: "heat", from: 142.5, pumps: [[-66, 0], [-86, 1]] }),
    train([["hero", 0, 144], ["c20", 30, 144], ["c20", -34, 144]], { b: 163, up: 62, look: "heat", to: 168 }),
    train([["hero", 0, 185], ["c20", 28, 185.5], ["c12", -46, 186]], { b: 175, up: 66, look: "dark", from: 167, rouse: "wake" }),
    train([["c20", 0, 186.5], ["hero", -24, 187], ["c12", 64, 187.5]], { b: 189, up: 62, look: "dark", from: 170, to: 192, rouse: "wake" }),
  ];
  for (const t of trains) {
    t.x = beatX(t.b) * TILE;
    t.y = pathY(t.b) * TILE;
    for (const w of t.list) {
      w.on = skin(w.type, t.rouse || t.look);
      w.off = skin(w.type, t.look === "dusk" ? "sleep" : t.look);
    }
  }
  const [one, two, three] = C.cases;
  const mid = (s) => ((s.y0 + s.y1) / 2) * TILE;
  floors = [
    train([["s16", 0, 16], ["s12", -28, 16.5], ["s8", 38, 17], ["s16", 10, 17.5]], { at: one.x0 * TILE + 8, mid: mid(one) + 3, box: one }),
    train([["s12", 0, 32], ["s16", 24, 32.5], ["s8", -36, 33], ["s12", 20, 33.5], ["s16", -14, 34], ["s12", 30, 34.5]], { at: two.x0 * TILE + 6, mid: mid(two) - 3, box: two }),
    train([["s8", 0, 184], ["s16", 56, 184.5], ["s12", -22, 185], ["s16", 150, 185, 3], ["s12", 196, 185.5], ["s16", 165, 186], ["s8", 208, 186.5], ["s12", 160, 187], ["s16", 196, 187.5]], { at: C.cog.x * TILE, mid: C.cog.y * TILE, box: three }),
  ];
  for (const t of floors) for (const w of t.list) w.on = A.small[w.type];
  reds = [144.4, 148.2, 152.2, 156.2, 159.8, 161.4, 163, 164.4, 165.8].map((b) => ({ b, x: beatX(b) * TILE, y: (L.solids.length ? pathY(150) : 0) * TILE - 62 }));
}

function drawTrain(t) {
  if (R.beat < (t.from ?? t.b - 24) || R.beat > (t.to ?? t.b + 24)) return;
  const at = t.x + (R.x * TILE - t.x) * 0.4;
  if (at < V.camX - 240 || at > V.camX + V.w + 240) return;
  const base = t.y + (pathY(R.beat) * TILE - t.y) * 0.5 - t.up;
  const run = awake(R.beat);
  for (let i = 0; i < t.pumps.length; i++) {
    const c = FLAT[t.look];
    const x = at + t.pumps[i][0];
    const q = mod(run / 2 + t.pumps[i][1] / 2, 1);
    const rise = q < 0.12 ? ease(q / 0.12) : q < 0.5 ? 1 : 1 - ease((q - 0.5) / 0.5);
    const y = base - 6 - rise * 22;
    fill(c[1], x - 3, y, 6, 60);
    fill(c[2], x - 9, y - 6, 18, 6);
    fill(c[0], x - 9, y - 4, 18, 5);
    fill(c[1], x - 8, base + 22, 16, 120);
    fill(c[0], x - 8, base + 22, 11, 120);
    fill(c[2], x - 10, base + 18, 20, 5);
  }
  for (let i = 0; i < t.list.length; i++) {
    const w = t.list[i];
    cog(R.beat >= w.from ? w.on : w.off, at + w.dx, base + w.dy, w.way * since(R.beat, w.from) + w.phase);
  }
}

function windows() {
  for (let i = 0; i < floors.length; i++) {
    const t = floors[i];
    const x0 = t.box.x0 * TILE;
    const w = (t.box.x1 - t.box.x0) * TILE;
    if (x0 > V.camX + V.w || x0 + w < V.camX) continue;
    fill("#0d2029", x0, t.box.y0 * TILE, w, (t.box.y1 - t.box.y0) * TILE);
    for (let k = i === 2 ? 1 : 0; k < t.list.length; k++) {
      const q = t.list[k];
      cog(q.on, t.at + q.dx, t.mid + q.dy, q.way * since(R.beat, q.from) + q.phase);
    }
  }
}

function bigWheels() {
  const pos = turned(R.beat);
  for (let i = 0; i < C.wheels.length; i++) {
    const w = C.wheels[i];
    const x = w.x * TILE;
    if (x + 110 < V.camX || x - 110 > V.camX + V.w || (i === 0 && R.beat < 108.5)) continue;
    const y = w.y * TILE;
    cog(A.big[i].ring, x, y, w.way * pos);
    if (A.big[i].inner) cog(A.big[i].inner, x, y, -w.way * pos);
  }
}

function hang(x, y) {
  fill("#1d1f33", x - 1, V.camY, 2, y - V.camY + 2);
}

function heard(n) {
  for (let i = 0; i < P.dogs.length; i++) {
    const r = P.dogs[i];
    if (r && r.f.ni < n + 15 && r.f.ni > n - 15 && (r.f.nm >> (n & 31)) & 1) return true;
  }
  return false;
}

function pulled(i) {
  const s = C.lamps[i];
  if (R.beat < s.b - 1) glow[i] = -1;
  else if (glow[i] < 0 && R.beat > s.b - 0.1 && R.beat < s.b + 1.6 && heard(s.n)) {
    glow[i] = R.beat;
    fx.emit(s.x * TILE, s.cord * TILE, 6, SPARK);
  }
  return glow[i] >= 0;
}

function lamps() {
  for (let i = 0; i < C.lamps.length; i++) {
    const s = C.lamps[i];
    const x = s.x * TILE;
    const on = s.cord ? pulled(i) : R.beat >= s.b;
    if (x < V.camX - 40 || x > V.camX + V.w + 40) continue;
    const y = s.y * TILE;
    if (on) blit(A.pool, x - 28, y + 13);
    hang(x, y);
    if (s.cord) {
      const end = s.cord * TILE + (on && R.beat < glow[i] + 0.25 ? 3 : 0);
      fill("#e8ac48", x, y + 16, 1, end - y - 16);
      fill("#1d1f33", x - 2, end - 1, 5, 5);
      fill("#ffdc84", x - 1, end, 3, 3);
    }
    blit(A.lamp[on ? 1 : 0], x - 9, y + (on && R.beat < (s.cord ? glow[i] : s.b) + 0.15 ? 1 : 0));
  }
  if (R.beat < 143 || R.beat > 190) return;
  for (let i = 0; i < reds.length; i++) {
    const s = reds[i];
    if (s.x < V.camX - 20 || s.x > V.camX + V.w + 20) continue;
    const q = R.beat < 164 ? (R.beat + i) / 2 : R.beat + i / 2;
    hang(s.x, s.y);
    blit(A.red[R.beat > 144 && R.beat < 167 && mod(q, 1) < 0.5 ? 1 : 0], s.x - 11, s.y);
  }
}

function presses() {
  for (let i = 0; i < C.presses.length; i++) {
    const s = C.presses[i];
    const x = s.x * TILE;
    if (x < V.camX - 20 || x > V.camX + V.w + 20 || (s.b > 140 && R.beat < 143)) continue;
    const t = R.beat - s.b;
    const down = t < -0.15 ? 0 : t < 0 ? (t + 0.15) / 0.15 : t < 0.5 ? 1 : 1 - ease(clamp((t - 0.5) / 1.5));
    const img = s.b > 140 ? A.pressHot : A.press;
    const c = FLAT[s.b > 140 ? "heat" : "dusk"];
    const y = s.y * TILE - 15 - 27 - (1 - down * down) * 44;
    fill(c[1], x - 4, V.camY, 8, y - V.camY + 2);
    fill(c[2], x - 4, V.camY, 2, y - V.camY + 2);
    blit(img, x - 15, y);
    if (passed(s.b)) fx.emit(x, s.y * TILE - 15, 10, SPARK);
  }
}

function steam(x, y, from, len, up, side) {
  const t0 = R.beat - from;
  if (t0 < 0 || t0 > len + 1.6) return;
  for (let k = 0; k < len * 2; k++) {
    const t = t0 - k * 0.5;
    if (t < 0) break;
    if (t > 1.6) continue;
    const q = t / 1.6;
    blit(A.puff[Math.min(3, Math.floor(q * 4))], x - 11 + side * q * 14 + ((k * 5) % 7) - 3, y - 11 - up * q * (2 - q));
  }
}

function drawDoors() {
  const b = R.beat;
  if (b < 107.5 || b > 113.2) return;
  const k = b < 110 ? jerk((b - 107.5) / 1, 4) : 1 - jerk((b - 112) / 1.2, 4);
  const half = (V.w / 2) * k;
  if (half <= 0) return;
  const mid = V.camX + V.w / 2;
  const gap = V.w / 2 - half;
  const y = V.camY + V.h * 0.42;
  for (const side of SIDES) {
    const x0 = side < 0 ? V.camX : mid + gap;
    fill("#23505a", x0, V.camY, half, V.h);
    for (let q = 24; q < V.w / 2; q += 34) {
      const x = side < 0 ? mid - gap - q : mid + gap + q;
      fill("#1a3f48", x - 2, V.camY, 4, V.h);
      fill("#326a72", x + 2, V.camY, 1, V.h);
    }
    for (let q = Math.floor(V.camY / 64) * 64; q < V.camY + V.h; q += 64) blit(A.strip, side < 0 ? mid - gap - 20 : mid + gap, q);
    part(A.emblem, side < 0 ? 0 : 40, 0, 40, 80, side < 0 ? mid - gap - 40 : mid + gap, y - 40);
  }
}

function shutter() {
  const b = R.beat;
  if (b < 141.5 || b > 145) return;
  const k = b < 143.5 ? jerk((b - 141.5) / 0.9, 4) : 1 - jerk((b - 144) / 0.8, 3);
  const h = (V.h + 20) * k;
  if (h <= 0) return;
  fill("#1c1420", V.camX, V.camY, V.w, h - 20);
  for (let y = V.camY + h - 32; y > V.camY; y -= 12) fill("#2a1c28", V.camX, y, V.w, 2);
  for (let q = Math.floor(V.camX / 64) * 64; q < V.camX + V.w; q += 64) blit(A.beam, q, V.camY + h - 20);
}

function nightGate() {
  const b = R.beat;
  if (b < 189 || b > 193) return;
  const k = b < 191 ? jerk((b - 189) / 0.75, 3) : 1 - jerk((b - 192) / 0.8, 4);
  const h = (V.h / 2) * k;
  if (h <= 0) return;
  const mid = V.camY + V.h / 2;
  const gap = V.h / 2 - h;
  fill("#142a33", V.camX, V.camY, V.w, h);
  fill("#142a33", V.camX, mid + gap, V.w, h);
  for (let q = 34; q < V.h / 2; q += 26) {
    fill("#0e2029", V.camX, mid - gap - q, V.w, 3);
    fill("#0e2029", V.camX, mid + gap + q, V.w, 3);
  }
  for (let q = Math.floor(V.camX / 64) * 64; q < V.camX + V.w; q += 64) {
    blit(A.beam, q, mid - gap - 20);
    blit(A.beam, q, mid + gap);
  }
  const x = V.camX + V.w * 0.6;
  part(A.emblem, 0, 0, 80, 40, x - 40, mid - gap - 40);
  part(A.emblem, 0, 40, 80, 40, x - 40, mid + gap);
}

function blackout() {
  if (R.beat < 167 || R.beat >= 170) return;
  fill("#070d12", V.camX, V.camY, V.w, V.h);
}

const SIDES = [-1, 1];

function tower() {
  const b = R.beat;
  if (b < 208) return;
  const up = ease(clamp((b - 208) / 16));
  const cx = V.camX + V.w * (V.portrait ? 0.56 : 0.66);
  const cy = V.camY + V.h * (V.portrait ? 0.3 : 0.38) + (1 - up) * (V.h * 0.75 + 70);
  let n = 0;
  while (n < 12 && b >= 224 + n * 2) n++;
  const jolt = n && b - (222 + n * 2) < 0.12 ? 1 : 0;
  for (let i = 0; i < 11; i++) fill(i ? "#25305c" : "#3a4880", cx - 6 - i * 6, cy - 100 + i * 4, 12 + i * 12, 5);
  fill("#25305c", cx - 64, cy - 56, 128, V.h + 60);
  fill("#3a4880", cx - 64, cy - 56, 5, V.h + 60);
  fill("#1c2548", cx + 54, cy - 56, 10, V.h + 60);
  fill("#3a4880", cx - 70, cy - 60, 140, 6);
  fill("#3a4880", cx - 70, cy + 62, 140, 6);
  blit(A.dial, cx - 56, cy - 56 + jolt);
  for (let k = 1; k <= n; k++) blit(A.mark, cx + HOURS[k][0] - 5.5, cy + HOURS[k][1] - 5.5 + jolt);
  const h = n % 12;
  const q = Math.floor(h / 3);
  spun(A.hand[h % 3], 0, 0, 100, 100, cx - 50, cy - 50 + jolt, q, false);
}

const HOURS = Array.from({ length: 13 }, (_, k) => [Math.sin((k / 12) * TAU) * 41.5, -Math.cos((k / 12) * TAU) * 41.5]);

function clocks() {
  const b = awake(R.beat);
  const f = b - Math.floor(b) < 0.55 && b >= 3 ? (Math.floor(b) % 2 ? 2 : 0) : 1;
  for (let i = 0; i < C.clocks.length; i++) {
    const s = C.clocks[i];
    blit(A.bob[f], s.x * TILE - 15, s.y * TILE - 34);
  }
}

function keys() {
  for (let i = 0; i < C.keys.length; i++) {
    const s = C.keys[i];
    const x = s.x * TILE;
    if (x < V.camX - 40 || x > V.camX + V.w + 40) continue;
    const y = s.y * TILE;
    const t = R.beat - s.b;
    let p = 0;
    if (t >= 0) p = t < 1 ? 1 + (t > 0.2 ? 1 : 0) : t < 2 || t > 2.25 ? 3 + (t > 1.2 ? 1 : 0) : 5;
    const img = A.key[p % 2];
    spun(img, 0, 0, img.width, img.height, x - 27, y - 27, Math.floor(p / 2) % 4, false);
    const hop = (t >= 0 && t < 0.5) || (t >= 1 && t < 1.5) ? Math.sin(((t % 1) / 0.5) * Math.PI) * 4 : 0;
    blit(A.cuckoo[hop > 2 ? 1 : 0], x - 12, y - 24 - 17 - hop + (t < -0.1 || t > 1.5 ? Math.floor(R.beat) & 1 : 0));
  }
}

function horns() {
  for (let i = 0; i < C.horns.length; i++) {
    const s = C.horns[i];
    const x = s.x * TILE;
    if (x < V.camX - 40 || x > V.camX + V.w + 40) continue;
    const y = s.y * TILE;
    const t = R.beat - s.b;
    const on = t >= 0 && t < s.len;
    const img = A.whistle[on ? 1 : 0];
    steam(x - 8, y - 38, s.b, s.len, 10, -1.7);
    steam(x + 8, y - 38, s.b, s.len, 10, 1.7);
    blit(img, x - 13 + (on ? Math.floor(R.beat * 8) & 1 : 0), y - img.height + 1);
  }
}

function rollers() {
  for (let i = 0; i < C.rollers.length; i++) {
    const s = C.rollers[i];
    const t = R.beat - s.b;
    if (t < -4 || t > 2.5) continue;
    const x = (s.x - t * 3) * TILE;
    cog(A.small.s8, x, s.y * TILE - 11, Math.round((x * 24) / (TAU * 10)));
  }
}

function springs() {
  const air = R.front && R.front.air;
  for (let i = 0; i < C.springs.length; i++) {
    const s = C.springs[i];
    if (R.beat < s.b - 1) pops[i] = -1;
    else if (pops[i] < 0 && air && R.beat > s.b - 0.38 && R.beat < s.b + 0.6) {
      pops[i] = R.beat;
      fx.emit(s.x * TILE, s.y * TILE - 2, 8, SPARK);
    }
    const x = s.x * TILE;
    if (x < V.camX - 20 || x > V.camX + V.w + 20) continue;
    const t = R.beat - pops[i];
    const up = pops[i] < 0 ? 0 : t < 0.35 ? Math.round(Math.min(20, (9 * t - 6 * t * t) * TILE)) : 11 + Math.round(9 * Math.exp((0.35 - t) * 3) * Math.cos((t - 0.35) * 14));
    const y = s.y * TILE - up;
    if (up > 0) part(A.spring[0], 0, 0, 16, Math.max(1, up), x - 8, y);
    fill("#1d1f33", x - 11, y - 3, 22, 5);
    fill("#d69a3a", x - 10, y - 2, 20, 3);
    fill("#ffdc84", x - 10, y - 2, 20, 1);
  }
}

function lifts() {
  for (let i = 0; i < C.lifts.length; i++) {
    const s = C.lifts[i];
    const x = s.x * TILE;
    if (x < V.camX - 40 || x > V.camX + V.w + 40) continue;
    steam(x, s.y * TILE - 4, s.b - 0.15, 1, 24, 0);
    blit(A.vent, x - 15, s.y * TILE - 3);
  }
}

function bells() {
  const b = Math.min(R.beat, 249.4);
  const n = Math.min(11, Math.floor((b - 224) / 2));
  const t = b - 224 - n * 2;
  const pose = b < 224 || t > 3 ? 0 : [1, 0, -1, 0][Math.floor(t * 2) % 4] * (n % 2 ? -1 : 1);
  for (let i = 0; i < C.bells.length; i++) {
    const x = C.bells[i].x * TILE;
    if (x < V.camX - 40 || x > V.camX + V.w + 40) continue;
    const y = C.bells[i].y * TILE - 60;
    if (pose < 0) flipped(A.bell[1], x - 19, y);
    else blit(A.bell[pose], x - 19, y);
    if (passed(C.bells[i].b) && R.front && R.front.air) fx.emit(x, y + 32, 10, SPARK);
  }
  for (let i = 0; i < C.dings.length; i++) {
    const s = C.dings[i];
    const x = s.x * TILE;
    if (x < V.camX - 20 || x > V.camX + V.w + 20) continue;
    const y = s.y * TILE - 14;
    if (pose < 0) flipped(A.ding[1], x - 9, y);
    else blit(A.ding[pose], x - 9, y);
    if (passed(s.b) && R.front && R.front.air) fx.emit(x, y + 14, 10, SPARK);
  }
}

function moments() {
  const { beat } = R;
  if (passed(112)) {
    shake(160);
    fx.emit(V.camX + V.w / 2, V.camY + V.h * 0.6, 40, GLOW);
  }
  if (passed(144) || passed(192)) shake(120);
  if (passed(167)) shake(200);
  for (let i = 0; i < RIVETS.length; i++) if (passed(RIVETS[i])) fx.toss(A.bits[1], V.camX + V.w * (0.45 + ((i * 7) % 11) / 20), V.camY + V.h * 0.32, -60 + ((i * 53) % 120), -90);
  for (let i = 0; i < FIRE.length; i++) if (passed(FIRE[i][0])) fx.emit(V.camX + V.w * FIRE[i][1], V.camY + V.h * FIRE[i][2], 26, SHOTS[FIRE[i][3]]);
  if (beat < 167) deadAt = 0;
}

function engine(t, k) {
  const alive = R.beat < 167;
  const { room } = R;
  const base = Math.min(room, 58) * (0.32 + 0.3 * R.mood) - 30;
  const goal = V.portrait ? 6 : 30;
  const reach = -60 + (60 + base + (goal - base) * R.peek) * k;
  if (alive) deadAt = R.x * TILE - room + reach;
  const slid = Math.min(3, R.beat - 167);
  const x0 = alive ? V.camX + reach : (deadAt || beatX(167) * TILE - room - 10) + slid * 24 - slid * slid * 4;
  if (x0 < V.camX - 70) return;
  const hit = alive ? bonk(beatOf((V.camX + reach + 40) / TILE)) : 1;
  const x = x0 - (hit < 1 ? Math.sin(hit * Math.PI) * 14 : 0);
  const b = alive ? beatOf(x / TILE) : 160;
  const y = pathY(b) * TILE - 41 + (alive ? (Math.floor(R.beat * 4) & 1) : 6);
  if (alive) for (let i = 0; i < 9; i++) {
    const q = mod(R.beat * 0.75 + i / 9, 1);
    blit(A.puff[q < 0.15 ? 1 : q < 0.7 ? 2 : 3], x - 44 - q * 26 - (i % 3) * 5, y - 58 + ((i * 37) % 9) * 11 - q * 8);
  }
  blit(A.face[alive ? (R.beat - Math.floor(R.beat) < 0.4 ? 1 : 0) : 2], x - 46, y - 49);
  if (!alive) {
    steam(x - 28, y - 50, 167, 2, 26, -0.3);
    return;
  }
  const lean = Math.min(3, Math.floor(clamp((R.beat - 144) / 22) * 3.99)) - 1;
  const quiver = Math.floor(R.beat * 8) & 1;
  for (const dx of EYES) spun(A.pupil, 0, 0, 16, 5, x - 46 + dx - 8 + 1, y - 49 + 41 - 2 - Math.max(0, lean) + quiver * (lean > 0 ? 1 : 0), 0, false);
}

const EYES = [28, 62];

function asleep() {
  const x = (L.door.x + 1) * TILE - DUD;
  const deck = (L.door.y + L.door.h) * TILE;
  blit(A.dud, x - 34, deck - 39);
  steam(x, deck - 42, FALLEN + 1, 3, 26, 0.5);
}

function bomb(k) {
  if (R.beat >= FALLEN) return asleep();
  const { room } = R;
  const base = Math.min(room, 56) * (0.3 + 0.3 * R.mood) - 26;
  const reach = -40 + (40 + base + ((V.portrait ? 10 : 34) - base) * R.peek) * k;
  const end = (L.door.x + 1) * TILE - DUD;
  let x = V.camX + reach;
  if (R.beat > 247) x += (end - x) * ease(clamp((R.beat - 247) / 5));
  const deck = (L.door.y + L.door.h) * TILE;
  const y = R.beat > 246 ? deck : pathY(beatOf(x / TILE)) * TILE;
  const roll = Math.floor((x / (24 * TAU)) * 12);
  blit(A.bomb[mod(roll, 12)], x - 40, y - 64 - (R.beat - Math.floor(R.beat) < 0.15 ? 1 : 0));
}

function finale() {
  const b = R.beat;
  if (b < 240) return;
  const x = (L.door.x + 1) * TILE;
  const roof = (L.door.y + L.door.h) * TILE - 34;
  if (b >= 250 && b < FALLEN) {
    const t = b - 250;
    const pop = Math.min(1, t * 5);
    const bow = t > 1 && t < 1.25 ? 3 : t > 1.5 && t < 1.75 ? 3 : 0;
    const h = 20 * pop - bow;
    part(A.spring[0], 0, 0, 16, Math.max(1, h), x - 8, roof - h + 1);
    blit(A.cuckoo[t < 0.9 || (t > 1 && t < 1.2) || (t > 1.5 && t < 1.7) ? 1 : 0], x - 12, roof - h - 15);
  }
  if (b >= FALLEN + 0.9) {
    blit(A.bent, x + 2, roof - 20);
    const peek = Math.min(1, (b - FALLEN - 1.6) * 3);
    if (peek > 0) part(A.cuckoo[mod(b, 4) < 0.5 ? 1 : 0], 0, 0, 24, Math.round(13 * peek), x - 19, roof - Math.round(13 * peek) + 2);
  }
  const t = b - FALLEN;
  if (t < -1.2 || t > 3) return;
  const high = t < -0.12 ? 1.06 : t < 0 ? -t / 0.12 : t < 0.9 ? 0 : ease(clamp((t - 0.9) / 1.2)) * 1.4;
  const low = roof - 4;
  const y = low - 40 - high * (V.h * 0.6);
  for (let q = y - 60; q > V.camY - 64; q -= 64) blit(A.rod, x - 32 - 5, q);
  blit(A.maul, x - 32 - 51, y);
  if (passed(FALLEN)) {
    shake(260);
    fx.emit(x - 32, low, 26, SPARK);
    fx.emit(x - 32, roof + 30, 18, fx.POOF);
    for (let i = 0; i < 6; i++) fx.toss(A.bits[i % 4], x - 10 + i * 6, roof, -60 + i * 34, -120 - i * 12);
  }
}

export default {
  side: [0.14, 0.08],
  sounds: { bricks: "crumble" },
  set(level) {
    L = level;
    C = L.clock;
    A.lamp = frames("clock/lamp", 2);
    for (const name of KEYS) A[name] = [0, 1, 2, 3, 4, 5].map((c) => frames(`clock/${name}:${c}`, 2));
    A.ding = frames("clock/ding", 2);
    glow = new Float64Array(C.lamps.length).fill(-1);
    pops = new Float64Array(C.springs.length).fill(-1);
    for (const s of C.lamps) s.n = L.notes.find((q) => q.b >= s.b)?.i ?? 0;
    A.puff = frames("clock/puff", 4);
    A.bits = frames("clock/bit", 4);
    A.brick = frames("clock/brick", 4);
    A.face = frames("clock/face", 3);
    A.key = frames("clock/key", 2);
    A.spring = frames("clock/spring", 2);
    A.whistle = frames("clock/whistle", 2);
    A.bell = frames("clock/bell", 2);
    A.hand = frames("clock/hand", 3);
    A.cuckoo = frames("clock/cuckoo", 2);
    A.bob = frames("clock/bob", 3);
    A.red = frames("clock/red", 2);
    A.screws = { 3: sprite("clock/screws:3"), 4: sprite("clock/screws:4") };
    A.alarms = { 3: sprite("clock/alarms:3"), 4: sprite("clock/alarms:4") };
    for (const name of ["pool", "cleat", "claw", "plate", "hammer", "rod", "rack", "chain", "hook", "boiler", "lid", "vent", "hatch", "bricks", "pupil", "dial", "maul", "bent", "strip", "beam", "emblem", "mark", "lift", "dud"]) A[name] = sprite(`clock/${name}`);
    A.press = dye([A.hammer], "hammer", "dusk")[0];
    A.pressHot = dye([A.hammer], "hammer", "heat")[0];
    [A.strip, A.beam, A.emblem] = dye([A.strip, A.beam, A.emblem], "gate", "gate");
    A.bomb = frames("bigbomb:3", 12);
    A.big = C.wheels.map((w) => (w.r > 10 ? { ring: skin("ring", w.dye), inner: skin("hero", w.dye === "copper" ? "iron" : "copper") } : { ring: skin("hero", w.dye), inner: null }));
    A.small = { s16: skin("s16", "brass"), s12: skin("s12", "iron"), s8: skin("s8", "copper") };
    rides = L.rides.filter((s) => s.kind === "wheel").map((s) => {
      const reach = s.pose === "hang" ? s.r : s.r + 3 / 8;
      const a0 = Math.asin((beatX(s.b) - s.cx) / reach);
      const a1 = Math.asin((beatX(s.b + SPAN) - s.cx) / reach);
      return { b: s.b, cx: s.cx, r: reach, a0, a1, n: Math.round(((a1 - a0) / TAU) * (s.r > 10 ? 48 : 36)) };
    });
    plan();
  },
  far() {
    moments();
    for (let i = 0; i < trains.length; i++) drawTrain(trains[i]);
    tower();
    presses();
    if (R.beat < 192 || R.beat > 256) lamps();
    windows();
    bigWheels();
    drawDoors();
    shutter();
    nightGate();
    blackout();
  },
  back() {
    clocks();
    keys();
    horns();
    bells();
    lifts();
    springs();
    rollers();
    for (let i = 0; i < C.vents.length; i++) blit(A.vent, C.vents[i].x * TILE - 15, C.vents[i].y * TILE - 2);
    if (R.beat > L.hunter.to + 4) asleep();
  },
  front() {
    const b = R.beat;
    if (b > 168.5 && b < 173) {
      const t = b - 168.5;
      const x = (beatX(168.5) - 9 + t * 8.5) * TILE;
      const hop = Math.abs(Math.sin(t * Math.PI));
      const img = A.spring[hop < 0.25 ? 1 : 0];
      blit(img, x - 8, pathY(172) * TILE - img.height + 5 - hop * 20);
    }
    finale();
  },
  hunter(t, k) {
    if (R.beat < 180) engine(t, clamp(t / 2) * (2 - clamp(t / 2)));
    else if (R.beat >= 191) bomb(ease(clamp((R.beat - 191) / 3)) * (R.beat > 248 ? 1 : k));
  },
  step(s, age) {
    if (s.kind === "plate") {
      const near = R.beat > 163.5 && R.beat < 168.5;
      blit(A.plate, s.x * TILE - 2, s.y * TILE + (near && Math.floor(R.beat * 8 + s.b * 2) % 2 ? 1 : 0));
      return true;
    }
    if (s.kind !== "rim") blit(A[s.kind][pitch(s.midi)][age < 0.9 ? 1 : 0], s.x * TILE - 1, s.y * TILE + (age < 0.12 ? 1 : 0));
    return true;
  },
  drum(s, age, soon) {
    const x = (s.x + s.w / 2) * TILE;
    const y = s.y * TILE;
    const pop = age < 0.5 ? Math.sin((age / 0.5) * Math.PI) * 9 : soon ? 1 : 0;
    blit(A.boiler, x - 11, y);
    if (age >= 0 && age < 1) {
      const f = Math.min(3, Math.floor(age * 4));
      blit(A.puff[f], x - 20 - age * 8, y - 12 - age * 6);
      blit(A.puff[f], x - 2 + age * 8, y - 12 - age * 6);
    }
    blit(A.lid, x - 12, y - 3 - pop);
    return true;
  },
  slam(s, down, soon) {
    const x = (s.x + s.w / 2) * TILE;
    const y = (s.y + s.h + down) * TILE - 27;
    const jitter = soon < 0.4 ? (Math.floor(R.beat * 16) % 2) * 2 - 1 : 0;
    for (let q = y - 62; q > V.camY - 64; q -= 64) blit(A.rod, x - 5, q);
    blit(A.hammer, x - 15 + jitter, y);
    const b = s.beats[0];
    if (passed(b)) fx.emit(x, (s.y + s.h + s.drop) * TILE - 2, 12, SPARK);
    if (b === 81 || b === 89 || b === 97 || b > 140) {
      steam(x - 14, y + 4, b + 2.5, 1.5, 12, -1.6);
      steam(x + 14, y + 4, b + 2.5, 1.5, 12, 1.6);
    }
    return true;
  },
  burst(s, wait) {
    const x = s.x * TILE - 1;
    const base = (s.y + s.h) * TILE;
    const ring = s.kind === "alarms" ? wait < 1.5 : wait < 0.5;
    const img = s.kind === "screws" ? A.screws[s.h] : s.kind === "alarms" ? A.alarms[s.h] : A[s.kind];
    blit(img, x + (ring ? Math.floor(R.beat * 16) % 2 : 0), base - img.height + 1);
    return true;
  },
  bits: (s) => (s.kind === "bricks" ? A.brick : A.bits),
  shove(s, x, y) {
    const t = floors[2].list[0];
    const cx = (x + s.w / 2) * TILE;
    const cy = (y + s.h / 2) * TILE;
    const roll = R.beat < s.b1 ? Math.round(((shoveAt(s, R.beat, push).x - s.x - (s.b1 - s.b0) * 3) * TILE * 3) / ((TAU * 10) / 8)) : since(R.beat, 184);
    cog(A.small.s8, cx, cy, t.way * roll + t.phase);
    const b = R.beat;
    if (b < s.b1) {
      const hop = b > s.b0 ? Math.abs(Math.sin(b * Math.PI * 2)) * 3 : 0;
      blit(A.cuckoo[b > s.b0 && b % 1 < 0.4 ? 1 : 0], cx - 12, cy - 12 - 16 - hop);
    } else if (b < s.b1 + 4) {
      const f = b - s.b1;
      blit(A.cuckoo[Math.floor(f * 4) & 1], cx - 12 + f * 34, cy - 28 - 24 - f * 34 + Math.abs(Math.sin(f * TAU)) * 5);
    }
    return true;
  },
  ride(s, k, x, y, n) {
    const px = x * TILE;
    const py = y * TILE;
    if (s.kind === "wheel") {
      if (k < 0 || k > 1) return;
      if (s.pose === "hang") blit(A.claw, px - 10, py - 24);
      else blit(A.cleat, px - 10, py - 1);
      return;
    }
    if (n === 0 && k < 0) {
      if (s.kind === "hook") hookAt(beatX(s.b) * TILE, s.y0 * TILE);
      else if (s.kind === "jack") jackAt(beatX(s.b) * TILE, s.y0 * TILE);
      else blit(A.lid, beatX(s.b) * TILE - 12, s.y0 * TILE - 1 - (R.beat % 1 < 0.3 ? 1 : 0));
      return;
    }
    if (k > 1) {
      const ex = beatX(s.b + s.len) * TILE;
      if (s.kind === "hook") hookAt(ex, s.y1 * TILE);
      else if (s.kind === "jack") jackAt(ex, s.y1 * TILE);
      else blit(A.lid, ex - 12, s.y1 * TILE - 3);
      return;
    }
    if (s.kind === "hook") return hookAt(px, py, n > 0 && R.tight);
    if (s.kind === "jack") return jackAt(px, py, n > 0 && R.tight);
    const floor = s.y0 * TILE;
    for (let q = py + 14, i = 0; q < floor + 4; q += 9, i++) blit(A.puff[Math.min(3, 1 + (i >> 1))], px - 13 - i * 2 + (Math.floor(R.beat * 8 + i) & 1) * 3, q - 12);
    blit(A.lid, px - 12, py - 1);
  },
};

function hookAt(x, y, thin) {
  const top = y - 30;
  if (thin) fill("#1d1f33", x - 1, V.camY, 2, top - V.camY + 2);
  else for (let q = top - 62; q > V.camY - 64; q -= 64) blit(A.chain, x - 3, q);
  blit(A.hook, x - 11, top);
}

function jackAt(x, y, thin) {
  if (thin) {
    fill("#1d1f33", x - 2, y + 7, 4, V.camY + V.h - y);
    fill("#5c6a80", x - 1, y + 7, 2, V.camY + V.h - y);
  } else for (let q = y + 7; q < V.camY + V.h; q += 64) blit(A.rack, x - 6, q);
  blit(A.lift, x - 14, y - 1);
}
