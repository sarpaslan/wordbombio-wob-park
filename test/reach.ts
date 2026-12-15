import { DOG_H, DOG_W, type Level, type Rect } from "../client/levels.js";
import { PHYS, liftAt, napAt } from "../client/world.js";

const DT = 1 / 60;
const HALF = DOG_W / 2;
const EPS = PHYS.EPS;
const Q = 2;
const TOWER = 5;
const SAMPLES = 10;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Stand {
  x: number;
  y: number;
  lift: number;
  sample: number;
}

interface World {
  L: Level;
  walls: Box[];
  tops: Box[];
  lifts: Box[][];
  helpers: number;
  hazard: (x: number, y: number) => boolean;
}

export interface Crate {
  x: number;
  y: number;
}

export interface Reach {
  stands: Stand[];
  hits: Set<Stand>[];
  after: (goal: number) => Stand[];
}

function overlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function makeWorld(L: Level, crates: Crate[], open: boolean[], helpers: number): World {
  const walls: Box[] = [...L.solids];
  L.gates.forEach((g, i) => {
    if (!open[i]) walls.push(g);
  });
  crates.forEach((c, i) => walls.push({ x: c.x, y: c.y, w: L.crates[i].w, h: L.crates[i].h }));
  const lifts = L.movers.map((m) => {
    const out: Box[] = [];
    const pos = { x: 0, y: 0 };
    for (let k = 0; k < SAMPLES; k++) {
      liftAt(m, Math.round((k / SAMPLES) * m.period * 60), pos);
      out.push({ x: pos.x, y: pos.y, w: m.w, h: m.h });
    }
    return out;
  });
  const hurt = { x: 0, y: 0, w: DOG_W - 0.5, h: DOG_H - 0.45 };
  const hazard = (x: number, y: number) => {
    if (y > L.h + 2) return true;
    hurt.x = x - HALF + 0.25;
    hurt.y = y - DOG_H + 0.4;
    for (const s of L.spikes) if (overlap(hurt, s)) return true;
    for (const t of L.traps) if (overlap(hurt, t)) return true;
    for (const s of L.water) if (x > s.x && x < s.x + s.w && y > s.y + 0.6) return true;
    return false;
  };
  return { L, walls, tops: walls, lifts, helpers, hazard };
}

function onSpring(L: Level, x: number, y: number): boolean {
  for (const s of L.springs) {
    if (Math.min(x + HALF, s.x + s.w) - Math.max(x - HALF, s.x) < 0.5) continue;
    if (Math.abs(y - (s.y + s.h)) < 0.35) return true;
  }
  return false;
}

function supported(W: World, x: number, y: number, lift: number, sample: number): boolean {
  const fx = x - HALF + EPS;
  const fw = DOG_W - 2 * EPS;
  for (const b of W.tops) if (fx < b.x + b.w && fx + fw > b.x && Math.abs(b.y - y) <= EPS * 2) return true;
  if (lift >= 0) {
    const b = W.lifts[lift][sample];
    if (fx < b.x + b.w && fx + fw > b.x && Math.abs(b.y - y) <= EPS * 2) return true;
  }
  return false;
}

function moveX(W: World, x: number, y: number, dx: number): number {
  if (dx === 0) return x;
  const dir = dx > 0 ? 1 : -1;
  const top = y - DOG_H + EPS;
  const bottom = y - EPS;
  let allow = Math.abs(dx);
  for (const b of W.walls) {
    if (b.y >= bottom || b.y + b.h <= top) continue;
    const gap = dir > 0 ? b.x - (x + HALF) : x - HALF - (b.x + b.w);
    if (gap < -0.6 || gap >= allow) continue;
    allow = Math.max(0, gap);
  }
  return Math.max(HALF, Math.min(W.L.w - HALF, x + dir * allow));
}

interface Flight {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  hold: number;
  lift: number;
  sample: number;
}

function land(W: World, f: Flight, dy: number): { y: number; lift: number; sample: number } | null {
  const fx = f.x - HALF + EPS;
  const fw = DOG_W - 2 * EPS;
  let best = Infinity;
  let lift = -1;
  let sample = 0;
  for (const b of W.tops) {
    if (fx >= b.x + b.w || fx + fw <= b.x) continue;
    if (b.y >= f.y - EPS && b.y <= f.y + dy + EPS && b.y < best) {
      best = b.y;
      lift = -1;
    }
  }
  for (let i = 0; i < W.lifts.length; i++) {
    const list = W.lifts[i];
    for (let k = 0; k < list.length; k++) {
      const b = list[k];
      if (fx >= b.x + b.w || fx + fw <= b.x) continue;
      if (b.y >= f.y - EPS && b.y <= f.y + dy + EPS && b.y < best) {
        best = b.y;
        lift = i;
        sample = k;
      }
    }
  }
  return best === Infinity ? null : { y: best, lift, sample };
}

function fly(W: World, f: Flight, seen: (x: number, y: number) => void): Stand | null {
  for (let t = 0; t < 400; t++) {
    const target = (t < f.hold ? f.dir : 0) * PHYS.SPEED;
    if (f.vx < target) f.vx = Math.min(target, f.vx + PHYS.AIR_ACCEL * DT);
    else if (f.vx > target) f.vx = Math.max(target, f.vx - PHYS.AIR_ACCEL * DT);
    f.vy = Math.min(PHYS.MAX_FALL, f.vy + (f.vy > 0 ? PHYS.FALL_GRAVITY : PHYS.GRAVITY) * DT);
    f.x = moveX(W, f.x, f.y, f.vx * DT);
    let dy = f.vy * DT;
    if (dy >= 0) {
      const hit = land(W, f, dy);
      if (hit) {
        f.y = hit.y;
        seen(f.x, f.y);
        if (W.hazard(f.x, f.y)) return null;
        if (hit.lift < 0 && onSpring(W.L, f.x, f.y)) {
          if (napAt(W.L, f.x, f.y)) return null;
          f.vy = -PHYS.SPRING_SPEED;
          continue;
        }
        return { x: f.x, y: f.y, lift: hit.lift, sample: hit.sample };
      }
    } else {
      const head = f.y - DOG_H;
      const fx = f.x - HALF + EPS;
      const fw = DOG_W - 2 * EPS;
      for (const b of W.walls) {
        if (fx >= b.x + b.w || fx + fw <= b.x) continue;
        const under = b.y + b.h;
        if (under <= head + EPS && under > head + dy - EPS) {
          dy = under - head;
          f.vy = 0;
        }
      }
    }
    f.y += dy;
    seen(f.x, f.y);
    if (W.hazard(f.x, f.y)) return null;
  }
  return null;
}

function clear(W: World, x: number, y: number, h: number): boolean {
  const col = { x: x - HALF + 0.05, y: y - h, w: DOG_W - 0.1, h: h - 0.05 };
  for (const b of W.walls) if (overlap(col, b)) return false;
  return true;
}

export function reach(L: Level, crates: Crate[], open: boolean[], helpers: number, from: Stand[], goals: Box[]): Reach {
  const W = makeWorld(L, crates, open, helpers);
  const keyOf = (s: Stand) => (s.lift >= 0 ? `L${s.lift}:${Math.round((s.x - W.lifts[s.lift][s.sample].x) * Q)}` : `${Math.round(s.x * Q)}:${Math.round(s.y * Q)}`);
  const seen = new Map<string, Stand>();
  const queue: Stand[] = [];
  const hits = goals.map(() => new Set<Stand>());
  const body = { x: 0, y: 0, w: DOG_W, h: DOG_H };
  const touch = (x: number, y: number, origin: Stand) => {
    body.x = x - HALF;
    body.y = y - DOG_H;
    for (let i = 0; i < goals.length; i++) if (overlap(body, goals[i])) hits[i].add(origin);
  };
  const add = (s: Stand) => {
    const k = keyOf(s);
    if (seen.has(k)) return;
    seen.set(k, s);
    queue.push(s);
  };
  for (const s of from) add(s);
  const record = (origin: Stand) => (x: number, y: number) => touch(x, y, origin);
  const landed: { from: Stand; at: Stand }[] = [];
  while (queue.length) {
    const s = queue.pop() as Stand;
    const spots: Stand[] = [];
    if (s.lift >= 0) {
      const off = s.x - W.lifts[s.lift][s.sample].x;
      for (let k = 0; k < SAMPLES; k++) {
        const b = W.lifts[s.lift][k];
        spots.push({ x: b.x + off, y: b.y, lift: s.lift, sample: k });
      }
    } else spots.push(s);
    for (const p of spots) {
      if (W.hazard(p.x, p.y)) continue;
      touch(p.x, p.y, s);
      for (const dir of [-1, 1]) {
        let x = p.x;
        let vx = 0;
        for (let t = 0; t < 30; t++) {
          vx = Math.min(PHYS.SPEED, vx + PHYS.ACCEL * DT);
          const nx = moveX(W, x, p.y, dir * vx * DT);
          if (Math.abs(nx - x) < 1e-6) break;
          x = nx;
          touch(x, p.y, s);
          if (W.hazard(x, p.y)) break;
          if (!supported(W, x, p.y, p.lift, p.sample)) {
            const end = fly(W, { x, y: p.y, vx: dir * vx, vy: 0, dir, hold: 999, lift: -1, sample: 0 }, record(s));
            if (end) {
              add(end);
              landed.push({ from: s, at: end });
            }
            break;
          }
          if (p.lift < 0 && onSpring(L, x, p.y)) {
            if (napAt(L, x, p.y)) break;
            for (const hold of [0, 8, 999]) {
              const end = fly(W, { x, y: p.y, vx: dir * vx, vy: -PHYS.SPRING_SPEED, dir, hold, lift: -1, sample: 0 }, record(s));
              if (end) {
                add(end);
                landed.push({ from: s, at: end });
              }
            }
            break;
          }
          if (p.lift < 0) add({ x, y: p.y, lift: -1, sample: 0 });
        }
      }
      if (napAt(L, p.x, p.y)) continue;
      const tower = Math.min(W.helpers, TOWER);
      for (let j = 0; j <= tower; j++) {
        const y0 = p.y - j * DOG_H;
        if (j > 0 && !clear(W, p.x, p.y, (j + 1) * DOG_H)) break;
        for (const dir of [-1, 0, 1]) {
          const holds = dir === 0 ? [0] : [5, 12, 999];
          for (const hold of holds) {
            for (const run of dir === 0 ? [0] : [0, 1]) {
              const end = fly(W, { x: p.x, y: y0, vx: run * dir * PHYS.SPEED, vy: -PHYS.JUMP_SPEED, dir, hold, lift: -1, sample: 0 }, record(s));
              if (end) {
                add(end);
                landed.push({ from: s, at: end });
              }
            }
          }
        }
      }
    }
  }
  return {
    stands: [...seen.values()],
    hits,
    after: (goal) => {
      const origins = hits[goal];
      const out: Stand[] = [...origins];
      for (const l of landed) if (origins.has(l.from)) out.push(l.at);
      return out;
    },
  };
}

function plateHas(p: Rect & { need: number }, x: number, w: number, bottom: number): boolean {
  return x + w > p.x + 0.1 && x < p.x + p.w - 0.1 && Math.abs(bottom - p.y) < 0.3;
}

function openGates(L: Level, crates: Crate[], holders: number[]): boolean[] {
  const groups = new Map<string, boolean>();
  L.plates.forEach((p, i) => {
    if (p.gate === undefined) return;
    let n = holders[i] ?? 0;
    crates.forEach((c, k) => {
      if (plateHas(p, c.x, L.crates[k].w, c.y + L.crates[k].h)) n++;
    });
    const key = `${p.gate}:${p.group ?? 0}`;
    groups.set(key, (groups.get(key) ?? true) && n >= p.need);
  });
  return L.gates.map((_, g) => [...groups.entries()].some(([k, ok]) => ok && k.startsWith(`${g}:`)));
}

function pushes(L: Level, crates: Crate[], R: Reach, team: number, open: boolean[]): Crate[][] {
  const out: Crate[][] = [];
  const walls: Box[] = [...L.solids];
  L.gates.forEach((g, i) => {
    if (!open[i]) walls.push(g);
  });
  crates.forEach((c, i) => {
    const spec = L.crates[i];
    if (spec.weight > team) return;
    const bottom = c.y + spec.h;
    const others = crates.map((o, k) => ({ x: o.x, y: o.y, w: L.crates[k].w, h: L.crates[k].h })).filter((_, k) => k !== i);
    for (const dir of [1, -1]) {
      const can = R.stands.some((s) => s.lift < 0 && Math.abs(s.y - bottom) < 0.02 && (dir > 0 ? c.x - (s.x + HALF) : s.x - HALF - (c.x + spec.w)) > -0.05 && (dir > 0 ? c.x - (s.x + HALF) : s.x - HALF - (c.x + spec.w)) < 1.2);
      if (!can) continue;
      let x = c.x;
      let y = c.y;
      for (let step = 0; step < 400; step++) {
        const nx = x + dir * 0.25;
        const box = { x: nx, y: y + EPS, w: spec.w, h: spec.h - 2 * EPS };
        if ([...walls, ...others].some((b) => overlap(box, b))) break;
        x = nx;
        let held = 0;
        for (const b of [...walls, ...others]) {
          if (Math.abs(b.y - (y + spec.h)) > EPS) continue;
          const o = Math.min(x + spec.w, b.x + b.w) - Math.max(x, b.x);
          if (o > 0) held += o;
        }
        if (held < 0.5) {
          x += dir * held;
          let best = Infinity;
          for (const b of [...walls, ...others]) {
            if (Math.min(x + spec.w, b.x + b.w) - Math.max(x, b.x) <= EPS) continue;
            if (b.y >= y + spec.h - EPS && b.y < best) best = b.y;
          }
          if (best === Infinity || best > L.h) break;
          const next = crates.slice();
          next[i] = { x, y: best - spec.h };
          out.push(next);
          break;
        }
        const onPlate = L.plates.some((p) => plateHas(p, x, spec.w, y + spec.h));
        if (onPlate && !L.plates.some((p) => plateHas(p, x - dir * 0.25, spec.w, y + spec.h))) {
          const next = crates.slice();
          next[i] = { x, y };
          out.push(next);
        }
      }
      const wall = walls.some((b) => b.y < y + spec.h - 0.1 && b.y + b.h > y + 0.1 && Math.abs(dir > 0 ? b.x - (x + spec.w) : x - (b.x + b.w)) < 0.3);
      const parked = L.plates.some((p) => plateHas(p, x, spec.w, y + spec.h));
      if (spec.weight === 1 && (wall || parked) && Math.abs(x - c.x) > 0.01 && y === c.y) {
        const next = crates.slice();
        next[i] = { x, y };
        out.push(next);
      }
    }
  });
  return out;
}

export interface Verdict {
  key: boolean;
  door: boolean;
  all: boolean;
  why: string;
}

export function solve(L: Level, n: number): Verdict {
  const start: Stand[] = L.spots.slice(0, n).filter((s, i, a) => a.findIndex((o) => o.x === s.x) === i).map((s) => ({ x: s.x, y: L.spawn.y, lift: -1, sample: 0 }));
  const keyBox = L.key ? { x: L.key.x, y: L.key.y, w: 1, h: 1.5 } : null;
  const doorBox = L.door ? { x: L.door.x + 0.4, y: L.door.y, w: L.door.w - 0.8, h: L.door.h } : null;
  const initial = L.crates.map((c) => ({ x: c.x, y: c.y }));
  const seen = new Set<string>();
  const queue: Crate[][] = [initial];
  const verdict: Verdict = { key: false, door: false, all: false, why: "" };
  let budget = 160;
  while (queue.length && budget-- > 0) {
    const crates = queue.shift() as Crate[];
    const id = crates.map((c) => `${Math.round(c.x * 4)},${Math.round(c.y * 4)}`).join("|");
    if (seen.has(id)) continue;
    seen.add(id);
    const free = openGates(L, crates, []);
    const goals = [keyBox ?? { x: -9, y: -9, w: 0, h: 0 }, doorBox ?? { x: -9, y: -9, w: 0, h: 0 }];
    const R0 = reach(L, crates, free, n - 1, start, goals);
    const holders = L.plates.map(() => 0);
    let spare = n - 1;
    const want = openGates(L, crates, L.plates.map((p) => p.need));
    const helped = L.plates.map((p, i) => {
      if (p.gate === undefined || !want[p.gate] || free[p.gate]) return false;
      let have = 0;
      crates.forEach((c, k) => {
        if (plateHas(p, c.x, L.crates[k].w, c.y + L.crates[k].h)) have++;
      });
      const need = Math.max(0, p.need - have);
      if (need === 0) return true;
      const on = R0.stands.some((s) => s.lift < 0 && plateHas(p, s.x - HALF, DOG_W, s.y));
      if (!on || need > spare) return false;
      holders[i] = need;
      spare -= need;
      return true;
    });
    const open = openGates(L, crates, holders.map((h, i) => (helped[i] ? h : 0)));
    const R1 = open.some((o, i) => o && !free[i]) ? reach(L, crates, open, spare, R0.stands, goals) : R0;
    if (keyBox && R1.hits[0].size > 0) {
      verdict.key = true;
      if (doorBox && !verdict.door) {
        const R2 = reach(L, crates, open, spare, R1.after(0), goals);
        if (R2.hits[1].size > 0) verdict.door = true;
      }
    }
    if (doorBox && R0.hits[1].size > 0) verdict.all = true;
    if (verdict.key && verdict.door && verdict.all) return verdict;
    for (const next of pushes(L, crates, R1, n - (n - 1 - spare), open)) queue.push(next);
  }
  verdict.why = `key ${verdict.key} door ${verdict.door} everyone ${verdict.all} after ${seen.size} crate layouts`;
  return verdict;
}
