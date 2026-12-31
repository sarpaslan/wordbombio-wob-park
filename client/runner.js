import { TILE, frames, has, sprite } from "./art.js";
import { ANIM, RUN, TICK, beatAt, beatX, clockAt, clockOf, itemsOf, pipeAt, rideOn, rideY, runX, shoveAt, slamAt } from "./world.js";
import { DOG_H, DOG_W } from "./levels.js";
import { SONGS } from "./levels/songs.js";
import { CELL_H, CELL_W, FRAMES } from "./sprites.js";
import { P } from "./picture.js";
import { V, blit, eye, fill, g, near, part, ride, seen, shake, spun } from "./view.js";
import { rush } from "./scene.js";
import { showOf } from "./shows.js";
import { tally } from "./hud.js";
import { ahead, followSong, hitAt, openLead, stopSong } from "./song.js";
import * as fx from "./fx.js";
import { sfx } from "./sound.js";

const F = Object.fromEntries(FRAMES.map((name, i) => [name, i]));
const SCALE = [71, 74, 76, 79, 82];
const APART = 2;
const CLOSE = 0.75;
const PAST = 160;
const GRAIN = 0.04;
const FRESH = 0;
const GOT = 1;
const MISSED = 2;
const OLD = 3;
const POP = 0.42;
const GLIDE_W = 28;
const FLY = 0.22;
const BONK = 1.4;
const ROOF = 4;
const SIDE = 0.3;
const CALM = 24;
const AHEAD = 12;
const NEVER = 99;
const SOUNDS = { drum: "drum", slam: "stomp", shove: "shove", fall: "thud", crates: "burst", planks: "burst", rock: "crumble" };

export const R = { on: false, tight: false, beat: 0, was: 0, x: 0, y: 0, count: 0, front: null, tick: 0, clock: 0, late: 0, sec: 0, mood: 0, room: 0, peek: 0 };

const A = {};
const packs = [];
const line = [];
const at = { x: 0, y: 0 };
let L = null;
let song = null;
let show = {};
let last = 0;
let run = -1;
let threat = 0;
let gateAt = 0;
let lastTap = -1;
let state = new Int8Array(0);
let when = new Float64Array(0);
let items = [];
let ground = new Float64Array(0);
let lit = new Float64Array(0);
let hitDrum = new Float64Array(0);
let struck = [];
let sounded = [];
let beaten = [];
let shoved = [];
let fell = [];
let cracked = [];
let bumpers = [];
let peeks = [];

for (let i = 0; i < 8; i++) packs.push({ beats: new Float64Array(PAST), ys: new Float32Array(PAST), marks: new Uint8Array(PAST), n: 0, id: -1, run: -1, d: 0, x: 0, y: 0, vy: 0, mark: 0, b: 0, home: -1, shown: false, r: null, landed: -9, burst: -9, was: false, m: null });

const pitch = (midi) => {
  let c = 0;
  for (const m of SCALE) if (midi >= m) c++;
  return c;
};

export const beatOf = (x) => (x - RUN.X0) / RUN.V;
export const passed = (b) => R.was < b && R.beat >= b;
const secondsAt = (b) => clockAt(L, b) / TICK;
const soundOf = (name) => (show.sounds && name in show.sounds ? show.sounds[name] : SOUNDS[name] || "");
const toneOf = (s) => (show.tone ? show.tone(s) : 1);

function mirrorAt(b) {
  for (let i = 0; i < L.mirrors.length; i++) if (b >= L.mirrors[i].b0 && b < L.mirrors[i].b1) return L.mirrors[i];
  return null;
}

function put(img, x, y, m) {
  if (m) spun(img, 0, 0, img.width, img.height, x, 2 * m.y * TILE - y - img.height, 0, true);
  else blit(img, x, y);
}

const turned = (y, m) => (m ? 2 * m.y - y : y);

function trail() {
  const n = L.line.length;
  const slow = new Float32Array(n);
  A.line = Float32Array.from(L.line, (y, q) => turned(y, mirrorAt(q / 8)));
  for (let q = 0; q < n; q++) {
    let low = -Infinity;
    for (let j = Math.max(0, q - 6); j <= Math.min(n - 1, q + 6); j++) low = Math.max(low, L.line[j]);
    const m = mirrorAt(q / 8);
    slow[q] = m ? 2 * m.y - low - DOG_H / 2 + ROOF : low + DOG_H / 2;
  }
  for (const s of L.rides) {
    if (!s.tip) continue;
    const a = Math.max(0, Math.round((s.b - 1) * 8));
    const b = Math.min(n - 1, Math.round((s.b + s.len) * 8));
    const [y0, y1] = [slow[a], slow[b]];
    for (let q = a; q <= b; q++) slow[q] = y0 + (y1 - y0) * Math.min(1, ((q - a) / (b - a)) * 1.4);
  }
  let from = slow;
  for (let k = 0; k < 3; k++) {
    const to = new Float32Array(n);
    for (let q = 0; q < n; q++) {
      let sum = 0;
      let c = 0;
      for (let j = Math.max(0, q - 10); j <= Math.min(n - 1, q + 14); j++) {
        sum += from[j];
        c++;
      }
      to[q] = sum / c;
    }
    from = to;
  }
  ground = from;
}

export function lineY(b) {
  const q = Math.max(0, Math.min(A.line.length - 1.001, b * 8));
  const i = Math.floor(q);
  return A.line[i] + (A.line[i + 1] - A.line[i]) * (q - i);
}

export function pathY(b) {
  const q = Math.max(0, Math.min(ground.length - 1.001, b * 8));
  const i = Math.floor(q);
  return ground[i] + (ground[i + 1] - ground[i]) * (q - i);
}

function roof(s) {
  let top = -1;
  for (const b of L.solids) if (b.x < s.x + s.w / 2 && b.x + b.w > s.x + s.w / 2 && b.y + b.h <= s.y + 0.01) top = Math.max(top, b.y + b.h);
  return top < 0 ? s.y - 1.875 : top;
}

function flat(way) {
  const y = L.door.y + L.door.h;
  let x = L.door.x + 1;
  for (let k = 0; k < 9; k++) {
    const s = L.solids.find((b) => Math.abs(b.y - y) < 0.05 && x >= b.x - 0.1 && x <= b.x + b.w + 0.1 && (way < 0 ? b.x < x - 0.2 : b.x + b.w > x + 0.2));
    if (!s) break;
    x = way < 0 ? s.x : s.x + s.w;
  }
  return Math.abs(x - L.door.x - 1);
}

function bumps() {
  const h = L.hunter;
  if (!h) return [];
  const all = [...L.slams, ...L.bursts, ...L.pipes].map((s) => beatOf(s.x)).filter((b) => b > h.from + 5 && b < h.to - 4).sort((a, b) => a - b);
  let was = -99;
  return all.filter((b) => (b - was > 10 ? ((was = b), true) : false));
}

export function dressRun() {
  if (!R.on) return;
  show = showOf(L.song);
  if (show.set) show.set(L);
  dressPieces();
}

export function setRun(level) {
  L = level;
  R.on = !!L.song;
  if (!R.on) return stopSong();
  song = SONGS[L.song];
  items = itemsOf(L);
  bumpers = bumps();
  peeks = calm();
  A.side = L.rail || flat(-1) >= flat(1) ? -1 : 1;
  state = new Int8Array(items.length);
  when = new Float64Array(items.length);
  lit = new Float64Array(L.steps.length).fill(-99);
  hitDrum = new Float64Array(L.drums.length).fill(-99);
  struck = L.bursts.map(() => false);
  sounded = L.slams.map(() => -99);
  beaten = L.drums.map(() => false);
  shoved = L.shoves.map((s) => s.b0);
  cracked = L.bursts.map(() => false);
  fell = L.shoves.map(() => false);
  trail();
  dressRun();
  run = -1;
  last = 0;
  rush.x = 0;
}

function dressPieces() {
  A.items = items.map((s) => {
    if (s.ch) return { tile: frames(`letter:${s.ch}`, 4), c: pitch(s.midi) };
    const c = pitch(s.midi);
    return { note: frames(`note:${c}`, 4), c, ribbon: s.len > 0.9 ? sprite(`ribbon:${c}`) : null };
  });
  A.pop = frames("notepop", 4);
  A.steps = L.steps.map((s) => frames(`step:${s.kind}:${s.w}:${pitch(s.midi)}`, 2));
  A.glows = L.steps.map((s) => (s.kind === "crystal" && has(`glow:${pitch(s.midi)}`) ? sprite(`glow:${pitch(s.midi)}`) : null));
  A.drums = L.drums.map((s) => frames(`drum:${s.w}`, 2));
  A.bursts = L.bursts.map((s) => sprite(`burst:${s.kind}:${s.w}:${s.h}`));
  A.bits = L.bursts.map((s) => frames(`burstbit:${s.kind}`, 4));
  A.slams = L.slams.map((s) => ({ img: sprite(`stomp:${s.w}:${s.h}`), socket: sprite(`socket:${s.w + 1}`), top: roof(s), hit: -NEVER, own: false }));
  A.shaft = sprite("shaft");
  A.shoves = L.shoves.map((s) => sprite(`crate:${s.w}:${s.h}:${L.theme}`));
  A.pipes = L.pipes.map((s) => sprite(`pipe:${s.w}`));
  A.dogs = [];
  A.wings = [];
  for (let i = 0; i < 8; i++) {
    A.dogs[i] = sprite(`dog:${i}`);
    A.wings[i] = has(`glide:${i}`) ? sprite(`glide:${i}`) : null;
  }
  A.shadow = sprite("shadow");
  A.bubble = frames("bubble", 4);
}

function rewind(beat) {
  for (let i = 0; i < items.length; i++) state[i] = items[i].b < beat - 0.3 ? OLD : FRESH;
  lit.fill(-99);
  hitDrum.fill(-99);
  for (let i = 0; i < struck.length; i++) struck[i] = L.bursts[i].b < beat;
  for (let i = 0; i < fell.length; i++) fell[i] = L.shoves[i].b1 < beat;
  sounded.fill(beat);
  for (let i = 0; i < beaten.length; i++) beaten[i] = L.drums[i].b < beat;
  for (let i = 0; i < shoved.length; i++) shoved[i] = Math.max(L.shoves[i].b0, Math.ceil(beat));
  for (let i = 0; i < cracked.length; i++) cracked[i] = struck[i];
  R.was = beat;
  threat = 0.2;
  R.mood = 0.2;
  lastTap = Math.floor(beat);
  gateAt = 0;
  openLead(true, 0);
  for (const p of packs) {
    p.n = 0;
    p.id = -1;
    p.home = -1;
    p.landed = -9;
    p.burst = -9;
    p.was = false;
  }
}

function lookOf(r) {
  const f = r.f;
  let m = f.a & 7;
  if (f.bb && r.e.tick < f.bb) m |= 8;
  if (f.in) m |= 16;
  return m;
}

function note(p, r, beat) {
  if (p.id !== r.id || p.run !== r.f.rs) {
    p.id = r.id;
    p.run = r.f.rs;
    p.n = 0;
    p.home = -1;
    p.d = -1;
  }
  p.r = r;
  const i = (p.n - 1) % PAST;
  if (p.n && beat <= p.beats[i]) return;
  if (p.n && beat > p.beats[i] + 4) p.n = 0;
  if (p.n > 1 && beat - p.beats[(p.n - 2) % PAST] < GRAIN) p.n--;
  const k = p.n % PAST;
  p.beats[k] = beat;
  p.ys[k] = r.y;
  p.marks[k] = lookOf(r);
  p.n++;
}

function recall(p, beat) {
  const newest = p.n - 1;
  const oldest = Math.max(0, p.n - PAST);
  if (newest < 0) return false;
  if (beat <= p.beats[oldest % PAST]) {
    p.y = p.ys[oldest % PAST];
    p.mark = p.marks[oldest % PAST];
    p.vy = 0;
    return beat > p.beats[oldest % PAST] - 0.1 || p.beats[oldest % PAST] < 1.5;
  }
  let i = newest;
  while (i > oldest && p.beats[(i - 1) % PAST] > beat) i--;
  const b = i % PAST;
  const a = (i === oldest ? i : i - 1) % PAST;
  const span = p.beats[b] - p.beats[a];
  const k = span > 0 ? Math.max(0, Math.min(1, (beat - p.beats[a]) / span)) : 1;
  p.y = p.ys[a] + (p.ys[b] - p.ys[a]) * k;
  p.vy = span > 0 ? (p.ys[b] - p.ys[a]) / span : 0;
  p.mark = p.marks[k > 0.5 ? b : a];
  return true;
}

function follow(dt) {
  line.length = 0;
  const per = (dt * TICK) / 1000;
  const db = Math.max(0, beatAt(L, R.clock) - beatAt(L, R.clock - per));
  let k = 0;
  let least = 0;
  let n = 0;
  for (const r of P.dogs) if (r && r !== R.front) n++;
  const free = (V.w / TILE) * sideAt() - 1;
  const step = n > 1 ? Math.max(CLOSE, Math.min(APART, free / n)) : APART;
  const first = Math.max(1.4, step);
  R.tight = ((V.w / TILE) * SIDE - 1) / n < 1.7 && n > 1;
  for (let c = 0; c < P.dogs.length; c++) {
    const r = P.dogs[c];
    const p = packs[c];
    p.shown = false;
    if (!r) {
      p.id = -1;
      continue;
    }
    note(p, r, beatAt(L, clockOf(P.data, r.e.tick)));
    if (r === R.front) continue;
    k++;
    const age = p.n ? R.beat - p.beats[(p.n - 1) % PAST] : 99;
    const lane = Math.max((first + (k - 1) * step) / RUN.V, k > 1 ? least + step / RUN.V : 0);
    const goal = Math.max(lane, age + 0.04);
    if (p.d < 0) p.d = goal;
    else p.d += Math.max(-0.22 * db, Math.min(0.22 * db, goal - p.d));
    if (p.d < age) p.d = age;
    least = Math.min(p.d, lane + 1);
    const beat = R.beat - p.d;
    p.shown = age < 12 && recall(p, beat);
    p.x = runX(L, clockAt(L, beat));
    p.b = beat;
    line.push(p);
  }
  const f = R.front;
  if (f) {
    const p = packs[f.f.c % 8];
    p.b = R.beat;
    p.d = 0;
    p.shown = true;
    if (f === P.mine) {
      p.y = f.y;
      p.vy = 0;
      p.mark = lookOf(f);
      if (p.n > 2) recallSpeed(p);
    } else {
      const age = p.n ? R.beat - p.beats[(p.n - 1) % PAST] : 0;
      p.b = R.beat - Math.max(0, age);
      recall(p, p.b);
    }
    p.x = f === P.mine ? R.x : runX(L, clockAt(L, p.b));
    line.push(p);
  }
  for (const p of line) {
    const r = p.r;
    if (p.mark & 16 && p.home < 0) arrive(p);
    p.m = p.mark & 16 ? null : mirrorAt(p.b);
    r.x = p.x;
    r.y = turned(p.y, p.m);
    r.up = !!p.m;
    r.lift = 0;
  }
}

function recallSpeed(p) {
  const b = (p.n - 1) % PAST;
  const a = (p.n - 2) % PAST;
  const span = p.beats[b] - p.beats[a];
  if (span > 0) p.vy = (p.ys[b] - p.ys[a]) / span;
}

function arrive(p) {
  p.home = R.beat;
  const x = (L.door.x + 1) * TILE;
  fx.emit(x, (L.door.y + 1) * TILE, 26, fx.CONFETTI);
  if (p.r !== R.front) sfx("enter", 0.5, 0.9 + 0.05 * (p.r.f.c % 4));
}

function lead(dt) {
  let front = P.mine;
  if (!front) for (const r of P.dogs) if (r && !r.gone && (!front || r.f.c < front.f.c)) front = r;
  const switched = front !== R.front;
  R.front = front;
  const goal = P.mine ? P.tick : front ? front.e.tick : P.tick;
  if (P.mine || switched || Math.abs(goal - R.tick) > 12) R.tick = goal;
  else {
    R.tick += (dt * TICK) / 1000;
    R.tick += (goal - R.tick) * 0.05;
  }
  R.clock = clockOf(P.data, R.tick);
  R.was = R.beat;
  R.beat = beatAt(L, R.clock);
  R.sec = (R.tick - P.data.at) / TICK;
  R.x = runX(L, R.clock);
}

export function stepRun(dt, now) {
  lead(dt);
  if (run !== P.data.run || R.beat < last - 2) {
    run = P.data.run;
    rewind(P.end ? 0 : R.beat);
  }
  last = R.beat;
  R.peek = peek();
  if (!window.wb.started || (P.end && R.tick < P.data.at)) stopSong();
  else followSong(L.song, R.sec, now);
  follow(dt);
  settle();
  gate();
  R.mood += (threat - R.mood) * (1 - Math.exp(-dt / 700));
  score();
  let y = pathY(R.beat);
  const f = R.front;
  R.y = f ? f.y : y;
  if (f && !f.f.in) y = f.up ? Math.max(y, f.y - 6.5 + ROOF) : Math.min(y, f.y + 6.5);
  if (show.up && !V.portrait) y -= show.up * R.peek;
  eye.mine = !!P.mine;
  ride(L, R.x, y, sideAt(), dt, now);
  R.room = R.x * TILE - V.camX;
  rush.x = show.rush ? (Math.max(0, R.clock) / TICK) * show.rush : 0;
  const q = R.beat - Math.floor(R.beat);
  rush.beat = q < 0.22 && R.beat > 0 ? 1 : 0;
}

function homeStep(n) {
  return Math.min(2.2, (V.w / TILE - 5.4) / Math.max(1, n - 1));
}

function sideAt() {
  const h = L.hunter;
  const done = Math.max(0, Math.min(1, (R.beat - L.out) / 3));
  if (done > 0) {
    let n = 0;
    for (const r of P.dogs) if (r) n++;
    const wide = V.w / TILE;
    const span = (Math.abs(R.x - L.door.x - 1) + 3 + (n - 1) * homeStep(n)) / wide;
    const goal = A.side < 0 ? Math.max(0.42, Math.min(0.86, span)) : Math.min(0.42, Math.max(0.14, 1 - span));
    return SIDE + (goal - SIDE) * done * done * (3 - 2 * done);
  }
  if (!h) return SIDE;
  return SIDE + (show.side ? show.side[V.portrait ? 1 : 0] : V.portrait ? 0.08 : 0.14) * R.peek;
}

function calm() {
  const h = L.hunter;
  if (!h) return [];
  const all = [h.from];
  for (let b = h.from + CALM; b + 8 <= h.to; b += 8) {
    if (b - all[all.length - 1] < CALM) continue;
    let n = 0;
    for (const s of items) if (s.b >= b && s.b < b + 8) n++;
    if (n < 8) all.push(b);
  }
  return all;
}

function peek() {
  let best = 0;
  for (let i = 0; i < (V.portrait ? 1 : peeks.length); i++) {
    const t = R.beat - peeks[i];
    best = Math.max(best, Math.min(1, (t + 0.5) / 2.5, (9 - t) / 3));
  }
  return best * best * (3 - 2 * best);
}

function score() {
  const n = R.front ? R.front.f.nc | 0 : 0;
  if (n !== R.count) R.late = performance.now();
  R.count = n;
}

function collect(i) {
  const s = items[i];
  state[i] = GOT;
  when[i] = R.beat;
  threat = Math.max(0, threat - 0.06);
  openLead(true, 0);
  const y = turned(s.y, mirrorAt(s.b)) * TILE;
  if (s.ch) fx.emit((s.x + 1) * TILE, y, 9, fx.SPARK);
  else fx.emit(s.x * TILE, y, 5, fx.TUNE[A.items[i].c]);
}

function lose(i) {
  state[i] = MISSED;
  when[i] = R.beat;
  threat = Math.min(1, threat + 0.08);
  const n = items[i + 1];
  const pos = ahead();
  if (pos >= 0 && (!n || secondsAt(n.b) > pos + 0.02)) openLead(false, 0);
}

function settle() {
  const f = R.front;
  if (P.end || !f || f.f.rs !== P.data.run) return;
  const { ni, nm } = f.f;
  for (let i = Math.max(0, ni - 16); i < Math.min(items.length, ni + 12); i++) {
    if (state[i] !== FRESH) continue;
    if ((nm >> (i & 31)) & 1) collect(i);
    else if (i < ni) lose(i);
  }
}

function reachable(s) {
  const f = R.front;
  if (!f) return true;
  const p = packs[f.f.c % 8];
  if (p.mark & 8) return false;
  const t = Math.max(0, s.b - R.beat);
  const aim = s.y + (s.ch ? 2 : 0);
  const y = p.y - DOG_H / 2;
  if (!f.air) return aim > y - 1.7 - t * 4;
  const guess = y + p.vy * t + (p.vy > 0 ? 0 : 4 * t * t);
  return Math.abs(guess - aim) < 1.6 + t * 2.5;
}

function gate() {
  const pos = ahead();
  if (pos < 0) return;
  while (gateAt < items.length && secondsAt(items[gateAt].b) < pos - 0.1) gateAt++;
  if (gateAt >= items.length) return;
  const s = items[gateAt];
  const b = secondsAt(s.b);
  if (b > pos + 0.05) return;
  const st = state[gateAt];
  if (st !== OLD) openLead(st === GOT || (st === FRESH && reachable(s)), b - 0.012);
  gateAt++;
}

export function runCue(name, e) {
  const f = R.front;
  if (!f || e.id !== f.id) return false;
  const x = f.x * TILE;
  const y = f.y * TILE;
  if (name === "note" || name === "miss") return true;
  if (name === "drum") {
    let best = -1;
    for (let i = 0; i < L.drums.length; i++) if (Math.abs(L.drums[i].x + L.drums[i].w / 2 - R.x) < L.drums[i].w / 2 + 1.5) best = i;
    if (best >= 0) hitDrum[best] = R.beat;
    fx.emit(x, y, 9, fx.SPARK);
    if (best < 0 || !beaten[best]) sfx(soundOf("drum"), 0.6, best < 0 ? 1 : toneOf(L.drums[best]));
    if (best >= 0) beaten[best] = true;
  } else if (name === "bubble") {
    fx.emit(x, (f.y - 0.7) * TILE, 12, fx.BUBBLE);
    sfx("bubble", 0.7);
    threat = Math.min(1, threat + 0.12);
  } else if (name === "pop") {
    fx.emit(x, (f.y - 0.7) * TILE, 14, fx.SPLASH);
    sfx("pop", 0.8);
    packs[f.f.c % 8].landed = R.beat;
  } else if (name === "jump") {
    sfx("jump", 0.35, 0.95 + Math.random() * 0.1);
    fx.emit(x, y, 4, fx.DUST);
  } else if (name === "land") fx.emit(x, y, 5, fx.DUST);
  else return false;
  return true;
}

const shown = (x0, x1) => x1 * TILE > V.camX - 16 && x0 * TILE < V.camX + V.w + 16;

function sound(name, b, gain, rate = 1) {
  const file = soundOf(name);
  if (file) hitAt(file, secondsAt(b), gain, rate);
}

function pipes() {
  for (let i = 0; i < L.pipes.length; i++) {
    const s = L.pipes[i];
    if (!shown(s.x, s.x + s.w)) continue;
    const up = pipeAt(s, R.beat);
    if (show.pipe && show.pipe(s, up) !== false) continue;
    const y = Math.round((s.y - up) * TILE);
    const img = A.pipes[i];
    const end = s.y + s.h < L.h ? (s.y + s.h) * TILE : Math.max(L.h * TILE, V.camY + V.h);
    part(img, 0, 0, img.width, Math.min(24, end - y), s.x * TILE, y);
    for (let k = y + 24; k < end; k += 8) part(img, 0, 24, img.width, Math.min(8, end - k), s.x * TILE, k);
  }
}

function steps() {
  const f = R.front;
  const p = f ? packs[f.f.c % 8] : null;
  const on = f && !f.air && !f.f.in;
  for (let i = 0; i < L.steps.length; i++) {
    const s = L.steps[i];
    if (!shown(s.x, s.x + s.w)) continue;
    const m = mirrorAt(s.b);
    const under = on && Math.abs(p.y - s.y) < 0.4 && R.x + DOG_W / 2 > s.x + 0.3 && R.x - DOG_W / 2 < s.x + s.w - 0.6;
    if (under) {
      if (R.beat - lit[i] > 1) fx.emit((s.x + s.w / 2) * TILE, turned(s.y, m) * TILE, 5, fx.TUNE[pitch(s.midi)]);
      lit[i] = R.beat;
    }
    const age = R.beat - lit[i];
    if (show.step && show.step(s, age) !== false) continue;
    if (A.glows[i] && age < 0.9) {
      g.globalAlpha = 1 - age / 0.9;
      put(A.glows[i], s.x * TILE - 12, s.y * TILE - 10, m);
      g.globalAlpha = 1;
    }
    put(A.steps[i][age < 0.9 ? 1 : 0], s.x * TILE, s.y * TILE + (age < 0.12 ? 1 : 0), m);
  }
}

function drums() {
  const pos = ahead();
  const f = R.front;
  for (let i = 0; i < L.drums.length; i++) {
    const s = L.drums[i];
    if (!shown(s.x, s.x + s.w)) continue;
    if (pos >= 0 && f && !beaten[i] && secondsAt(s.b) - pos < 0.08 && !(packs[f.f.c % 8].mark & 8) && Math.abs(packs[f.f.c % 8].y - s.y) < 1.5) {
      beaten[i] = true;
      sound("drum", s.b, 0.6, toneOf(s));
    }
    const age = R.beat - hitDrum[i];
    const soon = Math.abs(R.beat - s.b) < 6 && R.beat < s.b - 0.1 && R.beat - Math.floor(R.beat) < 0.15;
    if (show.drum && show.drum(s, age, soon) !== false) continue;
    blit(A.drums[i][age < 0.3 ? 1 : 0], s.x * TILE, s.y * TILE + (soon ? -1 : 0));
  }
}

function bursts() {
  for (let i = 0; i < L.bursts.length; i++) {
    const s = L.bursts[i];
    if (struck[i]) continue;
    const pos = ahead();
    if (pos >= 0 && !cracked[i] && secondsAt(s.b) - pos < 0.08) {
      cracked[i] = true;
      if (soundOf(s.kind)) sound(s.kind, s.b, 0.6);
      else sound("planks", s.b, 0.6);
    }
    const m = mirrorAt(s.b);
    if (R.beat >= s.b) {
      struck[i] = true;
      const x = s.x * TILE;
      const y = (m ? 2 * m.y - s.y - s.h : s.y) * TILE;
      const bits = (show.bits && show.bits(s)) || A.bits[i];
      for (let k = 0; k < 7; k++) fx.toss(bits[k % bits.length], x + Math.random() * s.w * TILE, y + Math.random() * s.h * TILE, 70 + Math.random() * 150, -30 - Math.random() * 110);
      fx.emit(x + (s.w * TILE) / 2, y + (s.h * TILE) / 2, 16, fx.POOF);
      if (seen(s.x, y / TILE, 2)) shake(80);
      continue;
    }
    if (!shown(s.x, s.x + s.w)) continue;
    const wait = s.b - R.beat;
    if (show.burst && show.burst(s, wait) !== false) continue;
    put(A.bursts[i], s.x * TILE + (wait < 0.5 ? Math.floor(R.beat * 16) % 2 : 0), s.y * TILE, m);
  }
}

function shafts() {
  for (let i = 0; i < L.slams.length; i++) {
    const s = L.slams[i];
    if (!shown(s.x - 1, s.x + s.w + 1)) continue;
    const a = A.slams[i];
    if (a.own) continue;
    const mid = (s.x + s.w / 2) * TILE;
    const top = a.top * TILE;
    const y = Math.round((s.y + slamAt(s, R.beat)) * TILE);
    for (let k = y - 8; k > top - 8; k -= 8) blit(A.shaft, mid - 5, k);
    blit(a.socket, mid - a.socket.width / 2, top);
  }
}

function slams() {
  shafts();
  for (let i = 0; i < L.slams.length; i++) {
    const s = L.slams[i];
    if (!shown(s.x - 1, s.x + s.w + 1)) continue;
    const a = A.slams[i];
    const down = slamAt(s, R.beat);
    const mid = (s.x + s.w / 2) * TILE;
    const floor = (s.y + s.h + s.drop) * TILE;
    let soon = NEVER;
    let hit = -NEVER;
    for (const b of s.beats) {
      if (b > R.beat) soon = Math.min(soon, b - R.beat);
      else hit = b;
    }
    const pos = ahead();
    if (soon < 1) {
      g.globalAlpha = 0.18 + 0.3 * (1 - soon);
      const w = s.w * TILE * (1 - soon * 0.6);
      fill("#1d1f33", mid - w / 2, floor - 1, w, 2);
      g.globalAlpha = 1;
      if (pos >= 0 && sounded[i] < R.beat + soon - 0.05 && secondsAt(R.beat + soon) - pos < 0.08) {
        sounded[i] = R.beat + soon;
        sound("slam", R.beat + soon, 0.75 * near(s.x + s.w / 2, s.y + s.h + s.drop));
      }
    }
    a.own = !!show.slam && show.slam(s, down, soon, R.beat - hit) !== false;
    if (!a.own) blit(a.img, s.x * TILE + (soon < 0.4 ? (Math.floor(R.beat * 14) % 2) * 2 - 1 : 0), Math.round((s.y + down) * TILE) + (soon < 0.4 ? 1 : 0));
    if (hit > a.hit && R.beat - hit < 0.3) {
      if (seen(s.x + s.w / 2, s.y + s.drop, 1)) shake(45);
      fx.emit(s.x * TILE, floor, 5, fx.PUFF_L);
      fx.emit((s.x + s.w) * TILE, floor, 5, fx.PUFF_R);
    }
    a.hit = hit;
  }
}

function shoves() {
  for (let i = 0; i < L.shoves.length; i++) {
    const s = L.shoves[i];
    const p = shoveAt(s, R.beat, at);
    if (!shown(p.x, p.x + s.w)) continue;
    const busy = R.beat > s.b0 && R.beat < s.b1;
    const pos = ahead();
    if (pos >= 0 && shoved[i] < s.b1 && secondsAt(shoved[i]) - pos < 0.08) sound("shove", shoved[i]++, 0.6);
    if (!show.shove || show.shove(s, p.x, p.y, busy) === false) blit(A.shoves[i], p.x * TILE, p.y * TILE + (busy && (R.beat * 2) % 1 < 0.25 ? -1 : 0));
    if (busy && Math.random() < 0.3) fx.emit((p.x + 0.2) * TILE, (p.y + s.h) * TILE, 1, fx.DUST);
    if (R.beat >= s.b1 + 0.4 && !fell[i]) {
      fell[i] = true;
      shake(110);
      sfx(soundOf("fall"), 0.8);
      fx.emit(p.x * TILE, (p.y + s.h) * TILE, 8, fx.PUFF_L);
      fx.emit((p.x + s.w) * TILE, (p.y + s.h) * TILE, 8, fx.PUFF_R);
    }
  }
}

const bodyY = () => R.front.y + (R.front.up ? DOG_H / 2 : -DOG_H / 2);

function ribbon(i, s, a) {
  const st = state[i];
  if (st === OLD) return;
  const b1 = Math.min(L.out - 0.1, s.b + s.len * 0.92);
  const from = st === GOT ? Math.max(s.b, R.beat) : s.b;
  if (from >= b1) return;
  if (st === MISSED) g.globalAlpha = 0.3;
  const x1 = beatX(b1) * TILE;
  for (let x = Math.ceil((beatX(from) * TILE) / 2) * 2; x < x1; x += 2) {
    if (x > V.camX + V.w) break;
    const k = (x / TILE - RUN.X0) / RUN.V;
    part(a.ribbon, x % 16, 0, 2, a.ribbon.height, x, lineY(k) * TILE - 3 + Math.sin((k - R.beat) * Math.PI * 2) * 1.4);
  }
  g.globalAlpha = 1;
  if (st === GOT && Math.random() < 0.5) fx.emit(beatX(R.beat) * TILE, bodyY() * TILE, 1, fx.TUNE[a.c]);
}

function notes() {
  const from = (V.camX / TILE - RUN.X0) / RUN.V - 3;
  const to = ((V.camX + V.w) / TILE - RUN.X0) / RUN.V + 0.5;
  for (let i = 0; i < items.length; i++) {
    const s = items[i];
    if (s.b < from) continue;
    if (s.b > to) break;
    const a = A.items[i];
    const st = state[i];
    if (st === OLD) continue;
    const age = R.beat - when[i];
    if (a.tile) {
      const lift = st === GOT && age < 0.25 ? 3 - Math.floor(age * 12) : 0;
      if (st === MISSED) g.globalAlpha = 0.55;
      blit(a.tile[st === GOT ? (age < 0.25 ? 1 : 2) : 0], s.x * TILE, s.y * TILE - lift);
      g.globalAlpha = 1;
      if (st === GOT && age < POP) blit(A.pop[Math.min(3, Math.floor((age / POP) * 4))], (s.x + 1) * TILE - 14, s.y * TILE - 14 - lift);
      continue;
    }
    if (a.ribbon) ribbon(i, s, a);
    const x = s.x * TILE;
    const y = turned(s.y, mirrorAt(s.b)) * TILE;
    if (st === GOT) {
      if (age >= FLY + POP || !R.front) continue;
      const k = Math.min(1, age / FLY);
      const dx = R.x * TILE + 3;
      const dy = bodyY() * TILE;
      if (k < 1) blit(a.note[0], x + (dx - x) * k * k - 8, y + (dy - y) * k * k - 8);
      else blit(A.pop[Math.min(3, Math.floor(((age - FLY) / POP) * 4))], dx - 14, dy - 14);
      continue;
    }
    const beat = R.beat - Math.floor(R.beat);
    const bob = Math.sin((R.beat * 0.5 + s.b * 0.25) * Math.PI) * 1.5 - (beat < 0.18 ? 1 : 0);
    if (st === MISSED) {
      if (age > 1.2) continue;
      g.globalAlpha = 0.45 * (1 - age / 1.2);
      blit(a.note[0], x - 8, y - 8 + age * 14);
      g.globalAlpha = 1;
      continue;
    }
    blit(a.note[Math.floor(R.beat * 2 + i) & 3], x - 8, y - 8 + bob);
  }
}

export function bonk(b) {
  for (const q of bumpers) if (b >= q && b < q + BONK) return (b - q) / BONK;
  return 1;
}

function hunter() {
  const h = L.hunter;
  if (!h || !show.hunter) return;
  const t = R.beat - h.from;
  const left = h.to - R.beat;
  if (t < -0.5 || left < -4) return;
  const enter = Math.max(0, Math.min(1, t / 2));
  show.hunter(t, enter * (2 - enter) * Math.max(0, Math.min(1, 1 + left / 4)));
}

function rides(name) {
  if (!show[name]) return;
  for (let i = 0; i < L.rides.length; i++) {
    const s = L.rides[i];
    if (R.beat < s.b - AHEAD || R.beat > s.b + s.len + AHEAD) continue;
    const f = R.front;
    const k = (R.beat - s.b) / s.len;
    show[name](s, k, R.x, k >= 0 && k <= 1 ? rideY(s, R.beat) : f ? packs[f.f.c % 8].y : pathY(R.beat), 0);
    let n = 0;
    for (let j = 0; j < line.length; j++) {
      const p = line[j];
      if (p.r === f || !p.shown || p.mark & 24 || p.b < s.b || p.b >= s.b + s.len) continue;
      show[name](s, (p.b - s.b) / s.len, p.x, p.y, ++n);
    }
  }
}

function dog(sheet, sx, w, x, y, m, turn = 0) {
  const top = m ? 2 * m.y * TILE - y - 1 : y - CELL_H + 1;
  if (m || turn) spun(sheet, sx, 0, w, CELL_H, x - w / 2, turn ? top + (m ? -1 : 1) : top, turn, !!m);
  else part(sheet, sx, 0, w, CELL_H, x - w / 2, top);
}

function body(p, now) {
  const r = p.r;
  const c = r.f.c % 8;
  const x = p.x * TILE;
  const y = p.y * TILE;
  const m = p.m;
  const a = p.mark & 7;
  const inside = (p.mark & 8) > 0;
  const on = inside ? null : rideOn(L, p.b);
  const air = inside || !!on || a === ANIM.jump || a === ANIM.fall || a === RUN.SPREAD;
  if (p.was && !air) p.landed = p.b;
  p.was = air;
  if (!air) put(A.shadow, x - 7, y - 1, m);
  if (r.f.nw && Math.floor(now / 110) % 2) g.globalAlpha = 0.45;
  if (on) {
    const f = on.pose === "hang" ? F.hang : on.pose === "roll" ? F.fall : F.idle;
    dog(A.dogs[c], f * CELL_W, CELL_W, x, y, m, on.pose === "roll" ? Math.floor((p.b - on.b) * 4) & 3 : 0);
  } else if (!inside && a === RUN.SPREAD && A.wings[c]) dog(A.wings[c], (Math.floor(p.b * 4) & 1) * GLIDE_W, GLIDE_W, x, y, m);
  else {
    const f = inside ? F.fall : a === ANIM.jump ? F.jump : a === ANIM.fall || a === RUN.SPREAD ? F.fall : p.b - p.landed < 0.16 ? F.land : a === ANIM.push ? (Math.floor(p.b * 4) & 1 ? F.push2 : F.push1) : R.beat < 0 ? F.idle : Math.floor(p.b * 4) & 1 ? F.walk2 : F.walk1;
    dog(A.dogs[c], f * CELL_W, CELL_W, x, y, m);
  }
  g.globalAlpha = 1;
  if (inside) {
    p.burst = p.b;
    blit(A.bubble[Math.floor(p.b * 4) & 1], x - 14, turned(p.y - DOG_H / 2, m) * TILE - 14);
  } else if (p.b - p.burst < 0.3 && p.b >= p.burst) blit(A.bubble[p.b - p.burst < 0.12 ? 2 : 3], x - 14, turned(p.y - DOG_H / 2, m) * TILE - 14);
}

export function drawRunFar(now) {
  if (show.far) show.far(now);
}

export function drawRunBack(now) {
  if (show.back) show.back(now);
  pipes();
  steps();
  drums();
  shoves();
  bursts();
}

export function drawRun(now) {
  slams();
  hunter();
  rides("ride");
  notes();
  home(now);
  const n = line.length;
  for (let i = 0; i < n; i++) {
    const p = line[(n + n - 2 - i) % n];
    if (p.shown && !(p.mark & 16)) body(p, now);
  }
  rides("over");
  if (show.front) show.front(now);
}

function home(now) {
  if (!L.door) return;
  let k = 0;
  let n = 0;
  for (const p of line) if (p.home >= 0) n++;
  if (!n) return;
  let all = 0;
  for (const r of P.dogs) if (r) all++;
  const step = homeStep(all);
  const roomy = all < 3;
  for (let q = 0; q < 2; q++) {
    k = 0;
    for (let i = line.length - 1; i >= 0; i--) {
      const p = line[i];
      if (p.home < 0) continue;
      const x = L.door.x + 1 + A.side * (1.6 + k * step);
      const hop = Math.abs(Math.sin((R.beat * 0.5 + k * 0.25) * Math.PI)) * 1.1;
      const y = L.door.y + L.door.h;
      k++;
      if (!q) {
        const c = p.r.f.c % 8;
        blit(A.shadow, x * TILE - 7, y * TILE - 1);
        part(A.dogs[c], (hop > 0.5 ? F.cheer : F.idle) * CELL_W, 0, CELL_W, CELL_H, (x - DOG_W / 2) * TILE - 3, (y - hop) * TILE - CELL_H + 1);
      } else tally(p.r.f.nc | 0, x * TILE, (y - 1.6) * TILE - CELL_H - (k % 2 || roomy ? 0 : 11), roomy);
    }
  }
}
