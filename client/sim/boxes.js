import { DOG_H, DOG_W, PHYS } from "../levels/kit.js";

const { EPS, TICK } = PHYS;
const AGE = 40;
export const SLIVER = 0.4;
export const PATIENCE = 12;
export const HALF = DOG_W / 2;

export const SOLID = 0;
export const DOG = 1;
export const CRATE = 2;
export const GATE = 3;
export const LIFT = 4;
export const LETTER = 5;

export const at = { x: 0, y: 0 };
export const boxes = [];
export const bodies = [];
export const count = { boxes: 0, bodies: 0 };
export const open = [];
const words = [];
const pool = [];
const chain = [];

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
    if (b.x + b.w > p.x + 0.1 && b.x < p.x + p.w - 0.1 && Math.abs(b.y + b.h - p.y) < 0.3) on += 1;
  }
  return on;
}

export function lettersDone(mask) {
  let n = 0;
  for (let m = mask; m; m >>>= 1) n += m & 1;
  return n;
}

const groupOk = [];

export function gatesOpen(L, list, n, done, out) {
  for (let g = 0; g < L.gates.length; g++) {
    out[g] = 0;
    for (let k = 0; k < 4; k++) groupOk[k] = -1;
    for (const p of L.plates) {
      if (p.gate !== g) continue;
      const k = p.group || 0;
      const ok = plateCount(p, list, n) >= p.need;
      groupOk[k] = groupOk[k] === -1 ? (ok ? 1 : 0) : groupOk[k] && ok ? 1 : 0;
    }
    for (let k = 0; k < 4; k++) if (groupOk[k] === 1) out[g] = 1;
    for (let i = 0; i < L.words.length; i++) if (L.words[i].gate === g && done[i]) out[g] = 1;
  }
  return out;
}

export function wordsDone(L, w, out) {
  for (let i = 0; i < L.words.length; i++) out[i] = 0;
  if (!L.words.length) return out;
  for (const s of w.all("spell")) {
    const spec = L.words[s.i];
    if (spec) out[s.i] = lettersDone(s.m) >= spec.text.length ? 1 : 0;
  }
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

function body(x, y, w, h) {
  let b = bodies[count.bodies];
  if (!b) {
    b = { x: 0, y: 0, w: 0, h: 0 };
    bodies[count.bodies] = b;
  }
  b.x = x;
  b.y = y;
  b.w = w;
  b.h = h;
  count.bodies++;
}

function solids(L, me, isDog, parity, x, y) {
  for (const s of L.solids) {
    if (s.team !== undefined && isDog && s.team !== (me.s & 1)) continue;
    const gone = s.flip !== undefined && s.flip !== parity;
    if (gone && !(isDog && me.fg > 0 && Math.abs(s.y - y) < EPS && x + HALF > s.x && x - HALF < s.x + s.w)) continue;
    const b = box(SOLID, s.x, s.y, s.w, s.h, null);
    b.s = s;
    b.gone = gone;
  }
}

function meet(me, d, w, x, y, bx, by) {
  if ((!me.mv && !d.mv) || !me.gr || me.lt || d.lt || d.dd || (d.a > 1 && !d.fz) || (d.parent || 0) !== (me.parent || 0) || Math.abs(by - y) > 0.2) return bx;
  if (!d.mv && (bx - x) * me.mv < 0 && Math.abs(bx - x) > DOG_W - SLIVER) return bx;
  const age = Math.min(AGE, w.tick - w.tickOf(d)) / TICK;
  if (age <= 0) return bx;
  const now = bx + d.mv * age;
  const then = bx - (x - me.mv * age);
  const side = then > 0 ? 1 : -1;
  if (Math.abs(then) < DOG_W - SLIVER) {
    const least = d.a === 1 && me.bk <= PATIENCE && d.mv * side < 0 && side * (now - x) > -DOG_W ? Math.min(DOG_W, Math.max(SLIVER, side * (bx - x))) : -Infinity;
    return x + side * Math.max(least, side * (now - x));
  }
  const seen = side * (bx - x) - DOG_W;
  if (seen > -DOG_W && seen < -SLIVER) return bx;
  const real = side * (now - x) - DOG_W;
  return x + side * (DOG_W + Math.max(0, seen >= -SLIVER ? Math.min(seen, real) : real));
}

export function gather(me, w, L, x, y, isDog) {
  count.boxes = 0;
  count.bodies = 0;
  let parity = 0;
  const dogs = w.all("dog");
  for (const d of dogs) parity += d.jc;
  solids(L, me, isDog, parity & 1, x, y);
  for (const d of dogs) {
    if (d.in) continue;
    abs(d, w);
    body(at.x - HALF, at.y - DOG_H, DOG_W, DOG_H);
    if (d.id === me.id || (isDog && d.rs !== me.rs)) continue;
    const rider = carries(d, me.id, w);
    const cube = isDog && d.fz > 0;
    const bx = isDog && cube === me.fz > 0 ? meet(me, d, w, x, y, at.x, at.y) : at.x;
    const b = box(cube && !rider ? CRATE : DOG, bx - HALF, at.y - DOG_H, DOG_W, DOG_H, d);
    b.rider = rider;
  }
  for (const c of w.all("crate")) {
    const spec = L.crates[c.i];
    if (!spec) continue;
    body(c.x, c.y - spec.h, spec.w, spec.h);
    if (c.id !== me.id) box(CRATE, c.x, c.y - spec.h, spec.w, spec.h, c);
  }
  gatesOpen(L, bodies, count.bodies, wordsDone(L, w, words), open);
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
    if (m && !c.br) box(SOLID, m.x, m.y, m.w, m.h, null);
  }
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

export function soften(x, y) {
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type === LIFT || b.rider) continue;
    const ox = Math.min(x + HALF, b.x + b.w) - Math.max(x - HALF, b.x);
    const oy = Math.min(y, b.y + b.h) - Math.max(y - DOG_H, b.y);
    b.soft = ox > EPS && oy > EPS;
  }
}
