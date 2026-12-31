import { ANIM, bend, chaseAt, clockOf, gatesOpen, holderOf, levelOf, pathAt, plateCount, ROPE, stands, stompAt, strength, TICK, won } from "./world.js";
import { CAUSES, DOG_H, DOG_W, SIZES } from "./levels.js";

export const P = {
  L: null,
  data: null,
  tick: 0,
  clock: 0,
  parity: 0,
  flipAt: -1e9,
  mine: null,
  seat: -1,
  dogs: [],
  crates: [],
  lifts: [],
  pans: [],
  rafts: [],
  crumbs: [],
  ghosts: [],
  bombs: [],
  walls: [],
  spells: [],
  lamps: [],
  cannons: [],
  totems: [],
  skips: [],
  vents: [],
  bones: [],
  key: null,
  snack: null,
  balloon: null,
  lantern: null,
  door: null,
  death: null,
  open: [],
  plates: [],
  tide: null,
  ball: null,
  end: false,
  still: -1e9,
};

const BY = { crate: "crates", lift: "lifts", raft: "rafts", crumb: "crumbs", ghost: "ghosts", bomb: "bombs", wall: "walls", spell: "spells", lamp: "lamps", cannon: "cannons", totem: "totems", skip: "skips", vent: "vents", bone: "bones" };
const FROM = { crate: "crates", lift: "movers", raft: "rafts", crumb: "crumbs", ghost: "ghosts", bomb: "bombs", wall: "walls", spell: "words", lamp: "lamps", cannon: "barrels", totem: "totems", skip: "skips", vent: "vents", bone: "bones" };
const ONE = ["key", "lantern", "door", "snack", "balloon"];
const HOLD = 360;
const STILL = 33;
const CLOSED = 13;
const SETTLE = 130;
const WAIT = 40;
const PACK = 26;
const DOGS = 8;
const GRIP = 6;
const KEY_X = 1.125;
const KEY_SIDE = 0.625;
const KEY_Y = 0.75;
const BUMP = 0.12;
const LET = 110;
const SLIDE = 0.024;
const LEAP = 0.3;
const PACE = 0.03;
const FAR = 16;
const MOUTH = 2.5;
const PAUSE = 160;

const recs = new Map();
const hooks = {};
let world = null;
let serial = 0;
let stale = 0;
let known = 0;
let levelKey = "";
let begun = 0;
let ending = 0;
const spare = { x: 0, y: 0 };
const chased = { x: 0, y: 0 };
const bodies = [];
let bodyCount = 0;
const done = [];
const corner = { px: 0, py: 0, free: 0, side: 2 };
let round = 0;
let steps = 0;
const zones = new Map();

export function listen(on) {
  Object.assign(hooks, on);
}

function rec(e) {
  let r = recs.get(e.id);
  if (r && r.e === e) return r;
  r = {
    e, id: e.id, kind: e.kind, owner: e.owner, mine: e.mine, f: e.fields, parent: e.parent, born: ++serial,
    x: e.x, y: e.y, rx: e.x, ry: e.y, ox: 0, oy: 0, vx: 0, vy: 0, bx: 0, by: 0, ux: 0, uy: 0, hx: 0, hy: 0, placed: false, hid: false, step: 0, dist: 0, seen: false, jumped: false, popAt: -1e9,
    air: false, landAt: -1e9, gy: e.y, run: e.fields.rs || 0, dd: 0, st: e.fields.st || 0, stAt: -1e9, puffAt: 0, fledAt: -1e9, near: 0,
    dx: 0, dy: 0, tilt: 0, bits: 0, bumpAt: -1e9, side: 0, crew: 0, latchAt: -1e9, hung: e.parent, shut: false, shutAt: -1e9, slid: false, frame: 0, dead: null, gone: false, goneAt: -1e9, taut: false, lift: 0, voice: null, voiceAt: 0,
    lx: e.x, ly: e.y, atX: e.x, atY: e.y, sx: 0, sy: 0, floats: 0, burstAt: -1e9, feet: e.y, high: false, thudAt: -1e9, flatAt: -1e9, front: 0,
    half: DOG_W / 2, tall: DOG_H, up: false, rule: 0, tx: 0, ty: 0, qx: 0, qy: 0, round: 0, inside: 0, flown: 0, size: e.fields.sz || 0, over: e.fields.up ? 1 : 0, turnAt: -1e9, trailAt: 0, late: 0, stony: false, jc: e.fields.jc || 0, sheet: null, cw: 18, ch: 14,
  };
  recs.set(e.id, r);
  return r;
}

export function attach(w) {
  world = w;
  w.on("add", rec);
  w.on("remove", (e) => {
    const r = recs.get(e.id);
    if (r && r.e === e) recs.delete(e.id);
  });
}

export const recOf = (id) => recs.get(id) || null;
export const waist = (r) => (r.up ? r.y + r.tall / 2 : r.y - r.tall / 2);

function tickNow() {
  if (P.mine) return P.mine.e.tick;
  let t = -Infinity;
  for (const r of P.dogs) if (r) t = Math.max(t, r.e.tick);
  return t > -Infinity ? t : world.tick;
}

function put(list, i, r) {
  const old = list[i];
  if (!old || old.born < r.born) list[i] = r;
}

function blank(list, n) {
  list.length = n;
  for (let i = 0; i < n; i++) list[i] = null;
}

function collect() {
  const L = P.L;
  blank(P.dogs, DOGS);
  blank(P.pans, L.scales.length * 2);
  for (const kind in BY) blank(P[BY[kind]], L[FROM[kind]].length);
  for (const kind of ONE) P[kind] = null;
  P.mine = null;
  for (const e of world.entities) {
    const r = rec(e);
    if (r.born <= stale) continue;
    const i = e.fields.i;
    r.parent = e.parent;
    r.f = e.fields;
    if (e.kind === "dog") put(P.dogs, e.fields.c % DOGS, r);
    else if (e.kind === "pan") {
      if (i < L.scales.length) put(P.pans, i * 2 + (e.fields.s ? 1 : 0), r);
    } else if (ONE.includes(e.kind)) {
      if (!P[e.kind] || P[e.kind].born < r.born) P[e.kind] = r;
    } else {
      const list = P[BY[e.kind]];
      if (list && i < list.length) put(list, i, r);
    }
  }
  known = serial;
  for (const r of P.dogs) if (r && r.mine) P.mine = r;
}

function track(r, dt) {
  const e = r.e;
  const dx = e.x - r.rx;
  const dy = e.y - r.ry;
  const far = 0.045 * dt + 0.9;
  r.jumped = r.seen && dx * dx + dy * dy > far * far;
  if (r.seen && dt > 0 && !r.jumped) {
    r.vx = (dx / dt) * 1000;
    r.vy = (dy / dt) * 1000;
    r.dist += Math.abs(dx);
  }
  r.rx = e.x;
  r.ry = e.y;
  r.seen = true;
}

function moveThing(r, dt, now) {
  track(r, dt);
  r.x = r.e.x;
  r.y = r.e.y;
  const st = r.f.st || 0;
  if (st === r.st) return;
  const was = r.st;
  r.st = st;
  r.stAt = now;
  if (hooks.state) hooks.state(r, was, now);
}

function carry(r, dt) {
  const by = r.parent !== null ? recs.get(r.parent) : null;
  if (by) {
    r.x = by.x;
    r.y = by.up ? by.y + by.tall + (r.kind === "key" ? 0 : DOG_H) : by.y - by.tall;
    if (r.kind === "key") {
      r.x += by.f.l ? KEY_X - KEY_SIDE : -KEY_X - KEY_SIDE;
      r.y -= KEY_Y;
    }
  }
  if (r.parent !== r.hung || (r.jumped && !by && r.f.st === 2)) {
    r.ox = r.lx - r.x;
    r.oy = r.ly - r.y;
    if (r.ox * r.ox + r.oy * r.oy > GRIP * GRIP) {
      r.ox = 0;
      r.oy = 0;
    }
  }
  r.hung = r.parent;
  const keep = Math.exp(-dt / 55);
  r.ox *= keep;
  r.oy *= keep;
  r.x += r.ox;
  r.y += r.oy;
  r.lx = r.x;
  r.ly = r.y;
}

function bumps(now) {
  for (const r of P.dogs) {
    if (!r || !r.high || r.f.in || r.dead || r.gone) continue;
    for (const q of P.dogs) {
      if (!q || q === r || q.f.in || q.dead || q.gone || q.up || r.up || Math.abs(q.x - r.x) > (q.half + r.half) * 0.75) continue;
      if (r.feet > q.feet - q.tall - BUMP || r.y < q.y - q.tall - BUMP || now - q.flatAt < 250) continue;
      q.flatAt = now;
      r.thudAt = now;
    }
  }
  for (const r of P.dogs) {
    if (!r) continue;
    const by = r.air ? null : recs.get(r.parent);
    r.high = r.air || (r.high && by !== undefined && by.kind === "dog" && r.y < by.y - by.tall - BUMP);
    r.feet = r.y;
  }
}

function near(p, x, y) {
  return Math.max(p.x - x, x - p.x - p.w, 0) < MOUTH && Math.max(p.y - y, y - p.y - p.h, 0) < MOUTH;
}

function warped(x0, y0, x1, y1) {
  for (const a of P.L.portals) {
    if (!near(a, x0, y0)) continue;
    for (const b of P.L.portals) if (b !== a && near(b, x1, y1)) return true;
  }
  return false;
}

function place(r, dt, deep) {
  if (r.step === steps) return;
  r.step = steps;
  const { e, f } = r;
  const by = e.parent !== null && deep < DOGS ? recs.get(e.parent) : null;
  let x = e.x;
  let y = e.y;
  if (by && by.kind === "dog") {
    place(by, dt, deep + 1);
    x += by.x - by.e.x + by.hx;
    y += by.y - by.e.y + by.hy;
  }
  const size = SIZES[f.sz] || SIZES[0];
  r.half = size.half;
  r.tall = size.tall;
  if (r.up !== !!f.up) {
    r.up = !!f.up;
    r.by += r.up ? -r.tall : r.tall;
  }
  const hid = f.br > 0 || f.in > 0;
  const fresh = !!P.L.song || !r.placed || f.rs !== r.run || hid || r.hid || dt > PAUSE;
  r.placed = true;
  r.hid = hid;
  r.jumped = false;
  let cut = fresh;
  if (!fresh && dt > 0) {
    const dx = x - r.bx - r.ux * dt;
    const dy = y - r.by - r.uy * dt;
    const off = Math.sqrt(dx * dx + dy * dy);
    if (off > LEAP + PACE * dt) {
      r.ox -= dx;
      r.oy -= dy;
      r.ux = r.uy = 0;
      cut = r.ox * r.ox + r.oy * r.oy > FAR * FAR || (off > MOUTH && warped(r.bx, r.by, x, y));
    } else {
      r.ux = (x - r.bx) / dt;
      r.uy = (y - r.by) / dt;
      r.dist += Math.abs(x - r.bx);
    }
    const gap = Math.sqrt(r.ox * r.ox + r.oy * r.oy);
    if (gap > 0) {
      const keep = Math.max(Math.exp(-dt / LET), 1 - (SLIDE * dt) / gap);
      r.ox *= keep;
      r.oy *= keep;
      if (gap < 0.004) r.ox = r.oy = 0;
    }
  }
  if (cut) {
    r.jumped = r.seen && Math.abs(x - r.bx) + Math.abs(y - r.by) > 2;
    r.ox = r.oy = r.ux = r.uy = 0;
  }
  r.bx = x;
  r.by = y;
  r.x = x + r.ox;
  r.y = y + r.oy;
}

function moveDog(r, dt, now) {
  const e = r.e;
  const f = r.f;
  place(r, dt, 0);
  if (dt > 0 && r.seen && !r.jumped) {
    r.vx = r.ux * 1000;
    r.vy = r.uy * 1000;
  }
  r.rx = e.x;
  r.ry = e.y;
  r.seen = true;
  r.hung = e.parent;
  if (f.rs !== r.run) {
    r.run = f.rs;
    pardon(r);
    r.gone = false;
    r.popAt = now;
    if (!P.end && hooks.pop) hooks.pop(r);
  }
  if (f.dd && !r.dead && f.rs === r.run) doom(r, now);
  else if (!f.dd) pardon(r);
  r.jc = f.jc;
  const air = f.a === ANIM.jump || f.a === ANIM.fall;
  if (r.air && !air) r.landAt = now;
  r.air = air;
  if (!air || f.hg) r.gy = r.y;
}

function seatOf(s) {
  for (const r of P.dogs) if (r && r.f.s === s) return r;
  return null;
}

function hang(r, dt, deep) {
  if (r.round === round || deep > DOGS) return;
  r.round = round;
  const f = r.f;
  let x = 0;
  let y = 0;
  let rule = 0;
  if (f.hg && !r.mine && !f.dd) {
    const nb = holderOf(f);
    const h = seatOf(f.s + (nb ? 1 : -1));
    if (h && h.f.rs === f.rs) {
      hang(h, dt, deep + 1);
      const low = r.y - ROPE.COLLAR;
      bend(P.L, h.x, h.y, stands(h.f) ? 0.1 : ROPE.BELOW, r.x, low, corner);
      const dx = r.x - corner.px;
      const dy = low - corner.py;
      const d = Math.sqrt(dx * dx + dy * dy);
      const free = Math.max(ROPE.POP, corner.free);
      rule = 1 + nb + 2 * corner.side;
      if (corner.side < 2 && d > 0.2) {
        let to = (dx * free) / d;
        if (Math.abs(to) < r.half) to = corner.side ? r.half : -r.half;
        x = corner.px + to - r.x;
        y = corner.py + Math.sqrt(Math.max(0, free * free - to * to)) - low;
      } else if (d > free) {
        x = (dx * free) / d - dx;
        y = (dy * free) / d - dy;
      }
    }
  }
  if (rule !== r.rule) {
    r.qx += r.tx - x;
    r.qy += r.ty - y;
    r.rule = rule;
  }
  r.tx = x;
  r.ty = y;
  const keep = Math.exp(-dt / LET);
  r.qx *= keep;
  r.qy *= keep;
  r.hx = x + r.qx;
  r.hy = y + r.qy;
  r.x += r.hx;
  r.y += r.hy;
}

function killerOf(d) {
  let best = null;
  let far = 9;
  for (const q of P.ghosts) {
    if (!q || (q.f.g === 3 && q.f.st === 0)) continue;
    const s = (q.x - d.kx) ** 2 + (q.y - d.ky) ** 2;
    if (s < far) {
      far = s;
      best = q;
    }
  }
  return best;
}

function hazardOf(d) {
  const L = P.L;
  if (L.chase && (d.cause === "ball" || (d.cause === "water" && L.chase.kind === "tide"))) return L.chase;
  const list = d.cause === "saw" ? L.saws : d.cause === "stomp" ? L.stomps : null;
  if (!list) return null;
  let best = null;
  let far = Infinity;
  for (const s of list) {
    if (d.cause === "saw") pathAt(s, d.to, spare);
    else {
      spare.x = s.x;
      spare.y = s.y + stompAt(s, d.to);
    }
    const q = (spare.x - d.kx) ** 2 + (spare.y - d.ky) ** 2;
    if (q < far) {
      far = q;
      best = s;
    }
  }
  return best;
}

export function clockFor(spec, now) {
  const D = P.death;
  if (D) for (const r of D.victims) if (r.dead && r.dead.hazard === spec) return r.dead.from + (r.dead.to - r.dead.from) * Math.min(1, (now - r.dead.at) / 90);
  const z = zones.get(spec);
  return z ? P.clock - z.late : P.clock;
}

function zone(spec, x0, y0, x1, y1) {
  zones.set(spec, { x0, y0, x1, y1, late: 0 });
}

function chart(L) {
  zones.clear();
  for (const s of L.stomps) zone(s, s.x, s.y, s.x + s.w, s.y + s.h + s.drop);
  for (const s of L.saws) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const [dx, dy] of s.path) {
      x0 = Math.min(x0, s.x + dx - s.r);
      y0 = Math.min(y0, s.y + dy - s.r);
      x1 = Math.max(x1, s.x + dx + s.r);
      y1 = Math.max(y1, s.y + dy + s.r);
    }
    zone(s, x0, y0, x1, y1);
  }
  if (L.chase && L.chase.kind !== "tide") zone(L.chase, 0, 0, 0, 0);
}

function gap(z, r) {
  const dx = Math.max(z.x0 - r.x, r.x - z.x1, 0);
  const dy = Math.max(z.y0 - r.y, r.y - r.tall - z.y1, 0);
  return Math.sqrt(dx * dx + dy * dy);
}

function behind(z) {
  let best = null;
  let far = Infinity;
  for (const r of P.dogs) {
    if (!r || r.mine || r.f.in) continue;
    const d = gap(z, r);
    if (d >= far) continue;
    far = d;
    best = r;
  }
  return best ? Math.max(0, P.tick - best.e.tick) : 0;
}

function shift(dt) {
  const L = P.L;
  if (!zones.size) return;
  const c = L.chase && zones.get(L.chase);
  if (c) {
    chaseAt(L.chase, P.clock - c.late, spare);
    c.x0 = spare.x - L.chase.r;
    c.x1 = spare.x + L.chase.r;
    c.y0 = spare.y - L.chase.r;
    c.y1 = spare.y + L.chase.r;
  }
  const me = P.mine && !P.mine.f.in ? P.mine : null;
  const step = (dt * TICK * 0.5) / 1000;
  for (const z of zones.values()) {
    const d = me ? gap(z, me) : 99;
    const goal = behind(z) * Math.max(0, Math.min(1, (d - 5) / 2));
    z.late = d < 1.5 ? 0 : z.late + Math.max(-step, Math.min(step, goal - z.late));
  }
}

function doom(r, now) {
  const f = r.f;
  const why = f.dd - 1;
  const d = { at: now, hitAt: 0, cause: CAUSES[why] || "", kx: f.kx, ky: f.ky, from: P.clock, to: clockOf(P.data, f.dt), hazard: null, killer: null, gx: 0, gy: 0 };
  d.hazard = hazardOf(d);
  if (d.hazard) {
    d.from = clockFor(d.hazard, now);
    if (d.cause === "ball") {
      chaseAt(d.hazard, d.from, spare);
      if ((spare.x - r.x) ** 2 + (spare.y - r.y + 0.75) ** 2 < d.hazard.r ** 2) d.to = d.from;
    }
  }
  d.killer = d.cause === "ghost" ? killerOf(d) : null;
  if (d.killer) {
    d.gx = d.killer.x;
    d.gy = d.killer.y;
  }
  r.dead = d;
  if (!P.death) P.death = { first: r, victims: [] };
  P.death.victims.push(r);
}

function pardon(r) {
  if (!r.dead) return;
  r.dead = null;
  const D = P.death;
  if (!D) return;
  const i = D.victims.indexOf(r);
  if (i >= 0) D.victims.splice(i, 1);
  if (!D.victims.length) P.death = null;
  else if (D.first === r) D.first = D.victims[0];
}

function leave(r, now) {
  r.gone = true;
  r.goneAt = now;
  if (hooks.leave) hooks.leave(r, now);
}

function dying(now) {
  const data = P.data;
  P.end = typeof data.run === "number" && data.run !== begun;
  if (P.end && ending !== data.run) {
    ending = data.run;
  }
  P.still = P.end ? P.tick - (data.at - STILL) : -1e9;
  if (P.death) {
    for (const r of P.death.victims) {
      const d = r.dead;
      if (!d) continue;
      if (!d.hitAt && (r.mine || Math.abs(r.vx) + Math.abs(r.vy) < 1.2 || now - d.at > SETTLE)) {
        d.hitAt = now;
        if (hooks.hit) hooks.hit(r, now);
      }
      if (d.hitAt && !r.gone && (now - d.hitAt > HOLD || P.still > STILL - CLOSED - 6)) leave(r, now);
      if (!d.killer) continue;
      const k = Math.min(1, (now - d.at) / 90);
      d.killer.x = d.gx + (d.kx - d.gx) * k;
      d.killer.y = d.gy + (d.ky - d.gy) * k;
    }
  }
  if (!P.end) return;
  if (P.still >= 0) for (const r of P.dogs) if (r && !r.gone && !r.dead && !r.f.in && r.run !== data.run) leave(r, now);
  if (P.tick < data.at) return;
  let back = !P.door || P.door.f.rs === data.run;
  for (const r of P.dogs) if (r && r.f.rs !== data.run && (r.mine || P.tick < data.at + PACK)) back = false;
  if (!back && P.tick < data.at + WAIT) return;
  begun = data.run;
  P.end = false;
  P.still = -1e9;
  P.death = null;
  if (hooks.thaw) hooks.thaw(now);
}

function body(x, y, w, h, n) {
  let b = bodies[bodyCount];
  if (!b) {
    b = { x: 0, y: 0, w: 0, h: 0, n: 1 };
    bodies[bodyCount] = b;
  }
  b.x = x;
  b.y = y;
  b.w = w;
  b.h = h;
  b.n = n;
  bodyCount++;
}

const some = [];
const things = {
  all(kind) {
    some.length = 0;
    for (const r of P[BY[kind]]) if (r) some.push(r.f);
    return some;
  },
};

function weigh() {
  const L = P.L;
  if (!L.gates.length && !L.plates.length) return;
  bodyCount = 0;
  for (const r of P.dogs) if (r && !r.f.in && !r.f.br && !r.f.fl && r.f.a !== ANIM.hang) body(r.x - r.half, r.up ? r.y : r.y - r.tall, r.half * 2, r.tall, strength(r.f));
  for (const r of P.crates) if (r) body(r.x, r.y - L.crates[r.f.i].h, L.crates[r.f.i].w, L.crates[r.f.i].h, 1);
  gatesOpen(L, bodies, bodyCount, won(L, things, done), P.open);
  if (P.death) for (const v of P.death.victims) {
    if (!v.dead || v.dead.cause !== "gate") continue;
    L.gates.forEach((s, i) => {
      if (v.x + 0.75 > s.x && v.x - 0.75 < s.x + s.w && v.y > s.y && v.y - DOG_H < s.y + s.h) P.open[i] = 0;
    });
  }
  for (let i = 0; i < L.plates.length; i++) P.plates[i] = plateCount(L.plates[i], bodies, bodyCount);
}

export function onLift(r) {
  let p = r.parent;
  for (let d = 0; p !== null && p !== undefined && d < 12; d++) {
    const q = recs.get(p);
    if (!q) return null;
    if (q.kind !== "dog") return q;
    p = q.parent;
  }
  return null;
}

function level() {
  const d = world.data;
  const was = P.data;
  if (d === was) return;
  P.data = d;
  const key = d && typeof d.lv === "number" ? `${d.lv}:${d.n}` : "";
  if (key === levelKey && !(d && was && !d.run && d.at === d.was && d.at !== was.at)) return;
  levelKey = key;
  stale = P.L ? known : 0;
  P.death = null;
  begun = d ? d.run || 0 : 0;
  ending = begun;
  P.L = levelOf(d);
  P.plates.length = 0;
  P.open.length = 0;
  if (P.L) {
    chart(P.L);
    for (let i = 0; i < P.L.gates.length; i++) P.open[i] = 0;
    for (let i = 0; i < P.L.plates.length; i++) P.plates[i] = 0;
  }
  if (hooks.level) hooks.level(P.L);
}

export function compose(dt, now) {
  level();
  const L = P.L;
  if (!L || !P.data) return;
  collect();
  P.tick = tickNow();
  P.clock = clockOf(P.data, P.tick);
  for (const kind in BY) for (const r of P[BY[kind]]) if (r) moveThing(r, dt, now);
  for (const r of P.pans) if (r) moveThing(r, dt, now);
  for (const kind of ONE) if (kind !== "door" && P[kind]) moveThing(P[kind], dt, now);
  let sum = 0;
  steps++;
  for (const r of P.dogs) {
    if (!r) continue;
    moveDog(r, dt, now);
    sum += r.f.jc;
  }
  if (L.rope) {
    round++;
    for (const r of P.dogs) if (r) hang(r, dt, 0);
  }
  for (const r of P.bombs) if (r) carry(r, dt);
  if (P.key) carry(P.key, dt);
  if (P.lantern) carry(P.lantern, dt);
  bumps(now);
  if ((sum & 1) !== P.parity) {
    P.parity = sum & 1;
    P.flipAt = now;
    if (hooks.flip) hooks.flip(now);
  }
  P.seat = P.mine ? P.mine.f.s & 1 : -1;
  shift(dt);
  dying(now);
  P.tide = null;
  P.ball = null;
  if (L.chase) {
    chaseAt(L.chase, clockFor(L.chase, now), chased);
    if (L.chase.kind === "tide") P.tide = chased.y;
    else P.ball = chased;
  }
  weigh();
}
