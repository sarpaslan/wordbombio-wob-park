import { DOG_H, GIANT, PHYS, PUSH, SIZES } from "../levels/kit.js";
import { clockOf, sideAt } from "./motion.js";

const { EPS, TICK } = PHYS;
const AGE = 40;
export const SLIVER = 0.4;
export const PATIENCE = 12;
const AROUND = 6;

export const SOLID = 0;
export const DOG = 1;
export const CRATE = 2;
export const GATE = 3;
export const LIFT = 4;
export const LETTER = 5;

export const at = { x: 0, y: 0 };
export const me = { half: SIZES[0].half, tall: SIZES[0].tall, up: false };
export const boxes = [];
export const bodies = [];
export const count = { boxes: 0, bodies: 0 };
export const open = [];
const prizes = [];
const pool = [];
const chain = [];

export const shape = (d) => SIZES[d.sz] || SIZES[0];
export const topOf = (y) => (me.up ? y : y - me.tall);
export const midOf = (y) => (me.up ? y + me.tall / 2 : y - me.tall / 2);
export const strength = (d) => (d.sz === GIANT ? PUSH.GIANT : 1);
const loose = (d) => d.br > 0 || d.fl > 0 || d.a === 5;

export function become(d) {
  const s = shape(d);
  me.half = s.half;
  me.tall = s.tall;
  me.up = d.up === 1;
}

export function abs(e, w) {
  let x = e.x;
  let y = e.y;
  let p = e.parent;
  chain.length = 0;
  chain.push(e.id);
  for (let d = 0; p !== null && p !== undefined && d < 12; d++) {
    if (chain.includes(p)) break;
    const q = w.get(p);
    if (!q) break;
    chain.push(p);
    x += q.x;
    y += q.y;
    p = q.parent;
  }
  at.x = x;
  at.y = y;
  return at;
}

export function carries(e, id, w) {
  let p = e.parent;
  for (let d = 0; p !== null && p !== undefined && d < 12; d++) {
    if (p === id) return true;
    if (p === e.id) return false;
    const q = w.get(p);
    if (!q) return false;
    p = q.parent;
  }
  return false;
}

export function hit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function plateCount(p, list, n) {
  let on = 0;
  for (let i = 0; i < n; i++) {
    const b = list[i];
    if (b.x + b.w > p.x + 0.1 && b.x < p.x + p.w - 0.1 && Math.abs(b.y + b.h - p.y) < 0.3) on += b.n || 1;
  }
  return on;
}

export function lettersDone(mask) {
  let n = 0;
  for (let m = mask; m; m >>>= 1) n += m & 1;
  return n;
}

const groupOk = [];

export function gatesOpen(L, list, n, won, out) {
  for (let g = 0; g < L.gates.length; g++) {
    out[g] = won[g] ? 1 : 0;
    for (let k = 0; k < 4; k++) groupOk[k] = -1;
    for (const p of L.plates) {
      if (p.gate !== g) continue;
      const k = p.group || 0;
      const ok = plateCount(p, list, n) >= p.need;
      groupOk[k] = groupOk[k] === -1 ? (ok ? 1 : 0) : groupOk[k] && ok ? 1 : 0;
    }
    for (let k = 0; k < 4; k++) if (groupOk[k] === 1) out[g] = 1;
  }
  return out;
}

const TASKS = [
  ["words", "spell", (s, spec) => lettersDone(s.m) >= spec.text.length],
  ["bones", "bone", (s) => s.on],
  ["totems", "totem", (s) => s.ok],
  ["skips", "skip", (s, spec) => s.n >= spec.need],
];

export function won(L, w, out) {
  const gates = L.gates.length;
  for (let g = 0; g < gates; g++) out[g] = 0;
  if (!gates) return out;
  for (let t = 0; t < TASKS.length; t++) {
    const specs = L[TASKS[t][0]];
    if (!specs.length) continue;
    const done = TASKS[t][2];
    for (const s of w.all(TASKS[t][1])) {
      const spec = s && specs[s.i];
      if (!spec || !(spec.gate >= 0)) continue;
      if (!done(s, spec)) out[spec.gate] = 2;
      else if (!out[spec.gate]) out[spec.gate] = 1;
    }
  }
  for (let g = 0; g < gates; g++) out[g] = out[g] === 1 ? 1 : 0;
  return out;
}

export function box(type, x, y, w, h, e) {
  let b = pool[count.boxes];
  if (!b) {
    b = { type: 0, x: 0, y: 0, w: 0, h: 0, e: null, s: null, k: 0, rider: false, soft: false, gone: false };
    pool[count.boxes] = b;
  }
  b.type = type;
  b.x = x;
  b.y = y;
  b.w = w;
  b.h = h;
  b.e = e;
  b.s = null;
  b.k = 0;
  b.rider = false;
  b.soft = false;
  b.gone = false;
  boxes[count.boxes++] = b;
  return b;
}

function body(x, y, w, h, n) {
  let b = bodies[count.bodies];
  if (!b) {
    b = { x: 0, y: 0, w: 0, h: 0, n: 1 };
    bodies[count.bodies] = b;
  }
  b.x = x;
  b.y = y;
  b.w = w;
  b.h = h;
  b.n = n;
  count.bodies++;
}

const seen = { x0: 0, x1: 0, y0: 0, y1: 0 };

function look(L, e, x, y, isDog, dogs) {
  const far = AROUND + dogs * DOG_H;
  const spec = isDog ? null : L.crates[e.i];
  seen.x0 = (isDog ? x - me.half : e.x) - far;
  seen.x1 = (isDog ? x + me.half : e.x + spec.w) + far;
  seen.y0 = isDog ? y - me.tall - far : -Infinity;
  seen.y1 = isDog ? y + me.tall + far : Infinity;
}

const away = (s) => s.x > seen.x1 || s.x + s.w < seen.x0 || s.y > seen.y1 || s.y + s.h < seen.y0;

function solids(L, e, isDog, parity, beat, x, y) {
  for (const s of L.solids) {
    if (away(s) || (s.team !== undefined && isDog && s.team !== (e.s & 1)) || (s.beat !== undefined && s.beat !== beat)) continue;
    const gone = s.flip !== undefined && s.flip !== parity;
    if (gone && !(isDog && e.fg > 0 && Math.abs(s.y - y) < EPS && x + me.half > s.x && x - me.half < s.x + s.w)) continue;
    const b = box(SOLID, s.x, s.y, s.w, s.h, null);
    b.s = s;
    b.gone = gone;
  }
}

function meet(e, d, w, x, y, bx, by) {
  if ((!e.mv && !d.mv) || !e.gr || e.lt || d.lt || d.dd || (d.a > 1 && !d.fz) || (d.parent || 0) !== (e.parent || 0) || Math.abs(by - y) > 0.2) return bx;
  const wide = me.half + shape(d).half;
  if (!d.mv && (bx - x) * e.mv < 0 && Math.abs(bx - x) > wide - SLIVER) return bx;
  const age = Math.min(AGE, w.tick - w.tickOf(d)) / TICK;
  if (age <= 0) return bx;
  const now = bx + d.mv * age;
  const then = bx - (x - e.mv * age);
  const side = then > 0 ? 1 : -1;
  if (Math.abs(then) < wide - SLIVER) {
    const least = d.a === 1 && e.bk <= PATIENCE && d.mv * side < 0 && side * (now - x) > -wide ? Math.min(wide, Math.max(SLIVER, side * (bx - x))) : -Infinity;
    return x + side * Math.max(least, side * (now - x));
  }
  const gap = side * (bx - x) - wide;
  if (gap > -wide && gap < -SLIVER) return bx;
  const real = side * (now - x) - wide;
  return x + side * (wide + Math.max(0, gap >= -SLIVER ? Math.min(gap, real) : real));
}

export function gather(e, w, L, x, y, isDog) {
  count.boxes = 0;
  count.bodies = 0;
  let parity = 0;
  const dogs = w.all("dog");
  for (const d of dogs) parity += d.jc;
  look(L, e, x, y, isDog, dogs.length);
  solids(L, e, isDog, parity & 1, L.beat ? sideAt(L, clockOf(w.data, w.tick)) : 0, x, y);
  for (const d of dogs) {
    if (d.in || loose(d)) continue;
    abs(d, w);
    const { half, tall } = shape(d);
    const top = d.up ? at.y : at.y - tall;
    body(at.x - half, top, half * 2, tall, strength(d));
    if (d.id === e.id || (isDog && (d.rs !== e.rs || e.fl))) continue;
    const rider = carries(d, e.id, w);
    const cube = isDog && d.fz > 0;
    const bx = isDog && cube === e.fz > 0 ? meet(e, d, w, x, y, at.x, at.y) : at.x;
    const b = box(cube && !rider ? CRATE : DOG, bx - half, top, half * 2, tall, d);
    b.rider = rider;
  }
  for (const c of w.all("crate")) {
    const spec = L.crates[c.i];
    if (!spec) continue;
    body(c.x, c.y - spec.h, spec.w, spec.h, 1);
    if (c.id !== e.id) box(CRATE, c.x, c.y - spec.h, spec.w, spec.h, c);
  }
  gatesOpen(L, bodies, count.bodies, won(L, w, prizes), open);
  for (let g = 0; g < L.gates.length; g++) {
    if (open[g] && isDog) continue;
    const s = L.gates[g];
    box(GATE, s.x, s.y, s.w, s.h, null);
  }
  for (const l of w.all("lift")) {
    const m = L.movers[l.i];
    if (m) box(LIFT, l.x, l.y, m.w, m.h, l);
  }
  for (const p of w.all("pan")) {
    const m = L.scales[p.i];
    if (m) box(LIFT, p.x, p.y, (p.s ? m.b : m.a).w, m.h, p);
  }
  for (const r of w.all("raft")) {
    const m = L.rafts[r.i];
    if (m) box(LIFT, r.x, r.y, m.w, m.h, r);
  }
  for (const c of w.all("crumb")) {
    const m = L.crumbs[c.i];
    if (m && c.st !== 2) box(SOLID, m.x, m.y, m.w, m.h, null);
  }
  for (const c of w.all("wall")) {
    const m = L.walls[c.i];
    if (m && !c.br) box(SOLID, m.x, m.y, m.w, m.h, c);
  }
  for (const b of w.all("balloon")) if (L.balloon && !b.st) box(LIFT, b.x, b.y, L.balloon.w, 0.75, b);
  for (const s of w.all("spell")) {
    const m = L.words[s.i];
    if (!m) continue;
    for (let k = 0; k < m.blocks.length; k++) {
      const q = m.blocks[k];
      const b = box(LETTER, q.x, q.y, q.w, q.h, s);
      b.k = k;
    }
  }
  if (isDog) soften(x, y);
}

export function flipBoxes() {
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    b.y = -(b.y + b.h);
  }
}

export function soften(x, y) {
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type === LIFT || b.rider) continue;
    const ox = Math.min(x + me.half, b.x + b.w) - Math.max(x - me.half, b.x);
    const oy = Math.min(y, b.y + b.h) - Math.max(y - me.tall, b.y);
    b.soft = ox > EPS && oy > EPS;
  }
}
