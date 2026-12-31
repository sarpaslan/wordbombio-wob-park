import { BALLOON, BARREL, BIG, BOMB, DOG_H, DOG_W, ECHO, GRUMPY, LIGHT, MOTH, PHYS, PUSH, SHY, SKIP } from "../levels/kit.js";
import { abs, at, boxes, carries, count, DOG, gather, LETTER, LIFT, shape, strength } from "./boxes.js";
import { clockOf, frozen, PASSES, sees } from "./motion.js";
import { levelOf } from "./level.js";

const { TICK, EPS } = PHYS;
const DT = 1 / TICK;

const toward = (v, goal, step) => (v < goal ? Math.min(goal, v + step) : Math.max(goal, v - step));

export function load(id, w) {
  let n = 0;
  for (const d of w.all("dog")) if (!d.in && !d.dd && (d.parent === id || carries(d, id, w))) n += strength(d);
  return n;
}

const held = new WeakMap();

export function first(me, w, thing) {
  if (!w.app) return true;
  if (!held.has(w)) held.set(w, new Map());
  const by = held.get(w);
  const holder = by.get(thing.kind);
  if (holder && holder.thing === thing.id && holder.dog !== me.id && w.get(holder.dog)) return false;
  by.set(thing.kind, { thing: thing.id, dog: me.id });
  return true;
}

export function tickSnack(me, w) {
  if (!me.on) return;
  const holder = held.has(w) ? held.get(w).get("snack") : null;
  if (!me.by && holder && holder.thing === me.id) me.by = holder.dog;
  if (!me.by || w.get(me.by)) return;
  me.on = 0;
  me.by = 0;
}

const crew = { right: 0, left: 0 };
const queue = { right: 0, left: 0 };

export function musters(me, w) {
  crew.right = 0;
  crew.left = 0;
  queue.right = 0;
  queue.left = 0;
  for (const d of w.all("dog")) {
    if (d.dd || d.in) continue;
    if (d.lt && d.parent === me.id) queue[d.ps === 1 ? "right" : "left"] += shape(d).half * 2;
    let p = d;
    for (let i = 0; i < 8 && p && !p.lt; i++) p = p.parent ? w.get(p.parent) : null;
    if (!p || !p.lt || p.parent !== me.id) continue;
    if (p.ps === 1) crew.right += strength(d);
    else crew.left += strength(d);
  }
  return crew;
}

function home(me, spec, w) {
  me.x = spec.x;
  me.y = spec.y + spec.h;
  me.st = 0;
  me.vx = 0;
  me.vy = 0;
  me.hv = 0;
  w.cue("back");
}

function gapAhead(me, spec, dir, from, skip) {
  let gap = Infinity;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type === DOG || b.type === LIFT || b === skip) continue;
    if (b.y >= me.y - EPS || b.y + b.h <= me.y - spec.h + EPS) continue;
    const g = dir > 0 ? b.x - from : from - (b.x + b.w);
    if (g > -2 * EPS) gap = Math.min(gap, Math.max(0, g));
  }
  return gap;
}

function room(me, spec, dir, rear, want, w, L) {
  const face = dir > 0 ? me.x + spec.w : me.x;
  let free = Math.min(want, gapAhead(me, spec, dir, face + dir * rear));
  if (dir > 0) free = Math.min(free, Math.max(0, L.w - (me.x + spec.w)));
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type !== DOG || b.e.dd || b.e.parent === me.id || carries(b.e, me.id, w)) continue;
    if (b.y + b.h <= me.y - spec.h + 0.3 || b.y >= me.y - 0.3) continue;
    const near = dir > 0 ? b.x - face : face - (b.x + b.w);
    if (near < -DOG_W || near > free) continue;
    const far = gapAhead(me, spec, dir, dir > 0 ? b.x + b.w : b.x);
    free = Math.min(free, Math.max(0, near + far));
  }
  return free;
}

function footing(me, spec) {
  let held = 0;
  let mid = 0;
  let ice = false;
  let belt = 0;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type === DOG || b.type === LIFT || b.type === LETTER || Math.abs(b.y - me.y) > EPS) continue;
    const a = Math.max(me.x, b.x);
    const z = Math.min(me.x + spec.w, b.x + b.w);
    if (z - a <= 0) continue;
    held += z - a;
    mid += ((a + z) / 2) * (z - a);
    if (b.s && b.s.ice) ice = true;
    if (b.s && b.s.belt) belt = b.s.belt;
  }
  under.held = held;
  under.mid = held > 0 ? mid / held : me.x + spec.w / 2;
  under.ice = ice;
  under.belt = belt;
}

const under = { held: 0, mid: 0, ice: false, belt: 0 };

function fall(me, spec, w, L) {
  me.hv++;
  if (me.hv <= PUSH.TEETER) {
    me.x += (me.tx - me.x) / (PUSH.TEETER - me.hv + 1);
    return;
  }
  me.x = me.tx;
  me.vy = Math.min(PHYS.MAX_FALL, me.vy + 75 * L.grav * DT);
  let best = Infinity;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type === DOG || b.type === LIFT) continue;
    if (Math.min(me.x + spec.w, b.x + b.w) - Math.max(me.x, b.x) <= EPS) continue;
    if (b.y >= me.y - EPS && b.y < best) best = b.y;
  }
  me.y += me.vy * DT;
  if (me.y > L.h + 3) return home(me, spec, w);
  if (me.y < best) return;
  me.y = best;
  me.vy = 0;
  me.vx = 0;
  me.hv = 0;
  me.st = 0;
  w.cue("drop");
  if (spec.home && best > spec.y + spec.h + EPS) home(me, spec, w);
}

export function tickCrate(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.crates[me.i];
  if (!spec || frozen(w.data, w.tick)) return;
  gather(me, w, L, 0, 0, false);
  if (me.st === 3) return fall(me, spec, w, L);
  const { right, left } = musters(me, w);
  const net = right - left;
  const want = net >= spec.weight ? 1 : -net >= spec.weight ? 2 : 0;
  if (want !== me.st) me.hv = 0;
  me.st = want;
  footing(me, spec);
  let goal = 0;
  if (want) {
    if (me.hv < PUSH.HEAVE) {
      me.hv++;
      if (me.hv === PUSH.HEAVE) w.cue("heave");
    }
    if (me.hv >= PUSH.HEAVE) goal = (want === 1 ? 1 : -1) * (PUSH.SPEED + PUSH.BONUS * (Math.abs(net) - spec.weight));
  }
  me.vx = toward(me.vx, goal, (goal ? PUSH.ACCEL : under.ice ? PUSH.ICE_BRAKE : PUSH.BRAKE) * DT);
  const dx = (me.vx + under.belt) * DT;
  if (dx !== 0) {
    const dir = dx > 0 ? 1 : -1;
    const free = room(me, spec, dir, dir > 0 ? queue.left : queue.right, Math.abs(dx), w, L);
    me.x = Math.max(0, me.x + dir * free);
    if (free < Math.abs(dx) - EPS / 8) me.vx = 0;
    footing(me, spec);
  }
  if (under.held >= 0.5) return;
  me.st = 3;
  me.hv = 0;
  me.vy = 0;
  me.vx = 0;
  me.tx = me.x + (under.mid < me.x + spec.w / 2 ? 1 : -1) * under.held;
}

const DRIFT = 2.4;
const SWING = 4.2;

export function tickPan(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.scales[me.i];
  if (!spec || frozen(w.data, w.tick)) return;
  let other = null;
  for (const p of w.all("pan")) if (p.i === me.i && p.s !== me.s) other = p;
  if (!other) return;
  if (me.s) {
    me.y = 2 * spec.y - other.y;
    return;
  }
  const net = load(me.id, w) - load(other.id, w) + spec.bias;
  const d = me.y - spec.y;
  const goal = net === 0 ? Math.max(-1, Math.min(1, -d * 1.5)) : Math.max(-SWING, Math.min(SWING, net * DRIFT));
  me.vy = toward(me.vy, goal, 12 * DT);
  const next = Math.max(-spec.reach, Math.min(spec.reach, d + me.vy * DT));
  if (Math.abs(next) >= spec.reach) me.vy = 0;
  me.y = spec.y + next;
}

export function tickRaft(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.rafts[me.i];
  if (!spec || frozen(w.data, w.tick)) return;
  const n = load(me.id, w);
  const goal = spec.y + (n > spec.hold ? spec.sink : n * 0.12);
  me.y = toward(me.y, goal, (goal > me.y ? 1.5 : 1.3) * DT);
}

export function tickCrumb(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.crumbs[me.i];
  if (!spec || frozen(w.data, w.tick)) return;
  if (me.st === 0) {
    for (const d of w.all("dog")) {
      if (d.in || d.dd || !d.gr) continue;
      abs(d, w);
      const { half } = shape(d);
      if (Math.abs(at.y - spec.y) > 0.05 || at.x + half <= spec.x || at.x - half >= spec.x + spec.w) continue;
      me.st = 1;
      me.t = w.tick + 33;
      return;
    }
    return;
  }
  if (w.tick < me.t) return;
  if (me.st === 1) {
    me.st = 2;
    me.t = w.tick + 150;
    w.cue("crumble");
    return;
  }
  for (const d of w.all("dog")) {
    abs(d, w);
    const { half, tall } = shape(d);
    if (at.x + half > spec.x && at.x - half < spec.x + spec.w && at.y > spec.y && at.y - tall < spec.y + spec.h) return;
  }
  me.st = 0;
}

const prey = { x: 0, y: 0, dist: Infinity };

function nearest(me, w, keep) {
  prey.dist = Infinity;
  for (const d of w.all("dog")) {
    if (d.in || d.dd) continue;
    abs(d, w);
    const y = at.y - DOG_H / 2;
    if (keep && !keep(at.x, y, d, me)) continue;
    const dx = at.x - me.x;
    const dy = y - me.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist >= prey.dist) continue;
    prey.dist = dist;
    prey.x = at.x;
    prey.y = y;
  }
  return prey.dist < Infinity;
}

function watchers(me, w, L, far, high) {
  let n = 0;
  for (const d of w.all("dog")) {
    if (d.in || d.dd) continue;
    abs(d, w);
    if (sees(L, at.x, at.y, d.l, me.x, me.y, far, high)) n++;
  }
  return n;
}

const HAUNT = 16;
const turned = (x, y, d, me) => (d.l ? me.x > x : me.x < x);

function starer(me, w, L, far, high, near) {
  let got = null;
  let best = Infinity;
  for (const d of w.all("dog")) {
    if (d.in || d.dd) continue;
    abs(d, w);
    const off = Math.abs(at.x - me.x);
    if (off < near || !sees(L, at.x, at.y, d.l, me.x, me.y, far, high)) continue;
    const rank = d.id === me.who ? -1 : off;
    if (rank >= best) continue;
    best = rank;
    got = d;
  }
  if (got) me.who = got.id;
  return got !== null;
}

const chosen = (x, y, d, me) => d.id === me.who;

function go(me, x, y, speed) {
  const dx = x - me.x;
  const dy = y - me.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 0.02) return;
  const step = Math.min(dist, Math.abs(speed) * DT) * (speed < 0 ? -1 : 1);
  me.x += (dx / dist) * step;
  me.y += (dy / dist) * step;
  if (Math.abs(dx) > 0.2) me.l = dx < 0 ? 1 : 0;
}

function asleep(me, w, spec) {
  if (!spec.from || Math.abs(me.x - spec.x) + Math.abs(me.y - spec.y) > 0.1) return false;
  for (const d of w.all("dog")) {
    if (d.in || d.dd) continue;
    abs(d, w);
    if (at.x > spec.from) return false;
  }
  return true;
}

function shy(me, w, L, spec, n) {
  if (asleep(me, w, spec) || !nearest(me, w)) return;
  if (watchers(me, w, L, 11, 6) > 0) {
    me.t = Math.max(-60, Math.min(0, me.t) - 1);
    me.st = 1;
    const close = prey.dist < 1.8;
    me.sp = toward(me.sp, close ? -4 : me.t < -14 && prey.dist < 10 ? -2.6 : 0, (close ? 60 : 26) * DT);
    go(me, prey.x, prey.y, me.sp);
    me.l = prey.x < me.x ? 1 : 0;
    return;
  }
  if (!nearest(me, w, turned) || prey.dist > HAUNT) nearest(me, w);
  me.t++;
  me.st = 0;
  me.sp = toward(Math.max(0, me.sp), Math.min(6, 3.4 + Math.min(n, 6) * 0.2 + Math.max(0, me.t) * 0.012), 3 * DT);
  go(me, prey.x, prey.y - (me.i % 3) * Math.min(1.3, prey.dist * 0.12), me.sp);
}

function grumpy(me, w, L, spec) {
  const hx = me.x - spec.x;
  const hy = me.y - spec.y;
  const reach = spec.reach || 16;
  if (me.st === 2 && hx * hx + hy * hy > reach * reach) {
    me.st = 0;
    me.t = -90;
  }
  if (me.t < 0) me.t++;
  else if (starer(me, w, L, 10, 5, me.st === 2 ? 0.5 : 1.5)) {
    if (me.st === 0) {
      me.sp = -1.6;
      w.cue("wake");
    }
    me.st = 2;
    me.t = 15;
  } else if (me.t > 0) me.t--;
  else me.st = 0;
  if (me.st === 2 && nearest(me, w, chosen)) {
    me.sp = toward(me.sp, 6.2, 9 * DT);
    go(me, prey.x, prey.y, me.sp);
    return;
  }
  me.sp = toward(me.sp, 2, 20 * DT);
  go(me, spec.x, spec.y, me.sp);
}

const lights = [];
const MERCY = 0.8;

function shine(w, L) {
  lights.length = 0;
  for (const l of w.all("lantern")) {
    abs(l, w);
    lights.push(at.x, at.y, LIGHT);
  }
  for (const l of w.all("lamp")) {
    const s = L.lamps[l.i];
    if (s && l.on) lights.push(s.x, s.y - 2.5, s.r);
  }
}

function dark(x, y) {
  for (let i = 0; i < lights.length; i += 3) {
    const dx = lights[i] - x;
    const dy = lights[i + 1] - y;
    const r = lights[i + 2] + MERCY;
    if (dx * dx + dy * dy < r * r) return false;
  }
  return true;
}

function moth(me, w, L, spec) {
  if (asleep(me, w, spec)) return;
  shine(w, L);
  const turn = w.tick * 0.011 * (me.i % 2 ? 1 : -1) + me.i * 2.1;
  if (nearest(me, w, dark)) {
    me.st = 2;
    me.sp = toward(me.sp, 4.6, 6 * DT);
    go(me, prey.x + w.kit.cos(turn) * Math.min(1.2, prey.dist * 0.25), prey.y + w.kit.sin(turn) * Math.min(1.2, prey.dist * 0.25), me.sp);
  } else if (nearest(me, w)) {
    me.st = 0;
    me.sp = toward(me.sp, 4.6, 6 * DT);
    const r = LIGHT + 1.6 + (me.i % 3) * 0.7;
    go(me, prey.x + w.kit.cos(turn) * r, prey.y - Math.abs(w.kit.sin(turn)) * r * 0.8 + 1, me.sp);
  }
  for (let i = 0; i < lights.length; i += 3) {
    const dx = me.x - lights[i];
    const dy = me.y - lights[i + 1];
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const edge = lights[i + 2] + MERCY + 0.5;
    if (dist >= edge) continue;
    const push = Math.min(edge - dist, 9 * DT);
    me.x += (dx / dist) * push;
    me.y += (dy / dist) * push;
  }
}

const trails = new WeakMap();

function echo(me, w, spec) {
  let worlds = trails.get(w);
  if (!worlds || worlds.size > 48) {
    worlds = new Map();
    trails.set(w, worlds);
  }
  let trail = worlds.get(me.id);
  if (!trail) {
    trail = { path: [], x: 0, y: 0, rest: 0, gone: 0 };
    worlds.set(me.id, trail);
  }
  let lead = null;
  let k = 0;
  for (const d of w.all("dog")) if (k++ === me.i) lead = d;
  if (!lead || lead.dd) return;
  const path = trail.path;
  if (!lead.in) {
    trail.gone = 0;
    abs(lead, w);
    if (!path.length && me.st === 0) {
      path.push(at.x, at.y - DOG_H / 2, lead.l);
      trail.rest = 8;
    }
    const moved = Math.abs(trail.x - at.x) + Math.abs(trail.y - at.y) > 0.01;
    trail.x = at.x;
    trail.y = at.y;
    trail.rest = moved ? 0 : trail.rest + 1;
    if (path.length === 3 && me.st === 0) {
      if (Math.abs(at.x - path[0]) > 1) path.push(at.x, at.y - DOG_H / 2, lead.l);
    } else if (spec.hunt || trail.rest < 8) path.push(at.x, at.y - DOG_H / 2, lead.l);
  } else if (!path.length) me.st = 0;
  else trail.gone += 3;
  const lag = Math.round((spec.lag || 2.2) * TICK) * 3;
  if (!path.length || path.length + trail.gone <= lag) {
    if (me.st === 0 && path.length > 3) go(me, path[0], path[1] + 0.3, 6);
    return;
  }
  me.st = 1;
  const next = path.splice(0, 3);
  me.x = next[0];
  me.y = next[1] + 0.3;
  me.l = next[2];
}

function big(me, w, L, spec) {
  let mid = 0;
  let out = 0;
  let front = Infinity;
  let eyes = 0;
  for (const d of w.all("dog")) {
    if (d.in || d.dd) continue;
    abs(d, w);
    mid += at.y;
    out++;
    front = Math.min(front, at.x);
    if (d.l ? at.x > me.x : at.x < me.x) eyes++;
  }
  if (!out || clockOf(w.data, w.tick) < (spec.wait || 2) * TICK) return;
  const calm = Math.min(1, eyes / Math.ceil(out / 2));
  const all = eyes >= out - (out > 3 ? 1 : 0);
  const gap = front - me.x;
  const fast = spec.fast || 4.4;
  me.t = calm >= 1 && all ? me.t + 1 : 0;
  const flee = me.t > 50 && gap < 11;
  const goal = flee ? -2.8 : calm >= 1 ? 0.5 : fast - (fast - 1.6) * calm + (gap > 16 ? 1.6 : 0);
  me.st = calm >= 1 ? 1 : calm > 0 ? 0 : 2;
  me.sp = toward(me.sp, goal, (goal < me.sp ? 9 : 3) * DT);
  me.x += me.sp * DT;
  me.y = toward(me.y, mid / out - 2.4, 1.5 * DT);
  me.l = flee ? 1 : 0;
}

export function tickGhost(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.ghosts[me.i];
  if (!spec || frozen(w.data, w.tick)) return;
  const n = w.data.n || 1;
  if (me.g === SHY) shy(me, w, L, spec, n);
  else if (me.g === GRUMPY) grumpy(me, w, L, spec);
  else if (me.g === MOTH) moth(me, w, L, spec);
  else if (me.g === ECHO) echo(me, w, spec);
  else if (me.g === BIG) big(me, w, L, spec);
}

export function tickBomb(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.bombs[me.i];
  if (!spec || frozen(w.data, w.tick)) return;
  if (me.st === 1) {
    if (w.tick < me.fu + 40) return;
    abs(me, w);
    me.x = at.x;
    me.y = at.y;
    me.parent = null;
    blow(me, w, L);
  } else if (me.st === 2 && w.tick >= me.fu) blow(me, w, L);
  else if (me.st === 3 && w.tick >= me.fu + BOMB.BACK * TICK) {
    let left = false;
    for (const c of w.all("wall")) if (!c.br) left = true;
    me.st = left ? 0 : 4;
    me.hm = 0;
    me.x = spec.x;
    me.y = spec.y;
  }
}

function blow(me, w, L) {
  me.st = 3;
  me.fu = w.tick;
  for (const c of w.all("wall")) {
    const m = L.walls[c.i];
    if (!m || c.br) continue;
    const dx = Math.max(m.x - me.x, me.x - (m.x + m.w), 0);
    const dy = Math.max(m.y - me.y, me.y - (m.y + m.h), 0);
    if (dx * dx + dy * dy < 4) c.br = 1;
  }
  w.cue("blast");
}

export function tickCannon(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.barrels[me.i];
  if (!spec || frozen(w.data, w.tick)) return;
  if (me.go) {
    if (!me.hot && w.tick >= me.go - 2) for (const d of w.all("dog")) if (d.br === me.i + 1) me.hot = 1;
    if (w.tick > me.go + 8 * BARREL.NEXT + 30) me.go = 0;
    return;
  }
  let n = 0;
  let all = 0;
  for (const d of w.all("dog")) {
    if (d.in || d.dd || d.nw) continue;
    all++;
    if (d.br === me.i + 1) n++;
  }
  if (!n || n < Math.min(me.hot ? 1 : spec.need, all)) return;
  me.go = w.tick + BARREL.SOON;
  w.cue("plant");
}

function stacked(w, spec) {
  let below = null;
  for (let k = 0; k < spec.order.length; k++) {
    let d = null;
    for (const q of w.all("dog")) if (q.s === spec.order[k]) d = q;
    if (!d || d.in || d.dd || d.a > 1) return false;
    if (below) {
      if (d.parent !== below.id) return false;
    } else {
      abs(d, w);
      if (Math.abs(at.x - spec.x) > 2 || Math.abs(at.y - spec.y) > 0.4) return false;
    }
    below = d;
  }
  return true;
}

export function tickTotem(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.totems[me.i];
  if (!spec || me.ok || frozen(w.data, w.tick)) return;
  me.t = stacked(w, spec) ? me.t + 1 : 0;
  if (me.t < 24) return;
  me.ok = 1;
  w.cue("word");
}

export function tickSkip(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.skips[me.i];
  if (!spec || me.n >= spec.need || frozen(w.data, w.tick)) return;
  let ready = true;
  let inside = true;
  let down = false;
  let any = false;
  for (const d of w.all("dog")) {
    if (d.in || d.dd || d.nw) continue;
    any = true;
    abs(d, w);
    if (at.x < spec.x0 || at.x > spec.x1 || at.y > spec.y + 0.5) inside = false;
    if (!d.gr || d.zp) ready = false;
    if (d.zp && d.zp > w.tick) down = true;
  }
  if (!me.t0) {
    me.t = any && inside && ready ? me.t + 1 : 0;
    if (me.t < SKIP.AGAIN / 2) return;
    me.t = 0;
    me.n = 0;
    me.t0 = w.tick + SKIP.READY;
    return;
  }
  if (w.tick < me.t0 + PASSES[me.n] + SKIP.LATE) return;
  if (down || !inside) {
    me.t0 = 0;
    me.n = 0;
    me.t = -SKIP.AGAIN / 2;
    w.cue("drop");
    return;
  }
  me.n++;
  w.cue(me.n >= spec.need ? "word" : "letter");
}

const cloth = { x: 0, y: 0, w: 0, h: 0 };

const meets = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function blocked(L, x, y, bw, gap) {
  for (const s of L.solids) {
    if (x < s.x + s.w && x + bw > s.x && y + gap < s.y + s.h && y + 0.75 - gap > s.y) return true;
    if (x + bw / 2 - 3.6 < s.x + s.w && x + bw / 2 + 3.6 > s.x && y - 14 + gap < s.y + s.h && y - 5 > s.y) return true;
  }
  return false;
}

export function tickBalloon(me, w) {
  const L = levelOf(w.data);
  const spec = L && L.balloon;
  if (!spec || frozen(w.data, w.tick)) return;
  if (me.st) {
    if (w.tick < me.t) return;
    me.st = 0;
    me.t = 0;
    me.x = spec.x;
    me.y = spec.y;
    me.vx = 0;
    me.vy = 0;
    w.cue("back");
    return;
  }
  const mid = me.x + spec.w / 2;
  let n = 0;
  let sum = 0;
  let hot = 0;
  for (const d of w.all("dog")) {
    if (d.in || d.dd || (d.parent !== me.id && !carries(d, me.id, w))) continue;
    abs(d, w);
    const off = at.x - mid;
    n++;
    sum += off;
    if (d.parent === me.id && Math.abs(off) < BALLOON.BURNER) hot = 1;
  }
  me.hot = hot;
  const lean = n ? Math.max(-1, Math.min(1, sum / n / (spec.w / 2 - 0.75))) : 0;
  me.vx = toward(me.vx, Math.abs(lean) < 0.12 ? 0 : lean * BALLOON.SIDE, BALLOON.PULL * DT);
  const away = Math.abs(me.x - spec.x) + Math.abs(me.y - spec.y) > 0.5;
  me.vy = toward(me.vy, hot ? -BALLOON.RISE : n || away ? BALLOON.SINK : 0, 3 * DT);
  if (me.vx && blocked(L, me.x + me.vx * DT, me.y, spec.w, 0.02)) me.vx = 0;
  me.x = Math.max(0, Math.min(L.w - spec.w, me.x + me.vx * DT));
  if (me.vy < 0 && me.y < BALLOON.HIGH) me.vy = 0;
  if (me.vy && blocked(L, me.x, me.y + me.vy * DT, spec.w, 0)) me.vy = 0;
  me.y += me.vy * DT;
  me.t = n || !away ? 0 : me.t + 1;
  cloth.x = me.x + spec.w / 2 - 4;
  cloth.y = me.y - 14;
  cloth.w = 8;
  cloth.h = 9;
  let pops = me.t > BALLOON.BACK * 2 || me.y > L.h + 2;
  for (const s of L.spikes) if (meets(cloth, s)) pops = true;
  if (!pops) return;
  me.st = 1;
  me.hot = 0;
  me.t = w.tick + BALLOON.BACK;
  w.cue("blast");
}
