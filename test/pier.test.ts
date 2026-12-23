import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, startOf } from "../client/levels.js";
import { clockOf, gatesOpen, pathAt } from "../client/world.js";
import { clears, dogOf, noErrors, Pack, park, type Bot, type Ent, type Moves } from "./play.js";

afterEach(noErrors);

const FIRST = startOf("pier");
const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];

const thing = (p: Pack, kind: string, i: number, s?: number): Ent => {
  const e = p.all(kind).find((o) => o.i === i && (s === undefined || o.s === s));
  assert.ok(e, `${kind} ${i}`);
  return e;
};

const spot = { x: 0, y: 0 };

function ferry(p: Pack, i: number, later = 0): { x: number; y: number } {
  const { data, tick } = p.t.game.world;
  return pathAt(p.level.movers[i], clockOf(data, tick) + later, spot);
}

const right = (bots: Bot[]) => [...bots].sort((a, b) => b.x - a.x);

const queue = (bots: Bot[]) => {
  const base = (b: Bot): number => {
    const under = bots.find((o) => o.e.id === b.e.parent);
    return under ? base(under) : b.x;
  };
  return [...bots].sort((a, b) => base(b) - base(a) || a.y - b.y);
};

function seen(p: Pack, b: Bot, who: Bot): number {
  return p.t.client(b.sid).world.entities.find((e) => e.kind === "dog" && e.owner === who.sid)?.x ?? who.x;
}

function follow(p: Pack, bots: Bot[], move: (b: Bot, k: number) => Moves, gap = 4.5): Moves[] {
  const left = new Set(bots);
  const there = new Set<Bot>();
  let last: Bot | null = null;
  const clear = (b: Bot) => {
    if (!last || there.has(last)) return true;
    const x = seen(p, b, last);
    return x - b.x > gap || x < b.x;
  };
  return bots.map(function* (b): Moves {
    yield* b.wait(() => queue([...left])[0] === b && clear(b), 60000, "its turn");
    const k = bots.length - left.size;
    left.delete(b);
    last = b;
    yield* move(b, k);
    there.add(b);
  });
}

function* dash(b: Bot, goal: number | (() => number), edges: number[] = [], ms = 15000, slop = 0.3, give = 0): Moves {
  const to = typeof goal === "number" ? () => goal : goal;
  let from = NaN;
  let spot = b.x;
  let blocked = 0;
  for (let left = ms; Math.abs(b.x - to()) > slop || !b.ground; left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} never got to ${to().toFixed(2)}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const dir = Math.abs(b.x - to()) <= slop / 2 ? 0 : b.x < to() ? 1 : -1;
    blocked = b.ground && Math.abs(b.x - spot) < 0.3 ? blocked + 1 : 0;
    if (!blocked) spot = b.x;
    if (blocked > 60 && Math.abs(b.x - to()) < give) break;
    b.move(dir);
    if (b.ground && Number.isNaN(from)) {
      const e = edges.find((v) => (v - b.x) * dir <= 0 && (v - b.x) * dir > -1.3);
      if (e !== undefined) {
        b.press(true);
        from = e;
      }
    } else if (!Number.isNaN(from) && Math.abs(b.x - from) > 1.4) {
      b.press(false);
      from = NaN;
    }
    yield;
  }
  b.press(false);
  b.move(0);
  yield* b.pause(64);
}

function* chain(...moves: Moves[]): Moves {
  for (const m of moves) yield* m;
}

const edge = (o: { x: number; w: number }) => o.x + o.w;

const holder = (p: Pack) => p.bots.find((b) => p.all("key")[0]?.parent === b.e.id);

function aboard(p: Pack, i: number, b: Bot, seat: number, edges: number[] = []): Moves {
  return dash(b, () => ferry(p, i).x + seat, edges);
}

function* docks(p: Pack, i: number, x: number, fresh = true, near = 0.05): Moves {
  const at = p.level.movers[i].x + x;
  const [b] = p.bots;
  if (fresh) yield* b.wait(() => Math.abs(ferry(p, i).x - at) > near + 0.5, 20000, "the ferry to leave");
  yield* b.wait(() => Math.abs(ferry(p, i).x - at) < near, 20000, "the ferry");
}

function* crowd(b: Bot, x: number, edges: number[] = [], patience = 40, ms = 12000): Moves {
  let spot = b.x;
  let held = 0;
  const dir = b.x < x ? 1 : -1;
  for (let t = 0, still = 0; (x - b.x) * dir > 0.1; t += 16) {
    if (t > ms) throw new Error(`${b.sid} never got near ${x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    still = b.ground && Math.abs(b.x - spot) < 0.3 ? still + 1 : 0;
    if (!still) spot = b.x;
    if (still > patience) break;
    held = b.ground ? (edges.some((v) => (v - b.x) * dir <= 0 && (v - b.x) * dir > -1.3) ? 22 : 0) : held - 1;
    b.press(held > 0);
    yield;
  }
  b.press(false);
  b.move(0);
  yield* b.pause(80);
}

function rides(p: Pack, b: Bot, i: number): boolean {
  let e: Ent | null | undefined = b.e;
  while (e && e.kind === "dog" && e.parent !== null) e = p.t.game.world.get(e.parent);
  return e?.kind === "lift" && e.i === i;
}

const mounted = (p: Pack, b: Bot) => p.t.game.world.get(b.e.parent ?? -1)?.kind === "dog";

function* down(p: Pack, b: Bot): Moves {
  for (let ms = 0; mounted(p, b) || !b.ground; ms += 16) {
    if (ms > 6000) throw new Error(`${b.sid} never got off its friend, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(mounted(p, b) ? -1 : 0);
    yield;
  }
  b.move(0);
}

function* board(p: Pack, i: number, b: Bot, edges: number[] = [], from = -1): Moves {
  const { w, period } = p.level.movers[i];
  const ends = () => (from < 0 ? edges : [ferry(p, from).x + p.level.movers[from].w]);
  let last = b.x - ferry(p, i).x;
  let held = 0;
  let leapt = false;
  for (let ms = 0, still = 0; ; ms += 16) {
    if (ms > period * 4000) throw new Error(`${b.sid} missed boat ${i} at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const x = b.x - ferry(p, i).x;
    const carried = mounted(p, b) ? 1.5 : 0;
    const there = x >= w - 0.1 - carried;
    const shore = Math.max(...ends());
    const water = Math.max(ferry(p, i).x, ferry(p, i, 45).x) - shore;
    const rise = b.y - Math.min(ferry(p, i).y, ferry(p, i, 45).y);
    const brink = ends().some((v) => b.x < v + 0.7 && b.x > v - 4);
    const wait = b.ground && shore > 0 && !rides(p, b, i) && b.x > shore - 4 && (water > 3.2 || rise > 2);
    still = !wait && Math.abs(x - last) < 0.3 ? still + 1 : 0;
    if (!still) last = x;
    leapt = !b.ground && (leapt || held > 0);
    b.move(there || wait || (!b.ground && !leapt) ? 0 : 1);
    if (b.ground && (there || (still > 14 && x > 0.2 && rides(p, b, i)))) break;
    held = b.ground && !wait ? (ends().some((v) => b.x >= v - carried && b.x < v + 1.3) || (still > 14 && !brink) ? 22 : 0) : held - 1;
    b.press(held > 0);
    yield;
  }
  b.press(false);
  b.move(0);
  yield;
}

function* ashore(p: Pack, i: number, b: Bot, land: number): Moves {
  const { w, period } = p.level.movers[i];
  let last = b.x;
  let held = 0;
  for (let ms = 0, still = 0, blocked = 0; rides(p, b, i) || !b.ground || (b.x < land && still < 40); ms += 16) {
    if (ms > period * 4000) throw new Error(`${b.sid} never got ashore, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    still = !rides(p, b, i) && Math.abs(b.x - last) < 0.02 ? still + 1 : 0;
    const docked = ferry(p, i).x + w > land - 1.3;
    blocked = docked && b.ground && Math.abs(b.x - last) < 0.02 ? blocked + 1 : 0;
    b.move(rides(p, b, i) && !docked ? 0 : 1);
    held = blocked > 20 ? 22 : held - 1;
    b.press(held > 0);
    last = b.x;
    yield;
  }
  b.press(false);
}

function* still(b: Bot): Moves {
  let last = b.x;
  for (let calm = 0; calm < 25; calm++) {
    yield;
    if (Math.abs(b.x - last) > 0.01) calm = 0;
    last = b.x;
  }
}

function stack(p: Pack, bots: Bot[], x: number): Bot {
  const line = [...bots].sort((a, b) => a.x - b.x);
  const top = line[0];
  for (let k = 1; k < line.length; k++) {
    const under = line[k];
    const foot = line[k - 1];
    if (Math.abs(foot.x - under.x) > 2.6) p.play(crowd(foot, under.x + (foot.x < under.x ? -1 : 1) * (DOG_W + 0.4)));
    for (let tries = 0; foot.e.parent !== under.e.id; tries++) {
      assert.ok(tries < 4, `${foot.sid} at ${foot.x.toFixed(2)} never got on ${under.sid} at ${under.x.toFixed(2)}`);
      if (foot.y > under.y - 1) p.play(crowd(foot, under.x + (foot.x < under.x ? -1 : 1) * (DOG_W + 0.4)));
      p.play(foot.hop(under.x));
      p.idle(100);
    }
    p.play(dash(foot, () => under.x, [], 3000, 0.12));
  }
  const base = line[line.length - 1];
  p.play(dash(base, x + base.x - top.x, [], 8000, 0.2, DOG_W / 2));
  p.play(still(top));
  return top;
}

function unstack(p: Pack, bots: Bot[], left: number, end: number): void {
  const line = [...bots].sort((a, b) => a.y - b.y);
  p.play(dash(line[line.length - 1], end));
  for (const [k, b] of line.slice(0, -1).entries()) p.play(dash(b, left + k * 1.7));
}

function finish(p: Pack, edges: number[] = [], gap = 250, before?: (b: Bot) => Moves): void {
  const { door } = p.level;
  assert.ok(door);
  const lead = holder(p);
  assert.ok(lead, "somebody has the key");
  const x = door.x + door.w / 2;
  const line = [lead, ...p.bots.filter((b) => b !== lead).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))];
  const open = () => Boolean(p.all("door")[0].op);
  p.play(
    ...line.map((b, k) =>
      (function* () {
        yield* b.pause(k * gap);
        if (before) yield* before(b);
        let last = b.x;
        let held = 0;
        for (let ms = 0, still = 0; !b.home; ms += 16) {
          if (ms > 25000) throw new Error(`${b.sid} never got in, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
          const dir = b.x < x ? 1 : -1;
          const near = Math.abs(b.x - x) < (b === lead || open() ? 0.25 : Math.min(9.5, 1.4 + k * 1.6));
          still = !near && Math.abs(b.x - last) < 0.02 ? still + 1 : 0;
          last = b.x;
          b.move(near ? 0 : dir);
          held = b.ground ? (edges.some((v) => (v - b.x) * dir <= 0 && (v - b.x) * dir > -1.3) || (still > 10 && (b === lead || open())) ? 22 : 0) : held - 1;
          b.press(held > 0);
          yield;
        }
        b.move(0);
        b.press(false);
      })(),
    ),
  );
}

function put(p: Pack, b: Bot, x: number, y: number): void {
  p.t.game.world.set(b.e, { parent: null, pp: 0, x, y, vx: 0, vy: 0 });
}

function pile(p: Pack, dogs: number, x: number, y: number): Bot {
  for (let k = 0; k < dogs; k++) put(p, p.bots[k], x, y - k * DOG_H);
  p.idle(200);
  return p.bots[dogs - 1];
}

function ownScreens(p: Pack): void {
  for (const b of p.bots) {
    const { world } = p.t.client(b.sid);
    const mine = () => world.mine!;
    Object.defineProperties(b, {
      e: { get: () => ({ ...dogOf(p.t, b.sid), ...mine().fields, parent: mine().parent, gr: ![2, 3].includes(mine().fields.a) }) },
      x: { get: () => mine().x },
      y: { get: () => mine().y },
    });
  }
}

function scene(lv: number, n: number, check: (p: Pack) => void): void {
  check(new Pack(park(n, { lv }), n));
}

const packs = COUNTS.slice(1);

function* back(b: Bot, floor: number, y: number, lip = -9): Moves {
  let last = b.x;
  let held = 0;
  for (let ms = 0, still = 0; !b.ground || b.y > y + 0.1 || b.x < lip; ms += 16) {
    if (ms > 40000) throw new Error(`${b.sid} never got back out, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    still = b.ground && Math.abs(b.x - last) < 0.02 ? still + 1 : 0;
    last = b.x;
    const up = b.y < floor - 0.1;
    b.move(up ? 1 : -1);
    held = held > 0 ? held - 1 : up && b.ground && (still > 10 || Math.abs(b.x - lip) < 0.4) ? 22 : 0;
    b.press(held > 1);
    yield;
  }
  b.press(false);
  b.move(1);
  yield* b.pause(lip > 0 ? 1400 : 700);
  b.move(0);
}

function* past(b: Bot, x: number): Moves {
  const dir = b.x < x ? 1 : -1;
  for (let ms = 0; (x - b.x) * dir > 0; ms += 16) {
    if (ms > 6000) throw new Error(`${b.sid} never got past, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(dir);
    b.press(ms % 800 > 160 && ms % 800 < 560);
    yield;
  }
  b.press(false);
  b.move(0);
}

describe("2-1 Ferry Ride", () => {
  function solve(p: Pack) {
    const { rafts, movers, solids, water, key } = p.level;
    const [d, a, b, r] = rafts;
    const [f1, f2] = movers;
    const isle = solids[1];
    const first = queue(p.bots);
    const front = Math.floor(p.n / 2);
    const hops = [14, edge(d), edge(a), edge(b)];
    if (p.n === 1) {
      p.play(dash(first[0], d.x + d.w / 2, hops));
      p.play(docks(p, 0, 0));
      p.play(aboard(p, 0, first[0], f1.w / 2, hops));
    } else {
      p.play(...follow(p, first, (bot, k) => crowd(bot, edge(k < front ? b : a) - 0.8, hops)));
      p.play(docks(p, 0, 0, true, 2));
      p.play(...follow(p, queue(p.bots), (bot) => board(p, 0, bot, hops), 3));
    }
    p.play(docks(p, 0, 12, false));
    p.play(...follow(p, queue(p.bots), (bot) => chain(ashore(p, 0, bot, isle.x), crowd(bot, edge(isle) - 0.6, [], 80)), 2));
    p.play(...p.bots.map(still));
    const line = queue(p.bots);
    assert.ok(key);
    if (p.n === 1) {
      p.play(line[0].wait(() => ferry(p, 1).x > f2.x + 1));
      p.play(line[0].wait(() => ferry(p, 1).x < f2.x + 1));
      p.play(dash(line[0], key.x - 0.5, [edge(isle)]));
      p.play(line[0].hop(key.x + 0.5));
    } else {
      const tower = line.slice(0, Math.min(p.n, 4));
      p.play(...tower.map((bot, k) => chain(bot.wait(() => k === 0 || tower[k - 1].x > edge(r) - 0.8 - (k - 1) * 2), dash(bot, edge(r) - 0.3 - k * 2, [edge(isle)]))));
      const top = stack(p, tower, key.x + 0.5);
      p.play(top.jump());
      p.play(top.wait(() => Boolean(holder(p)) && top.ground, 3000, "the key"));
      unstack(p, tower, r.x + 0.3, edge(r) - 0.3);
      p.play(docks(p, 1, 0, true, 1.5));
    }
    assert.ok(holder(p), "nobody got the key");
    const crew = queue(p.bots);
    p.play(...follow(p, crew, (bot) => board(p, 1, bot, [edge(isle), edge(r)]), 3));
    p.play(docks(p, 1, 9, false));
    p.play(...follow(p, queue(p.bots), (bot) => board(p, 2, bot, [], 1), 3));
    p.play(docks(p, 2, 9, false));
    finish(p, [], 250, (bot) => ashore(p, 2, bot, edge(water[water.length - 1])));
  }

  for (const n of COUNTS) it(`clears with ${n}`, () => void clears(FIRST, n, solve));

  for (const n of COUNTS) it(`clears at 300 ms with ${n}`, () => void clears(FIRST, n, (p) => {
    ownScreens(p);
    solve(p);
  }, { lag: 300, jitter: 40 }));

  it("drowns a pack that waits on one raft", () => {
    for (const n of packs) {
      scene(FIRST, n, (p) => {
        const raft = p.level.rafts[1];
        const row = Math.floor(raft.w / DOG_W);
        p.bots.forEach((b, k) => put(p, b, raft.x + DOG_W / 2 + (k % row) * DOG_W, raft.y - Math.floor(k / row) * DOG_H));
        p.idle(4000);
        assert.match(p.last, /water/, `${n} dogs`);
      });
    }
  });

  it("hangs the key out of reach of a tower one dog short", () => {
    for (const n of packs) {
      scene(FIRST, n, (p) => {
        const { key, rafts } = p.level;
        assert.ok(key);
        const top = pile(p, Math.min(n, 4) - 1, key.x + 0.5, rafts[3].y);
        p.play(top.jump());
        p.idle(400);
        assert.equal(holder(p), undefined, `${n} dogs`);
      });
    }
  });
});

function heave(p: Pack, i: number, bots: Bot[], dir = 1): void {
  const crate = thing(p, "crate", i);
  const spec = p.level.crates[i];
  const floor = spec.y + spec.h;
  p.play(
    ...bots.map((b, k) =>
      (function* () {
        yield* b.pause(k * 60);
        b.move(dir);
        yield* b.wait(() => crate.y > floor + 1, 25000, `crate ${i} to fall, at ${crate.x.toFixed(1)}`);
        b.move(0);
        yield* b.wait(() => crate.st === 0, 3000);
      })(),
    ),
  );
}

describe("2-2 Shh, Cat Nap", () => {
  function solve(p: Pack) {
    const L = p.level;
    const [near, over] = L.solids.filter((o) => o.plank);
    const last = L.crates.length - 1;
    const load = L.crates[last];
    const [first, pit] = L.spikes;
    heave(p, 0, right(p.bots));
    p.play(...right(p.bots).map((b, k, line) => chain(b.wait(() => k === 0 || line[k - 1].x > near.x + 1), crowd(b, near.x + 13.4 - k * 1.6, [edge(first) + 4], 60))));
    if (p.n === 1) {
      heave(p, 1, p.bots);
      p.play(crowd(p.bots[0], edge(over) + 1.2));
    } else {
      const line = right(p.bots);
      const low = Math.ceil(p.n / 2);
      const fill = line.slice(0, low);
      const walk = line.slice(low);
      const lift = L.movers[0];
      p.play(p.bots[0].wait(() => ferry(p, 0).y > lift.y - 0.5));
      p.play(p.bots[0].wait(() => ferry(p, 0).y < lift.y - 1.4));
      p.play(...fill.map((b, k) => chain(b.pause(k * 150), crowd(b, over.x - 0.76))));
      const [plate] = L.plates;
      p.play(...walk.map((b, k) => chain(b.pause(k * 150), crowd(b, edge(plate) - 0.8, [], 90))));
      p.play(...right(fill).map((b, k) => chain(b.wait(() => b.y > lift.y - 0.1), b.pause(k * 200), crowd(b, load.x - 0.76))));
      p.play(...right(walk).map((b, k) => chain(b.pause(k * 150), crowd(b, load.x + 5))));
    }
    heave(p, last, right(p.bots).filter((b) => b.y > load.y + 2));
    p.play(...right(p.bots).map((b, k) => chain(b.pause(k * 150), crowd(b, edge(pit) + 2.2 + (p.n - k) * 0.3, [], 300))));
    finish(p, [], 400);
  }

  for (const n of COUNTS) it(`clears with ${n}`, () => void clears(FIRST + 1, n, solve));

  it("wakes the cat for a jump over the ditch", () => {
    for (const n of COUNTS) {
      scene(FIRST + 1, n, (p) => {
        const nap = p.level.naps[1];
        put(p, p.bots[0], nap.x + 1, nap.y);
        p.idle(200);
        p.bots[0].press(true);
        p.idle(500);
        assert.equal(p.deaths, 0, `${n} dogs: the cat gets angry first`);
        assert.ok(p.bots[0].e.wk);
        p.idle(400);
        assert.match(p.last, /cat/, `${n} dogs`);
      });
    }
  });

  it("keeps a dog off the far side while nobody fills the ditch", () => {
    for (const n of packs) {
      scene(FIRST + 1, n, (p) => {
        const nap = p.level.naps[1];
        const over = p.level.solids.filter((o) => o.plank)[1];
        const [b] = p.bots;
        put(p, b, nap.x + 1, nap.y);
        b.move(1);
        for (let ms = 0; ms < 16000; ms += 200) {
          p.idle(200);
          assert.ok(b.x < over.x + 0.75 || b.y > over.y + 0.5, `${n} dogs, at ${b.x}, ${b.y}`);
        }
        assert.ok(b.x < p.level.gates[0].x);
      });
    }
  });

  it("lets a pack stuck under the plate walk back out", () => {
    for (const n of packs) {
      scene(FIRST + 1, n, (p) => {
        const { gates, naps } = p.level;
        p.bots.forEach((b, k) => put(p, b, gates[0].x - 0.8 - k * 1.55, naps[2].y));
        p.idle(200);
        p.play(...right(p.bots).reverse().map((b, k) => chain(b.pause(k * 300), back(b, naps[2].y, naps[1].y))));
      });
    }
  });
});

function file(p: Pack, goal: (k: number) => number, edges: number[], past: number, bots = right(p.bots)): void {
  p.play(...bots.map((b, k) => chain(b.wait(() => k === 0 || bots[k - 1].x > past, 20000, "its turn"), crowd(b, goal(k), edges, 90))));
}

describe("2-3 Tip the Scales", () => {
  function solve(p: Pack) {
    const L = p.level;
    const one = L.scales[0];
    const end = L.scales.length - 1;
    const three = L.scales[end];
    const pan = (i: number, s: number) => thing(p, "pan", i, s);
    const bank = L.solids.find((o) => o.y === one.y && !o.ground);
    const wall = L.solids.find((o) => o.y < one.y);
    assert.ok(bank && wall && L.key);
    const up = p.n < 3 ? 1 : Math.floor((p.n - 1) / 2);
    const line = right(p.bots);
    const light = line.slice(0, up);
    const heavy = line.slice(up).reverse();
    const lip = one.b.x + one.b.w - 0.2;
    if (p.n > 2) p.play(...light.map((b, k) => chain(b.pause(k * 200), crowd(b, lip - k * 1.6, [edge(bank)]))));
    p.play(...heavy.map((b, k) => chain(b.pause(k * 250), crowd(b, one.a.x + 0.3 + k * 1.55, [bank.x], 60))));
    p.play(line[0].wait(() => pan(0, 1).y < one.y - one.reach + 0.02, 6000, "the lift"));
    if (p.n < 3) p.play(chain(crowd(line[0], edge(bank) + 0.2), line[0].hop(one.b.x + 0.6)));
    p.play(...light.map((b, k) => chain(b.pause(k * 300), crowd(b, wall.x + 0.9 + (up - k) * 1.6, [lip - 0.4]))));
    p.play(...right(heavy).map((b, k) => chain(b.pause(k * 200), crowd(b, edge(L.solids[0]) - 0.7 - k * 1.55, [], 90))));
    p.play(...right(light).map((b, k) => chain(b.pause(k * 200), crowd(b, edge(wall) + 1 + (up - 1 - k) * 1.6, [], 15))));
    p.idle(600);
    assert.ok(p.bots.every((b) => b.y > wall.y + 1));
    const lands = L.solids.filter((o) => o.ground);
    for (let i = 1; i < end; i++) {
      const { a, b } = L.scales[i];
      const to = lands[i];
      if (p.n > 2) file(p, (k) => edge(to) - 0.6 - k * 1.55, [edge(lands[i - 1]), edge(a), edge(b)], b.x);
      else
        for (const [k, dog] of right(p.bots).entries()) {
          p.play(crowd(dog, edge(lands[i - 1]) - 0.5));
          p.play(crowd(dog, edge(a) + 0.2, [edge(lands[i - 1])]));
          p.play(dog.wait(() => pan(i, 1).y < L.scales[i].y - 0.7));
          p.play(crowd(dog, edge(to) - 0.6 - k * 1.55, [edge(a), edge(b) - 0.6]));
        }
    }
    const mid = lands[end - 1];
    const isle = lands[end];
    file(p, (k) => edge(isle) - 0.6 - k * 1.55, [edge(mid), edge(three.a)], isle.x);
    const all = right(p.bots);
    const crew = p.n > 3 && p.n % 2 === 0 ? p.n / 2 : up;
    const tower = all.slice(0, crew);
    const rest = all.slice(crew).reverse();
    const far = edge(three.b);
    const tip = L.key.x + 0.5;
    if (p.n > 2) for (const [k, b] of tower.entries()) p.play(crowd(b, far - 0.2 - k * 2, [edge(isle)], 60));
    const top = p.n > 2 ? stack(p, tower, tip) : tower[0];
    p.play(...rest.map((b, k) => chain(b.pause(k * 500), crowd(b, three.a.x + 0.3 + k * 1.55, [isle.x], 60))));
    p.play(top.wait(() => pan(end, 1).y < three.y - three.reach + 0.02, 8000, "the lift"));
    if (p.n < 3) p.play(chain(crowd(top, edge(isle) + 0.3), crowd(top, tip - 0.4, [edge(isle)])));
    p.play(top.jump());
    p.idle(400);
    assert.ok(holder(p), "nobody got the key");
    finish(p, [three.b.x, edge(three.a)], 300);
  }

  for (const n of COUNTS) it(`clears with ${n}`, () => void clears(FIRST + 2, n, solve));

  it("keeps a dog off the shelf without a counterweight", () => {
    for (const n of packs) {
      scene(FIRST + 2, n, (p) => {
        const [one] = p.level.scales;
        const [b] = p.bots;
        put(p, b, one.b.x + 1, one.y);
        b.move(1);
        for (let t = 0; t < 12; t++) {
          b.press(true);
          p.idle(300);
          b.press(false);
          p.idle(300);
          assert.ok(b.x < one.b.x + one.b.w + 0.8, `${n} dogs, at ${b.x}, ${b.y}`);
        }
      });
    }
  });

  it("lets a pack stuck at the gate walk back out", () => {
    for (const n of packs) {
      scene(FIRST + 2, n, (p) => {
        const { gates, scales } = p.level;
        const D = gates[0].y + gates[0].h;
        p.bots.forEach((b, k) => put(p, b, gates[0].x - 0.8 - k * 1.55, D));
        p.idle(200);
        p.play(...right(p.bots).reverse().map((b, k) => chain(b.pause(k * 600), back(b, D, scales[0].y, scales[0].a.x + scales[0].a.w))));
      });
    }
  });
});

const lined = (bots: Bot[], move: (b: Bot, k: number) => Moves, gap = 250) => right(bots).map((b, k) => chain(b.pause(k * gap), move(b, k)));

describe("2-4 Split Shift", () => {
  function solve(p: Pack) {
    const L = p.level;
    const [g1, , , g6] = L.gates;
    const [p1, p2, p5, p6, p3, p4] = L.plates;
    const [up, over] = L.springs;
    const [r1, r2] = L.rafts;
    const lake = L.water[0];
    const wet = [lake.x, edge(r1), edge(r2)];
    const on = (o: { x: number; w: number }, k: number) => edge(o) - 0.9 - k * 1.5;
    if (p.n === 1) {
      const [a] = p.bots;
      const [c6, c1, c2, c5] = L.crates;
      const push = (i: number, plate: { x: number }) => {
        a.move(1);
        p.play(a.wait(() => thing(p, "crate", i).x + L.crates[i].w > plate.x + 0.6, 12000, `crate ${i} on its plate`));
        a.move(0);
        p.idle(300);
      };
      p.play(crowd(a, c1.x - 0.8, [up.x - 1.2]));
      push(1, p1);
      p.play(crowd(a, up.x - 1.5, [edge(up) + 1]));
      p.play(crowd(a, g1.x - 1));
      p.play(crowd(a, c2.x - 0.8));
      push(2, p2);
      p.play(crowd(a, up.x + 2.8));
      p.play(crowd(a, r2.x - 5, [p1.x - 2.5, ...wet]));
      p.play(crowd(a, c5.x - 0.8, wet));
      push(3, p5);
      p.play(dash(a, over.x + 2.85, [], 6000, 0.1));
      p.idle(500);
      p.play(crowd(a, c6.x - 0.8));
      push(0, p6);
      p.play(crowd(a, over.x - 2, [edge(over) + 1.2]));
      p.play(crowd(a, edge(p5), [thing(p, "crate", 3).x - 1.6]));
    } else {
      const line = right(p.bots);
      const high = Math.floor(p.n / 2);
      let hi = line.slice(0, high);
      let lo = line.slice(high);
      p.play(...lined(hi, (b, k) => crowd(b, g1.x - 0.9 - k * 1.55), 400), ...lined(lo, (b, k) => chain(b.pause(high * 400), crowd(b, on(p1, k), [up.x - 1.2], 90)), 400));
      p.play(...lined(hi, (b, k) => crowd(b, on(p2, k))));
      p.play(...lined(lo, (b, k) => crowd(b, on(p3, k), wet, 90), 600));
      const { x, path, w } = L.movers[0];
      p.play(...lined(hi, (b, k) => crowd(b, lake.x - 0.6 - k * 1.55)));
      p.play(docks(p, 0, 0, true, 1.5));
      p.play(...lined(hi, (b) => board(p, 0, b, [lake.x])));
      p.play(docks(p, 0, path[2][0], false));
      p.play(...lined(hi, (b, k) => crowd(b, on(p4, k), [x + path[2][0] + w], 90)));
      p.play(...hi.map((b) => down(p, b)));
      p.play(...lined(lo, (b, k) => crowd(b, over.x - 1.2 - k * 1.55, [], 90)));
      if (p.n > 2) {
        const [swap] = right(lo);
        lo = lo.filter((b) => b !== swap);
        p.play(crowd(swap, over.x + 5));
        hi = [...hi, swap];
      }
      p.play(...lined(lo, (b, k) => crowd(b, L.gates[2].x - 0.9 - k * 1.55, [over.x - 1.2], 60), 400));
      p.play(...lined(hi, (b, k) => crowd(b, on(p5, k), [over.x - 0.5], 90), 400));
      const crate = thing(p, "crate", 0);
      p.play(...lined(lo, (b) => chain(b.wait(() => {
        b.move(1);
        return crate.x + 3 > p6.x + 0.6;
      }, 12000, "the crate on its plate"), b.face(1)), 0));
      p.play(...lined(lo, (b) => crowd(b, p6.x + 6, [crate.x - 1.6]), 500));
    }
    p.play(...right(p.bots).filter((b) => b.y < p6.y - 2).map((b, k) => chain(b.pause(k * 300), crowd(b, L.door!.x - 1 - k * 1.8, [], 90))));
    finish(p, [], 300);
  }

  for (const n of COUNTS) it(`clears with ${n}`, () => void clears(FIRST + 3, n, solve));

  it("keeps every gate shut with one dog too few on its plate", () => {
    for (const n of packs) {
      scene(FIRST + 3, n, (p) => {
        for (const pad of p.level.plates) {
          const open = () => {
            const list = p.bots.map((b) => ({ x: b.x - DOG_W / 2, y: b.y - DOG_H, w: DOG_W, h: DOG_H }));
            return Boolean(gatesOpen(p.level, list, list.length, [], [])[pad.gate]);
          };
          for (const [dogs, want] of [[pad.need - 1, false], [pad.need, true]] as const) {
            p.bots.forEach((b, k) => (k < dogs ? put(p, b, pad.x + 1.5 + k * DOG_W, pad.y + pad.h) : put(p, b, 1 + k * 1.6, 26)));
            p.idle(600);
            assert.equal(open(), want, `${n} dogs, ${dogs} on plate ${pad.gate}`);
          }
        }
      });
    }
  });

  it("has room to hop over a friend in the lower lane", () => {
    for (const n of packs.slice(0)) {
      scene(FIRST + 3, n, (p) => {
        const [a, b] = p.bots;
        for (const [x, y] of [[p.level.gates[1].x - 3, 26]]) {
          for (const dir of [1, -1]) {
            put(p, b, x, y);
            put(p, a, x - dir * 1.6, y);
            p.idle(100);
            p.play(past(a, x + dir * 1.5));
            p.play(a.wait(() => a.ground));
          }
        }
      });
    }
  });
});

function heavePart(p: Pack, b: Bot, i: number, x: number, edges: number[] = []): void {
  const crate = thing(p, "crate", i);
  const dir = crate.x > x ? -1 : 1;
  if ((crate.x - b.x) * dir > 0) p.play(crowd(b, crate.x + 1 - dir * 1.8, edges));
  else p.play(crowd(b, crate.x + 1 - dir * 1.8, [crate.x + (dir < 0 ? -1.4 : 3.4)]));
  b.move(dir);
  p.play(b.wait(() => (crate.x - x) * dir > 0, 12000, `crate ${i} at ${x}`));
  b.move(0);
  p.idle(300);
}

function* bounce(b: Bot, x: number, y: number): Moves {
  let last = b.x;
  let held = 0;
  let up = false;
  for (let ms = 0, still = 0; !b.ground || b.y > y; ms += 16) {
    if (ms > 9000) throw new Error(`${b.sid} never bounced up, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    still = b.ground && Math.abs(b.x - last) < 0.02 ? still + 1 : 0;
    last = b.x;
    up = !b.ground && (up || b.x < x + 1);
    b.move(up || b.x < x ? 1 : -1);
    held = held > 0 ? held - 1 : still > 10 ? 22 : 0;
    b.press(held > 1);
    yield;
  }
  b.press(false);
}

function* climb(b: Bot, y: number): Moves {
  let last = b.x;
  let held = 0;
  for (let ms = 0, still = 0; !b.ground || b.y > y + 0.1; ms += 16) {
    if (ms > 20000) throw new Error(`${b.sid} never climbed up, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    still = b.ground && Math.abs(b.x - last) < 0.02 ? still + 1 : 0;
    last = b.x;
    b.move(b.ground && b.x > 2.5 ? -1 : 1);
    held = held > 0 ? held - 1 : still > 40 ? 22 : 0;
    b.press(held > 1);
    yield;
  }
  b.press(false);
}

describe("2-5 High Tide", () => {
  function solve(p: Pack) {
    const L = p.level;
    const [one, two] = L.movers;
    const [d] = p.bots;
    const f1 = one.y;
    const f2 = two.y;
    const at = (i: number, y: number, near = 0.05) => d.wait(() => Math.abs(ferry(p, i).y - y) < near, 20000, `lift ${i} at ${y}`);
    const away = (i: number, y: number) => d.wait(() => Math.abs(ferry(p, i).y - y) > 0.5, 20000);
    assert.ok(L.key);
    if (p.n === 1) {
      heavePart(p, d, 0, 24.3);
      p.play(d.hop(d.x - 2));
      p.play(crowd(d, 23.6, [d.x]));
    } else {
      const line = right(p.bots).reverse();
      const crew = Math.min(p.n, 3);
      const top = stack(p, line.slice(0, crew), 26);
      p.play(top.hop(23));
      p.play(crowd(top, 18.5));
      const rest = right(p.bots.filter((b) => b !== top)).reverse();
      p.play(...rest.map((b, k) => chain(b.pause(k * 500), climb(b, f1), crowd(b, 16 - k * 1.55, [], 90))));
    }
    p.play(...lined(p.bots, (b, k) => crowd(b, 23.4 - k * 1.55)));
    p.play(away(0, f1));
    p.play(at(0, f1, 0.4));
    p.play(...lined(p.bots, (b) => board(p, 0, b), 200));
    p.play(at(0, f1 - 7.5));
    p.play(...follow(p, queue(p.bots), (b) => board(p, 1, b, [edge(one)]), 2.1));
    p.play(at(1, f2, 0.2));
    const roof = L.springs[L.springs.length - 1];
    const up = (b: Bot) => climb(b, roof.y + roof.h);
    const top = (b: Bot, k: number) => chain(bounce(b, roof.x + 1, roof.y - 4), crowd(b, L.key!.x + (p.n - Math.min(p.n, 4) - k) * 1.9 + (p.n - k > 4 ? 1.2 : 0), [], 90));
    if (p.n === 1) {
      heavePart(p, d, 2, 9.6, [23.4]);
      heavePart(p, d, 1, 11.7);
      p.play(d.hop(12.6));
      p.play(d.hop(10.6));
      p.play(top(d, 0));
    } else {
      const crew = Math.min(p.n, 3);
      const pads = L.plates.slice(1).sort((a, b) => a.x - b.x);
      const order = () => [...p.bots].sort((a, b) => (Math.abs(a.x - b.x) > 0.5 ? a.x - b.x : a.y - b.y));
      const spread = (gap: number) => order().map((b, k) => chain(b.pause(k * gap), crowd(b, k < p.n - crew ? 10.6 + k * 1.6 : 22.4 + (k - p.n + crew) * 1.9, [], 90)));
      p.play(...spread(280));
      p.play(...spread(0));
      const line = order();
      const tops: Bot[] = [];
      let gang = line.slice(-crew);
      let idle = line.slice(0, -crew);
      for (const [i, pad] of pads.entries()) {
        const one = stack(p, gang, 20);
        p.play(one.hop(17));
        p.play(crowd(one, pad.x + 1.5));
        tops.push(one);
        if (i === pads.length - 1) break;
        gang = gang.filter((b) => b !== one).sort((a, b) => a.y - b.y);
        p.play(...[...gang].reverse().map((b, k) => chain(b.pause(k ? 0 : 200), crowd(b, 23.8 - k * 1.9))));
        gang.unshift(idle.pop()!);
      }
      const rest = right(p.bots.filter((b) => !tops.includes(b))).reverse();
      p.play(...rest.map((b, k) => chain(b.pause(k * 700), up(b), top(b, k))));
      p.play(...tops.map((b, k) => chain(b.pause(k * 700), top(b, rest.length + k))));
    }
    const sky = Math.min(p.n, 4);
    if (p.n === 1) p.play(chain(crowd(d, L.key.x + 0.5), d.jump()));
    else p.play(stack(p, right(p.bots).slice(-sky), L.key.x + 0.5).jump());
    p.idle(400);
    finish(p, [], 300);
  }

  for (const n of COUNTS) it(`clears with ${n}`, () => void clears(FIRST + 4, n, solve));

  it("drowns whoever stays down", () => {
    for (const n of [1, 4, 8]) {
      scene(FIRST + 4, n, (p) => {
        for (let ms = 0; !p.deaths && ms < 60000; ms += 500) p.idle(500);
        assert.match(p.last, /water/, `${n} dogs`);
      });
    }
  });

  it("keeps the first floor out of reach of a tower one dog short", () => {
    for (const n of packs) {
      scene(FIRST + 4, n, (p) => {
        const f1 = p.level.movers[0].y;
        const top = pile(p, Math.min(n, 3) - 1, 25, 55);
        p.play(top.hop(23));
        p.idle(300);
        assert.ok(top.y > f1 + 0.5, `${n} dogs, at ${top.x}, ${top.y}`);
      });
    }
  });

  it("has room to hop over a friend in the low halls", () => {
    for (const n of packs.slice(1)) {
      scene(FIRST + 4, n, (p) => {
        const [a, b] = p.bots;
        for (const [x, y] of [[13, 55], [13, p.level.movers[1].y]]) {
          for (const dir of [1, -1]) {
            put(p, b, x, y);
            put(p, a, x - dir * 1.6, y);
            p.idle(100);
            p.play(past(a, x + dir * 1.5));
            p.play(a.wait(() => a.ground));
          }
        }
      });
    }
  });

  it("leaves ten seconds to sort out a muddle", () => {
    for (const n of [1, 2, 5, 8]) {
      clears(FIRST + 4, n, (p) => {
        p.idle(10000);
        solve(p);
      });
    }
  });
});
