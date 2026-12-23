import { BOMB, CAUSES, DOG_H, DOG_W, ECHO, FROST, LIGHT, MOTH, PHYS, POUNCE, PUSH, SHY } from "../levels/kit.js";
import { abs, at, box, boxes, carries, count, CRATE, DOG, gather, GATE, HALF, hit, LETTER, lettersDone, LIFT, PATIENCE, SLIVER, SOLID, soften } from "./boxes.js";
import { chaseAt, clockOf, frostAt, frozen, gustAt, napAt, pathAt, sees, stompAt } from "./motion.js";
import { levelOf } from "./level.js";
import { stepRunner } from "./runner.js";
import { musters } from "./things.js";

const { TICK, SPEED, ACCEL, AIR_ACCEL, FRICTION, ICE_ACCEL, ICE_FRICTION, GRAVITY, FALL_GRAVITY, JUMP_SPEED, SPRING_SPEED, MAX_FALL, COYOTE, EPS } = PHYS;
const DT = 1 / TICK;
const BUFFER = 7;
const SLOT = 14;
const SQUEEZE = 20;
const APART = 5;
const RETREAT = 9;
const YIELD = 1;
const BACK = 0.5;
const REACH = 0.05;
const DOOR = 0.8;
const NEAR = 0.3;
const CALMER = 30;
const WEARY = 6;
const CATCH = 0.6;
const EDGE = 0.4;
const LIFT_CATCH = 0.3;
const STEP_UP = 0.4;
const SUNK = 1.2;
const UPDRAFT = 150;
const BOUNCE = 9;
const GRACE = 18;
const CALM = 45;
const HOLD = 33;
const EARLY = 10;
const READY = 45;
const SAFE = 180;
const EASE = 30;
const LAST = 10;
const LOST = 255;
const LOSES = ["water", "spikes", "fall", "gate", "ball"];
const STAY = 0.25;
const KICK = 1.5;
const BOWL = 4;
const NUDGE = 0.8;
const RAM = 14;

export const ANIM = { idle: 0, walk: 1, jump: 2, fall: 3, push: 4 };
export const GHOST_SIZE = [1.2, 1.4, 0.9, 1.1, 6];

const pos = { x: 0, y: 0 };
let pinned = false;
let loose = false;
const stop = { left: false, right: false };
const floor = { ice: 0, belt: 0, flip: 0 };
const air = { x: 0, y: 0, up: false };
const spot = { x: 0, y: 0 };
const p2 = { x: 0, y: 0 };
const hurt = { x: 0, y: 0, w: 0, h: 0 };
const probe = { x: 0, y: 0, w: 0, h: 0 };

function rect(r, x, y, w, h) {
  r.x = x;
  r.y = y;
  r.w = w;
  r.h = h;
  return r;
}

export function spawnSpot(L, slot) {
  const s = L.spots[slot % L.spots.length];
  spot.x = s.x;
  spot.y = s.y;
  return spot;
}

function reset(me, w, L, run) {
  const s = spawnSpot(L, me.s || 0);
  me.nw = 0;
  me.parent = null;
  me.x = s.x;
  me.y = s.y;
  me.vx = 0;
  me.vy = 0;
  me.gr = 0;
  me.co = 0;
  me.bu = 0;
  me.bo = 0;
  me.ps = 0;
  me.lt = 0;
  me.jc = 0;
  me.bk = 0;
  me.fg = 0;
  me.in = 0;
  me.dd = 0;
  me.wk = 0;
  me.fz = 0;
  me.th = 0;
  me.hv = 0;
  me.cv = 0;
  me.pc = 0;
  me.l = 0;
  me.a = ANIM.idle;
  me.rs = run;
  w.cue("back");
}

function rouse(me, w, L, x, y) {
  if (me.wk || !napAt(L, x, y)) return;
  me.wk = w.tick + POUNCE;
  w.cue("hiss");
}

function die(me, w, x, y, cause, kx = x, ky = y) {
  if (me.nw) {
    me.wk = 0;
    if (LOSES.includes(cause)) {
      me.nw = LOST;
      me.vx = 0;
      me.vy = 0;
      w.cue("lost");
    } else if (me.nw > 1 && me.nw < LAST && w.tick >= me.nt - 1) {
      me.nw++;
      me.nt = w.tick + EASE;
    }
    return false;
  }
  me.parent = null;
  me.x = x;
  me.y = y;
  me.vx = 0;
  me.vy = 0;
  me.ps = 0;
  me.lt = 0;
  me.gr = 0;
  me.co = 0;
  me.bu = 0;
  me.fz = 0;
  me.dd = 1 + CAUSES.indexOf(cause);
  me.dt = w.tick;
  me.kx = kx;
  me.ky = ky;
  me.a = ANIM.fall;
  w.cue("die");
  return true;
}

function release(me, x, y) {
  me.lt = 0;
  me.ps = 0;
  me.parent = null;
  me.x = x;
  me.y = y;
  me.gr = 1;
}

function place(me, dir, w) {
  let rank = 0;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type !== DOG || !b.e.lt || b.e.parent !== me.parent || b.e.ps !== dir) continue;
    if (b.e.lt < me.lt || (b.e.lt === me.lt && b.e.id < me.id)) rank++;
  }
  return rank;
}

function underfoot(x, y) {
  floor.ice = 0;
  floor.belt = 0;
  let any = false;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.rider || b.type === GATE || Math.abs(b.y - y) > EPS || x + HALF - EPS <= b.x || x - HALF + EPS >= b.x + b.w) continue;
    any = true;
    if (!b.s) continue;
    if (b.s.ice) floor.ice = 1;
    if (b.s.flip !== undefined && floor.flip !== 1) floor.flip = b.gone ? 2 : 1;
    if (b.s.belt && x > b.x && x < b.x + b.w) floor.belt = b.s.belt;
  }
  return any;
}

function heft(me) {
  let n = 1;
  for (let i = 0; i < count.boxes; i++) if (boxes[i].rider && boxes[i].type === DOG) n++;
  return n;
}

function sheltered(x, y, dir) {
  const mid = y - DOG_H / 2;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type !== CRATE && b.type !== SOLID && b.type !== GATE) continue;
    if (mid < b.y || mid > b.y + b.h) continue;
    const gap = dir > 0 ? x - HALF - (b.x + b.w) : b.x - (x + HALF);
    if (gap > -EPS && gap < 4) return true;
  }
  return false;
}

function weather(me, L, clock, x, y) {
  air.x = 0;
  air.y = 0;
  air.up = false;
  if (!L.winds.length) return;
  const load = heft(me);
  for (const z of L.winds) {
    if (x < z.x || x > z.x + z.w || y - DOG_H / 2 < z.y || y - DOG_H / 2 > z.y + z.h) continue;
    const g = gustAt(z, clock);
    if (!g) continue;
    if (z.vx && !sheltered(x, y, z.vx > 0 ? 1 : -1)) air.x += (z.vx * g) / load;
    if (z.vy) {
      air.up = true;
      air.y = z.vy * (1 - (1.2 * (load - 1)) / ((z.sink || 3) - 1));
    }
  }
}

function inward(me, w, b) {
  let e = me;
  for (let i = 0; i < SLOT && e && e.parent; i++) e = w.get(e.parent);
  if (!e || e === me) return 0;
  for (let i = 0; i < count.boxes; i++) {
    const c = boxes[i];
    if (c.type !== LIFT || c.e !== e) continue;
    if (b.x > c.x + HALF && b.x < c.x + c.w + DOG_W) return -1;
    if (b.x + b.w < c.x + c.w - HALF && b.x + b.w > c.x - DOG_W) return 1;
  }
  return 0;
}

function clear(me, w, x, y) {
  pos.x = x;
  pos.y = y;
  let moved = false;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (!b.soft || b.type === DOG || b.type === GATE) continue;
    const ox = Math.min(pos.x + HALF, b.x + b.w) - Math.max(pos.x - HALF, b.x);
    const oy = Math.min(pos.y, b.y + b.h) - Math.max(pos.y - DOG_H, b.y);
    if (ox <= EPS || oy <= EPS) continue;
    const up = pos.y - b.y;
    const down = b.y + b.h - (pos.y - DOG_H);
    const left = pos.x + HALF - b.x;
    const right = b.x + b.w - (pos.x - HALF);
    const side = Math.min(left, right);
    const most = (icy(b) && me.fz && me.id < b.e.id ? YIELD : SQUEEZE) * DT;
    const into = b.type === SOLID && down < DOG_H / 2 ? inward(me, w, b) : 0;
    if (into) pos.x += into * Math.min(into < 0 ? left : right, SQUEEZE * DT);
    else if (up <= (b.type === SOLID ? SUNK : STEP_UP) && up <= side && me.vy >= 0) pos.y -= up;
    else if (down <= STEP_UP && down <= side && b.type !== CRATE) pos.y += down;
    else pos.x += (icy(b) && Math.abs(left - right) < NEAR ? me.id < b.e.id : left < right) ? -Math.min(left, most) : Math.min(right, most);
    moved = true;
  }
  if (moved) soften(pos.x, pos.y);
  return moved;
}

function ready(me, w, D) {
  if (typeof D.run !== "number" || me.rs !== D.run || w.tick >= D.at + READY) return true;
  if (w.tick < D.at) return false;
  for (const d of w.all("dog")) if (d.id !== me.id && d.rs !== D.run) return false;
  return true;
}

function apart(me, x, y, grounded, move) {
  let dx = 0;
  let tight = false;
  let against = false;
  stop.left = stop.right = false;
  const backing = move !== 0 && me.mv === -move * BACK;
  const least = backing ? 0.02 : SLIVER;
  pinned = false;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type !== DOG || !b.soft || b.e.dd) continue;
    const oy = Math.min(y, b.y + b.h) - Math.max(y - DOG_H, b.y);
    if (oy < DOG_H / 2 || (b.e.nw && !me.nw)) continue;
    const bx = b.x + HALF;
    const first = b.e.lt ? false : me.id < b.e.id;
    const dir = Math.abs(x - bx) < NEAR ? (me.id < b.e.id ? -1 : 1) : x < bx ? -1 : 1;
    const ox = DOG_W - Math.abs(x - bx);
    if (grounded && (b.e.mv * dir > -1 || ox > SLIVER)) stop[dir < 0 ? "right" : "left"] = true;
    if (first && Math.abs(b.e.mv) === BACK) continue;
    if (b.e.mv * move <= -1) {
      if (me.bk > PATIENCE) continue;
      against = true;
    }
    dx += dir * Math.min(ox, (first && move ? YIELD : APART) * DT);
    if (!grounded || !move || first || ox <= least || b.e.a === ANIM.jump || b.e.a === ANIM.fall || (!backing && b.e.mv * move >= 1)) continue;
    if (dir !== move || backing) pinned = true;
    else tight = true;
  }
  loose = false;
  if (tight && !pinned) pinned = sweep(x, y, move * REACH) < REACH - EPS;
  if (pinned) dx = -move * RETREAT * DT;
  if (!pinned || !against) me.bk = Math.max(0, me.bk - 1);
  else if (me.bk < PATIENCE) me.bk = Math.min(PATIENCE, me.bk + WEARY);
  else me.bk = PATIENCE + CALMER;
  if (dx === 0 || !grounded) return dx;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (Math.abs(b.y - y) < EPS && ((x + dx > b.x && x + dx < b.x + b.w) || (pinned && b.type === DOG && b.e.id === me.parent))) return dx;
  }
  return 0;
}

const icy = (b) => b.type === CRATE && b.e.kind === "dog";

function chilled(L, clock, x, y) {
  const mid = y - DOG_H / 2;
  for (const z of L.frosts) if (x > z.x && x < z.x + z.w && mid > z.y && mid < z.y + z.h && frostAt(z, clock)) return true;
  return false;
}

function freeze(me, w, x, y) {
  if (me.lt) release(me, x, y);
  me.fz = FROST.TAPS;
  me.hv = 0;
  me.bu = 0;
  me.co = 0;
  me.bo = 0;
  me.cv = 0;
  me.bk = 0;
  w.cue("freeze");
}

function crack(me, w) {
  me.fz--;
  if (me.fz) {
    w.cue("chip");
    return false;
  }
  me.th = FROST.WARM;
  me.hv = 0;
  me.vy = -JUMP_SPEED;
  me.bo = 1;
  me.cv = 1;
  w.cue("thaw");
  return true;
}

function sledUnder(id, w) {
  let e = id === null || id === undefined ? null : w.get(id);
  for (let i = 0; i < SLOT && e && e.kind === "dog"; i++) {
    if (e.fz) return e.mv;
    e = e.parent === null || e.parent === undefined ? null : w.get(e.parent);
  }
  return 0;
}

function struck(me, x, y) {
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (!icy(b) || Math.abs(b.y + b.h - y) > 0.3) continue;
    const v = b.e.mv;
    const dir = v > 0 ? 1 : -1;
    const gap = (x - b.x - HALF) * dir - DOG_W;
    if (gap > -SLIVER && gap < Math.abs(v) * DT * 4 + REACH && Math.abs(v) - me.vx * dir > KICK) return v;
  }
  return 0;
}

function depth(me, L, clock, x, y) {
  if (!me.fz) return -1;
  for (const s of L.water) if (x > s.x && x < s.x + s.w && y > s.y) return y - s.y;
  if (!L.chase || L.chase.kind !== "tide") return -1;
  chaseAt(L.chase, clock, p2);
  return y > p2.y ? y - p2.y : -1;
}

function glide(me, w, x, y, grounded, deep) {
  const { right, left } = musters(me, w);
  const net = right - left;
  me.hv = net ? Math.min(PUSH.HEAVE, me.hv + 1) : 0;
  const dir = net > 0 ? 1 : -1;
  const goal = net && me.hv === PUSH.HEAVE ? PUSH.SPEED + PUSH.BONUS * (Math.abs(net) - 1) : 0;
  const kick = struck(me, x, y);
  if (kick) me.vx = kick;
  if (goal && me.vx * dir < goal) me.vx = dir * Math.min(goal, me.vx * dir + PUSH.ACCEL * DT);
  else if (deep >= 0) {
    if (Math.abs(me.vx) > NUDGE) me.vx -= Math.sign(me.vx) * FROST.WATER * DT;
  } else if (grounded) {
    const e = me.parent === null || me.parent === undefined ? null : w.get(me.parent);
    const rub = (e && e.kind === "dog" ? FROST.HEAD : floor.ice ? FROST.ICE : FROST.SNOW) * DT;
    me.vx = Math.abs(me.vx) <= rub ? 0 : me.vx - Math.sign(me.vx) * rub;
  }
}

function perch(me, x, y) {
  let best = null;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type !== DOG || !b.soft || b.rider || b.e.dd || (b.e.a > ANIM.walk && b.e.a !== ANIM.fall)) continue;
    if (y - b.y > CATCH || y <= b.y || DOG_W - Math.abs(x - b.x - HALF) < EDGE) continue;
    if (!best || b.y < best.y) best = b;
  }
  if (!best) return null;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b === best || b.rider || (b.soft && b.type === DOG) || b.type === LIFT) continue;
    if (x + HALF - EPS > b.x && x - HALF + EPS < b.x + b.w && best.y - DOG_H < b.y + b.h - EPS && best.y - EPS > b.y) return null;
  }
  return best;
}

let wall = null;

function sweep(x, y, dx) {
  const dir = dx > 0 ? 1 : -1;
  const top = y - DOG_H + EPS;
  const bottom = y - EPS;
  let allow = Math.abs(dx);
  wall = null;
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type === LIFT || b.rider || (b.type === DOG && loose) || (b.soft && (b.type !== DOG || b.e.dd)) || b.y >= bottom || b.y + b.h <= top) continue;
    const gap = dir > 0 ? b.x - (x + HALF) : x - HALF - (b.x + b.w);
    if (gap < (b.soft ? -SLIVER : -2 * EPS) || gap >= allow) continue;
    allow = Math.max(0, gap);
    wall = b;
  }
  for (let i = 0; i < count.boxes; i++) {
    const r = boxes[i];
    if (!r.rider || r.type !== DOG) continue;
    for (let j = 0; j < count.boxes; j++) {
      const b = boxes[j];
      if (b.type !== SOLID && b.type !== GATE && b.type !== LETTER) continue;
      if (b.y >= r.y + r.h - EPS || b.y + b.h <= r.y + EPS) continue;
      const gap = dir > 0 ? b.x - (r.x + r.w) : r.x - (b.x + b.w);
      if (gap < -0.6 || gap >= allow) continue;
      allow = Math.max(0, gap);
      wall = b;
    }
  }
  return allow;
}

function latch(me, w, x, y, dir) {
  if (!wall) return false;
  let c = null;
  if (wall.type === CRATE) c = wall.e;
  else if (wall.type === DOG && wall.e.lt && wall.e.ps === (dir > 0 ? 1 : 2)) c = w.get(wall.e.parent);
  if (!c || (c.kind === "dog" ? !c.fz || c.a === ANIM.fall : c.kind !== "crate" || c.st === 3)) return false;
  abs(c, w);
  if (Math.abs(at.y - y) > 0.1) return false;
  me.parent = c.id;
  me.lt = w.tick;
  me.ps = dir > 0 ? 1 : 2;
  me.x = x - at.x;
  me.y = 0;
  me.vx = 0;
  me.vy = 0;
  me.gr = 1;
  me.co = COYOTE;
  me.a = ANIM.push;
  w.cue("latch");
  return true;
}

function join(me, w, x, y, dir) {
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    const gap = (b.x + HALF - x) * dir;
    if (b.type !== DOG || !b.soft || !b.e.lt || Math.abs(b.y + b.h - y) > 0.1 || gap <= 0 || DOG_W - gap > SLIVER) continue;
    wall = b;
    if (latch(me, w, x, y, dir)) return true;
  }
  return false;
}

function squeezed() {
  for (let i = 0; i < count.boxes; i++) if (boxes[i].soft && icy(boxes[i])) return true;
  return false;
}

function haul(me, w, L, move, jump, x, y) {
  const c = w.get(me.parent);
  const cube = c && c.kind === "dog" && c.fz ? c : null;
  const spec = c && c.kind === "crate" ? L.crates[c.i] : null;
  const dir = me.ps === 2 ? -1 : 1;
  if (c && c.kind === "dog" && (!cube || cube.a === ANIM.fall)) {
    release(me, me.wx, me.wy);
    return false;
  }
  if ((!spec && !cube) || c.st === 3 || squeezed() || move !== dir || (jump && !me.jh) || !underfoot(x, y)) {
    release(me, x, y);
    return false;
  }
  const rank = place(me, me.ps, w);
  const goal = cube ? -dir * (rank + 1) * DOG_W : dir > 0 ? -(rank + 0.5) * DOG_W : spec.w + (rank + 0.5) * DOG_W;
  let dx = Math.max(-SLOT * DT, Math.min(SLOT * DT, goal - me.x));
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type !== SOLID && b.type !== GATE && (!icy(b) || b.e === cube)) continue;
    if (b.y >= y - EPS || b.y + b.h <= y - DOG_H + EPS) continue;
    if (dx < 0 && b.x + b.w <= x - HALF + EPS) dx = Math.max(dx, b.x + b.w - (x - HALF));
    if (dx > 0 && b.x >= x + HALF - EPS) dx = Math.min(dx, b.x - (x + HALF));
  }
  me.x += dx;
  me.y = 0;
  me.vx = 0;
  me.vy = 0;
  me.gr = 1;
  me.co = COYOTE;
  me.l = dir < 0 ? 1 : 0;
  me.a = ANIM.push;
  pos.x = x + dx;
  pos.y = y;
  return true;
}

function bump(w, L, b) {
  const s = b.e;
  const spec = L.words[s.i];
  const k = lettersDone(s.m);
  if (k >= spec.text.length || (s.m >> b.k) & 1) return;
  if (s.lb === b.k + 1 && w.tick - s.bt < 12) return;
  s.m = spec.blocks[b.k].ch === spec.text[k] ? s.m | (1 << b.k) : 0;
  s.lb = b.k + 1;
  s.bt = w.tick;
  w.cue(lettersDone(s.m) >= spec.text.length ? "word" : "letter");
}

function lightAt(x, y, w, L) {
  for (const l of w.all("lantern")) {
    abs(l, w);
    const dx = at.x - x;
    const dy = at.y - y;
    if (dx * dx + dy * dy < LIGHT * LIGHT) return true;
  }
  for (const l of w.all("lamp")) {
    const spec = L.lamps[l.i];
    if (!spec || !l.on) continue;
    const dx = spec.x - x;
    const dy = spec.y - 2.5 - y;
    if (dx * dx + dy * dy < spec.r * spec.r) return true;
  }
  return false;
}

function lean(b, me, x) {
  return Math.abs(b.x + b.w / 2 - x) - (b.e.id === me.parent ? STAY : 0);
}

function hold(me, w) {
  if (me.parent !== null && me.parent !== undefined) {
    abs(me, w);
    me.x = at.x;
    me.y = at.y;
    me.parent = null;
    me.pp = 0;
    me.lt = 0;
    me.ps = 0;
  }
  me.vx = 0;
  me.vy = 0;
}

function dangers(me, w, L, clock, x, y) {
  if (me.rs === w.data.run && frozen(w.data, w.tick)) return false;
  rect(hurt, x - HALF + 0.25, y - DOG_H + 0.4, DOG_W - 0.5, DOG_H - 0.45);
  if (me.wk && w.tick >= me.wk) return die(me, w, x, y, "cat");
  const cx = x;
  const cy = y - DOG_H / 2;
  if (y > L.h + 2) return die(me, w, x, y, "fall");
  const safe = me.fz || me.th > FROST.WARM - FROST.MERCY;
  if (!safe) for (const s of L.spikes) if (hit(hurt, s)) return die(me, w, x, y, "spikes");
  if (!safe) for (const s of L.water) if (x > s.x && x < s.x + s.w && y > s.y + 0.6) return die(me, w, x, y, "water");
  for (const t of L.traps) if (hit(hurt, t)) return die(me, w, x, y, t.kind);
  for (const s of L.stomps) {
    const top = s.y + stompAt(s, clock);
    if (hit(hurt, rect(probe, s.x, top, s.w, s.h))) return die(me, w, x, y, "stomp", s.x, top);
  }
  for (const s of L.saws) {
    pathAt(s, clock, p2);
    const dx = Math.max(Math.abs(p2.x - cx) - 0.45, 0);
    const dy = Math.max(Math.abs(p2.y - cy) - 0.45, 0);
    if (dx * dx + dy * dy < s.r * s.r * 0.8) return die(me, w, x, y, "saw", p2.x, p2.y);
  }
  if (L.chase) {
    chaseAt(L.chase, clock, p2);
    if (L.chase.kind === "tide") {
      if (!safe && y > p2.y + 0.6) return die(me, w, x, y, "water", x, p2.y);
    } else {
      const dx = p2.x - cx;
      const dy = p2.y - cy;
      const r = L.chase.r + 0.3;
      if (dx * dx + dy * dy < r * r) return die(me, w, x, y, "ball", p2.x, p2.y);
    }
  }
  if (clock < CALM) return false;
  for (const gh of w.all("ghost")) {
    if (gh.g === ECHO && gh.st === 0) continue;
    const size = GHOST_SIZE[gh.g] || 1.2;
    if (!hit(hurt, rect(probe, gh.x - size / 2, gh.y - size / 2, size, size))) continue;
    if (gh.g === SHY && sees(L, x, y, me.l, gh.x, gh.y)) continue;
    if (gh.g === MOTH && lightAt(cx, cy, w, L)) continue;
    return die(me, w, x, y, "ghost", gh.x, gh.y);
  }
  return false;
}

function bombs(me, w, L, x, y) {
  if (!L.bombs.length || me.nw) return false;
  const bit = 1 << (me.c & 7);
  for (const b of w.all("bomb")) {
    const spec = L.bombs[b.i];
    if (!spec) continue;
    abs(b, w);
    if (b.st === 3) {
      const dx = at.x - x;
      const dy = at.y - y;
      if (w.tick - b.fu < 20 && dx * dx + dy * dy < BOMB.BLAST * BOMB.BLAST) return die(me, w, x, y, "bomb", at.x, at.y);
      continue;
    }
    if (b.st === 1 && b.parent === me.id) {
      if (w.tick >= b.fu) return die(me, w, x, y, "bomb", x, y - DOG_H);
      rect(probe, x - HALF - 0.3, y - DOG_H, DOG_W + 0.6, DOG_H);
      for (const c of w.all("wall")) {
        const m = L.walls[c.i];
        if (!m || c.br || !hit(probe, m)) continue;
        b.parent = null;
        b.x = x < m.x + m.w / 2 ? m.x - 0.2 : m.x + m.w + 0.2;
        b.y = y;
        b.st = 2;
        b.fu = w.tick + Math.round(BOMB.PLANT * TICK);
        w.cue("plant");
        break;
      }
      continue;
    }
    if (b.st > 1 || (b.hm & bit && b.st === 1)) continue;
    if (b.st === 1 && w.tick - b.pt < BOMB.HOLD) continue;
    rect(probe, at.x - 0.75, at.y - 1.6, 1.5, 1.6);
    if (b.st === 1 && b.parent !== null) rect(probe, at.x - HALF - 0.12, at.y - 0.12, DOG_W + 0.24, DOG_H + 0.24);
    rect(hurt, x - HALF, y - DOG_H, DOG_W, DOG_H);
    if (!hit(hurt, probe)) continue;
    b.parent = me.id;
    b.x = 0;
    b.y = -DOG_H;
    b.hm = b.st === 0 ? bit : b.hm | bit;
    b.st = 1;
    b.pt = w.tick;
    b.fu = w.tick + Math.round(spec.fuse * TICK);
    w.cue("pass");
  }
  return false;
}

const held = new WeakMap();

function first(me, w, thing) {
  if (!w.app) return true;
  if (!held.has(w)) held.set(w, new Map());
  const by = held.get(w);
  const holder = by.get(thing.kind);
  if (holder && holder.thing === thing.id && holder.dog !== me.id && w.get(holder.dog)) return false;
  by.set(thing.kind, { thing: thing.id, dog: me.id });
  return true;
}

function claims(me, w, L, x, y) {
  rect(hurt, x - HALF, y - DOG_H, DOG_W, DOG_H);
  const key = w.all("key")[0];
  if (key && key.parent === null && hit(hurt, rect(probe, key.x, key.y, 1, 1.5)) && first(me, w, key)) {
    key.parent = me.id;
    key.x = 0;
    key.y = -DOG_H;
    w.cue("key");
  }
  const light = w.all("lantern")[0];
  if (light && light.parent === null && hit(hurt, rect(probe, light.x - 0.6, light.y - 1.5, 1.2, 1.5)) && first(me, w, light)) {
    light.parent = me.id;
    light.x = 0;
    light.y = -DOG_H;
    w.cue("lamp");
  }
  for (const l of w.all("lamp")) {
    const spec = L.lamps[l.i];
    if (!spec || l.on || !hit(hurt, rect(probe, spec.x - 0.5, spec.y - 3, 1, 3))) continue;
    l.on = 1;
    w.cue("lamp");
  }
  const door = w.all("door")[0];
  if (!door || !L.door) return false;
  if (!door.op && key && key.parent === me.id && hit(hurt, rect(probe, L.door.x + 0.4, L.door.y, L.door.w - 0.8, L.door.h))) {
    door.op = 1;
    w.remove(key);
    w.cue("open");
  }
  return door.op && me.gr && Math.abs(x - (L.door.x + L.door.w / 2)) < DOOR && Math.abs(y - (L.door.y + L.door.h)) < 0.3;
}

function enter(me, w, L, move) {
  me.in = 1;
  me.ex = move !== 0 ? 1 : 0;
  me.vx = 0;
  me.vy = 0;
  me.ps = 0;
  me.lt = 0;
  me.parent = null;
  me.x = L.door.x + L.door.w / 2;
  me.y = L.door.y + L.door.h;
  me.a = ANIM.idle;
  me.wk = 0;
  me.fz = 0;
  me.th = 0;
  w.cue("enter");
}

function inside(me, w, L, move) {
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
}

function onSpring(L, x, y) {
  for (const s of L.springs) {
    if (Math.min(x + HALF, s.x + s.w) - Math.max(x - HALF, s.x) < 0.5) continue;
    if (Math.abs(y - (s.y + s.h)) < 0.35) return true;
  }
  return false;
}

function warp(me, w, L, x, y) {
  if (!L.portals.length) return false;
  let on = null;
  for (const p of L.portals) if (x > p.x && x < p.x + p.w && y - DOG_H / 2 > p.y && y - DOG_H / 2 < p.y + p.h) on = p;
  if (!on) {
    me.pc = 0;
    return false;
  }
  if (me.pc) return false;
  const carrier = me.parent !== null && me.parent !== undefined ? w.get(me.parent) : null;
  if (carrier && carrier.kind === "dog") {
    me.pc = 1;
    return false;
  }
  const to = L.portals[on.to];
  me.pc = 1;
  pos.x = to.x + (x - on.x);
  pos.y = Math.min(to.y + to.h, to.y + (y - on.y));
  w.cue("portal");
  return true;
}

export function stepDog(me, input, w) {
  const L = levelOf(w.data);
  if (!L) return;
  if (L.song) return stepRunner(me, input, w, L);
  if (me.pp && (me.parent === null || me.parent + 1 !== me.pp)) {
    me.parent = null;
    me.x = me.wx;
    me.y = me.wy;
  }
  const from = me.parent;
  const x = me.x;
  pinned = false;
  act(me, input, w, L);
  me.mv = pinned ? Math.sign(me.x - x) * BACK : me.gr && !me.lt && me.parent === from ? (me.fz ? me.vx : (me.x - x) * TICK) : 0;
  me.pp = me.parent === null || me.parent === undefined ? 0 : me.parent + 1;
  if (!me.pp) return;
  abs(me, w);
  me.wx = at.x;
  me.wy = at.y;
}

function act(me, input, w, L) {
  const D = w.data;
  if (typeof D.run === "number" && me.rs !== D.run && w.tick >= D.at - EARLY) {
    reset(me, w, L, D.run);
    return;
  }
  if (me.dd || me.nw === LOST) return;
  if (typeof D.run === "number" && me.rs !== D.run && w.tick >= D.at - HOLD) {
    hold(me, w);
    return;
  }
  const go = ready(me, w, D);
  let move = go && typeof input.move === "number" ? (input.move > 0.3 ? 1 : input.move < -0.3 ? -1 : 0) : 0;
  if (me.in) {
    inside(me, w, L, move);
    return;
  }
  const jump = input.jump === true;
  if (me.nw === 1 && (move || jump)) {
    me.nw = 2;
    me.nt = w.tick + SAFE;
  } else if (me.nw > 1 && w.tick >= me.nt) me.nw = 0;
  const clock = clockOf(D, w.tick);
  abs(me, w);
  let x = at.x;
  let y = at.y;
  gather(me, w, L, x, y, true);
  for (let i = 0; i < count.boxes; i++) {
    const b = boxes[i];
    if (b.type !== GATE) continue;
    const ox = Math.min(x + HALF, b.x + b.w) - Math.max(x - HALF, b.x);
    const oy = Math.min(y, b.y + b.h) - Math.max(y - DOG_H, b.y);
    if (ox > 0.3 && oy > 0.5) {
      if (die(me, w, x, y, "gate")) return;
    }
  }
  if (me.th) me.th--;
  else if (!me.fz && !me.nw && chilled(L, clock, x, y)) freeze(me, w, x, y);
  if (me.fz) move = 0;
  if (me.lt) {
    if (haul(me, w, L, move, jump, x, y)) {
      me.jh = jump ? 1 : 0;
      if (dangers(me, w, L, clock, pos.x, pos.y)) return;
      if (bombs(me, w, L, pos.x, pos.y)) return;
      if (claims(me, w, L, pos.x, pos.y)) enter(me, w, L, move);
      return;
    }
    x = me.x;
    y = me.y;
    soften(x, y);
  }
  if (clear(me, w, x, y)) {
    x = Math.max(HALF, Math.min(L.w - HALF, pos.x));
    y = pos.y;
    me.parent = null;
  }

  const grounded = me.gr === 1;
  floor.flip = 0;
  if (grounded) underfoot(x, y);
  me.fg = floor.flip === 1 ? GRACE : floor.flip === 2 && me.fg > 0 ? me.fg - 1 : 0;
  const slick = grounded && floor.ice;
  const deep = depth(me, L, clock, x, y);
  const bowled = grounded && !me.fz ? struck(me, x, y) : 0;
  const target = move * SPEED;
  const accel = me.fz || (!grounded && me.cv && !move) ? 0 : !grounded ? AIR_ACCEL * (L.grav < 1 ? 0.7 : 1) : slick ? (move === 0 ? ICE_FRICTION : ICE_ACCEL) : move === 0 ? FRICTION : ACCEL;
  if (me.vx < target) me.vx = Math.min(target, me.vx + accel * DT);
  else if (me.vx > target) me.vx = Math.max(target, me.vx - accel * DT);
  if (me.fz) glide(me, w, x, y, grounded, deep);
  else if (move === 0 && Math.abs(me.vx) < (slick ? 0.05 : 0.6)) me.vx = 0;
  if (move < 0) me.l = 1;
  else if (move > 0) me.l = 0;

  const carrier = me.parent !== null && me.parent !== undefined ? w.get(me.parent) : null;
  const flying = carrier && carrier.kind === "dog" && (carrier.a === ANIM.jump || carrier.a === ANIM.fall);
  const riding = carrier && carrier.kind === "dog";
  if (riding) {
    air.x = 0;
    air.y = 0;
    air.up = false;
  } else weather(me, L, clock, x, y);
  me.co = grounded && !flying ? COYOTE : flying ? 0 : Math.max(0, me.co - 1);
  const pressed = go && jump && !me.jh;
  me.bu = pressed ? BUFFER : Math.max(0, me.bu - 1);
  me.jh = jump ? 1 : 0;
  let jumped = false;
  if (me.fz) {
    me.bu = 0;
    me.co = 0;
    if (pressed) jumped = crack(me, w);
  }
  if (Math.abs(bowled) > BOWL) {
    me.vx = bowled;
    me.vy = -BOUNCE;
    me.bu = 0;
    me.co = 0;
    me.bo = 1;
    me.cv = 1;
    jumped = true;
    w.cue("boop");
  }
  if (me.bu > 0 && me.co > 0) {
    me.vy = -JUMP_SPEED;
    if (grounded && floor.belt) me.vx += floor.belt;
    const sled = sledUnder(me.parent, w);
    if (sled) {
      me.vx += sled;
      me.cv = 1;
    }
    me.bu = 0;
    me.co = 0;
    me.bo = 0;
    me.jc = (me.jc + 1) & 255;
    me.fg = 0;
    jumped = true;
    w.cue("jump");
    rouse(me, w, L, x, y);
  }
  if (!jump && !me.bo && me.vy < -JUMP_SPEED * 0.45) me.vy = -JUMP_SPEED * 0.45;
  const wasFalling = me.vy;
  if (deep >= 0 && !jumped) me.vy += ((FROST.DRAFT - deep) * FROST.LIFT - me.vy * FROST.CALM) * DT;
  else if (air.up && !jumped) {
    if (me.vy > air.y) me.vy = Math.max(air.y, me.vy - UPDRAFT * DT);
    else me.vy = Math.min(air.y, me.vy + FALL_GRAVITY * DT);
    if (me.vy < 0) me.bo = 1;
  } else me.vy = Math.min(MAX_FALL, me.vy + (me.vy > 0 ? FALL_GRAVITY : GRAVITY) * L.grav * DT);

  let push = 0;
  if (me.fz) stop.left = stop.right = false;
  else push = apart(me, x, y, grounded, move);
  if (grounded && !jumped && !pinned && move && join(me, w, x, y, move)) return;
  let drift = push + (grounded && !jumped ? floor.belt * DT : 0) + air.x * DT;
  let own = pinned ? 0 : me.vx * DT;
  if (!pinned && (own + drift > 0 ? stop.right : stop.left)) {
    drift = push;
    own = 0;
  }
  loose = pinned || (push !== 0 && own === 0 && !move);
  const dx = own + drift;
  if (dx !== 0) {
    const dir = dx > 0 ? 1 : -1;
    const allow = sweep(x, y, dx);
    x = Math.max(HALF, Math.min(L.w - HALF, x + dir * allow));
    if (allow < Math.abs(dx) - EPS && own * dir > 0) {
      const front = me.fz && wall && wall.e && wall.e.kind === "dog" ? wall.e : null;
      const pace = front ? Math.max(front.mv * dir, me.vx * dir - RAM * DT) : 0;
      me.vx = pace > 0 ? dir * Math.min(pace, me.vx * dir) : drift * dir < 0 ? -drift / DT : 0;
      if (grounded && !jumped && move === dir && latch(me, w, x, y, dir)) return;
    }
  }

  let dy = me.vy * DT;
  let base = null;
  me.gr = 0;
  const x0 = x - HALF + EPS;
  const x1 = x + HALF - EPS;
  if (dy >= 0) {
    let best = Infinity;
    for (let i = 0; i < count.boxes; i++) {
      const b = boxes[i];
      if (b.rider || b.soft || x0 >= b.x + b.w || x1 <= b.x) continue;
      if (b.y < y - (b.type === LIFT ? LIFT_CATCH : EPS) || b.y > y + dy + EPS) continue;
      if (b.y < best || (b.y === best && b.type === DOG && base.type === DOG && lean(b, me, x) < lean(base, me, x))) {
        best = b.y;
        base = b;
      }
    }
    if (!base && !grounded && me.vy >= 0) base = perch(me, x, y);
    if (base) {
      dy = base.y - y;
      me.vy = 0;
      me.gr = 1;
      if (base.type === DOG && base.e.id !== me.parent && (base.e.a === ANIM.jump || base.e.a === ANIM.fall)) {
        me.vy = -BOUNCE;
        me.gr = 0;
        me.bo = 1;
        base = null;
        w.cue("boop");
      }
    }
  } else {
    const head = y - DOG_H;
    let bonk = null;
    for (let i = 0; i < count.boxes; i++) {
      const b = boxes[i];
      if (b.rider || b.soft || b.type === LIFT || b.type === DOG || x0 >= b.x + b.w || x1 <= b.x) continue;
      const under = b.y + b.h;
      if (under > head + EPS || under <= head + dy - EPS) continue;
      if (bonk && bonk.type === LETTER && (b.type !== LETTER || Math.abs(b.x + b.w / 2 - x) >= Math.abs(bonk.x + bonk.w / 2 - x))) continue;
      bonk = b;
      dy = under - head;
    }
    if (bonk) {
      me.vy = Math.max(0, me.vy);
      if (bonk.type === LETTER) bump(w, L, bonk);
    }
    for (let i = 0; i < count.boxes; i++) {
      const r = boxes[i];
      if (!r.rider || r.type !== DOG) continue;
      for (let j = 0; j < count.boxes; j++) {
        const b = boxes[j];
        if ((b.type !== SOLID && b.type !== GATE && b.type !== LETTER) || r.x + dx >= b.x + b.w || r.x + dx + r.w <= b.x) continue;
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
    if (base && base.type !== SOLID && base.e) me.vx -= sledUnder(base.e.id, w);
    if (base && base.type === DOG) w.cue("boop");
    else if (wasFalling > 9) w.cue("land");
  }
  if (me.gr) {
    me.bo = 0;
    me.cv = 0;
    me.co = COYOTE;
  } else if (me.fz && deep > FROST.DRAFT - 0.4 && deep < FROST.DRAFT + 0.4 && !jumped) me.gr = 1;
  if (me.gr && onSpring(L, x, y)) {
    me.vy = -SPRING_SPEED;
    me.gr = 0;
    me.co = 0;
    me.bu = 0;
    me.bo = 1;
    w.cue("spring");
    rouse(me, w, L, x, y);
  }

  if (dangers(me, w, L, clock, x, y)) return;
  if (bombs(me, w, L, x, y)) return;
  if (claims(me, w, L, x, y)) {
    enter(me, w, L, move);
    return;
  }
  if (warp(me, w, L, x, y)) {
    x = pos.x;
    y = pos.y;
    me.gr = 0;
  }

  const e = me.gr && base ? base.e : null;
  const support = e && (base.type === DOG || base.type === CRATE || base.type === LIFT) && e.id !== me.id && !carries(e, me.id, w) ? e : null;
  if (support) {
    abs(support, w);
    me.parent = support.id;
    me.x = x - at.x;
    me.y = y - at.y;
  } else {
    me.parent = null;
    me.x = x;
    me.y = y;
  }
  me.a = !me.gr ? (me.vy < 0 && !me.fz ? ANIM.jump : ANIM.fall) : me.vx !== 0 && !me.fz ? ANIM.walk : ANIM.idle;
}
