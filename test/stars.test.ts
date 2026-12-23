import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, PHYS, startOf } from "../client/levels.js";
import { chaseAt, clockOf, pathAt, stompAt } from "../client/world.js";
import { clears, dogOf, noErrors, Pack, park, where, type Bot, type Moves } from "./play.js";

afterEach(noErrors);

const STARS = startOf("stars");
const spot = { x: 0, y: 0 };
const clocks = new WeakMap<Bot, () => number>();
const clockFor = (b: Bot) => clockOf(b.pack.t.game.world.data, clocks.get(b)?.() ?? b.pack.t.game.world.tick);

function threat(p: Pack, clock: number, x: number, y: number): boolean {
  const L = p.level;
  const cy = y - DOG_H / 2;
  for (const s of L.saws) {
    pathAt(s, clock, spot);
    const dx = Math.max(Math.abs(spot.x - x) - 0.7, 0);
    const dy = Math.max(Math.abs(spot.y - cy) - 0.7, 0);
    if (dx * dx + dy * dy < (s.r + 0.2) * (s.r + 0.2)) return true;
  }
  for (const s of L.stomps) {
    const top = s.y + stompAt(s, clock);
    if (x + 0.8 > s.x && x - 0.8 < s.x + s.w && y > top && y - DOG_H < top + s.h + 0.1) return true;
  }
  if (L.chase && L.chase.kind !== "tide") {
    chaseAt(L.chase, clock, spot);
    if (Math.hypot(spot.x - x, spot.y - cy) < (L.chase.r ?? 0) + 1.5) return true;
  }
  return false;
}

function ridersOf(b: Bot): number {
  let n = 0;
  for (let id: number | undefined = b.e.id; id !== undefined; n++) id = b.pack.all("dog").find((d) => d.parent === id)?.id;
  return n - 1;
}

function clearFlight(b: Bot, x1: number, hold = 800, from = b.x, speed: number = PHYS.JUMP_SPEED, tail = 12, tall = ridersOf(b)): boolean {
  const p = b.pack;
  const grav = p.level.grav;
  let clock = clockFor(b) + 2;
  let { x, y } = b;
  const floor = y;
  let vy = -speed;
  let vx = 0;
  for (const dir = Math.sign(from - x); dir !== 0 && (from - x) * dir > 0; clock++) {
    vx = Math.max(-PHYS.SPEED, Math.min(PHYS.SPEED, vx + (dir * PHYS.ACCEL) / 60));
    x += vx / 60;
    if (threat(p, clock, x, y)) return false;
  }
  for (let t = 0; t < 200; t++, clock++) {
    if (t * 16 > hold && vy < -speed * 0.45) vy = -speed * 0.45;
    vy = Math.min(PHYS.MAX_FALL, vy + ((vy > 0 ? PHYS.FALL_GRAVITY : PHYS.GRAVITY) * grav) / 60);
    y += vy / 60;
    const dir = Math.abs(x1 - x) < 0.2 ? 0 : x1 > x ? 1 : -1;
    vx += Math.max(-0.6, Math.min(0.6, dir * PHYS.SPEED - vx));
    x += vx / 60;
    for (let k = 0; k <= tall; k++) if (threat(p, clock, x, y - k * DOG_H)) return false;
    if (vy > 0 && y >= floor) {
      y = floor;
      vy = 0;
    }
    if (vy === 0 && dir === 0) {
      for (let k = 0; k < tail; k++) if (threat(p, clock + k, x, floor)) return false;
      return true;
    }
  }
  return true;
}

function clearWalk(b: Bot, x1: number, ahead = 8): boolean {
  const start = clockFor(b) + 1;
  const dir = Math.sign(x1 - b.x);
  const tall = ridersOf(b);
  for (let late = 0; late <= ahead; late += 2) {
    let clock = start + late;
    for (let x = b.x; (x1 - x) * dir > 0; x += (dir * PHYS.SPEED) / 60, clock++) for (let k = 0; k <= tall; k++) if (threat(b.pack, clock, x, b.y - k * DOG_H)) return false;
  }
  return true;
}

function* dash(b: Bot, from: number, x: number, hold = 800): Moves {
  yield* b.wait(() => clearFlight(b, x, hold, from), 20000, `a clear run to ${x}`);
  b.press(false);
  const dir = Math.sign(x - b.x);
  b.move(dir);
  yield* b.wait(() => (b.x - from) * dir >= 0, 6000, `the edge at ${from}`);
  yield* b.hop(x, hold);
}

function* stroll(b: Bot, x: number): Moves {
  yield* b.wait(() => clearWalk(b, x), 20000, `a clear walk to ${x}`);
  yield* b.walk(x);
}

type Leg = ((b: Bot) => Moves) & { easy?: boolean };

const easy = (leg: (b: Bot) => Moves): Leg => Object.assign(leg, { easy: true });

function relay(p: Pack, legs: Leg[], order = p.bots, apart = 9): void {
  const done = order.map(() => 0);
  p.play(
    ...order.map(function* (b, i): Moves {
      const ahead = order[i - 1];
      for (const [s, leg] of legs.entries()) {
        if (ahead) yield* b.wait(() => done[i - 1] >= Math.min(legs.length, s + 2) || (Boolean(leg.easy) && done[i - 1] >= s && Math.abs(ahead.x - b.x) > (done[i - 1] > s ? 1.4 : 3)) || (done[i - 1] > s && Math.abs(ahead.x - b.x) > apart), 60000, `leg ${s}`);
        yield* leg(b);
        done[i] = s + 1;
      }
    }),
  );
}

function* bound(b: Bot, from: number, x: number): Moves {
  yield* dash(b, from, x);
  yield* b.walk(x);
}

const walkTo = (x: number): Leg => easy((b) => b.walk(x, 60000));
const dashTo = (from: number, x: number, hold = 800): Leg => (b) => dash(b, from, x, hold);
const stones = (hops: [number, number][]): Leg => function* (b) {
  const mine = b.pack.all("crumb");
  yield* b.wait(() => mine.every((c) => c.st === 0), 20000, "whole stones");
  for (const [from, x] of hops) yield* dash(b, from, x);
};

const liftAt = (p: Pack, i: number) => where(p.t, { x: 0, y: 0, parent: p.all("lift")[i].id });

function* docked(b: Bot, index: number): Moves {
  const p = b.pack;
  const { x, y } = p.level.movers[index];
  let gap = Infinity;
  yield* b.wait(() => {
    const was = gap;
    const at = liftAt(p, index);
    gap = Math.abs(at.x - x) + Math.abs(at.y - y);
    return gap < 0.6 && gap < was;
  }, 30000, "the lift");
}

function* board(b: Bot, index: number, offset: number): Moves {
  const p = b.pack;
  yield* docked(b, index);
  yield* b.wait(() => {
    const goal = liftAt(p, index).x + offset;
    b.move(Math.abs(b.x - goal) < 0.3 ? 0 : b.x < goal ? 1 : -1);
    return Math.abs(b.x - goal) < 0.3;
  }, 4000, "a place on the lift");
}

function pile(p: Pack, stack: Bot[], hold = 400): void {
  const [base] = stack;
  for (const [k, b] of stack.slice(1).entries()) {
    const side = b.x < base.x ? -1 : 1;
    const gap = Math.abs(b.x - base.x);
    if (gap < 1.95 || gap > 2.6) p.play(b.walk(base.x + side * 2.2, 6000, 0.25));
    p.play(b.hop(base.x, hold));
    p.play(b.wait(() => b.ground && Math.abs(b.y - (base.y - (k + 1) * DOG_H)) < 0.2, 2000, "a seat on the stack"));
  }
}

function pileUp(p: Pack, stack: Bot[]): void {
  for (let k = stack.length - 2; k >= 0; k--) {
    const below = stack[k];
    const b = stack[k + 1];
    const side = b.x < below.x ? -1 : 1;
    const gap = Math.abs(b.x - below.x);
    if (gap < 1.45 || gap > 2.5) p.play(b.walk(below.x + side * 2.1, 6000, 0.25));
    p.play(b.hop(below.x));
    p.play(b.wait(() => b.ground && Math.abs(b.y - (below.y - DOG_H)) < 0.2, 2000, "a seat on the stack"));
  }
}

function* spring(b: Bot, from: number, x: number): Moves {
  yield* b.wait(() => clearFlight(b, x, 9999, from, PHYS.SPRING_SPEED), 20000, "a clear launch");
  const dir = Math.sign(x - b.x);
  b.move(dir);
  yield* b.wait(() => !b.ground, 5000, "the spring");
  yield* b.wait(() => b.ground, 6000, "a landing");
  yield* b.walk(x);
}

function* settle(b: Bot): Moves {
  const mid = (b.pack.level.door?.x ?? 0) + 1;
  for (let k = 0; k < 4 && !b.home; k++) yield* b.walk(mid, 9000, 0.12 + k * 0.1);
  yield* b.wait(() => b.home, 3000, "the door to take it in");
}

const free = (p: Pack) => p.bots.filter((b) => !b.home && !p.bots.some((c) => !c.home && c.e.id === b.e.parent));

function enterAll(p: Pack): void {
  const holder = p.bots.find((b) => b.e.id === p.all("key")[0]?.parent);
  if (holder) p.play(settle(holder));
  const mid = (p.level.door?.x ?? 0) + 1;
  while (p.bots.some((b) => !b.home)) {
    const next = free(p).sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid))[0];
    p.play(settle(next));
    p.idle(200);
  }
}

function solveMoonHop(p: Pack, k = Math.min(p.n - 1, 3)): void {
  const E = 149;
  const order = [...p.bots].sort((a, b) => b.x - a.x);
  const crew = order.slice(0, k + 1);
  const rest = p.level.movers.length > 1 ? order.slice(k + 1) : [];
  relay(p, [walkTo(14), dashTo(17.8, 26.5), walkTo(30), dashTo(32.8, 41), dashTo(45.3, 53.5), dashTo(57.8, 66), walkTo(71), dashTo(75.1, 82, 60), dashTo(86.1, 93, 60), walkTo(94), stones([[97.7, 105.5], [105.6, 114.5], [114.6, 123.5], [123.6, 132.5]]), (b) => b.walk(E - 1 - order.indexOf(b) * 1.75 - (b === crew[0] ? 0 : b === rest[0] || crew.includes(b) ? 0.5 : 1))], order, Infinity);
  const hero = crew[k];
  const right = E + 24;
  pile(p, crew, 800);
  if (rest.length) pile(p, rest, 800);
  const ride = function* (base: Bot, index: number, spare: number): Moves {
    if (index) {
      yield* base.wait(() => crew[0].x > E + 5, 20000, "the first crew to leave");
      yield* base.walk(E - 1);
    }
    yield* board(base, index, 3);
    yield* base.wait(() => liftAt(p, index).x > E + 17, 20000, "the far side");
    yield* base.walk(right + spare);
  };
  p.play(
    k ? ride(crew[0], 0, 5) : board(hero, 0, 3),
    ...(rest.length ? [ride(rest[0], 1, 2)] : []),
    (function* (): Moves {
      yield* hero.wait(() => hero.x > E + 8 && liftAt(p, 0).y < 33.15, 20000, "the top of the orbit");
      yield* hero.hop(E + 17.5, 900);
      assert.ok(p.all("key")[0].parent === hero.e.id, "the key");
      yield* hero.walk(E + 20, 3000, 0.4);
      hero.move(1);
      yield* hero.wait(() => hero.ground && hero.y > 39, 5000, "the ground");
      yield* hero.walk(E + 33);
    })(),
  );
  p.play(spring(hero, E + 34.4, E + 52));
  p.play(settle(hero));
  const bases = [...(k ? [crew[0]] : []), ...(rest.length ? [rest[0]] : [])].sort((a, b) => b.x - a.x);
  relay(p, [(b) => spring(b, E + 34.4, E + 49.5 - bases.indexOf(b) * 2)], bases);
  enterAll(p);
}

const parity = (p: Pack) => p.all("dog").reduce((sum, d) => sum + Number(d.jc), 0) & 1;

function* toggle(b: Bot, side: number): Moves {
  if (parity(b.pack) !== side) yield* b.hop(b.x, 60);
}

function stacks(p: Pack, size: number): Bot[][] {
  const line = [...p.bots].sort((a, b) => b.x - a.x);
  const out: Bot[][] = [];
  while (line.length) out.push(line.splice(0, size));
  return out;
}

function* underSaw(b: Bot, x: number): Moves {
  yield* b.wait(() => clearWalk(b, x), 20000, "the saw to rise");
  yield* b.walk(x);
}

function solveFlipSide(p: Pack, k = Math.min(p.n - 1, 3)): void {
  const L = p.level;
  const F = 29;
  const teams = stacks(p, k + 1);
  for (const [i, team] of teams.entries()) {
    p.play(team[0].walk(14 - i * 1.7, 15000, 0.2));
    pileUp(p, team);
  }
  const bases = teams.map((t) => t[0]);
  for (const [i, b] of bases.entries()) {
    p.play(b.walk(14.4));
    p.play(toggle(b, 0));
    for (const [from, x] of [[14.9, 18.5], [20.4, 23.5], [25.4, 28.5], [30.4, 33.2]]) p.play(dash(b, from, x, 400));
    p.play(b.walk(37.5 - i * 1.7));
  }
  for (const [i, far] of [50, 64, 78].entries()) {
    p.play(toggle(bases[0], i % 2));
    p.play(...bases.map((b, j) => underSaw(b, far + 1.6 - j * 1.7)));
  }
  const hero = teams[0][k];
  p.play(bases[0].walk(85));
  p.play(toggle(bases[0], 0));
  p.play(bases[0].walk(91.4));
  p.play(hero.hop(95));
  p.play(hero.walk(95));
  assert.equal(p.all("key")[0].parent, hero.e.id, "the key");
  if (k) p.play(bases[0].wait(() => bases[0].ground && bases[0].y > F - 0.1, 4000, "the floor below"));
  if (bases[1]) p.play(bases[1].walk(89, 9000));
  if (bases[1]) p.play(bases[1].wait(() => bases[1].ground && bases[1].y > F - 0.1, 4000, "the floor below"));
  p.play(hero.hop(95));
  p.play(hero.walk(98.8));
  p.play(hero.hop(98.8));
  p.play(hero.wait(() => hero.ground && hero.y > F - 0.1, 4000, "the floor below"));
  p.idle(300);
  const runners = free(p).sort((a, b) => b.x - a.x);
  relay(p, [(b) => docked(b, 0), (b) => b.walk(114 - 1.7 * runners.indexOf(b))], runners);
  conga(p, free(p).sort((a, b) => b.x - a.x), 116, L.solids.filter((s) => s.flip !== undefined && s.y === F).length, 4);
  enterAll(p);
}

function conga(p: Pack, line: Bot[], x0: number, count: number, w: number): void {
  const at = line.map(() => -1);
  const last = count;
  p.play(...line.map((b, i) => b.walk(x0 - 0.6 - i * 1.7)));
  for (let beat = 0; at.some((s) => s <= last); beat++) {
    const go = line.filter((_, i) => at[i] <= last && beat >= i * 2);
    const first = p.level.solids.find((s) => s.flip !== undefined && s.x === x0 && s.y === line[0].y) ?? p.level.solids[0];
    const side = ((first.flip ?? 0) + beat) & 1;
    if (parity(p) !== side) p.play(line[line.length - 1].hop(line[line.length - 1].x, 60));
    p.play(...go.map((b) => b.walk(Math.min(x0 + (at[line.indexOf(b)] + 2) * w, x0 + count * w + 3 + (line.length - line.indexOf(b)) * 1.7), 6000, 0.2)));
    for (const b of go) at[line.indexOf(b)]++;
    assert.ok(beat < 60);
  }
}

function* together(...moves: Moves[]): Moves {
  let live = moves;
  while (true) {
    live = live.filter((m) => !m.next().done);
    if (!live.length) return;
    yield;
  }
}

function* mount(b: Bot, on: Bot): Moves {
  const side = b.x < on.x ? -1 : 1;
  const gap = Math.abs(b.x - on.x);
  if (gap > 2.5 || gap < 1.45) yield* b.walk(on.x + side * 2.1, 6000, 0.25);
  yield* b.hop(on.x);
  yield* b.wait(() => b.ground && Math.abs(b.y - (on.y - DOG_H)) < 0.3, 2000, "a back to stand on");
}

function* go(b: Bot, x: number, ms = 15000): Moves {
  let held = 0;
  for (let left = ms; Math.abs(b.x - x) > 0.3 || !b.ground || b.e.parent !== null; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got to ${x}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const under = b.pack.bots.find((c) => c.e.id === b.e.parent);
    const off = under && b.ground && Math.abs(b.x - x) <= 0.3;
    const dir = off ? (b.x < under.x ? -1 : 1) : b.x < x ? 1 : -1;
    b.move(off || Math.abs(b.x - x) > 0.2 ? dir : 0);
    const blocked = b.pack.bots.some((c) => c !== b && !c.home && Math.abs(c.y - b.y) < 1.2 && (c.x - b.x) * dir > 0 && Math.abs(c.x - b.x) < 2);
    if (held > 0) held -= 16;
    else if (b.ground && blocked) held = 400;
    b.press(held > 30);
    yield;
  }
  b.press(false);
  b.move(0);
  yield* b.pause(150);
}

const sideOf = (b: Bot) => Number(b.e.s) & 1;

function* overSaw(b: Bot, from: number, to: number): Moves {
  let leapAt = 0;
  yield* b.wait(() => {
    for (leapAt = from; leapAt < to - 4; leapAt += 0.5) if (clearFlight(b, to, 400, leapAt)) return true;
    return false;
  }, 30000, "a way over the saw");
  yield* dash(b, leapAt, to, 400);
  yield* b.walk(to);
}

function solveTrueColors(p: Pack): void {
  const { n } = p;
  const G = 44;
  const solo = n === 1;
  const room = solo ? 15 : 8 + n;
  const b1 = 27 + room;
  const b2 = b1 + 11 + room;
  const C = b2 + 11;
  const D = C + 4 + n;
  const X = D + (solo ? 42 : 57);
  const line = [...p.bots].sort((a, b) => b.x - a.x);
  const [oranges, indigos] = [0, 1].map((side) => line.filter((b) => sideOf(b) === side));
  if (solo) return soloColors(p, line[0], b1, b2, C, X);
  const order = oranges.flatMap((o, i) => (indigos[i] ? [o, indigos[i]] : [o]));
  relay(p, [easy((b) => go(b, 22.4 - indigos.indexOf(b) * 1.75))], indigos);
  relay(p, [
    function* (b) {
      if (!sideOf(b)) return yield* b.walk(28.5);
      yield* b.walk(22.4);
      yield* b.hop(25);
      yield* dash(b, 25.6, 28.5, 400);
    },
    easy((b) => b.walk(b1 - 1.5 - order.indexOf(b) * 1.75)),
  ], order);
  const front = b2 - 1.4;
  p.play(...indigos.map((b, i) => mount(b, oranges[i])));
  relay(p, [easy((o) => o.walk(front - oranges.indexOf(o) * 3.7 - 1.9))], oranges);
  p.play(...indigos.map((b, i) => b.walk(oranges[i].x + 1.9)));
  const last = oranges.length > indigos.length ? oranges[oranges.length - 1] : null;
  if (last) {
    const under = oranges[oranges.length - 2];
    p.play(last.walk(under.x - 1.9));
    p.play(mount(last, under));
  }
  p.play(...indigos.map((b, i) => mount(oranges[i], b)));
  const climb: Leg = function* (b) {
    yield* b.walk(D + 0.3);
    for (let k = 0; k < 4 && b.y > G - 2; k++) {
      yield* b.walk(D + 0.3);
      yield* b.hop(D + 2.8);
    }
    yield* b.walk(D + 3.2);
    if (sideOf(b)) yield* b.hop(D + 6);
    else yield* b.walk(D + 6.5);
  };
  const settleIn: Leg = (b) => go(b, sideOf(b) ? D + 15.8 - indigos.indexOf(b) * 1.6 : D + 16.2 - oranges.indexOf(b) * 1.6);
  const riders = (b: Bot) => {
    const o = oranges[indigos.indexOf(b)];
    return last && b === indigos[indigos.length - 1] ? [last, o] : [o];
  };
  relay(p, [
    easy((b) => b.walk(front)),
    (b) => overSaw(b, b2 + 0.5, C + 2),
    easy((b) => b.walk(D - 2.2)),
    function* (b) {
      for (const o of riders(b)) yield* climb(o);
      yield* climb(b);
    },
    function* (b) {
      yield* together(settleIn(b), ...riders(b).reverse().map(settleIn));
    },
  ], indigos);
  const upper = [...indigos].sort((a, b) => b.x - a.x);
  const lower = [...oranges].sort((a, b) => b.x - a.x);
  const row = (list: Bot[], x: number) => list.map((b, i) => b.walk(x + Math.min(3, list.length) * DOG_W - i * 1.6));
  p.play(...row(lower, D + 10.5));
  p.play(...row(upper, D + 21));
  p.play(...row(lower, D + 29.5));
  relay(p, [easy((b) => go(b, X - 6.6 - upper.indexOf(b) * 1.65))], upper);
  relay(p, [easy((b) => go(b, X + 0.8))], [lower[0]]);
  relay(p, [easy((b) => go(b, X - 7 - (upper.length + lower.indexOf(b)) * 1.65))], lower.slice(1));
  relay(p, [(b) => mount(b, lower[0]), (b) => b.hop(X + 3.2), (b) => b.walk(upper.indexOf(b) === upper.length - 1 ? X + 2.3 : X + 9.6 - upper.indexOf(b) * 1.65)], upper);
  const friend = upper[upper.length - 1];
  relay(p, [
    function* (b) {
      yield* b.walk(b === lower[0] ? X + 1.4 : X - 4, 6000, 0.2);
      yield* b.hop(X - 1);
      yield* b.walk(X, 3000, 0.15);
    },
    function* (b) {
      yield* b.hop(friend.x);
      yield* b.wait(() => b.e.parent === friend.e.id, 1000, "a friend's back");
      yield* b.hop(X + 5.4);
    },
    easy((b) => b.walk(X + 14.8)),
    (b) => dash(b, X + 15.6, X + 19, 400),
    easy((b) => b.walk(X + 31 - lower.indexOf(b) * 1.65)),
  ], lower);
  relay(p, [easy((b) => b.walk(X + 11)), (b) => dash(b, X + 11.8, X + 14.5, 400), (b) => dash(b, X + 16.6, X + 19, 400), easy((b) => b.walk(X + 31 - (lower.length + upper.indexOf(b)) * 1.65))], upper);
  enterAll(p);
}

function* sawAt(b: Bot, index: number, dir: number, x: number): Moves {
  const saw = b.pack.level.saws[index];
  const now = (late: number) => pathAt(saw, clockFor(b) + late, { x: 0, y: 0 }).x;
  yield* b.wait(() => (now(0) - x) * dir > 0 && (now(4) - now(0)) * dir > 0, 20000, "the saw to turn");
}

function soloColors(p: Pack, b: Bot, b1: number, b2: number, C: number, X: number): void {
  const D = C + 5;
  const [ferry, step] = p.all("crate");
  p.play(b.walk(b1 + 14));
  b.move(1);
  p.play(b.wait(() => b.x > b2 + 0.4, 9000, "the crate to roll out"));
  p.play(b.walk(b2 + 0.1, 2000, 0.2));
  p.play(b.hop(Number(ferry.x) + 1.5));
  p.play(dash(b, Number(ferry.x) + 6.2, C + 2, 400));
  p.play(b.walk(D + 10));
  b.move(1);
  p.play(b.wait(() => Number(step.x) > D + 16.8, 9000, "the crate on the plate"));
  b.move(0);
  p.idle(300);
  p.play(b.hop(Number(step.x) + 1));
  p.play(b.walk(X + 8.7, 6000, 0.12));
  p.play(b.hop(X + 11));
  p.play(b.walk(X + 10.1, 3000, 0.2));
  p.play(sawAt(b, 0, -1, X + 6.5));
  p.play(b.hop(X + 7, 400));
  p.play(dash(b, X + 7.8, X + 11.4, 400));
  p.play(stroll(b, X + 17));
  p.play(b.hop(X + 19));
  p.play(b.walk(X + 23));
  enterAll(p);
}

function* loop(b: Bot, shaft: number, dir: number, floor: number, x: number): Moves {
  b.move(Math.sign(shaft - b.x));
  yield* b.wait(() => Math.abs(b.x - shaft) < 0.6, 6000, "the shaft");
  b.move(dir);
  yield* b.wait(() => b.ground && Math.abs(b.y - floor) < 0.2, 9000, `the floor at ${floor}`);
  yield* b.walk(x);
}

function solveWormhole(p: Pack, k = Math.min(p.n - 1, 3)): void {
  const { n } = p;
  const hold = n > 7 ? 2 : 1;
  const U = 32;
  const N = 13;
  const s = Math.max(36, 30 + Math.ceil(n * 1.7));
  const mid = s + 1.4;
  const g0 = s + 14 + Math.ceil(n * 1.7);
  const I = g0 + 12.5;
  const end = I + 21.5 + hold * 1.5;
  const V = end + 6 + Math.ceil(n * 1.65);
  const line = [...p.bots].sort((a, b) => b.x - a.x);
  const through: Leg = function* (b) {
    b.move(1);
    yield* b.wait(() => b.x > 26, 3000, "the other side");
  };
  relay(p, [walkTo(18.5), through, easy((b) => b.walk(s - 1.2 - line.indexOf(b) * 1.65))], line);
  const holder = line[0];
  p.play(loop(holder, mid, -1, 27, s - 6));
  assert.equal(p.all("key")[0].parent, holder.e.id, "the key");
  relay(p, [(b) => loop(b, mid, 1, U, s + 5), easy((b) => b.walk(g0 - 1.5 - line.indexOf(b) * 1.7))], line);
  const cross = (b: Bot) => dash(b, g0 - 0.2, g0 + 5.2);
  const up: Bot[] = [];
  const crews: Bot[][] = [];
  for (let h = 0; k && h < hold; h++) {
    const team = free(p).filter((b) => !up.includes(b) && !crews.flat().includes(b)).sort((a, b) => a.x - b.x).slice(-k - 1).reverse();
    pileUp(p, team);
    p.play(cross(team[0]));
    p.play(team[0].walk(h ? I + 1.5 : I + 3.1, 6000, h ? 0.35 : 0.8));
    const hero = team[k];
    if (h) p.play(hero.hop(crews[0][k - 1].x));
    p.play(hero.hop(I + 7));
    assert.ok(hero.y < U - 3 && hero.x > I + 4.7 && hero.e.parent === null, "the ledge");
    p.play(hero.walk(I + 11.25 + hold * 1.5 - h * 1.6));
    up.push(hero);
    crews.push(team.slice(0, k));
    if (h < hold - 1) p.play(team[0].walk(I + 3.8, 3000, 0.2));
  }
  p.idle(200);
  const goal = (b: Bot) => far - order.indexOf(b) * 1.65;
  let far = V - 2.2;
  for (const crew of crews) {
    p.play(crew[0].walk(far));
    for (let r = crew.length - 1; r > 0; r--) p.play(go(crew[r], far - (crew.length - r) * 1.85));
    far -= crew.length * 1.85;
  }
  const bases = p.bots.filter((b) => b.x < g0).sort((a, b) => b.x - a.x);
  const order = [...bases, ...up];
  if (!k) {
    p.play(cross(holder));
    p.play((function* () {
      holder.move(1);
      yield* holder.wait(() => holder.x > g0 + 6.7, 3000, "the near portal");
      holder.press(true);
      yield* holder.wait(() => holder.x > I + 2, 3000, "the far portal");
      yield* holder.wait(() => holder.ground, 3000, "the far side");
      yield* holder.walk(I + 6.5);
      yield* dash(holder, I + 8.8, I + 13.6);
      yield* dash(holder, I + 14.8, I + 19.2);
      yield* dash(holder, I + 20.3, I + 25);
    })());
  } else {
    relay(p, [function* (b) {
      if (b.x < g0) yield* cross(b);
      yield* b.walk(I + 3);
    }, easy((b) => b.walk(goal(b)))], bases);
    for (const [i, b] of up.entries()) p.play(go(b, end + (up.length - i) * 1.8));
  }
  const climb: Leg = function* (b) {
    b.move(1);
    yield* b.wait(() => !b.ground && b.x > V - 0.8, 9000, "the spring");
    yield* b.wait(() => {
      b.move(Math.abs(b.x - V - 1) < 0.3 ? 0 : b.x < V + 1 ? 1 : -1);
      return b.y < N + 1;
    }, 4000, "the portal overhead");
    yield* b.wait(() => {
      b.move(b.x < V + 3.4 ? 1 : 0);
      return b.ground && b.x > V + 2.6;
    }, 4000, "the upper floor");
    b.move(0);
  };
  relay(p, [
    climb,
    easy((b) => b.walk(V + 8)),
    (b) => bound(b, V + 10.8, V + 17),
    (b) => bound(b, V + 19.8, V + 26),
    function* (b) {
      yield* b.walk(V + 26.6);
      yield* b.wait(() => p.all("crumb").every((c) => c.st === 0), 20000, "whole stones");
      yield* dash(b, V + 28.8, V + 33.6);
      yield* dash(b, V + 34.8, V + 39.2);
      yield* bound(b, V + 40.3, V + 47);
    },
    settle,
  ], [...p.bots].sort((a, b) => b.x - a.x));
}

const spelt = (p: Pack, i: number) => Boolean(p.all("spell").find((s) => s.i === i)?.m);

function stackRight(p: Pack, crew: Bot[]): void {
  for (let k = crew.length - 2; k >= 0; k--) {
    const below = crew[k];
    const b = crew[k + 1];
    p.play((function* (): Moves {
      b.move(1);
      yield* b.wait(() => below.x - b.x < 2.3, 6000, "a friend within reach");
      yield* b.pause(16);
      b.press(true);
      yield* b.wait(() => !b.ground, 500, "the hop");
      yield* b.wait(() => {
        b.move(b.x < below.x - 0.3 ? 1 : 0);
        return b.ground;
      }, 3000, "a landing");
      b.press(false);
      yield* b.wait(() => b.ground && Math.abs(b.y - (below.y - DOG_H)) < 0.2, 2000, "a seat on the stack");
    })());
  }
}

function* stopped(b: Bot): Moves {
  let x = b.x;
  let still = 0;
  yield* b.wait(() => {
    still = Math.abs(b.x - x) < 0.01 ? still + 1 : 0;
    x = b.x;
    return still > 9;
  }, 3000, "the ride to stop");
}

function* seated(crew: Bot[]): Moves {
  const hero = crew[crew.length - 1];
  const { world } = hero.pack.t.client(hero.sid);
  yield* hero.wait(() => crew.slice(0, -1).every((c, k) => {
    const seen = world.entities.find((e) => e.id === c.e.id);
    return seen && Number(seen.fields?.a) < 2 && Math.abs(hero.y - seen.y + (crew.length - 1 - k) * DOG_H) < 0.1;
  }), 4000, "a steady tower");
  yield* stopped(hero);
}

function headbutt(p: Pack, crew: Bot[], i: number): void {
  stackRight(p, crew);
  const hero = crew[crew.length - 1];
  p.play(seated(crew));
  p.play(hero.jump(300), hero.wait(() => !hero.ground, 1000, "the headbutt"));
  p.play(hero.wait(() => hero.ground, 3000, "a landing"));
  assert.ok(spelt(p, i), `letter ${i} at ${hero.x.toFixed(1)}, ${hero.y.toFixed(1)}`);
}

function* taken(b: Bot): Moves {
  const { world } = b.pack.t.client(b.sid);
  yield* b.wait(() => world.entities.some((e) => e.kind === "key" && e.parent !== null), 9000, "a friend with the key");
}

function solveGrandParade(p: Pack, k = Math.min(p.n - 1, 3)): void {
  const { n } = p;
  const M = 35;
  const e = 92 + (n > 6 ? (n - 6) * 1.5 : 0);
  const start = e + 56 + Math.ceil(n * 1.7);
  const f = start + 15.5;
  const order = [...p.bots].sort((a, b) => b.x - a.x);
  const crate = p.all("crate")[0];
  p.play(...order.map((b) => (function* (): Moves {
    b.move(1);
    yield* b.wait(() => Number(crate.x) > 26.9, 15000, "the crate at the wall");
    b.move(0);
  })()));
  const up = (x: number, y: number): Leg => function* (b) {
    while (b.y > y + 0.1 && b.x < x) yield* b.hop(x);
  };
  const solo = n === 1;
  const first = order.slice(0, 2);
  relay(p, [up(28, 38.5), up(31.5, 36.5), easy((b) => b.walk(37 - first.indexOf(b) * 1.9))], first);
  headbutt(p, first, 0);
  const lead = solo ? order : [order[1], order[0], ...order.slice(2)];
  if (!solo) p.play(lead[0].walk(38.9));
  const rest = lead.slice(0, -k - 1);
  const crew = lead.slice(-k - 1);
  const spot = (b: Bot) => (rest.includes(b) ? 88.3 + (rest.length - 1 - rest.indexOf(b)) * 1.7 : 85 - crew.indexOf(b) * 1.85);
  relay(p, [
    up(28, 38.5),
    up(31.5, 36.5),
    easy((b) => b.walk(47)),
    (b) => b.walk(50),
    dashTo(51.8, 56.2),
    dashTo(57.8, 62.75),
    function* (b) {
      if (!spelt(p, 1)) yield* b.hop(62.75);
      yield* dash(b, 64.2, 69);
    },
    easy((b) => b.walk(spot(b))),
  ], lead);
  headbutt(p, crew, 2);
  const later = rest.concat([...crew].reverse());
  relay(p, [
    (b) => go(b, e + 2.5),
    easy((b) => b.walk(e + 8.5)),
    function* (b) {
      b.move(1);
      yield* b.wait(() => {
        const goal = spelt(p, 3) ? e + 15.2 : e + 12.8;
        b.move(b.y < M - 0.6 && spelt(p, 3) ? 1 : Math.abs(b.x - goal) < 0.3 ? 0 : b.x < goal ? 1 : -1);
        return b.ground && b.x > e + 17;
      }, 12000, "the warm air");
    },
    easy((b) => go(b, e + 24, 60000)),
    walkTo(e + 28.8),
    easy(function* (b) {
      yield* belts(b, e + 33, e + 36, e + 38.2, 4);
      yield* belts(b, e + 42, e + 45, e + 49, -1);
    }),
    easy((b) => b.walk(start - 1.5 - later.indexOf(b) * 1.75)),
  ], later);
  const tower = later.slice(0, k + 1);
  stackRight(p, tower);
  const hero = tower[k];
  p.play(seated(tower));
  p.play(toggle(hero, 0));
  p.play(tower[0].walk(start + 9, 9000, 0.2));
  p.play(seated(tower));
  p.play(hero.hop(hero.x));
  assert.ok(spelt(p, 5), "the last letter");
  p.play(...tower.map((b) => b.wait(() => b.ground && b.y > M + 0.1 - 4, 3000, "the lower bridge")));
  p.idle(300);
  const parade = [...tower].reverse().concat(later.slice(k + 1));
  const q = f + 4 + Math.ceil(n * 1.65);
  relay(p, [
    easy((b) => b.walk(f + 0.5)),
    easy(function* (b) {
      if (b !== parade[0]) yield* taken(b);
      yield* b.walk(q - 2.2 - parade.indexOf(b) * 1.65);
    }),
  ], parade);
  assert.equal(p.all("key")[0].parent, parade[0].e.id, "the key");
  relay(p, [(b) => bound(b, q - 0.2, q + 6), (b) => bound(b, q + 8.8, q + 15), settle], parade);
}

function* belts(b: Bot, x0: number, x1: number, goal: number, letter: number): Moves {
  const p = b.pack;
  const rest = x0 - 1.5;
  const safe = () => {
    let clock = clockFor(b) + 1;
    for (let x = b.x; x < x1 + 1; x += 4 / 60, clock++) for (let late = 0; late < 18; late += 3) if (threat(p, clock + late, x, b.y)) return false;
    return true;
  };
  const keep = (x: number) => b.move(b.x < x ? 1 : 0);
  yield* b.wait(() => {
    keep(rest);
    return b.x > rest - 0.6 && safe();
  }, 20000, "the stomper to rise");
  yield* b.wait(() => {
    keep(goal);
    return b.x > goal - 0.3;
  }, 6000, `the belt at ${goal}`);
  if (letter >= 0 && !spelt(p, letter)) {
    b.press(true);
    yield* b.wait(() => {
      keep(goal + 0.2);
      return spelt(p, letter);
    }, 3000, "the letter");
    b.press(false);
  }
}

const place = (b: Bot, x: number, y: number) => b.pack.t.game.world.set(b.e, { parent: null, pp: 0, x, y, vx: 0, vy: 0 });

const pack = (stage: number, n: number, lag = 0) => new Pack(park(n, { lv: STARS + stage, lag, jitter: lag ? 40 : 0 }), n);

function ownScreens(p: Pack): void {
  for (const b of p.bots) {
    const { world } = p.t.client(b.sid);
    const mine = () => {
      assert.ok(world.mine);
      return world.mine;
    };
    clocks.set(b, () => mine().tick);
    Object.defineProperties(b, {
      e: { get: () => ({ ...dogOf(p.t, b.sid), ...mine().fields, id: mine().id }) },
      x: { get: () => mine().x },
      y: { get: () => mine().y },
    });
  }
}

function each(stage: number, name: string, solve: (p: Pack) => void): void {
  for (let n = 1; n <= 8; n++) it(`${name} is cleared by ${n}`, () => assert.equal(clears(STARS + stage, n, solve).deaths, 0));
}

describe("Moon Hop", () => {
  each(0, "Moon Hop", (p) => solveMoonHop(p));

  for (const n of [2, 3, 4]) it(`the key is too high with one friend fewer than ${n}`, () => assert.throws(() => solveMoonHop(pack(0, n), n - 2), /the key/));
});

describe("Flip Side", () => {
  each(1, "Flip Side", (p) => solveFlipSide(p));

  for (const n of [2, 3, 4]) it(`the key is too high with one friend fewer than ${n}`, () => assert.throws(() => solveFlipSide(pack(1, n), n - 2), /the key/));

  it("a hop on a bridge drops the one who hopped", () => {
    const p = pack(1, 1);
    place(p.bots[0], 43, 22);
    p.idle(200);
    assert.throws(() => p.play(p.bots[0].hop(43)), /spikes/);
  });

  for (const lag of [0, 300]) {
    it(`a friend's hop leaves time to save yourself at ${lag} ms`, () => {
      for (const late of [150, 250]) {
        const p = pack(1, 2, lag);
        const [a, b] = p.bots;
        place(a, 41, 22);
        place(b, 35, 22);
        p.idle(600 + lag * 2);
        const shown = () => Number(p.t.client(a.sid).world.entities.find((e) => e.kind === "dog" && e.owner === b.sid)?.y);
        p.play(b.jump(100), (function* (): Moves {
          yield* a.wait(() => shown() < 21.9, 2000, "the hop on its own screen");
          yield* a.pause(late);
          yield* a.jump(300);
        })());
        p.idle(1500 + lag * 2);
        assert.equal(p.deaths, 0, p.last);
        assert.ok(Math.abs(a.y - 22) < 0.1, `${a.y} after ${late} ms`);
      }
    });
  }
});

describe("True Colors", () => {
  each(2, "True Colors", solveTrueColors);

  it("nobody walks over the other colour's bridge", () => {
    for (const n of [2, 4, 8]) {
      const p = pack(2, n);
      const [orange, indigo] = [0, 1].map((side) => p.bots.find((b) => sideOf(b) === side));
      const bridges = p.level.solids.filter((s) => s.team !== undefined && s.y === 44 && s.w === 11);
      assert.deepEqual(bridges.map((s) => s.team), [0, 1]);
      for (const [b, bridge] of [[indigo, bridges[0]], [orange, bridges[1]]] as const) {
        assert.ok(b);
        const q = pack(2, n);
        const c = q.bots[b.i];
        place(c, bridge.x - 1.5, 44);
        q.idle(100);
        assert.throws(() => q.play(c.hop(bridge.x + 5), c.walk(bridge.x + 13)), /spikes|saw/);
      }
    }
  });
});

describe("True Colors, the climb", () => {
  it("nobody reaches the first step alone", () => {
    for (const side of [0, 1]) {
      const p = pack(2, 2);
      const b = p.bots.find((c) => sideOf(c) === side);
      assert.ok(b);
      const steps = p.level.solids.filter((s) => s.team === side && s.h === 0.5 && s.x > (p.level.door?.x ?? 0) - 40 && s.y < 41.2).sort((c, d) => d.y - c.y);
      const [step] = steps;
      for (const from of [step.x - 1, step.x + 1, step.x + 3]) {
        place(b, from, 44);
        p.idle(300);
        p.play(b.hop(step.x + 2));
        p.idle(300);
        assert.ok(b.y > step.y + 0.5, `${side} got to ${b.y}`);
      }
    }
  });
});

describe("low tunnels", () => {
  const swap = (stage: number, n: number, seats: number[], x: number, y: number, span = 6) => {
    const p = pack(stage, n);
    const [a, b] = seats.map((i) => p.bots.find((c) => Number(c.e.s) === i));
    assert.ok(a && b);
    place(a, x, y);
    place(b, x + span - 1.2, y);
    p.idle(300);
    p.play(b.walk(x + span - 2.6));
    p.play(go(a, x + span, 6000));
    assert.ok(a.x > b.x && Math.abs(a.y - y) < 0.1, `${a.x} past ${b.x} at ${a.y}`);
  };

  it("two dogs can trade places in both lanes of True Colors", () => {
    for (const n of [4, 6]) {
      const [low, high] = pack(2, n).level.gates;
      const lane = Math.min(low.x, high.x) + 2;
      swap(2, n, [0, 2], lane, 44);
      swap(2, n, [1, 3], lane + 1.5, 39.5);
    }
  });

  it("two dogs can trade places under the ceiling of Moon Hop", () => swap(0, 2, [0, 1], 80.5, 40, 4.8));
});

describe("Wormhole", () => {
  each(3, "Wormhole", (p) => solveWormhole(p));

  it("whoever doesn't steer keeps falling", () => {
    const p = pack(3, 1);
    const [b] = p.bots;
    place(b, 37.4, 38);
    for (let left = 6000; left > 0; left -= 16) {
      p.frame();
      assert.ok(!b.ground);
    }
  });

  for (const n of [3, 4]) it(`the ledge is too high with one friend fewer than ${n}`, () => assert.throws(() => solveWormhole(pack(3, n), n - 2), /the ledge|gate|never walked/));
});

describe("Grand Parade", () => {
  each(4, "Grand Parade", (p) => solveGrandParade(p));

  for (const n of [2, 5, 8]) {
    it(`Grand Parade is cleared by ${n} at 300 ms`, () => {
      clears(STARS + 4, n, (p) => {
        ownScreens(p);
        solveGrandParade(p);
      }, { lag: 300, jitter: 40 });
    });
  }

  for (const n of [3, 4]) it(`the R is too high with one friend fewer than ${n}`, () => assert.throws(() => solveGrandParade(pack(4, n), n - 2), /letter 2/));

  it("the ghost by the third gate wakes when somebody turns around", () => {
    const p = pack(4, 1);
    const [b] = p.bots;
    place(b, 81, 40);
    p.play(b.face(1));
    p.idle(1500);
    assert.equal(p.all("ghost")[0].st, 0);
    p.play(b.face(-1));
    p.idle(3000);
    assert.match(p.last, /ghost/);
  });
});
