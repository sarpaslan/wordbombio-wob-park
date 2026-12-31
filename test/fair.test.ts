import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, startOf, type Rect } from "../client/levels.js";
import { pathAt } from "../client/world.js";
import { clears, Pack, park, type Bot, type Moves } from "./play.js";

const FIRST = startOf("fair");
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

function* trot(b: Bot, x: number, done = () => false, ms = 30000): Moves {
  const dir = x > b.x ? 1 : -1;
  const L = b.pack.level;
  let still = 0;
  let hold = 0;
  let was = b.x;
  for (let left = ms; !done() && ((x - b.x) * dir > 0 || !b.ground); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never trotted to ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const step = b.ground && L.solids.some((s) => {
      const off = (dir > 0 ? s.x - b.x : b.x - s.x - s.w) - DOG_W / 2;
      return off > -0.1 && off < 0.9 && s.y < b.y - 0.1 && s.y > b.y - 2.6 && s.y + s.h > b.y - DOG_H;
    });
    const full = b.pack.bots.some((o) => {
      const d = seen(b, o);
      return d && o !== b && (d.x - b.x) * dir > 0.4 && (d.x - b.x) * dir < 2.9 && d.y < b.y - 0.5 && d.y > b.y - 3.6;
    });
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if (b.ground && hold < -80 && ((step && !full) || still > 700)) hold = 380;
    if (still > 700) still = 0;
    b.press(hold > 0);
    hold -= 16;
    b.move((x - b.x) * dir > 0 ? dir : 0);
    yield;
  }
  b.press(false);
  b.move(0);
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

function* home(b: Bot): Moves {
  const door = b.pack.level.door!;
  const x = door.x + door.w / 2;
  let still = 0;
  let was = b.x;
  for (let left = 40000; !b.home; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got in the door, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    assert.ok(Math.abs(b.y - door.y - door.h) < 14, `${b.sid} is far from the door, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const open = b.pack.all("door")[0].op || holder(b.pack) === b;
    const side = b.x < x ? -1 : 1;
    const under = open && b.ground && Math.abs(b.x - x) < 0.6 && b.y < door.y + door.h - 0.3 ? b.pack.bots.find((o) => o !== b && !o.home && o.y > b.y + 1 && o.y < b.y + 3.2 && Math.abs(o.x - b.x) < 4) : undefined;
    const goal = under ? x + (b.x < under.x ? -3 : 3) : open ? x : x + side * (3 + b.i * 1.5);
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

function dies(p: Pack, moves: Moves, cause: string): void {
  assert.throws(() => p.play(moves), new RegExp(`died of ${cause}`));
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

const turns = (p: Pack, i: number) => Number(p.all("skip")[i].n);

function* stairs(b: Bot, steps: { x: number; y: number; w: number }[]): Moves {
  for (let tries = 0; tries < 60; tries++) {
    yield* b.wait(() => b.ground, 5000, "a step");
    const next = steps.find((s) => s.y < b.y - 0.3);
    if (!next) return;
    const dir = b.x < next.x + next.w / 2 ? 1 : -1;
    const near0 = dir > 0 ? next.x : next.x + next.w;
    yield* near(b, near0 - dir * (dir > 0 ? 1.1 : 1.5 + (tries % 3) * 0.1), 0.2);
    try {
      yield* b.hop(near0 + dir * 1.4);
    } catch {
      b.press(false);
      yield* b.pause(300);
    }
  }
  throw new Error(`${b.sid} never got up the stairs, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

function jumpRope(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const big = n > 4;
  const [one, two, three] = L.skips;
  const [G, M, T] = [one.y, two.y, three.y];
  settle(p, (i) => one.x1 - 1.4 - i * 1.7, G);
  p.each((b) => b.skip(0));
  const g1 = L.gates[0].x;
  const line = lead(p);
  const seat = (i: number) => two.x0 + 0.8 + i * 1.6;
  const seats: Bot[] = [];
  p.play(...line.map(function* (b, i): Moves {
    yield* b.pause(i * 250);
    if (big) {
      yield* trot(b, g1 + 25.4 - Math.min(i, 1));
      if (i) yield* b.wait(() => (seen(b, line[i - 1])?.y ?? 99) < G - 2, 60000, "the spring");
      for (let tries = 0; b.y > G - 3; tries++) {
        if (tries > 9) throw new Error(`${b.sid} never got off the spring`);
        yield* shoulder(b, b.x < g1 + 27.6 ? 1 : -1, () => b.y < G - 2 || Math.abs(b.x - g1 - 27.6) < 0.2);
        yield* hover(b, g1 + 27.6, () => b.y < G - 3.8 || (b.ground && b.y > G - 0.1), 4000);
        yield* until(b, -1, () => b.ground, "the stairs", 4000);
      }
      yield* trot(b, g1 + 5);
    } else {
      yield* march(b, g1 + 26 - i * 1.7);
      if (i) yield* b.wait(() => (seen(b, line[i - 1])?.y ?? 0) < G - 3.5 || (seen(b, line[i - 1])?.x ?? 99) < g1 + 6, 60000, "free stairs");
      yield* near(b, g1 + 26.7);
      yield* stairs(b, [4, 3, 2, 1, 0].map((k) => [g1 + 8 + k * 5, M + 2 + k * 2] as const).map(([x, y]) => ({ x, y, w: 3 })));
      yield* leap(b, g1 + 8.6, g1 + 6);
    }
    const k = seats.push(b) - 1;
    const ahead = seats[k - 1];
    yield* march(b, two.x1 + 4.6);
    if (ahead) yield* b.wait(() => (seen(b, ahead)?.x ?? 999) < two.x1 - 1.6, 30000, "room on the podium");
    yield* leap(b, two.x1 + 3.2, two.x1 - 1.2, true);
    yield* near(b, seat(k));
    yield* b.skip(1);
  }));
  assert.equal(turns(p, 1), two.need);
  const key = L.key!.x + 0.5;
  const done = () => turns(p, 2) >= three.need;
  const order = topFirst(p, -1);
  const up: Bot[] = [];
  p.play(...order.map(function* (b, i): Moves {
    const ahead = order[i - 1];
    if (ahead) yield* b.wait(() => (seen(b, ahead)?.x ?? 99) < Math.min(b.x - 2.7, two.x0 + 1), 30000, "room on the other side");
    yield* leap(b, two.x0 + 0.6, two.x0 - 4.5, true);
    yield* march(b, 4.6);
    if (ahead) yield* b.wait(() => (seen(b, ahead)?.y ?? 99) < M - 2.5, 60000, "the spring");
    for (let tries = 0; b.y > T + 5.5; tries++) {
      if (tries > 9) throw new Error(`${b.sid} never got off the spring`);
      yield* shoulder(b, b.x < 3.4 ? 1 : -1, () => Math.abs(b.x - 3.4) < 0.4);
      yield* until(b, -1, () => b.y < M - 2 || b.x < 1.2, "the spring", 4000);
      yield* hover(b, 1.4, () => b.y < T + 6.6 || b.ground, 4000);
      yield* until(b, 1, () => b.ground, "the ledge", 4000);
    }
    yield* until(b, 1, () => b.y < T - 0.05, "the second spring", 6000);
    yield* until(b, 1, () => b.ground && b.x > 10, "the top floor", 4000);
    const k = up.push(b) - 1;
    if (k === 1) {
      const low = up[0];
      yield* march(b, key - 2.4);
      yield* b.wait(() => Math.abs((seen(b, low)?.x ?? 0) - key) < 0.4, 9000, "a back");
      for (let tries = 0; holder(p) !== b; tries++) {
        if (tries > 6) throw new Error("nobody got the key");
        yield* board(b, low);
        for (let left = 1600 + p.lag * 2; left > 0 && holder(p) !== b && b.y < T - 0.2; left -= 16) {
          b.press(left % 480 > 160);
          yield;
        }
        b.press(false);
      }
      yield* near(b, key - 1.6);
    } else {
      yield* march(b, key - k * 1.6 - 0.5);
      yield* near(b, key - k * 1.6);
      if (n === 1) yield* b.hop(key);
    }
    yield* b.skip(2);
  }));
  assert.ok(done() && holder(p), "the key");
  const wheel = L.movers[0];
  const cx = wheel.x + wheel.w / 2;
  const edge = cx - 13;
  const car = big ? 3 : 2;
  const chief = holder(p)!;
  const queue = [chief, ...lead(p).filter((b) => b !== chief)];
  const spot = { x: 0, y: 0 };
  p.play(...queue.map(function* (b, i): Moves {
    const first = i - (i % car);
    if (i && b.x > chief.x) yield* b.wait(() => (seen(b, chief)?.x ?? 0) > b.x + 1.4, 20000, "the key to go first");
    yield* b.pause(i * 200);
    yield* march(b, edge - 1.4 - i * 1.6);
    yield* b.wait(() => queue.slice(0, first).every((o) => (seen(b, o)?.x ?? 0) > cx - 9 || (seen(b, o)?.y ?? 99) < T - 2), 60000, "a free seat");
    yield* near(b, edge - 0.9 - (i % car) * 1.55);
    yield* b.wait(() => L.movers.some((m) => {
      pathAt(m, b.clock, spot);
      const now = spot.y;
      pathAt(m, b.clock + 45, spot);
      return Math.abs(spot.x + m.w / 2 - cx + 10.5) < 0.1 && Math.abs(spot.y - T) < 0.05 && Math.abs(now - T) < 0.3;
    }), 30000, "a gondola");
    const left = cx - 10.5 - wheel.w / 2;
    yield* until(b, 1, () => b.x > left + wheel.w - 0.85 - (i % car) * 1.55, "the seat", 3000);
    b.move(0);
    yield* b.wait(() => (b.x > cx + 13 && b.ground) || L.movers.some((m) => {
      pathAt(m, b.clock + 40, spot);
      return Math.abs(spot.x + m.w / 2 - b.x) < 2.6 && Math.abs(spot.y - T) < 0.05 && spot.x + m.w / 2 > cx + 10.3 && Math.abs(b.y - T) < 0.4;
    }), 20000, "the other side");
    yield* until(b, 1, () => b.x > cx + 14 && b.ground, "the way out", 4000);
    yield* home(b);
  }));
}

const size = (b: Bot) => Number(b.me.fields.sz);

function* pushOn(b: Bot, dir: number, cond: () => boolean, what: string, ms = 20000): Moves {
  let still = 0;
  let was = b.x;
  for (let left = ms; !cond(); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got to ${what}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(b.home && left % 160 > 80 ? 0 : dir);
    still = Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    b.press(still > 240 && still < 640);
    if (still > 1100 + b.i * 32) still = 0;
    yield;
  }
  b.press(false);
  b.move(0);
}

function* bounce(b: Bot, from: number, floor: number, over: () => boolean, to: number): Moves {
  for (let tries = 0; !(b.ground && over()); tries++) {
    if (tries) yield* b.pause(150);
    const side = b.x < from ? -1 : 1;
    const busy = () => b.pack.bots.some((o) => {
      const d = o === b || o.home ? undefined : seen(b, o);
      if (!d || d.y > floor + 0.2 || d.y < floor - 5.8) return false;
      const off = Math.abs(d.x - from);
      const first = (d.x - from) * side > 0 && off < Math.abs(b.x - from) - 0.6 && d.y > floor - 3;
      return off < 2.1 || first || (d.y < floor - 3 && (d.x - from) * (to - from) > 0 && (to - d.x) * (to - from) > 0);
    });
    if (b.y > floor - 3.2 && busy()) {
      if (Math.abs(b.x - from) < 3.4) yield* near(b, from + side * 3.1);
      yield* b.wait(() => !busy(), 60000, "a free spring");
    }
    if (tries > 14) throw new Error(`${b.sid} never got off the spring at ${from}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    yield* pushOn(b, b.x < from ? 1 : -1, () => Math.abs(b.x - from) < 0.6 || b.y < floor - 2, "the spring");
    let dodge = false;
    for (let left = 6000; !(b.y < floor - 1.6 && Math.abs(b.x - from) < 0.9); left -= 16) {
      if (left <= 0) throw new Error(`${b.sid} never flew off the spring at ${from}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      if (b.ground && b.y < floor - 1.3 && b.y > floor - 1.7) dodge = true;
      else if (b.y > floor - 0.7 || b.y < floor - 2.5) dodge = false;
      b.move(dodge ? 1 : Math.abs(b.x - from) < 0.3 ? 0 : b.x < from ? 1 : -1);
      yield;
    }
    yield* until(b, to > from ? 1 : -1, () => b.ground, "the ledge", 5000);
    b.move(0);
  }
}

function longDog(p: Pack): void {
  const n = p.bots.length;
  const G = 36;
  const M = 24;
  const T = 19;
  const long = lead(p, -1)[0];
  const rest = lead(p).filter((b) => b !== long);
  const all = (b: Bot, cond: (x: number, o: Bot) => boolean) => p.bots.every((o) => o === b || o.home || cond(seen(b, o)?.x ?? 0, o));
  const crew: Bot[] = [];
  const gone: Bot[] = [];
  let guard: Bot | undefined;
  const anchor = () => (guard ??= gone.slice(1, 3).find((b) => b !== holder(p)) ?? gone[1]);
  const fetch = function* (b: Bot): Moves {
    yield* leap(b, 37.6, 40.5, true);
    yield* hover(b, 40.5, () => holder(p) === b, 5000);
    yield* pushOn(b, 1, () => b.x > 43, "the way out of the pit");
  };
  const ascend = function* (b: Bot): Moves {
    const place = gone.push(b) - 1;
    if (n > 4) yield* trot(b, 83, () => b.ground && b.y < G - 4.8 && b.x > 82);
    else yield* bounce(b, 77, G, () => b.y < G - 4, 83);
    yield* bounce(b, 88.2, G - 5, () => b.y < M + 3, 80);
    yield* pushOn(b, -1, () => b.ground && b.y < M + 0.1, "the storey above");
    if (place) yield* pushOn(b, -1, () => b.x < 7.8 + place * 1.6 && size(b) === 0, "the far end of the poles");
    else yield* pushOn(b, -1, () => b.x < 12 && size(b) === 0, "the far end of the poles");
  };
  const bridge = function* (b: Bot): Moves {
    yield* bounce(b, 6.2, M, () => b.y < T + 0.5, 11);
    for (let tries = 0; b.y > T - 1; tries++) {
      if (tries > 6) throw new Error(`${b.sid} never got over the chimney`);
      if (b.y > T + 1) yield* bounce(b, 6.2, M, () => b.y < T + 0.5, 11);
      yield* near(b, 10.2);
      yield* until(b, -1, () => b.x < 8.5, "the edge", 3000);
      b.press(true);
      yield* b.pause(100);
      for (let left = 700; left > 0 && !b.ground; left -= 16) yield;
      b.press(false);
    }
    yield* pushOn(b, -1, () => size(b) === 2 && b.ground, "the curtain up there");
    yield* pushOn(b, 1, () => b.x > 35 && b.y > T + 1, "the second hole");
    yield* near(b, 37);
    const ready = () => {
      const a = gone.length > Math.min(2, n - 1) ? seen(b, anchor()) : undefined;
      return a && a.fields.sz === 2 && Math.abs(a.x - 61.75) < 0.4 && a.y > T - 0.1;
    };
    yield* b.wait(() => !!ready(), 60000, "a friend on the last plates");
    yield* b.pause(200);
    yield* pushOn(b, 1, () => b.x > 49 && b.y < T + 0.1, "the way out");
    yield* home(b);
  };
  const follow = function* (b: Bot): Moves {
    yield* b.wait(() => (seen(b, gone[0])?.x ?? 0) > 11 && (seen(b, gone[0])?.y ?? 99) < T + 1.6 && size(gone[0]) === 2, 60000, "the long dog");
    yield* bounce(b, 6.2, M, () => b.y < T + 0.5, 11);
    yield* pushOn(b, 1, () => b.x > 47 && b.ground, "the second gate");
    if (b === anchor()) {
      yield* pushOn(b, 1, () => size(b) === 2, "the last curtain");
      yield* pushOn(b, -1, () => b.x < 62.2 && b.ground && b.y > T - 0.1, "the last plates");
      yield* near(b, 61.75, 0.1);
      yield* b.wait(() => all(b, (x) => x > 47), 60000, "the others at the gate");
    }
    yield* home(b);
  };
  if (n === 1) {
    p.play(pushOn(long, -1, () => size(long) === 2, "the curtain"));
    p.play(pushOn(long, 1, () => long.y > G + 1, "the hole"));
    p.play(pushOn(long, 1, () => long.x > 34 && long.y < G + 0.1, "the floor again"));
    p.play(fetch(long));
    p.play(climb(long, [[52.4, 56, G - 2]]));
    p.play(pushOn(long, 1, () => long.x > 74.5 && long.ground, "the way down"));
    p.play(ascend(long));
    p.play(bounce(long, 6.2, M, () => long.y < T + 0.5, 11));
    p.play(pushOn(long, 1, () => long.x > 48, "the top floor"));
    return p.play(home(long));
  }
  p.play(function* (): Moves {
    yield* pushOn(long, -1, () => size(long) === 2, "the curtain");
    yield* pushOn(long, 1, () => long.y > G + 1, "the hole");
    yield* long.wait(() => all(long, (x) => x > 32.7), 60000, "the others on the far side");
    yield* pushOn(long, 1, () => long.x > 50.5 && long.ground && long.y > G - 0.1, "the ledge");
    yield* near(long, 51.5);
    yield* long.wait(() => size(crew[0]) === 2 && (seen(long, crew[0])?.x ?? 0) > 65.8, 60000, "a friend on the plates");
    yield* pushOn(long, 1, () => long.x > 74.4, "the tunnel");
    yield* ascend(long);
    yield* bridge(long);
  }(), ...rest.map(function* (b, i): Moves {
    yield* near(b, 15.5 - i * 1.55);
    yield* b.wait(() => (seen(b, long)?.y ?? 0) > G + 1, 20000, "the long dog in the hole");
    yield* b.pause(i * 250);
    yield* pushOn(b, 1, () => b.x > 32.7 && b.ground, "the far side");
    if (b === rest[n > 3 ? 2 : 0]) yield* fetch(b);
    else yield* leap(b, 38.5, 44.5, true);
    const k = crew.push(b) - 1;
    yield* near(b, 47.3 - k * 1.6);
    if (k) {
      const off = () => (seen(b, long)?.x ?? 0) > 56 + k * 1.6;
      while (!off()) {
        yield* b.wait(() => off() || b.x > 48.8, 60000, "the tunnel");
        if (!off()) yield* until(b, -1, () => b.x < 47.6 && b.ground, "the way back");
        b.move(0);
      }
    } else {
      yield* b.wait(() => Math.abs((seen(b, long)?.x ?? 0) - 51.5) < 0.4 && (seen(b, long)?.y ?? 0) > G - 0.1, 60000, "the long back");
      for (let tries = 0; b.y > G - 3.4; tries++) {
        if (tries > 12) throw new Error(`${b.sid} never got on the ledge, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
        yield* pushOn(b, 1, () => b.ground && b.x > 50 && b.y < G - 1, "the long back");
        yield* near(b, 53.1);
        yield* b.hop(55.5);
      }
      yield* near(b, 66.6);
      yield* b.wait(() => all(b, (x) => x > 72.5), 60000, "the others in the tunnel");
    }
    yield* pushOn(b, 1, () => b.x > 74.4 && b.ground, "the ground beyond");
    yield* ascend(b);
    yield* follow(b);
  }));
}

function* chant(b: Bot, done: () => boolean, ms = 40000): Moves {
  for (let left = ms; !done(); left -= 950) {
    if (left <= 0) throw new Error(`${b.sid} jumped for nothing at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    yield* b.wait(() => b.ground, 3000, "the ground");
    b.press(true);
    yield* b.pause(250);
    b.press(false);
    yield* b.pause(700);
  }
}

function* lean(b: Bot, dir: number, cond: () => boolean, what: string, ms = 60000): Moves {
  yield* until(b, dir, () => b.ground && cond(), what, ms);
  b.move(0);
}

function relay(p: Pack, dir: number, past: number, floor: number, stand: number, spread = 1.6): void {
  const line = lead(p, dir);
  const over = (b: Bot) => (b.x - past) * dir > 0 && b.y < floor + 0.1;
  if (line.length === 1) return p.play(lean(line[0], dir, () => over(line[0]), `x ${past}`));
  const last = line[line.length - 1];
  const crew = line.slice(0, -1);
  p.play(near(last, stand, 0.4), ...crew.map((b, i) => lean(b, dir, () => (b.x - past - dir * (crew.length - 1 - i) * spread) * dir > 0 && b.y < floor + 0.1, `x ${past}`)), function* (): Moves {
    yield* last.pause(900);
    yield* chant(last, () => crew.every(over));
  }());
  p.play(lean(last, dir, () => last.y < floor + 0.1, `x ${past}`), chant(crew[0], () => last.ground && last.y < floor + 0.1));
  p.idle(500 + p.lag * 2);
}

function* over(b: Bot, gaps: Rect[]): Moves {
  const last = gaps[gaps.length - 1];
  const others = () => b.pack.bots.flatMap((o) => (o === b || o.home ? [] : seen(b, o) ?? []));
  let was = b.x;
  for (let left = 60000; !(b.ground && b.x < last.x + 0.6); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never hopped across, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const gap = gaps.find((g) => b.x > g.x + 0.65) ?? last;
    const front = others().filter((o) => o.x < b.x && o.x > gap.x + 0.65 && o.y < gap.y).map((o) => o.x + 1.56);
    const goal = Math.max(gap.x + gap.w + 0.05, ...front);
    if (b.ground) {
      const soon = b.x + (b.x - was) * 5;
      was = b.x;
      b.move(Math.abs(soon - goal) < 0.12 ? 0 : soon < goal ? 1 : -1);
      yield;
      continue;
    }
    const at = b.x;
    const go = b.y > gap.y - 2.9 && at < gap.x + 3.35 && !others().some((o) => o.x < at - 0.5 && Math.abs(o.x - at + 2.9) < 1.7);
    while (!b.ground) {
      b.move(go ? -1 : Math.abs(b.x - goal) < 0.2 ? 0 : b.x < goal ? 1 : -1);
      yield;
    }
    was = b.x;
  }
  b.move(0);
}

function hiccups(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const B = 38;
  const C = 36;
  const T = 14;
  relay(p, 1, 34, B, 11);
  if (n > 1) settle(p, (i) => 46.8 - i * 1.65, B);
  let line = lead(p);
  const big = n > 4;
  const last = line[0];
  if (n === 1) {
    const beat = () => last.clock % 120;
    for (const x of [46.8, 51, 55, 60]) {
      p.play(last.wait(() => last.ground && beat() > 40 && beat() < 60, 5000, "a calm moment"));
      p.play(near(last, x, 0.3));
    }
  } else {
    for (let tries = 0; tries < 4 && !holder(p); tries++) {
      p.play(near(last, 55, 0.15));
      p.idle(100 + p.lag);
      p.play(last.jump(300));
      p.play(last.wait(() => last.ground, 3000, "the ground"));
      p.idle(p.lag * 2);
    }
    p.play(...line.map(function* (b, i): Moves {
      yield* b.pause(i * 150);
      yield* near(b, 72.2 - i * 1.6);
    }));
  }
  assert.ok(holder(p), "the key");
  relay(p, 1, 74.4, C, 66, 1.55);
  line = lead(p);
  if (n > 1) {
    const need = L.plates[0].need;
    const [there, here] = [L.plates[1].x + L.plates[1].w / 2, L.plates[0].x + L.plates[0].w / 2];
    const keepers = line.slice(-need);
    const others = line.slice(0, -need);
    p.play(...others.map(function* (b, i): Moves {
      yield* march(b, 87 - i * 1.55);
      yield* near(b, 87.6 - i * 1.55);
    }), ...keepers.map(function* (b, i): Moves {
      yield* b.wait(() => others.every((o) => (seen(b, o)?.x ?? 0) > here + 1.9), 20000, "the plate");
      yield* row(b, here + (need - 1) * 0.75 - i * 1.5, C);
    }));
    p.idle(200 + p.lag);
    for (let k = 0; k < (n > 4 ? 2 : 1); k++) p.play(...lead(p).filter((b) => others.includes(b)).map((b, i) => near(b, i < others.length - need ? (big ? 101.8 : 104) - i * 1.55 : there + (others.length - 1 - i) * 1.6 - (need - 1) * 0.8)));
    p.idle(200 + p.lag);
    p.play(...lead(p).filter((b) => keepers.includes(b)).map((b, i) => near(b, 93.9 - i * 1.6)));
  }
  line = lead(p);
  const board = function* (b: Bot): Moves {
    for (let tries = 0; b.y > C - 3; tries++) {
      if (tries > 14) throw new Error(`${b.sid} never got on the stairs, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      yield* b.wait(() => b.ground, 3000, "the ground");
      if (b.y > C - 1) {
        yield* near(b, 103.7, 0.3, 30000);
        yield* b.hop(106.4);
      } else {
        yield* near(b, 105.4, 0.3);
        yield* b.hop(101);
      }
    }
  };
  const hop = function* (b: Bot, ahead?: Bot): Moves {
    for (let tries = 0; b.y > C - 3; tries++) {
      if (tries > 14) throw new Error(`${b.sid} never got on the stairs, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      if (ahead) yield* b.wait(() => (seen(b, ahead)?.y ?? 99) < C - 3, 60000, "the spring");
      yield* shoulder(b, b.x < 104 ? 1 : -1, () => b.y < C - 3 || Math.abs(b.x - 104) < 0.3);
      yield* hover(b, 104, () => b.y < C - 4.3 || (b.ground && b.y > C - 0.1), 4000);
      yield* until(b, -1, () => b.ground, "the first step", 4000);
    }
  };
  const tail = line[n - 1];
  const singer = line[big ? 1 : n - 2];
  const gaps = L.spikes.filter((s) => s.y < T + 3).sort((a, b) => b.x - a.x).map((s) => ({ ...s, y: T }));
  const land = gaps[gaps.length - 1].x;
  const high = (b: Bot, o: Bot) => o.home || ((seen(b, o)?.y ?? 99) < T + 0.3 && (seen(b, o)?.x ?? 99) < 67);
  const beyond = (b: Bot, o: Bot) => o.home || (seen(b, o)?.x ?? 99) < land;
  p.play(...line.map(function* (b, i): Moves {
    if (b === tail && n > 1) {
      if (!big) {
        yield* b.wait(() => (seen(b, line[n - 2])?.y ?? 99) < C - 3.5, 60000, "the first step");
        yield* near(b, 103.7, 0.3, 30000);
        yield* b.hop(107.5);
      }
      yield* chant(b, () => line.every((o) => o === b || (big && o !== singer) || high(b, o)), 90000);
    }
    const up = () => b.ground && b.y < T + 0.1 && b.x < 66.4;
    for (let tries = 0; !up(); tries++) {
      if (tries > 5) throw new Error(`${b.sid} fell off the stairs again and again`);
      if (big) yield* hop(b, i && b !== tail && !tries ? line[i - 1] : undefined);
      else {
        if (i && b !== tail) yield* b.wait(() => (seen(b, line[i - 1])?.y ?? 99) < C - 3.5, 60000, "the first step");
        yield* board(b);
      }
      yield* lean(b, -1, () => up() || b.y > C - 1, "the top of the stairs", 90000);
    }
    if (b === singer) {
      const done = () => (big ? line.every((o) => o === b || beyond(b, o)) : high(b, tail));
      while (!done()) {
        yield* near(b, 62.6, 0.4);
        yield* chant(b, () => done() || Math.abs(b.x - 62.6) > 0.8, 90000);
      }
    } else if (b === tail && !big && n > 1) {
      yield* near(b, 64.5, 0.4);
      yield* chant(b, () => beyond(b, singer), 90000);
    } else if (big && i > 1) yield* pushOn(b, -1, () => b.x < (seen(b, singer)?.x ?? 99) - 1.6 && b.ground, "the front of the singer", 40000);
    yield* over(b, gaps);
    if (b === (big ? tail : singer) && n > 1) {
      yield* near(b, land - 4, 0.5);
      yield* chant(b, () => beyond(b, big ? singer : tail), 90000);
    }
    yield* home(b);
  }));
}

type Way = [x: number, y: number, slop?: number, slopY?: number];

const FLY: Record<number, [hot: number[], hotSide: number[], cold: number[], coldSide: number[]]> = {
  1: [[0], [0.95], [1.5], [2]],
  2: [[-0.8, 0.8], [0.8, 2.4], [-2, 2], [1.5, 3]],
  3: [[-2, 0, 2], [0, 1.5, 3], [-2.9, -1.4, 3.3], [-1.4, 1.4, 2.9]],
  4: [[-2.25, -0.75, 0.75, 2.25], [-1.4, 0.1, 1.6, 3.1], [-2.95, -1.45, 1.45, 2.95], [-2.9, -1.4, 1.75, 3.25]],
};

const basket = (p: Pack) => {
  const e = p.all("balloon")[0];
  const w = p.level.balloon!.w;
  return { mid: e.x + w / 2, y: e.y, vx: Number(e.vx ?? 0), vy: Number(e.vy ?? 0), st: Number(e.st) };
};

type Play = (moves: Moves[]) => void;

function beside(p: Pack, side: Moves[]): { play: Play; rest: () => Moves[] } {
  const live = side.map((m) => ({ m, done: false }));
  const step = (r: { m: Moves; done: boolean }): boolean => (r.done ||= !!r.m.next().done);
  return {
    play(moves) {
      let left = moves.length;
      p.play(...moves.map(function* (m): Moves {
        yield* m;
        left--;
      }), ...live.map(function* (r): Moves {
        while (left > 0 && !step(r)) yield;
      }));
    },
    rest: () => live.filter((r) => !r.done).map((r) => r.m),
  };
}

function fly(p: Pack, crew: Bot[], ways: Way[], play: Play): void {
  const base = crew.filter((b) => !crew.some((o) => o !== b && Math.abs(o.y - DOG_H - b.y) < 0.3 && Math.abs(o.x - b.x) < DOG_W)).slice(0, 4);
  let at = 0;
  let hot = false;
  let last = basket(p);
  let drift = 0;
  const plan = new Map<Bot, number>();
  const steer = (): void => {
    const now = basket(p);
    const vx = (now.mid - last.mid) / TICK;
    const vy = (now.y - last.y) / TICK;
    last = now;
    drift = p.lag ? 0 : vx * 0.12;
    assert.equal(now.st, 0, `the balloon popped at ${now.mid.toFixed(1)}, ${now.y.toFixed(1)}`);
    const [x, y, slop = 0.6, slopY = 0.6] = ways[at];
    if (Math.abs(now.mid - x) < slop && Math.abs(now.y - y) < slopY) {
      at++;
      if (at >= ways.length) return;
    }
    const off = ways[at][0] - now.mid - (vx * Math.abs(vx)) / 5 - vx * (p.lag / 1000);
    hot = now.y + vy * (0.35 + p.lag / 1000) > ways[at][1];
    const side = Math.abs(off) < 0.35 ? 0 : Math.sign(off);
    const set = FLY[base.length][(hot ? 0 : 2) + (side ? 1 : 0)];
    const spots = set.map((v) => v * (side || 1)).sort((a, b) => a - b);
    [...base].sort((a, b) => a.x - b.x).forEach((b, i) => plan.set(b, spots[i]));
  };
  play(base.map(function* (b, i): Moves {
    for (let left = 90000; at < ways.length; left -= 16) {
      if (left <= 0) throw new Error(`the balloon never came to ${ways[at]}, it is at ${last.mid.toFixed(1)}, ${last.y.toFixed(1)}`);
      if (!i) steer();
      const mine = b.view.entities.find((o) => o.kind === "balloon");
      const off = (mine ? mine.x + p.level.balloon!.w / 2 : last.mid) + drift + (plan.get(b) ?? 0) - b.x;
      b.move(Math.abs(off) < 0.12 ? 0 : Math.sign(off));
      yield;
    }
    b.move(0);
  }));
}

function embark(p: Pack, crew: Bot[], play: Play): void {
  const { mid } = basket(p);
  const rest = [...crew].sort((a, b) => a.x - b.x);
  const first = rest.shift()!;
  if (rest.length) play([near(first, mid - 2.3, 0.15), ...rest.map((b, i) => near(b, mid + 4.4 + i * 1.6, 0.15))]);
  if (rest.length) play([first.pause(300 + p.lag * 2)]);
  const spots = FLY[crew.length][0];
  play((rest.length ? rest : crew).map((b, i) => until(b, -1, () => b.x < mid + (rest.length ? spots[i + 1] : 0) + 0.3 && b.y > basket(p).y - 0.3, "a place in the basket", 5000)));
}

function* springs(b: Bot, stages: [x: number, y: number][]): Moves {
  let still = 0;
  let was = b.x;
  let k = 0;
  const [endX, endY] = stages[stages.length - 1];
  for (let left = 60000; !(b.ground && b.y < endY + 0.1 && Math.abs(b.x - endX) < 1); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got up the springs, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const on = Math.max(0, stages.findLastIndex(([, y]) => b.y < y + 0.2));
    if (b.ground || on > k) k = on;
    if (k < stages.length - 1 && !b.ground && b.y < stages[k][1] - 0.8 && Math.abs(b.x - stages[k][0]) < 1.2) k++;
    const [goal] = stages[k];
    const off = goal - b.x - (b.x - was) * 9;
    still = b.ground && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    b.move(Math.abs(off) < 0.2 ? 0 : Math.sign(off));
    b.press(still > 240 && still < 560);
    if (still > 1000 + b.i * 32) still = 0;
    yield;
  }
  b.press(false);
  b.move(0);
}

function* vault(b: Bot, x: number, y: number, stages: [x: number, y: number][]): Moves {
  const close = (o: Bot) => Math.abs(o.x - x) < 2.6 && o.y < y + 0.6 && o.y > y - 7;
  const nearer = (o: Bot) => Math.abs(o.y - b.y) < 2 && Math.abs(o.x - x) < Math.abs(b.x - x);
  const side = x > b.x ? 1 : -1;
  for (let left = 60000; b.pack.bots.some((o) => o !== b && (close(o) || nearer(o))); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got a free spring, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const off = x - (2.8 + b.pack.bots.filter((o) => o !== b && nearer(o)).length * 1.6) * side - b.x;
    b.move(Math.abs(off) < 0.25 ? 0 : Math.sign(off));
    yield;
  }
  yield* springs(b, [[x, y], ...stages]);
}

const queue = (b: Bot, floor: number, from: number, to: number) => b.pack.bots.filter((o) => o !== b && Math.abs(o.y - floor) < 2 && o.x > from && o.x < to).length;

function* duck(b: Bot, saw: { x: number; y: number; r: number; path: [number, number][]; period: number; at: number }, floor: number, dir: number): Moves {
  const spot = { x: 0, y: 0 };
  const high = (off: number, late = 0) => {
    pathAt(saw, b.clock + (Math.max(0, (saw.x + off * dir - b.x) * dir) / 7) * 60 + late, spot);
    return spot.y < floor - 2.8;
  };
  const calm = () => b.ground && Math.abs(b.y - floor) < 0.1 && !b.pack.bots.some((o) => o !== b && Math.abs(o.x - b.x) < DOG_W && o.y < b.y - 1 && o.y > b.y - 2);
  for (let left = 60000; !(calm() && (saw.x - b.x) * dir < 5.2 && high(-1.9) && high(2, 12)); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got past the saw, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const ahead = b.pack.bots.filter((o) => o !== b && Math.abs(o.y - floor) < 2 && (o.x - b.x) * dir > 0.2 && (saw.x - o.x) * dir > 2).length;
    const off = saw.x - (3 + ahead * 1.6) * dir - b.x;
    b.move(b.ground && b.y < floor - 0.5 ? -dir : Math.abs(off) < 0.25 ? 0 : Math.sign(off));
    yield;
  }
  yield* until(b, dir, () => (b.x - saw.x) * dir > 2, "the far side of the saw", 6000);
  b.move(0);
}

function upUpAndAway(p: Pack): void {
  const L = p.level;
  const n = p.bots.length;
  const [G, B, F, T] = [46, 41, 36, 27];
  const [x0, x1, s] = [31, 60, 64];
  const [low, mid, half, last] = L.saws;
  const flyers = Math.min(n, 2);
  const line = lead(p);
  const pack = line.slice(0, n - flyers);
  const crew = line.slice(n - flyers);
  const pits = (y: number) => L.spikes.filter((z) => z.y > y - 1 && z.y < y + 2).map((z) => (z.y < y ? { x: z.x - 0.55, y: y + 0.5, w: z.w + 1.1, h: 1 } : { x: z.x, y: y + 0.5, w: z.w, h: 1 }));
  const got = (i: number) => p.all("bone").some((e, k) => L.bones[k].gate === i && Number(e.on) === 1);
  const runs = pack.map(function* (b, i): Moves {
    yield* dash(b, low.x - 3 - queue(b, G, b.x, low.x) * 1.6, pits(G));
    yield* duck(b, low, G, 1);
    for (let tries = 0; b.y > B + 1; tries++) {
      if (tries > 5) throw new Error(`${b.sid} never got to the second floor`);
      yield* b.wait(() => queue(b, B, mid.x, x1) < 3, 60000, "room on the second floor");
      yield* vault(b, x1 - 1.75, G, [[x1 - 6, B]]);
      yield* dash(b, mid.x + 3 + queue(b, B, mid.x, b.x) * 1.6, pits(B), () => b.y > B + 1);
    }
    yield* duck(b, mid, B, -1);
    yield* dash(b, x0 + 5, pits(B));
    yield* b.wait(() => queue(b, F, x0, x0 + 13) < 4, 60000, "room on the third floor");
    yield* vault(b, x0 + 1.75, B, [[x0 + 6.5, F]]);
    yield* dash(b, x0 + 12 - queue(b, F, b.x, x0 + 13) * 1.6, pits(F));
    yield* b.wait(() => got(0), 90000, "the first bone");
    yield* b.pause(100 + queue(b, F, b.x, x0 + 14) * 400);
    yield* dash(b, s - 0.9 - queue(b, F, b.x, s) * 1.6, pits(F));
    yield* b.wait(() => got(1), 90000, "the second bone");
    yield* b.pause(200);
    yield* dash(b, half.x - 3 - queue(b, F, b.x, half.x) * 1.6, pits(F));
    yield* duck(b, half, F, 1);
    yield* dash(b, last.x - 3 - queue(b, F, b.x, last.x) * 1.6, pits(F));
    yield* duck(b, last, F, 1);
    yield* vault(b, s + 34.5, F, [[s + 30.5, F - 4.5], [s + 27, T]]);
    yield* near(b, s + 27 - (pack.length - 1 - queue(b, T, s + 18, s + 28)) * 1.6);
  });
  const { play, rest } = beside(p, runs);
  embark(p, crew, play);
  fly(p, crew, [[24, 31, 3, 0.7], [x0 + 10, 30.8, 0.8, 0.8], [s - 3.9, 30.8, 0.6, 1], [s - 3.4, 25.6, 0.9, 0.8], [s + 1, 19, 1.2, 0.6], [s + 12.4, 19, 0.8, 4], [s + 14.4, 25.6, 1.7, 0.8]], play);
  p.play(...rest(), ...crew.map(home));
  p.each(home);
}

function* mount(b: Bot, big: Bot, step: number, slot: number): Moves {
  const up = () => b.ground && Math.abs(b.y - big.y + 3) < 0.2;
  for (let tries = 0; !up(); tries++) {
    if (tries > 8) throw new Error(`${b.sid} never got on the big dog, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    if (b.y > big.y - 1) {
      yield* near(b, step - 2.4, 0.25);
      yield* b.hop(step);
    }
    if (b.ground && !up()) yield* b.hop(big.x + slot);
    yield* b.pause(80);
  }
  yield* near(b, () => big.x + slot, 0.25);
}

function bigDog(p: Pack): void {
  const n = p.bots.length;
  const [G, H, R] = [40, 37, 23.5];
  const line = lead(p);
  const [big, ...small] = line;
  const riders = small.slice(0, Math.min(n, 4) - 1);
  const rest = small.slice(riders.length);
  const at = (b: Bot) => seen(b, big)?.x ?? 0;
  const huge = (b: Bot, size: number) => Number(b.me.fields.sz ?? 0) === size;
  p.play(until(big, 1, () => huge(big, 1), "the biscuit"));
  if (n > 1) {
    const where = (b: Bot, o: Bot) => seen(b, o) ?? { x: 0, y: 0 };
    const on = (b: Bot) => b.ground && b.y < big.y - 2.8 && Math.abs(b.x - big.x) < 2.25;
    const slot = (k: number) => (k - riders.length + 1) * 1.55 + 1.5;
    p.play(function* (): Moves {
      yield* march(big, 36.8);
      yield* near(big, 37.05, 0.1);
      yield* big.wait(() => riders.every(on), 30000, "the riders");
      yield* big.pause(250 + p.lag);
      yield* near(big, 45.4, 0.1);
      yield* big.wait(() => riders.every((b) => where(big, b).x > 50.5), 30000, "the first gate");
      yield* big.pause(200);
      yield* near(big, 60.6, 0.2);
      yield* big.wait(() => riders.every((b) => where(big, b).y < G - 1.6 && where(big, b).x > 65), 30000, "the second gate");
      yield* near(big, 63.4, 0.1);
      yield* big.wait(() => riders.every(on), 30000, "the riders");
      yield* big.pause(250 + p.lag);
      yield* until(big, 1, () => big.x > 74, "the far side of the pit", 30000);
      yield* near(big, 74.6, 0.1);
      yield* big.wait(() => !!holder(p), 20000, "the key");
      yield* big.wait(() => !riders.some(on), 20000, "the riders to hop off");
      yield* march(big, 95);
      yield* until(big, 1, () => big.x > 97, "the low way", 20000);
    }(), ...riders.map(function* (b, i): Moves {
      yield* b.pause(200 + i * 100);
      yield* near(b, 19 - i * 1.6, 0.3);
      yield* b.wait(() => at(b) > 31, 20000, "the first wall");
      yield* near(b, 31.6 - i * 1.6, 0.3);
      yield* b.wait(() => at(b) > 36.8, 20000, "the big dog");
      if (i) yield* b.wait(() => riders[i - 1].x > 35.6 && riders[i - 1].y < G - 1.8, 20000, "a free step");
      yield* mount(b, big, 34.25, 1.4 - i * 1.5);
      yield* b.wait(() => at(b) > 44.3, 30000, "the ledge");
      yield* b.pause(400 + i * 400);
      for (let tries = 0; b.y > G - 4.9; tries++) {
        if (tries > 6) throw new Error(`${b.sid} never got on the ledge, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
        yield* near(b, 46.2, 0.2);
        yield* b.hop(48.4);
      }
      yield* near(b, 51 + riders.length * 1.6 - 0.8 - i * 1.6, 0.3);
      yield* b.wait(() => at(b) > 60 && rest.every((o) => where(b, o).x > 52), 30000, "the second gate");
      yield* b.pause(250);
      yield* march(b, 63.8);
      yield* march(b, 66 + (riders.length - 1 - i) * 1.6);
      const k = riders.length - 1 - i;
      yield* b.wait(() => at(b) > 63.1 && (!k || (on(riders[i + 1]) && Math.abs(riders[i + 1].x - big.x - slot(k - 1)) < 0.4)), 30000, "the big dog");
      yield* b.pause(150);
      for (let tries = 0; !on(b); tries++) {
        if (tries > 8) throw new Error(`${b.sid} never got back on the big dog, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
        yield* b.hop(big.x + slot(k));
        yield* b.pause(p.lag + 100);
      }
      yield* near(b, () => big.x + slot(k), 0.25);
      if (!i) {
        yield* b.wait(() => at(b) > 74.3, 30000, "the key");
        yield* b.pause(400);
        for (let tries = 0; tries < 6 && holder(p) !== b; tries++) {
          yield* b.jump(300);
          yield* b.wait(() => b.ground, 3000, "the big dog");
          yield* b.pause(p.lag * 2);
        }
      }
      yield* b.wait(() => !!holder(p), 60000, "the key");
      yield* march(b, big.x - 2.6);
    }), ...rest.map(function* (b, i): Moves {
      yield* b.wait(() => at(b) > 31, 20000, "the first wall");
      yield* near(b, 25.4 - i * 1.6, 0.3);
      yield* b.wait(() => at(b) > 42, 60000, "the big dog");
      yield* march(b, 41.4 - i * 1.6);
      yield* b.wait(() => at(b) > 52, 60000, "the first gate");
      yield* near(b, 57.9 - i * 1.6, 0.3, 30000);
      yield* b.wait(() => at(b) > 72, 60000, "the push");
      yield* near(b, 70.6 - i * 1.6, 0.3);
    }));
  }
  else {
    p.play(march(big, 39.5));
    assert.ok(huge(big, 0), "small again");
    for (const x of [42.25, 45.25, 48]) {
      p.play(near(big, x - 2.3));
      p.play(big.hop(x));
    }
    p.play(near(big, 61.9, 0.3));
    p.play(big.wait(() => big.ground && big.y > G - 0.1, 3000, "the ground"));
    p.play(until(big, 1, () => big.x > 74.6, "the key", 30000));
    p.play(near(big, 75.4));
    p.play(big.hop(75.4));
    assert.ok(holder(p), "the key");
    p.play(march(big, 95, 30000));
  }
  const order = lead(p);
  p.play(...order.map(function* (b, i): Moves {
    yield* b.pause(i * 200);
    yield* march(b, 98.5, 60000);
    yield* vault(b, 104.75, H, [[100.5, H - 4.5], [106.5, H - 9], [102, R]]);
    yield* near(b, 89.6 + queue(b, R, 85, b.x) * 1.6, 0.3);
    yield* b.wait(() => !p.bots.some((o) => o !== b && o.y > R + 1), 60000, "everybody");
    yield* near(b, 89.6 + queue(b, R, 85, b.x) * 1.6, 0.3);
    yield* b.skip(0);
    const first = holder(p)!;
    if (b !== first) yield* b.wait(() => (seen(b, first)?.x ?? 0) < Math.min(b.x - 2, 86), 20000, "the key to go first");
    else yield* march(b, 84.6);
    yield* until(b, -1, () => huge(b, 1), "the curtain");
    yield* march(b, holder(p) === b ? 11 : 15 + i * 3.1, 60000);
    yield* home(b);
  }));
}

describe("Jump Rope", () => {
  for (const n of COUNTS) it(`jump rope clears with ${n}`, () => run(0, n, jumpRope));
  it("jump rope clears at 300 ms with 4", () => run(0, 4, jumpRope, { lag: 300, jitter: 40 }));
  it("jump rope counts nobody who stands still", () => {
    const p = open(0, 3);
    const { x0, y, need } = p.level.skips[0];
    p.bots.forEach((b, i) => put(p, b, x0 + 2 + i * 2, y));
    let most = 0;
    p.frames.push(() => (most = Math.max(most, turns(p, 0))));
    p.idle(15000);
    assert.ok(most < need, `${most} turns without a jump`);
  });
});

describe("Long Dog", () => {
  for (const n of COUNTS) it(`long dog clears with ${n}`, () => run(1, n, longDog));
  it("long dog clears at 300 ms with 4", () => run(1, 4, longDog, { lag: 300, jitter: 40 }));
  it("long dog has a hole that swallows a short dog", () => {
    const p = open(1, 3);
    const [b] = p.bots;
    put(p, b, 24, 36);
    dies(p, dash(b, 33, [{ x: 26.5, y: 38, w: 4, h: 1 }]), "spikes");
  });
});

describe("Hiccups", () => {
  for (const n of COUNTS) it(`hiccups clears with ${n}`, () => run(2, n, hiccups));
  it("hiccups clears at 300 ms with 4", () => run(2, 4, hiccups, { lag: 300, jitter: 40 }));
  it("hiccups glues a dog to the honey until a friend jumps", () => {
    const p = open(2, 2);
    const [stuck, friend] = p.bots;
    put(p, stuck, 17, 42);
    put(p, friend, 5, 42);
    let top = 42;
    p.frames.push(() => (top = Math.min(top, stuck.y)));
    p.play(function* (): Moves {
      for (let k = 0; k < 6; k++) {
        stuck.press(true);
        yield* stuck.pause(200);
        stuck.press(false);
        yield* stuck.pause(300);
      }
    }());
    assert.ok(top > 41.8, "honey lets nobody jump");
    p.play(friend.jump(300));
    p.idle(300);
    assert.ok(top < 40.5, "a hiccup does");
  });
  it("hiccups rings the bell of a dog that stands under it", () => {
    const p = open(2, 2);
    const [under, friend] = p.bots;
    put(p, under, p.level.traps[0].x + 0.6, 38);
    put(p, friend, 38, 38);
    dies(p, friend.jump(300), "bell");
  });
});

describe("Up, Up and Away", () => {
  for (const n of COUNTS) it(`up, up and away clears with ${n}`, () => run(3, n, upUpAndAway));
  it("up, up and away clears at 300 ms with 4", () => run(3, 4, upUpAndAway, { lag: 300, jitter: 40 }));
  it("up, up and away rises only with a dog at the burner", () => {
    const p = open(3, 3);
    const [b] = lead(p, -1);
    const { mid, y } = basket(p);
    p.play(until(b, -1, () => b.x < mid + 2.6, "the basket"));
    p.play(near(b, mid + 2, 0.2));
    p.idle(4000);
    assert.ok(basket(p).y > y - 1, "the basket stays down");
    p.play(near(b, () => basket(p).mid, 0.4));
    p.idle(1500);
    assert.ok(basket(p).y < y - 2, "the basket goes up");
  });
  it("up, up and away lets the runners wait for the bones", () => {
    const p = open(3, 3);
    const [b] = p.bots;
    const gate = p.level.gates[0];
    put(p, b, gate.x - 2, gate.y + gate.h);
    b.move(1);
    p.idle(4000);
    assert.ok(b.x < gate.x, "the gate is shut");
  });
  it("up, up and away clears at 500 ms with 4", () => run(3, 4, upUpAndAway, { lag: 500, jitter: 40 }));
});

describe("Big Dog", () => {
  for (const n of COUNTS) it(`big dog clears with ${n}`, () => run(4, n, bigDog));
  it("big dog clears at 300 ms with 4", () => run(4, 4, bigDog, { lag: 300, jitter: 40 }));
  it("big dog stops small dogs at the first wall", () => {
    const p = open(4, 3);
    const wall = p.level.walls[0];
    const [big, ...small] = lead(p);
    small.forEach((b, i) => put(p, b, wall.x - 2 - i * 1.6, wall.y + wall.h));
    small.forEach((b) => b.move(1));
    p.idle(3000);
    assert.ok(small.every((b) => b.x < wall.x), "the wall holds");
    small.forEach((b, i) => {
      b.move(0);
      put(p, b, 2 + i * 2, wall.y + wall.h);
    });
    p.play(march(big, 32));
    assert.equal(Number(big.me.fields.sz), 1);
  });
});
