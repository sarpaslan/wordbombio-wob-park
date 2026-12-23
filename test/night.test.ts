import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, startOf } from "../client/levels.js";
import { clockOf, pathAt } from "../client/world.js";
import { clears, noErrors, Pack, park, type Bot, type Ent, type Moves } from "./play.js";

afterEach(noErrors);

const clocks = new WeakMap<Bot, () => number>();
const views = new WeakMap<Bot, (kind: string) => Ent[]>();
const seen = (b: Bot, kind: string) => views.get(b)?.(kind) ?? b.pack.all(kind);

const NIGHT = startOf("night");
const SHY = 0;
const GRUMPY = 1;
const MOTH = 2;
const ECHO = 3;
const COUNTS = [1, 3, 8];

const ahead = (bots: Bot[]) => [...bots].sort((a, b) => b.x - a.x);
const awake = (p: Pack, g: Ent) => {
  const spec = p.level.ghosts[Number(g.i)];
  return Math.abs(g.x - spec.x) + Math.abs(g.y - spec.y) > 0.1;
};
const facing = (b: Bot, x: number) => (b.e.l ? x < b.x : x > b.x);

const gap = (b: Bot, g: Ent) => Math.hypot(g.x - b.x, g.y - (b.y - DOG_H / 2));

function creeping(b: Bot): Ent[] {
  return seen(b, "ghost").filter((g) => g.g === SHY && awake(b.pack, g));
}

function* stare(b: Bot, g: Ent): Moves {
  b.press(false);
  for (let k = 0; k < 3 && !facing(b, g.x); k++) {
    b.move(g.x < b.x ? -1 : 1);
    yield;
  }
  b.move(0);
}

function* careful(b: Bot, moves: Moves, near = 4.5): Moves {
  let dash = 0;
  let held = 0;
  let from = b.x;
  for (;;) {
    dash -= 16;
    if (Math.abs(b.x - from) > 3) {
      from = b.x;
      held = 0;
    }
    if (held > 15000) {
      held = 0;
      dash = 1000;
    }
    if (dash <= 0 && b.ground && !b.home) {
      const mind = (g: Ent) => (facing(b, g.x) ? !b.e.lt && gap(b, g) < 4 : !g.st && gap(b, g) < near);
      let threat = creeping(b).filter(mind).sort((x, y) => gap(b, x) - gap(b, y))[0];
      for (let ms = 0; threat && !b.home && ms < 4000 && gap(b, threat) < 6.5; ms += 16) {
        held += 16;
        if (!facing(b, threat.x)) yield* stare(b, threat);
        b.press(false);
        b.move(0);
        yield;
        const back = creeping(b).find((g) => !facing(b, g.x) && !g.st && gap(b, g) < 3.5);
        if (back) threat = back;
      }
    }
    if (moves.next().done) return;
    yield;
  }
}

function* sentry(b: Bot, done: () => boolean): Moves {
  while (!done()) {
    if (!b.home && b.ground) {
      const free = creeping(b).filter((g) => !g.st && gap(b, g) < 14).sort((x, y) => gap(b, x) - gap(b, y))[0];
      const held = creeping(b).filter((g) => facing(b, g.x) && gap(b, g) < 10).sort((x, y) => gap(b, x) - gap(b, y))[0];
      if (free && !facing(b, free.x) && (!held || gap(b, held) > gap(b, free) - (Number(free.sp) > 2 ? 1.2 : 0))) yield* stare(b, free);
    }
    yield;
  }
}

function act(p: Pack, blind: boolean, ...jobs: [Bot, Moves][]): void {
  let left = jobs.length;
  const job = function* (b: Bot, m: Moves): Moves {
    yield* blind ? m : careful(b, m);
    left--;
    if (!blind) yield* sentry(b, () => !left);
  };
  const busy = new Set(jobs.map(([b]) => b));
  p.play(...jobs.map(([b, m]) => job(b, m)), ...(blind ? [] : p.bots.filter((b) => !busy.has(b)).map((b) => sentry(b, () => !left))));
}

function stack(p: Pack, blind: boolean, x: number, bots: Bot[]): void {
  act(p, blind, [bots[0], bots[0].walk(x, 15000, 0.3)]);
  for (let k = bots.length - 1; k > 0; k--) act(p, blind, [bots[k], perch(bots[k], bots[k - 1])]);
}

function* perch(b: Bot, below: Bot): Moves {
  for (let k = 0; k < 5; k++) {
    const side = b.x < below.x ? -1 : 1;
    if (Math.abs(b.x - below.x) > 2.6 || Math.abs(b.x - below.x) < 1.5) yield* run(b, below.x + side * 2.1, [], 0.5);
    yield* b.hop(below.x);
    yield* b.pause(60);
    if (b.ground && Math.abs(b.y - (below.y - DOG_H)) < 0.2) return;
  }
  throw new Error(`${b.sid} never got on top of ${below.sid}`);
}

function* leap(b: Bot, from: number, x: number, y: number): Moves {
  for (let k = 0; k < 6; k++) {
    if (Math.abs(b.y - y) < 0.3) return;
    if (Math.abs(b.x - from) > 1) yield* run(b, from, [], 0.6);
    yield* b.hop(x);
  }
  if (Math.abs(b.y - y) > 0.3) throw new Error(`${b.sid} never got up to ${x}, ${y}, is at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

function* vault(b: Bot, x: number, past: number): Moves {
  for (let k = 0; k < 6 && b.x < past; k++) {
    yield* b.wait(() => b.ground, 2000, "its feet");
    yield* b.hop(x);
  }
}

function queued(b: Bot, dir: number): boolean {
  return b.pack.t.client(b.sid).world.entities.some((e) => e.kind === "dog" && !e.mine && Math.abs(e.y - b.y) < 1 && dir * (e.x - b.x) > 0 && dir * (e.x - b.x) < 2.2);
}

function* run(b: Bot, x: number, jumps: number[] = [], slop = 0.35): Moves {
  const left = [...jumps];
  let held = 0;
  let stuck = 0;
  let was = b.x;
  for (let ms = 0; Math.abs(b.x - x) > slop || !b.ground; ms += 16) {
    if (ms > 20000) throw new Error(`${b.sid} never ran to ${x}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const dir = b.x < x ? 1 : -1;
    b.move(Math.abs(b.x - x) > slop ? dir : 0);
    const early = riding(b) ? -1.5 : -0.1;
    const k = left.findIndex((j) => dir * (b.x - j) >= early && dir * (b.x - j) < 1.2);
    if (k >= 0 && b.ground && !held) {
      left.splice(k, 1);
      held = 400;
    }
    b.press(held > 0);
    held = Math.max(0, held - 16);
    yield;
    stuck = Math.abs(b.x - was) < 0.02 && b.ground ? stuck + 16 : 0;
    was = b.x;
    if (stuck > 700 && Math.abs(b.x - x) < 3) break;
    if (stuck > (queued(b, dir) ? 900 : 250) && !held && Math.abs(b.x - x) >= 3) held = 400;
  }
  b.press(false);
  b.move(0);
  yield;
}

function* push(b: Bot, dir: number, done: () => boolean): Moves {
  for (let ms = 0; !done(); ms += 16) {
    if (ms > 60000) throw new Error(`${b.sid} pushed for a minute at ${b.x.toFixed(2)}`);
    b.move(dir);
    yield;
  }
  b.move(0);
  yield;
}

function* chain(...parts: Moves[]): Moves {
  for (const m of parts) yield* m;
}

function* near(b: Bot, x: number, patience = 400): Moves {
  let stuck = 0;
  for (let was = b.x; Math.abs(b.x - x) > 0.4 && stuck < patience; was = b.x) {
    b.move(b.x < x ? 1 : -1);
    yield;
    stuck = Math.abs(b.x - was) < 0.02 ? stuck + 16 : 0;
  }
  b.move(0);
  yield* b.pause(100);
}

function* look(b: Bot, x: number, dir: number): Moves {
  yield* near(b, x);
  yield* b.face(dir);
}

function leave(p: Pack, blind: boolean, jumps: number[] = []): void {
  const key = p.all("key")[0];
  const order = ahead(p.bots.filter((b) => !b.home));
  if (key) order.sort((a, b) => Number(b.e.id === key.parent) - Number(a.e.id === key.parent));
  act(p, blind, ...order.map((b): [Bot, Moves] => [b, home(b, order, jumps)]));
}

function* home(b: Bot, order: Bot[], jumps: number[] = []): Moves {
  const { door } = b.pack.level;
  const at = order.indexOf(b);
  assert.ok(door);
  for (let ms = 0; at && !b.pack.all("door")[0].op; ms += 16) {
    if (ms > 20000) throw new Error(`${b.sid} never saw the door open`);
    const off = b.x - door.x - 1;
    b.move(Math.abs(off) < 2 && b.ground ? (off < 0 ? -1 : 1) : 0);
    yield;
  }
  yield* b.pause(at * 200);
  if (jumps.length) yield* run(b, door.x + 1, jumps, 0.3);
  let still = 0;
  for (let ms = 0, was = b.x; !b.home; ms += 16, was = b.x) {
    if (ms > 12000) throw new Error(`${b.sid} never got in, is at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const off = door.x + 1 - b.x;
    b.move(Math.abs(off) < 0.3 ? 0 : off > 0 ? 1 : -1);
    b.press(still > 200 && still < 500);
    yield;
    still = Math.abs(b.x - was) < 0.02 && Math.abs(off) > 0.5 && still < 700 ? still + 16 : 0;
  }
  b.move(0);
}

function dontBlink(p: Pack, blind = false): void {
  const L = p.level;
  const [a, c] = p.all("crate");
  const G = 32;
  for (const [crate, x, end] of [[a, 28, () => a.y > G + 1], [c, 59, () => c.x > 73.9]] as const) {
    const line = ahead(p.bots);
    const crew = line.slice(0, L.crates[Number(crate.i)].weight);
    const rest = line.slice(crew.length);
    act(p, blind, ...crew.map((b): [Bot, Moves] => [b, push(b, 1, end)]), ...rest.map((b, i): [Bot, Moves] => [b, look(b, x - i * 1.7, blind ? 1 : -1)]));
    if (crate === a) act(p, blind, ...ahead(p.bots).map((b, i): [Bot, Moves] => [b, cross(b, 59 - i * 1.7, 0.5)]));
  }
  for (const [i, b] of ahead(p.bots).entries()) act(p, blind, [b, chain(leap(b, 72.4, 75.8, G - 2.25), leap(b, 75.8, 79.5, G - 4.25), run(b, 94 - i * 1.7))]);
  const key = L.key;
  assert.ok(key);
  const crew = ahead(p.bots);
  const high = Math.round((G - 4.25 - key.y - 1.5 - 2) / 1.5);
  if (p.n === 1) {
    const step = p.all("crate")[2];
    act(p, blind, [crew[0], chain(run(crew[0], 90), push(crew[0], 1, () => step.x > 94.4), leap(crew[0], 93, 95.4, G - 5.75))]);
  } else stack(p, blind, 95.9, crew.slice(0, high + 1));
  const top = crew[p.n === 1 ? 0 : high];
  act(p, blind, [top, chain(vault(top, 98, 97.2), top.walk(99), top.walk(102.5))]);
  const gather = ahead(p.bots).map((b, i): [Bot, Moves] => [b, chain(run(b, Math.max(b.x, 105.5 - i * 1.7)), b.face(blind || !i ? 1 : -1))]);
  for (const job of gather.slice(0, 2)) act(p, blind, job);
  if (gather.length > 2) act(p, blind, ...gather.slice(2));
  for (const [i, b] of ahead(p.bots).entries()) act(p, blind, [b, chain(run(b, 123.5 - i * 1.6, [107.4]), b.face(blind ? 1 : -1))]);
  leave(p, blind);
}

const lantern = (p: Pack) => p.all("lantern")[0];
const riding = (b: Bot) => b.e.parent !== null && b.pack.bots.some((o) => o.e.id === b.e.parent);
const moths = (b: Bot) => seen(b, "ghost").filter((g) => g.g === MOTH);

type Pit = [from: number, to: number];

const pitsOf = (p: Pack): Pit[] => p.level.spikes.map((s) => [s.x, s.x + s.w]);

function* herd(b: Bot, lead: Bot, line: Bot[], goal: number, pits: Pit[]): Moves {
  const own = (line.indexOf(lead) - line.indexOf(b)) * 1.5;
  let held = 0;
  let still = 0;
  let was = b.x;
  for (let ms = 0; ms < 45000; ms += 16) {
    const settled = line.every((o) => Math.abs(o.x - goal - (line.indexOf(lead) - line.indexOf(o)) * 1.5) < 0.9 && o.ground);
    if (settled) break;
    let x = b === lead ? goal : own > 0 ? Math.min(goal + own, lead.x + own + 1.2) : lead.x + own;
    const pit = pits.find(([from, to]) => x > from - 0.6 && x < to + 0.8);
    if (b === lead) {
      const next = pits.find(([from]) => from > b.x - 0.75 && from < goal);
      const near = line.flatMap((o) => [o, ...b.pack.bots.filter((r) => riding(r) && r.e.parent === o.e.id)]);
      const behind = near.filter((o) => (o.x < b.x - 0.2 || o.x > b.x + 3) && !pits.some(([from, to]) => (from + to) / 2 > Math.min(o.x, b.x) && (from + to) / 2 < Math.max(o.x, b.x)));
      if (next && b.ground && b.x > next[0] - 1.8 && near.some((o) => b.x - o.x > 4.85)) x = b.x;
      else if (b.ground && behind.some((o) => b.x - o.x > 4.85)) x = b.x;
    } else if (pit) x = lead.x > pit[1] || own > 0 && lead.x > pit[0] - 3 ? pit[1] + 1 : pit[0] - 0.9;
    if (!b.ground && pits.some(([from, to]) => b.x > from - 0.7 && b.x < to + 0.75)) x = b.x + 2;
    const off = x - b.x;
    b.move(Math.abs(off) < 0.15 ? 0 : off > 0 ? 1 : -1);
    const edge = off > 1 && pits.some(([from]) => b.x > from - 0.1 && b.x < from + 0.75);
    if (edge && b.ground && !held) held = 384;
    b.press(held > 0);
    held = Math.max(0, held - 16);
    yield;
    still = Math.abs(b.x - was) < 0.02 && Math.abs(off) > 0.8 ? still + 16 : 0;
    was = b.x;
    if (still > 5000) throw new Error(`${b.sid} is stuck at ${b.x.toFixed(2)} on the way to ${x.toFixed(2)}`);
  }
  b.press(false);
  b.move(0);
  yield;
}

function convoy(p: Pack, lead: Bot, x: number, group: Bot[]): void {
  const line = ahead(p.bots.filter((b) => b === lead || group.includes(b)));
  p.play(...line.map((b) => herd(b, lead, line, x, pitsOf(p))));
}

function* cross(b: Bot, goal: number, slop = 0.35, land = true, slip = -1.6): Moves {
  let x = goal;
  let still = 0;
  let perched = 0;
  let press = 0;
  let was = b.x;
  for (let ms = 0; !b.home && (Math.abs(b.x - x) > slop || !b.ground || (land && riding(b))); ms += 16) {
    if (ms > 25000) throw new Error(`${b.sid} never crossed to ${goal.toFixed(2)}, is at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const there = Math.abs(b.x - x) < 0.2;
    perched = there && land && riding(b) ? perched + 16 : 0;
    if (perched > 160) x += slip;
    b.move(there ? 0 : b.x < x ? 1 : -1);
    if (still > 100 && !press && !there) press = 400;
    b.press(press > 60);
    press = Math.max(0, press - 16);
    yield;
    still = b.ground && Math.abs(b.x - was) < 0.02 ? still + 16 : 0;
    was = b.x;
  }
  b.press(false);
  b.move(0);
  yield;
}

function* mount(b: Bot, below: Bot): Moves {
  for (let k = 0; k < 8; k++) {
    const side = b.x < below.x ? -1 : 1;
    if (b.ground && Math.abs(b.y - (below.y - DOG_H)) < 0.2 && Math.abs(b.x - below.x) < 1.45) {
      if (Math.abs(b.x - below.x) > 1) yield* near(b, below.x + side * 0.7, 600);
      return;
    }
    if (Math.abs(b.x - below.x) > 2.6) yield* cross(b, below.x + side * 2.2, 0.4, false);
    if (Math.abs(b.x - below.x) < 1.4) yield* cross(b, below.x + side * 1.8, 0.3, false);
    yield* b.hop(below.x);
    yield* b.pause(60);
  }
  throw new Error(`${b.sid} never got on top of ${below.sid}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

const row = (x: number, n = 8) => Array.from({ length: n }, (_, i) => x - i * 1.6);

function* clear(b: Bot, lead: Bot, x: number): Moves {
  for (let ms = 0, calm = 0; ms < 6000 && calm < 200; ms += 16) {
    const { entities } = b.pack.t.client(b.sid).world;
    const there = entities.some((e) => e.id === lead.e.id && Math.abs(e.x - x) < 0.8);
    const ghost = entities.some((e) => e.kind === "ghost" && e.x > b.x && e.x < x && e.y > b.y - 4);
    calm = there && !ghost ? calm + 16 : 0;
    yield;
  }
}

function bridge(p: Pack, lead: Bot, from: number, to: number, slots: number[], dogs: Bot[]): void {
  p.play(cross(lead, to));
  p.play(cross(lead, (from + to) / 2));
  p.play(...ahead(dogs.filter((d) => d !== lead)).map((b, i) => chain(clear(b, lead, (from + to) / 2), b.pause(i * 500), cross(b, slots[i]))));
}

function* reach(b: Bot, x: number, y: number): Moves {
  for (let k = 0; k < 5; k++) {
    if (b.ground && Math.abs(b.y - y) < 0.2) return;
    yield* b.hop(x);
    yield* b.pause(200);
  }
  if (!b.ground || Math.abs(b.y - y) >= 0.2) throw new Error(`${b.sid} never got up to ${y}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

function tidy(p: Pack, bots: Bot[]): void {
  for (let k = 0; k < 8; k++) {
    const up = bots.find((b) => riding(b));
    if (!up) return;
    p.play(cross(up, Math.min(...bots.filter((b) => b !== up).map((b) => b.x)) - 1.6, 0.4));
  }
}

function climb(p: Pack, lead: Bot, tx: number, high: number): void {
  const crew = ahead(p.bots.filter((b) => b !== lead)).slice(0, high + 1);
  if (high > 0) crew.splice(high > 3 ? 2 : high > 2 || p.n > 2 ? 1 : 0, 0, lead);
  crew.length = high + 1;
  p.play(cross(crew[0], tx - 0.9, 0.2));
  for (let k = high; k > 0; k--) p.play(mount(crew[k], crew[k - 1]));
  const top = crew[high];
  const roof = p.level.key!.y + 1.5;
  p.play(chain(reach(top, tx + 0.8, roof), run(top, tx + 1.1), run(top, tx - 3)));
  assert.notEqual(p.all("key")[0].parent, null, `${top.sid} came down without the key`);
  for (const b of crew.slice(1).reverse()) p.play(chain(run(b, tx - 3), b.pause(100)));
}

function openRoad(b: Bot, x: number, low = b.y): boolean {
  const dir = x > b.x ? 1 : -1;
  for (const g of moths(b)) {
    if (!awake(b.pack, g)) continue;
    for (let d = 0; d <= Math.abs(x - b.x); d += 0.5) {
      if (Math.hypot(g.x - b.x - dir * d, Math.max(0, Math.min(b.y, low) - DOG_H / 2 - g.y, g.y - Math.max(b.y, low) + DOG_H / 2)) < 1.4 + (d / 7) * 4.6) return false;
    }
  }
  return true;
}

function* dash(b: Bot, x: number, to = x, jumps: number[] = [], low?: number): Moves {
  yield* b.wait(() => openRoad(b, to, low), 30000, "a gap in the moths");
  yield* run(b, x, jumps);
}

function lampHop(p: Pack, blind: boolean): void {
  const [b] = p.bots;
  const step = p.all("crate");
  const G = 28;
  if (blind) {
    p.play(run(b, 59, [41.4]));
    return p.idle(6000);
  }
  p.play(chain(
    dash(b, 34, 29),
    dash(b, 52.5, 47, [41.4]),
    dash(b, 60.9, 61, []),
    run(b, 67, [60.9]),
    run(b, 60.9, [65.4]),
    push(b, 1, () => step[0].x > 67.4),
    leap(b, 66, 68.4, G - 1.5),
    run(b, 71.8),
    dash(b, 81, 82),
    push(b, 1, () => step[1].x > 87.4),
    leap(b, 86, 88.4, G - 1.5),
    b.hop(91),
    run(b, 93),
    dash(b, 114, 109, [103.4], G),
    dash(b, 133.5, 128, [124.4]),
    dash(b, 153, 148),
  ));
  leave(p, true);
}

function stayInTheLight(p: Pack, blind = false): void {
  if (p.n === 1) return lampHop(p, blind);
  const L = p.level;
  const G = 30;
  const [pa, pb] = L.plates;
  const key = L.key;
  const door = L.door;
  assert.ok(key && door);
  const tx = key.x - 1.5;
  const few = p.n < 4;
  const line = ahead(p.bots);
  const lead = line[0];
  p.play(lead.walk(21.5));
  assert.equal(lantern(p).parent, lead.e.id);
  if (few && !blind) p.play(...line.slice(1).map((b, i) => near(b, lead.x - 1.6 * (i + 1))));
  if (blind) {
    p.play(run(lead, few ? 57 : 40, [34.4, 46.4]));
    p.play(...line.slice(1).map((b, i) => cross(b, 28 - i * 1.6, 0.5, false)));
    return p.idle(8000);
  }
  const mid = pa.x + pa.w / 2;
  const far = pa.x + pa.w;
  const across = pb.x + 1.5;
  const high = Math.round((G - key.y - 1.5 - 2) / 1.5);
  if (few) convoy(p, lead, mid + 4, p.bots);
  else bridge(p, lead, 13.5, mid, row(far - 0.8), p.bots);
  const others = ahead(p.bots.filter((b) => b !== lead));
  const party = others.slice(0, p.n - 1 - pa.need);
  const holders = others.slice(party.length);
  if (party.length) {
    for (const [i, b] of party.entries()) p.play(cross(b, far + 2.6 - i * 1.6, 0.4));
    p.play(...holders.map((b, i) => cross(b, far - 0.8 - i * 1.5, 0.5)));
    for (let k = 0; k < 6 && holders.filter((b) => b.x > pa.x - 0.5).length < pa.need; k++) p.play(...holders.map((b, i) => near(b, far - 0.8 - i * 1.5)));
    p.play(cross(lead, across));
    p.play(cross(lead, (mid + across) / 2));
    const slot = (k: number) => across + 5.6 - k * 1.6 - (k > 2 ? 1.6 : 0);
    p.play(...party.map((b, i) => chain(b.pause(i * 500), cross(b, i ? slot(i - 1) : across, 0.6))));
    p.play(...holders.map((b, i) => chain(b.pause(i * 500), cross(b, slot(party.length - 1 + i)))));
  } else {
    p.play(run(lead, far + 1.6));
    p.play(near(holders[0], far - 0.8));
    p.play(run(lead, across));
    p.play(dash(holders[0], across - 1.7, across - 6));
  }
  if (few) convoy(p, lead, tx - 5, p.bots);
  else {
    p.play(cross(lead, across - 6));
    p.play(...ahead(p.bots.filter((b) => b !== lead)).map((b, i) => run(b, tx - 2.5 - (i > 1 ? i + 1 : i) * 1.6)));
    tidy(p, p.bots.filter((b) => b !== lead));
    p.play(cross(lead, tx - 5.7));
  }
  climb(p, lead, tx, high);
  if (few) {
    p.play(cross(lead, tx + 0.8));
    convoy(p, lead, door.x - 3, p.bots);
  } else bridge(p, lead, tx - 6.5, door.x - 1, row(door.x + 3.4), p.bots);
  leave(p, true);
}

function* turn(b: Bot, dir: number): Moves {
  for (let k = 0; k < 4 && (b.e.l ? -1 : 1) !== dir; k++) {
    b.move(dir);
    yield;
  }
  b.move(0);
}

function halted(b: { x: number }, from = -Infinity): () => boolean {
  let last = b.x;
  let still = 0;
  let given = false;
  return () => {
    if (Math.abs(b.x - last) > 0.4 || b.x < from) {
      last = b.x;
      still = 0;
    }
    given ||= (still += 16) > 700;
    return given;
  };
}

function* averted(b: Bot, x: () => number, done: () => boolean, idle: number): Moves {
  const stuck = halted({ get x() { return b.x - x(); } });
  while (!done()) {
    const g = seen(b, "ghost").filter((o) => o.g === GRUMPY && Math.abs(o.x - b.x) < 12 && Math.abs(o.y - b.y + 0.75) < 6).sort((o, q) => gap(b, o) - gap(b, q))[0];
    const off = x() - b.x;
    if (Math.abs(off) > 0.5 && !stuck()) b.move(off > 0 ? 1 : -1);
    else if (!g) yield* turn(b, idle);
    else yield* turn(b, g.x > b.x ? -1 : 1);
    yield;
  }
  b.move(0);
}

function* board(b: Bot, my: { at: boolean[]; since: number[] }, i: number, edge: number, stays: number, spot: () => number, still: () => Moves): Moves {
  for (;;) {
    yield* b.wait(() => my.at[i] && my.since[i] < 2000, 60000, "a ride");
    const stuck = halted(b, edge);
    while (Math.abs(spot() - b.x) > 0.5 && !stuck() && my.at[i] && (b.x > edge || my.since[i] < stays)) {
      b.move(spot() > b.x ? 1 : -1);
      yield;
    }
    b.move(0);
    if (b.x > edge) return;
    yield* near(b, Math.min(b.x, edge - 1.7));
    yield* still();
  }
}

function* alight(b: Bot, x: number, bank: number, there: () => boolean, ride: () => Moves): Moves {
  for (;;) {
    yield* ride();
    const patient = Math.abs(b.x - x) / 7 * 1000 + 4000;
    for (let ms = 0; Math.abs(b.x - x) > 0.4 && ms < patient; ms += 16) {
      if (b.x < bank && !there()) break;
      b.move(b.x < x ? 1 : -1);
      yield;
    }
    b.move(0);
    if (b.x > bank) return;
  }
}

function bothWays(p: Pack, blind = false): void {
  const L = p.level;
  const fw = L.movers[0].w;
  const G = 44;
  const U = G - 17;
  const dock = L.movers[1].x;
  const far = 24.25 + L.movers[0].path[0][0] - 0.35;
  const guard = p.all("ghost")[3];
  const c = L.door!.x - 42;
  const seats = Math.floor(fw / 1.5);
  const times = new Map(p.bots.map((b) => [b, { ferry: { x: 0, y: 0 }, lift: { x: 0, y: 0 }, at: [false, false], since: [0, 0] }]));
  p.frames.push(() => {
    for (const [b, my] of times) {
      const now = clockOf(p.t.game.world.data, clocks.get(b)?.() ?? p.t.game.world.tick);
      pathAt(L.movers[0], now, my.ferry);
      pathAt(L.movers[1], now, my.lift);
      for (const [i, here] of [my.ferry.x < 24.3, my.lift.y > G - 0.05].entries()) {
        my.since[i] = here ? my.since[i] + 16 : 0;
        my.at[i] = here;
      }
    }
  });
  p.idle(32);
  function* trip(b: Bot, i: number): Moves {
    const my = times.get(b)!;
    const { ferry, lift } = my;
    const seat = i % seats;
    const still = (dir: number) => (blind ? b.face(1) : turn(b, dir));
    yield* near(b, 22.8 - i * 1.6);
    yield* still(-1);
    const spot = () => ferry.x + fw - 0.8 - seat * 1.5;
    yield* board(b, my, 0, 25, p.n > 5 ? 6800 : 4300, spot, () => still(-1));
    if (blind) {
      yield* b.face(1);
      yield* b.wait(() => ferry.x > far, 20000, "the far shore");
    } else yield* alight(b, dock - 1.8 - seat * 1.6, far + 0.6 + fw, () => ferry.x > far, () => averted(b, spot, () => ferry.x > far, -1));
    yield* still(-1);
    const place = () => dock + fw - 0.8 - seat * 1.5;
    yield* board(b, my, 1, dock + 0.75, 6400, place, () => still(-1));
    yield* averted(b, place, () => lift.y < U + 0.02, -1);
    yield* near(b, c + 1.4 - i * 1.5, 4000);
    yield* still(-1);
  }
  p.play(...ahead(p.bots).map((b, i) => trip(b, i)));
  const runner = ahead(p.bots)[0];
  act(p, blind, [runner, chain(run(runner, c + 13.4), runner.face(1), runner.wait(() => guard.st === 2, 3000, "it to wake"), run(runner, c + 2.8))]);
  const over = (b: Bot) => chain(leap(b, c + 3, c + 5, U - 2.25), leap(b, c + 5.4, c + 9.5, U - 4.5), run(b, c + 28.3));
  act(p, blind, [runner, chain(runner.wait(() => guard.st === 0, 8000, "it to give up"), over(runner), run(runner, c + 25.7), home(runner, [runner]))]);
  for (const [i, b] of ahead(p.bots.filter((o) => o !== runner)).entries()) act(p, blind, [b, chain(b.wait(() => !awake(p, guard), 30000, "it to go home"), over(b), i < 4 ? run(b, c + 39.5 - i * 1.5) : home(b, [b]))]);
  leave(p, blind);
}

function* nimble(b: Bot, moves: Moves, braced = () => false): Moves {
  const past = new Map<number, number[]>();
  let up = 0;
  let was = b.x;
  for (;;) {
    if (moves.next().done && up <= 0) return;
    const step = b.x - was;
    was = b.x;
    for (const g of seen(b, "ghost")) {
      if (g.g !== ECHO) continue;
      const dx = g.x - b.x;
      const seen = past.get(g.id) ?? [];
      past.set(g.id, seen);
      seen.push(dx);
      if (seen.length > 6) seen.shift();
      const v = ((dx - seen[0]) / Math.max(1, seen.length - 1)) * 62.5;
      if (!b.ground || up > 0 || braced() || step * dx < -0.02 * Math.abs(dx) || !awake(b.pack, g) || Math.abs(g.y - b.y + DOG_H / 2 - 0.15) > 1.25 || dx * v >= 0) continue;
      if ((Math.abs(dx) - 1.05) / Math.abs(v) < 0.16 && Math.abs(dx) < 4) up = 420;
    }
    if (up > 0) b.press(up > 32);
    up -= 16;
    yield;
  }
}

function* mountLane(b: Bot, lane: { x: number; y: number; w: number }, floor: number): Moves {
  const end = lane.x + lane.w;
  yield* leap(b, b.x < end + 3.5 ? end + 1.3 : end + 6, end + 3.5, floor - 1.75);
  yield* run(b, end + 2.3, [], 0.3);
  yield* b.hop(end - 1.2);
}

type Leg = [number, number][];

class Wake {
  private readonly path: Leg = [];

  constructor(readonly b: Bot, readonly frames: number) {
    b.pack.frames.push(() => this.path.push([b.x, b.y]));
  }
  private meets(k: number, x: number, y: number): boolean {
    for (let late = 0; late <= 24; late += 6) {
      const at = this.path[this.path.length + k - this.frames - late];
      if (at && Math.abs(at[0] - x) < 1.8 && Math.abs(at[1] - y) < 1.6) return true;
    }
    return false;
  }
  private blocks(b: Bot, leg: Leg, held: number): boolean {
    let k = held;
    let [x, y] = [b.x, b.y];
    for (const [tx, ty] of leg) {
      const steps = Math.max(1, Math.round(Math.abs(tx - x) / 0.11));
      for (let i = 1; i <= steps; i++) if (this.meets(k + i, x + ((tx - x) * i) / steps, y + ((ty - y) * i) / steps)) return true;
      k += steps;
      [x, y] = [tx, ty];
    }
    return false;
  }
  private closes(b: Bot): boolean {
    for (let k = 0; k < 45; k += 3) if (this.meets(k, b.x, b.y)) return true;
    return false;
  }
  *before(leg: Leg, ms = 0, done = () => false, b = this.b, held = 0): Moves {
    b.move(0);
    for (let left = ms; !done() && !this.closes(b) && (left > 0 || this.blocks(b, leg, 0) || (held > 0 && this.blocks(b, leg, held))); left -= 16) yield;
  }
}

function* circle(wake: Wake, lane: { x: number; y: number; w: number }, floor: number, done: () => boolean, pause: number): Moves {
  const { b } = wake;
  const end = lane.x + lane.w;
  for (let laps = 0; !done(); laps++) {
    if (laps > 30) throw new Error(`${b.sid} ran in circles`);
    if (b.y > lane.y + 0.2) {
      yield* wake.before([[end + 2, floor], [end + 3.5, floor - 1.75], [end - 1.2, lane.y]], pause, done);
      if (done()) break;
      yield* mountLane(b, lane, floor);
    }
    if (done()) break;
    yield* wake.before([[lane.x - 0.8, lane.y], [lane.x - 1.4, floor]], pause, done);
    if (done()) break;
    yield* run(b, lane.x - 1.4, [], 0.4);
  }
  b.move(0);
}

function* unhaunted(b: Bot, pack: Bot[]): Moves {
  yield* b.wait(() => !b.pack.all("ghost").some((g) => g.g === ECHO && awake(b.pack, g) && pack.some((o) => Math.abs(g.y - o.y + DOG_H / 2) < 3 && Math.abs(g.x - o.x) < 6)), 4000, "the echo to pass");
}

function echoAlley(p: Pack, blind = false): void {
  const L = p.level;
  const G = 30;
  const [pa, pb] = L.plates;
  const gx = pa.x + pa.w + 2;
  const tx = L.key!.x - 2.5;
  const go = (...jobs: [Bot, Moves][]) => p.play(...jobs.map(([b, m]) => nimble(b, m, () => b === braced)));
  let braced: Bot | null = null;
  const lane = L.solids.find((o) => o.x === gx + 16)!;
  const lip = p.n === 1 ? 8.1 : 7.4;
  const brink = p.n === 1 ? 37.6 : 36.9;
  const rush = [34.4];
  const back = [gx + lip, brink];
  const circuit = (done: () => boolean) => circle(wake, lane, G, done, Math.max(0, soon - 4400) * 0.67);
  const dogs = p.all("dog").map((d) => p.bots.find((b) => b.e.id === d.id)!);
  const many = p.all("ghost").length;
  const soon = Number(L.ghosts[0].lag) * 1000 - 100;
  const [ghosted] = dogs;
  const wake = new Wake(ghosted, Math.round((soon + 100) / 16));
  if (blind) {
    p.play(...dogs.map((b, i) => run(b, pa.x + pa.w - 0.8 - i * 1.5, rush)));
    return p.idle(soon + 3600);
  }
  if (p.n === 1) {
    const [near, far] = p.all("crate");
    const [shade] = p.all("ghost");
    go([ghosted, chain(run(ghosted, 42, rush), push(ghosted, 1, () => near.x > pa.x + 1), ghosted.hop(pa.x + 2.4), run(ghosted, tx - 7, [gx + 4.9, gx + 33.1]), push(ghosted, 1, () => far.x > tx - 3.9), ghosted.hop(tx - 2), ghosted.hop(tx + 1), run(ghosted, tx + 3.4), ghosted.wait(() => shade.x > tx - 3, soon, "its echo to follow"), run(ghosted, tx + 6.6), run(ghosted, tx - 5, [tx + 0.8]), mountLane(ghosted, lane, G), home(ghosted, [ghosted], back))]);
    return;
  }
  const free = dogs.slice(many);
  go(...ahead(free).map((b, i): [Bot, Moves] => [b, run(b, pa.x + pa.w - 0.8 - i * 1.5, rush)]));
  const high = Math.round((G - L.key!.y - 1.5 - 2) / 1.5);
  const aloft = pb.y < G - 2;
  go([ghosted, aloft ? chain(run(ghosted, gx + 28, [...rush, pa.x - 1, gx + 4.9]), mountLane(ghosted, lane, G), run(ghosted, pb.x + 1.5)) : run(ghosted, pb.x + 1.5, [...rush, pa.x - 1, gx + 4.9])]);
  const line = ahead(free);
  let done = false;
  const pace = () => circuit(() => done);
  const amid = (...jobs: [Bot, Moves][]) => {
    done = false;
    let left = jobs.length;
    const count = function* (m: Moves): Moves {
      yield* m;
      done = !--left;
    };
    go([ghosted, pace()], ...jobs.map(([b, m]): [Bot, Moves] => [b, count(m)]));
  };
  const linger = function* (done: () => boolean, ms: number): Moves {
    for (let left = ms; left > 0 && !done(); left -= 16) yield;
  };
  let passed = false;
  go([ghosted, chain(ghosted.wait(() => free.every((b) => b.x > gx + 0.9), soon, "the pack to pass"), linger(() => !aloft || free.every((b) => b.x > gx + 15), 2500), circuit(() => passed))], ...line.map((b, i): [Bot, Moves] => [b, chain(unhaunted(b, free), b.pause(i * 60), aloft ? run(b, tx - 0.9 - i * 1.6, [gx + 4.9, gx + 33.2]) : chain(run(b, pb.x - 0.1 - i * 1.6, [gx + 4.9], 0.5), b.wait(() => passed || !queued(b, 1), 6000, "the friend in front to move on"), run(b, tx - 0.9 - i * 1.6, [gx + 33.2])), (function* () { passed ||= line.every((o) => o.x > tx - 7); yield; })())]));
  const drop: Leg = [[gx + 15.2, lane.y], [gx + 14.6, G], [gx + 13, G]];
  const climb: Leg = [[gx + 38, G], [gx + 35.5, G - 1.75], [gx + 30.8, lane.y], [gx + 15.2, lane.y], [gx + 13.5, G], [gx + 8, G]];
  const seats = (b: Bot) => pa.x + 0.9 + free.filter((o) => o.x < b.x).length * 1.5;
  const over = aloft ? run(ghosted, gx - 2.6, [gx + lip]) : run(ghosted, pa.x - 4, [gx + lip, brink]);
  const held = (b: Bot) => b.wait(() => ghosted.x < (aloft ? gx - 0.8 : pa.x + 0.5), 20000, "the last one");
  const after = () => free.every((b) => b.x < gx - 1.8);
  if (free.length > high) {
    const crew = line.slice(0, high + 1);
    amid([crew[0], cross(crew[0], tx - 0.9, 0.2)]);
    for (let k = high; k > 0; k--) amid([crew[k], mount(crew[k], crew[k - 1])]);
    const top = crew[high];
    amid([top, chain(top.hop(tx + 1), run(top, tx + 3))]);
    const queue = aloft ? [top, ...free.filter((b) => b !== top).sort((a, b) => a.x - b.x)] : [...free].sort((a, b) => a.x - b.x);
    for (const b of crew.slice(1, -1).reverse()) amid([b, cross(b, tx - 3)]);
    const slot = (b: Bot) => cross(b, gx + 39.4 + queue.indexOf(b) * 1.7, 0.35, true, 1.6);
    if (aloft) amid(...queue.slice(1).map((b): [Bot, Moves] => [b, slot(b)]));
    amid(...(aloft ? [top] : queue).map((b): [Bot, Moves] => [b, slot(b)]));
    go([ghosted, circuit(() => ghosted.ground && ghosted.y < G - 3 && ghosted.x > gx + 28)]);
    if (aloft) {
      const rest = (i: number) => (i ? gx + 7.8 + i * 1.6 : gx + 2.2);
      const back = queue;
      const plate = (i: number) => pa.x + 0.5 + i * 1.6;
      let gathered = false;
      go([ghosted, chain(wake.before(drop), run(ghosted, lane.x - 1.4, [], 0.4), circuit(() => gathered && ghosted.ground && ghosted.y < G - 3 && ghosted.x > gx + 28))], ...back.map((b, i): [Bot, Moves] => [b, chain(b.wait(() => ghosted.x < lane.x + 8, 9000, "room on the ledge"), b.pause(i * 150), wake.before(climb, 0, () => false, b, 30), mountLane(b, lane, G), run(b, rest(i), i ? [] : [gx + lip], 0.5), (function* () { gathered ||= back.every((o) => o.x < gx + 14); yield; })())]));
      go([ghosted, chain(wake.before([[pb.x + 1.5, pb.y]]), run(ghosted, pb.x + 1.5), ghosted.wait(after, soon, "the pack to pass back"), over)], ...back.map((b, i): [Bot, Moves] => [b, chain(b.wait(() => ghosted.ground && ghosted.x < pb.x + 2.2, 9000, "the gate"), b.pause(i * 60), run(b, plate(back.length - 1), i ? [gx + lip] : [], 0.5), near(b, plate(i), 1200), held(b))]));
    } else go([ghosted, chain(wake.before([[gx + 17.5, lane.y]]), run(ghosted, gx + 17.5), linger(() => free.every((b) => b.x < gx + 32), 3900), wake.before(drop), run(ghosted, pb.x + 1.5), ghosted.wait(after, soon, "the pack to pass back"), over)], ...ahead(free).reverse().map((b, i): [Bot, Moves] => [b, chain(b.pause(i * 150), wake.before(climb, 0, () => false, b, 30), mountLane(b, lane, G), run(b, seats(b), [gx + 15, gx + lip], 0.5), held(b))]));
  } else {
    const [base] = line;
    braced = base;
    const shade = p.all("ghost")[0];
    amid([base, cross(base, tx - 0.9, 0.2)]);
    go([ghosted, chain(run(ghosted, tx - 3.2), mount(ghosted, base), ghosted.hop(tx + 1), run(ghosted, tx + 3.4))]);
    go(
      [ghosted, chain(ghosted.wait(() => shade.x > gx + 37.5, soon, "its echo to follow"), run(ghosted, tx + 6.6), run(ghosted, pb.x + 1.5, [gx + 37.8]), ghosted.wait(after, soon, "the other to pass back"), over)],
      [base, chain(base.wait(() => shade.x > tx + 0.2, 9000, "the echo to pass"), (function* () { braced = null; yield; })(), run(base, seats(base), [gx + 37.8, gx + 15, gx + lip], 0.5), held(base))],
    );
  }
  const key = p.all("key")[0];
  const order = ahead(p.bots).sort((a, b) => Number(b.e.id === key.parent) - Number(a.e.id === key.parent));
  go(...order.map((b): [Bot, Moves] => [b, aloft && dogs.indexOf(b) >= many ? home(b, [b], [brink]) : b !== order[0] && b !== ghosted ? chain(b.wait(() => order[0].home || order[0].x < b.x + (dogs.indexOf(b) < many ? 1 : -5), 20000, "the key"), home(b, [b], [brink])) : b === order[0] ? home(b, [b], [brink]) : chain(aloft ? b.wait(() => !queued(b, -1), 3000, "the friend in front to move on") : b.pause(0), run(b, aloft ? L.door!.x + 1 : 5, [brink]), home(b, [order[0], b]))]));
}

function* stay(b: Bot, x: number, done: () => boolean): Moves {
  for (let ms = 0; !done(); ms += 16) {
    if (ms > 30000) throw new Error(`${b.sid} waited half a minute at ${b.x.toFixed(1)}`);
    if (Math.abs(b.x - x) > 0.9 && b.ground) b.move(b.x < x ? 1 : -1);
    else if (Math.abs(b.x - x) < 0.3 || !b.e.l) b.move(b.e.l ? 0 : -1);
    yield;
  }
  b.move(0);
}

function bigOne(p: Pack, blind = false): void {
  const L = p.level;
  const G = 32;
  const U = G - 3.5;
  const [pa, pb] = L.plates;
  const gx = L.gates[0].x;
  const wx = gx + 48;
  const pits = [gx + 16.4, gx + 26.4];
  const need = pa.need;
  const [log, ...steps] = p.all("crate");
  const step = steps[steps.length - 1];
  const giant = p.all("ghost")[0];
  const eye = (b: Bot, dir = -1) => (blind ? b.pause(16) : turn(b, dir));
  const team = (jobs: (b: Bot, i: number) => Moves) => p.play(...ahead(p.bots).map(jobs));
  const jumps = p.n < 5 ? [29.4, 36.6] : [29.4];
  team((b, i) => chain(run(b, L.crates[0].x - 1.4 - i * 1.6, jumps), i < need ? push(b, 1, () => log.y > G + 1) : eye(b)));
  if (p.n === 1) {
    const [b] = p.bots;
    p.play(chain(run(b, pa.x - 6.3), push(b, 1, () => steps[0].x > pa.x + 0.9), b.hop(pa.x + 2.6), run(b, step.x - 1.4, pits), push(b, 1, () => step.x > wx - 3.2)));
  } else {
    const party = p.n - need;
    const spot = (i: number) => (i < party ? gx - 1.1 - i * 1.55 : pa.x + pa.w - 0.8 - (i - party) * 1.5);
    const set = () => ahead(p.bots).slice(party).every((o) => o.x > pa.x);
    team((b, i) => chain(run(b, spot(i)), i < party ? b.wait(set, 20000, "the plate") : stay(b, spot(i), set), eye(b)));
    tidy(p, ahead(p.bots).slice(party));
    team((b, i) => chain(i < party ? b.pause(0) : near(b, spot(i), 800), eye(b), b.pause(400)));
    const line = ahead(p.bots);
    const beyond = () => line[0].x > pb.x && line.slice(1, party).every((o) => o.x > pb.x + 1.7);
    team((b, i) => (i < party ? i ? chain(run(b, gx + 15.9 - i * 1.55), eye(b)) : chain(run(b, pb.x + 0.8), stay(b, pb.x + 0.8, () => line.slice(party).every((o) => o.x > gx + 2.4))) : chain(stay(b, spot(i), beyond), b.pause(600), run(b, pb.x - 0.8 - (i - party) * 1.6), near(b, pb.x - 0.8 - (i - party) * 1.6, 1200), eye(b))));
  }
  if (p.n > 1) {
    const [pusher] = ahead(p.bots);
    const away = () => step.x > wx - 3.2;
    team((b) => (b === pusher ? chain(run(b, step.x - 1.4, pits), push(b, 1, away)) : chain(eye(b), b.wait(away, 20000, "the step"))));
  }
  const up = (b: Bot) => chain(run(b, step.x - 1.4, pits), leap(b, step.x - 1.4, step.x + 1.4, G - 1.5), leap(b, step.x + 1.4, wx + 1.6, U));
  const stalk = function* (b: Bot, x: number): Moves {
    const hops = [wx + 23.1, wx + 33.6];
    let up = 0;
    for (let ms = 0; b.x > x + 0.3 || !b.ground; ms += 16) {
      if (ms > 30000) throw new Error(`${b.sid} never drove it off, at ${b.x.toFixed(1)}, it is at ${giant.x.toFixed(1)}`);
      const free = b.x - giant.x > 6.5 || !b.ground;
      if (free || b.e.l) b.move(free ? -1 : 0);
      else b.move(-1);
      if (b.ground && hops.some((x) => b.x < x && b.x > x - 1)) up = 400;
      b.press(up > 0);
      up = Math.max(0, up - 16);
      yield;
    }
    b.move(0);
    b.press(false);
  };
  const line = ahead(p.bots);
  const [runner] = line;
  team((b, i) => {
    if (b === runner) return chain(up(b), run(b, L.key!.x, [wx + 19.9, wx + 30.4]), blind ? run(b, wx + 10.5, [wx + 33.6, wx + 23.1]) : stalk(b, wx + (p.n > 1 ? 18.5 : 10.5)));
    return chain(b.pause(i * 500), up(b), run(b, wx + 17 - i * 1.6), eye(b, i === 1 && p.n > 3 ? 1 : -1));
  });
  leave(p, true);
}

function onScreens(p: Pack): void {
  for (const b of p.bots) {
    const { world } = p.t.client(b.sid);
    const mine = () => world.mine!;
    const served = () => p.t.game.world.all("dog").find((d) => d.owner === b.sid)!;
    Object.defineProperties(b, {
      e: { get: () => ({ ...served(), ...mine().fields, id: served().id, parent: mine().parent, gr: ![2, 3].includes(Number(mine().fields.a)) }) },
      x: { get: () => mine().x },
      y: { get: () => mine().y },
    });
  }
  const served = p.all.bind(p);
  const through = (b: Bot, kind: string) => {
    const { world } = p.t.client(b.sid);
    return served(kind).map((e) => (kind === "dog" ? e : new Proxy(e, {
      get(target, name) {
        const here = world.get(target.id);
        if (here && (name === "x" || name === "y")) return here[name];
        return here && typeof name === "string" && name in here.fields ? here.fields[name] : Reflect.get(target, name);
      },
    })));
  };
  for (const b of p.bots) {
    views.set(b, (kind) => through(b, kind));
    clocks.set(b, () => p.t.client(b.sid).world.mine!.tick);
  }
  const first = p.bots[0];
  p.all = (kind) => through(first, kind);
}

const LEVELS: [string, (p: Pack, blind?: boolean) => void][] = [["Don't Blink", dontBlink], ["Stay in the Light", stayInTheLight], ["Both Ways", bothWays], ["Echo Alley", echoAlley], ["The Big One", bigOne]];

describe("lantern night", () => {
  for (const [i, [name, solution]] of LEVELS.entries()) {
    for (const n of COUNTS) {
      it(`${name} is cleared by ${n}`, () => {
        let frames = 0;
        clears(NIGHT + i, n, (q) => {
          q.frames.push(() => {
            if (frames++ > 20000) throw new Error(`still going after five minutes: ${q.bots.map((b) => `${b.x.toFixed(1)},${b.y.toFixed(1)}`).join(" ")}`);
          });
          solution(q);
        });
      });
    }
    it(`${name} is fair to 4 on a slow connection`, () => {
      const p = new Pack(park(4, { lv: NIGHT + i, lag: 300, jitter: 40 }), 4);
      onScreens(p);
      solution(p);
      assert.equal(p.deaths, 0, p.last);
    });
  }
});
