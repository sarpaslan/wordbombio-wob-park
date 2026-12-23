import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, type Level } from "../client/levels.js";
import { clears, dogOf, noErrors, Pack, type Bot, type Moves, type Solution } from "./play.js";

afterEach(noErrors);

const COUNTS = [1, 3, 8];

function* dash(b: Bot, goal: number | (() => number), hops: number[] = [], climb: boolean | ((x: number) => boolean) = true): Moves {
  const at = typeof goal === "function" ? goal : () => goal;
  const dir = at() > b.x ? 1 : -1;
  const left = hops.filter((h) => (h - b.x) * dir > 0).sort((p, q) => (p - q) * dir);
  let held = 0;
  let still = 0;
  let last = b.x;
  for (let ms = 40000; (at() - b.x) * dir > 0.3; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got to ${at()}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    const ahead = (b.x - last) * dir > 0.02;
    if (ahead) last = b.x;
    still = ahead || !b.ground ? 0 : still + 1;
    const due = left.length > 0 && (b.x - left[0]) * dir >= 0;
    if (held > 0) {
      held -= 16;
      if (held <= 0) b.press(false);
    } else if (b.ground && (due || (still > 6 && (typeof climb === "function" ? climb(b.x) : climb)))) {
      b.press(true);
      held = 360;
      still = 0;
      if (due) left.shift();
    }
    yield;
  }
  b.press(false);
  b.move(0);
  yield* b.wait(() => b.ground, 3000, "the ground");
}

function* seq(...moves: Moves[]): Moves {
  for (const m of moves) yield* m;
}

function* into(b: Bot, x: number): Moves {
  for (let ms = 20000; !b.home; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got in, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(Math.abs(b.x - x) < 0.25 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
  b.move(0);
}

function* follow(p: Pack, b: Bot, climb: boolean | ((x: number) => boolean) = true): Moves {
  const x = doorX(p.level);
  yield* b.wait(() => Boolean(p.all("door")[0].op), 40000, "the door to open");
  yield* dash(b, x, [], climb);
  yield* into(b, x);
}

function board(p: Pack, b: Bot, under: Bot): void {
  for (let tries = 0; tries < 4; tries++) {
    p.play(b.hop(under.x));
    p.idle(120);
    if (b.ground && Math.abs(b.y - under.y + DOG_H) < 0.2) return;
  }
  throw new Error(`${b.sid} never got onto ${under.sid}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

const inOrder = (bots: Bot[], dir: number) => [...bots].sort((p, q) => (q.x - p.x) * dir);

function file(p: Pack, bots: Bot[], dir: number, gap: number, moves: (b: Bot, k: number) => Moves): void {
  p.play(
    ...inOrder(bots, dir).map((b, k) =>
      (function* () {
        yield* b.pause(k * gap);
        yield* moves(b, k);
      })(),
    ),
  );
}

function* hold(b: Bot, dir: number, done: () => boolean, what: string): Moves {
  for (let ms = 40000; !done(); ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} waited for ${what} at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    yield;
  }
  b.move(0);
  yield* b.pause(120);
}

const keyOf = (p: Pack) => p.all("key")[0];
const holder = (p: Pack) => p.bots.find((b) => keyOf(p)?.parent === b.e.id);
const doorX = (L: Level) => (L.door ? L.door.x + 1 : 0);

const by = (bots: Bot[], dir: number) => (moves: (b: Bot, k: number) => Moves) => inOrder(bots, dir).map(moves);

const hello: Solution = (p) => {
  const L = p.level;
  const planks = L.solids.filter((s) => s.plank).map((s) => s.x + s.w - 0.4);
  const hops = [25, 37.6, 47.6, ...planks, ...L.water.map((s) => s.x - 0.4)];
  file(p, p.bots, 1, 600, (b) => seq(dash(b, doorX(L), hops), into(b, doorX(L))));
};

const pile: Solution = (p) => {
  const L = p.level;
  const wall = Math.max(...L.solids.filter((s) => s.ground).map((s) => s.x));
  const perch = wall + 7;
  const crates = p.all("crate");
  const out = (at: number) => at < 42 || (at > 45.6 && at < 71) || at > 74.6;
  const back = (at: number) => at < 71.5 || at > 79.4;
  if (p.n === 1) {
    const [a] = p.bots;
    const at = [22, 49.5, wall];
    for (const [i, x] of at.entries()) {
      p.play(hold(a, 1, () => crates[i].x > x - 2.05, "the crate at the wall"));
      p.play(dash(a, i === 0 ? 37.8 : i === 1 ? 65 : perch, [32.6, 59.6], (q) => q > x - 5));
    }
    p.play(seq(dash(a, doorX(L), [], false), into(a, doorX(L))));
    return;
  }
  for (const [i, x] of [22, 49.5].entries()) {
    const crate = crates[i];
    const floor = i ? 30.5 : 34;
    const spot = (k: number) => (k === 0 ? x - 0.8 : k === 1 ? x - 2.7 : i ? (k < 5 ? 41.5 - (k - 2) * 1.6 : 39.5 - k * 1.7) : 17 - k * 1.7);
    file(p, p.bots, 1, i ? 700 : 0, (b, k) => dash(b, spot(k), i ? [32.6] : [], i ? (at) => at < 38 : false));
    const [low, high] = inOrder(p.bots, 1);
    p.play(high.hop(low.x));
    p.play(high.hop(x + 1.6));
    p.play(low.walk(x - 3.2), dash(high, x + 7.4));
    p.play(hold(high, -1, () => crate.y === floor, "the crate to drop"));
  }
  const helpers = [1, 1, 2, 2, 3, 3, 3, 3][p.n - 1];
  const actors = helpers + 1;
  file(p, p.bots, 1, 700, (b, k) => {
    const near = helpers > 1 ? 81 - (k - 1) * 1.7 : wall - 2.4;
    const seat = k === 0 ? wall - (helpers > 1 ? 6.5 : 0.8) : k < actors ? near : 69.4 - (k - actors) * 1.6;
    return dash(b, seat, [32.6, 59.6], out);
  });
  const crew = inOrder(p.bots, 1).slice(0, actors);
  const [base, ...up] = crew;
  for (const [k, b] of up.entries()) {
    const under = crew[k];
    if (helpers > 1) p.play(dash(b, 81.7));
    p.play(b.hop(under.x));
    p.play(b.wait(() => b.ground && Math.abs(b.y - under.y + DOG_H) < 0.2, 2000, "a seat on the pile"));
  }
  if (helpers > 1) p.play(base.walk(wall - 1.3));
  const top = crew[crew.length - 1];
  p.play(top.hop(wall + 1.2));
  p.play(top.walk(perch));
  assert.equal(holder(p), top);
  p.play(dash(top, helpers > 1 ? 78 : 75.5));
  const queue = [...inOrder(p.bots.filter((b) => !crew.includes(b)), -1), ...crew.slice(0, -1).reverse()];
  p.play(
    seq(dash(top, doorX(L), [], back), into(top, doorX(L))),
    ...queue.map((b, k) => seq(b.wait(() => k === 0 || queue[k - 1].home || queue[k - 1].x < 71, 40000, "its turn"), follow(p, b, back))),
  );
};

const heave: Solution = (p) => {
  const L = p.level;
  for (const c of p.all("crate")) {
    p.each((b) => hold(b, 1, () => c.st === 3, "the crate to tip"));
    p.play(p.bots[0].wait(() => c.st === 0, 3000, "the crate to land"));
  }
  file(p, p.bots, 1, 500, (b) => seq(dash(b, doorX(L)), into(b, doorX(L))));
};

const gates: Solution = (p) => {
  const L = p.level;
  const [p1, swap, p2, across, p3, ledge] = L.plates;
  const g3 = L.gates[2];
  const ponds = L.water.map((s) => s.x - 0.3);
  const pit = g3.x + 5.2;
  const wall = ledge.x - 1;
  const calm = (at: number) => at < wall - 6.4 || at > wall - 3;
  const fetch = (b: Bot) => seq(dash(b, wall + 6), dash(b, doorX(L), [], (at) => at < wall - 6.4), into(b, doorX(L)));
  if (p.n === 1) {
    const [a] = p.bots;
    const [c1, c2, c3] = p.all("crate");
    p.play(hold(a, 1, () => c1.x > p1.x - 0.5, "the crate on the plate"));
    p.play(dash(a, L.crates[1].x + 3.6));
    p.play(hold(a, -1, () => c2.x < p2.x + 1, "the crate on the second plate"));
    p.play(dash(a, L.crates[2].x - 1, ponds));
    p.play(hold(a, 1, () => c3.st === 3, "the crate to drop"));
    p.play(a.wait(() => c3.st === 0, 3000, "the crate to land"));
    p.play(dash(a, wall + 2, [pit], calm));
    p.play(fetch(a));
    return;
  }
  const slot = (x: number, k: number, all: number) => x + 0.75 + (all - 1 - k) * DOG_W;
  const seat = (b: Bot, group: Bot[], x: number, from: number, all: number) => () => slot(x, from + inOrder(group, 1).indexOf(b), all);
  p.play(...by(p.bots, 1)((b, k) => b.walk(slot(p1.x, k, p.n))));
  const [runner, ...holders] = inOrder(p.bots, 1);
  p.play(dash(runner, swap.x + 2.4));
  const half = p2.need;
  file(p, holders, 1, 700, (b) => dash(b, seat(b, holders, p2.x, 0, half)));
  p.play(dash(runner, slot(p2.x, p.n - 1, half)));
  const line = inOrder(p.bots, 1);
  const seconds = line.slice(half);
  file(p, seconds, 1, 800, (b) => dash(b, seat(b, seconds, across.x + 0.3, 0, seconds.length), ponds));
  const wait = p.n > 2 ? p.n - 1 : p.n;
  const firsts = line.slice(0, half);
  file(p, firsts, 1, 700, (b) => dash(b, seat(b, firsts, p3.x, 0, wait), ponds, (at) => at < p3.x - 3));
  file(p, seconds, 1, 700, (b) => dash(b, seat(b, seconds, p3.x, half, wait), ponds, (at) => at < p3.x - 3));
  let crew = inOrder(p.bots, 1);
  const runners = p.n > 2 ? 2 : 1;
  for (let r = 0; r < runners; r++) {
    p.play(...crew.map((b, k) => dash(b, slot(p3.x, k, wait), [], false)));
    const [go] = crew;
    p.play(dash(go, wall - (r ? 2.35 : runners > 1 ? 0.8 : 2), [pit], calm));
    crew = crew.slice(1);
    if (runners === 1) p.play(dash(go, wall + 2.5));
    else if (r) {
      const base = inOrder(p.bots, 1)[0];
      p.play(go.hop(base.x));
      p.play(go.hop(wall + 2.3));
    }
  }
  const key = inOrder(p.bots, 1)[0];
  file(p, crew, 1, 700, (b, k) => dash(b, wall - 8.5 - k * 1.5, [pit], calm));
  p.play(fetch(key), ...p.bots.filter((b) => b !== key).map((b) => follow(p, b, calm)));
};

function ownScreens(p: Pack): void {
  for (const b of p.bots) {
    const { world } = p.t.client(b.sid);
    const mine = () => {
      assert.ok(world.mine);
      return world.mine;
    };
    Object.defineProperties(b, {
      e: { get: () => ({ ...dogOf(p.t, b.sid), ...mine().fields, id: mine().id, parent: mine().parent }) },
      x: { get: () => mine().x },
      y: { get: () => mine().y },
      ground: { get: () => mine().fields.a !== 2 && mine().fields.a !== 3 },
    });
  }
}

const seen = (b: Bot, id: number) => b.pack.t.client(b.sid).world.get(id) ?? b.pack.t.game.world.get(id);

const LAND = 1 + DOG_W / 2 + 0.4;

function* aboard(b: Bot, k: number, riders: Bot[], hay: number, planks: number[], ready: () => boolean): Moves {
  const { crates: [spec], spikes: [pit] } = b.pack.level;
  const wall = pit.x + pit.w;
  const left = [...planks];
  let held = 0;
  for (let ms = 60000; ; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never settled on the hay, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const front = Number(seen(b, hay)?.x) + spec.w;
    const friends = riders.filter((q) => q !== b).map((q) => seen(b, q.e.id));
    const free = (x: number) => friends.every((q) => !q || Math.abs(q.x - x) > DOG_W);
    while (left.length && b.ground && b.x > left[0] + 1.3) left.shift();
    const [x] = left;
    const lead = k > 0 ? seen(b, riders[k - 1].e.id)?.x : undefined;
    const rear = front - spec.w + 1;
    const to = lead !== undefined ? Math.max(rear, lead - (left.length ? 2.3 : 1.65)) : x === undefined ? Math.min(front - 1, wall - DOG_W / 2) : front - (front > x - 3 ? 2.6 : 1);
    const spot = x === undefined ? to : Math.max(x + LAND - 0.3, Math.min(x + LAND, (lead ?? Infinity) - DOG_W - 0.1));
    held = Math.max(0, held - 16);
    if (!b.ground || (x !== undefined && b.y < spec.y - 1)) {
      const land = x !== undefined && b.x > x - 2.5 ? spot : to;
      b.move(b.ground && land > front - 0.4 ? 0 : Math.abs(b.x - land) < 0.15 ? 0 : b.x < land ? 1 : -1);
    } else if (x !== undefined && b.x > x - 1.75) {
      if (b.x < rear + 0.3 || (front > x + 0.3 && free(spot))) {
        held = 360;
        b.move(1);
      } else b.move(b.x > x - 1.6 ? -1 : 0);
    } else {
      if (!left.length && Math.abs(b.x - to) < 0.3 && ready()) break;
      b.move(Math.abs(b.x - to) < 0.2 ? 0 : b.x < to ? 1 : -1);
    }
    b.press(held > 0);
    yield;
  }
  b.press(false);
  b.move(0);
}

const ride: Solution = (p) => {
  const L = p.level;
  const [crate] = p.all("crate");
  const spec = L.crates[0];
  const wall = L.spikes[0].x + 6;
  const low = L.solids.filter((s) => s.plank && s.w === 1).map((s) => s.x);
  const parked = () => Number(crate.x) > wall - spec.w - 0.05;
  const below = p.bots.filter((b) => b.y > spec.y + 1);
  const riders = p.n === 1 ? [] : inOrder(p.bots.filter((b) => !below.includes(b)), 1).slice(0, p.n - spec.weight);
  const pushers = inOrder(p.bots.filter((b) => !riders.includes(b)), -1);
  for (const [k, b] of riders.entries()) p.play(b.walk(spec.x + spec.w - 2.6 - k * 2.3));
  p.play(
    ...pushers.map((b, k) => seq(b.pause(k * 900), below.includes(b) ? b.pause(0) : dash(b, 2.4), hold(b, 1, parked, "the hay to arrive"))),
    ...riders.map((b, k) => aboard(b, k, riders, crate.id, low, parked)),
  );
  p.idle(300);
  const line = [...riders].reverse();
  const top = line[0] ?? p.bots[0];
  for (const [k, b] of line.slice(0, -1).entries()) board(p, b, line[k + 1]);
  if (riders.length > 1) p.play(top.hop(wall + 1.2));
  p.play(dash(top, wall + 3.4));
  p.play(seq(dash(top, doorX(L)), into(top, doorX(L))), ...p.bots.filter((b) => b !== top).map((b) => follow(p, b)));
};

const levels: [string, Solution][] = [["Hello, Park", hello], ["Puppy Pile", pile], ["Heave Ho", heave], ["Hold the Gate", gates], ["Hayride", ride]];

describe("Sunny Meadow", () => {
  for (const [lv, [name, solution]] of levels.entries()) {
    for (const n of COUNTS) {
      it(`${name} is cleared by ${n}`, (t) => {
        let frames = 0;
        clears(lv, n, (p) => {
          p.frames.push(() => frames++);
          solution(p);
          t.diagnostic(`${((frames * 16) / 1000).toFixed(1)} s`);
        });
      });
    }
  }

  it("Hayride is cleared by 4 at 300 ms", () => {
    clears(4, 4, (p) => {
      ownScreens(p);
      ride(p);
    }, { lag: 300, jitter: 40 });
  });
});
