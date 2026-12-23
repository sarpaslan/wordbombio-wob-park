import { DOG_H, DOG_W, PHYS } from "../levels/kit.js";
import { SONGS } from "../levels/songs.js";
import { clockOf } from "./motion.js";

const { TICK, EPS } = PHYS;
const HALF = DOG_W / 2;

export const RUN = {
  X0: 10,
  V: 3,
  JUMP: 9,
  GRAVITY: 12,
  HOP: 24,
  CUT: 6,
  GLIDE: 1.55,
  FLARE: 60,
  MAX_FALL: 14,
  EARLY: 0.4,
  LATE: 0.15,
  TILE_LATE: 0.45,
  BUFFER: 0.4,
  SLACK: 0.22,
  REACH: 2,
  ABOVE: 1.25,
  STEP: 0.75,
  SPREAD: 5,
  BUBBLE: 1.2,
  CARRY: 1,
};

const HIGH = 1.6;
const PRESS = 10;
const COL = 2;
const LOOK = 16;
const DOG_ANIM = { idle: 0, walk: 1, jump: 2, fall: 3, push: 4 };

const SOLID = 0;
const THIN = 1;
const DRUM = 2;
const SLAM = 3;
const PIPE = 4;
const CRATE = 5;

const plans = new WeakMap();
const boxAt = { y: 0, h: 0 };
const push = { x: 0, y: 0 };

function tempoOf(id) {
  const song = SONGS[id];
  const out = [];
  let clock = (song.lead_in || 0) * TICK;
  song.tempo.forEach(([beat, bpm], i) => {
    if (i) clock += (beat - song.tempo[i - 1][0]) / out[i - 1].rate;
    out.push({ beat, clock, rate: bpm / 60 / TICK });
  });
  return out;
}

const tempos = new Map();

function tempo(id) {
  let t = tempos.get(id);
  if (!t) {
    t = tempoOf(id);
    tempos.set(id, t);
  }
  return t;
}

export function beatAt(L, clock) {
  const t = tempo(L.song);
  let i = t.length - 1;
  while (i > 0 && t[i].clock > clock) i--;
  return t[i].beat + (clock - t[i].clock) * t[i].rate;
}

export function clockAt(L, beat) {
  const t = tempo(L.song);
  let i = t.length - 1;
  while (i > 0 && t[i].beat > beat) i--;
  return t[i].clock + (beat - t[i].beat) / t[i].rate;
}

export const beatX = (beat) => RUN.X0 + RUN.V * beat;

export function runX(L, clock) {
  const beat = beatAt(L, clock);
  return beatX(L.out && beat > L.out ? L.out : beat);
}

function strike(beats, hold, beat, rise, fall) {
  let best = 0;
  for (let i = 0; i < beats.length; i++) {
    const t = beat - beats[i];
    if (t < -HIGH || t > hold + fall) continue;
    let v = 0;
    if (t < -rise) v = 0;
    else if (t < 0) v = ((t + rise) / rise) * ((t + rise) / rise);
    else if (t <= hold) v = 1;
    else v = 1 - (t - hold) / fall;
    if (v > best) best = v;
  }
  return best;
}

function windup(beats, beat) {
  for (let i = 0; i < beats.length; i++) {
    const t = beat - beats[i];
    if (t > -0.6 && t <= -0.15) return Math.min(1, (t + 0.6) / 0.25);
  }
  return 0;
}

export function slamAt(s, beat) {
  const down = strike(s.beats, s.hold || 0.75, beat, 0.15, 0.4);
  return down > 0 ? s.drop * down : -0.4 * windup(s.beats, beat);
}

export function pipeAt(p, beat) {
  return p.up * strike(p.beats, p.hold || 1, beat, 0.25, 0.5);
}

export function shoveAt(s, beat, out = push) {
  const t = Math.max(0, Math.min(s.b1, beat) - s.b0);
  out.x = s.x + RUN.V * t;
  const f = Math.max(0, beat - s.b1);
  out.y = s.y + Math.min(s.h, 24 * f * f);
  return out;
}

function planOf(L) {
  const known = plans.get(L);
  if (known && known.solids === L.solids && known.notes === L.notes) return known;
  const things = [];
  const add = (type, list) => list.forEach((s) => things.push({ type, x: s.x, w: s.w, s, y: s.y }));
  add(SOLID, L.solids.filter((s) => !s.plank));
  add(THIN, L.solids.filter((s) => s.plank));
  add(THIN, L.steps);
  add(DRUM, L.drums);
  add(SLAM, L.slams);
  add(PIPE, L.pipes);
  for (const s of L.shoves) things.push({ type: CRATE, x: s.x + RUN.V * (s.b1 - s.b0), w: s.w, s, y: s.y + s.h });
  const near = [];
  const deep = [];
  for (let c = 0; c * COL <= L.w; c++) {
    near.push(things.filter((t) => t.x < (c + 1) * COL + HALF && t.x + t.w > c * COL - HALF));
    let low = 0;
    for (const t of things) if (t.type !== SLAM && t.x < (c + 1) * COL + LOOK && t.x + t.w > c * COL - LOOK) low = Math.max(low, t.y);
    deep.push(low + HIGH);
  }
  const items = [...L.notes, ...L.tiles].sort((a, b) => a.i - b.i);
  const plan = { solids: L.solids, notes: L.notes, near, deep, items, rests: [] };
  plans.set(L, plan);
  for (let b = 0; b <= SONGS[L.song].beats; b++) {
    const y = restAt(plan, b);
    if (y !== null) plan.rests.push({ b, y });
  }
  return plan;
}

const cell = (list, x) => list[Math.max(0, Math.min(list.length - 1, Math.floor(x / COL)))];

function restAt(plan, b) {
  let y = null;
  for (let q = b - 0.25; q <= b + 0.75; q += 0.125) {
    const x = beatX(q);
    let top = Infinity;
    for (const t of cell(plan.near, x)) {
      if (x + 0.4 <= t.x || x - 0.4 >= t.x + t.w) continue;
      if (t.type === DRUM) return null;
      if (t.type === CRATE && b < t.s.b1) return null;
      if (t.type === SLAM && slamAt(t.s, q) < t.s.drop - 0.01) continue;
      top = Math.min(top, shape(t, q).y);
    }
    if (top === Infinity || (y !== null && Math.abs(top - y) > RUN.STEP)) return null;
    y = top;
  }
  return y;
}

export function restAfter(L, beat) {
  const { rests } = planOf(L);
  let lo = 0;
  let hi = rests.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (rests[mid].b < beat) lo = mid + 1;
    else hi = mid;
  }
  return rests[lo];
}

export const itemsOf = (L) => planOf(L).items;

function shape(t, beat) {
  const s = t.s;
  boxAt.y = t.y;
  boxAt.h = s.h || 0.5;
  if (t.type === SLAM) boxAt.y = s.y + slamAt(s, beat);
  else if (t.type === PIPE) {
    const up = pipeAt(s, beat);
    boxAt.y = s.y - up;
    boxAt.h = s.h + up;
  }
  return boxAt;
}

export const touch = { drum: null, tile: null, crash: false, landed: false, leap: false };

function fly(me, held, L, beat, db) {
  const plan = planOf(L);
  const x = beatX(beat);
  touch.drum = null;
  touch.tile = null;
  touch.crash = false;
  touch.landed = false;
  const was = me.y;
  const stood = me.gr === 1;
  if (!stood) {
    if (!held && !me.bo && me.vy < -RUN.CUT) me.vy = -RUN.CUT;
    const v = me.vy;
    let to = Math.min(RUN.MAX_FALL, v + (me.bg || RUN.GRAVITY) * db);
    if (held && !me.bu && !me.bg && to > RUN.GLIDE) to = v > RUN.GLIDE ? Math.max(RUN.GLIDE, v - RUN.FLARE * db) : RUN.GLIDE;
    me.vy = to;
    me.y += ((v + to) / 2) * db;
  }
  const list = cell(plan.near, x);
  let floor = null;
  let top = Infinity;
  let wall = Infinity;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (x + HALF - EPS <= t.x || x - HALF + EPS >= t.x + t.w) continue;
    if (t.type === CRATE && beat < t.s.b1) continue;
    const b = shape(t, beat);
    const sunk = me.y - b.y;
    const thin = t.type !== SOLID && t.type !== CRATE;
    if (stood) {
      if (Math.abs(sunk) <= RUN.STEP + EPS) {
        if (b.y < top) {
          top = b.y;
          floor = t;
        }
      } else if (!thin && sunk > 0 && me.y - DOG_H < b.y + b.h - EPS) wall = Math.min(wall, b.y);
      continue;
    }
    if (sunk < -EPS) continue;
    if (me.vy >= 0 && (was <= b.y + EPS || sunk <= RUN.STEP)) {
      if (b.y < top) {
        top = b.y;
        floor = t;
      }
      continue;
    }
    if (thin || sunk <= RUN.STEP) continue;
    const under = b.y + b.h;
    if (me.y - DOG_H >= under - EPS) continue;
    if (me.vy < 0 && was - DOG_H >= under - EPS) {
      me.y = under + DOG_H;
      me.vy = 0;
    } else wall = Math.min(wall, b.y);
  }
  touch.crash = wall < Infinity && (!floor || top - wall > RUN.STEP + EPS);
  if (!touch.crash && me.vy < 0) {
    for (let i = me.ni; i < plan.items.length; i++) {
      const t = plan.items[i];
      if (t.b > beat + 1) break;
      if (!t.ch || Math.abs(x - t.x - 1) >= 1 + HALF - EPS) continue;
      const under = t.y + 2;
      if (was - DOG_H < under - EPS || me.y - DOG_H >= under) continue;
      me.y = under + DOG_H;
      me.vy = 0;
      touch.tile = t;
      break;
    }
  }
  if (touch.crash) return;
  if (floor) {
    touch.landed = !stood;
    me.y = top;
    me.vy = 0;
    me.gr = 1;
    me.bo = 0;
    me.bg = 0;
    if (floor.type === DRUM && beat >= floor.s.b - EPS / 4) touch.drum = floor.s;
  } else {
    me.gr = 0;
    if (me.y > cell(plan.deep, x)) touch.crash = true;
  }
}

function toss(me, drum, beat) {
  const left = Math.max(drum.len * 0.6, drum.b + drum.len - beat);
  const small = drum.len <= 1;
  me.bg = small ? RUN.HOP : 0;
  me.vy = -((drum.rise - (drum.y - me.y)) / left + ((me.bg || RUN.GRAVITY) * left) / 2);
  me.gr = 0;
  me.bo = 1;
  me.co = 0;
}

export function move(me, held, press, L, beat, db) {
  touch.leap = false;
  me.bu = press ? Math.ceil(RUN.BUFFER / db) : Math.max(0, me.bu - 1);
  if (me.bu && (me.gr || me.co)) {
    me.vy = -RUN.JUMP;
    me.gr = 0;
    me.bo = 0;
    me.bu = 0;
    me.co = 0;
    touch.leap = true;
  }
  const stood = me.gr === 1;
  fly(me, held, L, beat, db);
  if (touch.crash) return;
  me.co = me.gr || stood ? Math.ceil(RUN.SLACK / db) : Math.max(0, me.co - 1);
  if (touch.drum) toss(me, touch.drum, beat);
}

export function dropIn(L, clock, out) {
  const beat = beatAt(L, clock);
  const rest = restAfter(L, beat + RUN.CARRY);
  out.y = rest.y - RUN.BUBBLE;
  out.ticks = Math.max(1, Math.ceil(clockAt(L, rest.b) - clock));
  return out;
}

const drop = { y: 0, ticks: 0 };

function wrapUp(me, w, L, clock) {
  dropIn(L, clock, drop);
  me.bb = w.tick + drop.ticks;
  me.vy = 0;
  me.gr = 0;
  me.bo = 0;
  me.bg = 0;
  me.co = 0;
  w.cue("bubble");
}

function listen(me, w, L, beat) {
  const { items } = planOf(L);
  const cx = beatX(beat);
  const above = me.bb ? RUN.REACH : RUN.ABOVE;
  for (let i = me.ni; i < items.length; i++) {
    const n = items[i];
    if (n.b - RUN.EARLY > beat) break;
    const bit = 1 << (i & 31);
    if (me.nm & bit) continue;
    const up = me.y - DOG_H / 2 - (n.ch ? n.y + 1 : n.y);
    const got = n.ch && !me.bb ? touch.tile === n : n.b + RUN.LATE >= beat && up <= above && up >= -RUN.REACH && Math.abs(cx - (n.ch ? n.x + 1 : n.x)) <= RUN.REACH;
    if (!got) continue;
    me.nm |= bit;
    me.nc++;
    w.cue("note");
  }
  while (me.ni < items.length) {
    const n = items[me.ni];
    if (n.b + (n.ch ? RUN.TILE_LATE : RUN.LATE) >= beat) break;
    if (!(me.nm & (1 << (me.ni & 31))) && n.b + 1 > beat) w.cue("miss");
    me.ni++;
    me.nm &= ~(1 << ((me.ni + 15) & 31));
  }
}

function start(me, L, run) {
  me.parent = null;
  me.y = L.spawn.y;
  me.vx = 0;
  me.vy = 0;
  me.gr = 1;
  me.co = 0;
  me.bu = 0;
  me.bo = 0;
  me.bg = 0;
  me.ps = 0;
  me.lt = 0;
  me.mv = 0;
  me.pp = 0;
  me.l = 0;
  me.in = 0;
  me.dd = 0;
  me.nw = 0;
  me.wk = 0;
  me.bb = 0;
  me.nc = 0;
  me.ni = 0;
  me.nm = 0;
  me.a = DOG_ANIM.idle;
  me.rs = run;
}

export function stepRunner(me, input, w, L) {
  const D = w.data;
  const jump = input.jump === true;
  const press = jump && !me.jh;
  me.jh = jump ? 1 : 0;
  if (me.rs !== D.run && w.tick >= D.at - PRESS) {
    start(me, L, D.run);
    w.cue("back");
  }
  if (me.in) return;
  const clock = me.rs === D.run ? w.tick - D.at : clockOf(D, w.tick);
  if (clock <= 0) {
    me.x = runX(L, 0);
    if (me.bb) return;
    me.gr = 1;
    return;
  }
  const beat = beatAt(L, clock);
  const db = beat - beatAt(L, clock - 1);
  me.x = runX(L, clock);
  me.nw = 0;
  if (L.out && beat >= L.out) {
    listen(me, w, L, beat);
    me.in = 1;
    me.bb = 0;
    me.vy = 0;
    me.x = L.door.x + L.door.w / 2;
    me.y = L.door.y + L.door.h;
    me.a = DOG_ANIM.idle;
    w.cue("enter");
    return;
  }
  if (me.bb && w.tick < me.bb) {
    const y = restAfter(L, beatAt(L, clock + me.bb - w.tick) - 0.1).y - RUN.BUBBLE;
    me.y += (y - me.y) * Math.min(1, db * 4);
    me.a = DOG_ANIM.fall;
    me.bu = 0;
    listen(me, w, L, beat);
    return;
  }
  if (me.bb) {
    me.bb = 0;
    me.vy = 0;
    me.gr = 0;
    w.cue("pop");
  }
  const fell = me.vy;
  move(me, jump, press, L, beat, db);
  if (touch.leap) {
    me.jc = (me.jc + 1) & 255;
    w.cue("jump");
  }
  if (touch.crash) {
    wrapUp(me, w, L, clock);
    listen(me, w, L, beat);
    return;
  }
  if (touch.drum) w.cue("drum");
  else if (touch.landed && fell > 5) w.cue("land");
  listen(me, w, L, beat);
  me.a = me.gr ? DOG_ANIM.walk : me.vy < 0 ? DOG_ANIM.jump : jump ? RUN.SPREAD : DOG_ANIM.fall;
  if (me.gr) for (const s of L.shoves) if (beat >= s.b0 && beat < s.b1) me.a = DOG_ANIM.push;
}
