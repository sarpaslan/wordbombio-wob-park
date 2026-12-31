import { BARREL, BUBBLE, GIANT, PHYS, STONE, VINE } from "../levels/kit.js";
import { abs, at, count, boxes, DOG, midOf, topOf, me as my } from "./boxes.js";
import { aimAt, bubbleAt, eyesAt, lastBubble, openFor, PASSES, pathAt, vineAt } from "./motion.js";

const { TICK, JUMP_SPEED } = PHYS;
const DT = 1 / TICK;
const SLANT = 0.7071067811865476;
export const WAYS = [[0, -1], [SLANT, -SLANT], [1, 0], [SLANT, SLANT], [0, 1], [-SLANT, SLANT], [-1, 0], [-SLANT, -SLANT]];
export const POSE = { hang: 5, stun: 6, stone: 7, roll: 8 };

const LAST = 128;
const a = { x: 0, y: 0 };
const b = { x: 0, y: 0 };

export const knotOf = (me, w) => {
  if (me.parent === null || me.parent === undefined) return null;
  const e = w.get(me.parent);
  return e && e.kind === "knot" ? e : null;
};

function taken(w, id, mine) {
  for (const d of w.all("dog")) if (d.id !== mine && d.parent === id) return true;
  return false;
}

export function grab(me, w, L, x, y) {
  if (!L.vines.length || me.vc > VINE.WAIT - 3 || my.up) return false;
  const paws = y - VINE.HOLD;
  let best = null;
  let far = Infinity;
  for (const k of w.all("knot")) {
    if (me.vc && me.lb === LAST + k.i) continue;
    const dx = Math.abs(k.x - x);
    const dy = k.y - paws;
    if (dx > VINE.REACH || dy < -VINE.HIGH || dy > VINE.LOW) continue;
    const d = dx + Math.abs(dy) + (taken(w, k.id, me.id) ? 3 : 0);
    if (d >= far) continue;
    far = d;
    best = k;
  }
  if (!best) return false;
  me.parent = best.id;
  me.x = 0;
  me.y = VINE.HOLD;
  me.vx = 0;
  me.vy = 0;
  me.gr = 0;
  me.co = 0;
  me.bu = 0;
  me.a = POSE.hang;
  w.cue("latch");
  return true;
}

export function letGo(me, w, L, knot, clock, move) {
  const v = L.vines[knot.i];
  const reach = v.len - knot.k * VINE.KNOT;
  vineAt(v, clock, reach, a);
  vineAt(v, clock - 1, reach, b);
  me.vx = (a.x - b.x) * TICK * 1.1 + move * 3;
  me.vy = Math.min(0, (a.y - b.y) * TICK * 0.5) - VINE.LEAP;
  me.vc = VINE.WAIT;
  me.lb = LAST + knot.i;
  me.parent = null;
  me.x = a.x + me.x;
  me.y = a.y + me.y;
  me.bo = 1;
  me.cv = 2;
  me.jc = (me.jc + 1) & 255;
  me.a = 2;
  w.cue("jump");
}

function mouth(q, clock) {
  if (q.lane) return pathAt(q.lane, clock, a);
  a.x = q.x;
  a.y = q.y;
  return a;
}

export function climbIn(me, w, L, clock, x, y) {
  if (!L.barrels.length || my.up || me.sz) return false;
  for (let i = 0; i < L.barrels.length; i++) {
    if (me.lb === i + 1) continue;
    const q = L.barrels[i];
    mouth(q, clock);
    const r = q.need > 1 ? BARREL.R + 0.7 : BARREL.R;
    const dx = a.x - x;
    const dy = a.y - (y - 0.75);
    if (dx * dx + dy * dy > r * r) continue;
    me.br = i + 1;
    me.fl = 0;
    me.zp = 0;
    me.lb = i + 1;
    me.bt = 0;
    me.hg = 0;
    me.dr = 0;
    me.vx = 0;
    me.vy = 0;
    me.gr = 0;
    me.parent = null;
    me.x = a.x;
    me.y = a.y + 0.75;
    me.a = POSE.roll;
    return true;
  }
  return false;
}

function shoot(me, w, dir) {
  me.br = 0;
  me.fl = 1 + dir;
  me.bt = 0;
  me.l = WAYS[dir][0] < 0 ? 1 : WAYS[dir][0] > 0 ? 0 : me.l;
  me.a = POSE.roll;
}

export function inBarrel(me, w, L, clock, pressed) {
  const q = L.barrels[me.br - 1];
  if (!q) {
    me.br = 0;
    return;
  }
  mouth(q, clock);
  me.x = a.x;
  me.y = a.y + 0.75;
  me.bt = Math.min(60000, me.bt + 1);
  const dir = aimAt(q, clock);
  if (q.need > 1) {
    let fire = 0;
    for (const c of w.all("cannon")) if (c.i === me.br - 1) fire = c.go;
    if (fire && w.tick >= fire + me.s * BARREL.NEXT) return shoot(me, w, dir);
    if (!pressed || fire || me.bt < 12) return;
    me.br = 0;
    me.vy = -JUMP_SPEED;
    me.vx = me.l ? -4 : 4;
    me.bo = 1;
    me.cv = 1;
    me.a = 2;
    w.cue("jump");
    return;
  }
  if ((pressed && me.bt > 5) || (q.auto && me.bt >= q.auto * TICK)) shoot(me, w, dir);
}

export function stared(me, L, w, clock, x, y, moves) {
  for (const s of L.idols) {
    if (x < s.x0 || x > s.x1 || Math.abs(y - s.y) > 13 || eyesAt(s, clock) !== 2 || openFor(s, clock) < STONE.MERCY) continue;
    if (!moves) continue;
    me.zp = w.tick + STONE.TICKS;
    me.a = POSE.stone;
    me.vx = 0;
    w.cue("freeze");
    return true;
  }
  return false;
}

export function wokenAt(L, x, y) {
  for (const s of L.idols) if (x >= s.x0 && x <= s.x1 && Math.abs(y - s.y) <= 13) return s;
  return null;
}

export function bubbleIn(me, w, L, clock, x, y) {
  if (!L.vents.length || me.bb || me.vc || my.up || me.sz) return false;
  for (const e of w.all("vent")) {
    const v = L.vents[e.i];
    if (!v) continue;
    for (let k = lastBubble(v, clock); k > e.k && bubbleAt(v, k, clock, a); k--) {
      const dx = a.x - x;
      const dy = a.y - (y - 0.75);
      if (dx * dx + dy * dy > BUBBLE.R * BUBBLE.R * 1.3) continue;
      e.k = k;
      me.bb = 1 + e.i;
      me.bt = 0;
      me.vy = Math.max(-BUBBLE.RISE, Math.min(BUBBLE.RISE, me.vy));
      me.vx = Math.max(-BUBBLE.DRIFT, Math.min(BUBBLE.DRIFT, me.vx));
      me.hg = 0;
      w.cue("bubble");
      return true;
    }
  }
  return false;
}

export function burst(me, w) {
  me.bb = 0;
  me.bt = 0;
  me.vc = 12;
  w.cue("pop");
}

export function floatUp(me, move) {
  let load = 0;
  for (let i = 0; i < count.boxes; i++) if (boxes[i].rider && boxes[i].type === DOG) load++;
  const rise = -BUBBLE.RISE + BUBBLE.WEIGHT * load;
  me.vy += Math.max(-14 * DT, Math.min(14 * DT, rise - me.vy));
  me.vx += Math.max(-16 * DT, Math.min(16 * DT, move * BUBBLE.DRIFT - me.vx));
}

export function pecked(me, L, clock, x, y) {
  if (!me.bb) return false;
  for (const g of L.gulls) {
    pathAt(g, clock, a);
    const dx = a.x - x;
    const dy = a.y - (y - 0.75);
    if (dx * dx + dy * dy < 3.6) return true;
  }
  return false;
}

export function tripped(me, w, L, x, y, was) {
  if (!L.skips.length || !me.gr || !was) return false;
  for (const e of w.all("skip")) {
    const s = L.skips[e.i];
    if (!s || !e.t0 || x < s.x0 || x > s.x1 || Math.abs(y - s.y) > 0.4) continue;
    for (let k = 0; k < s.need; k++) if (w.tick === e.t0 + PASSES[k] + 1) return true;
  }
  return false;
}

export function sized(me, L, x, y) {
  for (const c of L.curtains) if (Math.abs(x - c.x) < 0.5 && y > c.y && y < c.y + c.h + 0.5 && (me.sz || 0) !== c.size) return c.size;
  return -1;
}

export function turned(L, x, y) {
  const mid = midOf(y);
  for (const t of L.turns) if (x > t.x && x < t.x + t.w && mid > t.y && mid < t.y + t.h) return t.up ? 1 : 0;
  return -1;
}

export const heavy = (me) => me.sz === GIANT;

export function hiccup(me, w, L, clock) {
  if (!L.hic) return false;
  let sum = 0;
  let friends = 0;
  for (const d of w.all("dog")) {
    if (d.id === me.id || d.rs !== me.rs) continue;
    friends++;
    sum += d.jc + 1;
  }
  sum &= 255;
  if (!friends) {
    const every = Math.round(L.hic.period * TICK);
    return clock > every && clock % every === 0;
  }
  const changed = me.hk !== sum + 1 && me.hk !== 0;
  me.hk = sum + 1;
  return changed;
}

export { abs, at, topOf };
