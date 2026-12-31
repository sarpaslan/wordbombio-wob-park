import { DOG_H, PHYS } from "../levels/kit.js";
import { abs, at, me as my } from "./boxes.js";

const { TICK, SPEED } = PHYS;
const DT = 1 / TICK;

export const ROPE = {
  COLLAR: DOG_H / 2,
  HAUL: [SPEED, 4.8, 3.8, 3],
  GRAVITY: 36,
  SWING: 21,
  CALM: 0.35,
  FAST: 15,
  HOIST: 6,
  GIVE: 0.75,
  SHORT: 1,
  POP: 1.35,
  HOP: 17.6,
  OVER: 26,
  IN: 4.2,
  LEAP: 18,
  LOW: 1,
  BELOW: 3.5,
  FAR: 6,
  LOST: 9,
  LEAN: 2.5,
  EASE: 1.6,
  SLACK: 1,
};
const OLD = 60;
const STANDS = [1, 1, 0, 0, 1, 1, 1, 1, 0];
const WEAK = 1;
const PEER = 2;
const STRONG = 3;

const make = () => ({ d: null, nb: 0, kind: 0, hx: 0, hy: 0, px: 0, py: 0, free: 0, side: 2, way: 0, over: 0, age: 0, load: 0, out: 0 });
const ends = [make(), make()];
const spot = make();
const runs = new WeakMap();
let live = 0;
let tight = null;
export const step = { x: 0, y: 0, strain: false };

function runsOf({ solids }) {
  let list = runs.get(solids);
  if (list) return list;
  list = [];
  const tops = solids.filter((s) => s.team === undefined && s.flip === undefined && s.beat === undefined).sort((a, b) => a.y - b.y || a.x - b.x);
  for (const s of tops) {
    const last = list[list.length - 1];
    if (last && last.y === s.y && s.x <= last.x1 + 0.02) last.x1 = Math.max(last.x1, s.x + s.w);
    else list.push({ x0: s.x, x1: s.x + s.w, y: s.y });
  }
  runs.set(solids, list);
  return list;
}

function runUnder(L, x, y, down) {
  let best = null;
  for (const r of runsOf(L)) if (x > r.x0 - 0.75 && x < r.x1 + 0.75 && r.y > y - 0.1 && r.y < y + down && (!best || r.y < best.y)) best = r;
  return best;
}

export function bend(L, hx, hy, down, cx, cy, out) {
  const run = runUnder(L, hx, hy, down);
  if (run && cy > run.y + 0.05 && (cx > run.x1 || cx < run.x0)) {
    out.side = cx > run.x1 ? 1 : 0;
    out.px = out.side ? run.x1 : run.x0;
    out.py = run.y;
    out.free = L.rope.len - Math.max(0, out.side ? out.px - hx : hx - out.px);
  } else {
    out.side = 2;
    out.px = hx;
    out.py = hy - ROPE.COLLAR;
    out.free = L.rope.len;
  }
  return run;
}

export const holderOf = (d) => (d.hg - 1) & 1;
export const stands = (d) => d.in === 1 || d.br > 0 || STANDS[d.a] === 1;

function reach(out, cx, cy) {
  const dx = cx - out.px;
  const dy = cy - out.py;
  out.way = Math.sqrt(dx * dx + dy * dy);
  out.over = out.way - out.free;
}

function take(e, from) {
  e.px = from.px;
  e.py = from.py;
  e.free = from.free;
  e.side = from.side;
  e.way = from.way;
  e.over = from.over;
}

function friend(me, w, s) {
  for (const d of w.all("dog")) if (d.s === s && d.id !== me.id && d.rs === me.rs && !d.dd && !d.nw && !d.fz) return d;
  return null;
}

const chain = [];
const low = { x: 0, y: 0 };

function depth(w, L, d, nb) {
  let n = 0;
  let q = d;
  while (q && n < 7) {
    chain[n++] = q;
    if (n > 1 && stands(q)) break;
    const s = q.s + (nb ? 1 : -1);
    q = null;
    for (const e of w.all("dog")) if (e.s === s && e.rs === d.rs && !e.dd && !e.nw && !e.fz) q = e;
  }
  if (!q || n < 2 || !stands(q)) return false;
  abs(q, w);
  const run = runUnder(L, at.x, at.y, 0.1);
  if (!run) {
    low.x = at.x;
    low.y = at.y - ROPE.COLLAR + L.rope.len * (n - 1);
    return true;
  }
  const from = at.x;
  abs(d, w);
  const side = at.x > run.x1 ? 1 : at.x < run.x0 ? 0 : d.mv ? (d.mv > 0 ? 1 : 0) : at.x > (run.x0 + run.x1) / 2 ? 1 : 0;
  low.x = side ? run.x1 : run.x0;
  low.y = run.y + Math.max(ROPE.SHORT, L.rope.len - Math.max(0, side ? run.x1 - from : from - run.x0)) + L.rope.len * (n - 2);
  return true;
}

function hanging(w, d, nb) {
  let n = 0;
  for (let e = d; e && n < 8 && e.hg && holderOf(e) !== nb; n++) {
    const s = e.s + (nb ? 1 : -1);
    e = null;
    for (const q of w.all("dog")) if (q.s === s && !q.dd) e = q;
  }
  return n;
}

function between(me, L, e, x, y, grounded, hx, holds, up) {
  const cx = x;
  const cy = y - ROPE.COLLAR;
  bend(L, hx, e.hy, up ? 0.1 : ROPE.BELOW, cx, cy, spot);
  reach(spot, cx, cy);
  const low = y - e.hy;
  if (holds && (!grounded || (low > ROPE.LOW && (spot.side < 2 || cy - spot.py > spot.free)))) {
    spot.kind = WEAK;
    spot.out = cx >= spot.px ? 1 : -1;
    spot.free = Math.max(ROPE.SHORT, spot.free);
    spot.over = spot.way - spot.free;
    return;
  }
  if (!grounded) {
    spot.kind = 0;
    return;
  }
  bend(L, x, y, 0.1, hx, e.hy - ROPE.COLLAR, spot);
  if (spot.side < 2 && low < -ROPE.LOW) {
    spot.kind = STRONG;
    spot.out = spot.side ? -1 : 1;
  } else {
    spot.kind = PEER;
    spot.side = 2;
    spot.px = x;
    spot.py = cy;
    spot.free = L.rope.len;
    spot.out = x >= hx ? 1 : -1;
  }
  reach(spot, hx, e.hy - ROPE.COLLAR);
}

export function tie(me, w, L, x, y, grounded) {
  live = 0;
  tight = null;
  step.strain = false;
  if (!L.rope || me.nw || me.fz || me.ov) return 0;
  if (L.players === 1) {
    const p = L.posts[me.po - 1];
    if (!p) return 0;
    const e = ends[0];
    e.d = null;
    e.nb = 0;
    e.load = 0;
    e.age = 0;
    e.hx = p.x;
    e.hy = p.y;
    between(me, L, e, x, y, grounded, p.x, true, true);
    if (grounded && (spot.kind !== PEER ? spot.over > -0.05 : Math.abs(x - p.x) > L.rope.len)) {
      me.po = 0;
      return 0;
    }
    e.kind = spot.kind === PEER ? 0 : spot.kind;
    e.out = spot.out;
    take(e, spot);
    live = 1;
    return 1;
  }
  for (let nb = 0; nb < 2; nb++) {
    const d = friend(me, w, me.s + (nb ? 1 : -1));
    if (!d) continue;
    abs(d, w);
    const e = ends[live];
    e.d = d;
    e.nb = nb;
    e.hx = at.x;
    e.hy = at.y;
    e.age = Math.min(OLD, Math.max(0, w.tick - w.tickOf(d)));
    const up = stands(d);
    const mine = d.hg > 0 && holderOf(d) !== nb;
    const holds = !mine && (up || d.hg > 0 || runUnder(L, e.hx, e.hy, ROPE.BELOW) !== null);
    between(me, L, e, x, y, grounded, e.hx, holds, up);
    if (!spot.kind && !mine && !up && y > e.hy + 1 && depth(w, L, d, nb) && y - ROPE.COLLAR > low.y) {
      e.kind = WEAK;
      e.out = x >= low.x ? 1 : -1;
      e.side = 2;
      e.px = low.x;
      e.py = low.y;
      e.free = L.rope.len;
      reach(e, x, y - ROPE.COLLAR);
      e.load = 0;
      live++;
      continue;
    }
    if (!spot.kind) continue;
    e.kind = spot.kind;
    e.out = spot.out;
    take(e, spot);
    e.load = mine ? hanging(w, d, nb) : 0;
    if (!mine && !(me.hg && holderOf(me) === nb)) {
      const late = e.age * DT;
      if (up && d.mv && e.over > 0) {
        between(me, L, e, x, y, grounded, e.hx + d.mv * late, holds, up);
        if (spot.kind === e.kind && spot.over < e.over) take(e, spot);
      } else if (!up && !d.hg) {
        e.free += SPEED * late;
        e.over -= SPEED * late;
      }
    }
    if (!mine && e.over > ROPE.LOST) continue;
    live++;
  }
  return live;
}

const comes = (e) => e.d !== null && e.d.mv * e.out > 0.5;
const lazy = (e) => e.d !== null && !e.d.in && (e.d.a === 0 || comes(e));
const tugs = (e) => e.d !== null && (e.d.mv * e.out < -0.5 || (e.d.a === 4 && (!e.d.lt || (e.d.ps === 1 ? -1 : 1) === e.out)) || e.d.hg > 0);
const most = (e) => Math.min(ROPE.FAR, ROPE.LOST - 1 - SPEED * DT * e.age);
const drawn = (over) => (over <= 0 ? 0 : Math.min(SPEED, ROPE.HAUL[1] * Math.min(1, over / 0.4) + 2 * Math.max(0, over - 0.4)));

function patience(me, e) {
  const wait = e.age * 2;
  const far = ROPE.HAUL[1] * DT * wait;
  if (e.load || comes(e)) return ROPE.GIVE + far;
  const late = me.rt - wait - 10;
  return ROPE.GIVE + (late > 0 ? Math.max(0, far - late * DT * 4) : ROPE.HAUL[1] * DT * Math.min(me.rt, wait));
}

export function strain(me, move, grounded) {
  let goal = move * SPEED;
  if (!grounded) return goal;
  let left = 0;
  let right = 0;
  let waits = 0;
  let lifts = 0;
  for (let i = 0; i < live; i++) {
    const e = ends[i];
    const away = move !== 0 && move === e.out;
    if (e.kind === WEAK) {
      if (away && e.over > -0.02) goal = 0;
      continue;
    }
    const still = e.kind === STRONG || lazy(e);
    if (away && (e.over > 0 || e.load)) {
      const pace = still ? ROPE.HAUL[Math.min(3, Math.max(1, e.load))] : SPEED * Math.max(0, 1 - e.over / ROPE.GIVE);
      goal = move * Math.min(Math.abs(goal), pace);
      if (e.over > 0 && !comes(e)) waits = 1;
      if (e.over > (still ? Math.min(most(e), patience(me, e)) : ROPE.GIVE)) goal = 0;
      if (e.load) lifts = Math.max(lifts, e.age * 2);
    }
    if (e.over <= 0 || e.load || (e.kind === STRONG && !(e.d && e.d.hg > 0)) || (move !== 0 && !(away && e.over > ROPE.LEAN))) continue;
    const slack = e.over - (e.kind === STRONG ? 0.5 : 0.15);
    if (slack <= 0) continue;
    let haul = drawn(slack);
    if (!tugs(e)) {
      waits = Math.max(waits, 1);
      haul = me.rt > e.age * 2 + 10 ? Math.min(ROPE.EASE, slack * 2) : 0;
    }
    if (e.out > 0) left = Math.max(left, haul);
    else right = Math.max(right, haul);
  }
  me.rt = lifts ? Math.min(250, lifts) : waits ? Math.min(250, me.rt + 1) : 0;
  step.strain = move !== 0 && goal === 0;
  if (!left && !right) return goal;
  let pace = right - left;
  for (let i = 0; i < live; i++) {
    const e = ends[i];
    if (e.kind === WEAK || e.load || pace * e.out <= 0) continue;
    const far = tugs(e) ? ROPE.GIVE : Math.min(most(e), ROPE.GIVE + ROPE.HAUL[1] * DT * e.age * 2);
    const top = SPEED * Math.max(0, Math.min(1, (far - e.over) / ROPE.GIVE));
    if (Math.abs(pace) > top) pace = e.out * top;
  }
  return pace;
}

export function swing(me, move) {
  me.vx += move * ROPE.SWING * DT;
  const keep = 1 - ROPE.CALM * DT;
  me.vx *= keep;
  me.vy *= keep;
}

function guard(L, x, y, nx) {
  for (let i = 0; i < live; i++) {
    const e = ends[i];
    if (!e.load) continue;
    const run = runUnder(L, x, y, ROPE.BELOW);
    if (!run) return nx;
    if (nx > x) nx = Math.max(x, Math.min(nx, run.x1 - 0.15));
    else if (nx < x) nx = Math.min(x, Math.max(nx, run.x0 + 0.15));
  }
  return nx;
}

export function pull(L, x, y, dx, dy, grounded) {
  const cy = y - ROPE.COLLAR;
  let nx = grounded ? guard(L, x, y, x + dx) : x + dx;
  let ny = cy + dy;
  tight = null;
  for (let pass = 0; pass < (live > 1 ? 3 : 1); pass++) {
    for (let i = 0; i < live; i++) {
      const e = ends[i];
      if (e.kind !== WEAK) continue;
      const r = Math.max(e.free, Math.min(e.way, e.free + ROPE.LOST) - ROPE.HOIST * DT);
      const rx = nx - e.px;
      const ry = (grounded ? Math.min(cy, ny) : ny) - e.py;
      const d2 = rx * rx + ry * ry;
      if (d2 <= r * r) continue;
      if (grounded) {
        const flat = Math.sqrt(Math.max(0, r * r - ry * ry));
        if (flat > my.half + 0.2 || (flat > 0 && e.side === 2 && flat > 0.3)) {
          const to = e.px + (rx < 0 ? -flat : flat);
          nx = x + Math.max(-SPEED * DT, Math.min(SPEED * DT, to - x));
          continue;
        }
        nx = x;
        const off = x - e.px;
        ny = Math.min(ny, e.py + Math.sqrt(Math.max(0, r * r - off * off)));
        tight = e;
        continue;
      }
      const k = r / Math.sqrt(d2);
      nx = e.px + rx * k;
      ny = e.py + ry * k;
      tight = e;
    }
  }
  step.x = nx - x;
  step.y = ny - cy;
}

export function settle(x, y) {
  const e = tight;
  if (!e) return;
  const rx = x - e.px;
  const cy = y - ROPE.COLLAR;
  const ry = cy + step.y - e.py;
  if (ry <= 0 || Math.abs(rx) > ry) return;
  const r = Math.max(e.free, Math.min(e.way, e.free + ROPE.LOST) - ROPE.HOIST * DT);
  const deep = e.py + Math.sqrt(Math.max(0, r * r - rx * rx)) - cy;
  if (deep < step.y) step.y = deep;
}

function holds(me, x, y) {
  const nb = holderOf(me);
  for (let i = 0; i < live; i++) {
    const e = ends[i];
    if (e.kind !== WEAK || e.nb !== nb) continue;
    const cy = y - ROPE.COLLAR;
    reach(e, x, cy);
    if (e.over > -ROPE.SLACK && cy > e.py + 0.3) return 1 + nb + 2 * e.side;
  }
  return 0;
}

export function knot(me, x, y) {
  const e = tight;
  if (!e || me.gr) {
    me.hg = me.hg && !me.gr ? holds(me, x, y) : 0;
    return 0;
  }
  me.hg = 0;
  const nx = x - e.px;
  const ny = y - ROPE.COLLAR - e.py;
  const d = Math.sqrt(nx * nx + ny * ny) || 1;
  const out = (me.vx * nx + me.vy * ny) / d;
  if (out > 0) {
    me.vx -= (out * nx) / d;
    me.vy -= (out * ny) / d;
  }
  const v = Math.sqrt(me.vx * me.vx + me.vy * me.vy);
  if (v > ROPE.FAST) {
    me.vx *= ROPE.FAST / v;
    me.vy *= ROPE.FAST / v;
  }
  if (ny < 0.3) return 0;
  me.hg = 1 + e.nb + 2 * e.side;
  if (e.side === 2 || e.d === null || d > ROPE.POP || e.free > ROPE.POP) return 0;
  me.hg = 0;
  me.vx = 0;
  me.vy = -ROPE.HOP;
  me.bo = 1;
  me.ov = e.side ? -ROPE.OVER : ROPE.OVER;
  return 1;
}
