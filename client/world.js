import { buildLevel, DOG_W, DOG_H, CAUSES, PHYS } from "./levels.js";

export const TICK = PHYS.TICK;
const DT = 1 / TICK;
const { SPEED, ACCEL, AIR_ACCEL, FRICTION, GRAVITY, FALL_GRAVITY, JUMP_SPEED, SPRING_SPEED, MAX_FALL, COYOTE, EPS } = PHYS;
export const PUSH_SPEED = 3.2;
const BUFFER = 7;
const HALF = DOG_W / 2;
const ROW = 0.75;
const LINK = 4;
const TOUCH = 0.6;
const HOLD = 60;
export { PHYS };
export const GHOST = { speed: 3, look: 11, high: 4.5, size: 1.2 };

export const ANIM = { idle: 0, walk: 1, jump: 2, fall: 3, push: 4 };

const SOLID = 0;
const DOG = 1;
const CRATE = 2;
const GATE = 3;
const LIFT = 4;

const levels = new Map();

export function levelOf(data) {
  if (!data || typeof data.lv !== "number") return null;
  const key = data.lv * 16 + data.n;
  let L = levels.get(key);
  if (!L) {
    L = buildLevel(data.lv, data.n);
    levels.set(key, L);
  }
  return L;
}

export function liftAt(m, tick, out) {
  const path = m.path;
  const legs = path.length - 1;
  const frames = m.period * TICK;
  const t = ((tick % frames) / frames) * legs;
  const i = Math.floor(t);
  const f = t - i;
  const a = path[i];
  const b = path[Math.min(i + 1, legs)];
  const s = f * f * (3 - 2 * f);
  out.x = m.x + a[0] + (b[0] - a[0]) * s;
  out.y = m.y + a[1] + (b[1] - a[1]) * s;
  return out;
}

let AX = 0;
let AY = 0;

const chain = [];

function abs(e, w) {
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
  AX = x;
  AY = y;
}

function carries(e, id, w) {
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

export function inCycle(e, get) {
  let p = e.parent;
  for (let d = 0; p !== null && p !== undefined && d < 16; d++) {
    if (p === e.id) return true;
    const q = get(p);
    if (!q) return false;
    p = q.parent;
  }
  return false;
}

function hit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function plateCount(p, bodies, count) {
  let n = 0;
  for (let i = 0; i < count; i++) {
    const b = bodies[i];
    if (b.x + b.w > p.x + 0.1 && b.x < p.x + p.w - 0.1 && Math.abs(b.y + b.h - p.y) < 0.3) n += 1;
  }
  return n;
}

const groupOk = [];

export function gatesOpen(L, bodies, count, out) {
  for (let g = 0; g < L.gates.length; g++) out[g] = 0;
  for (let g = 0; g < L.gates.length; g++) {
    for (let k = 0; k < 4; k++) groupOk[k] = -1;
    for (const p of L.plates) {
      if (p.gate !== g) continue;
      const k = p.group || 0;
      const ok = plateCount(p, bodies, count) >= p.need;
      groupOk[k] = groupOk[k] === -1 ? (ok ? 1 : 0) : groupOk[k] && ok ? 1 : 0;
    }
    for (let k = 0; k < 4; k++) if (groupOk[k] === 1) out[g] = 1;
  }
  return out;
}

export function sees(L, dx, dy, left, gx, gy) {
  const ey = dy - 1.05;
  const ddx = gx - dx;
  if (left ? ddx > 0.2 : ddx < -0.2) return false;
  if (Math.abs(ddx) > GHOST.look || Math.abs(gy - ey) > GHOST.high) return false;
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const px = dx + ddx * t;
    const py = ey + (gy - ey) * t;
    for (const s of L.solids) if (px > s.x && px < s.x + s.w && py > s.y && py < s.y + s.h) return false;
  }
  return true;
}

export function napAt(L, x, y) {
  for (const z of L.naps) if (x > z.x && x < z.x + z.w && y > z.y - 8 && y < z.y + 0.5) return true;
  return false;
}

const pool = [];
const boxes = [];
let boxCount = 0;
const bodies = [];
let bodyCount = 0;
const open = [];
const hurt = { x: 0, y: 0, w: 0, h: 0 };
const feet = { x: 0, y: 0, w: 0, h: 0 };
const probe = { x: 0, y: 0, w: 0, h: 0 };
const spot = { x: 0, y: 0 };

function box(type, x, y, w, h, e) {
  let b = pool[boxCount];
  if (!b) {
    b = { type: 0, x: 0, y: 0, w: 0, h: 0, e: null, rider: false, inside: false };
    pool[boxCount] = b;
  }
  b.type = type;
  b.x = x;
  b.y = y;
  b.w = w;
  b.h = h;
  b.e = e;
  b.rider = false;
  b.inside = false;
  boxes[boxCount++] = b;
  return b;
}

function body(x, y, w, h) {
  let b = bodies[bodyCount];
  if (!b) {
    b = { x: 0, y: 0, w: 0, h: 0 };
    bodies[bodyCount] = b;
  }
  b.x = x;
  b.y = y;
  b.w = w;
  b.h = h;
  bodyCount++;
}

function gather(me, w, L, x, y) {
  boxCount = 0;
  bodyCount = 0;
  for (const s of L.solids) box(SOLID, s.x, s.y, s.w, s.h, null);
  for (const d of w.all("dog")) {
    if (d.in) continue;
    abs(d, w);
    if (d.id === me.id) {
      body(AX - HALF, AY - DOG_H, DOG_W, DOG_H);
      continue;
    }
    body(AX - HALF, AY - DOG_H, DOG_W, DOG_H);
    const b = box(DOG, AX - HALF, AY - DOG_H, DOG_W, DOG_H, d);
    b.rider = carries(d, me.id, w);
  }
  for (const c of w.all("crate")) {
    const spec = L.crates[c.i];
    if (!spec) continue;
    body(c.x, c.y - spec.h, spec.w, spec.h);
    const b = box(CRATE, c.x, c.y - spec.h, spec.w, spec.h, c);
    b.rider = carries(c, me.id, w);
  }
  gatesOpen(L, bodies, bodyCount, open);
  for (let g = 0; g < L.gates.length; g++) {
    if (open[g]) continue;
    const s = L.gates[g];
    box(GATE, s.x, s.y, s.w, s.h, null);
  }
  for (const l of w.all("lift")) {
    const m = L.movers[l.i];
    if (m) box(LIFT, l.x, l.y, m.w, m.h, l);
  }
  for (let i = 0; i < boxCount; i++) {
    const b = boxes[i];
    if (b.type !== DOG && b.type !== CRATE) continue;
    const ox = Math.min(x + HALF, b.x + b.w) - Math.max(x - HALF, b.x);
    const oy = Math.min(y, b.y + b.h) - Math.max(y - DOG_H, b.y);
    if (ox > Math.min(HALF, b.w / 2) && oy > 0.5) b.inside = true;
  }
}

function helpersBehind(me, dir, y, x, weight, link) {
  const want = dir > 0 ? 1 : 2;
  let back = dir > 0 ? x - HALF : x + HALF;
  let n = 0;
  while (n < weight - 1) {
    let near = null;
    let best = Infinity;
    for (let i = 0; i < boxCount; i++) {
      const b = boxes[i];
      if (b.type !== DOG || b.rider || b.e.ps !== want) continue;
      if (Math.abs(b.y + b.h - y) > ROW) continue;
      const gap = dir > 0 ? back - (b.x + b.w) : b.x - back;
      if (gap < -0.6 || gap > link || gap >= best) continue;
      near = b;
      best = gap;
    }
    if (!near) break;
    back = dir > 0 ? near.x : near.x + near.w;
    n++;
  }
  return n;
}

function supportOf(cx, cy, cw, self) {
  let held = 0;
  for (let i = 0; i < boxCount; i++) {
    const b = boxes[i];
    if (b.e === self || b.type === DOG || b.type === LIFT) continue;
    if (Math.abs(b.y - cy) > EPS) continue;
    const o = Math.min(cx + cw, b.x + b.w) - Math.max(cx, b.x);
    if (o > 0) held += o;
  }
  return held;
}

function drop(c, spec, dir, w, L) {
  const held = supportOf(c.x, c.y, spec.w, c);
  if (held >= 0.5) return false;
  if (held > 0) c.x += dir * held;
  let best = Infinity;
  for (let i = 0; i < boxCount; i++) {
    const b = boxes[i];
    if (b.e === c || b.type === DOG || b.type === LIFT) continue;
    if (Math.min(c.x + spec.w, b.x + b.w) - Math.max(c.x, b.x) <= EPS) continue;
    if (b.y >= c.y - EPS && b.y < best) best = b.y;
  }
  if (best === Infinity || best > L.h || (spec.home && best > spec.y + spec.h + EPS)) {
    c.x = spec.x;
    c.y = spec.y + spec.h;
  } else c.y = best;
  w.cue("drop");
  return true;
}

function unparentChildren(me, w) {
  for (const kind of ["dog", "crate"]) {
    for (const e of w.all(kind)) {
      if (e.parent !== me.id) continue;
      abs(e, w);
      e.parent = null;
      e.x = AX;
      e.y = AY;
    }
  }
}

function die(me, w, x, y, cause) {
  unparentChildren(me, w);
  me.parent = null;
  me.x = x;
  me.y = y;
  me.vx = 0;
  me.vy = 0;
  me.ps = 0;
  me.gr = 0;
  me.co = 0;
  me.bu = 0;
  me.dd = 1 + CAUSES.indexOf(cause);
  me.a = ANIM.fall;
  w.cue(`die_${cause}`);
}

function moveGhosts(me, w, L, x, y) {
  for (const gh of w.all("ghost")) {
    let watched = false;
    let best = Infinity;
    let nearest = null;
    for (const d of w.all("dog")) {
      if (d.in || d.dd) continue;
      let dx = x;
      let dy = y;
      if (d.id !== me.id) {
        abs(d, w);
        dx = AX;
        dy = AY;
      }
      if (!watched && sees(L, dx, dy, d.l, gh.x, gh.y)) watched = true;
      const ox = dx - gh.x;
      const oy = dy - 0.75 - gh.y;
      const dist = Math.sqrt(ox * ox + oy * oy);
      if (dist < best - 1e-9 || (Math.abs(dist - best) <= 1e-9 && nearest !== null && d.id < nearest)) {
        best = dist;
        nearest = d.id;
      }
    }
    if (watched || nearest !== me.id || best < 0.05) continue;
    const step = Math.min(best, GHOST.speed * DT);
    gh.x += ((x - gh.x) / best) * step;
    gh.y += ((y - 0.75 - gh.y) / best) * step;
  }
}

function caught(w) {
  for (const gh of w.all("ghost")) {
    probe.x = gh.x - GHOST.size / 2;
    probe.y = gh.y - GHOST.size / 2;
    probe.w = GHOST.size;
    probe.h = GHOST.size;
    if (hit(hurt, probe)) return true;
  }
  return false;
}

function onSpring(L, x, y) {
  for (const s of L.springs) {
    if (Math.min(x + HALF, s.x + s.w) - Math.max(x - HALF, s.x) < 0.5) continue;
    if (Math.abs(y - (s.y + s.h)) < 0.35) return true;
  }
  return false;
}

export function spawnSpot(L, slot) {
  const at = L.spots[slot % L.spots.length];
  spot.x = at.x;
  spot.y = at.y;
  return spot;
}

function resetDog(me, w, L, run) {
  const at = L.spots[(me.c || 0) % L.spots.length];
  me.parent = null;
  me.x = at.x;
  me.y = at.y;
  me.vx = 0;
  me.vy = 0;
  me.gr = 0;
  me.co = 0;
  me.bu = 0;
  me.bo = 0;
  me.ps = 0;
  me.in = 0;
  me.dd = 0;
  me.l = 0;
  me.a = ANIM.idle;
  me.rs = run;
  w.cue("back");
}

function unstick(x, y) {
  let push = 0;
  for (let i = 0; i < boxCount; i++) {
    const b = boxes[i];
    if (b.type !== SOLID) continue;
    const ox = Math.min(x + push + HALF, b.x + b.w) - Math.max(x + push - HALF, b.x);
    const oy = Math.min(y - EPS, b.y + b.h) - Math.max(y - DOG_H + EPS, b.y);
    if (ox <= EPS || oy <= EPS) continue;
    const left = b.x - (x + push + HALF);
    const right = b.x + b.w - (x + push - HALF);
    push += Math.abs(left) < Math.abs(right) ? left - EPS : right + EPS;
  }
  return push;
}

function stepDog(me, input, w) {
  const L = levelOf(w.data);
  if (!L) return;
  me.tk = (me.tk + 1) & 255;
  const D = w.data;
  if (typeof D.run === "number" && me.rs !== D.run && w.tick >= D.at) {
    resetDog(me, w, L, D.run);
    return;
  }
  if (me.dd) return;
  const move = typeof input.move === "number" ? (input.move > 0.3 ? 1 : input.move < -0.3 ? -1 : 0) : 0;
  if (me.in) {
    if (move === 0) me.ex = 0;
    else if (!me.ex && L.door) {
      me.in = 0;
      me.x = Math.max(HALF, Math.min(L.w - HALF, L.door.x + L.door.w / 2 + move * 1.4));
      me.y = L.door.y + L.door.h;
      me.vx = 0;
      me.vy = 0;
      me.gr = 1;
      me.l = move < 0 ? 1 : 0;
      w.cue("out");
    }
    return;
  }
  const jump = input.jump === true;
  abs(me, w);
  let x = AX;
  let y = AY;
  gather(me, w, L, x, y);
  if (me.parent !== null && me.parent !== undefined) {
    const wall = unstick(x, y);
    if (wall !== 0 || x < HALF || x > L.w - HALF) {
      x = Math.max(HALF, Math.min(L.w - HALF, x + wall));
      me.parent = null;
      me.x = x;
      me.y = y;
      me.gr = 0;
      me.vx = 0;
      gather(me, w, L, x, y);
    }
  }
  for (let i = 0; i < boxCount; i++) {
    const b = boxes[i];
    if (b.type !== GATE) continue;
    const ox = Math.min(x + HALF, b.x + b.w) - Math.max(x - HALF, b.x);
    const oy = Math.min(y, b.y + b.h) - Math.max(y - DOG_H, b.y);
    if (ox > 0.3 && oy > 0.5) {
      die(me, w, x, y, "gate");
      return;
    }
  }

  const grounded = me.gr === 1;
  const target = move * SPEED;
  const accel = grounded ? (move === 0 ? FRICTION : ACCEL) : AIR_ACCEL;
  if (me.vx < target) me.vx = Math.min(target, me.vx + accel * DT);
  else if (me.vx > target) me.vx = Math.max(target, me.vx - accel * DT);
  if (move === 0 && Math.abs(me.vx) < 0.6) me.vx = 0;
  if (move < 0) me.l = 1;
  else if (move > 0) me.l = 0;

  const carrier = me.parent !== null && me.parent !== undefined ? w.get(me.parent) : null;
  const flying = carrier && carrier.kind === "dog" && (carrier.a === ANIM.jump || carrier.a === ANIM.fall);
  me.co = grounded && !flying ? COYOTE : flying ? 0 : Math.max(0, me.co - 1);
  if (jump && !me.jh) me.bu = BUFFER;
  else me.bu = Math.max(0, me.bu - 1);
  me.jh = jump ? 1 : 0;
  let jumped = false;
  if (me.bu > 0 && me.co > 0) {
    me.vy = -JUMP_SPEED;
    me.bu = 0;
    me.co = 0;
    me.bo = 0;
    jumped = true;
    w.cue("jump");
    if (napAt(L, x, y)) {
      die(me, w, x, y, "cat");
      return;
    }
  }
  if (!jump && !me.bo && me.vy < -JUMP_SPEED * 0.45) me.vy = -JUMP_SPEED * 0.45;
  const wasFalling = me.vy;
  me.vy = Math.min(MAX_FALL, me.vy + (me.vy > 0 ? FALL_GRAVITY : GRAVITY) * DT);

  me.ps = grounded && move !== 0 ? (move > 0 ? 1 : 2) : 0;
  let pushing = false;
  let dx = me.vx * DT;
  if (dx !== 0) {
    const dir = dx > 0 ? 1 : -1;
    const top = y - DOG_H + EPS;
    const bottom = y - EPS;
    let allow = Math.abs(dx);
    let pushed = null;
    for (let i = 0; i < boxCount; i++) {
      const b = boxes[i];
      if (b.type === LIFT || b.rider || b.inside) continue;
      if (b.y >= bottom || b.y + b.h <= top) continue;
      const gap = dir > 0 ? b.x - (x + HALF) : x - HALF - (b.x + b.w);
      if (gap < -0.6 || gap >= allow) continue;
      if (b.type === DOG || b.type === CRATE) pushing = move === dir;
      if (b.type === CRATE && move === dir && grounded && gap <= EPS) {
        const spec = L.crates[b.e.i];
        const link = b.e.mt && w.tick - b.e.mt <= HOLD ? LINK : TOUCH;
        if (spec && 1 + helpersBehind(me, dir, y, x, spec.weight, link) >= spec.weight) {
          pushed = b;
          continue;
        }
      }
      allow = Math.max(0, gap);
    }
    for (let i = 0; i < boxCount; i++) {
      const r = boxes[i];
      if (!r.rider || r.type !== DOG) continue;
      for (let j = 0; j < boxCount; j++) {
        const b = boxes[j];
        if (b.type !== SOLID && b.type !== GATE) continue;
        if (b.y >= r.y + r.h - EPS || b.y + b.h <= r.y + EPS) continue;
        const gap = dir > 0 ? b.x - (r.x + r.w) : r.x - (b.x + b.w);
        if (gap < -0.6 || gap >= allow) continue;
        allow = Math.max(0, gap);
      }
    }
    if (pushed) {
      const step = Math.min(allow, PUSH_SPEED * DT);
      const nx = pushed.x + dir * step;
      let free = step > 0;
      for (let i = 0; i < boxCount && free; i++) {
        const o = boxes[i];
        if (o === pushed || o.type === LIFT || o.type === GATE || o.rider || o.e && carries(o.e, pushed.e.id, w)) continue;
        if (o.type === DOG && o.e === me) continue;
        if (nx < o.x + o.w - EPS && nx + pushed.w > o.x + EPS && pushed.y + EPS < o.y + o.h && pushed.y + pushed.h - EPS > o.y) free = false;
      }
      for (let g = 0; g < L.gates.length && free; g++) {
        const o = L.gates[g];
        if (nx < o.x + o.w - EPS && nx + pushed.w > o.x + EPS) free = false;
      }
      if (free) {
        const c = pushed.e;
        c.x += dir * step;
        c.mt = w.tick;
        pushed.x = c.x;
        drop(c, L.crates[c.i], dir, w, L);
        allow = step;
      } else allow = 0;
    }
    dx = dir * allow;
    if (allow < Math.abs(me.vx * DT) - EPS) me.vx = dir * allow / DT;
  }
  x = Math.max(HALF, Math.min(L.w - HALF, x + dx));

  let dy = me.vy * DT;
  let base = null;
  me.gr = 0;
  feet.x = x - HALF + EPS;
  feet.w = DOG_W - 2 * EPS;
  if (dy >= 0) {
    let best = Infinity;
    for (let i = 0; i < boxCount; i++) {
      const b = boxes[i];
      if (b.rider || b.inside || feet.x >= b.x + b.w || feet.x + feet.w <= b.x) continue;
      if (b.y >= y - EPS && b.y <= y + dy + EPS && b.y < best) {
        best = b.y;
        base = b;
      }
    }
    if (base) {
      dy = base.y - y;
      me.vy = 0;
      me.gr = 1;
    }
  } else {
    const head = y - DOG_H;
    for (let i = 0; i < boxCount; i++) {
      const b = boxes[i];
      if (b.rider || b.inside || b.type === LIFT || feet.x >= b.x + b.w || feet.x + feet.w <= b.x) continue;
      const under = b.y + b.h;
      if (under <= head + EPS && under > head + dy - EPS) {
        dy = under - head;
        me.vy = 0;
      }
    }
    for (let i = 0; i < boxCount; i++) {
      const r = boxes[i];
      if (!r.rider || r.type !== DOG) continue;
      for (let j = 0; j < boxCount; j++) {
        const b = boxes[j];
        if ((b.type !== SOLID && b.type !== GATE) || r.x + dx >= b.x + b.w || r.x + dx + r.w <= b.x) continue;
        const under = b.y + b.h;
        if (under <= r.y + EPS && under > r.y + dy - EPS) {
          dy = under - r.y;
          me.vy = 0;
        }
      }
    }
  }
  y += dy;
  if (jumped) me.gr = 0;
  if (me.gr && !grounded) {
    if (base && base.type === DOG) w.cue("boop");
    else if (wasFalling > 9) w.cue("land");
  }
  if (me.gr) {
    me.bo = 0;
    me.co = COYOTE;
  }
  if (me.gr && onSpring(L, x, y)) {
    me.vy = -SPRING_SPEED;
    me.gr = 0;
    me.co = 0;
    me.bu = 0;
    me.bo = 1;
    w.cue("spring");
    if (napAt(L, x, y)) {
      die(me, w, x, y, "cat");
      return;
    }
  }

  hurt.x = x - HALF + 0.25;
  hurt.y = y - DOG_H + 0.4;
  hurt.w = DOG_W - 0.5;
  hurt.h = DOG_H - 0.45;
  let cause = y > L.h + 2 ? "fall" : "";
  for (const s of L.spikes) if (!cause && hit(hurt, s)) cause = "spikes";
  for (const s of L.water) if (!cause && x > s.x && x < s.x + s.w && y > s.y + 0.6) cause = "water";
  for (const t of L.traps) if (!cause && hit(hurt, t)) cause = t.kind;
  if (!cause) {
    moveGhosts(me, w, L, x, y);
    if (caught(w)) cause = "ghost";
  }
  if (cause) {
    die(me, w, x, y, cause);
    return;
  }

  hurt.x = x - HALF;
  hurt.y = y - DOG_H;
  hurt.w = DOG_W;
  hurt.h = DOG_H;
  const key = w.all("key")[0];
  if (key && key.parent === null) {
    probe.x = key.x;
    probe.y = key.y;
    probe.w = 1;
    probe.h = 1.5;
    if (hit(hurt, probe)) {
      key.parent = me.id;
      key.x = 0;
      key.y = -DOG_H;
      w.cue("key");
    }
  }
  const door = w.all("door")[0];
  if (door && L.door) {
    probe.x = L.door.x + 0.4;
    probe.y = L.door.y;
    probe.w = L.door.w - 0.8;
    probe.h = L.door.h;
    if (hit(hurt, probe)) {
      if (!door.op && key && key.parent === me.id) {
        door.op = 1;
        w.remove(key);
        w.cue("open");
      }
    }
    if (door.op && me.gr && Math.abs(x - (L.door.x + L.door.w / 2)) < 0.55 && Math.abs(y - (L.door.y + L.door.h)) < 0.3) {
      unparentChildren(me, w);
      me.in = 1;
      me.ex = move !== 0 ? 1 : 0;
      me.vx = 0;
      me.vy = 0;
      me.ps = 0;
      me.parent = null;
      me.x = L.door.x + L.door.w / 2;
      me.y = L.door.y + L.door.h;
      me.a = ANIM.idle;
      w.cue("enter");
      return;
    }
  }

  const support = me.gr && base && base.e && (base.type === DOG || base.type === CRATE || base.type === LIFT) && base.e.id !== me.id && !carries(base.e, me.id, w) ? base.e : null;
  if (support) {
    abs(support, w);
    me.parent = support.id;
    me.x = x - AX;
    me.y = y - AY;
  } else {
    me.parent = null;
    me.x = x;
    me.y = y;
  }
  me.a = !me.gr ? (me.vy < 0 ? ANIM.jump : ANIM.fall) : pushing ? ANIM.push : me.vx !== 0 ? ANIM.walk : ANIM.idle;
}

export default {
  axes: "xy",
  tick: TICK,
  rate: 20,
  up: 20,
  input: { move: "axis", jump: "button" },
  cues: ["jump", "land", "boop", "key", "open", "enter", "out", "spring", "drop", "back", ...CAUSES.map((c) => `die_${c}`)],
  kinds: {
    dog: {
      fields: { c: "u8", a: "u8", l: "flag", in: "flag", ps: "u8", jh: "flag", dd: "u8" },
      own: { vx: "num", vy: "num", gr: "flag", co: "u8", bu: "u8", bo: "flag", rs: "u8", tk: "u8", ex: "flag" },
      slack: 0.4,
      step: stepDog,
    },
    crate: { fields: { i: "u8", mt: "int" } },
    key: {},
    door: { fields: { op: "flag" } },
    ghost: { fields: { i: "u8" } },
    lift: {
      fields: { i: "u8" },
      at(me, tick, w) {
        const L = levelOf(w.data);
        const m = L && L.movers[me.i];
        if (!m) return;
        liftAt(m, tick, me);
      },
    },
  },
};
