import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, startOf, type Frost, type Rect } from "../client/levels.js";
import { pathAt } from "../client/world.js";
import { clears, Pack, park, type Bot, type Moves } from "./play.js";

const FIRST = startOf("peaks");
const COUNTS = [1, 3, 8];

type Step = [from: number, to: number, y: number];

const TICK = 0.016;
const lead = (p: Pack, dir = 1) => [...p.bots].sort((a, b) => (b.x - a.x) * dir);
const holder = (p: Pack) => p.bots.find((b) => b.e.id === p.all("key")[0]?.parent);
const seen = (b: Bot, other: Bot) => b.view.entities.find((o) => o.kind === "dog" && o.owner === other.sid);
const riding = (b: Bot) => b.pack.bots.some((d) => d !== b && Math.abs(d.y - DOG_H - b.y) < 0.3 && Math.abs(d.x - b.x) < DOG_W);
const slick = (b: Bot) => b.pack.level.solids.some((s) => s.ice && Math.abs(s.y - b.y) < 0.1 && b.x > s.x && b.x < s.x + s.w);

function* until(b: Bot, dir: number, cond: () => boolean, what: string, ms = 20000): Moves {
  b.move(dir);
  yield* b.wait(cond, ms, what);
}

function* near(b: Bot, x: number | (() => number), slop = 0.2, ms = 15000): Moves {
  const goal = typeof x === "number" ? () => x : x;
  let still = 0;
  let calm = 0;
  let was = goal() - b.x;
  for (let left = ms; calm < 3 && still < 320 + b.pack.lag * 2; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never came near ${goal()}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const off = goal() - b.x;
    const v = (was - off) / TICK;
    was = off;
    const dir = Math.sign(off);
    const there = Math.abs(off) < slop;
    calm = there && Math.abs(v) < 0.8 ? calm + 1 : 0;
    still = !there && Math.abs(v) < 1 ? still + 16 : 0;
    const late = slick(b) && v * dir > 0 && (v * v) / 20 > Math.abs(off) - slop;
    b.move(there ? 0 : late ? -dir : dir);
    yield;
  }
  b.move(0);
  yield;
}

function* march(b: Bot, x: number, ms = 20000): Moves {
  const dir = x > b.x ? 1 : -1;
  let still = 0;
  let was = b.x;
  for (let left = ms; (x - b.x) * dir > 0 || !b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never marched to ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move((x - b.x) * dir > 0 ? dir : 0);
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    b.press(still > 160 && still < 500);
    if (still > 900) still = 0;
    yield;
  }
  b.move(0);
  b.press(false);
}

function* row(b: Bot, x: number, floor: number): Moves {
  for (let tries = 0; tries < 8; tries++) {
    yield* near(b, x);
    if (b.y > floor - 0.1) return;
    yield* until(b, -1, () => b.y > floor - 0.1 && b.ground, "a spot on the ground", 4000);
    b.move(0);
    yield* b.pause(400);
  }
}

function settle(p: Pack, spot: (i: number) => number, floor: number, dir = 1): void {
  const done = new Set<Bot>();
  p.play(...lead(p, dir).map(function* (b, i): Moves {
    const goal = spot(i);
    let still = 0;
    let calm = 0;
    let was = b.x;
    for (let left = 20000; done.size < p.bots.length; left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never settled at ${goal.toFixed(1)}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      const off = goal - b.x;
      const there = Math.abs(off) < 0.15;
      const high = b.y < floor - 0.2;
      calm = Math.abs(off) < 0.4 && !high && b.ground ? calm + 16 : 0;
      if (calm > 200) done.add(b);
      else done.delete(b);
      still = Math.abs(off) > 0.4 && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
      was = b.x;
      b.move(there ? 0 : Math.sign(off));
      b.press(still > 240 + i * 48 && still < 640 + i * 48);
      if (still > 1100 + i * 48) still = 0;
      yield;
    }
    b.move(0);
    b.press(false);
  }));
}

function* climb(b: Bot, steps: Step[], tries = 14): Moves {
  for (let k = 0; k < tries; k++) {
    yield* b.wait(() => b.ground, 5000, "some ground");
    const next = steps.find((s) => s[2] < b.y - 0.3);
    if (!next) return;
    yield* near(b, next[0]);
    yield* b.hop(next[1]);
  }
  throw new Error(`${b.sid} never got up to ${steps[steps.length - 1][2]}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

function* leap(b: Bot, edge: number, x: number, fromHeads = false): Moves {
  const dir = x > b.x ? 1 : -1;
  for (let left = 20000; !(b.ground && (riding(b) ? fromHeads && (b.x - edge) * dir > -1.4 : (b.x - edge) * dir > 0.2)); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got a footing at ${edge}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    if (b.ground && (x - b.x) * dir < 0.5) return;
    b.press(false);
    b.move(!fromHeads && riding(b) && Math.abs(b.x - edge) < 1.6 ? -dir : dir);
    yield;
  }
  for (let left = 4000; b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never lifted off at ${b.x.toFixed(2)}`);
    b.press(left % 480 > 80);
    yield;
  }
  for (let left = 4000; !b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never landed near ${x}`);
    b.move(Math.abs(b.x - x) < 0.25 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
  b.press(false);
  b.move(0);
  yield;
}

function inTurn(line: Bot[], dir: number, past: (i: number) => number, way: (b: Bot, i: number) => Moves): Moves[] {
  return line.map(function* (b, i): Moves {
    const ahead = line[i - 1];
    if (ahead) yield* b.wait(() => ((seen(b, ahead)?.x ?? 999 * dir) - past(i)) * dir > 0, 90000, `${ahead.sid} to pass ${past(i)}`);
    yield* way(b, i);
  });
}

function* home(b: Bot): Moves {
  const door = b.pack.level.door!;
  const x = door.x + door.w / 2;
  let still = 0;
  let was = b.x;
  for (let left = 40000; !b.home; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got in the door, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    assert.ok(Math.abs(b.y - door.y - door.h) < 7, `${b.sid} is far from the door, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const open = b.pack.all("door")[0].op || holder(b.pack) === b;
    const side = b.x < x ? -1 : 1;
    const goal = open ? x : x + side * (3 + b.i * 1.5);
    const off = goal - b.x;
    b.move(Math.abs(off) < 0.3 ? 0 : Math.sign(off));
    still = Math.abs(off) > 0.5 && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    b.press(still > 200 + b.i * 60 && still < 700);
    if (still > 1000) still = 0;
    yield;
  }
  b.press(false);
  b.move(0);
}

const alone = (p: Pack, b: Bot) => b.ground && !p.bots.some((d) => d !== b && d.ground && Math.abs(d.y - b.y) > 1 && Math.abs(d.y - b.y) < 2 && Math.abs(d.x - b.x) < DOG_W);

function* board(b: Bot, onto: Bot): Moves {
  const seated = () => b.ground && Math.abs(b.y - onto.y + DOG_H) < 0.2 && Math.abs(b.x - onto.x) < 1.3;
  for (let tries = 0; !seated(); tries++) {
    if (tries > 6) throw new Error(`${b.sid} never got on ${onto.sid}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const side = b.x < onto.x ? -1 : 1;
    if (Math.abs(b.x - onto.x) > 2.4) yield* march(b, onto.x + side * 2);
    yield* b.hop(onto.x);
    yield* b.pause(60);
  }
  yield* near(b, onto.x);
}

function deckUnder(p: Pack, b: Bot): [number, number] {
  const tops = [
    ...p.level.solids.map((s) => ({ x: s.x, w: s.w, y: s.y })),
    ...p.all("crate").map((c, i) => ({ x: c.x, w: p.level.crates[i].w, y: c.y - p.level.crates[i].h })),
  ];
  const at = tops.find((s) => Math.abs(s.y - b.y) < 0.2 && b.x + DOG_W / 2 > s.x && b.x - DOG_W / 2 < s.x + s.w);
  assert.ok(at, `something under ${b.sid}`);
  return [at.x + DOG_W / 2, at.x + at.w - DOG_W / 2];
}

function unpile(p: Pack, crowd: Bot[]): void {
  for (let tries = 0; crowd.some(riding); tries++) {
    if (tries > 12) throw new Error("the pile never came apart");
    const b = crowd.filter(riding).sort((a, c) => a.y - c.y)[0];
    const low = p.bots.filter((d) => d !== b && !riding(d));
    const [lo, hi] = deckUnder(p, low.sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0]);
    const spot = low.flatMap((d) => [d.x - 1.6, d.x + 1.6])
      .filter((x) => x >= lo && x <= hi && low.every((d) => Math.abs(d.x - x) > 1.55))
      .sort((a, c) => Math.abs(a - b.x) - Math.abs(c - b.x))[0];
    if (spot === undefined) throw new Error(`no room to come down for ${b.sid}`);
    p.play(near(b, spot));
    p.idle(300);
  }
}

function stack(p: Pack, high: number, x: number, crowd = p.bots): Bot[] {
  unpile(p, crowd);
  const singles = crowd.filter((b) => alone(p, b)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
  if (high === 1) {
    assert.ok(singles[0], "a dog to stand on");
    return [singles[0]];
  }
  for (const base of singles) {
    const sides = [singles.filter((b) => b.x < base.x), singles.filter((b) => b.x > base.x)];
    const side = sides.find((s) => s.length >= high - 1);
    if (!side) continue;
    const upper = stack(p, high - 1, base.x, side);
    const mover = upper[0];
    p.play(board(mover, base));
    p.play(near(mover, base.x));
    return [base, ...upper];
  }
  throw new Error(`no ${high} dogs to stack at ${x}`);
}

function grab(p: Pack, high: number, x: number): void {
  for (let tries = 0; !holder(p); tries++) {
    if (tries > 3) throw new Error("nobody got the key");
    const tower = stack(p, high, x);
    p.idle(150 + p.lag);
    p.play(tower[tower.length - 1].hop(x));
    p.idle(100 + p.lag * 2);
  }
}

function topFirst(p: Pack, dir = 1): Bot[] {
  const left = lead(p, dir);
  const line: Bot[] = [];
  while (left.length) {
    let b = left[0];
    for (let up: Bot | undefined = b; up; up = left.find((o) => o !== b && Math.abs(b.y - DOG_H - o.y) < 0.3 && Math.abs(o.x - b.x) < DOG_W)) b = up;
    line.push(...left.splice(left.indexOf(b), 1));
  }
  return line;
}

function shove(p: Pack, crate: number, crew: Bot[], dir: number, stop: () => boolean): void {
  for (const b of crew) p.play(until(b, dir, () => Number(b.me.fields.lt) > 0, "a grip"));
  p.play(crew[0].wait(stop, 12000, "the crate at the edge"));
  for (const b of crew) b.move(0);
}

function run(index: number, n: number, solution: (p: Pack) => void, line: { lag?: number; jitter?: number } = {}): void {
  clears(FIRST + index, n, solution, line);
}

function open(index: number, n: number): Pack {
  const p = new Pack(park(n, { lv: FIRST + index }), n);
  assert.ok(p.level.name);
  return p;
}

function put(p: Pack, b: Bot, x: number, y: number): void {
  p.t.game.world.set(b.e, { x, y, vx: 0, vy: 0 });
  p.idle(400);
  assert.ok(Math.abs(b.x - x) < 0.6, `${b.sid} stands at ${b.x.toFixed(2)}, not at ${x}`);
}

function* charge(b: Bot, edge: number, x: number): Moves {
  const dir = x > b.x ? 1 : -1;
  yield* until(b, dir, () => (b.x - edge) * dir > 0, "the run-up", 5000);
  b.press(true);
  yield* b.wait(() => !b.ground, 500, "the leap");
  for (let left = 5000; !b.ground && left > 0; left -= 16) {
    b.move(Math.abs(b.x - x) < 0.25 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
  b.press(false);
  b.move(0);
}

function dies(p: Pack, moves: Moves, cause: string): void {
  assert.throws(() => p.play(moves), new RegExp(`died of ${cause}`));
}

function firstSnow(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const [stone, sled] = p.all("crate");
  const [first, second] = L.crates;
  const bed = L.spikes[0];
  const far = L.spikes[1];
  const R = L.w;
  let order = lead(p);
  p.play(...order.map(function* (b, i): Moves {
    yield* b.pause(i * 420);
    yield* march(b, 34);
    yield* climb(b, [[37.6, 41, 38], [43.3, 48, 36], [50.8, 54, 34], [55.3, 58.5, 32]]);
    yield* near(b, first.x - 0.9 - i * 1.55);
  }));
  order = lead(p);
  shove(p, 0, order.slice(0, first.weight), 1, () => stone.x >= bed.x - 0.6);
  p.play(order[0].wait(() => Number(stone.vx) === 0, 6000, "the stone to stop"));
  order = lead(p);
  p.play(...inTurn(order, 1, () => bed.x + 2, function* (b, i): Moves {
    yield* leap(b, bed.x - 1.25, stone.x + 2);
    yield* leap(b, stone.x + first.w - 1, bed.x + 9.5);
    yield* climb(b, [[R - 14, R - 11.5, 29], [R - 10.4, R - 8, 27], [R - 7.4, R - 5, 25], [R - 4.4, R - 2, 23], [R - 3.2, R - 8.5, 21]]);
    yield* near(b, second.x + second.w + 0.9 + i * 1.55);
  }));
  order = lead(p, -1);
  const riders = order.slice(0, n - second.weight);
  const pushers = order.slice(n - second.weight);
  const rear = second.x + second.w;
  p.play(...riders.map(function* (b, i): Moves {
    yield* b.pause(i * 700);
    yield* climb(b, [[rear + 0.9, rear - 1.2, sled.y - second.h]]);
    yield* near(b, second.x + 0.75 + i * DOG_W);
  }));
  for (const b of pushers) p.play(near(b, rear + 0.9));
  shove(p, 1, pushers, -1, () => sled.x + second.w <= far.x + far.w + 1.2);
  p.play(order[0].wait(() => Number(sled.vx) === 0, 6000, "the sled to stop"));
  p.play(...pushers.map((b, i) => near(b, far.x + far.w + 5 + i * 1.6)));
  for (const [i, b] of lead(p, -1).filter((d) => pushers.includes(d)).entries()) p.play(function* (): Moves {
    yield* leap(b, far.x + far.w + 1.7, sled.x + second.w - 1.5);
    yield* near(b, () => sled.x + 0.75 + (riders.length + i) * DOG_W);
  }());
  grab(p, Math.min(n, 3), L.key!.x + 0.5);
  const slabs = L.solids.filter((s) => s.ice && s.h === 1 && s.x < far.x && s.y < 23).sort((a, b) => b.x - a.x);
  const floor = L.solids.find((s) => s.h === 3)!;
  p.play(...inTurn(topFirst(p, -1), -1, () => far.x - 7, function* (b): Moves {
    yield* leap(b, sled.x + 0.1, far.x - 3, true);
    yield* near(b, floor.x + 1.2);
    for (const [k, s] of slabs.entries()) {
      yield* leap(b, (k ? slabs[k - 1].x : floor.x) + 0.6, s.x + s.w - 2);
    }
    yield* leap(b, (slabs.length ? slabs[slabs.length - 1].x : floor.x) + 0.6, 17);
    yield* home(b);
  }));
}

function holdTight(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const G = L.spawn!.y;
  const [gust, , surf, gale] = L.winds;
  const beat = (b: Bot, period: number) => b.clock / 60 / period;
  const rocks = L.solids.filter((s) => s.w === 2 && s.h === 2).map((s) => s.x);
  const order = lead(p);
  const crate = p.all("crate")[0];
  const spec = L.crates[0];
  p.play(...order.map(function* (b, i): Moves {
    const lane = i % 2;
    const wave = Math.floor(i / 2);
    if (wave === 0) yield* near(b, 15.5 - lane * 1.55);
    const mate = lane ? order[i - 1] : undefined;
    const ahead = (x: number) => (mate ? b.wait(() => (seen(b, mate)?.x ?? 999) > x, 90000, `${mate.sid} to pass ${x}`) : b.pause(16));
    const lull = (k: number) => b.wait(() => {
      const t = beat(b, gust.period);
      const late = (t % 1) * gust.period - gust.on + 0.1;
      return Math.floor(t) >= wave * 2 + k && late > 0 && late < 0.4;
    }, 90000, "a lull");
    for (const [k, x] of rocks.entries()) {
      yield* lull(k);
      if (k) {
        yield* ahead(k === 2 ? 46 : rocks[k - 1]);
        yield* march(b, rocks[k - 1] + 0.5);
      }
      if (k === 2) {
        while (b.x < 41 || (b.x < 46 && riding(b))) {
          yield* march(b, 41.8);
          yield* b.wait(() => {
            const t = (beat(b, gust.period) % 1) * gust.period;
            return t > gust.on && t < gust.period - 0.9 && !p.bots.some((o) => o !== b && (seen(b, o)?.x ?? 0) > b.x + 0.2 && (seen(b, o)?.x ?? 0) < 49.8);
          }, 20000, "a lull at the pit");
        }
        yield* leap(b, 43, 48);
      }
      yield* near(b, x - 0.9 - lane * 1.55);
      if (Math.abs(b.x - x) > 5) yield* march(b, x - 0.9 - lane * 1.55);
    }
    yield* lull(rocks.length);
    yield* ahead(rocks[2]);
    yield* march(b, 67);
    yield* row(b, spec.x - 0.9 - i * 1.6, G);
  }));
  for (const [i, b] of lead(p).entries()) p.play(row(b, spec.x - 0.9 - i * 1.6, G));
  p.play(...order.map((b) => until(b, 1, () => Number(crate.st) === 3, "the crate over the pit")));
  for (const b of p.bots) b.move(0);
  p.idle(900 + p.lag);
  const M = L.solids.find((s) => s.ice)!.y;
  const T = L.door!.y + 3;
  p.play(...lead(p).map(function* (b, i): Moves {
    yield* b.pause(i * 350);
    const windy = () => b.wait(() => {
      const t = (beat(b, surf.period) % 1) * surf.period;
      return t > 0.1 && t < 0.4;
    }, 9000, "the wind");
    for (let tries = 0; b.y > M + 1 || b.x > 81; tries++) {
      if (tries > 3) throw new Error(`${b.sid} never got over the chasms, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      if (b.y > G - 1 && b.x < 109) yield* march(b, 109.5);
      yield* climb(b, [[111.1, 114, G - 2], [115.1, 118, G - 4], [119.1, 122, G - 6], [123.1, 126, G - 8], [126.6, 129, G - 10], [128, 123.5, M]]);
      yield* near(b, 113.9 + (i % 5) * 1.55);
      yield* windy();
      yield* leap(b, 112.4, 101);
      if (b.y > M + 1) continue;
      if ((beat(b, surf.period) % 1) * surf.period > 1.7) {
        yield* b.wait(() => {
          b.move(b.x < 97 ? 1 : 0);
          return (beat(b, surf.period) % 1) * surf.period > surf.on;
        }, 9000, "the wind to rest");
        yield* near(b, 91);
        yield* windy();
      }
      yield* leap(b, 88.4, 77);
    }
    yield* near(b, 74.4);
    yield* b.hop(70.5);
    yield* near(b, 69);
    yield* windy();
    yield* leap(b, 67.4, 58);
    yield* march(b, 35);
    yield* climb(b, [[30.9, 28, M - 2], [26.9, 24, M - 4], [22.9, 20, M - 6], [18.9, 16, M - 8], [14.9, 12, M - 10], [13.4, 18.5, T]]);
    yield* march(b, 19 + (n - i) * 1.5);
  }));
  const b0 = gale.x;
  const b1 = b0 + gale.w;
  for (const [i, b] of lead(p).entries()) p.play(row(b, b0 - 1.2 - i * 1.6, T));
  const line = lead(p);
  if (n === 1) {
    p.play(until(line[0], 1, () => line[0].x > b1 + 1, "the far side"));
    p.play(line[0].hop(b1 + 4.5));
  } else {
    const high = Math.round((T + 0.6 - L.key!.y - 1.5) / 1.5);
    const teams: Bot[][] = [];
    for (let i = 0; i + high <= n; i += high) teams.push(line.slice(i, i + high));
    teams[teams.length - 1].push(...line.slice(teams.length * high));
    let parked = 0;
    for (const t of teams) {
      const tower = stack(p, t.length, b0 - 1, t);
      p.play(until(tower[0], 1, () => tower[0].x > b1 + 1.5, "the far side", 40000));
      tower[0].move(0);
      p.play(...[...tower].reverse().map(function* (b, k): Moves {
        yield* b.pause(k * 400);
        yield* near(b, b1 + 3.5 + (n - parked++) * 1.55);
      }));
    }
  }
  assert.ok(holder(p), "the key came along");
  p.each((b) => home(b));
}

const phase = (b: Bot, z: Frost) => (b.clock / 60 + z.at) % (z.period || 1);
const fz = (b: Bot) => Number(b.me.fields.fz);
const pace = (b: Bot) => Number(b.me.fields.mv);

function* tap(b: Bot, dir: number): Moves {
  b.move(dir);
  while (fz(b)) {
    b.press(true);
    yield* b.pause(48);
    b.press(false);
    yield* b.pause(48);
  }
}

function* chill(b: Bot, z: Frost, reach = z.x): Moves {
  if (b.x < z.x - 5) yield* near(b, z.x - 3.5);
  yield* b.wait(() => !z.period || (phase(b, z) > 0.05 && phase(b, z) + Math.max(0, reach - b.x) / 7 + 0.15 < z.on - 0.15), 20000, "the jet");
  for (let left = 3000; !fz(b); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never froze at ${z.x}, at ${b.x.toFixed(2)}`);
    b.move(1);
    yield;
  }
  b.move(0);
}

function* thaw(b: Bot, x: number, on: number): Moves {
  let still = 0;
  let was = b.x;
  yield* b.wait(() => {
    still = Math.abs(b.x - was) < 0.005 ? still + 16 : 0;
    was = b.x;
    return b.x > x || still > 400;
  }, 12000, `sliding past ${x}`);
  yield* tap(b, 1);
  for (let left = 8000; b.x < on || !b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never ran on to ${on}, at ${b.x.toFixed(2)}`);
    b.move(b.x < on ? 1 : 0);
    yield;
  }
  b.move(0);
}

function* amble(b: Bot, x: number, floor: number): Moves {
  const low = b.pack.level.frosts.filter((z) => z.h < 2);
  let still = 0;
  let was = b.x;
  for (let left = 25000; b.x < x || !b.ground || (riding(b) && b.x < x + 2) || b.y < floor - 0.2; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got to ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    if (fz(b)) yield* tap(b, 1);
    const jet = low.some((z) => b.x > z.x - 1.2 && b.x < z.x + z.w);
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if (still > 160 && b.ground && !jet && !riding(b) && x - b.x < 13 && b.pack.bots.some((o) => o !== b && o.x - b.x > 1 && o.x - b.x < 1.8 && Math.abs(o.y - b.y) < 0.3)) break;
    b.press(jet || (still > 240 && still < 500));
    if (still > 900) still = 0;
    b.move(b.ground && riding(b) && x - b.x < 13 ? -1 : b.x < x || b.y < floor - 0.2 ? 1 : 0);
    yield;
  }
  b.press(false);
  b.move(0);
  if (b.x < x + 1) return;
  yield* tap(b, -1);
  yield* near(b, x, 0.4);
}

function* cross(b: Bot, pond: Rect, floor: number): Moves {
  const over = pond.x + pond.w;
  let hold = 0;
  let sure = false;
  for (let left = 20000; b.x < over + 0.4 || !b.ground || (b.x < over + 3 && b.y < floor - 0.2); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got over the pond, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const raft = b.ground && b.y > floor + 0.2;
    if (raft) sure = true;
    if (b.ground && (raft || !riding(b)) && hold < -60 && (raft ? b.x > over - 1.5 : b.x > pond.x + 0.2 && b.x < pond.x + 1)) hold = 400;
    b.press(hold > 0);
    hold -= 16;
    const stuck = b.ground && !raft && riding(b) && b.x > pond.x - 3 && b.x < pond.x + 1.6;
    b.move(stuck ? -1 : b.ground || sure || b.x > over - 0.7 ? 1 : b.x < over - 1 ? 1 : 0);
    yield;
  }
  b.press(false);
  b.move(0);
}

function* shuffle(b: Bot, ahead: Bot | undefined, z: Frost, past: number): Moves {
  if (!ahead) return;
  for (let left = 90000; !ahead.home && (seen(b, ahead)?.x ?? 999) < past; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} waited in line at ${b.x.toFixed(2)}`);
    b.move(b.x < z.x - 3.5 && (seen(b, ahead)?.x ?? 999) - b.x > 1.9 ? 1 : 0);
    yield;
  }
}

function* sled(b: Bot, z: Frost, goal: number, ahead?: Bot, off = z.x + z.w + 1, gap = 2): Moves {
  yield* shuffle(b, ahead, z, z.x + gap);
  yield* chill(b, z);
  yield* thaw(b, off, goal);
}

function* pass(b: Bot, z: Frost): Moves {
  if (b.x < z.x - 5) yield* near(b, z.x - 0.9);
  yield* b.wait(() => phase(b, z) > z.on - Math.max(0, z.x - b.x - 1) / 7 && phase(b, z) < z.period - 0.5 - (z.x - b.x) / 7, 20000, "the jet to rest");
  for (let left = 9000; b.x < z.x + z.w + 0.6 || fz(b); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got past the jet, at ${b.x.toFixed(2)}`);
    if (fz(b)) yield* tap(b, 1);
    b.move(1);
    yield;
  }
}

function ferry(p: Pack, pond: Rect, z: Frost, rest: (i: number) => number, floor: number): void {
  const over = pond.x + pond.w;
  const [cold, ...crew] = lead(p);
  p.play(chill(cold, z));
  if (!crew.length) {
    p.play(thaw(cold, over - 1.2, over + 1));
    p.play(amble(cold, rest(0), floor));
    return;
  }
  p.play(cold.wait(() => pace(cold) === 0, 5000, "the cube to stop"));
  p.play(function* (): Moves {
    yield* pass(crew[0], z);
    yield* until(crew[0], 1, () => cold.x > pond.x - 0.4, "the push", 9000);
    crew[0].move(0);
  }());
  p.play(...crew.map(function* (b, i): Moves {
    if (!i) return;
    if (i > 1) yield* shuffle(b, crew[i - 1], z, z.x - 0.5);
    yield* pass(b, z);
    yield* near(b, pond.x - 2.6 - i * 1.6, 0.3);
  }));
  p.play(cold.wait(() => cold.x > over - 1, 14000, "the ferry"));
  p.play(...crew.map(function* (b, i): Moves {
    if (i) yield* b.wait(() => (seen(b, crew[i - 1])?.x ?? 0) > over + 0.4, 60000, "its turn");
    yield* cross(b, pond, floor);
    yield* amble(b, rest(i), floor);
  }));
  p.play(function* (): Moves {
    yield* tap(cold, 1);
    yield* cold.wait(() => cold.ground && cold.x > over, 4000, "the bank");
    cold.move(0);
    yield* amble(cold, rest(crew.length), floor);
  }());
}

function pupsicle(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const [first, slide, dip, , foot, low] = L.frosts;
  const pond = L.water[0];
  const G = pond.y - 1;
  const wall = foot.x + 11;
  const field = L.spikes[4];
  const F = field.y + 0.5;
  const high = Math.min(n, 3);
  let line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* sled(b, first, slide.x - 2 - i * 1.6, line[i - 1]);
  }));
  settle(p, (i) => slide.x - 2 - i * 1.6, 12);
  line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* sled(b, slide, dip.x - 1.5 - i * 1.6, line[i - 1], slide.x + 19.6, 8);
  }));
  settle(p, (i) => dip.x - 1.5 - i * 1.6, G);
  ferry(p, pond, dip, (i) => foot.x - 1.6 - i * 1.6, G);
  settle(p, (i) => foot.x - 1.6 - i * 1.6, G);
  if (n === 1) {
    const [b] = p.bots;
    p.play(chill(b, foot));
    p.play(thaw(b, wall - 0.9, wall - 1.2));
    p.play(climb(b, [[wall - 0.76, wall + 1.5, F]]));
  } else {
    const [cold, ...rest] = lead(p);
    const need = L.plates[0].need;
    p.play(chill(cold, foot));
    p.play(cold.wait(() => pace(cold) === 0, 5000, "the cube at the wall"));
    p.play(...inTurn(rest, 1, () => wall - 2, function* (b, i): Moves {
      yield* pass(b, foot);
      yield* leap(b, foot.x + 6.4, cold.x);
      yield* b.hop(wall + 1.5);
      if (i < need) return yield* near(b, wall + 4 - i * 1.6);
      yield* march(b, wall + 5.6);
      yield* leap(b, wall + 6.8, wall + 13, true);
      yield* march(b, low.x - 1.6 - (i - need) * 1.6);
    }));
    p.play(function* (): Moves {
      yield* tap(cold, 1);
      yield* until(cold, 1, () => cold.x > wall + 3, "the tunnel");
      yield* climb(cold, [[wall + 8.1, wall + 10.5, G - 1.75], [wall + 11.2, wall + 13.5, F]]);
    }());
    p.play(...rest.slice(0, need).map(function* (b, i): Moves {
      yield* b.pause(i * 400);
      yield* leap(b, wall + 6.8, wall + 13);
    }));
  }
  settle(p, (i) => low.x - 1.6 - i * 1.6, F);
  const key = L.key!.x + 0.5;
  const on = field.x + field.w;
  const up = on + 10 + n * 0.8;
  const away = function* (b: Bot): Moves {
    if (fz(b)) yield* tap(b, 1);
    yield* leap(b, on + 1.1, on + 6, true);
    yield* march(b, up - 1);
    yield* climb(b, [[up - 0.9, up + 2, F - 2], [up + 3.1, up + 6, F - 4]]);
    yield* march(b, up + 5 + b.i * 1.2);
  };
  if (n === 1) {
    const [b] = p.bots;
    p.play(function* (): Moves {
      yield* chill(b, low);
      yield* b.wait(() => b.x > key - 4.5, 4000, "the key ahead");
      for (let k = 0; k < 4; k++) yield* b.jump(32);
      yield* b.wait(() => b.x > key - 2, 4000, "the key");
      yield* tap(b, 1);
      yield* away(b);
    }());
  } else {
    const crowd = lead(p).slice(0, n - high);
    p.play(...crowd.map(function* (b, i): Moves {
      yield* sled(b, low, on + 1.2, crowd[i - 1], on - 0.4);
      yield* away(b);
    }));
    const tower = stack(p, high, low.x - 2, p.bots.filter((b) => !crowd.includes(b)));
    const top = tower[high - 1];
    p.play(chill(tower[0], low), function* (): Moves {
      yield* top.wait(() => top.x > key - 2.6, 20000, "the key ahead");
      top.press(true);
      top.move(1);
      yield* top.wait(() => holder(p) === top, 1500, "the key");
      top.press(false);
      top.move(0);
    }());
    p.play(tower[0].wait(() => tower[0].x > on + 0.8, 6000, "the far side"));
    p.play(tap(tower[0], 0));
    p.idle(900);
    p.play(...[...tower].reverse().map(function* (b, i): Moves {
      yield* b.pause(i * 500);
      yield* away(b);
    }));
  }
  assert.ok(holder(p), "the key came along");
  p.each((b) => home(b));
}

const beatOf = (b: Bot, z: { period: number; at: number }) => (((b.clock / 60 + z.at) % z.period) + z.period) % z.period;

function* soar(b: Bot, x: number, y: number, x1: number): Moves {
  for (let left = 16000; b.y > y; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never rose to ${y}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(Math.abs(b.x - x) < 0.3 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
  const dir = x1 > x ? 1 : -1;
  yield* until(b, dir, () => (b.x - x1) * dir > 0, `drifting to ${x1}`, 6000);
  b.move(0);
}

function* shoulder(b: Bot, dir: number, cond: () => boolean, ms = 20000): Moves {
  let still = 0;
  let was = b.x;
  for (let left = ms; !cond(); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never shouldered through, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    b.press(still > 160 && still < 500);
    if (still > 900) still = 0;
    yield;
  }
  b.press(false);
  b.move(0);
}

function* hover(b: Bot, x: number, cond: () => boolean, ms = 12000): Moves {
  for (let left = ms; !cond(); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} hovered too long at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(Math.abs(b.x - x) < 0.3 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
}

function updraft(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const M = 26;
  const P = 24;
  const T = 9;
  const c = 37;
  const e = c + 32;
  const well = e + 13 + n * 1.5;
  const [, one, two, three, four, sink] = L.winds;
  const rocks = L.winds.slice(6, -1);
  const columns = [one, two, three, four];
  const line = lead(p);
  const heavy = Math.min(n, 5);
  p.play(...inTurn(line, 1, () => 23.5, function* (b, i): Moves {
    if (i > 5) yield* b.wait(() => (seen(b, line[i - 5])?.x ?? 0) > c + 2, 60000, "room on the ledge");
    yield* soar(b, 20.5, M - 0.6, 24);
    yield* row(b, c - 1.6 - (i > 4 ? i - 4 : i) * 1.6, M);
    if (i) yield* b.wait(() => (seen(b, line[i - 1])?.x ?? 0) > two.x, 60000, "the column to be free");
    yield* until(b, 1, () => b.x > c + 0.1 && b.ground, "the brink");
    b.press(true);
    yield* b.wait(() => b.x > one.x, 3000, "the first column");
    b.press(false);
    for (const [k, z] of columns.entries()) {
      const next = columns[k + 1];
      const mid = z.x + z.w / 2;
      if (next?.period) {
        yield* soar(b, mid, z.y + 1.6, z.x);
        yield* hover(b, mid, () => beatOf(b, next) < 0.9);
      }
      yield* soar(b, mid, z.y + 1.4, next ? next.x + 0.5 : e + 1);
    }
    yield* b.wait(() => b.ground, 4000, "solid snow");
    yield* march(b, well - 2 - i * 1.6);
  }));
  settle(p, (i) => well - 1.4 - i * 1.6, P);
  const rise = function* (b: Bot, i: number): Moves {
    yield* soar(b, well + 3, T - 0.8, well - 1);
    yield* b.wait(() => b.ground, 4000, "the summit");
    yield* march(b, well - 7 - n * 1.2 + i * 1.6);
  };
  if (n === 1) {
    const [b] = p.bots;
    p.play(function* (): Moves {
      yield* b.wait(() => beatOf(b, sink) > sink.on - 0.25 && beatOf(b, sink) < sink.on, 9000, "a lull");
      yield* until(b, 1, () => b.x > well + 0.5, "the shaft");
      yield* hover(b, well + 3, () => b.y > 36, 5000);
      yield* hover(b, well + 5, () => holder(p) === b, 5000);
      yield* rise(b, 0);
    }());
  } else {
    const tower = stack(p, heavy, well - 2, lead(p).slice(0, heavy));
    const [base] = tower;
    p.play(until(base, 1, () => base.x > well + 0.4, "the well"));
    p.play(hover(base, well + 3, () => base.y > 37, 15000));
    p.play(hover(base, well + 3, () => holder(p) === base && base.ground, 8000));
    p.play(near(base, well + 5.1));
    const rest = lead(p).filter((b) => !tower.includes(b));
    const queue = [...tower.reverse(), ...rest];
    p.play(...queue.map(function* (b, i): Moves {
      const ahead = queue[i - 1];
      if (ahead) yield* b.wait(() => (seen(b, ahead)?.y ?? 99) < P + 2, 60000, "room in the well");
      const pile = tower.filter((o) => o !== b && o.y > P + 4);
      if (rest.includes(b)) yield* shoulder(b, 1, () => b.x > well + 0.8);
      else if (pile.length) yield* until(b, -1, () => !b.ground && !riding(b), "off the pile", 4000);
      yield* rise(b, i);
    }));
  }
  const ride = lead(p, -1);
  p.play(...ride.map(function* (b, i): Moves {
    for (const [k, z] of rocks.entries()) {
      const ahead = ride[i - 1];
      const past = z.x - 1;
      if (ahead) yield* (k ? hover(b, rocks[k - 1].x + 3, () => (seen(b, ahead)?.x ?? 0) < past, 60000) : b.wait(() => (seen(b, ahead)?.x ?? 0) < past, 90000, "a free rock"));
      const from = rocks[k - 1];
      if (from) yield* soar(b, from.x + 3, T - 2, z.x + 5.2);
      else {
        yield* leap(b, well - 7.2 - n * 1.2, z.x + 4.5);
      }
    }
    const z = rocks[rocks.length - 1];
    yield* soar(b, z.x + 3, T - 2, 24);
    yield* b.wait(() => b.ground, 4000, "the last ledge");
    yield* home(b);
  }));
}

function* dash(b: Bot, x: number, pits: Rect[], done = () => false): Moves {
  const dir = x > b.x ? 1 : -1;
  let hold = 0;
  let still = 0;
  let was = b.x;
  for (let left = 40000; ((x - b.x) * dir > 0 || !b.ground) && !done(); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got to ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const pit = pits.find((z) => {
      const edge = dir > 0 ? z.x : z.x + z.w;
      return Math.abs(b.x - edge) < 0.75 && b.y < z.y;
    });
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if (b.ground && hold < -60 && ((pit && !riding(b)) || still > 200)) hold = 400;
    b.press(hold > 0);
    hold -= 16;
    b.move((x - b.x) * dir <= 0 ? 0 : pit && b.ground && riding(b) ? -dir : dir);
    yield;
  }
  b.press(false);
  b.move(0);
}

function avalanche(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const B = 32;
  const C = 50;
  const key = L.key!.x + 0.5;
  const [vent] = L.winds;
  const jet = L.frosts[0];
  const bed = L.spikes[4];
  const over = L.chase!.points[L.chase!.points.length - 2][0];
  const crate = p.all("crate")[0];
  const holes = L.solids.filter((s) => s.ground && s.y === C + 2.25);
  let line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* b.pause(i * 330);
    yield* dash(b, 72.5, L.spikes.slice(0, 3));
    yield* until(b, 1, () => b.y > B - 6, "the first drop", 5000);
    b.move(0);
  }));
  settle(p, (i) => key + 1.2 + i * 1.75, B, -1);
  grab(p, Math.min(n, 2), key);
  const [front, back] = [lead(p, -1).slice(0, 4), lead(p, -1).slice(4)];
  p.play(...front.map((b) => until(b, -1, () => Number(crate.st) === 3, "the crate over the pit")), ...back.map((b, i) => near(b, 64 + i * 1.7)));
  line = topFirst(p, -1);
  p.play(...line.map(function* (b, i): Moves {
    yield* b.pause(i * 200);
    yield* dash(b, 12.8, []);
    yield* until(b, -1, () => b.y > B + 5, "the second drop", 5000);
    yield* b.wait(() => b.ground, 5000, "the landing");
  }));
  settle(p, (i) => 18 - i * 1.75, C);
  line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* b.pause(i * 420);
    yield* until(b, 1, () => fz(b) > 0, "the jet");
    b.move(0);
    yield* thaw(b, bed.x + bed.w + 1, bed.x + bed.w + 1.4);
    const own = holes[holes.length - 1 - (i >> 1)];
    const spot = own.x + (i % 2 ? 0.85 : 2.65);
    yield* dash(b, own.x - 0.6, holes.filter((h) => h.x < own.x - 1));
    yield* until(b, 1, () => b.y > C + 0.5 && b.ground, "the hole", 4000);
    yield* near(b, spot);
  }));
  p.play(...line.map(function* (b, i): Moves {
    yield* b.wait(() => b.clock / 60 > over + 0.5, 90000, "the ball to roll by");
    yield* b.pause(i * 350);
    yield* dash(b, vent.x - 2.6 - i * 1.6, holes);
  }));
  settle(p, (i) => vent.x - 1.4 - i * 1.75, C);
  line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    if (i) yield* b.wait(() => (seen(b, line[i - 1])?.x ?? 0) > vent.x + 6, 60000, "the updraft");
    yield* soar(b, vent.x + 3, C - 7, vent.x + 8.8);
    yield* b.wait(() => b.ground, 4000, "the cliff");
    yield* home(b);
  }));
}

describe("First Snow", () => {
  for (const n of COUNTS) it(`first snow clears with ${n}`, () => run(0, n, firstSnow));
  it("first snow clears at 300 ms with 4", () => run(0, 4, firstSnow, { lag: 300, jitter: 40 }));
  it("first snow has beds nobody leaps", () => {
    for (const [bed, dir] of [[0, 1], [1, -1]]) {
      const p = open(0, 1);
      const [b] = p.bots;
      const z = p.level.spikes[bed];
      const edge = dir > 0 ? z.x : z.x + z.w;
      put(p, b, edge - dir * 1.5, z.y + 0.5);
      dies(p, charge(b, edge - dir * 0.8, edge + dir * 12), "spikes");
    }
  });
});

describe("Hold On Tight", () => {
  for (const n of COUNTS) it(`hold on tight clears with ${n}`, () => run(1, n, holdTight));
  it("hold on tight clears at 300 ms with 4", () => run(1, 4, holdTight, { lag: 300, jitter: 40 }));
  it("hold on tight has chasms only the wind carries over", () => {
    const p = open(1, 1);
    const [b] = p.bots;
    const surf = p.level.winds.find((z) => z.vx === -9)!;
    const M = surf.y + surf.h - 1;
    p.play(b.wait(() => beatOf(b, surf) > surf.on, 9000, "the wind to rest"));
    put(p, b, 89.8, M);
    p.play(charge(b, 88.2, 76));
    assert.ok(b.y > M + 5, `${b.sid} fell, at ${b.x.toFixed(1)}, ${b.y.toFixed(1)}`);
  });
  it("hold on tight blows a lone dog back", () => {
    const p = open(1, 3);
    const gale = p.level.winds[p.level.winds.length - 1];
    const [b] = p.bots;
    put(p, b, gale.x - 2, 22);
    p.play(function* (): Moves {
      for (let left = 6000; left > 0; left -= 16) {
        b.move(1);
        b.press(left % 900 > 500);
        assert.ok(b.x < gale.x + gale.w / 2, `${b.sid} got through alone`);
        yield;
      }
    }());
  });
});

describe("Pupsicle", () => {
  for (const n of COUNTS) it(`pupsicle clears with ${n}`, () => run(2, n, pupsicle));
  it("pupsicle clears at 300 ms with 4", () => run(2, 4, pupsicle, { lag: 300, jitter: 40 }));
  it("pupsicle has a pond and spikes for cubes only", () => {
    const p = open(2, 3);
    const [b] = p.bots;
    const pond = p.level.water[0];
    put(p, b, pond.x - 1.5, pond.y - 1);
    dies(p, charge(b, pond.x - 0.2, pond.x + 9), "water");
    const q = open(2, 3);
    const [c] = q.bots;
    const bed = q.level.spikes[4];
    put(q, c, bed.x - 1.5, bed.y + 0.5);
    dies(q, charge(c, bed.x - 0.8, bed.x + 14), "spikes");
  });
});

describe("Updraft", () => {
  for (const n of COUNTS) it(`updraft clears with ${n}`, () => run(3, n, updraft));
  it("updraft clears at 300 ms with 4", () => run(3, 4, updraft, { lag: 300, jitter: 40 }));
  it("updraft lets nobody sink alone", () => {
    const p = open(3, 3);
    const sink = p.level.winds[5];
    for (const b of p.bots) {
      put(p, b, sink.x - 2, 24);
      p.play(function* (): Moves {
        yield* until(b, 1, () => b.x > sink.x + 0.5, "the well", 4000);
        yield* hover(b, sink.x + 3, () => b.y < 12, 9000);
        assert.ok(b.y < 24, `${b.sid} rose, at ${b.y.toFixed(1)}`);
      }());
      put(p, b, 10 + b.i * 3, 38);
    }
    assert.ok(!holder(p), "the key is still down there");
  });
});

describe("Avalanche", () => {
  for (const n of COUNTS) it(`avalanche clears with ${n}`, () => run(4, n, avalanche));
  it("avalanche clears at 300 ms with 4", () => run(4, 4, avalanche, { lag: 300, jitter: 40 }));
  it("avalanche waits for nobody", () => {
    const p = open(4, 2);
    assert.throws(() => p.idle(9000) ?? assert.equal(p.deaths, 0, p.last), /died of ball/);
    const q = open(4, 2);
    const [b] = q.bots;
    const pit = q.level.spikes[3];
    put(q, b, pit.x + pit.w + 1.5, pit.y - 2.5);
    dies(q, charge(b, pit.x + pit.w + 0.2, pit.x - 6), "spikes");
  });
});
