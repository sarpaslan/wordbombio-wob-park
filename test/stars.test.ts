import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, PHYS, startOf } from "../client/levels.js";
import { chaseAt, clockOf, pathAt, stompAt } from "../client/world.js";
import { clears, dogOf, noErrors, Pack, type Bot, type Moves } from "./play.js";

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

function* dash(b: Bot, from: number, x: number, hold = 800): Moves {
  yield* b.wait(() => clearFlight(b, x, hold, from), 20000, `a clear run to ${x}`);
  b.press(false);
  const dir = Math.sign(x - b.x);
  b.move(dir);
  yield* b.wait(() => (b.x - from) * dir >= 0, 6000, `the edge at ${from}`);
  yield* b.hop(x, hold);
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

function* settle(b: Bot): Moves {
  const mid = (b.pack.level.door?.x ?? 0) + 1;
  for (let k = 0; k < 4 && !b.home; k++) yield* b.walk(mid, 9000, 0.12 + k * 0.1);
  yield* b.wait(() => b.home, 3000, "the door to take it in");
}

const parity = (p: Pack) => p.all("dog").reduce((sum, d) => sum + Number(d.jc), 0) & 1;

function* toggle(b: Bot, side: number): Moves {
  if (parity(b.pack) !== side) yield* b.hop(b.x, 60);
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
  for (const n of [1, 3, 8]) it(`${name} is cleared by ${n}`, () => assert.equal(clears(STARS + stage, n, solve).deaths, 0));
}

describe("Grand Parade", () => {
  each(4, "Grand Parade", (p) => solveGrandParade(p));

  it("Grand Parade is cleared by 4 at 300 ms", () => {
    clears(STARS + 4, 4, (p) => {
      ownScreens(p);
      solveGrandParade(p);
    }, { lag: 300, jitter: 40 });
  });
});
