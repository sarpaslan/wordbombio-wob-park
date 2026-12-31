import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, startOf } from "../client/levels.js";
import { pathAt } from "../client/world.js";
import { clears, noErrors, Pack, park, type Bot, type Ent, type Moves } from "./play.js";

afterEach(noErrors);

const NIGHT = startOf("night");
const SHY = 0;
const GRUMPY = 1;
const MOTH = 2;
const ECHO = 3;
const BIG = 4;

const blind = new WeakSet<Pack>();

type Ghost = { id: number; x: number; y: number; g: number; st: number; i: number };
type Job = [Bot, Moves];

const ahead = (bots: Bot[], dir = 1) => [...bots].sort((a, b) => (b.x - a.x) * dir);
const left = (b: Bot) => Boolean(b.me.fields.l);
const facing = (b: Bot, x: number) => (left(b) ? x < b.x : x > b.x);
const ghosts = (b: Bot, g: number): Ghost[] =>
  b.view.entities.filter((e) => e.kind === "ghost" && e.fields.g === g).map((e) => ({ id: e.id, x: e.x, y: e.y, g, st: Number(e.fields.st), i: Number(e.fields.i) }));
const awake = (p: Pack, g: Ghost) => {
  const spec = p.level.ghosts[g.i];
  return Math.abs(g.x - spec.x) + Math.abs(g.y - spec.y) > 0.1;
};
const gap = (b: Bot, g: { x: number; y: number }) => Math.hypot(g.x - b.x, g.y - (b.y - DOG_H / 2));
const creeping = (b: Bot) => ghosts(b, SHY).filter((g) => awake(b.pack, g));

function riding(b: Bot): boolean {
  const { parent } = b.me;
  return typeof parent === "number" && b.view.get(parent)?.kind === "dog";
}

function* chain(...parts: Moves[]): Moves {
  for (const m of parts) yield* m;
}

function* turn(b: Bot, dir: number): Moves {
  b.press(false);
  for (let k = 0; !blind.has(b.pack) && k < 4 && (left(b) ? -1 : 1) !== dir; k++) {
    b.move(dir);
    yield;
  }
  b.move(0);
  yield;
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
    if (held > 12000) {
      held = 0;
      dash = 1000;
    }
    if (dash <= 0 && b.ground && !b.home) {
      const mind = (g: Ghost) => (facing(b, g.x) ? !b.e.lt && gap(b, g) < 4 : !g.st && gap(b, g) < near);
      let threat = creeping(b).filter(mind).sort((x, y) => gap(b, x) - gap(b, y))[0];
      for (let ms = 0; threat && !b.home && ms < 4000; ms += 16) {
        const now = ghosts(b, SHY).find((g) => g.id === threat.id);
        if (!now || gap(b, now) > 6.5) break;
        held += 16;
        b.press(false);
        b.move(0);
        if (!facing(b, now.x)) yield* turn(b, now.x < b.x ? -1 : 1);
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
      const byGap = (x: Ghost, y: Ghost) => gap(b, x) - gap(b, y);
      const free = creeping(b).filter((g) => !g.st && gap(b, g) < 14).sort(byGap)[0];
      const held = creeping(b).filter((g) => facing(b, g.x) && gap(b, g) < 10).sort(byGap)[0];
      if (free && !facing(b, free.x) && (!held || gap(b, held) > gap(b, free) - 0.6)) yield* turn(b, free.x < b.x ? -1 : 1);
    }
    yield;
  }
}

function act(p: Pack, ...jobs: Job[]): void {
  let open = jobs.length;
  const job = function* (b: Bot, m: Moves): Moves {
    yield* careful(b, m);
    open--;
    yield* sentry(b, () => !open);
  };
  const busy = new Set(jobs.map(([b]) => b));
  p.play(...jobs.map(([b, m]) => job(b, m)), ...p.bots.filter((b) => !busy.has(b)).map((b) => sentry(b, () => !open)));
}

function queued(b: Bot, dir: number): boolean {
  return b.view.entities.some((e) => e.kind === "dog" && !e.mine && Math.abs(e.y - b.y) < 1 && dir * (e.x - b.x) > 0 && dir * (e.x - b.x) < 2.2);
}

function* run(b: Bot, x: number, jumps: number[] = [], slop = 0.35): Moves {
  const hops = [...jumps];
  let held = 0;
  let stuck = 0;
  let was = b.x;
  for (let ms = 0; Math.abs(b.x - x) > slop || !b.ground; ms += 16) {
    if (ms > 20000) throw new Error(`${b.sid} never ran to ${x.toFixed(1)}, stuck at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
    const dir = b.x < x ? 1 : -1;
    b.move(Math.abs(b.x - x) > slop ? dir : 0);
    const early = riding(b) ? -1.5 : -0.1;
    const k = hops.findIndex((j) => dir * (b.x - j) >= early && dir * (b.x - j) < 1.2);
    if (k >= 0 && b.ground && !held) {
      hops.splice(k, 1);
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

function* leap(b: Bot, from: number, x: number, y: number): Moves {
  for (let k = 0; k < 14; k++) {
    if (b.ground && Math.abs(b.y - y) < 0.3) return;
    if (k > 2) yield* b.pause(k * 70);
    if (Math.abs(b.x - from) > 0.7) yield* run(b, from, [], 0.5);
    yield* b.hop(x);
  }
  if (Math.abs(b.y - y) > 0.3) throw new Error(`${b.sid} never got up to ${x.toFixed(1)}, ${y.toFixed(1)}, is at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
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

function* push(b: Bot, dir: number, done: () => boolean): Moves {
  for (let ms = 0; !done(); ms += 16) {
    if (ms > 60000) throw new Error(`${b.sid} pushed for a minute at ${b.x.toFixed(2)}`);
    b.move(dir);
    yield;
  }
  b.move(0);
  yield;
}

function* perch(b: Bot, below: Bot): Moves {
  for (let k = 0; k < 6; k++) {
    const side = b.x < below.x ? -1 : 1;
    if (Math.abs(b.x - below.x) > 2.6 || Math.abs(b.x - below.x) < 1.5) yield* run(b, below.x + side * 2.1, [], 0.5);
    yield* b.hop(below.x);
    yield* b.pause(60);
    if (b.ground && Math.abs(b.y - (below.y - DOG_H)) < 0.2) return;
  }
  throw new Error(`${b.sid} never got on top of ${below.sid}, at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}`);
}

function stack(p: Pack, x: number, bots: Bot[]): void {
  act(p, [bots[0], bots[0].walk(x, 15000, 0.3)]);
  for (let k = bots.length - 1; k > 0; k--) act(p, [bots[k], perch(bots[k], bots[k - 1])]);
}

function leave(p: Pack): void {
  const [key] = p.all("key");
  const order = ahead(p.bots.filter((b) => !b.home), p.bots[0].x < (p.level.door?.x ?? 0) ? 1 : -1);
  order.sort((a, b) => Number(b.e.id === key?.parent) - Number(a.e.id === key?.parent));
  act(p, ...order.map((b): Job => [b, home(b, order)]));
}

function* home(b: Bot, order: Bot[]): Moves {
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

function* scale(b: Bot, steps: [number, number, number][]): Moves {
  for (let k = 0; b.y > steps[steps.length - 1][2] + 0.3; k++) {
    if (k > 40) throw new Error(`${b.sid} never climbed past ${b.x.toFixed(1)}, ${b.y.toFixed(1)}`);
    const [from, x] = steps.find(([, , y]) => y < b.y - 0.3) ?? steps[0];
    if (Math.abs(b.x - from) > 0.7) yield* run(b, from, [], 0.5);
    yield* b.hop(x);
    if (k > 6) yield* b.pause(k * 30);
  }
}

function dontBlink(p: Pack): void {
  const L = p.level;
  const [G, R, U] = [44, 35, 30.75];
  const [a, c, step] = p.all("crate");
  const { key } = L;
  assert.ok(key);
  const house: [number, number, number][] = [[12.6, 15.5, G - 2.25], [17.8, 20.4, G - 4.5], [20.4, 18, G - 6.75], [17.8, 20.4, R]];
  p.play(...ahead(p.bots).map((b, i) => chain(b.pause(i * 500), scale(b, house), run(b, 38 - i * 1.7))));
  for (const [crate, x, end] of [[a, 43, () => a.y > R + 1], [c, 72, () => c.x > 85.9]] as const) {
    const line = ahead(p.bots);
    const crew = line.slice(0, L.crates[Number(crate.i)].weight);
    const rest = line.slice(crew.length);
    act(p, ...crew.map((b): Job => [b, push(b, 1, end)]), ...rest.map((b, i): Job => [b, chain(near(b, x - i * 1.7), turn(b, -1))]));
    if (crate === a) act(p, ...ahead(p.bots).map((b, i): Job => [b, run(b, 72 - i * 1.7)]));
  }
  for (const [i, b] of ahead(p.bots).entries()) act(p, [b, chain(scale(b, [[84.4, 87.8, R - 2.25], [87.8, 91.5, U]]), run(b, 102.6 - i * 1.6))]);
  const crew = ahead(p.bots);
  const high = Math.round((U - key.y - 1.5 - 2) / 1.5);
  if (p.n === 1) act(p, [crew[0], chain(run(crew[0], 105), push(crew[0], 1, () => step.x > 110.4), leap(crew[0], 109, 111.4, U - 1.5))]);
  else stack(p, 111.9, crew.slice(0, high + 1));
  const top = crew[p.n === 1 ? 0 : high];
  act(p, [top, chain(leap(top, top.x, 114.6, key.y + 1.5), top.walk(115), run(top, 118.6))]);
  for (const [i, b] of ahead(p.bots).entries()) act(p, [b, run(b, 145.2 - i * 1.6)]);
  leave(p);
}

type Light = [x: number, y: number, r: number];

const lantern = (p: Pack) => p.all("lantern")[0];

function lit(b: Bot, x: number, y = b.y - DOG_H / 2): boolean {
  const lights: Light[] = b.view.entities.filter((e) => e.kind === "lamp" && e.fields.on).map((e) => {
    const s = b.pack.level.lamps[Number(e.fields.i)];
    return [s.x, s.y - 2.5, s.r];
  });
  const carried = b.view.entities.find((e) => e.kind === "lantern");
  const on = typeof carried?.parent === "number" ? b.view.get(carried.parent) : null;
  if (carried && on) lights.push([carried.x, carried.y, 5]);
  return lights.some(([lx, ly, r]) => Math.hypot(lx - x, ly - y) < r - 0.2);
}

function clearRoad(b: Bot, to: number): boolean {
  const dir = to > b.x ? 1 : -1;
  for (const g of ghosts(b, MOTH)) {
    if (!awake(b.pack, g)) continue;
    for (let d = 0; d <= Math.abs(to - b.x); d += 0.5) if (Math.hypot(g.x - b.x - dir * d, g.y - b.y + DOG_H / 2) < 1.6 + (d / 7) * 4.6) return false;
  }
  return true;
}

function* shy(b: Bot, x: number, moves: Moves): Moves {
  let held = 0;
  for (;;) {
    const dir = x > b.x ? 1 : -1;
    while (b.ground && Math.abs(x - b.x) > 0.8 && !lit(b, b.x + dir)) {
      if (held > 20000) throw new Error(`${b.sid} waits in the light at ${b.x.toFixed(1)}, ${b.y.toFixed(1)} on the way to ${x.toFixed(1)}`);
      let far = b.x + dir;
      const touch = () => b.pack.level.lamps.some((s) => Math.abs(s.x - far) < 0.6 && s.y - b.y > -0.5 && s.y - b.y < 6);
      while (!lit(b, far) && !touch() && (x - far) * dir > 0) far += dir * 0.5;
      if ((lit(b, far) || touch()) && clearRoad(b, far)) break;
      held += 16;
      b.press(false);
      b.move(lit(b, b.x) ? 0 : -dir);
      yield;
    }
    if (moves.next().done) return;
    yield;
  }
}

function glow(b: Bot, x: number, jumps: number[] = [], slop = 0.35): Moves {
  return shy(b, x, run(b, x, jumps, slop));
}

function* drop(b: Bot, x: number, y: number): Moves {
  for (let ms = 0; b.y < y - 0.3 || Math.abs(b.x - x) > 1.4; ms += 16) {
    if (ms > 20000) throw new Error(`${b.sid} never dropped to ${x.toFixed(1)}, is at ${b.x.toFixed(1)}, ${b.y.toFixed(1)}`);
    b.move(Math.abs(b.x - x) < 0.2 ? 0 : b.x < x ? 1 : -1);
    yield;
  }
}

function* guide(b: Bot, x: number, flock: Bot[], jumps: number[] = [], slack = 3): Moves {
  const m = run(b, x, jumps);
  let left = 9000;
  for (;;) {
    for (; b.ground && left > 0 && flock.some((o) => (x > b.x ? b.x - o.x : o.x - b.x) > slack); left -= 16) {
      b.press(false);
      b.move(0);
      yield;
    }
    if (m.next().done) return;
    yield;
  }
}

function lampHop(p: Pack): void {
  const [b] = p.bots;
  const step = p.all("crate");
  const G = 38;
  const { key } = p.level;
  assert.ok(key);
  p.play(chain(
    glow(b, 35),
    glow(b, 52.5, [41.1]),
    glow(b, 63.8),
    push(b, 1, () => step[0].x > 68.4),
    leap(b, 67, 69.4, G - 1.5),
    glow(b, 76.5),
    glow(b, 84.8),
    push(b, 1, () => step[1].x > 87.7),
    leap(b, 86.4, 88.8, G - 1.5),
    b.hop(92),
    glow(b, 97),
    glow(b, 109),
    scale(b, [[110.6, 113.5, G - 2.25], [115.8, 119, G - 4.5], [118.6, 116.2, G - 6.75], [115.8, 119, G - 9]]),
    glow(b, 126),
    glow(b, 148),
  ));
  leave(p);
}

function stayInTheLight(p: Pack): void {
  if (p.n === 1) return lampHop(p);
  const L = p.level;
  const { key, door } = L;
  assert.ok(key && door);
  const G = 40;
  const D = G - 3.25;
  const V = G - 9;
  const z = key.x - 20;
  const many = p.n > 3;
  const lead = ahead(p.bots)[0];
  p.play(lead.walk(21.5));
  assert.equal(lantern(p).parent, lead.e.id);
  const rest = ahead(p.bots.filter((b) => b !== lead));
  if (many) p.play(chain(run(lead, 34), run(lead, 26.6)));
  p.play(...(many ? [] : [guide(lead, 34, rest)]), ...rest.map((b, i) => glow(b, (many ? 36 : 31.6) - i * 1.6)));
  const up = many ? rest.slice(0, L.plates[0].need) : [lead];
  const low = many ? [lead, ...rest.slice(up.length)] : rest;
  for (const i of [0, 1]) {
    const [a, c] = L.plates.slice(i * 2, i * 2 + 2);
    const bars = L.gates[i * 2];
    const wall = L.gates[i * 2 + 1];
    const step = L.solids.find((s) => s.w === 2.4 && s.h === 1.75 && Math.abs(s.x - bars.x) < 24 && (i ? s.x < bars.x : s.x < 0)) ?? { x: 0 };
    const start = i ? step.x + 5.9 : 43.6;
    const enter = (b: Bot, k: number) => (i
      ? chain(b.pause(k * 700), glow(b, step.x - 2.8), shy(b, start, chain(b.hop(step.x + 1), leap(b, step.x + 1.8, start, D))))
      : chain(b.pause(k * 700), leap(b, 35.7, 38.5, G - 1.75), leap(b, 39.6, start, D)));
    const under = (b: Bot, k: number) => (i
      ? chain(b.pause(k * 700), glow(b, step.x - 1), shy(b, start, chain(b.hop(step.x + 1), drop(b, step.x + 3.6, G))))
      : chain(b.pause(k * 700), leap(b, 35.7, 38.5, G - 1.75), run(b, 44.4 - k * 1.7)));
    const seat = (b: Bot, k: number, q: { x: number; w: number }) => near(b, q.x + q.w - 0.9 - k * 1.5);
    if (many) {
      p.play(chain(under(lead, 0), run(lead, bars.x - 1.2), ...(i ? [run(lead, step.x + 3.7)] : [])));
      p.play(...up.map((b, k) => chain(enter(b, k), glow(b, a.x + a.w - 0.9 - k * 1.5))));
      if (i) p.play(run(lead, step.x + 6.2));
      const tail = low.slice(1);
      const move = i ? [chain(lead.wait(() => tail[0].x > step.x + 2.6, 15000, "the others"), guide(lead, bars.x - 1.2, tail, [], 6.4))] : [];
      p.play(...move, ...tail.map((b, k) => chain(under(b, k), glow(b, bars.x - 2.8 - k * 1.6))));
      p.play(glow(lead, L.lamps[3 + i * 2].x));
      p.play(...low.map((b, k) => chain(b.pause(k * 200), glow(b, c.x + c.w - 0.9 - k * 1.5))));
      p.play(...up.map((b, k) => seat(b, k, a)), ...low.map((b, k) => seat(b, k, c)));
      p.play(...up.map((b, k) => glow(b, wall.x + 3 + (up.length - 1 - k) * 1.6)));
    } else {
      const [one, two] = rest;
      if (i) {
        const [edge, top] = [step.x - 2.4, step.x + 1.2];
        p.play(guide(lead, edge, rest), glow(one, step.x - 1), ...(two ? [glow(two, edge - 1.7)] : []));
        p.play(lead.hop(top));
        if (two) p.play(chain(run(two, edge), two.hop(top), two.hop(start + 1.6), run(two, start + 2)));
        p.play(leap(lead, step.x + 1.8, start, D), chain(one.pause(250), one.hop(top)));
        p.play(drop(one, step.x + 3.6, G));
      } else {
        p.play(chain(enter(lead, 0), run(lead, start + 2)));
        p.play(...rest.map((b, k) => (k ? enter : under)(b, 0)));
      }
      const pair = ahead(two ? [lead, two] : [lead]);
      p.play(...pair.map((b, k) => run(b, a.x + a.w - 0.9 - k * 1.6)), glow(one, bars.x - 1.4));
      p.play(glow(one, c.x + 0.7));
      p.play(...pair.map((b, k) => run(b, wall.x + 4.4 - k * 1.6)));
      p.play(...pair.map((b, k) => run(b, wall.x + 5.8 - k * 1.6)), glow(one, wall.x + 3.6));
    }
  }
  const lamps = z - 14;
  const all = ahead(p.bots.filter((b) => b !== lead));
  p.play(guide(lead, lamps, many ? [] : all), ...(many ? [] : all.map((b, k) => glow(b, lamps - 2 - k * 1.6))));
  if (many) p.play(...ahead(all).map((b, k) => glow(b, lamps - 1.8 - k * 1.6)));
  const steps: [number, number, number][] = [[z - 11.9, z - 8.5, G - 2.25], [z - 6.2, z - 3, G - 4.5], [z - 3.4, z - 5.8, G - 6.75], [z - 6.2, z - 3, V]];
  p.play(chain(scale(lead, steps), run(lead, z + 15)));
  p.play(...ahead(all).map((b, k) => chain(b.pause(k * 1100), scale(b, steps), glow(b, z + 12.8 - k * 1.6))));
  const high = Math.round((V - key.y - 1.5 - 2) / 1.5);
  const crew = ahead(p.bots);
  stack(p, z + 16.9, crew.slice(0, high + 1));
  const top = crew[high];
  p.play(chain(leap(top, top.x, z + 19.6, key.y + 1.5), top.walk(z + 20)));
  p.play(run(lead, door.x + 3.6));
  p.play(glow(top, door.x + 1));
  leave(p);
}

function* averted(b: Bot, x: () => number, done: () => boolean): Moves {
  let still = 0;
  let was = 0;
  while (!done()) {
    const off = x() - b.x;
    still = Math.abs(off - was) < 0.02 ? still + 16 : 0;
    was = off;
    const g = ghosts(b, GRUMPY).filter((o) => Math.abs(o.x - b.x) < 12 && Math.abs(o.y - b.y + 1) < 6).sort((o, q) => gap(b, o) - gap(b, q))[0];
    if (Math.abs(off) > 0.5 && still < 600) b.move(off > 0 ? 1 : -1);
    else if (g) yield* turn(b, g.x > b.x ? -1 : 1);
    else b.move(0);
    yield;
  }
  b.move(0);
}

function* ride(b: Bot, i: number, k: number, last: number, go: boolean[]): Moves {
  const lift = b.pack.level.movers[i];
  const at = { x: 0, y: 0 };
  const y = (late = 0) => pathAt(lift, b.clock + late, at).y;
  const low = lift.y;
  const high = Math.min(...lift.path.map(([, d]) => low + d));
  const seat = lift.x + lift.w - 0.8 - k * 1.5;
  const need = ((lift.w + 2.2 + last * 1.6) / 7) * 60 + 20;
  yield* b.wait(() => (go[i] ||= y() > low - 0.03 && y(need) > low - 0.03), 40000, "the lift");
  yield* near(b, seat, 1500);
  yield* averted(b, () => seat, () => y() < high + 0.03);
}

function bothWays(p: Pack): void {
  const L = p.level;
  const [one, two] = L.movers;
  const { key, door } = L;
  assert.ok(key && door);
  const c = key.x - 25.5;
  const U = key.y;
  const floor = two.y;
  const guard = (b: Bot) => ghosts(b, GRUMPY).find((g) => g.i === 2)!;
  const last = p.n - 1;
  const go = [false, false];
  p.play(...ahead(p.bots).map((b, i) => chain(near(b, one.x - 1.4 - i * 1.6), turn(b, -1))));
  p.play(...ahead(p.bots).map((b, i) => chain(ride(b, 0, i, last, go), near(b, c + 1.4 - i * 1.5, 3000), turn(b, -1))));
  const [runner] = ahead(p.bots);
  const over = (b: Bot) => chain(leap(b, c + 3, c + 5.5, floor - 2.25), leap(b, c + 5.8, c + 9.5, floor - 4.5), run(b, c + 29));
  p.play(chain(run(runner, c + 14), runner.wait(() => guard(runner).st === 2, 3000, "it to wake"), run(runner, c + 2.8), runner.wait(() => guard(runner).st === 0, 8000, "it to give up"), over(runner), run(runner, key.x + 0.2), run(runner, two.x - 1.4)));
  p.play(...ahead(p.bots.filter((b) => b !== runner)).map((b, i) => chain(b.wait(() => !awake(p, guard(b)), 30000, "it to go home"), b.pause(i * 700), over(b), near(b, two.x - 3 - i * 1.6), turn(b, 1))));
  let landed = 0;
  const land = function* (b: Bot, i: number): Moves {
    yield* ride(b, 1, i, last, go);
    yield* careful(b, near(b, two.x + two.w + 3 + (last - i) * 1.6, 3000));
    landed++;
    yield* sentry(b, () => landed > last);
  };
  p.play(...ahead(p.bots).map(land));
  leave(p);
}

function* nimble(b: Bot, moves: Moves): Moves {
  const past = new Map<number, number[]>();
  let up = 0;
  for (;;) {
    if (moves.next().done && up <= 0) return;
    for (const g of ghosts(b, ECHO)) {
      const dx = g.x - b.x;
      const seen = past.get(g.id) ?? [];
      past.set(g.id, seen);
      seen.push(g.x);
      if (seen.length > 6) seen.shift();
      const v = ((g.x - seen[0]) / Math.max(1, seen.length - 1)) * 62.5;
      if (!g.st || !b.ground || up > 0 || Math.abs(g.y - b.y + DOG_H / 2 - 0.15) > 1.25) continue;
      const mine = Number(b.me.fields.a) === 1 ? (left(b) ? -7 : 7) : 0;
      const closing = dx > 0 ? mine - v : v - mine;
      if (closing > 0.5 && (Math.abs(dx) - 1.05) / closing < 0.17 && Math.abs(dx) < 4) up = 420;
    }
    if (up > 0) b.press(up > 32);
    up -= 16;
    yield;
  }
}

function echoAlley(p: Pack): void {
  const L = p.level;
  const { key, door } = L;
  assert.ok(key && door);
  const [pa, pb, pc] = L.plates;
  const [, bars] = L.gates;
  const floor = 27;
  const ground = 36;
  const s1 = pa.x - 4;
  const s2 = pa.x + pa.w + 14;
  const climb = (x: number): [number, number, number][] => [[x - 11.9, x - 8.5, ground - 2.25], [x - 6.2, x - 3, ground - 4.5], [x - 3.4, x - 5.8, ground - 6.75], [x - 6.2, x - 3, floor]];
  const home1: [number, number, number][] = [...climb(s1).slice(0, 3), [s1 - 8.8, s1 - 11.5, floor]];
  const order = p.all("dog").map((d) => p.bots.find((b) => b.e.id === d.id)!);
  const haunted = order.slice(0, L.ghosts.length);
  const free = ahead(order.slice(L.ghosts.length));
  const [runner, ...rest] = ahead(haunted);
  if (p.n === 1) {
    const [one, two] = p.all("crate");
    p.play(nimble(runner, chain(
      run(runner, one.x - 2),
      push(runner, 1, () => one.x > pa.x + 0.9),
      run(runner, s1 - 11.9),
      scale(runner, home1),
      run(runner, key.x),
      run(runner, s1 - 8),
      leap(runner, s1 - 6.2, s1 - 3, floor),
      run(runner, s2 - 8),
      leap(runner, s2 - 6.2, s2 - 3, floor),
      push(runner, 1, () => two.x > pb.x + 0.9),
      runner.hop(two.x + 2.6),
      run(runner, bars.x + 5, [s2 + 0.8]),
      home(runner, [runner]),
    )));
    return;
  }
  const seat = (b: Bot, i: number, q: { x: number; w: number }) => near(b, q.x + q.w - 0.9 - i * 1.5);
  const inside = (bots: Bot[]) => bots.every((b) => b.home || b.x > bars.x + 2.2);
  const last = haunted.length > 1 ? rest[rest.length - 1] : runner;
  const keep = (b: Bot) => (b === last ? chain(leap(b, pc.x - 2.6, pc.x + 1.4, ground - 2.25), b.wait(() => inside(free) && !ghosts(b, ECHO).some((g) => g.st && g.x > b.x - 3 && g.x < b.x + 11), 20000, "the holders")) : b.pause(0));
  let back = false;
  p.play(...free.map((b, i) => chain(run(b, pa.x + pa.w - 0.9 - i * 1.5), seat(b, i, pa))));
  p.play(
    nimble(runner, chain(run(runner, s1 - 11.9), scale(runner, home1), run(runner, key.x), run(runner, 27), (function* () { back = true; yield; })(), run(runner, pc.x - 2.6, [s2 + 0.8]), keep(runner), home(runner, [runner]))),
    ...free.map((b, i) => nimble(b, chain(b.wait(() => back, 40000, "the key"), b.pause(i * 500), scale(b, climb(s2)), run(b, pb.x + pb.w - 0.9 - i * 1.5), seat(b, i, pb), b.wait(() => inside(haunted), 40000, "the others"), b.pause(i * 100), home(b, [runner, b])))),
    ...rest.map((b, i) => nimble(b, chain(b.wait(() => back, 40000, "the key"), b.pause(i * 60), run(b, b === last ? pc.x - 2.6 : door.x - 2 - i * 1.6, [s2 + 0.8]), keep(b), home(b, [runner, b])))),
  );
}

function* stay(b: Bot, x: number, done: () => boolean): Moves {
  for (let ms = 0; !done(); ms += 16) {
    if (ms > 30000) throw new Error(`${b.sid} waited half a minute at ${b.x.toFixed(1)}`);
    if (Math.abs(b.x - x) > 0.9 && b.ground) b.move(b.x < x ? 1 : -1);
    else if (Math.abs(b.x - x) < 0.3 || !left(b)) b.move(left(b) || blind.has(b.pack) ? 0 : -1);
    yield;
  }
  b.move(0);
}

function bigOne(p: Pack): void {
  const L = p.level;
  const { key, door } = L;
  assert.ok(key && door);
  const [G, H, U] = [42, 35.25, 38.5];
  const [pa, pb] = L.plates;
  const gx = L.gates[0].x;
  const wx = gx + 42;
  const need = pa.need;
  const [log, ...steps] = p.all("crate");
  const step = steps[steps.length - 1];
  const giant = p.all("ghost")[0];
  const behind = (b: Bot) => Math.min(...p.bots.filter((o) => !o.home).map((o) => o.x)) - ghosts(b, BIG)[0].x;
  const eye = (b: Bot, dir = -1) => (dir > 0 || behind(b) < 11 ? turn(b, dir) : b.pause(16));
  const team = (jobs: (b: Bot, i: number) => Moves) => {
    let open = p.n;
    p.play(...ahead(p.bots).map(jobs).map((m, i) => watch(ahead(p.bots)[i], m, () => open--, () => !open)));
  };
  const guard = function* (b: Bot, done: () => boolean): Moves {
    for (let ms = 0; !done(); ms += 16) {
      if (ms > 30000) throw new Error(`${b.sid} kept watch for half a minute at ${b.x.toFixed(1)}`);
      if (b.ground && behind(b) < 11 && !left(b)) yield* turn(b, -1);
      yield;
    }
  };
  const watch = function* (b: Bot, m: Moves, ready: () => void, done: () => boolean): Moves {
    yield* m;
    ready();
    yield* guard(b, done);
  };
  const stairs = [23.9, 28.9, 33.9, 42.3];
  team((b, i) => chain(run(b, L.crates[0].x - 1.4 - i * 1.6, stairs), i < need ? push(b, 1, () => log.y > H + 1) : eye(b)));
  if (p.n === 1) {
    const [b] = p.bots;
    p.play(chain(run(b, pa.x - 4.4), push(b, 1, () => steps[0].x > pa.x + 0.9), b.hop(pa.x + 2.6), run(b, step.x - 1.4, [gx + 16.4]), push(b, 1, () => step.x > wx - 3.2)));
  } else {
    const party = p.n - need;
    const spot = (i: number) => (i < party ? gx - 1.1 - i * 1.55 : pa.x + pa.w - 0.8 - (i - party) * 1.5);
    const set = () => ahead(p.bots).slice(party).every((o) => o.x > pa.x);
    team((b, i) => chain(run(b, spot(i)), i < party ? guard(b, set) : stay(b, spot(i), set), eye(b)));
    team((b, i) => chain(i < party ? b.pause(0) : near(b, spot(i), 800), eye(b), b.pause(300)));
    const line = ahead(p.bots);
    const beyond = () => line[0].x > pb.x && line.slice(1, party).every((o) => o.x > pb.x + 1.7);
    team((b, i) => (i < party ? i ? chain(run(b, gx + 15.9 - i * 1.55), eye(b)) : chain(run(b, pb.x + 0.8), stay(b, pb.x + 0.8, () => line.slice(party).every((o) => o.x > gx + 2.4))) : chain(stay(b, spot(i), beyond), b.pause(500), run(b, pb.x - 0.8 - (i - party) * 1.6), near(b, pb.x - 0.8 - (i - party) * 1.6, 1200), eye(b))));
    const [pusher] = ahead(p.bots);
    const away = () => step.x > wx - 3.2;
    team((b) => (b === pusher ? chain(run(b, step.x - 1.4, [gx + 16.4]), push(b, 1, away)) : guard(b, away)));
  }
  const up = (b: Bot) => chain(run(b, step.x - 1.4, [gx + 16.4]), leap(b, step.x - 1.4, step.x + 1.4, G - 1.5), leap(b, step.x + 1.4, wx + 1.6, U));
  const stalk = function* (b: Bot, x: number): Moves {
    let hop = 0;
    for (let ms = 0; b.x > x + 0.3 || !b.ground; ms += 16) {
      if (ms > 30000) throw new Error(`${b.sid} never drove it off, at ${b.x.toFixed(1)}, it is at ${giant.x.toFixed(1)}`);
      const free = b.x - giant.x > 6.5 || !b.ground;
      b.move(free || !left(b) ? -1 : 0);
      if (b.ground && b.x < wx + 23.1 && b.x > wx + 22.1) hop = 400;
      b.press(hop > 0);
      hop = Math.max(0, hop - 16);
      yield;
    }
    b.move(0);
    b.press(false);
  };
  const [runner] = ahead(p.bots);
  team((b, i) => {
    if (b === runner) return chain(up(b), run(b, key.x, [wx + 19.9, wx + 29.9, wx + 33.9]), stalk(b, wx + (p.n > 1 ? 18.5 : 10.5)));
    return chain(b.pause(i * 500), up(b), run(b, wx + 17 - i * 1.6), eye(b, i === 1 && p.n > 3 ? 1 : -1));
  });
  team((b) => chain(turn(b, b === ahead(p.bots)[1] && p.n > 3 ? 1 : -1), b.wait(() => ghosts(b, BIG)[0].x < door.x - 8, 20000, "it to back off")));
  leave(p);
}

const LEVELS: [string, (p: Pack) => void][] = [["Don't Blink", dontBlink], ["Stay in the Light", stayInTheLight], ["Both Ways", bothWays], ["Echo Alley", echoAlley], ["The Big One", bigOne]];

function eaten(part: number, n: number, solution: (p: Pack) => void): void {
  assert.throws(() => clears(NIGHT + part, n, solution), /died of ghost/);
}

function linger(p: Pack, ms: number): void {
  p.idle(ms);
  if (p.deaths) throw new Error(p.last);
}

function blindly(solution: (p: Pack) => void) {
  return (p: Pack) => {
    blind.add(p);
    solution(p);
  };
}

describe("lantern night", () => {
  for (const [i, [name, solution]] of LEVELS.entries()) {
    for (const n of [1, 3, 8]) it(`${name} is cleared by ${n}`, () => void clears(NIGHT + i, n, solution));
    it(`${name} is fair to 4 on a slow connection`, () => void clears(NIGHT + i, 4, solution, { lag: 300, jitter: 40 }));
  }
  it("Don't Blink catches a pack that never looks back", () => eaten(0, 3, blindly(dontBlink)));
  it("Stay in the Light catches friends who leave the lantern behind", () =>
    eaten(1, 3, (p) => {
      const [lead, ...rest] = ahead(p.bots);
      p.play(lead.walk(21.5));
      p.play(...rest.map((b, i) => run(b, 62 - i * 1.6, [35.8])));
      linger(p, 6000);
    }));
  it("Both Ways catches a pack that keeps looking right on the lift", () => eaten(2, 3, blindly(bothWays)));
  it("Echo Alley catches a dog that stops for a rest", () =>
    eaten(3, 1, (p) => {
      p.play(run(p.bots[0], 28));
      linger(p, 9000);
    }));
  it("The Big One catches a pack that never turns round", () => eaten(4, 3, blindly(bigOne)));
});
