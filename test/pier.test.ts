import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, startOf, type Level, type Rect } from "../client/levels.js";
import { clockOf, pathAt } from "../client/world.js";
import { clears, noErrors, Pack, park, type Bot, type Ent, type Moves, type Solution } from "./play.js";

afterEach(noErrors);

type Climb = boolean | ((x: number) => boolean);

const DITCH = 2.25;
const edge = (o: { x: number; w: number }) => o.x + o.w;
const edgeY = (o: { y: number; h: number }) => o.y + o.h;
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
    if (Number(b.me.fields.bb) > 0) {
      b.press(ms % 192 < 96);
      yield;
      continue;
    }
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
  for (let left = 4000; !b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never came down at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.press(Number(b.me.fields.bb) > 0 && left % 192 < 96);
    yield;
  }
  b.press(false);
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

function* amble(b: Bot, x: number): Moves {
  let still = 0;
  let last = b.x;
  for (let ms = 3500; ms > 0 && Math.abs(x - b.x) > 0.3; ms -= 16) {
    b.move(x > b.x ? 1 : -1);
    still = Math.abs(b.x - last) > 0.02 || !b.ground ? 0 : still + 1;
    last = b.x;
    b.press(still > 8);
    yield;
  }
  b.press(false);
  b.move(0);
}

function lineUp(p: Pack, dir: number, seat: (k: number) => number, y: number): void {
  const row = () => inOrder(p.bots, dir);
  const done = () => row().every((b, k) => Math.abs(b.y - y) < 0.05 && Math.abs(b.x - seat(k)) < 0.6);
  for (let tries = 0; tries < 6 && !done(); tries++) {
    p.play(...row().map((b, k) => later(b, k * 450, amble(b, seat(k)))));
    p.idle(200 + p.lag);
  }
}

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


const near = (p: Pack, i: number, dx: number, dy = 0) => () => {
  const { x, y } = seatOf(p, i);
  const lift = p.level.movers[i];
  return Math.abs(x - lift.x - dx) < 0.05 && Math.abs(y - lift.y - dy) < 0.05;
};

const boats: Solution = (p) => {
  const L = p.level;
  const [punt, , big] = L.rafts;
  const [f1, f2, up, cab] = L.movers;
  const Q = f1.y;
  const T = cab.y;
  const [qa, , qc] = L.solids.filter((s) => s.y === Q && !s.ground);
  const few = p.n > 5 ? 2 : 1;
  const line = inOrder(p.bots, 1);
  p.play(
    ...line.map((b, k) => {
      const ahead = line[k - few];
      return seq(
        dash(b, punt.x - 1 - k * 1.6, [], (x) => x < punt.x - 6),
        b.wait(() => !ahead || ahead.y < Q + 0.1, 40000, "room on the raft"),
        b.pause(k % few ? 250 : 0),
        dash(b, f1.x - 1.3 - k * 1.55),
      );
    }),
  );
  const half = Math.ceil(p.n / 2);
  const crew = inOrder(p.bots, 1);
  p.play(
    ...crew.map((b, k) => {
      const seat = k % half;
      return seq(
        b.wait(() => k < half || crew[k - half].x > f2.x - 1, 40000, "the first boat to be gone"),
        dash(b, f1.x - 1.3 - seat * 1.55),
        b.wait(() => !parked(p, 0), 15000, "the ferry to leave"),
        b.wait(() => parked(p, 0), 15000, "the ferry"),
        dash(b, f1.x + f1.w - 0.9 - seat * 1.52, [], false),
        b.wait(near(p, 0, 8), 15000, "the other side"),
        dash(b, f2.x + f2.w - 0.9 - seat * 1.52, [edge(f1) + 8 - 0.4]),
        b.wait(near(p, 1, 8), 15000, "the far pier"),
        dash(b, qc.x + p.n * 1.6 + 1.5 - k * 1.6),
      );
    }),
  );
  assert.ok(L.key && qa);
  const kx = L.key.x + 0.5;
  const m = Math.min(4, p.n);
  const team = inOrder(p.bots, 1);
  const on = [big.x - 0.3];
  if (p.n === 1) p.play(seq(dash(team[0], big.x - 1.5), dash(team[0], kx, on), team[0].jump()));
  else {
    p.play(...team.map((b, k) => later(b, k * 600, k < Math.min(m, 3) ? dash(b, kx - k * 1.6, on) : dash(b, big.x - 1 - (k - 3) * 1.6))));
    for (let k = 1; k < m; k++) {
      if (k === 3) p.play(dash(team[k], big.x + 1.2, on));
      board(p, team[k], team[k - 1]);
    }
    p.play(team[m - 1].jump());
  }
  p.idle(400 + p.lag);
  assert.ok(holder(p), "somebody has the key");
  p.play(...p.bots.map((b, k) => later(b, 300 + k * 200, dash(b, up.x - 1.2))));
  const sorted = inOrder(p.bots, 1);
  p.play(
    ...sorted.map((b, k) =>
      seq(
        b.wait(() => !parked(p, 2), 15000, "the lift to leave"),
        b.wait(() => parked(p, 2), 15000, "the lift"),
        later(b, k * 60, dash(b, up.x + up.w - 1 - k * 1.6, [up.x - 1, up.x - 0.2])),
        b.wait(near(p, 2, 0, T - up.y), 15000, "the top"),
      ),
    ),
  );
  const sky = inOrder(p.bots, -1);
  p.play(...sky.map((b, k) => later(b, k * 60, dash(b, cab.x + cab.w + 1.3 + k * 1.6))));
  const seats = inOrder(p.bots, -1);
  p.play(
    ...seats.map((b, k) =>
      seq(
        b.wait(() => !parked(p, 3), 25000, "the cable car to leave"),
        b.wait(() => parked(p, 3), 25000, "the cable car"),
        dash(b, cab.x + 1.2 + k * 1.7, [], false),
        b.wait(near(p, 3, cab.path[2][0]), 15000, "the door"),
      ),
    ),
  );
  const boss = holder(p);
  assert.ok(boss);
  p.play(...[...inOrder(p.bots, -1).filter((b) => b !== boss), boss].map((b, k) => later(b, k * 60, dash(b, doorX(L) + 2.4 + k * 1.6))));
  home(p);
};

function* hush(b: Bot, x: number, ms = 30000): Moves {
  yield* dash(b, x, [], false, ms);
}

const quiet: Solution = (p) => {
  const L = p.level;
  const [za, zb, zc] = L.naps;
  const [crate] = p.all("crate");
  const [spec] = L.crates;
  const [s1, s2] = L.springs;
  const [fence] = L.gates;
  const [plate] = L.plates;
  const roof = zc.y;
  p.each((b) => shove(b, 1, () => crate.y > spec.y + spec.h + 1, "the crate to fall"));
  p.play(p.bots[0].wait(() => crate.st === 0, 3000, "the crate to land"));
  file(p, p.bots, 1, 260, (b, k) => seq(hush(b, edge(za) + 1.2), dash(b, zb.x - 1.3 - k * 1.6)));
  if (p.n === 1) {
    const [a] = p.bots;
    p.play(
      seq(
        dash(a, L.movers[0].x - 1.2),
        a.wait(() => !parked(p, 0), 15000, "the board to leave"),
        a.wait(() => parked(p, 0), 15000, "the board"),
        a.hop(L.movers[0].x + 1.5),
        a.wait(near(p, 0, 15.5), 15000, "the far side of the fence"),
        dash(a, s1.x - 1.5),
      ),
    );
  } else {
    const need = plate.need;
    const line = inOrder(p.bots, 1);
    const carriers = line.slice(0, need);
    const riders = line.slice(need, need * 2);
    for (const [i, r] of riders.entries()) board(p, r, carriers[i]);
    p.play(
      ...carriers.map((b, i) => later(b, i * 500, hush(b, fence.x - 0.9 - i * 1.6))),
      ...riders.map((r, i) => seq(r.wait(() => carriers[0].x > fence.x - 1.3, 20000, "the fence"), later(r, 400 + i * 100, hush(r, plate.x + plate.w - 1 - i * 1.5)))),
    );
    const others = inOrder(p.bots.filter((b) => !riders.includes(b)), 1);
    p.play(...others.map((b, k) => later(b, 500 + k * 300, dash(b, s1.x - 1.5 - k * 1.6, [], (x) => x > edge(zb) + 0.8 && x < edge(plate) + 0.5))));
  }
  const high = s2.y + 0.5;
  const m = Math.min(3, p.n);
  const foot = edge(zc) + 2.3;
  const spots = p.n === 1 ? [L.movers[1].x + 4] : m === 3 ? [foot, foot + 2, foot + 4.8] : [foot, foot + 2];
  file(p, p.bots, 1, 1000, (b, k) => seq(bounce(b, s1, high, s2.x - 0.9), bounce(b, s2, roof, spots[k] ?? foot + 6.5 + (k - 3) * 1.65)));
  const calm = (x: number) => x > edge(zc) + 1 || x < zc.x - 1;
  if (p.n === 1) {
    const [a] = p.bots;
    p.play(
      seq(
        a.wait(() => !parked(p, 1), 15000, "the board to leave"),
        a.wait(() => parked(p, 1), 15000, "the board"),
        a.hop(L.movers[1].x + 1.5),
        a.wait(near(p, 1, -20), 15000, "the far side of the cat"),
      ),
    );
  } else {
    const line = inOrder(p.bots, -1);
    const tower = line.slice(0, m);
    board(p, tower[1], tower[0]);
    if (m === 3) {
      p.play(dash(tower[2], foot + 2.4));
      board(p, tower[2], tower[1]);
    }
    p.play(hush(tower[0], zc.x - 1.5));
    p.idle(p.lag);
    assert.equal(holder(p), tower[m - 1], "the top dog took the key over the cat");
    const out = [...tower].reverse();
    p.play(...out.map((b, k) => later(b, k * 500, dash(b, doorX(L) + 2.4 + (m - 1 - k) * 1.6, [], calm))), ...line.slice(m).map((b, k) => later(b, 900 + k * 300, dash(b, doorX(L) + 2.4 + (m + k) * 1.6, [], calm, 14000))));
  }
  home(p, [], calm);
};

const panOf = (p: Pack, i: number, s: number): Ent => {
  const pan = p.all("pan").find((e) => e.i === i && e.s === s);
  assert.ok(pan);
  return pan;
};
const lifted = (p: Pack, i: number, s = 1, by = 0.05) => () => panOf(p, i, s).y < p.level.scales[i].y - p.level.scales[i].reach + by;
const sunk = (p: Pack, i: number, s = 1, by = 0.05) => () => panOf(p, i, s).y > p.level.scales[i].y + p.level.scales[i].reach - by;

const weigh: Solution = (p) => {
  const L = p.level;
  const one = L.scales[0];
  const two = L.scales[1];
  const end = L.scales.length - 1;
  const big = L.scales[end];
  const [hold, free] = L.plates;
  const [, bank] = L.solids;
  const cliffs = L.solids.filter((s) => s.ground && s.y < L.solids[0].y);
  const cliff = cliffs[end - 2];
  const n = p.n;
  const light = Math.max(1, Math.floor((n - 1) / 2));
  const line = inOrder(p.bots, 1);
  const queue = (k: number) => two.a.x - 1.2 - k * 1.7;
  if (n < 3) {
    const [b, a] = line;
    p.play(b.wait(lifted(p, 0), 6000, "the pan to rise"));
    if (a) p.play(dash(a, one.a.x + 1.5));
    p.play(dash(b, hold.x + 1, [edge(bank) - 0.2]));
    if (a) p.play(dash(a, free.x + 1.2, [], false));
    p.play(...inOrder(p.bots, 1).map((d, k) => later(d, k * 200, dash(d, queue(k), [], (x) => x < hold.x))));
    if (a) p.play(dash(a, queue(n - 1)));
  } else {
    const ups = line.slice(0, light);
    const downs = line.slice(light).reverse();
    p.play(...ups.map((b, k) => later(b, k * 250, dash(b, edge(one.b) - 0.9 - k * 1.5))));
    p.play(...downs.map((b, k) => later(b, k * 300, dash(b, one.a.x + 0.9 + k * 1.5, [bank.x + 0.4]))));
    p.play(line[0].wait(lifted(p, 0), 6000, "the light pan to rise"));
    p.play(...ups.map((b, k) => later(b, k * 400, dash(b, edge(hold) - 0.9 - k * 1.5))));
    const low = inOrder(downs, 1);
    const last = low[low.length - 1];
    p.play(...low.map((b, k) => later(b, k * 200, dash(b, b === last ? free.x + 1.5 : queue(k), [], (x) => x > hold.x + 3))));
    p.play(...inOrder(ups, 1).map((b, k) => later(b, k * 200, dash(b, queue(low.length - 1 + k), [], (x) => x > edge(free) + 0.5))));
    p.play(dash(last, queue(n - 1)));
  }
  for (let i = 1; i < end; i++) {
    const step = L.scales[i];
    const land = cliffs[i - 1];
    const pack = inOrder(p.bots, 1);
    const post = pack.length > 1 ? pack[0] : null;
    if (post) p.play(dash(post, step.a.x + 1.1, [], false));
    const rest = pack.slice(post ? 1 : 0);
    const seat = (k: number) => edge(land) - (land === cliff && n < 3 ? 4.2 : 1.2) - k * 1.7;
    const over = (b: Bot, k: number) => seq(dash(b, step.b.x + 1.8, [step.a.x - 0.8]), dash(b, seat(k), [edge(step.b) - 0.5]));
    p.play(
      ...rest.map((b, k) =>
        seq(
          b.wait(() => k === 0 || (rest[k - 1].y < land.y + 0.1 && rest[k - 1].x > edge(step.b) + 1), 40000, "the pan to be free"),
          dash(b, step.a.x - 1.2),
          over(b, k),
        ),
      ),
    );
    if (post) p.play(seq(dash(post, step.a.x - 2.4), post.wait(lifted(p, i), 6000, "the pan to rise"), dash(post, step.a.x - 1.2), over(post, rest.length)));
  }
  assert.ok(L.key);
  const kx = L.key.x + 0.5;
  const crew = inOrder(p.bots, 1);
  if (n < 3) {
    const [a, b] = crew;
    const [, , jet] = L.springs;
    if (b) p.play(seq(dash(b, edge(big.b) - 0.5, [], (x) => x < jet.x - 1), dash(b, big.a.x + 1.5)));
    p.play(seq(bounce(a, jet, big.y - big.reach, kx - 0.2), a.jump()));
    p.idle(300 + p.lag);
    assert.ok(holder(p), "somebody has the key");
  } else {
    const heroes = crew.slice(0, n > 4 ? 2 : 1);
    const heavy = crew.slice(heroes.length);
    p.play(...heroes.map((b, k) => later(b, k * 700, dash(b, kx - 0.2 - k * 1.6, [edge(cliff) - 0.3]))));
    if (heroes.length > 1) board(p, heroes[1], heroes[0]);
    p.play(heroes[0].wait(sunk(p, end, 0), 12000, "the hero pan to be down"));
    p.play(...heavy.map((b, k) => later(b, k * 200, dash(b, edge(big.b) - 0.9 - k * 1.5, [edge(cliff) - 0.3]))));
    p.play(heavy[0].wait(lifted(p, end, 0), 12000, "the big swing"));
    p.idle(150 + p.lag * 2);
    p.play(heroes[heroes.length - 1].jump());
    p.idle(300 + p.lag);
    assert.ok(holder(p), "somebody has the key");
    p.play(...heavy.map((b, k) => later(b, k * 150, dash(b, doorX(L) - 2.6 - k * 1.6))));
    p.play(heroes[0].wait(sunk(p, end, 0), 9000, "the way down"));
  }
  home(p);
};

function* soar(b: Bot, vent: number, x: number, y: number, over: number, floor: number, hover = NaN): Moves {
  const at = b.pack.level.vents[vent].x;
  let out = false;
  let lost = 0;
  let still = 0;
  let last = b.x;
  for (let ms = 40000; ; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got to ${x} in a bubble, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const inside = Number(b.me.fields.bb) > 0;
    if (inside && b.y < y) out = true;
    const riding = !inside && !out && b.y > floor + 3 && b.pack.bots.some((o) => o.e.id === b.e.parent);
    const goal = out ? x : inside && hover ? hover : riding ? at + 4 * (b.i % 2 ? 1 : -1) : at;
    const off = goal - b.x;
    b.move(Math.abs(off) < 0.25 ? 0 : off > 0 ? 1 : -1);
    still = inside || !b.ground || Math.abs(off) < 0.5 || Math.abs(b.x - last) > 0.02 ? 0 : still + 1;
    last = b.x;
    b.press(still > 12 || (out && inside && Math.abs(off) < 0.6));
    if (out && !inside && b.ground) {
      if (b.y < floor + 0.1 && (b.x - over) * (x - over) > 0) break;
      if (b.y > floor + 0.1 && ++lost > 20) out = false;
    } else lost = 0;
    yield;
  }
  b.press(false);
  b.move(0);
}

function* grab(b: Bot): Moves {
  const { key } = b.pack.level;
  assert.ok(key);
  yield* b.wait(() => b.x < key.x + 1.6, 40000, "the key to come near");
  b.move(-0.6);
  yield* b.jump();
  b.move(0);
}

const bubbles: Solution = (p) => {
  const L = p.level;
  const n = p.n;
  const [beach, cliff] = L.solids;
  const shelf = L.solids.filter((s) => s.ground)[3];
  const top = L.solids.filter((s) => s.ground)[4];
  const [isle] = L.solids.filter((s) => !s.ground);
  const pipes = n > 4 ? 3 : 2;
  const pipe = pipes + 2;
  file(p, p.bots, 1, 700, (b, k) => seq(soar(b, k % pipes, edge(cliff) - 1.2 - k * 1.6, beach.y - 0.5, cliff.x - 0.9, cliff.y), amble(b, edge(cliff) - 1.2 - k * 1.6)));
  file(p, p.bots, 1, 700, (b, k) => seq(soar(b, pipes + 1 - (k % 2), shelf.x + 3, cliff.y - (k % 2 ? 2 : 5.6), shelf.x - 0.9, shelf.y), dash(b, top.x + 6 + (n - 1 - k) * 1.7)));
  if (n === 1) {
    const [a] = p.bots;
    const [plank] = L.solids.filter((s) => s.plank);
    p.play(seq(dash(a, top.x + 6), soar(a, pipe, plank.x + 2.6, top.y - 0.5, edge(plank) + 0.5, plank.y), soar(a, pipe + 1, edge(isle) - 2, plank.y - 2, edge(isle), isle.y)));
  } else {
    lineUp(p, 1, (k) => top.x + 8 + (n - 1 - k) * 2.2, top.y);
    const line = inOrder(p.bots, -1);
    const teams: Bot[][] = [];
    for (let k = 0; k + 1 < n; k += 2) teams.push([line[k], line[k + 1]]);
    if (n % 2) teams[teams.length - 1].push(line[n - 1]);
    for (const [lead, ...riders] of teams) for (const [k, r] of riders.entries()) board(p, r, k ? riders[k - 1] : lead);
    const vent = L.vents[pipe];
    const clear = () => {
      const { data, tick } = p.t.game.world;
      const age = (clockOf(data, tick) / 60 + vent.at * vent.period) % vent.period;
      return n % 2 ? age > 2 && age < 2.2 : age > 1.3 && age < 1.9;
    };
    p.play(
      ...teams.map(([lead], k) => seq(lead.wait(() => k === 0 || teams[k - 1][0].x < vent.x - 3, 40000, "the vent"), dash(lead, vent.x + 3, [], false), lead.wait(clear, 9000, "the right moment"), soar(lead, pipe, edge(isle) - 1.5 - k * 2.2, top.y - 0.8, edge(isle), isle.y))),
      ...(n === 3 ? [grab(teams[0][2])] : []),
    );
    p.idle(600);
  }
  assert.ok(holder(p), "the key came along");
  home(p);
};

const flood: Solution = (p) => {
  const L = p.level;
  const n = p.n;
  const planks = L.solids.filter((s) => s.plank);
  const f1 = planks[0];
  const f2 = planks.find((s) => s.y < f1.y && s.x > 4);
  const [a, b] = L.movers;
  const deck = planks[planks.length - 1];
  const pipes = L.vents.length - 1;
  const nest = edge(b) + 0.4;
  assert.ok(f2);
  file(p, p.bots, 1, 500, (d, k) => seq(soar(d, k % pipes, edge(f1) - 1.5 - (k % 3) * 1.6, f1.y - 0.3, edge(f1) + 0.9, f1.y, edge(f1) + 1), amble(d, n === 1 ? 17 : f2.x + 3 + k * 1.75)));
  if (n === 1) {
    const [me] = p.bots;
    const [crate] = p.all("crate");
    p.play(seq(dash(me, 15.7), shove(me, -1, () => crate.x < 0.1, "the crate at the wall"), me.hop(1.7), me.hop(f2.x + 0.9)));
  } else {
    lineUp(p, -1, (k) => f2.x + 3 + k * 1.75, f1.y);
    const line = inOrder(p.bots, -1);
    const [climber, base] = line;
    p.play(dash(climber, 6.15, [], false), later(base, 500, dash(base, f2.x - 0.85, [], false)));
    board(p, climber, base);
    p.play(climber.hop(f2.x + 1));
    const [hold] = L.plates;
    p.play(dash(climber, edge(hold) - 1));
    const [spring] = L.springs;
    const rest = inOrder(p.bots.filter((d) => d !== climber), -1);
    p.play(...rest.map((d, k) => later(d, k * 900, seq(bounce(d, spring, f2.y, 4.4, 0.1), dash(d, a.x - 1.2 - k * 1.55, [5])))));
  }
  const half = Math.ceil(n / 2);
  const crew = inOrder(p.bots, 1);
  const hero = crew[n === 1 ? 0 : half];
  p.play(
    ...crew.map((d, k) => {
      const seat = k % half;
      return seq(
        d.wait(() => k < half || crew[k - half].x > b.x - 1, 40000, "the first lift to be gone"),
        dash(d, a.x - 1.2 - seat * 1.55),
        d.wait(() => !parked(p, 0), 15000, "the lift to leave"),
        d.wait(() => parked(p, 0), 15000, "the lift"),
        dash(d, edge(a) - 0.9 - seat * 1.52, [], false),
        d.wait(near(p, 0, 0, -7.5), 15000, "the middle"),
        dash(d, edge(b) - 0.9 - seat * 1.52, [edge(a) - 0.3]),
        d.wait(() => parked(p, 1), 15000, "the upper floor"),
        n === 1 || d === hero ? dash(d, nest + 2.5, [edge(b) - 0.2]) : dash(d, 6 + k * 1.6, [b.x + 0.2]),
      );
    }),
  );
  if (n > 1) {
    const [, spring] = L.springs;
    const [, , hatch] = L.plates;
    const rest = inOrder(p.bots.filter((d) => d !== hero), -1);
    p.play(...rest.map((d, k) => later(d, k * 900, seq(bounce(d, spring, deck.y, 5, 0.1), dash(d, edge(hatch) - 1 - k * 1.55)))));
  }
  p.play(soar(hero, pipes, nest + 4.5, deck.y - 0.4, edge(deck) + 0.9, deck.y));
  assert.equal(holder(p), hero, "the last one up brings the key");
  home(p);
};

const tale: [string, Solution][] = [["Ferry Ride", boats], ["Shh, Cat Nap", quiet], ["Tip the Scales", weigh], ["Bubble Trouble", bubbles], ["High Tide", flood]];

describe("Puddle Pier", () => {
  for (const [part, [name, solution]] of tale.entries()) {
    const lv = startOf("pier") + part;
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

  const FIRST = startOf("pier");
  const put = (p: Pack, b: Bot, x: number, y: number) => p.t.game.world.set(b.e, { x, y, parent: null, vx: 0, vy: 0 });
  const open = (part: number, n: number) => new Pack(park(n, { lv: FIRST + part }), n);

  it("Bubble Trouble is cleared by 1 at 500 ms", () => void clears(FIRST + 3, 1, bubbles, { lag: 500, jitter: 40 }));

  it("sinks the first raft too deep for the pier when two are on it", () => {
    const p = open(0, 4);
    const [punt] = p.level.rafts;
    const [a, b] = p.bots;
    const Q = p.level.movers[0].y;
    put(p, a, edge(punt) - 0.8, punt.y);
    put(p, b, edge(punt) - 0.8, punt.y - DOG_H);
    p.idle(2200);
    assert.ok(a.y > punt.y + 1, "the raft holds two");
    p.play(a.hop(edge(punt) + 2));
    assert.ok(a.y > Q + 1, "it made it up from the sunken raft");
  });

  it("wakes the cat with one hop and lets nobody through the fence alone", () => {
    const p = open(1, 4);
    const [a, b] = p.bots;
    const [, nap] = p.level.naps;
    const [fence] = p.level.gates;
    put(p, a, fence.x - 3, nap.y);
    p.idle(200);
    assert.throws(() => p.play(dash(a, edge(fence) + 1, [], false, 3000)), /never got to/);
    assert.equal(p.deaths, 0);
    put(p, b, nap.x + 2, nap.y);
    p.idle(200);
    p.play(b.jump());
    p.idle(1500);
    assert.ok(p.deaths > 0, "the cat slept on");
  });

  it("lifts nobody to the attic without a heavier side", () => {
    const p = open(2, 4);
    const [a] = p.bots;
    const [one] = p.level.scales;
    const [hold] = p.level.plates;
    put(p, a, one.b.x - 1, one.y);
    p.idle(200);
    assert.throws(() => p.play(dash(a, hold.x + 1, [one.b.x - 0.2], true, 6000)), /never got to/);
  });

  it("carries a lone bubble too high for the last crossing", () => {
    const p = open(3, 4);
    const [a] = p.bots;
    const clam = p.level.vents[p.level.vents.length - 1];
    const isle = p.level.solids.find((s) => !s.ground);
    assert.ok(isle);
    put(p, a, clam.x + 1.5, clam.y - 1.7);
    let far = clam.x;
    let on = false;
    p.frames.push(() => {
      far = Math.min(far, a.x);
      if (a.ground && a.y < isle.y + 0.1 && a.x < edge(isle) + 1) on = true;
    });
    p.play(
      (function* (): Moves {
        while (!a.me.fields.bb) {
          a.move(Math.abs(a.x - clam.x) < 0.3 ? 0 : clam.x > a.x ? 1 : -1);
          yield;
        }
        a.move(-1);
        yield* a.pause(7000);
        a.move(0);
      })(),
    );
    assert.ok(far < clam.x - 15 && !on, `it came as far as ${far.toFixed(1)}`);
  });

  it("keeps the last spring shut until somebody stays behind", () => {
    const p = open(4, 4);
    const [a, b] = p.bots;
    const [, stay] = p.level.plates;
    const [, door] = p.level.gates;
    const floor = stay.y + 0.25;
    put(p, a, edge(door) + 1, floor);
    p.idle(200);
    const left = function* (): Moves {
      a.move(-1);
      yield* a.pause(600);
      a.move(0);
    };
    p.play(left());
    assert.ok(a.x > edge(door), "it walked through the gate");
    put(p, b, stay.x + 1.5, floor);
    p.idle(600);
    p.play(left());
    assert.ok(a.x < door.x, "the gate stayed shut");
  });
});
