import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { startOf } from "../client/levels.js";
import { aimAt, knotsOf, openFor, pathAt, vineAt, VINE } from "../client/world.js";
import { clears, noErrors, Pack, park, type Bot, type Moves } from "./play.js";

afterEach(noErrors);

const VINES = startOf("vines");

interface Leg {
  at: (x: number, y: number) => boolean;
  go: (b: Bot) => Moves;
}

function* seq(...moves: Moves[]): Moves {
  for (const m of moves) yield* m;
}

function* until(b: Bot, done: () => boolean, ms: number, what: string): Moves {
  for (let left = ms; !done(); left -= 16) {
    if (left <= 0) throw new Error(`${b.sid} waited ${ms} ms for ${what} at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    yield;
  }
}

const ahead = (bots: Bot[], dir = 1) => [...bots].sort((a, b) => (b.x - a.x) * dir);

function queued(b: Bot, dir: number): boolean {
  return b.view.entities.some((e) => e.kind === "dog" && !e.mine && Math.abs(e.y - b.y) < 1 && dir * (e.x - b.x) > 0 && dir * (e.x - b.x) < 2);
}

function* go(b: Bot, x: number, { slop = 0.3, jumps = [], patience = 500, ms = 20000 }: { slop?: number; jumps?: number[]; patience?: number; ms?: number } = {}): Moves {
  const left = [...jumps];
  let held = 0;
  let still = 0;
  let was = b.x;
  const floor = b.y;
  for (let t = ms; Math.abs(b.x - x) > slop || !b.ground; t -= 16) {
    if (t <= 0) throw new Error(`${b.sid} never got to ${x.toFixed(1)}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const dir = Math.abs(b.x - x) <= slop ? 0 : b.x < x ? 1 : -1;
    b.move(dir);
    if (held > 0) {
      held -= 16;
      if (held <= 0) b.press(false);
    } else if (b.ground) {
      const k = left.findIndex((j) => dir * (b.x - j) >= 0 && dir * (b.x - j) < 1);
      if (k >= 0) left.splice(k, 1);
      if (k >= 0 || (still > 90 && !queued(b, dir))) {
        held = 380;
        still = 0;
        b.press(true);
      }
    }
    yield;
    still = b.ground && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if ((still > patience && queued(b, dir)) || (b.ground && b.y > floor + 1.7) || b.vine >= 0 || inside(b) >= 0) break;
  }
  b.press(false);
  b.move(0);
  yield;
}

const knot = { x: 0, y: 0 };

function reaches(b: Bot, i: number, dir: number): boolean {
  const v = b.pack.level.vines[i];
  const { x, y } = b.me;
  for (let t = 4; t < 34; t++) {
    const paws = y - VINE.HOLD - (19.6 * t) / 60 + (35 * t * t) / 3600;
    for (let k = 0; k < knotsOf(v); k++) {
      vineAt(v, b.clock + t, v.len - k * VINE.KNOT, knot);
      if (Math.abs(knot.x - x - (dir * 5 * t) / 60) < 0.6 && Math.abs(knot.y - paws) < 0.6) return true;
    }
  }
  return false;
}

function* swings(b: Bot, dir: number, vine: number, edge: number, { late = 0.62, ms = 20000, land }: { late?: number; ms?: number; land?: number } = {}): Moves {
  let up = 0;
  let still = 0;
  const y = b.y;
  b.press(false);
  for (let t = ms; b.vine < 0; t -= 16) {
    if (t <= 0) throw new Error(`${b.sid} never got hold of vine ${vine}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    if (up > 0) up -= 16;
    else if (b.ground && Math.abs(b.y - y) > 1) return b.move(0);
    else if (b.ground && reaches(b, vine, dir)) up = 480;
    else if (still > 700 && (edge - b.x) * dir > 2) up = 480;
    still = up > 0 || !queued(b, dir) ? 0 : still + 16;
    b.press(up > 96);
    b.move(up > 0 ? dir : b.ground && (edge - b.x) * dir > 0.3 && !queued(b, dir) ? dir : 0);
    yield;
  }
  b.press(false);
  yield* b.pause(48);
  while (!b.ground) {
    if (land === undefined) {
      if (b.vine >= 0) yield* b.swing(dir, 9000, late);
    } else if (b.vine >= 0 && (land - b.x) * dir > 3) yield* b.swing(dir, 9000, Math.abs(land - b.pack.level.vines[vine].x) > 8 ? 0.3 : 0.62);
    else if (b.vine >= 0) {
      const was = b.x;
      yield;
      b.press(Math.abs(b.x - land) < 2.2 && (b.x - was) * (land - b.x) >= 0);
    } else {
      b.press(false);
      b.move(Math.abs(b.x - land) < 0.4 ? 0 : b.x < land ? 1 : -1);
    }
    yield;
  }
  b.press(false);
  b.move(0);
}

function* follow(b: Bot, legs: Leg[], way: (x: number, y: number) => number, loaded?: (b: Bot) => Moves, ms = 150000): Moves {
  let idle = 0;
  const { world } = b.pack.t.game;
  for (const start = world.tick; !b.home; ) {
    if ((world.tick - start) * 16.7 > ms) throw new Error(`${b.sid} is lost at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const dir = way(b.x, b.y);
    const leg = b.ground ? legs.find((l) => l.at(b.x, b.y)) : undefined;
    if (leg) {
      idle = 0;
      yield* leg.go(b);
    } else if (loaded && inside(b) >= 0) {
      idle = 0;
      yield* loaded(b);
    } else if (b.vine >= 0) {
      b.press(false);
      yield* b.pause(48);
      if (b.vine >= 0) yield* b.swing(dir, 9000, 0.62);
      b.press(false);
      idle = 0;
    } else {
      if ((idle += 16) > 5000) throw new Error(`${b.sid} does not know where to go from ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      b.move(!b.ground || idle > 200 ? dir : 0);
    }
    yield;
  }
}

function* home(b: Bot): Moves {
  const { door } = b.pack.level;
  assert.ok(door);
  const x = door.x + 1;
  yield* until(b, () => Boolean(b.pack.all("door")[0]?.op) || !b.pack.all("key").some((k) => k.parent !== b.e.id), 60000, "the door to open");
  let still = 0;
  let held = 0;
  let was = b.x;
  for (let ms = 15000; !b.home; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got in, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    held -= 16;
    if (held <= 0 && still > 300) held = 400;
    b.press(held > 40);
    b.move(Math.abs(b.x - x) < 0.25 ? 0 : b.x < x ? 1 : -1);
    yield;
    still = b.ground && Math.abs(b.x - x) > 0.3 && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
  }
  b.press(false);
  b.move(0);
}

const level = (y: number, floor: number) => Math.abs(y - floor) < 0.3;

function swingTime(p: Pack): void {
  const L = p.level;
  const G = 36;
  const R = G - 11;
  const A = G - 4.5;
  const U = A - 2.25;
  const C = R - 4.5;
  const T = C - 2.25;
  const s = p.n > 4 ? 3 : 0;
  const [pa, pb] = L.plates;
  const holders = new Set(ahead(p.bots).slice(0, pa.need));
  const past = () => p.bots.every((b) => holders.has(b) || b.x > 80 + s) && (p.n === 1 || p.bots.some((b) => !holders.has(b) && b.ground && b.x > pb.x && b.x < pb.x + pb.w));
  const crate = p.all("crate")[0];
  const legs: Leg[] = [
    { at: (x, y) => y > G + 1 && x < 31, go: (b) => go(b, 18) },
    { at: (x, y) => level(y, G) && x < 20.8, go: (b) => swings(b, 1, 0, 19.4) },
    { at: (x, y) => level(y, G) && x < 45.8, go: (b) => swings(b, 1, 1, 44.6, { land: p.n === 1 || (holders.has(b) && !past()) ? 59 : undefined }) },
    { at: (x, y) => y > G + 1 && x < 55.4, go: (b) => seq(go(b, 47.6, { slop: 0.4 }), go(b, 43)) },
    { at: (x, y) => y > G + 1, go: (b) => seq(go(b, 65 + s, { slop: 0.4 }), go(b, 61 + s)) },
    {
      at: (x, y) => level(y, G) && x < 63.8 + s,
      *go(b) {
        if (p.n === 1) {
          if (Number(crate.x) < 58) {
            yield* go(b, 56.1);
            b.move(1);
            yield* until(b, () => Number(crate.x) > 58, 6000, "the crate");
            b.move(-1);
            yield* b.pause(100);
            b.move(0);
          }
          yield* go(b, 62, { jumps: [56] });
        } else if (holders.has(b) && !past()) {
          yield* go(b, pa.x + 1.2 + [...holders].indexOf(b) * 1.55);
          return yield* until(b, past, 40000, "the others to pass");
        }
        yield* swings(b, 1, 2, 62.2 + s);
      },
    },
    { at: (x, y) => level(y, G) && x < 78 + s, go: (b) => seq(go(b, 75.5 + s - 1.6 * p.bots.filter((o) => o !== b && o.ground && o.x > b.x && o.x < 77 + s).length), until(b, () => p.n === 1 || holders.has(b) || [...holders].every((o) => o.x > pa.x && o.x < pa.x + pa.w && o.ground), 40000, "the holders"), go(b, 81.5 + s)) },
    {
      at: (x, y) => level(y, G) && x < 108 + s,
      *go(b) {
        const team = ahead(p.bots.filter((o) => !holders.has(o)));
        while (!holders.has(b) && p.bots.some((o) => o.x < 80 + s)) {
          const last = team.every((o) => o.x > 78 + s) && ahead(team)[team.length - 1] === b;
          yield* go(b, last ? pb.x + 1.5 : 96 + s - ahead(team).indexOf(b) * 1.6);
          yield* b.pause(80);
        }
        yield* go(b, 92 + s);
        yield* swings(b, 1, 3, 95.5 + s, { late: 0.9 });
      },
    },
    { at: (x, y) => level(y, A) && x > 106 + s, go: (b) => go(b, 115.5 + s) },
    { at: (x, y) => level(y, U) && x > 111 + s, go: (b) => swings(b, -1, 4, 113.6 + s, { late: 0.85 }) },
    { at: (x, y) => level(y, R), go: (b) => seq(go(b, 97 + s), swings(b, -1, 5, 95.5 + s, { late: 0.9 })) },
    { at: (x, y) => level(y, C), go: (b) => go(b, 77 + s) },
    { at: (x, y) => level(y, T) && x > 72 + s, go: (b) => swings(b, -1, 6, 74.6 + s) },
    { at: (x, y) => level(y, T) && x > 36 + s, go: (b) => swings(b, -1, 9, 37.6 + s) },
    { at: (x, y) => level(y, T), go: (b) => home(b) },
  ];
  p.each((b) => follow(b, legs, (x, y) => (y > R + 1 && !(x > 111 + s && y < U + 1) ? 1 : -1)));
}

const up = (b: Bot, y: number) => b.ground && Math.abs(b.y - y) < 0.2;
const grounds = (p: Pack) => p.level.solids.filter((s) => s.ground).sort((a, b) => a.x - b.x);

function rider(b: Bot): boolean {
  const { parent } = b.me;
  return typeof parent === "number" && b.view.get(parent)?.kind === "dog";
}

function* line(b: Bot, x: number, ms = 12000, stacked = false, slop = 0.3): Moves {
  const rides = (o: Bot) => !stacked && rider(o);
  let still = 0;
  let held = 0;
  let was = b.x;
  for (let t = ms; t > 0 && (Math.abs(b.x - x) > slop || !b.ground || held > 0 || rides(b)); t -= 16) {
    const free = !b.ground || calm(b, rider(b) ? 34 : 10);
    const dir = !free || (Math.abs(b.x - x) <= Math.min(slop, 0.25) && !rides(b)) ? 0 : b.x < x ? 1 : -1;
    if (!free) t += 16;
    b.move(dir);
    held -= 16;
    if (held <= 0 && b.ground && dir && still > 260 && Math.abs(b.x - x) > 1.1 && calm(b, 50)) held = 400;
    b.press(held > 40);
    yield;
    still = b.ground && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
  }
  b.press(false);
  b.move(0);
  yield;
}

function places(p: Pack, spots: [Bot, number][]): void {
  let ok = false;
  const set = () => (ok ||= spots.every(([b, x]) => b.ground && !rider(b) && Math.abs(b.x - x) < 0.5));
  p.play(
    ...spots.map(function* ([b, x]): Moves {
      const end = b.clock + 720;
      while (b.clock < end && !set()) {
        const slop = spots.some(([q]) => rider(q)) ? 0.12 : 0.3;
        if (Math.abs(b.x - x) > slop || rider(b)) yield* line(b, x, 1000, false, slop);
        yield;
      }
    }),
  );
}

function gather(p: Pack, x: number, dir = 1): void {
  places(p, (dir > 0 ? [...p.bots].reverse() : p.bots).map((b, k) => [b, x - dir * k * 1.6]));
}

function cross(p: Pack, edge: number, far: number, room: number): void {
  const over = (b: Bot) => b.ground && b.x > far - 0.7;
  const all = () => p.bots.every(over);
  for (let tries = 0; tries < 4 && !all(); tries++) {
    gather(p, edge - 0.6);
    const top = p.bots[0].y;
    const row = ahead(p.bots);
    let fell = false;
    const back = () => fell && !p.bots.some(over);
    p.play(
      ...row.map(function* (b, k): Moves {
        yield* b.pause(k * 100);
        let held = 0;
        for (let ms = 30000; !all() && !(back() && p.bots.every((q) => q.ground)); ms -= 16) {
          if (ms <= 0) throw new Error(`${b.sid} is not across, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
          fell ||= b.y > top + 3.5 && Boolean(b.e.hg);
          held -= 16;
          if (b.ground && b.x > edge + 0.3 && b.x < edge + 1) held = 400;
          b.press(held > 0 && !back());
          b.move(back() ? (b.ground ? -1 : 0) : b.x < far + room - k * 1.6 && (b.ground || !b.e.hg) ? 1 : 0);
          yield;
        }
        b.press(false);
        b.move(0);
      }),
    );
  }
}

interface Side {
  edge: number;
  dir: number;
  down: Bot[];
  hold: Bot;
}

function* drop(b: Bot, { edge, dir, down }: Side): Moves {
  const k = down.indexOf(b);
  if (k > 0) yield* until(b, () => Number(down[k - 1].e.hg) > 0 && down[k - 1].y > b.y + 2.5, 20000, "its turn");
  yield* b.pause(k ? 500 : 0);
  for (let tries = 0; b.ground; tries++) {
    if (tries > 8) throw new Error(`${b.sid} can't get off the ledge at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    yield* line(b, edge - dir * 0.6, 1500);
    if (!b.ground) break;
    b.move(dir);
    b.press(k > 0);
    yield* b.pause(480);
    b.press(false);
    yield* b.pause(120);
    b.move(0);
    yield* b.pause(400);
  }
}

function lower(p: Pack, y: number, sides: Side[], got: () => boolean): void {
  if (sides.length === 1) gather(p, sides[0].edge - 0.6);
  places(p, sides.flatMap((s) => [...s.down, s.hold].map((b, k): [Bot, number] => [b, s.edge - s.dir * (0.6 + k * 1.6)])));
  p.play(
    ...sides.flatMap((s) => [
      ...s.down.map((b) => drop(b, s)),
      (function* (): Moves {
        const b = s.hold;
        for (let ms = 40000; !got(); ms -= 16) {
          if (ms <= 0) throw new Error(`${b.sid} still holds the rope for nothing`);
          const x = s.edge - s.dir * (0.4 + s.down.filter((q) => q.ground).length * 1.6);
          b.move(Math.abs(x - b.x) < 0.25 ? 0 : b.x < x ? 1 : -1);
          yield;
        }
        b.move(0);
      })(),
    ]),
  );
  const open = () => sides.filter((s) => !s.down.every((q) => up(q, y)));
  p.each(function* (b) {
    const own = sides.find((s) => s.hold === b || s.down.includes(b));
    for (let ms = 40000; ; ms -= 16) {
      const left = open();
      if (!left.length) break;
      if (ms <= 0) throw new Error(`${b.sid} is still not pulled up, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      const s = left.length === 1 ? left[0] : own === left[0] ? undefined : left[1];
      const other = sides.find((o) => o !== s);
      const wall = other && s && (b.x - other.edge) * s.dir < 1;
      b.move(s && up(b, y) && !wall ? -s.dir : 0);
      yield;
    }
    b.move(0);
  });
}

function hoist(p: Pack, edge: number, wall: number, y: number, boost: number, dir = 1, end = 0): void {
  const [top, ...rest] = dir > 0 ? [...p.bots].reverse() : p.bots;
  const crew = [...rest.slice(0, boost).reverse(), top];
  const queue = rest.slice(boost);
  places(p, [
    ...crew.map((b, k): [Bot, number] => [b, edge - dir * (k > 1 ? 4.6 : 0.8 + k * 2.1)]),
    ...queue.map((b, k): [Bot, number] => [b, edge - dir * ((boost > 1 ? 6.9 : 5) + k * 1.6)]),
  ]);
  p.tower(edge - dir * 0.8, crew.slice(0, 2));
  if (boost > 1) p.play(seq(line(crew[2], edge - dir * 4.4), crew[2].hop(edge - dir * 0.8)));
  for (let tries = 0; tries < 3 && !up(top, y); tries++) {
    p.idle(200 + p.lag);
    p.play(top.hop(wall + dir * 1.2));
  }
  const plateau = grounds(p).find((g) => g.x === wall);
  haul(p, edge, y, dir, end || (plateau?.x ?? 0) + (plateau?.w ?? 0));
}

function haul(p: Pack, edge: number, y: number, dir: number, stop: number): void {
  p.each(function* (b) {
    let still = 0;
    let held = 0;
    let was = b.x;
    const near = [b.i - 1, b.i + 1].map((i) => p.bots[i]).filter(Boolean);
    for (let ms = 45000; !p.bots.every((q) => q.ground && q.y < y + 0.2); ms -= 16) {
      if (ms <= 0) throw new Error(`${b.sid} is still not up, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      const go = up(b, y) || near.some((q) => up(q, y)) || (edge - b.x) * dir > 2;
      held -= 16;
      if (held <= 0 && b.ground && go && still > 260 && !up(b, y) && calm(b, 50)) held = 400;
      b.press(held > 40);
      b.move(go && (stop - b.x) * dir > 1 && (!b.ground || calm(b, rider(b) ? 34 : 10)) ? dir : 0);
      yield;
      still = b.ground && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
      was = b.x;
    }
    b.press(false);
    b.move(0);
    yield* b.pause(200);
  });
}

function* hangs(b: Bot, post: number): Moves {
  const { x, y } = b.pack.level.posts[post];
  const edge = x + 0.8;
  yield* until(b, () => b.ground, 3000, "the ground");
  yield* go(b, edge - 0.3);
  b.move(1);
  yield* until(b, () => !b.ground, 3000, "the drop");
  b.move(0);
  yield* until(b, () => b.y > y + 4.5, 3000, "the end of the rope");
  let was = b.x;
  let held = 0;
  for (let ms = 12000; !(b.ground && b.y > y + 1); ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} can't swing over from post ${post}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const v = b.x - was;
    was = b.x;
    held -= 16;
    if (held <= 0 && b.x > edge + 2 && b.x < edge + 2.6 && v > 0.06) held = 300;
    b.press(held > 0);
    b.move(held > 0 || b.x > edge + 2.6 || v >= 0 ? 1 : -1);
    yield;
  }
  b.press(false);
  b.move(0);
}

function* tiedAlone(b: Bot): Moves {
  yield* hangs(b, 0);
  yield* hangs(b, 2);
  yield* hangs(b, 4);
  yield* hangs(b, 6);
  const [one, two, three] = b.pack.level.springs;
  yield* ride(b, one.x + 1, two.x - 3.5);
  yield* ride(b, two.x + 1, three.x + 9);
  yield* ride(b, three.x + 1, three.x + 5);
  const [, lift] = b.pack.level.movers;
  yield* go(b, lift.x - 1);
  yield* until(b, () => Math.abs(liftAt(b, 1) - b.y) < 0.1, 12000, "the lift");
  yield* go(b, lift.x + 1.5);
  yield* until(b, () => b.y < 7.1, 12000, "the ride up");
  yield* go(b, 8, { jumps: [54.8, 37.8, 19.8] });
  yield* home(b);
}

const at = { x: 0, y: 0 };
const liftAt = (b: Bot, i: number) => pathAt(b.pack.level.movers[i], b.clock, at).y;

function* ride(b: Bot, spring: number, x: number): Moves {
  const { y } = b;
  for (let ms = 9000; !(b.ground && b.y < y - 3); ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got up from the spring at ${spring}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const to = b.y > y - 3.6 ? spring : x;
    b.move(Math.abs(b.x - to) < 0.3 ? 0 : b.x < to ? 1 : -1);
    yield;
  }
  b.move(0);
}

function tiedTogether(p: Pack): void {
  if (p.n === 1) return p.each(tiedAlone);
  const T = 21;
  const g = grounds(p);
  const twin = p.n > 4;
  const deep = Math.min(3, p.n - 1);
  const boost = Math.min(2, p.n - 1);
  const [last, second] = [p.n - 1, p.n - 2];
  const edge = (i: number) => g[i].x + g[i].w;
  const back = [...p.bots].reverse();
  gather(p, edge(1) - 0.6);
  lower(p, T, [{ edge: edge(1), dir: 1, down: [p.bots[last]], hold: p.bots[second] }], () => p.all("bone").some((e) => e.on));
  cross(p, edge(1), g[2].x, 5 + p.n * 1.6);
  if (twin) {
    cross(p, edge(2), g[3].x, 15.6);
    lower(
      p,
      T,
      [
        { edge: edge(3), dir: 1, down: back.slice(0, deep), hold: back[deep] },
        { edge: g[3].x, dir: -1, down: [p.bots[0]], hold: p.bots[1] },
      ],
      () => p.all("key")[0].parent !== null && p.all("bone").filter((e) => e.on).length >= 2,
    );
  } else lower(p, T, [{ edge: edge(2), dir: 1, down: back.slice(0, deep), hold: back[deep] }], () => p.all("key")[0].parent !== null);
  const i = twin ? 4 : 3;
  cross(p, edge(i - 1), g[i].x, 3 + p.n * 1.6);
  hoist(p, edge(i), g[i + 1].x, g[i + 1].y, boost);
  hoist(p, edge(i + 1), g[i + 2].x, g[i + 2].y, 1);
  p.each((b) => home(b));
}

const inside = (b: Bot) => Number(b.me.fields.br) - 1;

function* climb(b: Bot, i: number, from: number): Moves {
  const { x } = b.pack.level.barrels[i];
  const dir = from < x ? 1 : -1;
  const { y } = b;
  for (let tries = 0; inside(b) !== i; tries++) {
    if (tries > 12) throw new Error(`${b.sid} never got into barrel ${i}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    yield* go(b, from, { slop: 0.25, patience: 400 });
    if (inside(b) >= 0 || b.y > y + 2) return;
    b.move(dir);
    b.press(true);
    for (let ms = 700; ms > 0 && inside(b) !== i; ms -= 16) yield;
    b.press(false);
    b.move(0);
    yield* until(b, () => b.ground || inside(b) >= 0, 3000, "the ground");
  }
}

function* shot(b: Bot, aim: number, when: () => boolean = () => true): Moves {
  const i = inside(b);
  const q = b.pack.level.barrels[i];
  b.press(false);
  yield* b.pause(130);
  yield* until(b, () => aimAt(q, b.clock) === aim && aimAt(q, b.clock + 10) === aim && when(), 15000, `barrel ${i} to aim at ${aim}`);
  b.press(true);
  yield* until(b, () => inside(b) !== i, 1000, "the barrel to fire");
  b.press(false);
}

function* lands(b: Bot, x: number): Moves {
  for (let ms = 6000; !b.ground && inside(b) < 0; ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never landed near ${x}`);
    b.move(Math.abs(b.x - x) < 0.3 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
  b.move(0);
}

function barrelBlast(p: Pack): void {
  const L = p.level;
  const G = 46;
  const bones = () => p.all("bone").filter((e) => e.on && L.bones[Number(e.i)].gate === 0).length;
  const left = (k: number) => !p.all("bone").some((e) => Number(e.i) === k && e.on);
  const key = () => p.all("key")[0];
  const { lane } = L.barrels[8];
  const liftedAt = (clock: number) => (lane ? pathAt({ ...lane, w: 0, h: 0 }, clock, at).y : 0);
  const aims = [0, 1, 2, 0, 0, 2, 1, 2, 2, 0, 0];
  const spots = [20, 43, 42, 50, 41.5, 75.5, 75.5, 92, 105.5, 67, 112];
  function* loaded(b: Bot): Moves {
    const i = inside(b);
    if (i === 11 && p.n === 1) return yield* seq(shot(b, 6), lands(b, 38));
    if (i === 11) return yield* seq(until(b, () => inside(b) < 0, 60000, "the big shot"), lands(b, 40 - b.i * 1.6));
    let [aim, x] = [aims[i], spots[i]];
    if (i === 1 && b.i === 0 && left(1)) [aim, x] = [0, 26.8];
    if (i === 1 && b.i === 1) [aim, x] = [2, 45];
    if (i === 6 && b.i === 0 && key().parent === null) aim = 0;
    yield* shot(b, aim, () => i !== 7 || Math.abs(liftedAt(b.clock + 29) - 16) < 0.8);
    yield* lands(b, x);
  }
  const legs: Leg[] = [
    { at: (x, y) => level(y, G) && x < 16.5, go: (b) => climb(b, 0, 11.4) },
    { at: (x, y) => level(y, G) && x < 62, go: (b) => climb(b, 4, 39.2) },
    { at: (x, y) => level(y, G), go: (b) => climb(b, 9, 72.9) },
    { at: (x, y) => level(y, 36) && x < 34, go: (b) => climb(b, 1, 27.8) },
    { at: (x, y) => level(y, 23), go: (b) => seq(go(b, 20), climb(b, 2, 22.8)) },
    { at: (x, y) => level(y, 36), go: (b) => seq(left(2) ? go(b, 53.6) : go(b, 47.2), climb(b, 3, 47.2)) },
    { at: (x, y) => level(y, 26) && x < 51, go: (b) => (left(2) && p.n === 1 ? go(b, 51, { jumps: [43.8] }) : go(b, 52.8, { jumps: [43.8, 49.2] })) },
    { at: (x, y) => level(y, 26), go: (b) => (bones() < 2 ? go(b, 59.6 - (b.i % 5) * 1.5, { patience: 200 }) : climb(b, 5, 63.8)) },
    { at: (x, y) => level(y, 24) && x > 103, go: (b) => climb(b, 10, 104.9) },
    { at: (x, y) => level(y, 13) && x > 100, go: (b) => climb(b, 11, p.n === 1 ? 118.1 : 119.2) },
    { at: (x, y) => level(y, 13), go: (b) => home(b) },
  ];
  p.each((b) => follow(b, legs, () => 1, loaded));
}

function calm(b: Bot, ticks: number, x0 = b.x, x1 = b.x): boolean {
  return b.pack.level.idols.every((s) => {
    if (Math.max(x0, x1) < s.x0 - 0.3 || Math.min(x0, x1) > s.x1 + 0.3 || Math.abs(b.y - s.y) > 13.5) return true;
    const left = openFor(s, b.clock);
    return left < 0 && left < -ticks - 3;
  });
}

function* creep(b: Bot, x: number, { jumps = [], slop = 0.3, ms = 60000 }: { jumps?: number[]; slop?: number; ms?: number } = {}): Moves {
  const left = [...jumps];
  let held = 0;
  let still = 0;
  let was = b.x;
  for (let t = ms; Math.abs(b.x - x) > slop || !b.ground; t -= 16) {
    if (t <= 0) throw new Error(`${b.sid} never crept to ${x.toFixed(1)}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const dir = Math.abs(b.x - x) <= slop / 2 ? 0 : b.x < x ? 1 : -1;
    held -= 16;
    b.press(held > 0);
    if (!b.ground) b.move(dir);
    else {
      const k = left.findIndex((j) => dir * (b.x - j) >= -0.2 && dir * (b.x - j) < 1);
      if (k >= 0 && calm(b, 52, b.x, b.x + dir * 4)) {
        left.splice(k, 1);
        held = 400;
        b.move(dir);
      } else b.move(k < 0 && calm(b, 8) ? dir : 0);
      if (k >= 0) still = 0;
    }
    yield;
    still = b.ground && calm(b, 8) && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
    if (b.vine >= 0 || inside(b) >= 0 || (still > 500 && queued(b, dir) && Math.abs(b.x - x) < b.pack.n * 1.7)) break;
  }
  b.press(false);
  b.move(0);
  yield;
}

function* vault(b: Bot, x: number): Moves {
  yield* until(b, () => b.ground && calm(b, 56, b.x, x), 20000, "the eyes to shut");
  yield* b.hop(x);
}

function* unwatched(b: Bot, dir: number, vine: number, edge: number, far: number): Moves {
  const v = b.pack.level.vines[vine];
  for (let ms = 45000; !(b.ground && Math.abs(b.x - edge) < 1.2 && calm(b, 40, b.x, v.x) && reaches(b, vine, dir)); ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} waited too long for vine ${vine} at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    b.move(Math.abs(b.x - edge) > 0.4 && calm(b, 8) ? Math.sign(edge - b.x) : 0);
    yield;
  }
  b.move(dir);
  b.press(true);
  for (let ms = 600; ms > 0 && b.vine < 0 && !(b.ground && ms < 300); ms -= 16) yield;
  b.press(false);
  b.move(0);
  yield* b.pause(60);
  if (b.vine < 0) return yield* until(b, () => b.ground, 3000, "the ground");
  const now = { x: 0, y: 0 };
  const was = { x: 0, y: 0 };
  yield* until(
    b,
    () => {
      vineAt(v, b.clock, v.len, now);
      vineAt(v, b.clock - 1, v.len, was);
      return (now.x - v.x) * dir > 2 && (now.x - was.x) * dir > 0.02 && calm(b, 64, v.x, far);
    },
    40000,
    "a good moment to let go",
  );
  b.press(true);
  b.move(dir);
  yield* until(b, () => b.vine < 0, 1000, "the vine to let go");
  yield* lands(b, far);
  b.press(false);
}

function freeze(p: Pack): void {
  const [G, T] = [44, 21];
  const H = G - 4;
  p.play(...ahead(p.bots).map((b, k) => seq(b.pause(k * 60), creep(b, k < 2 ? 40.6 : 36.6 - (k - 2), { jumps: [19, 22.8, 28.2] }))));
  const row = ahead(p.bots);
  const [one] = row.splice(p.n > 1 ? 1 : 0, 1);
  const rest = row;
  if (p.n > 1) {
    p.tower(40.8, [rest[0], one]);
    const crate = () => Number(p.all("crate")[0].x);
    const crew = seq(vault(one, 43.5), creep(one, 48, { jumps: [45.2] }), creep(one, 71.2), creep(one, 92, { jumps: [73.6] }));
    const push = (b: Bot, k: number): Moves =>
      (function* () {
        yield* b.pause(600);
        yield* line(b, 40.8 - k * 1.55, 5000);
        yield* until(b, () => rest.every((o) => o.ground && o.y > G - 0.2), 9000, "the pack to come down");
        for (let ms = 60000; crate() < 75.3; ms -= 16) {
          if (ms <= 0) throw new Error(`${b.sid} could not push the crate past ${crate()}`);
          b.move(calm(b, 8) ? 1 : 0);
          yield;
        }
        b.move(0);
        yield* until(b, () => rest.every((o) => o === b || o.x < b.x || (o.x > 77 && o.y < H + 1.2)), 60000, "its turn");
        yield* creep(b, crate() - 1);
        for (let tries = 0; b.y > G - 1; tries++) {
          if (tries > 5) throw new Error(`${b.sid} never got onto the crate, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
          yield* vault(b, crate() + 1.25);
        }
        yield* vault(b, 79.6);
        yield* go(b, 90.4 - k * 1.55);
      })();
    p.play(crew, ...rest.map(push));
    const [base, top] = ahead(p.bots);
    p.play(seq(until(base, () => calm(base, 60, 101), 9000, "the eyes to shut"), creep(base, 101)));
    p.play(seq(creep(top, 98.6), vault(top, 101)));
    p.play(seq(until(top, () => calm(top, 50), 9000, "the eyes to shut"), top.jump(), until(top, () => top.ground, 2000, "the ground")));
  } else {
    p.play(
      (function* (): Moves {
        yield* go(one, 36.6);
        one.move(1);
        yield* until(one, () => Number(p.all("crate")[0].x) > 40, 6000, "the step");
        one.move(0);
        yield* one.pause(300);
        const block = Number(p.all("crate")[0].x);
        yield* go(one, block - 2);
        yield* one.hop(block + 0.6);
        yield* one.hop(43.6);
        yield* creep(one, 48, { jumps: [45.2] });
        yield* creep(one, 80, { jumps: [73.6] });
        yield* go(one, 92.8);
        const step = () => p.all("crate")[1];
        while (Number(step().x) < 99.6) {
          one.move(calm(one, 8) ? 1 : 0);
          yield;
        }
        one.move(0);
        yield* vault(one, Number(step().x) + 1);
        yield* until(one, () => calm(one, 50), 9000, "the eyes to shut");
        yield* seq(one.jump(), until(one, () => one.ground, 2000, "the ground"));
      })(),
    );
  }
  assert.ok(p.all("key")[0].parent !== null, "nobody got the key");
  const legs: Leg[] = [
    { at: (x, y) => y > H - 2 && x > 78, go: (b) => seq(creep(b, 110.4), climb(b, 0, 111.2)) },
    { at: (x, y) => level(y, T) && x > 78, go: (b) => seq(creep(b, 101 - b.i), unwatched(b, -1, 0, 86.2, 74.6)) },
    { at: (x, y) => level(y, T) && x > 58, go: (b) => unwatched(b, -1, 1, 66.2, 54.6) },
    { at: (x, y) => level(y, T) && x > 33, go: (b) => creep(b, 31) },
    { at: (x, y) => level(y, T), go: (b) => go(b, 20) },
    { at: (x, y) => y < T - 1, go: (b) => home(b) },
  ];
  p.each((b) => follow(b, legs, () => -1, (q) => seq(shot(q, 0), lands(q, 109 - q.i))));
}

const done = (p: Pack, gate: number) => p.all("totem").every((e) => p.level.totems[Number(e.i)].gate !== gate || Boolean(e.ok));

function* totemAlone(b: Bot): Moves {
  const [one, two] = b.pack.level.springs;
  const { crates, totems } = b.pack.level;
  const F3 = 31;
  const opens = (i: number) => until(b, () => done(b.pack, i), 3000, `gate ${i}`);
  yield* go(b, crates[0].x - 1);
  b.move(1);
  yield* until(b, () => Number(b.pack.all("crate")[0].x) > 19.8, 6000, "the step");
  b.move(0);
  yield* seq(b.pause(200), go(b, 18), b.hop(20.8), b.hop(23), go(b, totems[0].x), opens(0));
  yield* seq(go(b, 40), go(b, 54, { jumps: [43.1, 50.1] }));
  yield* seq(ride(b, one.x + 1, 48.5), swings(b, -1, 0, 34.2, { land: totems[1].x }), opens(1));
  yield* seq(swings(b, -1, 1, 23.5), climb(b, 0, 7.1), shot(b, 0), until(b, () => b.y < F3 - 0.4, 3000, "the shot up"), lands(b, 9.6));
  yield* seq(climb(b, 1, 11.9), shot(b, 1), lands(b, totems[2].x), go(b, totems[2].x), opens(2), go(b, 30), go(b, 54, { jumps: [43.1, 50.1] }));
  yield* seq(ride(b, two.x + 1, 48.5), swings(b, -1, 2, 34.6), home(b));
}

function* trail(b: Bot, pads: number[], done: () => boolean): Moves {
  const near = [b.i - 1, b.i + 1].map((i) => b.pack.bots[i]).filter(Boolean);
  let still = 0;
  let held = 0;
  let was = b.x;
  for (let ms = 60000; !done(); ms -= 16) {
    if (ms <= 0) throw new Error(`${b.sid} never got its turn, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    let x = Math.max(b.x, ...near.map((q) => q.x - (b.ground ? 3.4 : 2)));
    const pad = pads.find((q) => x > q - 2.1 && x < q + 1.2);
    if (pad !== undefined && b.ground) x = Math.max(...near.map((q) => q.x)) - pad > 2.6 ? pad + 2.2 : pad - 2.3;
    const dir = Math.abs(x - b.x) < 0.2 || (b.ground && !calm(b, rider(b) ? 34 : 10)) ? 0 : Math.sign(x - b.x);
    held -= 16;
    if (held <= 0 && b.ground && dir && still > 200 && calm(b, 50)) held = 400;
    b.press(held > 40);
    b.move(dir);
    yield;
    still = b.ground && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
  }
  b.press(false);
  b.move(0);
}

function pile(p: Pack, gate: number, lip: number): void {
  const L = p.level;
  const all = L.totems.filter((t) => t.gate === gate);
  const open = () => done(p, gate);
  const crews = all.map((t) => t.order.map((s) => p.bots[s]));
  const on = (i: number, k: number) => k < 0 || (crews[i][k].ground && Math.abs(crews[i][k].x - all[i].x) < 1.2 && Math.abs(crews[i][k].y - all[i].y + k * 1.5) < 0.3);
  const full = (i: number) => i < 0 || crews[i].every((_, k) => on(i, k));
  p.each(function* (b): Moves {
    const i = crews.findIndex((c) => c.includes(b));
    if (i < 0) return yield* seq(line(b, Math.min(...all.map((t) => t.x)) - 5.2), until(b, open, 60000, "the totems"));
    const t = all[i];
    const k = crews[i].indexOf(b);
    yield* trail(b, all.map((q) => q.x), () => (k === 0 ? i === 0 || on(i - 1, 0) : full(i - 1) && on(i, k > 1 ? k - 1 : -1)));
    yield* line(b, k ? (i > 0 && lip < 0 && b.x > t.x - 1.2 ? t.x + 2.2 : t.x - Math.abs(lip)) : t.x, 30000, k > 0);
    yield* until(b, () => on(i, k - 1), 30000, `the one below in the totem at ${t.x}`);
    for (let tries = 0; k && !on(i, k) && !open(); tries++) {
      if (tries > 5) throw new Error(`${b.sid} never got onto the totem at ${t.x}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
      yield* seq(b.pause(100 + p.lag), until(b, () => calm(b, 56), 9000, "the eyes to shut"), b.hop(crews[i][k - 1].x));
    }
    yield* until(b, open, 60000, "the totems");
  });
}

function totem(p: Pack): void {
  if (p.n === 1) return p.each(totemAlone);
  const L = p.level;
  for (const [i, gate] of L.gates.entries()) {
    const from = i ? L.gates[i - 1].x : 0;
    if (p.n > 4 && i) {
      const own = L.totems.filter((t) => t.gate === i);
      const seats = own.flatMap((t) => t.order);
      const row = [...seats, ...p.bots.map((b) => b.i).filter((s) => !seats.includes(s))];
      const x = Math.min(from + 5 + p.n * 1.5, ...own.map((t) => t.x - 5));
      places(p, row.map((s, k) => [p.bots[s], x - k * 1.6]));
    }
    pile(p, i, i % 2 ? 2.2 : -2.2);
    const crew = L.totems.find((t) => t.gate === i)?.order ?? [];
    const top = p.bots[crew[crew.length - 1]];
    const y = gate.y + gate.h;
    for (let tries = 0; tries < 3 && !up(top, y); tries++) {
      p.idle(200 + p.lag);
      p.play(seq(until(top, () => calm(top, 56), 9000, "the eyes to shut"), top.hop(gate.x + 1.2)));
    }
    haul(p, gate.x, y, 1, gate.x + 6 + p.n * 1.5);
  }
  gather(p, (L.door?.x ?? 0) - 1);
  p.each((b) => home(b));
}

function mash(i: number, n: number, ms = 26000): void {
  const p = new Pack(park(n, { lv: VINES + i }), n);
  const [gate] = p.level.gates;
  const floor = gate.y + gate.h;
  for (let t = 0; t < ms && !p.deaths; t += 16) {
    for (const b of p.bots) {
      b.move(1);
      b.press((t + b.i * 130) % 620 < 400);
    }
    p.frame();
    for (const b of p.bots) assert.ok(p.deaths || !(b.x > gate.x + 2 && b.y < floor + 1 && b.y > floor - 9), `${b.sid} is past the first gate of ${p.level.name}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
  }
}

describe("vine valley", () => {
  const LEVELS: [string, (p: Pack) => void][] = [["Swing Time", swingTime], ["Tied Together", tiedTogether], ["Barrel Blast", barrelBlast], ["Freeze!", freeze], ["Totem", totem]];
  for (const [i, [name, solution]] of LEVELS.entries()) {
    for (const n of [1, 3, 8]) it(`${name} is cleared by ${n}`, () => void clears(VINES + i, n, solution));
    it(`${name} is fair to 4 on a slow connection`, () => void clears(VINES + i, 4, solution, { lag: 300, jitter: 40 }));
    it(`${name} does not open for a pack that only runs and jumps`, () => mash(i, 4));
  }

  it("Swing Time still works with half a second of lag", () => void clears(VINES, 2, swingTime, { lag: 500, jitter: 40 }));

  it("the big barrel waits for the last dog", () => {
    const p = new Pack(park(3, { lv: VINES + 2 }), 3);
    const [q, big] = [p.level.barrels[11], 12];
    assert.equal(q.need, 3);
    const { world } = p.t.game;
    const put = (b: Bot) => world.set(b.e, { x: q.x, y: q.y + 1, parent: null });
    put(p.bots[0]);
    put(p.bots[1]);
    p.idle(4000);
    for (const b of p.bots.slice(0, 2)) assert.equal(Number(b.e.br), big, `${b.sid} sits in the barrel`);
    put(p.bots[2]);
    p.idle(1500);
    assert.ok(p.bots.every((b) => !b.e.br && b.x < q.x - 8), "all three fly");
  });

  it("a totem in the wrong order opens nothing", () => {
    const p = new Pack(park(3, { lv: VINES + 4 }), 3);
    const [t] = p.level.totems;
    const [low, high] = [...t.order].reverse().map((s) => p.bots[s]);
    gather(p, t.x);
    p.play(line(high, t.x - 2.2));
    for (let tries = 0; tries < 3 && !rider(high); tries++) p.play(high.hop(low.x));
    p.idle(1500);
    assert.ok(rider(high) && Math.abs(low.x - t.x) < 2, `they stand on the pad, ${high.y.toFixed(2)} on ${low.y.toFixed(2)}`);
    assert.ok(!done(p, 0), "the gate opened for the wrong order");
  });
});
