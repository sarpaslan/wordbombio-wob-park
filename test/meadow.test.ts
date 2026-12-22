import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildLevel, DOG_H, DOG_W, JUMP, type Level } from "../client/levels.js";
import { gatesOpen } from "../client/world.js";
import { clears, dogOf, noErrors, Pack, park, type Bot, type Moves, type Solution } from "./play.js";

afterEach(noErrors);

const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];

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
  const planks = L.solids.filter((s) => s.plank).map((s) => s.x + 2.6);
  const out = [21, 34.6, 45.6, ...planks];
  const back = [...L.water.map((s) => s.x + 3.4), ...L.traps.filter((t) => t.y > 28 && t.x > 5).map((t) => t.x + 2.8)];
  file(p, p.bots, 1, 600, (b) =>
    (function* () {
      yield* dash(b, L.w - 5, out);
      yield* dash(b, doorX(L), back);
      yield* into(b, doorX(L));
    })(),
  );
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
  const crates = p.all("crate");
  const big = crates[crates.length - 1];
  const spec = L.crates[crates.length - 1];
  for (const c of crates.slice(0, -1)) {
    p.each((b) => hold(b, 1, () => c.st === 3, "the crate to tip"));
    p.play(p.bots[0].wait(() => c.st === 0, 3000, "the crate to land"));
  }
  const right = spec.x + spec.w;
  file(p, p.bots, 1, 900, (b, k) => dash(b, k < spec.weight ? right + 0.9 + (spec.weight - 1 - k) * 1.5 : spec.x + 5.5 - (k - spec.weight) * 1.7));
  const ground = spec.y + spec.h;
  for (const b of inOrder(p.bots, -1)) {
    for (let ms = 0; b.x > right && b.y < ground - 0.1 && ms < 4000; ms += 16) {
      b.move(ms < 1500 ? -1 : 1);
      p.frame();
    }
    b.move(0);
  }
  p.idle(200);
  const crew = p.bots.filter((b) => b.x > right && b.y > ground - 0.1);
  p.play(...crew.map((b) => hold(b, -1, () => big.st === 3, "the big one to tip")));
  p.play(p.bots[0].wait(() => big.st === 0, 3000, "the big one to land"));
  p.play(
    ...by(p.bots, -1)((b, k) =>
      (function* () {
        yield* b.pause(k * 500);
        yield* dash(b, doorX(L));
        yield* into(b, doorX(L));
      })(),
    ),
  );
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

  for (const n of COUNTS) {
    it(`Hayride is cleared by ${n} at 300 ms`, () => {
      clears(4, n, (p) => {
        ownScreens(p);
        ride(p);
      }, { lag: 300, jitter: 40 });
    });
  }

  const pack = (lv: number, n: number) => new Pack(park(n, { lv }), n);
  const cleared = (p: Pack, lv: number) => p.t.game.state.lv > lv || p.t.game.state.phase === 1 || p.t.game.state.phase === 2;
  const bounce = (p: Pack, a: Bot) => {
    const x = p.level.springs[0].x + 1;
    const [hay] = p.level.crates;
    a.move(a.x < x ? 1 : -1);
    p.play(a.wait(() => a.y < 25, 4000, "the spring"));
    a.move(-1);
    p.play(a.wait(() => a.ground, 5000, "a landing"));
    p.play(dash(a, hay.x + hay.w - 2));
    assert.equal(a.y, hay.y, "on top of the hay");
  };
  const put = (p: Pack, b: Bot, x: number, y: number) => p.t.game.world.set(b.e, { parent: null, pp: 0, x, y, vx: 0, vy: 0 });
  const highest = (p: Pack, b: Bot, moves: Moves) => {
    let y = b.y;
    p.frames.push(() => (y = Math.min(y, b.y)));
    p.play(moves);
    p.idle(600);
    p.frames.pop();
    return y;
  };
  const stack = (p: Pack, bots: Bot[], x: number, y: number) => {
    for (const [k, b] of bots.entries()) {
      if (k === 0) put(p, b, x, y);
      else p.t.game.world.set(b.e, { parent: bots[k - 1].e.id, pp: bots[k - 1].e.id + 1, x: 0, y: -DOG_H, vx: 0, vy: 0, gr: 1 });
    }
    p.idle(200);
  };

  it("Hello, Park presses its own buttons for a dog that never jumps", () => {
    const p = pack(0, 1);
    const [a] = p.bots;
    p.play(a.walk(20));
    a.move(1);
    p.idle(3000);
    assert.ok(a.x < 22 && a.y === 16, "the first step needs a jump");
    put(p, a, 32, 16);
    p.t.advance(1200);
    assert.ok(p.last.includes("button"), p.last);
  });

  it("Hello, Park keeps the key out of reach without the spring", () => {
    const p = pack(0, 1);
    const [a] = p.bots;
    const L = p.level;
    put(p, a, L.springs[0].x + 3.5, 28);
    p.idle(200);
    assert.ok(highest(p, a, a.jump()) > 23.2);
  });

  it("Puppy Pile keeps its key from a pile that is one dog short", () => {
    for (const n of COUNTS.slice(1)) {
      const p = pack(1, n);
      const L = p.level;
      const perch = L.key ? L.key.y + 1.5 : 0;
      const wall = Math.max(...L.solids.filter((s) => s.ground).map((s) => s.x));
      const helpers = Math.round((27 - perch - 2) / DOG_H);
      assert.equal(helpers, [1, 2, 2, 3, 3, 3, 3][n - 2]);
      const crew = p.bots.slice(0, helpers);
      stack(p, crew, wall - 0.8, 27);
      const top = crew[crew.length - 1];
      assert.ok(highest(p, top, top.jump()) > perch + 0.2, `${n} dogs`);
      if (helpers > 1) {
        stack(p, crew, 81.8, 27);
        p.play(top.hop(wall + 1.5));
        assert.ok(top.y > perch + 1, `${n} dogs from the stump`);
      }
    }
  });

  it("Puppy Pile needs the crate for the last dog on every ledge", () => {
    const p = pack(1, 1);
    const [a] = p.bots;
    for (const [x, y] of [[21.2, 34], [48.6, 30.5], [77.6, 27]]) {
      put(p, a, x, y);
      p.idle(200);
      assert.ok(highest(p, a, a.jump()) > y - 3.4);
    }
  });

  it("Puppy Pile's bees get a pile that walks under them", () => {
    const p = pack(1, 2);
    const [a] = p.bots;
    stack(p, p.bots, 40, 30.5);
    a.move(1);
    p.t.advance(900);
    assert.ok(p.last.includes("hive"), p.last);
  });

  it("Heave Ho can't be finished without both pits filled", () => {
    for (const n of COUNTS) {
      const p = pack(2, n);
      const L = p.level;
      const [a] = p.bots;
      for (const s of L.spikes) assert.ok(s.w >= 6);
      const big = L.crates[L.crates.length - 1];
      assert.ok(big.weight >= Math.ceil(n * 0.75));
      put(p, a, 21.5, 24);
      p.idle(200);
      a.move(-1);
      p.idle(60);
      a.press(true);
      p.t.advance(1200);
      assert.ok(p.last.includes("water"), `${n}: ${p.last}`);
    }
  });

  it("Heave Ho's big crate stays put for a crew that is one short", () => {
    for (const n of COUNTS.slice(1)) {
      const p = pack(2, n);
      const L = p.level;
      const big = L.crates[L.crates.length - 1];
      const crate = p.all("crate")[L.crates.length - 1];
      const crew = p.bots.slice(0, big.weight - 1);
      for (const [k, b] of crew.entries()) put(p, b, big.x + big.w + 0.9 + k * 1.55, 24);
      p.idle(100);
      for (const b of crew) b.move(-1);
      p.idle(2500);
      assert.equal(crew.filter((b) => b.e.lt).length, big.weight - 1);
      assert.equal(crate.x, big.x);
    }
  });

  it("Heave Ho gives the big crate back when it is pushed into the pond", () => {
    const p = pack(2, 1);
    const L = p.level;
    const [a] = p.bots;
    const spec = L.crates[1];
    const crate = p.all("crate")[1];
    put(p, a, spec.x - 0.9, 24);
    p.play(hold(a, 1, () => crate.st === 3, "the pond"));
    p.idle(2500);
    assert.equal(crate.x, spec.x);
    assert.equal(p.deaths, 0, p.last);
  });

  it("Hold the Gate stays shut for holders that are one short, and opens from the far side", () => {
    for (const n of COUNTS.slice(1)) {
      const p = pack(3, n);
      const L = p.level;
      const open = (g: number) => {
        const list = p.bots.map((b) => ({ x: b.x - DOG_W / 2, y: b.y - DOG_H, w: DOG_W, h: DOG_H }));
        return Boolean(gatesOpen(L, list, list.length, [], [])[g]);
      };
      for (const plate of L.plates) {
        const top = plate.y + 0.25;
        for (const [k, b] of p.bots.entries()) put(p, b, k < plate.need ? plate.x + 0.8 + k * 1.52 : 2 + k * 0.1, k < plate.need ? top : 24);
        p.idle(100);
        assert.ok(open(plate.gate), `${n} dogs, gate ${plate.gate} opens for ${plate.need}`);
        put(p, p.bots[0], 14, 24);
        p.idle(100);
        assert.ok(!open(plate.gate), `${n} dogs, gate ${plate.gate} is shut for ${plate.need - 1}`);
      }
      assert.equal(p.deaths, 0, p.last);
    }
  });

  it("Hayride keeps its key from everyone on the ground", () => {
    for (const n of COUNTS) {
      const p = pack(4, n);
      const L = p.level;
      const strip = L.spikes[0];
      const crew = p.bots.slice(0, Math.max(1, n - 1));
      if (n > 1) stack(p, crew, strip.x - 0.2, 26);
      else put(p, crew[0], strip.x - 0.2, 26);
      p.idle(200);
      const top = p.bots[n - 1];
      if (n > 1) stack(p, [top], strip.x - 0.2, 26 - crew.length * DOG_H);
      top.move(1);
      top.press(true);
      p.t.advance(1500);
      assert.ok(p.last.includes("spikes"), `${n}: ${p.last}`);
      assert.equal(holder(p), undefined);
    }
  });

  it("Hayride needs every pusher, and the riders' pile needs the hay", () => {
    for (const n of COUNTS) {
      const L = buildLevel(4, n);
      const [hay] = L.crates;
      const riders = n - hay.weight;
      const rise = hay.y - (L.key ? L.key.y + 1.5 : 0);
      assert.ok(n === 1 || rise <= (riders - 1) * DOG_H + JUMP, `${n} dogs can reach it`);
      assert.ok(n === 1 || rise > (riders - 2) * DOG_H + JUMP || riders === 1, `${n} dogs, nobody is spare`);
    }
  });

  it("Hayride's branch sweeps off a rider who sleeps", () => {
    const p = pack(4, 2);
    const [a, b] = p.bots;
    const crate = p.all("crate")[0];
    put(p, a, 2, 26);
    put(p, b, 30, 22.5);
    p.play(hold(a, 1, () => Number(crate.x) > 42, "the first branch"));
    assert.ok(b.x < Number(crate.x) && b.y > 22.6, `at ${b.x}, ${b.y}`);
    assert.equal(p.deaths, 0, p.last);
  });

  it("Heave Ho gives a small crate back when it is pushed the wrong way, and can still be cleared", () => {
    for (const n of COUNTS) {
      const p = pack(2, n);
      const L = p.level;
      for (const [i, spec] of L.crates.slice(0, -1).entries()) {
        const weight = spec.weight;
        spec.weight = 1;
        const crate = p.all("crate")[i];
        const pit = L.spikes[0];
        if (i) p.t.game.world.set(p.all("crate")[0], { x: pit.x, y: pit.y + pit.h });
        const [a, ...rest] = p.bots;
        for (const b of rest) put(p, b, L.water[1].x + 11 + b.i * 0.1, 24);
        put(p, a, spec.x + spec.w + 0.9, 24);
        p.play(hold(a, -1, () => crate.st === 3, "the pond on the left"));
        p.idle(2500);
        spec.weight = weight;
        assert.equal(crate.x, spec.x, `${n} dogs, crate ${i}`);
      }
      assert.equal(p.deaths, 0, p.last);
      p.t.game.world.set(p.all("crate")[0], { x: L.crates[0].x, y: 24 });
      for (const b of p.bots) put(p, b, 21 + b.i * 1.55, 24);
      p.idle(300);
      heave(p);
      p.idle(400);
      assert.ok(cleared(p, 2), `${n} dogs clear it after that`);
    }
  });

  it("Heave Ho lets a lone dog hop over the small crates, both ways", () => {
    const p = pack(2, 5);
    const L = p.level;
    const [a] = p.bots;
    for (const spec of L.crates.slice(0, -1)) {
      put(p, a, spec.x - 1.5, 24);
      p.idle(100);
      p.play(dash(a, spec.x + spec.w + 1.5, [spec.x - 1.2]));
      assert.equal(a.y, 24);
      p.play(dash(a, spec.x - 1.5, [spec.x + spec.w + 1.2]));
      assert.equal(a.y, 24);
      assert.equal(p.deaths, 0, p.last);
    }
  });

  it("Hold the Gate opens for the pack however it splits", () => {
    for (const n of COUNTS.slice(1)) {
      const L = buildLevel(3, n);
      for (const g of L.gates.keys()) {
        const [near, far] = L.plates.filter((q) => q.gate === g);
        for (let left = 0; left <= n; left++) assert.ok(left >= near.need || n - left >= far.need, `${n} dogs, gate ${g}, ${left} on the left`);
      }
    }
  });

  it("Hayride brings back a dog that walks off the front of the hay", () => {
    for (const n of COUNTS) {
      const p = pack(4, n);
      const [hay] = p.level.crates;
      const [a] = p.bots;
      p.play(dash(a, hay.x + hay.w + 1));
      assert.equal(a.y, 26);
      bounce(p, a);
      assert.equal(p.deaths, 0, p.last);
      if (n > 1) continue;
      ride(p);
      p.idle(400);
      assert.ok(cleared(p, 4), "and still clears it alone");
    }
  });

  it("Hayride can be rolled back from the front to reach the spring", () => {
    for (const n of COUNTS) {
      const p = pack(4, n);
      const L = p.level;
      const [hay] = L.crates;
      const crate = p.all("crate")[0];
      assert.ok(n === 1 || n - hay.weight >= 1, "somebody is left to boost the rest over");
      p.t.game.world.set(crate, { x: 46 });
      const crew = p.bots.slice(0, hay.weight);
      for (const [k, b] of crew.entries()) put(p, b, 46 + hay.w + 0.9 + k * 1.55, 26);
      p.idle(100);
      p.play(...crew.map((b) => hold(b, -1, () => Number(crate.x) < hay.x + 0.05, "the hay to roll back")));
      assert.equal(p.deaths, 0, p.last);
      p.play(...crew.slice(1).map((b, k) => b.walk(44 + k * 1.8)));
      bounce(p, crew[0]);
    }
  });

  it("Hayride can be cleared after the whole pack drops into the tunnel", () => {
    for (const n of COUNTS.slice(1)) {
      const p = pack(4, n);
      const [hay] = p.level.crates;
      file(p, p.bots, -1, 900, (b, k) => seq(dash(b, 2.4), dash(b, 22.5 - k * 1.8, [], false)));
      assert.ok(p.bots.every((b) => b.y === 26), "everybody is down");
      const line = inOrder(p.bots, -1);
      const riders = line.slice(0, n - hay.weight);
      for (const [k, b] of riders.entries()) {
        const helper = line[k + 1];
        p.play(b.walk(0.9));
        p.play(helper.walk(3.2));
        p.play(b.hop(helper.x));
        p.play(b.hop(5.5));
        assert.equal(b.y, hay.y, `${n} dogs, rider ${k} is back up`);
        p.play(b.walk(18 - k * 1.8), k + 1 < riders.length ? helper.walk(0.9) : helper.walk(7.5));
      }
      ride(p);
      p.idle(400);
      assert.equal(p.deaths, 0, p.last);
      assert.ok(cleared(p, 4), `${n} dogs clear it after that`);
    }
  });
});
