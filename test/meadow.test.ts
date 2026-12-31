import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, type Level, type Rect } from "../client/levels.js";
import { clockOf, pathAt } from "../client/world.js";
import { clears, noErrors, Pack, park, type Bot, type Ent, type Moves, type Solution } from "./play.js";

afterEach(noErrors);

type Climb = boolean | ((x: number) => boolean);

const DITCH = 2.25;
const edge = (o: { x: number; w: number }) => o.x + o.w;
const doorX = (L: Level) => (L.door ? L.door.x + 1 : 0);
const inOrder = (bots: Bot[], dir: number) => [...bots].sort((p, q) => (q.x - p.x) * dir);
const keyOf = (p: Pack): Ent | undefined => p.all("key")[0];
const holder = (p: Pack) => p.bots.find((b) => keyOf(p)?.parent === b.e.id);

function* dash(b: Bot, goal: number, hops: number[] = [], climb: Climb = true, ms = 40000): Moves {
  const dir = goal > b.x ? 1 : -1;
  const left = hops.filter((h) => (h - b.x) * dir > 0 && (goal - h) * dir > 0).sort((p, q) => (p - q) * dir);
  let held = 0;
  let still = 0;
  let last = b.x;
  for (; (goal - b.x) * dir > 0.3; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got to ${goal}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    const ahead = Math.abs(b.x - last) > 0.02;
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

function* later(b: Bot, ms: number, moves: Moves): Moves {
  yield* b.pause(ms);
  yield* moves;
}

function* into(b: Bot): Moves {
  const x = doorX(b.pack.level);
  for (let ms = 20000; !b.home; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got in, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(Math.abs(b.x - x) < 0.25 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
  b.move(0);
}

function* bounce(b: Bot, spring: Rect, y: number, to: number, early = 2): Moves {
  const x = spring.x + spring.w / 2;
  const side = b.x < x ? -1 : 1;
  if (Math.abs(b.x - x) > 2.5) yield* dash(b, x + side * 2.2);
  for (let ms = 12000; b.y > y + early; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never bounced to ${y}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(Math.abs(b.x - x) < (b.ground ? 0.2 : spring.w / 2 + 0.5) ? 0 : b.x < x ? 1 : -1);
    yield;
  }
  yield* dash(b, to);
}

function* shove(b: Bot, dir: number, done: () => boolean, what: string): Moves {
  for (let ms = 40000; !done(); ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} waited for ${what} at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    yield;
  }
  b.move(0);
  yield* b.pause(120);
}

function* lean(b: Bot, x: number, ms = 9000): Moves {
  const dir = b.x < x ? 1 : -1;
  let last = b.x;
  for (let still = 0; (x - b.x) * dir > 0.1 && still < 30; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never came near ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    still = Math.abs(b.x - last) < 0.02 ? still + 1 : 0;
    last = b.x;
    yield;
  }
  b.move(0);
  yield* b.pause(120);
}

function* shoveFor(b: Bot, ms: number): Moves {
  b.move(1);
  yield* b.pause(ms);
  b.move(0);
}

function file(p: Pack, bots: Bot[], dir: number, gap: number, moves: (b: Bot, k: number) => Moves): void {
  p.play(...inOrder(bots, dir).map((b, k) => later(b, k * gap, moves(b, k))));
}

function board(p: Pack, b: Bot, under: Bot): void {
  for (let tries = 0; tries < 4; tries++) {
    p.play(b.hop(under.x));
    p.idle(120 + p.lag);
    if (b.ground && Math.abs(b.y - under.y + DOG_H) < 0.2) return;
  }
  throw new Error(`${b.sid} never got onto ${under.sid}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

function home(p: Pack, hops: number[] = [], climb: Climb = true, gap = 350): void {
  const x = doorX(p.level);
  const key = holder(p);
  assert.ok(key, "somebody has the key");
  const rest = p.bots.filter((b) => b !== key).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
  p.play(
    seq(dash(key, x, hops, climb), into(key)),
    ...rest.map((b, k) => seq(b.wait(() => Boolean(p.all("door")[0].op), 40000, "the door to open"), later(b, k * gap, seq(dash(b, x, hops, climb), into(b))))),
  );
}

const hello: Solution = (p) => {
  const L = p.level;
  const hops = [44.6, 53.3, ...L.solids.filter((s) => s.plank).map((s) => edge(s) - 0.4), ...L.water.map((s) => s.x - 0.4)];
  file(p, p.bots, 1, 600, (b) => seq(dash(b, doorX(L), hops), into(b)));
};

const pile: Solution = (p) => {
  const L = p.level;
  const [, one, two] = L.solids.filter((s) => s.ground);
  const w = L.w;
  const crates = p.all("crate");
  const planks = L.solids.filter((s) => s.plank && s.w === 4.5);
  const isle = L.solids.find((s) => !s.ground && !s.plank && s.w === 29);
  assert.ok(isle && L.key);
  const back = [w - 6.6, ...planks.map((s) => s.x + 0.4)];
  const kx = L.key.x + 0.5;
  const over = (b: Bot, to: number) => seq(dash(b, w - 5.4), dash(b, to, back, (x) => x > w - 14 || x < 28));
  if (p.n === 1) {
    const [a] = p.bots;
    p.play(seq(shove(a, 1, () => crates[0].x > one.x - 2.05, "the crate at the wall"), dash(a, one.x + 7)));
    p.play(shove(a, 1, () => crates[1].x > two.x - 2.05, "the crate at the second wall"));
    p.play(over(a, 23.5));
    p.play(shove(a, -1, () => crates[2].x < kx - 0.8, "the crate under the hive"));
    p.play(a.hop(crates[2].x + 1));
    p.play(a.jump());
    p.idle(500);
    home(p);
    return;
  }
  p.play(...inOrder(p.bots, 1).map((b, k) => dash(b, one.x - (k > 1 ? 2.7 + k * 1.65 : k ? 2.7 : 0.8), [], false)));
  const [low, high] = inOrder(p.bots, 1);
  board(p, high, low);
  p.play(high.hop(one.x + 1.6));
  p.play(low.walk(one.x - 3.2), dash(high, one.x + 7.4));
  p.play(shove(high, -1, () => crates[0].y === L.crates[0].y + 1.5 + 3.5, "the crate to drop"));
  const pairs = p.n > 2;
  const block = L.solids.find((s) => s.h === 2.25 && s.y > isle.y);
  if (pairs) {
    assert.ok(block);
    file(p, p.bots, 1, 700, (b, k) => dash(b, k < 2 ? block.x + 5.6 - k * 2.2 + (k ? 0.6 : 0) : k === 2 ? block.x + 1.5 : block.x - 1.2 - (k - 3) * 1.65));
    const [a, b, c] = inOrder(p.bots, 1);
    board(p, b, a);
    board(p, c, b);
    p.play(lean(a, two.x - 0.75));
    p.play(c.hop(two.x + 1.4));
    p.play(dash(c, two.x + 8.2), a.walk(two.x - 5.6));
    p.play(shove(c, -1, () => crates[1].y === one.y, "the wide crate to drop"));
  } else {
    file(p, p.bots, 1, 700, (b, k) => dash(b, two.x - 0.8 - k * 1.9));
    const [a, b] = inOrder(p.bots, 1);
    board(p, b, a);
    p.play(b.hop(two.x + 1.6));
    p.play(a.walk(two.x - 3.4), dash(b, two.x + 7.4));
    p.play(shove(b, -1, () => crates[1].y === one.y, "the crate to drop"));
  }
  const m = Math.min(4, p.n);
  const step = L.solids.find((s) => s.h === 2.25 && s.y < isle.y);
  assert.ok(step);
  const spots = [kx, kx - 2.2, step.x + 1.5, step.x + 5.2, step.x + 6.9, step.x + 8.6, step.x + 10.3, step.x + 12];
  file(p, p.bots, 1, 700, (b, k) => over(b, spots[p.n > 2 ? (k === 0 ? 1 : k === 1 ? 0 : k) : 1 - k]));
  const line = inOrder(p.bots, -1);
  const tower = p.n > 2 ? [line[1], line[0], ...line.slice(2, m)] : [line[1], line[0]];
  for (let k = 1; k < m; k++) {
    if (k === 3) p.play(dash(tower[3], step.x + 1.5));
    board(p, tower[k], tower[k - 1]);
  }
  p.play(tower[m - 1].jump());
  p.idle(500 + p.lag);
  assert.equal(holder(p), tower[m - 1], "the top dog got the key");
  p.play(...tower.slice(0, -1).reverse().map((b, k) => later(b, 700 + k * 500, dash(b, kx + 1 - k * 0.1))), dash(tower[m - 1], kx - 3));
  home(p);
};

const heave: Solution = (p) => {
  const L = p.level;
  const [first, lid, step, big] = p.all("crate");
  const [, wide, , giant] = L.crates;
  const [spring] = L.springs;
  const [T, , , pit] = L.solids;
  const U = giant.y + giant.h;
  file(p, p.bots, -1, 350, (b) => shove(b, -1, () => first.x < edge(T) + 0.05, "the first crate at the wall"));
  file(p, p.bots, -1, 700, (b, k) => seq(dash(b, 4.4), bounce(b, spring, wide.y + DITCH, wide.x - 1 - k * 1.6, 3)));
  p.each((b) => shove(b, 1, () => lid.y > wide.y + wide.h + 1, "the lid to fall"));
  p.play(p.bots[0].wait(() => lid.st === 0, 3000, "the lid to land"));
  const wall = L.solids.find((s) => s.y === U);
  assert.ok(wall && pit && L.key && wide);
  p.each((b) => shove(b, 1, () => step.x > wall.x - 3.05, "the step at the wall"));
  file(p, p.bots, 1, 300, (b, k) => dash(b, giant.x - 0.9 - k * 1.55, [], (x) => x < wall.x + 1));
  p.each((b) => shove(b, 1, () => big.y > U + 1, "the big one to fall"));
  p.play(p.bots[0].wait(() => big.st === 0, 3000, "the big one to land"));
  const kx = L.key.x + 0.5;
  const [lead] = inOrder(p.bots, 1);
  p.play(seq(dash(lead, kx), lead.walk(kx), lead.jump()));
  p.idle(p.lag);
  home(p);
};

const slot = (plate: Rect, k: number) => plate.x + 0.9 + k * 1.55;

const gates: Solution = (p) => {
  const L = p.level;
  const [out, freed, m1, t, m2, one, all] = L.plates;
  const [g1, t1, , t2, last] = L.gates;
  const [s1, s2] = L.springs;
  const deck = m1.y + 0.25;
  const top = t.y + 0.25;
  assert.ok(L.key);
  const kx = L.key.x + 0.5;
  if (p.n === 1) {
    const [a] = p.bots;
    const [c0, c1, c2, c3] = p.all("crate");
    const on = (c: Ent, plate: Rect) => () => Math.abs(c.x + 1 - plate.x - plate.w / 2) < 1;
    p.play(seq(shove(a, 1, on(c0, out), "the crate on the first plate"), dash(a, s1.x - 2)));
    p.play(bounce(a, s1, deck, s1.x - 1.8));
    p.play(shove(a, -1, on(c1, m1), "the crate on the second plate"));
    p.play(seq(dash(a, s1.x + 5.5, [s1.x - 1.3]), bounce(a, s2, top, c2.x + 3)));
    p.play(shove(a, -1, on(c2, t), "the crate on the third plate"));
    p.play(seq(dash(a, s2.x - 0.85), dash(a, s1.x - 3, [s1.x + 3.3])));
    p.play(dash(a, c3.x + 3));
    p.play(shove(a, -1, on(c3, m2), "the crate on the fourth plate"));
    p.play(dash(a, s1.x + 5.5, [s1.x - 1.3]));
    p.play(bounce(a, s2, top, kx));
    p.idle(300);
    home(p);
    return;
  }
  p.play(...inOrder(p.bots, 1).map((b, k) => dash(b, g1.x - 0.8 - k * 1.55, [], false)));
  const [runner, ...rest] = inOrder(p.bots, 1);
  p.play(dash(runner, freed.x + 1.5));
  file(p, rest, 1, 450, (b, k) => dash(b, freed.x + 10 - k * 1.6));
  const line = inOrder(p.bots, 1);
  const half = Math.floor(p.n / 2);
  const mid = line.slice(0, half);
  const high = line.slice(half);
  p.play(...mid.map((b, k) => later(b, k * 700, bounce(b, s1, deck, slot(m1, k)))));
  p.play(...high.map((b, k) => later(b, k * 1000, seq(bounce(b, s1, deck, s2.x - 1.2), bounce(b, s2, top, slot(t, k), 3)))));
  p.play(...mid.map((b, k) => later(b, k * 400, dash(b, slot(m2, k)))));
  p.play(dash(high[0], kx));
  p.idle(p.lag);
  assert.equal(holder(p), high[0]);
  p.play(dash(high[0], one.x + 1.5), ...high.slice(1).map((b, k) => later(b, 500 + k * 400, dash(b, one.x + 3.6 + k * 1.6))));
  const [stay, ...go] = inOrder(p.bots, -1);
  p.play(stay.walk(one.x + 1.5));
  file(p, go, -1, 500, (b, k) => dash(b, slot(all, k)));
  p.play(dash(stay, last.x - 1));
  home(p);
};

const boneAt = (p: Pack, i: number) => p.all("bone").some((e) => e.i === i && !e.on);

function seatOf(p: Pack, i: number) {
  const { world } = p.t.game;
  return pathAt(p.level.movers[i], clockOf(world.data, world.tick), { x: 0, y: 0 });
}

const parked = (p: Pack, i: number) => {
  const { x, y } = seatOf(p, i);
  return Math.abs(x - p.level.movers[i].x) < 0.05 && Math.abs(y - p.level.movers[i].y) < 0.05;
};

function* ride(b: Bot, i: number, side: number, at: number, there: () => boolean): Moves {
  const lift = b.pack.level.movers[i];
  yield* dash(b, side);
  yield* b.wait(() => !parked(b.pack, i), 15000, "the lift to leave");
  yield* b.wait(() => parked(b.pack, i), 15000, "the lift to come back");
  yield* dash(b, lift.x + at);
  yield* b.wait(there, 15000, "the lift to arrive");
}

const HUB = 26;

const fetchAll: Solution = (p) => {
  const L = p.level;
  const [plate] = L.plates;
  const [crate, step] = p.all("crate");
  const has = (i: number) => () => !boneAt(p, i);
  const up = (x: number) => (at: number) => (at > 46.6 && at < 50.9) || Math.abs(at - x) < 1.5;
  const ferry = (b: Bot) =>
    seq(
      ride(b, 0, 23.2, 2, () => Math.abs(seatOf(p, 0).x - 8.5) < 0.05),
      dash(b, 2.5),
      b.wait(has(0), 1000, "the bone over the pond"),
      dash(b, 7.2),
      b.wait(() => Math.abs(seatOf(p, 0).x - 8.5) > 1, 15000, "the ferry to leave"),
      b.wait(() => Math.abs(seatOf(p, 0).x - 8.5) < 0.05, 15000, "the ferry"),
      dash(b, 10.5),
      b.wait(() => parked(p, 0), 15000, "the pond to end"),
      dash(b, 24),
    );
  const sky = (b: Bot) =>
    seq(
      ride(b, 1, b.x > 29 ? 30 : 24, 2, () => Math.abs(seatOf(p, 1).y - HUB + 11) < 0.05),
      dash(b, 42.5, [28.6, 35.6]),
      b.wait(has(1), 1000, "the bone in the sky"),
      dash(b, 45.3),
    );
  const cellar = (b: Bot) => seq(dash(b, 47.7), dash(b, 35, [], false), b.wait(has(2), 1000, "the bone in the cellar"), dash(b, 49, [], up(47.5)), dash(b, 41.5, [48.2]));
  const push = (b: Bot, k: number) =>
    seq(
      dash(b, 47.7),
      later(b, k * 300, dash(b, 53.4 - k * 1.55, [], up(47.5))),
      shove(b, 1, () => crate.y > HUB + 5, "the crate to fall"),
      b.wait(() => crate.st === 0, 2000, "the crate to land"),
    );
  const back = (b: Bot, x: number) => seq(dash(b, 49, [], up(49)), dash(b, x, [49.4]));
  if (p.n === 1) {
    const [a] = p.bots;
    p.play(ferry(a));
    p.play(sky(a));
    p.play(cellar(a));
    p.play(seq(push(a, 0), dash(a, 65.5), a.wait(has(3), 1000, "the bone behind the crate")));
    p.play(seq(back(a, 54), dash(a, 67)));
    p.play(shove(a, -1, () => step.x < 60.3, "the step under the tower"));
    p.play(seq(a.hop(61.2), a.hop(59.4)));
  } else {
    const crew = inOrder(p.bots, -1);
    const last = crew[p.n - 1];
    const many = p.n > 4;
    const pair = many ? [crew[3], crew[4]] : [last, crew[0]];
    const haul = (b: Bot, k: number) => seq(push(b, k), dash(b, k ? 56 : 65.5));
    p.play(
      ferry(crew[0]),
      seq(dash(crew[1], 30.8), crew[1].wait(() => !boneAt(p, 2) && last.x > 41, 30000, "the cellar to be empty")),
      cellar(last),
      ...(p.n > 3 ? [sky(crew[2])] : []),
      ...(many ? pair.map((b, k) => later(b, 1500 + k * 300, haul(b, k))) : []),
    );
    if (!many) p.play(...pair.map(haul), ...(p.n === 3 ? [sky(crew[1])] : []));
    p.play(pair[0].wait(has(3), 1000, "the bone behind the crate"));
    file(p, pair, -1, 500, (b, k) => back(b, 58 - k * 1.7));
    const line = inOrder(p.bots, 1);
    const [top, ...rest] = line;
    const k = Math.min(3, p.n - 1);
    const spots = k === 3 ? [65.2, 63.6, 61.9, 59.6] : [63.7, 61.9, 59.6];
    p.play(...line.map((b, i) => later(b, i * 600, dash(b, spots[i] ?? 57 - (i - spots.length) * 1.65, [46.9]))));
    const [base, second, third] = k === 3 ? [rest[1], rest[2], rest[0]] : rest;
    board(p, second, base);
    if (k === 3) {
      board(p, third, second);
      p.play(dash(top, 63.7));
    }
    board(p, top, k === 3 ? third : second);
    p.play(top.hop(59.3));
  }
  p.play(p.bots[0].wait(has(4), 1000, "the bone on the tower"));
  const wide = L.movers[2];
  file(p, p.bots, 1, 300, (b, k) => dash(b, 70.8 - k * 1.6));
  file(p, p.bots, 1, 60, (b, k) => ride(b, 2, 70.8 - k * 1.6, wide.w - 0.8 - k * 1.5, () => Math.abs(seatOf(p, 2).y - HUB + 8) < 0.05));
  file(p, p.bots, 1, 250, (b) => seq(dash(b, doorX(L)), into(b)));
};

const tale: [string, Solution][] = [["Hello, Park", hello], ["Puppy Pile", pile], ["Heave Ho", heave], ["Hold the Gate", gates], ["Fetch!", fetchAll]];

describe("Sunny Meadow", () => {
  for (const [lv, [name, solution]] of tale.entries()) {
    for (const n of [1, 3, 8, 4]) {
      const late = n === 4;
      it(`${name} is cleared by ${n}${late ? " at 300 ms" : ""}`, (t) => {
        let frames = 0;
        const timed: Solution = (p) => {
          p.frames.push(() => frames++);
          solution(p);
          t.diagnostic(`${name} ${n}: ${((frames * 16) / 1000).toFixed(1)} s`);
        };
        clears(lv, n, timed, late ? { lag: 300, jitter: 40 } : {});
      });
    }
  }

  const put = (p: Pack, b: Bot, x: number, y: number) => p.t.game.world.set(b.e, { x, y, parent: null, vx: 0, vy: 0 });
  const open = (lv: number, n: number) => new Pack(park(n, { lv }), n);

  it("lets nobody up to the first key without the spring", () => {
    const p = open(0, 1);
    const [a] = p.bots;
    const [spring] = p.level.springs;
    const top = spring.y + 0.5;
    put(p, a, spring.x + 2.75, top);
    p.idle(200);
    p.play(a.hop(spring.x + 6));
    assert.ok(a.y > top - 0.1, "it fell back down");
  });

  it("needs a second helper at the second cliff", () => {
    const p = open(1, 3);
    const [, , two] = p.level.solids.filter((s) => s.ground);
    const [a, b] = p.bots;
    const T = two.y + 5;
    put(p, a, two.x - 0.8, T);
    put(p, b, two.x - 3, T);
    p.idle(200);
    board(p, b, a);
    p.play(b.hop(two.x + 1.4));
    assert.ok(b.y > two.y + 1, "one helper is not enough");
  });

  it("moves the giant crate only with everybody", () => {
    const p = open(2, 4);
    const giant = p.level.crates[3];
    const big = p.all("crate")[3];
    for (const [k, b] of p.bots.entries()) put(p, b, giant.x - 0.8 - k * 1.6, giant.y + giant.h);
    p.idle(200);
    p.play(...p.bots.map((b, k) => (k < 3 ? shoveFor(b, 1500) : b.pause(1500))));
    assert.equal(big.x, giant.x, "three of four are not enough");
    p.each((b) => shoveFor(b, 1500));
    assert.ok(big.x > giant.x + 1, "four are");
  });

  it("keeps the first gate shut for one holder too few", () => {
    const p = open(3, 4);
    const [plate] = p.level.plates;
    const [gate] = p.level.gates;
    const [runner, ...rest] = p.bots;
    const floor = plate.y + 0.25;
    for (const [k, b] of rest.entries()) put(p, b, k < 2 ? plate.x + 0.2 + k * 1.55 : plate.x - 3, floor);
    put(p, runner, gate.x + 4, floor);
    p.idle(600);
    assert.throws(() => p.play(dash(runner, plate.x + 5, [], false, 2000)), /never got to/);
    put(p, rest[2], plate.x + 3.3, floor);
    p.idle(900);
    p.play(dash(runner, plate.x + 5, [], false, 3000));
  });

  it("opens the big gate with the last bone only", () => {
    const p = open(4, 2);
    const [a] = p.bots;
    const bones = p.level.bones.filter((b) => b.gate === 0);
    const [gate] = p.level.gates;
    assert.equal(bones.length, 5);
    for (const [i, b] of bones.entries()) {
      put(p, a, gate.x - 0.8, gate.y + gate.h);
      p.idle(100);
      assert.throws(() => p.play(dash(a, gate.x + 3, [], false, 700)), /never got to/, `${i} bones`);
      put(p, a, b.x, b.y + 0.6);
      p.idle(100);
    }
    put(p, a, gate.x - 0.8, gate.y + gate.h);
    p.idle(900);
    p.play(dash(a, gate.x + 3, [], false, 3000));
  });
});
