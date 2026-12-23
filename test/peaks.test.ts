import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildLevel, DOG_H, DOG_W, startOf, type Frost, type Level, type Rect } from "../client/levels.js";
import { decoProblems } from "./deco.js";
import { clears, dogOf, lab, Pack, park, sids, where, type Bot, type Moves } from "./play.js";

const FIRST = startOf("peaks");
const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];
const G1 = 26;

function* until(b: Bot, dir: number, cond: () => boolean, what: string, ms = 20000): Moves {
  b.move(dir);
  yield* b.wait(cond, ms, what);
}

function* glide(b: Bot, x: number): Moves {
  for (let left = 12000; ; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never settled at ${x}, at ${b.x.toFixed(2)}`);
    const v = Number(b.e.vx);
    const off = x - b.x - v * Math.abs(v) * 0.06;
    if (Math.abs(x - b.x) < 0.4 && Math.abs(v) < 0.8) break;
    b.move(Math.abs(off) < 0.15 ? 0 : off > 0 ? 1 : -1);
    yield;
  }
  b.move(0);
}

function* near(b: Bot, x: number, slop = 0.15): Moves {
  let still = 0;
  let was = b.x;
  for (let left = 15000; Math.abs(b.x - x) > slop && still < 320; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never came near ${x}, at ${b.x.toFixed(2)}`);
    b.move(b.x < x ? 1 : -1);
    yield;
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
  }
  b.move(0);
  yield* b.pause(100);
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

function* march(b: Bot, x: number): Moves {
  const dir = x > b.x ? 1 : -1;
  let still = 0;
  let was = b.x;
  for (let left = 20000; (x - b.x) * dir > 0 || !b.ground; left -= 16) {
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

const riding = (b: Bot) => b.pack.bots.some((d) => d !== b && Math.abs(d.y - DOG_H - b.y) < 0.3 && Math.abs(d.x - b.x) < DOG_W);

const seen = (b: Bot, other: Bot) => sights(b).find((o) => o.sid === other.sid);

function* follow(b: Bot, ahead: Bot | undefined, x: number): Moves {
  if (ahead) yield* b.wait(() => (seen(b, ahead)?.x ?? 999) > x, 90000, `${ahead.sid} to pass ${x}`);
}

function inTurn(line: Bot[], past: number, way: (b: Bot, i: number) => Moves): Moves[] {
  return line.map(function* (b, i): Moves {
    yield* follow(b, line[i - 1], past);
    yield* way(b, i);
  });
}

function* leap(b: Bot, edge: number, x: number, fromHeads = false): Moves {
  const dir = x > b.x ? 1 : -1;
  for (let left = 20000; !(b.ground && (riding(b) ? fromHeads && (b.x - edge) * dir > -1.4 : (b.x - edge) * dir > 0.2)); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got a footing at ${edge}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    if (b.ground && (x - b.x) * dir < 0.5) return;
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

function* home(b: Bot): Moves {
  const door = b.pack.level.door!;
  const x = door.x + door.w / 2;
  let still = 0;
  let was = b.x;
  for (let left = 30000; !b.home; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got in the door, at ${b.x.toFixed(2)}`);
    b.move(Math.abs(b.x - x) < 0.3 ? 0 : b.x < x ? 1 : -1);
    still = holder(b.pack) === b && Math.abs(b.x - x) > 0.3 && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    b.press(still > 160 && still < 500);
    if (still > 900) still = 0;
    yield;
  }
  b.press(false);
  b.move(0);
}

function pushTo(p: Pack, crate: number, crew: Bot[], rear: number): void {
  const c = p.all("crate")[crate];
  for (const b of crew) p.play(until(b, 1, () => Number(b.e.lt) > 0, "a grip"));
  p.play(crew[0].wait(() => c.x >= rear, 12000, "the crate at the edge"));
  for (const b of crew) b.move(0);
}

const lead = (p: Pack) => [...p.bots].sort((a, b) => b.x - a.x);

function ownScreens(p: Pack): void {
  for (const b of p.bots) {
    const { world } = p.t.client(b.sid);
    const mine = () => world.mine!;
    let last = mine().x;
    let vx = 0;
    p.frames.push(() => {
      const { x } = mine();
      vx = (x - last) / 0.016;
      last = x;
    });
    Object.defineProperties(b, {
      e: { get: () => ({ ...dogOf(p.t, b.sid), ...mine().fields, vx, gr: ![2, 3].includes(mine().fields.a) }) },
      x: { get: () => mine().x },
      y: { get: () => mine().y },
    });
  }
}

function run(index: number, n: number, solution: (p: Pack) => void, line: { lag?: number; jitter?: number } = {}): void {
  clears(FIRST + index, n, (p) => {
    if (line.lag) ownScreens(p);
    solution(p);
  }, line);
}

function topFirst(p: Pack): Bot[] {
  const left = lead(p);
  const line: Bot[] = [];
  while (left.length) {
    let b = left[0];
    for (let up: Bot | undefined = b; up; up = left.find((o) => o !== b && Math.abs(b.y - DOG_H - o.y) < 0.3 && Math.abs(o.x - b.x) < DOG_W)) b = up;
    line.push(...left.splice(left.indexOf(b), 1));
  }
  return line;
}

function firstSnow(p: Pack): void {
  const L = p.level;
  const [stone, sled] = p.all("crate");
  const [first, second] = L.crates;
  const crew = first.weight;
  const f1 = first.x + 6;
  const f2 = second.x + second.w + 2;
  let order = lead(p);
  p.play(...order.map(function* (b, i): Moves {
    yield* follow(b, order[i - 1], b.x + 5);
    yield* leap(b, 33, 38 + (i % 3) * 0.5);
    yield* leap(b, 42, 48);
    yield* leap(b, 50.5, 56.5);
    yield* leap(b, 59, 64.5);
    yield* leap(b, 66.5, 72);
    yield* leap(b, 75, 79.5);
    yield* near(b, first.x - 0.9 - i * 1.55);
  }));
  pushTo(p, 0, order.slice(0, crew), f1 - 0.6);
  p.play(order[0].wait(() => Number(stone.vx) === 0, 6000, "the stone to stop"));
  order = lead(p);
  for (const [i, b] of [...order.entries()].reverse()) p.play(near(b, f1 - 3.5 - i * 1.6));
  p.play(...order.map(function* (b, i): Moves {
    yield* follow(b, order[i - 1], f1 + 2);
    yield* leap(b, f1 - 0.7, stone.x + 2);
    yield* b.walk(stone.x + 4);
    yield* leap(b, stone.x + first.w - 1, f1 + 9.5);
    yield* near(b, second.x - 0.9 - i * 1.55);
  }));
  const riders = order.slice(0, order.length - second.weight);
  const pushers = order.slice(order.length - second.weight);
  p.play(...riders.map(function* (b, i): Moves {
    yield* b.pause(i * 700);
    yield* near(b, second.x - 0.9);
    yield* b.hop(second.x + 1);
    for (let tries = 0; b.y > sled.y - second.h + 0.2; tries++) {
      if (tries > 6) throw new Error(`${b.sid} never got on the sled, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      yield* near(b, second.x - 1.4);
      yield* b.hop(second.x + 1);
    }
    yield* near(b, second.x + second.w - 0.75 - i * DOG_W);
  }));
  for (const b of pushers) p.play(near(b, second.x - 0.9));
  for (const b of pushers) p.play(until(b, 1, () => Number(b.e.lt) > 0, "a grip"));
  p.play(pushers[0].wait(() => sled.x >= f2 - 1.2, 12000, "the sled at the edge"));
  p.play(...lead(p).filter((b) => pushers.includes(b)).map(function* (b, i): Moves {
    if (i) yield* b.pause(60 + i * 100);
    yield* leap(b, f2 - (i ? 0.9 : 2), f2 + 6);
    yield* near(b, sled.x + second.w - 0.75);
  }));
  p.play(order[0].wait(() => Number(sled.vx) === 0, 6000, "the sled to stop"));
  const key = L.key!.x + 0.5;
  grab(p, Math.min(n(p), 3), key);
  const door = L.door!;
  p.play(...inTurn(topFirst(p), door.x - 10, function* (b): Moves {
    yield* leap(b, sled.x + second.w - 0.1, door.x - 4, true);
    yield* home(b);
  }));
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

const holder = (p: Pack) => p.bots.find((b) => b.e.id === p.all("key")[0]?.parent);

function grab(p: Pack, high: number, x: number): void {
  const tower = stack(p, high, x);
  const top = tower[tower.length - 1];
  p.play(top.hop(x));
  assert.ok(holder(p), "somebody has the key");
}

const n = (p: Pack) => p.bots.length;

function holdTight(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const [gust, gap, gale, tail] = L.winds;
  const beat = (z: typeof gust, b: Bot) => (p.t.client(b.sid).world.tick - Number(p.t.game.world.data!.at)) / 60 / z.period;
  const fresh = (z: typeof gust, b: Bot, from: number) => {
    const t = (beat(z, b) % 1) * z.period - from;
    return t > 0 && t < 0.4;
  };
  const rocks = L.solids.filter((s) => s.w === 2 && s.h === 2).map((s) => s.x);
  const order = lead(p);
  const crate = p.all("crate")[0];
  const spec = L.crates[0];
  p.play(...order.map(function* (b, i): Moves {
    const lane = i % 2;
    const wave = Math.floor(i / 2);
    if (wave === 0) yield* near(b, 15.5 - lane * 1.55);
    const mate = lane ? order[i - 1] : undefined;
    const lull = (k: number) => b.wait(() => Math.floor(beat(gust, b)) >= wave * 2 + k && fresh(gust, b, gust.on - 0.1), 90000, "a lull");
    for (const [k, x] of rocks.entries()) {
      yield* lull(k);
      if (k) {
        yield* follow(b, mate, k === 2 ? 46 : rocks[k - 1]);
        yield* march(b, rocks[k - 1] + 0.5);
      }
      if (k === 2) {
        while (b.x < 41 || (b.x < 46 && riding(b))) {
          yield* march(b, 41.8);
          yield* b.wait(() => {
            const t = (beat(gust, b) % 1) * gust.period;
            return t > gust.on && t < gust.period - 0.9 && !sights(b).some((o) => o.sid !== b.sid && o.x > b.x + 0.2 && o.x < 49.8);
          }, 20000, "a lull at the pit");
        }
        yield* leap(b, 43, 48);
      }
      yield* near(b, x - 0.9 - lane * 1.55);
      if (Math.abs(b.x - x) > 5) yield* march(b, x - 0.9 - lane * 1.55);
    }
    yield* lull(rocks.length);
    yield* follow(b, mate, rocks[2]);
    yield* march(b, 67);
    yield* row(b, spec.x - 0.9 - i * 1.6, 28);
  }));
  for (const [i, b] of lead(p).entries()) p.play(row(b, spec.x - 0.9 - i * 1.6, 28));
  const pit = spec.x + 25;
  p.play(...order.map((b, i) => until(b, 1, () => Number(crate.st) === 3, `the crate over the pit at ${pit} ${i}`)));
  for (const b of p.bots) b.move(0);
  p.idle(900);
  const calm = gap.x + gap.w + 1;
  for (const late of p.bots.filter((b) => b.x < calm)) {
    const friend = lead(p).filter((b) => b.x > calm).pop()!;
    p.play(march(friend, gap.x - 2));
    const pair = stack(p, 2, gap.x - 2, [late, friend]);
    p.play(until(pair[0], 1, () => pair.every((b) => b.x > calm), `the way through beside ${pair[1].sid}`));
    for (const b of pair) b.move(0);
    p.play(near(pair[1], calm + 3));
  }
  const b0 = gale.x;
  const b1 = b0 + gale.w;
  p.play(...lead(p).map(function* (b, i): Moves {
    yield* march(b, pit + 6.5);
    yield* row(b, b0 - 1.2 - i * 1.7, 28);
  }));
  const c = tail.x + 4;
  const line = lead(p);
  if (n === 1) {
    p.play(until(order[0], 1, () => order[0].x > b1 + 1, "the far side"));
    p.play(order[0].hop(b1 + 4.5));
  }
  else {
    const high = Math.round((28.6 - L.key!.y - 1.5) / 1.5);
    const teams: Bot[][] = [];
    for (let i = 0; i + high <= n; i += high) teams.push(line.slice(i, i + high));
    const rest = line.slice(teams.length * high);
    teams[teams.length - 1].push(...rest);
    let parked = 0;
    for (const t of teams) {
      const tower = stack(p, t.length, b0 - 1, t);
      p.play(until(tower[0], 1, () => tower[0].x > b1 + 2, "the far side", 40000));
      tower[0].move(0);
      p.play(...[...tower].reverse().map(function* (b, k): Moves {
        yield* b.pause(k * 400);
        yield* near(b, c - 5.2 - parked++ * 1.6);
      }));
    }
  }
  assert.ok(holder(p), "the key came along");
  p.play(...lead(p).map((b, i) => row(b, c - 5.2 - i * 1.6, 28)));
  const queue = lead(p);
  p.play(...queue.map(function* (b, i): Moves {
    if (i) yield* b.wait(() => (seen(b, queue[i - 1])?.x ?? 999) > c - 1, 90000, "its turn");
    yield* near(b, c - 5.2);
    yield* b.wait(() => {
      const t = (beat(tail, b) * tail.period + (c - b.x) / 7.5) % tail.period;
      return t > 0.7 && t < tail.on - 0.7;
    }, 20000, "a tailwind");
    yield* leap(b, c - 0.6, c + 10 + (n - i));
    yield* home(b);
  }));
}

interface Sight {
  sid: string;
  seat: number;
  x: number;
  y: number;
  vx: number;
  ground: boolean;
}

function sights(b: Bot): Sight[] {
  const out: Sight[] = [];
  for (const { kind, owner, x, y, fields } of b.pack.t.client(b.sid).world.entities) {
    if (kind !== "dog" || !owner || fields.in) continue;
    const { vx, gr } = dogOf(b.pack.t, owner);
    out.push({ sid: owner, seat: fields.s, x, y, vx: Number(vx), ground: Boolean(gr) });
  }
  return out;
}

const phase = (b: Bot, z: Frost) => ((b.pack.t.client(b.sid).world.tick - Number(b.pack.t.game.world.data!.at)) / 60 + z.at) % (z.period || 1);

const fz = (b: Bot) => Number(b.e.fz);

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

function* amble(b: Bot, x: number): Moves {
  const low = b.pack.level.frosts.filter((z) => z.h < 2);
  const floor = b.pack.level.spawn!.y;
  let still = 0;
  let was = b.x;
  for (let left = 25000; b.x < x || !b.ground || (riding(b) && b.x < x + 2) || b.y < floor - 0.2; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got to ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    if (fz(b)) yield* tap(b, 1);
    const jet = low.some((z) => b.x > z.x - 1.2 && b.x < z.x + z.w);
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if (still > 160 && b.ground && !jet && !riding(b) && x - b.x < 13 && sights(b).some((o) => o.sid !== b.sid && o.x - b.x > 1 && o.x - b.x < 1.8 && Math.abs(o.y - b.y) < 0.3)) break;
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

function* cross(b: Bot, pond: Rect): Moves {
  const over = pond.x + pond.w;
  const floor = b.pack.level.spawn!.y;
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

function* sled(b: Bot, z: Frost, goal: number, ahead?: Bot): Moves {
  yield* shuffle(b, ahead, z, z.x + 2);
  const far = b.pack.level.spikes.find((s) => s.x > z.x && s.x < z.x + 9);
  yield* chill(b, z);
  yield* thaw(b, far ? far.x + far.w + 0.6 : z.x + z.w + 1, goal);
}

function ferry(p: Pack, pond: Rect, z: Frost): void {
  const over = pond.x + pond.w;
  const [cold, ...crew] = lead(p);
  p.play(chill(cold, z));
  if (!crew.length) {
    p.play(thaw(cold, over - 1.2, over + 1));
    p.play(amble(cold, p.level.frosts[4].x - 1.6));
    return;
  }
  const pass = function* (b: Bot): Moves {
    if (b.x < z.x - 5) yield* near(b, z.x - 0.9);
    yield* b.wait(() => phase(b, z) > z.on - Math.max(0, z.x - b.x - 1) / 7 && phase(b, z) < z.period - 0.5 - (z.x - b.x) / 7, 20000, "the jet to rest");
    for (let left = 9000; b.x < z.x + z.w + 0.6 || fz(b); left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never got past the jet, at ${b.x.toFixed(2)}`);
      if (fz(b)) yield* tap(b, 1);
      b.move(1);
      yield;
    }
  };
  p.play(cold.wait(() => Number(cold.e.mv) === 0, 5000, "the cube to stop"));
  p.play(function* (): Moves {
    yield* pass(crew[0]);
    yield* until(crew[0], 1, () => cold.x > pond.x - 0.4, "the push", 9000);
    crew[0].move(0);
  }());
  p.play(...crew.map(function* (b, i): Moves {
    if (!i) return;
    if (i > 1) yield* shuffle(b, crew[i - 1], z, z.x - 0.5);
    yield* pass(b);
    yield* near(b, pond.x - 2.6 - i * 1.6, 0.3);
  }));
  p.play(cold.wait(() => cold.x > over - 1, 14000, "the ferry"));
  p.play(...crew.map(function* (b, i): Moves {
    if (i) yield* b.wait(() => (seen(b, crew[i - 1])?.x ?? 0) > over + 0.4, 60000, "its turn");
    yield* cross(b, pond);
    yield* amble(b, b.pack.level.frosts[4].x - 1.6 - i * 1.6);
  }));
  p.play(function* (): Moves {
    yield* tap(cold, 1);
    yield* cold.wait(() => cold.ground && cold.x > over, 4000, "the bank");
    cold.move(0);
    yield* amble(cold, p.level.frosts[4].x - 1.6 - crew.length * 1.6);
  }());
}

function pupsicle(p: Pack): void {
  const L = p.level;
  const [first, slide, dip, , low, , last] = L.frosts;
  const pond = L.water[0];
  const door = L.door!;
  const field = L.spikes[1];
  const high = Math.min(p.bots.length, 3);
  let line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* sled(b, first, slide.x - 2 - i * 1.6, line[i - 1]);
  }));
  line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* sled(b, slide, dip.x - 1.5 - i * 1.6, line[i - 1]);
  }));
  ferry(p, pond, dip);
  p.play(...lead(p).map((b, i) => row(b, low.x - 1.6 - i * 1.6, 20)));
  const key = L.key!.x + 0.5;
  if (high === 1) {
    const [b] = p.bots;
    p.play(function* (): Moves {
      yield* chill(b, low);
      yield* b.wait(() => b.x > key - 4.5, 4000, "the key ahead");
      for (let k = 0; k < 4; k++) {
        yield* b.jump(32);
      }
      yield* b.wait(() => b.x > key - 2, 4000, "the key");
      yield* tap(b, 1);
      yield* amble(b, last.x - 2);
    }());
  } else {
    const crowd = lead(p).slice(0, p.bots.length - high);
    p.play(...crowd.map(function* (b, i): Moves {
      yield* sled(b, low, field.x + field.w + 1.2, crowd[i - 1]);
      yield* amble(b, last.x - 2 - i * 1.6);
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
    p.play(tower[0].wait(() => tower[0].x > field.x + field.w + 0.8, 6000, "the far side"));
    p.play(tap(tower[0], 0));
    p.idle(900);
    p.play(...[...tower].reverse().map((b, i) => amble(b, last.x - 2 - (crowd.length + i) * 1.6)));
  }
  assert.ok(holder(p), "the key came along");
  const chief = holder(p)!;
  line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* shuffle(b, line[i - 1], last, last.x + 2);
    yield* chill(b, last);
    let still = 0;
    let was = b.x;
    for (let left = 60000; !b.home; left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never got in the doghouse, at ${b.x.toFixed(2)}`);
      const open = b === chief || Number(p.all("door")[0].op) > 0;
      still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
      was = b.x;
      const goal = open ? door.x + 1 : door.x + 3.6 + (line.length - i) * 1.55;
      const off = Math.abs(goal - b.x) < 0.3 ? 0 : Math.sign(goal - b.x);
      if (fz(b)) {
        b.move(0);
        if (b.x > last.x + 13.2 && (still > 160 || b.x > door.x + (open ? 2.5 : -3))) yield* tap(b, off);
      } else {
        b.move(off);
        b.press(off !== 0 && still > 160 && still < 500);
        if (still > 900) still = 0;
      }
      yield;
    }
    b.press(false);
    b.move(0);
  }));
}

function together(p: Pack): void {
  const door = p.level.door!;
  const chief = holder(p)!;
  const crowd = lead(p).filter((b) => b !== chief);
  p.play(...p.bots.map(function* (b): Moves {
    const goal = () => (b === chief || p.all("door")[0].op ? door.x + door.w / 2 : door.x - 1.5 - crowd.indexOf(b) * 1.6);
    let still = 0;
    let was = b.x;
    for (let left = 40000; !b.home; left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never got home, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      const off = goal() - b.x;
      b.move(Math.abs(off) < 0.3 ? 0 : Math.sign(off));
      still = Math.abs(off) > 0.5 && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
      was = b.x;
      b.press(still > 200 + b.i * 60 && still < 700);
      if (still > 1000) still = 0;
      yield;
    }
    b.move(0);
    b.press(false);
  }));
}

function* soar(b: Bot, x: number, y: number, x1: number): Moves {
  const steer = (to: number) => b.move(Math.abs(b.x - to) < 0.3 ? 0 : b.x < to ? 1 : -1);
  for (let left = 15000; b.y > y; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never rose to ${y}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    steer(x);
    yield;
  }
  yield* until(b, 1, () => b.x > x1, `drifting to ${x1}`, 6000);
  b.move(0);
}

function updraft(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const M = 32;
  const T = 18;
  const c = 36;
  const [, one, two, three, four, sink] = L.winds;
  const well = sink.x;
  const d = well + 13 + n * 1.5;
  const pulse = (b: Bot, z: typeof one, from: number, to: number) => {
    const t = ((p.t.client(b.sid).world.tick - Number(p.t.game.world.data!.at)) / 60) % z.period;
    return t > from && t < to;
  };
  const columns = [one, two, three, four];
  const line = lead(p);
  p.play(...inTurn(line, 22, function* (b, i): Moves {
    if (i > 5) yield* follow(b, line[i - 1], c + 1);
    yield* soar(b, 20.5, M - 0.6, 24);
    yield* row(b, c - 1.5 - (i > 5 ? 0 : i) * 1.6, M);
    yield* follow(b, line[i - 1], three.x + 2);
    yield* until(b, 1, () => b.x > c + 0.2, "the brink");
    b.press(true);
    yield* b.wait(() => b.x > one.x, 3000, "the first column");
    b.press(false);
    for (const [k, z] of columns.entries()) {
      const next = columns[k + 1];
      if (next?.period) {
        yield* soar(b, z.x + z.w / 2, z.y + 1.4, z.x);
        for (let left = 9000; !pulse(b, next, 0, 1) && left > 0; left -= 16) {
          b.move(Math.abs(b.x - z.x - 2) < 0.3 ? 0 : b.x < z.x + 2 ? 1 : -1);
          yield;
        }
      }
      yield* soar(b, z.x + z.w / 2, z.y + 1.2, next ? next.x + 0.5 : c + 33.5);
    }
    yield* b.wait(() => b.ground, 3000, "solid snow");
    yield* row(b, well - 1.2 - i * 1.6, M);
  }));
  const heavy = Math.min(n, 5);
  let across = 0;
  const over = function* (b: Bot, x = well + 3): Moves {
    yield* soar(b, x, M - 1, well + 7);
    yield* near(b, d - 1.5 - across++ * 1.6);
  };
  if (n === 1) {
    const [a] = p.bots;
    p.play((function* (): Moves {
      yield* a.wait(() => pulse(a, sink, sink.on - 0.2, sink.on + 0.1), 9000, "a lull");
      yield* until(a, 1, () => a.x > well + 4.4, "the shelf side");
      a.move(0);
      yield* a.wait(() => holder(p) === a, 4000, "the key");
      yield* soar(a, well + 4.5, M - 1, well + 7);
    })());
  } else {
    const tower = lead(p).slice(0, heavy);
    for (let i = heavy - 1; i > 0; i--) p.play(board(tower[i], tower[i - 1]));
    const base = tower[0];
    p.play(until(base, 1, () => base.x > well + 2.6, "the well"));
    base.move(0);
    p.play(base.wait(() => holder(p) === base && base.ground, 15000, "the bottom"));
    p.play(near(base, well + 0.9));
    const rest = lead(p).filter((b) => !tower.includes(b));
    p.play(...inTurn([...tower.reverse(), ...rest], well + 6.2, function* (b): Moves {
      const pile = tower.filter((o) => o !== b && o.y > M + 0.5).map((o) => o.x);
      const free = (well + 6 + Math.max(...pile) + DOG_W / 2) / 2;
      if (rest.includes(b)) yield* until(b, 1, () => b.x > well + 0.5, "the well");
      else if (pile.length) yield* until(b, 1, () => !b.ground && !riding(b), "off the pile", 4000);
      yield* over(b, pile.length ? free : well + 3);
    }));
  }
  unpile(p, p.bots);
  p.play(...inTurn(lead(p), d + 8.5, function* (b, i): Moves {
    yield* until(b, 1, () => b.x > d + 0.3, "the last draft");
    yield* soar(b, d + 1.2, T - 0.8, d + 9);
    yield* near(b, d + 21 - i * 1.55);
  }));
  together(p);
}

function* dash(b: Bot, x: number, pits: { x: number; w: number }[]): Moves {
  let hold = 0;
  let still = 0;
  let was = b.x;
  for (let left = 40000; b.x < x || !b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got to ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const pit = pits.find((z) => b.x > z.x - 0.7 && b.x < z.x + 0.7);
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if (b.ground && hold < -60 && ((pit && !riding(b)) || still > 200)) hold = 400;
    b.press(hold > 0);
    hold -= 16;
    b.move(b.x > x ? 0 : pit && b.ground && riding(b) ? -1 : 1);
    yield;
  }
  b.press(false);
  b.move(0);
}

function avalanche(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const vent = L.winds[0];
  const e = vent.x - 1.5;
  const crate = p.all("crate")[0];
  const jet = L.frosts[0];
  const bed = L.spikes[4];
  const key = L.key!.x + 0.5;
  const pits = L.spikes.slice(0, 3);
  let line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    yield* b.pause(i * 330);
    yield* dash(b, key + 1.4 - i * 1.7, pits);
    yield* near(b, key + (n > 1 ? 1.4 : 0.2) - i * 1.7, 0.3);
  }));
  if (n > 1) p.play(board(line[1], line[0]));
  p.play(line[n > 1 ? 1 : 0].hop(key + 0.3));
  assert.ok(holder(p), "the key");
  p.play(...p.bots.map((b) => until(b, 1, () => Number(crate.st) === 3, "the crate over the pit")));
  const top = vent.y + 2.5;
  let up = 0;
  line = lead(p);
  p.play(...line.map(function* (b, i): Moves {
    if (i) yield* b.wait(() => {
      const gap = (seen(b, line[i - 1])?.x ?? 999) - b.x;
      b.move(gap > 1.9 || gap < -0.5 ? 1 : 0);
      return gap > 3 || gap < -0.5 || fz(b) > 0;
    }, 30000, "some room");
    yield* until(b, 1, () => fz(b) > 0, "the jet");
    b.move(0);
    yield* thaw(b, bed.x + bed.w + 0.6, bed.x + bed.w + 1);
    if (i) yield* b.wait(() => {
      const ahead = seen(b, line[i - 1])?.x ?? 999;
      b.move(b.x < e - 1.5 && ahead - b.x > 1.7 ? 1 : 0);
      return ahead > e + 3;
    }, 20000, "the updraft");
    for (let left = 15000; !(b.ground && b.x > e + 10.3 && b.y < top + 0.1); left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never got over the ravine, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      const inside = b.x > vent.x + 1 && b.x < vent.x + vent.w;
      b.move(!inside || b.y < top - 0.6 ? 1 : b.x > vent.x + 5 ? -1 : b.x < vent.x + 3 ? 1 : 0);
      yield;
    }
    yield* near(b, L.door!.x - 1 - up++ * 1.6);
  }));
  together(p);
}

const build = (index: number, n: number) => buildLevel(FIRST + index, n);

function from(index: number, n: number, x: number, y: number, dogs = n, change: (L: Level) => void = () => {}): Pack {
  const L = build(index, n);
  L.spawn = { x, y };
  L.chase = null;
  change(L);
  return lab(dogs, L);
}

const fails = (p: Pack, how: RegExp, ...moves: Moves[]) => assert.throws(() => p.play(...moves), how);

describe("Windy Peaks", () => {
  it("stands its scenery on solid ground", () => {
    for (let index = 0; index < 5; index++) for (let n = 1; n <= 8; n++) assert.deepEqual(decoProblems(build(index, n)), [], `4-${index + 1} with ${n}`);
  });
});

describe("4-1 First Snow", () => {
  for (const n of COUNTS) it(`clears with ${n}`, () => run(0, n, firstSnow));
  for (const n of COUNTS) it(`needs both sleds with ${n}`, () => {
    const { crates } = build(0, n);
    for (const [c, y, edge] of [[crates[0], 26, 97.5], [crates[1], 25, crates[1].x + crates[1].w + 2.5]] as const) {
      const p = from(0, n, edge - 8, y, 1, (L) => { L.crates = []; });
      fails(p, /died of spikes/, leap(p.bots[0], edge, edge + 14));
      assert.ok(p.bots[0].x < edge + c.w + 3, `${p.bots[0].x}`);
    }
  });
});

describe("4-2 Hold On Tight", () => {
  for (const n of COUNTS) it(`clears with ${n}`, () => run(1, n, holdTight));
  for (const n of COUNTS) it(n === 1 ? "needs the crate as a windbreak" : `needs a whole stack in the gale with ${n}`, () => {
    const { winds, key } = build(1, n);
    const gale = winds[2];
    const high = Math.max(1, Math.round((28.6 - key!.y - 1.5) / 1.5) - 1);
    const p = from(1, n, gale.x - 8, 28, high, (L) => { L.crates = []; });
    const [base] = high > 1 ? stack(p, high, gale.x - 1) : p.bots;
    base.move(1);
    p.idle(8000);
    assert.ok(base.x < gale.x + 3, `${base.x}`);
  });
});

describe("4-3 Pupsicle", () => {
  for (const n of COUNTS) it(`clears with ${n}`, () => run(2, n, pupsicle));
  for (const n of COUNTS) it(`clears at 300 ms with ${n}`, () => run(2, n, pupsicle, { lag: 300, jitter: 40 }));
  for (const n of COUNTS) it(`has no way over the spikes on foot with ${n}`, () => {
    for (const bed of build(2, n).spikes) {
      const p = from(2, n, bed.x - 9, 20, 1, (L) => { L.frosts = []; });
      fails(p, /died of spikes/, leap(p.bots[0], bed.x - 0.4, bed.x + bed.w + 2));
      assert.ok(p.bots[0].x < bed.x + bed.w - 1, `${p.bots[0].x}`);
    }
  });
  for (const n of COUNTS) it(`has no way over the pond without a cube with ${n}`, () => {
    const [pond] = build(2, n).water;
    const p = from(2, n, pond.x - 9, 20, 1, (L) => { L.frosts = []; });
    fails(p, /died of water/, leap(p.bots[0], pond.x, pond.x + pond.w + 2));
  });
  for (const n of COUNTS.slice(1)) it(`needs a push to reach the pond with ${n}`, () => {
    const { frosts, water } = build(2, n);
    const p = from(2, n, frosts[2].x - 10, 20, 1);
    p.play(chill(p.bots[0], frosts[2]));
    p.idle(4000);
    assert.equal(fz(p.bots[0]), 5);
    assert.ok(p.bots[0].x < water[0].x - DOG_W, `${p.bots[0].x}`);
  });
  for (const n of COUNTS.slice(1)) it(`hangs the key too high for one dog fewer with ${n}`, () => {
    const { key } = build(2, n);
    const high = Math.min(n - 1, 2);
    const p = from(2, n, key!.x - 17, 20, high, (L) => {
      L.spikes = [];
      L.frosts = [{ ...L.frosts[3], x: key!.x - 3, period: 0 }];
    });
    const tower = stack(p, high, key!.x - 13);
    const top = tower[high - 1];
    p.play(chill(tower[0], p.level.frosts[0]), top.wait(() => top.x > key!.x - 1.6, 9000, "the key ahead"));
    if (high > 1) p.play(top.jump());
    p.play(tap(tower[0], 1));
    p.idle(1500);
    assert.ok(!holder(p));
  });
});

describe("a pack that freezes in a heap", () => {
  for (const n of [2, 4]) for (const lag of [80, 250]) it(`slides on at a dog's pace and comes apart with ${n} at ${lag} ms`, () => {
    let seed = 77 + n * 31 + lag;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let go = 0; go < 96 / n; go++) {
      const t = park(n, { lv: FIRST + 2, lag });
      const starts = sids(n).map(() => 200 + rnd() * 2600);
      const heap = rnd() < 0.5;
      const hops = sids(n).map(() => rnd() * 1500);
      const inside = new Map<string, number>();
      for (let ms = 0; ms < 8000; ms += 16) {
        sids(n).forEach((sid, i) => {
          const { input } = t.client(sid).world;
          const runs = ms > (heap ? starts[0] + i * 60 : starts[i]);
          input.set("move", runs ? 1 : 0);
          input.set("jump", runs && (ms - starts[0] + hops[i]) % 1500 < 250);
        });
        t.advance(16);
        const dogs = t.game.world.all("dog");
        if (dogs.some((d) => d.dd)) break;
        const cubes = dogs.filter((d) => d.fz).map((d) => ({ d, at: where(t, d) }));
        for (const { d } of cubes) assert.ok(Math.abs(Number(d.vx)) < 9, `run ${go} shot off at ${d.vx}`);
        for (const a of cubes) for (const b of cubes) {
          if (a.d.id >= b.d.id) continue;
          const pair = `${a.d.id}:${b.d.id}`;
          const deep = Math.abs(a.at.x - b.at.x) < 0.9 && Math.abs(a.at.y - b.at.y) < 0.6;
          const long = deep ? (inside.get(pair) ?? 0) + 16 : 0;
          inside.set(pair, long);
          assert.ok(long < 600, `run ${go} left two cubes inside each other`);
        }
      }
    }
  });
});

describe("4-4 Updraft", () => {
  for (const n of COUNTS) it(`clears with ${n}`, () => run(3, n, updraft));
  for (const n of COUNTS) it(n === 1 ? "needs a lull to get down the well" : `needs a full stack down the well with ${n}`, () => {
    const well = build(3, n).winds[5];
    const high = Math.max(1, Math.min(n, 5) - 1);
    const p = from(3, n, well.x - 9, 32, high, (L) => { Object.assign(L.winds[5], { period: 0, on: 0 }); });
    const [base] = high > 1 ? stack(p, high, well.x - 1.2) : p.bots;
    p.play(until(base, 1, () => base.x > well.x + 2.6, "the well"));
    base.move(0);
    p.idle(8000);
    assert.ok(!holder(p) && base.y < 36, `${base.y}`);
  });
});

describe("4-5 Avalanche", () => {
  for (const n of COUNTS) it(`clears with ${n}`, () => run(4, n, avalanche));
  for (const n of COUNTS) it(`clears at 300 ms with ${n}`, () => run(4, n, avalanche, { lag: 300, jitter: 40 }));
  for (const n of COUNTS) it(`needs the crate and the jet with ${n}`, () => {
    const { crates, spikes } = build(4, n);
    for (const bed of spikes.slice(3)) {
      const p = from(4, n, bed.x - 9, 18.5, 1, (L) => { L.frosts = []; L.crates = []; });
      fails(p, /died of spikes/, leap(p.bots[0], bed.x - 0.4, bed.x + bed.w + 2));
    }
    if (n < 2) return;
    const crew = Math.min(n, 4) - 1;
    const p = from(4, n, crates[0].x - 3 - crew, 18.5, crew);
    for (const b of p.bots) b.move(1);
    p.idle(4000);
    assert.equal(p.all("crate")[0].x, crates[0].x);
  });
  for (const n of COUNTS) it(`rolls over a pack that waits with ${n}`, () => {
    const p = new Pack(park(n, { lv: FIRST + 4 }), n);
    p.idle(13000);
    assert.ok(p.deaths > 0);
    assert.match(p.last, /ball/);
  });
});
