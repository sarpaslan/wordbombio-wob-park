import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildLevel, DOG_H, DOG_W, type Level } from "../client/levels.js";
import { decoProblems } from "./deco.js";
import { clears, dogOf, lab, Pack, park, type Bot, type Moves } from "./play.js";

const FIRST = 15;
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

function* trek(b: Bot, goal: number, pits: [number, number][]): Moves {
  const seat = Number(b.e.s);
  const rope = Number(b.pack.level.leash ?? 6);
  const long = rope > 6;
  const shore = (x: number) => Math.min(...b.pack.level.solids.filter((s) => x >= s.x && x <= s.x + s.w).map((s) => s.y));
  const hangs = (o: Sight | undefined, deep: number) => o && b.ground && !o.ground && o.y > b.y + deep && pits.some(([a, z]) => o.x > a - 0.9 && o.x < z + 0.9 && o.y > shore(z + 0.5) + 0.3);
  let air = false;
  let sure = false;
  let fell = -1;
  let still = 0;
  let was = b.x;
  let hold = 0;
  for (let left = 90000; b.x < goal - 0.2 || !b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never trekked to ${goal}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const all = sights(b);
    const front = all.find((o) => o.seat === seat + 1);
    const back = all.find((o) => o.seat === seat - 1);
    const pit = pits.find(([, z]) => b.x < z - (b.ground ? 0.7 : 0));
    const leaping = long && front && pits.some(([a, z]) => front.x > a - 3.5 && front.x < z + 1);
    const third = all.find((o) => o.seat === seat - 2);
    const loose = !long || !back || !third || back.x - third.x + (back.vx - third.vx) * 0.8 < rope - 0.7;
    const slack = !back || leaping || b.x - back.x < rope - 0.7;
    const passed = front && front.x < b.x - 0.6;
    const room = !front || (passed ? b.x - front.x < rope - 0.7 : front.x - b.x > 1.55);
    const vx = Number(b.e.vx);
    const brink = pit ? pit[0] - 0.15 - b.x : 99;
    const ahead = pit ? Math.max(0, brink) + pit[1] - pit[0] + 0.7 : 0;
    const reach = long ? rope - 0.3 - ahead + (Math.max(0, back?.vx ?? 0) * ahead) / 7 : rope - 3.4;
    if (b.ground && !(sure && brink < (long ? (vx * vx) / 18 : vx > 3 ? 3 : 0))) sure = Boolean(pit && (!front || (passed && !all.some((o) => o.sid !== b.sid && o.x > b.x + 0.3 && o.x < pit[1] + 1.8)) || (front.ground ? front.x > pit[1] + 1.8 : long && front.x > pit[1] && front.vx > 5)) && (!back || b.x - back.x < reach) && loose);
    const ready = sure;
    const swapped = back && back.x > b.x - 0.6 && back.x < b.x + 1.9 && brink > 5;
    let go = slack && room;
    if (b.ground && brink < (ready && vx > 5 ? 0.35 : 0)) {
      go = false;
      if (ready || (long && vx > 4)) {
        go = true;
        if (vx > 3 || brink < -0.45) {
          b.press(true);
          air = true;
        }
      }
    } else if (!b.ground) go = pit ? b.x < pit[1] + 0.35 || b.x < pit[0] : air;
    else {
      b.press(false);
      if (!ready && vx * vx > 18 * brink) go = false;
    }
    if (b.x > goal - 0.2 - (vx * vx) / 22) go = false;
    if (all.find((o) => o.seat === fell)?.ground) fell = -1;
    if (long && fell < 0) fell = all.find((o) => o.seat >= seat && (o.sid === b.sid ? back?.ground && !b.ground && b.y > back.y + 1.9 : hangs(o, 1.9)))?.seat ?? -1;
    const catcher = all.find((o) => o.seat === fell + 1);
    if (b.ground && hangs(back, 0.6)) go = room;
    if (fell >= 0 && !catcher?.ground) {
      b.move(b.x > 1 ? -1 : 0);
      yield;
      continue;
    }
    still = go && b.ground && brink > 5 && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if (swapped || still > 300 || hold > 0) {
      if (hold <= 0 && b.ground) hold = 28;
      b.press(--hold > 3);
      go = true;
    }
    b.move(go ? 1 : b.ground && vx > 0.8 ? -1 : 0);
    yield;
  }
  b.press(false);
  b.move(0);
}

function heave(p: Pack, bySeat: Bot[], floor: number, edge: number, lip: number): void {
  const up = (b: Bot) => b.ground && b.y < floor + 0.1;
  p.play(...bySeat.map(function* (b, i): Moves {
    const right = bySeat[i - 1];
    for (let left = 40000; !bySeat.every(up); left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never got everybody up, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      if (!up(b)) b.move(b.y > lip + 1.3 || (b.x < edge + 0.8 && b.y > floor + 0.1) ? 1 : 0);
      else b.move(!right || !up(right) || right.x - b.x < 1.7 ? -1 : 0);
      yield;
    }
    b.move(0);
  }));
}

function climb(p: Pack, wall: number, top: number): void {
  const up = (b: Bot) => b.ground && b.y < top + 0.1;
  p.play(...p.bots.map(function* (b): Moves {
    const seat = Number(b.e.s);
    const mates = p.bots.filter((o) => Math.abs(Number(o.e.s) - seat) === 1);
    for (let left = 40000; !p.bots.every(up); left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never got everybody up the wall, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      if (up(b)) b.move(b.x < wall + 6.5 && mates.some((o) => !up(o)) || p.bots.some((o) => o !== b && up(o) && o.x < b.x && b.x - o.x < 1.7) ? 1 : 0);
      else {
        b.move(1);
        const pulled = mates.some((o) => up(o) && o.x > wall + 3);
        b.press(pulled && left % 640 < 320);
      }
      yield;
    }
    b.move(0);
    b.press(false);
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

function scale(p: Pack, bySeat: Bot[], wall: number, top: number, high: number): void {
  const tower = bySeat.slice(0, high);
  for (let i = 1; i < high; i++) p.play(board(tower[i - 1], tower[i]));
  const base = tower[high - 1];
  p.play(near(base, wall - 1), ...bySeat.slice(high).map((b, i) => near(b, wall - 2.7 - i * 1.6)));
  const up = () => tower[0].ground && tower[0].y < top + 0.1;
  for (let tries = 0; tries < 6 && !up(); tries++) {
    if (tries) for (let i = high - 1; i > 0; i--) p.play(board(tower[i - 1], tower[i]));
    p.play(function* (): Moves {
      const b = tower[0];
      b.press(true);
      for (let ms = 0; ms < 1600 && !up(); ms += 16) {
        b.move(1);
        if (ms > 700) b.press(false);
        yield;
      }
      b.press(false);
      b.move(0);
      yield;
    }());
  }
  climb(p, wall, top);
}

function* shove(b: Bot, crate: number, x: number): Moves {
  const c = b.pack.all("crate")[crate];
  yield* until(b, 1, () => c.x >= x, "the step in place");
  b.move(0);
  yield* b.pause(200);
}

function dangle(p: Pack, deep = Math.floor(p.bots.length / 2)): void {
  const L = p.level;
  const n = p.bots.length;
  const S = L.spawn!.y;
  const G = S - 3.5;
  const wells = L.spikes.filter((s) => s.y > S + 3);
  const e = wells.find((s) => s.w === 9)!.x;
  const rise = Math.min(...L.solids.filter((s) => s.ground && s.y === G).map((s) => s.x));
  const wall = L.solids.find((s) => s.ground && s.y < G)!.x;
  const top = L.solids.find((s) => s.ground && s.y < G)!.y;
  const early: [number, number][] = [[20, 23], [28, 31]];
  if (n === 1) {
    const [a] = p.bots;
    p.play((function* (): Moves {
      yield* leap(a, 20, 25);
      yield* leap(a, 28, 34);
      yield* shove(a, 0, rise - 2.1);
      yield* a.hop(rise - 1);
      yield* a.hop(rise + 1.5);
      yield* march(a, e - 0.4);
      yield* a.hop(e + 3.6);
      yield* near(a, e + 1.5);
      yield* a.wait(() => a.ground && holder(p) === a, 3000, "the shelf");
      yield* a.wait(() => p.all("crumb").every((c) => c.st === 0), 8000, "the crumbs to come back");
      yield* near(a, e + 1.9);
      for (const x of [e + 3.9, e + 6.9, e + 10.5]) yield* a.hop(x);
      const q = e + 17;
      for (const [x, to] of [[q, q + 4.5], [q + 5.5, q + 9.5], [q + 10.5, q + 14.5], [q + 15.5, q + 19.5], [q + 20.5, q + 27]]) yield* leap(a, x, to);
      yield* shove(a, 1, wall - 2.1);
      yield* a.hop(wall - 1);
      yield* a.hop(wall + 1.5);
      yield* home(a);
    })());
    return;
  }
  const bySeat = [...p.bots].sort((a, b) => Number(b.e.s) - Number(a.e.s));
  p.play(...bySeat.map((b, i) => trek(b, rise - 1 - i * 1.7, early)));
  scale(p, bySeat, rise, G, 2);
  p.play(...bySeat.map((b, i) => trek(b, e - 1.2 - i * 1.7, [])));
  for (const [i, b] of bySeat.slice(0, deep).entries()) {
    p.play(until(b, 1, () => b.x > e + 0.8, "the edge"), near(bySeat[i + 1], e - 1));
    p.play(near(bySeat[i + 1], e - 1));
    p.play(until(b, -1, () => b.x < e + 0.8, "the wall"));
    b.move(0);
    p.idle(500);
  }
  const low = bySeat[0];
  if (deep < Math.floor(n / 2)) {
    if (deep) {
      low.move(-1);
      p.idle(2500);
    }
    assert.ok(!holder(p), `the key takes more than ${deep} on the leash`);
    return;
  }
  p.play(until(low, -1, () => holder(p) === low, "the key under the lip", 6000));
  p.play(until(low, 1, () => low.x > e + 0.8, "a clear way up", 6000));
  low.move(0);
  const over = L.solids.find((s) => s.x === e - 4 && s.y === G && !s.ground)!;
  heave(p, bySeat, G, e, over.y + over.h);
  p.idle(300);
  p.play(...bySeat.map((b, i) => trek(b, wall - 1 - i * 1.7, [[e, e + 2.6], [e + 6.4, e + 9]])));
  scale(p, bySeat, wall, top, Math.min(3, n));
  together(p);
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

function avalanche(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const vent = L.winds[0];
  const e = vent.x - 1.5;
  const spec = L.crates[0];
  const pit = spec.x + 13;
  const key = L.key!.x + 0.5;
  const crate = p.all("crate")[0];
  const bySeat = [...p.bots].sort((a, b) => Number(b.e.s) - Number(a.e.s));
  const down: [number, number][] = [[22, 25], [40, 43], [60, 63]];
  p.play(...bySeat.map((b, i) => trek(b, key + (n > 1 ? 1.2 : 0.2) - i * 1.7, down)));
  if (n > 1) p.play(board(bySeat[0], bySeat[1]));
  p.play(bySeat[0].hop(key + 0.5));
  assert.ok(holder(p), "the key");
  p.play(...bySeat.map(function* (b, i): Moves {
    yield* b.pause(i * 90);
    if (Number(crate.st) !== 3) yield* until(b, 1, () => Number(crate.st) === 3, "the crate over the pit");
  }));
  for (const b of p.bots) b.move(0);
  p.idle(300);
  const after = lead(p);
  const seats = [...after].sort((a, b) => Number(b.e.s) - Number(a.e.s));
  const top = vent.y + 2.5;
  let up = 0;
  p.play(...seats.map(function* (b, i): Moves {
    yield* trek(b, e - 1.5 - i * 1.6, [[pit + 24, pit + 27]]);
    for (let left = 40000; left > 0; left -= 16) {
      const all = sights(b);
      const front = all.find((o) => o.seat === Number(b.e.s) + 1);
      const back = all.find((o) => o.seat === Number(b.e.s) - 1);
      if ((!front || front.x > e + 3) && (!back || back.x > e - 5)) break;
      b.move(b.x < e - 1.5 && (!front || front.x - b.x > 1.7) ? 1 : 0);
      yield;
    }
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

describe("4-3 On the Leash", () => {
  for (const n of COUNTS) it(`clears with ${n}`, () => run(2, n, dangle));
  for (const n of [2, 4, 8]) it(`clears at 300 ms with ${n}`, () => run(2, n, dangle, { lag: 300, jitter: 40 }));
  for (const n of COUNTS) it(n === 1 ? "needs the crumbs to get back up" : `needs everybody it asks for on the leash with ${n}`, () => {
    if (n > 1) {
      dangle(new Pack(park(n, { lv: FIRST + 2 }), n), Math.floor(n / 2) - 1);
      return;
    }
    const e = build(2, 1).spikes.find((s) => s.w === 9)!.x;
    const p = from(2, 1, e - 5, 16, 1, (L) => { L.crumbs = []; });
    const [b] = p.bots;
    p.play(near(b, e + 0.85));
    p.play(b.wait(() => b.ground && holder(p) === b, 3000, "the shelf"));
    fails(p, /died of spikes/, b.hop(e + 5));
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
  for (const n of COUNTS) it(`rolls over a pack that waits with ${n}`, () => {
    const p = new Pack(park(n, { lv: FIRST + 4 }), n);
    p.idle(13000);
    assert.ok(p.deaths > 0);
    assert.match(p.last, /ball/);
  });
});
