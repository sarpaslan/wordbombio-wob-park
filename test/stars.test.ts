import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { startOf } from "../client/levels.js";
import { Crew, all, leaping, type Pup } from "./pilot.js";
import { Pack, clears, noErrors, park, type Bot, type Moves, type Solution } from "./play.js";

afterEach(noErrors);

type Stop = [number, number, { from?: number; tol?: number; sure?: number; when?: () => boolean }?];

function* aboard(q: Pup, i: number, side = -1): Moves {
  const b = q.L.barrels[i];
  const inside = () => Number(q.me.fields.br) === i + 1;
  for (let tries = 0; tries < 12 && !inside(); tries++) {
    yield* q.go(b.x + side * 1.6, { tol: 0.4, until: inside, pass: false });
    q.bot.press(true);
    for (let t = 0; t < 70 && !inside(); t++) {
      q.bot.move(Math.abs(b.x - q.x) < 0.3 ? 0 : Math.sign(b.x - q.x));
      if (t > 12) q.bot.press(false);
      yield;
    }
    q.bot.press(false);
    q.bot.move(0);
  }
  assert.ok(inside(), `${q.bot.sid} never got into barrel ${i}, at ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`);
}

function* soar(q: Pup, steer: (x: number, y: number) => number, until: () => boolean): Moves {
  for (let left = 900; !until(); left--) {
    assert.ok(left > 0, `${q.bot.sid} never came down, at ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`);
    q.bot.move(steer(q.x, q.y));
    yield;
  }
  q.bot.move(0);
}

function hopping(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const G = 52;
  const C = 47;
  const M = 31;
  const up = (q: Pup): Stop[] => [[14, G], [20, G + 3], [26.4, G, { from: 23.6 }], [33.6, G], [37.4, C, { from: 33.6 }], [45.6, C], [55.2, 44, { from: 46.2 }], [65.6, 40.5, { from: 57.2, sure: 8, when: () => q.alone(58.4, 63.6) }], [57, 35.5, { from: 64.8, sure: 8, when: () => q.alone(58.4, 63.6) }], [65.2, M, { from: 58.4 }]];
  c.each(function* (q): Moves {
    yield* q.climb(up(q));
    yield* q.line(78.4);
  });
  const shelf = L.key!.y + 1.5;
  const k = Math.round((M - 5.1 - shelf) / 1.5);
  const team = [...c.pups].sort((a, b) => b.x - a.x).slice(0, k + 1);
  if (k) p.play(c.tower(79.6, team));
  const top = team[k];
  p.play(top.leap(83.2, { y: shelf, ride: true, tol: 1.7, drift: k ? 28 : undefined, from: k ? undefined : 79.6 }));
  p.play(top.go(83.8, { until: () => top.y > shelf + 1 }));
  let early = 0;
  c.each(function* (q): Moves {
    yield* q.wait(() => q.y > shelf - 0.1 && (q !== team[k] || q.ground), "the key");
    if (q.rides) yield* q.off(1);
    yield* q.go(89, { pass: false, until: () => q.x > 88 && q.y > M - 0.1 });
    yield* aboard(q, 0);
    if (n === 1) {
      yield* q.bot.pause(150);
      yield* q.bot.fire(0);
    }
    yield* soar(q, (x, y) => (y < 14 && x < 63 ? -1 : 0), () => q.ground && q.y < 20);
    q.side = 1;
    yield* q.climb([[57.5, 15], [55.6, 13], [54, 13]]);
    yield* q.line(42.2);
    if (n > 4) yield* q.climb([[42.2, 13], [34.6, 14, { from: 41.6 }], [25, 12.5, { from: 33.2 }], [16, 13, { from: 23.7 }]]);
    else yield* q.dash([[34.6, 41.6], [25, 33.6], [16, 24]], 13, { when: () => q.alone(24, 38) });
    if (q !== top && !top.home) {
      yield* q.go(1 + 1.55 * early++, { tol: 0.5, pass: false });
      yield* q.wait(() => top.home, "the key");
    }
    yield* q.go(13.5, { until: () => q.home });
  });
}

function flipping(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const T = 14;
  const B = 36.5;
  const row = Math.ceil(n * 1.6);
  const s = L.solids[0].x + 4;
  const S = s + 38 + 2 * row;
  const u = s + 30 + row;
  const w = Math.max(4.5, row + 2) + 5;
  const lw = L.movers[0].w;
  const [lead] = c.pups;
  const parity = (q: Pup) => q.kind("dog").reduce((sum, d) => sum + Number(d.fields.jc), 0) & 1;
  const hop = function* (q: Pup): Moves {
    yield* q.wait(() => q.ground, "the ground");
    q.bot.press(true);
    yield* q.bot.pause(100);
    q.bot.press(false);
    yield* q.bot.pause(100);
    yield* q.wait(() => q.ground, "the ground");
  };
  const flip = function* (q: Pup, side: number): Moves {
    while (parity(q) === side) {
      yield* hop(q);
      yield* q.bot.pause(p.lag * 2 + 60);
    }
  };
  const walk = { pass: false, tol: 0.4 };
  const file = (at: (k: number) => number) => {
    for (let tries = 0; tries < 5; tries++) {
      const line = [...c.pups].sort((a, b) => b.x - a.x);
      c.each((q) => {
        let left = 300;
        return q.go(at(line.indexOf(q)), { ...walk, until: () => left-- < 0 });
      });
      if (line.every((q, k) => Math.abs(q.x - at(k)) < 0.7 && Math.abs(q.y - line[0].y) < 0.2)) return line;
    }
    throw new Error(`${c} stand in no line`);
  };
  for (const q of c.pups) q.quiet = true;
  p.play(lead.go(s + 19.4, walk));
  p.play(lead.leap(s + 22, { y: T }));
  p.play(lead.go(u - 1, walk));
  let out = 1;
  c.each(function* (q, k): Moves {
    if (k === 0) {
      while (out < n) {
        if (parity(q) === 1) yield;
        else {
          yield* q.bot.pause(p.lag + 100);
          if (parity(q) === 0 && out < n) yield* hop(q);
        }
      }
      return;
    }
    yield* q.go(s + 26.2 - 1.6 * (k - 1), { ...walk, until: () => q.y > T + 1 && q.x > s + 25.9 });
    yield* q.wait(() => out === k, "its turn");
    yield* q.go(s + 25.9, walk);
    while (q.y > T + 0.2) {
      yield* q.wait(() => parity(q) === 1 && q.ground, "the way out", s + 25.9);
      yield* q.follow(leaping(s + 28.6, undefined, 24));
      yield* q.bot.pause(60);
    }
    out++;
    yield* q.go(u - 1 - 1.6 * k, walk);
  });
  p.play(flip(lead, 1));
  file((k) => u + 3.4 + row - 1.6 * k);
  p.play(flip(lead, 0));
  const offs = [0, 5, 10, 5, 0, 0];
  for (let k = 0; k < 5; k++) {
    const left = S + Math.max(offs[k], offs[k + 1]);
    const right = S + w + Math.min(offs[k], offs[k + 1]) - (k === 4 ? 6 : 0);
    const y = T + 4.5 * k;
    const [first] = file((k) => left + 1.1 + 1.6 * (n - 1 - k) + Math.max(0, (right - left - 1.6 * n - 0.6) / 2));
    p.idle(p.lag + 100);
    p.play(hop(first));
    c.each((q) => q.wait(() => q.y > y + 2.8 && q.ground, "the next floor"));
  }
  for (const q of c.pups) q.quiet = false;
  const F = L.movers[0].x + lw + 0.5;
  const line = file((k) => F + 1.2 + 1.6 * (n - 1 - k)).reverse();
  const cap = line[0];
  p.play(flip(cap, 0));
  const { period } = L.movers[0];
  const leg = period / 12;
  const age = (i: number) => (cap.clock / 60 + i * 3 * leg) % period;
  const gone = (i: number, d: number) => age(i) > leg * d - 0.12 && age(i) < leg * d + 0.4;
  c.each(function* (q): Moves {
    const seat = F - 0.5 - lw + 0.95 + 1.55 * line.indexOf(q);
    const reach = () => (q.x - seat) / 6.5 + 0.4;
    q.quiet = true;
    let i = -1;
    while (q.x > F - 0.6) {
      yield* q.wait(() => {
        i = [0, 1, 2, 3].findIndex((k) => age(k) > 0.1 && age(k) < leg * 2 - reach());
        return i >= 0;
      }, "the ferry");
      yield* q.go(seat, { ...walk, tol: 0.25, sure: 0, until: () => q.x > F - 0.3 && age(i) > leg * 1.85 && age(i) < leg * 4 });
      if (q.x > F - 0.6) yield* q.go(F + 0.9, { ...walk, sure: 0 });
    }
    for (const stop of [3, 4]) {
      yield* q.wait(() => gone(i, stop), "the next wall");
      if (c.pups.every((o) => o === q || o.me.parent !== q.me.parent || o.x > q.x)) {
        q.bot.press(true);
        yield* q.bot.pause(90);
        q.bot.press(false);
      } else yield* q.bot.pause(600);
    }
    yield* q.wait(() => gone(i, 5) || (age(i) > leg * 5 && age(i) < leg * 6.2), "the far side");
    yield* q.go(5, { until: () => q.home });
  });
}

function coloring(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const G = 46;
  const M = 32.5;
  const P = 28;
  const row = Math.ceil(n * 1.6);
  const home = 14 + row;
  const b = home + 18;
  const g = L.gates[0].x;
  const gr = (L.gates[1] ?? L.gates[0]).x;
  const gr0 = Math.max(...L.solids.filter((z) => z.y === P).map((z) => z.x + z.w)) - 3.5;
  const team = (q: Pup) => Number(q.me.fields.s) & 1;
  const own = [0, 1].map((k) => c.pups.filter((q) => team(q) === k));
  const [oranges, indigos] = own;
  const stair = (side: number) => L.solids.filter((z) => z.team === side && z.h === 0.5 && z.y < G - 1 && z.y > M + 1).sort((u, v) => v.y - u.y);
  const x0 = Math.min(...stair(0).map((z) => z.x));
  const x1 = Math.max(...stair(0).map((z) => z.x + z.w));
  const s = x0 - 40;
  const held = (i: number) => {
    const z = L.plates[i];
    return Number(c.pups.filter((q) => Math.abs(q.y - z.y) < 0.3 && Math.abs(q.x - z.x - z.w / 2) < z.w / 2 + 0.5).length) >= z.need;
  };
  c.each(function* (q): Moves {
    const k = team(q);
    if (k) yield* q.climb([[s + 12, G], [s + 19.5, G + 2.25, { from: s + 13.6 }], [s + 24, G, { from: s + 20.4 }], [s + 32, G]]);
    else yield* q.climb([[s + 24, G], [s + 31.5, G + 2.25, { from: s + 25.6 }], [s + 36, G, { from: s + 32.4 }]]);
    const steps = stair(k);
    const inner = (z: { x: number; w: number }) => (z.x < x0 + 1 ? z.x + z.w - 0.9 : z.x + 0.9);
    const first = steps[0].x - 0.9;
    const near = steps[0].x < x0 + 1 ? x0 + 0.8 : steps[0].x + 0.8;
    const stops: Stop[] = [[first - 0.8, G], [near, steps[0].y, { from: first }], [inner(steps[0]), steps[0].y]];
    for (const z of steps.slice(1)) stops.push([inner(z), z.y, { tol: 2.6 }]);
    const edge = k ? x1 - 0.9 : x0 + 0.9;
    if (n === 1) stops.push([inner(steps[4]), steps[4].y], [x1 - 2.8, M], [x1 + 1.4, M]);
    else stops.push([edge, steps[4].y], [k ? x1 + 1.4 : x0 - 1.4, M]);
    yield* q.climb(stops);
    if (n === 1) return;
    const i = own[k].filter((o) => o !== q && Math.abs(o.y - M) < 0.4 && (k ? o.x > q.x : o.x < q.x)).length;
    const plate = L.plates[k];
    if (k === 0) {
      yield* q.line(i < plate.need ? plate.x + 1 + 1.6 * i : plate.x + plate.w + 1.2 + 1.6 * (i - plate.need));
    } else yield* q.line(gr - 1.2 - 1.6 * i);
  });
  if (n === 1) {
    const [q] = c.pups;
    const roof = () => p.all("crate")[0];
    const r = L.solids.filter((z) => z.team === 1 && z.y === P)[0].x;
    p.play(q.climb([[gr0 + 4.4, M], [gr0 + 7, M - 2.25], [gr0 + 2.6, P, { from: gr0 + 6.2 }]]));
    p.play(q.leap(r - 1, { y: P, from: r + 4 }));
    p.play(q.go(g - 3, { until: () => Number(roof().y) > P + 1 }));
    p.play(q.go(r + 1.4, { until: () => q.y > P + 1 }));
    p.play(q.wait(() => q.ground, "the room"));
    p.play(q.go(g + 5.4, { tol: 0.2 }));
    p.play(q.leap(g + 3.7, { y: M - 1.5 }));
    p.play(q.go(g - 1.3));
    p.play(q.go(b + 6.8));
    p.play(q.go(b - 5.2, { tol: 0.15 }));
    p.play(q.leap(b - 7.4, { y: M - 1.25 }));
    p.play(q.leap(b - 13.4, { y: M, from: b - 9.2 }));
    c.leave();
    return;
  }
  const top = L.plates[1];
  c.each(function* (q): Moves {
    if (team(q)) {
      yield* q.climb([[gr + 4.4, M], [gr + 7, M - 2.25], [gr + 2.6, P, { from: gr + 6.2 }]]);
      yield* q.line(g + 14);
      yield* q.bot.pause(p.lag + 60);
      const i = indigos.filter((o) => o.x < q.x && o.y < P + 0.2).length;
      if (i < top.need) {
        yield* q.line(top.x + 0.9 + 1.55 * i);
        yield* q.wait(() => oranges.every((o) => o.x < g - 0.5), "the oranges");
      } else yield* q.wait(() => held(1) || oranges.every((o) => o.x < g - 0.5), "the plate");
      yield* q.go(g - 1.8, { until: () => q.y > P + 1 });
      yield* q.wait(() => q.ground, "the bank");
    } else {
      yield* q.wait(() => held(1) && indigos.every((o) => o.x > gr + 2.6 || o.y < P + 0.2), "the gate");
      yield* q.go(g - 1.2, { until: () => q.x < g - 1.1 });
      yield* q.line(b + 1.2);
    }
  });
  const { trips, on } = { trips: oranges.length, on: [-1, -1, -1] };
  const enter = (q: Pup, k: number, i: number, x: number) => q.wait(() => {
    if (on[k] !== -1 && on[k] !== i) return false;
    on[k] = i;
    return true;
  }, `plank ${k}`, x);
  const settled = (q: Pup, on: Pup) => q.y < M - 1.2 && Math.abs(q.vx) < 0.4 && Math.abs(q.x - on.x) < 0.6;
  const hopOn = function* (q: Pup, to: Pup): Moves {
    while (!(q.rides && q.y < to.y - 1.2)) {
      yield* q.wait(() => q.ground, "the ground");
      yield* q.leap(to.x, { y: to.y - 1.5, tol: 0.7, ride: true, until: () => q.rides });
    }
    yield* q.go(to.x, { ride: true, tol: 0.3, pass: false, until: () => !q.rides });
  };
  const line = [...oranges].sort((u, v) => u.x - v.x);
  const riders = [...indigos].sort((u, v) => u.x - v.x);
  const last = riders.length - 1;
  const step = line.map(() => 0);
  const spot = (i: number) => b + 1.2 + 1.55 * i;
  c.each((q) => (team(q) ? q.line(spot(trips) + 0.8) : q.go(spot(line.indexOf(q)), { tol: 0.25, pass: false })));
  riders.sort((u, v) => u.x - v.x);
  c.each(function* (q): Moves {
    const mine = team(q) ? riders.indexOf(q) : line.indexOf(q);
    if (team(q) === 0) {
      const mate = riders[Math.min(mine, last)];
      const spare = mine > last;
      yield* q.wait(() => mine === 0 || step[mine - 1] > 1, "its turn");
      if (!spare) {
        step[mine] = 1;
        yield* q.wait(() => mate.rides && settled(mate, q), "the rider");
      }
      yield* enter(q, 0, mine, q.x);
      yield* q.go(b - 4.9, { tol: 0.2, pass: false });
      step[mine] = 2;
      if (spare) yield* q.wait(() => step[last] > 4 && mate.x > b - 7.9 && Math.abs(mate.vx) < 0.4, "the way back");
      else yield* q.wait(() => mate.y > M - 0.2 && Math.abs(mate.x - b + 7.5) < 0.4 && Math.abs(mate.vx) < 0.4, "the friend");
      yield* hopOn(q, mate);
      step[mine] = 3;
      on[0] = -1;
      yield* q.wait(() => q.x < b - 10 && Math.abs(q.vx) < 0.3, "the ride");
      yield* enter(q, 2, mine, q.x);
      yield* q.go(b - 13.4, { tol: 0.2, ride: true, pass: false, until: () => q.y > M - 0.1 && q.x < b - 13.2 });
      step[mine] = 5;
      if (mine === last && trips > riders.length) {
        yield* q.go(b - 21.4, { pass: false });
        on[2] = -1;
      } else {
        yield* q.wait(() => mate.rides && settled(mate, q), "the rider");
        yield* q.go(b - 21.4, { pass: false });
        on[2] = -1;
        yield* q.wait(() => !mate.rides, "the rider to leave");
      }
      yield* q.line(Math.min(10.5, home - 7));
      return;
    }
    const ways = mine === last && trips > riders.length ? [mine, mine + 1] : [mine];
    for (const i of ways) {
      const horse = line[i];
      if (i === mine) {
        yield* q.wait(() => step[i] === 1, "the horse");
        const back = line[trips - 1];
        yield* q.go(back.x + 2.1, { tol: 0.4, pass: false });
        yield* hopOn(q, back);
        if (back !== horse) yield* q.go(horse.x, { ride: true, tol: 0.3, pass: false });
        yield* q.wait(() => step[i] === 2 && q.x < b - 4 && Math.abs(q.vx) < 0.3, "the end of the plank");
        yield* enter(q, 1, i, q.x);
        yield* q.go(b - 7.5, { tol: 0.2, ride: true, pass: false });
      } else {
        yield* q.wait(() => step[i] === 2, "the last one");
        yield* q.go(b - 7.5, { tol: 0.2, pass: false });
      }
      yield* q.wait(() => step[i] === 3 && settled(horse, q), "the passenger");
      yield* q.go(b - 10.9, { tol: 0.2, pass: false });
      yield* q.wait(() => step[i] === 5, "the passenger to leave");
    }
    const horse = line[ways[ways.length - 1]];
    yield* hopOn(q, horse);
    on[1] = -1;
    yield* q.wait(() => q.x < b - 19.6 && Math.abs(q.vx) < 0.3, "the far bank");
    yield* q.go(b - 22.6, { ride: true, pass: false });
    yield* q.line(Math.min(10.5, home - 7));
  });
  c.leave(c.pups.find((q) => q.kind("key").some((z) => z.parent === q.me.id)));
}

function warping(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const G = 30;
  const F = G - 11;
  const T = G - 3.5;
  const v = L.springs[1].x;
  const p1 = L.portals[1].x;
  const come = (q: Pup) => q.line(v - 2.6, { until: () => q.x > p1 + 3 });
  const [, , , , , , low] = L.portals;
  const e = low.x;
  const sw = low.w;
  const x1 = e + sw;
  const k = n > 3 ? 1 : 0;
  const aim = (q: Pup, to: number) => {
    const off = to - q.x - q.vx * 0.05;
    return Math.abs(off) < 0.15 ? 0 : Math.sign(off);
  };
  const rise = function* (q: Pup, spring: number, hole: number, to: number, high: number, near = 1): Moves {
    const at = spring + 1 - 2.4 * near;
    while (q.y > high + 0.4) {
      yield* q.go(at, { tol: 0.3, pass: false });
      yield* q.wait(() => c.pups.every((o) => o === q || Math.abs(o.x - spring - 1) > 1.8 || o.y > G - 0.1), "the spring", at);
      yield* soar(q, (x, y) => aim(q, y < F - 0.05 && Math.abs(x - hole - 1.5) < 9 ? to : y < F + 1.5 && Math.abs(x - hole - 1.5) < 2 ? hole + 1.5 : spring + 1), () => q.ground && q.y < G - 0.8);
    }
  };
  const got = (i: number) => c.pups[0].kind("bone").some((z) => Number(z.fields.i) === i && Boolean(z.fields.on));
  const right = n === 1 ? c.pups : c.pups.slice(0, Math.max(k + 1, Math.floor(n / 2)));
  const left = n === 1 ? c.pups : c.pups.filter((q) => !right.includes(q)).slice(-2).reverse();
  const idle = c.pups.filter((q) => !right.slice(0, 2).includes(q) && !left.includes(q));
  const upper = right.slice(0, 2);
  const shelf = L.bones.find((z, i) => i > 1 && z.gate === 0);
  const nth = L.bones.findIndex((z) => z === shelf);
  const leftward = function* (q: Pup, i: number): Moves {
    yield* q.bot.pause(i * 900);
    yield* rise(q, 1, 5, 10.4 - i * 1.6, F, -1);
    if (i === 0) {
      yield* q.dash([[14, 11.3], [18, 14.5]], F - 1.5, { sure: 6, wait: 9.8 });
      yield* q.go(L.bones[0].x, { until: () => got(0) });
    } else yield* q.wait(() => got(0), "the bone");
    yield* q.go(14, { until: () => q.y > F + 2 });
    yield* soar(q, () => 0, () => q.ground);
    yield* q.wait(() => idle.length < 2 || !shelf || got(nth), "the way");
    yield* come(q);
  };
  const rightward = function* (q: Pup, i: number): Moves {
    yield* come(q);
    yield* q.bot.pause(i * 1500);
    yield* rise(q, v, v + 4, v + 9 + 1.6 * (1 - i), F);
    yield* q.go(i || !k ? v + 9.4 : v + 11.9, { pass: false, tol: 0.4 });
  };
  const back = function* (q: Pup, top: Pup): Moves {
    yield* q.go(v + 5.5, { until: () => q.y > F + 0.3 });
    yield* soar(q, (x, y) => aim(q, y > F + 2 ? v + 4.6 + 1.6 * (q === top ? 0 : 1) : v + 5.5), () => q.ground && q.y > G - 2);
    if (q.rides) yield* q.off(1);
  };
  const fetch = function* (): Moves {
    yield* all(...upper.map(rightward));
    if (k) yield* c.tower(v + 11.9, [...upper]);
    const top = [...upper].sort((a, b) => a.y - b.y)[0];
    yield* top.leap(v + 14.4, { y: F - 2 - 1.5 * k, ride: true, tol: 1.6, from: k ? undefined : v + 11.6 });
    yield* top.go(v + 15.6);
    if (n === 1) {
      yield* top.go(x1 + 0.4, { until: () => top.y > T - 2.2 });
      yield* top.climb([[x1 + 0.8, T - 2], [x1 + 4.6, T - 4.25, { from: x1 + 1.7 }], [x1 + 8.7, T - 6.5, { from: x1 + 5.1 }]]);
      yield* top.go(L.bones[nth].x, { until: () => got(nth) });
      yield* top.go(e - 2.6, { until: () => top.y > G - 1 });
      return;
    }
    yield* all(...upper.map(function* (q, i): Moves {
      yield* q.bot.pause(i * 700);
      yield* back(q, top);
    }));
  };
  const over = function* (q: Pup): Moves {
    while (q.x < v + 2.2 || q.y < G - 3) {
      if (q.y < G - 3) yield* back(q, q);
      else yield* q.leap(v + 3.6, { y: G, from: v - 1.1, tol: 2.4, until: () => q.y < G - 7 });
    }
    yield* q.line(e - 2.6);
  };
  const reach = function* (): Moves {
    if (!shelf) return void (yield* all(...idle.map(come)));
    const y = shelf.y + 0.6;
    if (idle.length === 1) {
      const [q] = idle;
      yield* q.go(p1 + 3.4, { until: () => q.x > p1 + 1.8 });
      yield* q.climb([[p1 + 3.2, G], [p1 + 7.2, G - 2.25, { from: p1 + 4.2 }], [p1 + 11.3, y, { from: p1 + 7.7 }]]);
      yield* q.go(shelf.x, { until: () => got(nth) });
      yield* q.go(p1 + 14.2, { until: () => q.y > y + 1 });
      yield* q.wait(() => q.ground, "the ground");
      yield* over(q);
      return;
    }
    const at = shelf.x + 3.4;
    yield* all(...idle.map((q, i) => q.go(at + 2.4 + 1.6 * (idle.length - 1 - i), { tol: 0.5, pass: false, until: () => q.x > p1 + 3 && idle.some((o) => o !== q && o.x > q.x && o.x < q.x + 1.7) })));
    const crew = [...idle].sort((a, b) => a.x - b.x).slice(0, 3);
    yield* c.tower(at, crew, -1);
    const top = [...crew].sort((a, b) => a.y - b.y)[0];
    yield* top.leap(shelf.x + 1.2, { y, ride: true, tol: 1.4 });
    yield* top.go(shelf.x, { until: () => got(nth) });
    for (const q of [...crew].filter((o) => o !== top).sort((a, b) => a.y - b.y)) for (let j = 0; j < 5 && q.rides; j++) yield* q.off(1);
    yield* all(...idle.filter((q) => q !== top).map(come), top.go(shelf.x + 5, { until: () => top.y > y + 1 }));
    yield* come(top);
  };
  if (n === 1) {
    p.play(leftward(c.pups[0], 0));
    p.play(fetch());
  } else p.play(...left.map(leftward), fetch(), reach());
  const plate = L.plates[0];
  const holders = n === 1 ? 1 : plate.need;
  const open = () => (n === 1 ? got(L.bones.findIndex((z) => z.gate === 1)) : c.pups.filter((q) => Math.abs(q.y - plate.y) < 0.3 && q.x > plate.x - 0.6 && q.x < plate.x + plate.w + 0.6).length >= holders);
  c.each(over);
  const line = [...c.pups].sort((a, b) => b.x - a.x);
  const fall = function* (q: Pup, into: () => boolean): Moves {
    let side = false;
    yield* soar(q, () => 1, () => q.y > G + 0.2);
    yield* soar(q, (x, y) => {
      if (y < T + 6) side = into() && x1 - x < 1.6 + (T + 14.6 - y) * 0.75;
      if (y < T + 10.4) return aim(q, side ? x1 - 1.2 : e + 6.4);
      if (side && y < T + 15.2) return 1;
      return aim(q, y > T + 12.2 && into === no ? e - 3 : x1 - 6.4);
    }, () => q.ground && (q.x < e - 0.2 || q.x > x1 + 0.2));
  };
  const no = () => false;
  if (n === 1) {
    const [q] = c.pups;
    const [near, high, low2, deep] = L.bones.map((z, i) => (z.gate === 1 ? i : -1)).filter((i) => i >= 0);
    const stars = () => [near, high, low2, deep].every(got);
    const into = () => got(near) && got(high) && got(low2) && got(deep);
    p.play(soar(q, () => 1, () => q.y > G + 0.2));
    p.play(soar(q, (x, y) => {
      if (y < T + 5 || (y < T + 7.3 && got(near) && !got(high))) return aim(q, !got(near) ? e + 2.2 : !got(high) ? x1 - 2.2 : e + 6);
      if (y < T + 11.9) return aim(q, y > T + 7 && !got(deep) ? x1 - 2.2 : e + 6);
      if (y < T + 12.6) return aim(q, x1 - 6.4);
      if (!got(low2) && got(high)) return aim(q, e + 2.2);
      return aim(q, into() ? e - 3 : x1 - 6.4);
    }, () => q.ground && q.x < e - 0.2));
    assert.ok(stars(), "a star bone is missing");
    p.play(q.go(e - 9, { tol: 0.2, until: () => p.all("crate")[0].x < e - 10.6 }));
    p.play(q.leap(p.all("crate")[0].x + 1, { y: T + 20 }));
    p.play(q.leap(e - 13, { y: T + 21.5 }));
    p.play(q.go(e - 16, { until: () => q.kind("key").some((z) => z.parent === q.me.id) }));
    p.play(q.leap(p.all("crate")[0].x + 1, { y: T + 20, from: p.all("crate")[0].x - 1.2 }));
    p.play(q.leap(p.all("crate")[0].x + 4, { y: T + 21.5 }));
    p.play(soar(q, () => 1, () => q.y > T + 21.8));
    p.play(fallOn(q));
    c.leave();
    return;
  }
  c.each(function* (q): Moves {
    const i = line.indexOf(q);
    const turn = () => i === 0 || line[i - 1].y > G + (p.lag ? 5 : 2.6) || (line[i - 1].x < e - 0.5 && line[i - 1].y > G + 2);
    while (!turn()) {
      q.keep(e - 1.9 - 1.6 * line.slice(0, i).filter((o) => o.y < G + 0.2 && o.x < e).length);
      yield;
    }
    if (i < holders) {
      yield* fall(q, no);
      if (n > 1) yield* q.line(plate.x + 0.9 + 1.5 * i);
      if (n > 1) yield* q.wait(() => Math.abs(line[holders].x - L.plates[1].x - 1.5) < 0.9 && line.every((o, j) => j < holders || o.x > x1 + 2), "the others");
      yield* soar(q, () => 1, () => q.y > T + 21.8);
      yield* fallOn(q);
    } else yield* fall(q, open);
    if (i === holders) yield* q.go(L.plates[1].x + 1.5);
    else if (i > holders) yield* q.line(L.plates[1].x);
    else if (i > 0) yield* q.line(L.door!.x + 3.5);
  });
  function* fallOn(q: Pup): Moves {
    yield* soar(q, (x, y) => (y < T + 10.4 ? aim(q, x1 - 1.2) : y < T + 15.2 ? 1 : aim(q, x1 - 6.4)), () => q.ground && q.x > x1 + 0.2);
  }
  c.leave(c.pups.find((q) => q.kind("key").some((z) => z.parent === q.me.id)));
}

function turning(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const F = 40;
  const under = F + 1.5;
  const U = 24;
  const R = U - 3.5;
  const V = R - 5;
  const T = V - 5;
  const row = Math.ceil(n * 1.6);
  const a0 = 12 + row;
  const b = a0 + 16 + row;
  const [plate] = L.plates;
  const g = L.gates[0].x;
  const [first, second] = L.solids.filter((z) => z.flip !== undefined);
  const d = first.x + first.w;
  const e = second.x;
  const f = e + second.w;
  const h = L.turns[4].x - 0.5;
  const w = L.winds[0].x;
  const aim = (q: Pup, to: number) => {
    const off = to - q.x - q.vx * 0.05;
    return Math.abs(off) < 0.15 ? 0 : Math.sign(off);
  };
  const parity = (q: Pup) => q.kind("dog").reduce((sum, z) => sum + Number(z.fields.jc), 0) & 1;
  const flip = function* (q: Pup, side: number): Moves {
    while (parity(q) === side) {
      yield* q.wait(() => q.ground, "the ground");
      q.bot.press(true);
      yield* q.bot.pause(100);
      q.bot.press(false);
      yield* q.bot.pause(200 + p.lag * 2);
      yield* q.wait(() => q.ground, "the ground");
    }
  };
  const got = (q: Pup) => q.kind("bone").some((z) => Number(z.fields.i) === 0 && Boolean(z.fields.on));
  const lines = (to: number) => c.each((q) => q.line(to));
  c.each(function* (q): Moves {
    yield* q.go(a0 + 13.4, { until: () => q.x > a0 + 12 && q.y > F - 0.1 });
    yield* q.line(b - 1.2);
  });
  const low: Pup[] = [];
  const high: Pup[] = [];
  const dive = function* (q: Pup, hole: number, up: boolean): Moves {
    yield* soar(q, () => 1, () => (q.up ? q.y < under - 0.2 : q.y > F + 0.2));
    yield* soar(q, (x, y) => (q.up === up && (up ? y > under + 0.3 : y < F - 0.3) ? 1 : aim(q, hole + 1.5)), () => q.ground && q.up === up);
  };
  const held = () => high.filter((q) => q.ground && Math.abs(q.y - F) < 0.2 && q.x > plate.x - 0.5 && q.x < plate.x + plate.w + 0.5).length >= plate.need;
  if (n === 1) {
    const [q] = c.pups;
    p.play(q.leap(b + 3.9, { y: F, from: b - 0.6 }));
    p.play(q.go(plate.x + 0.2, { until: () => p.all("crate")[0].x > plate.x + 0.2 }));
    p.play(q.go(b + 3.6));
    p.play(soar(q, () => -1, () => q.y > F + 0.2));
    p.play(soar(q, (x, y) => (q.up && y > under + 0.3 ? 1 : aim(q, b + 1.5)), () => q.ground && q.up));
    low.push(q);
    p.play(q.line(g - 1.2));
    p.play(q.go(g + 4.5, { until: () => got(q) }));
    p.play(q.line(first.x - 1.2));
  } else {
    const gone: Pup[] = [];
    const lead = () => c.pups.filter((q) => !gone.includes(q)).sort((u, v) => v.x - u.x)[0];
    c.each(function* (q): Moves {
      yield* q.wait(() => lead() === q && (gone.length === 0 || gone[gone.length - 1].x > b + 6), "its turn");
      const k = gone.push(q) - 1;
      if (k < Math.floor(n / 2)) {
        low.push(q);
        yield* dive(q, b, true);
        yield* q.line(g - 1.2);
        yield* q.wait(held, "the plate");
        yield* q.go(g + 4.5, { pass: false, until: () => q.x > g + 3 });
      } else {
        const i = high.push(q) - 1;
        yield* q.leap(b + 3.9, { y: F, from: b - 0.6 });
        if (i < plate.need) yield* q.go(plate.x + plate.w - 0.8 - 1.55 * i, { pass: false });
        else yield* q.go(plate.x + plate.w + 0.9);
        yield* q.wait(() => got(q) && low.every((o) => o.x > g + 2.4), "the bone");
      }
      yield* q.line(first.x - 1.2);
    });
  }
  const cap = high[0] ?? low[0];
  p.play(flip(cap, 1));
  p.idle(p.lag + 100);
  for (const q of c.pups) q.quiet = true;
  lines(e - 1.2);
  assert.ok(c.pups.every((q) => q.x > d + 0.3), `${c} did not cross`);
  p.play(flip(cap, 0));
  p.idle(p.lag + 100);
  lines(h - 1.2);
  assert.ok(c.pups.every((q) => q.x > f + 0.3), `${c} did not cross`);
  for (const q of c.pups) q.quiet = false;
  const order = [...high].sort((u, v) => v.x - u.x);
  p.play(
    ...order.map(function* (q, i): Moves {
      yield* q.wait(() => i === 0 || order[i - 1].x > h + 6, "its turn");
      yield* q.leap(h + 3.9, { y: F, from: h - 0.6 });
      yield* q.line(w - 1.2);
    }),
    ...[...low].sort((u, v) => v.x - u.x).map(function* (q, i, all): Moves {
      yield* q.wait(() => order.every((o) => o.x > h + 5) && (i === 0 || all[i - 1].x > h + 5), "its turn");
      yield* dive(q, h, false);
      yield* q.line(w - 1.2);
    }),
  );
  const crate = L.crates[L.crates.length - 1];
  const q0 = crate.x - 8;
  const [near, away] = L.rafts;
  const pool = near.x + 4.1;
  const [jet] = L.springs;
  const s = jet.x - 0.5;
  const beats = L.solids.filter((z) => z.beat !== undefined);
  const t = beats[0].x + beats[0].w;
  const z = beats[2].x;
  const rail = () => p.all("crate")[L.crates.length - 1].x;
  c.each(function* (q): Moves {
    yield* q.go(w + 2.5, { pass: false, until: () => q.y < F - 1 || q.x > w + 1 });
    yield* soar(q, (x, y) => (y < U - 0.7 ? -1 : aim(q, w + 2.5)), () => q.ground && q.y < U + 0.1);
    if (n > 1) yield* q.line(crate.x + crate.w + 0.9);
  });
  c.each(function* (q): Moves {
    while (Number(rail()) > q0 + 0.05) {
      q.bot.move(-1);
      yield;
    }
    q.bot.move(0);
  });
  const lane = (j: number) => beats[1].x + 0.9 + 1.62 * j;
  const room = Math.floor((beats[1].w - 1.2) / 1.62) + 1;
  let shot = 0;
  c.each(function* (q): Moves {
    yield* q.climb([[q0 + 5, U], [q0 + 1.6, U - 1.5], [q0 - 1.3, R]]);
    yield* q.line(pool + 1.1);
    yield* q.dash([[near.x + 1.3, pool + 0.6], [away.x + 1.3, near.x + 0.4], [pool - 11.4, away.x + 0.4]], R, { when: () => q.alone(near.x - 1, pool + 0.4), wait: pool + 1.1 });
    yield* aboard(q, 0, 1);
    yield* soar(q, (x, y) => (Number(q.me.fields.br) ? 0 : aim(q, y < V + 1 ? s + 6.5 : s + 8)), () => q.ground && q.y < V + 0.1);
    if (q.rides) yield* q.off(-1);
    while (q.y > T + 0.4) {
      yield* q.go(s + 3.9, { tol: 0.4, pass: false });
      yield* q.wait(() => c.pups.every((o) => o === q || Math.abs(o.x - s - 1.5) > 1.7 || Math.abs(o.y - V) > 5), "the spring", s + 3.9);
      yield* soar(q, (x, y) => (y < T - 0.05 ? -1 : aim(q, s + 1.3)), () => q.ground && q.y < V - 0.8);
    }
    if (q.rides) yield* q.off(-1);
    const k = shot++;
    yield* q.line(t + 1.1);
    yield* q.step(lane(k % room), { y: T, tol: 0.7, stay: 40, wait: t + 1.1 });
    yield* q.step(z - 1.4, { y: T, tol: 0.6, stay: 10 });
    yield* q.line(L.door!.x + 4.4);
  });
  c.leave(c.pups.find((q) => q.kind("key").some((k) => k.parent === q.me.id)));
}

describe("starlight", () => {
  const first = startOf("stars");
  const ways: [string, Solution][] = [
    ["Moon Hop", hopping],
    ["Flip Side", flipping],
    ["True Colors", coloring],
    ["Wormhole", warping],
    ["Upside Down", turning],
  ];
  for (const [i, [name, way]] of ways.entries()) {
    for (const n of [1, 3, 8]) it(`${name} clears with ${n}`, () => void clears(first + i, n, way));
    it(`${name} clears with 4 at 300 ms`, () => void clears(first + i, 4, way, { lag: 300, jitter: 40 }));
  }
  it("Upside Down clears with 4 at 500 ms", () => void clears(first + 4, 4, turning, { lag: 500, jitter: 40 }));

  const open = (part: number, n: number) => new Pack(park(n, { lv: first + part }), n);
  const put = (p: Pack, b: Bot, x: number, y: number, up = 0) => p.t.game.world.set(b.e, { x, y, up, parent: null, vx: 0, vy: 0 });
  const shove = function* (b: Bot, dir: number, ms = 1500): Moves {
    b.move(dir);
    yield* b.pause(ms);
    b.move(0);
  };

  it("Moon Hop hangs its key too high for one dog", () => {
    const p = open(0, 4);
    const [a] = p.bots;
    const { key } = p.level;
    assert.ok(key);
    put(p, a, key.x - 3.5, key.y + 11);
    p.idle(900);
    const floor = a.y;
    p.play(a.hop(key.x, 1200));
    assert.ok(Math.abs(a.y - floor) < 0.1, `it got up to ${a.y}`);
  });

  it("Flip Side keeps a wall until somebody jumps", () => {
    const p = open(1, 4);
    const [a] = p.bots;
    const wall = p.level.solids.filter((s) => s.flip === 0 && s.h === 5)[0];
    put(p, a, wall.x - 3, wall.y + wall.h);
    p.idle(200);
    p.play(shove(a, 1));
    assert.ok(a.x < wall.x, "it walked through the wall");
    p.play(a.jump());
    p.idle(900);
    p.play(shove(a, 1, 900));
    assert.ok(a.x > wall.x + wall.w, "the wall stayed");
  });

  it("True Colors carries nobody on the wrong colour", () => {
    const p = open(2, 2);
    const [a, b] = p.bots;
    const plank = p.level.solids.filter((s) => s.team === 0)[0];
    for (const q of [a, b]) put(p, q, plank.x + (q === a ? 2 : 6), plank.y);
    p.idle(900);
    assert.ok(Math.abs(a.y - plank.y) < 0.05, "orange fell");
    assert.ok(b.y > plank.y + 1, "indigo stood on orange");
  });

  it("Wormhole falls forever until a friend holds the plate", () => {
    const p = open(3, 4);
    const [a, b, c] = p.bots;
    const [shaft] = p.level.winds;
    const gate = p.level.gates[1];
    const [plate] = p.level.plates;
    put(p, a, shaft.x + 5, shaft.y + 3);
    put(p, b, gate.x + 3, gate.y + gate.h);
    let laps = 0;
    let last = a.y;
    p.frames.push(() => {
      if (a.y < last - 10) laps++;
      last = a.y;
    });
    p.play(a.pause(9000), shove(b, -1));
    assert.ok(laps > 1, "the fall ended");
    assert.ok(b.x > gate.x + gate.w, "it walked through the gate");
    put(p, c, plate.x + 1.5, plate.y + plate.h);
    p.idle(900);
    p.play(b.wait(() => (b.move(-1), b.x < gate.x), 2000, "the gate"));
  });

  it("Upside Down lets the hanging half on only with the plate held", () => {
    const p = open(4, 4);
    const [a, b, c] = p.bots;
    const [gate] = p.level.gates;
    const [plate] = p.level.plates;
    put(p, a, gate.x - 3, gate.y, 1);
    p.idle(200);
    p.play(shove(a, 1));
    assert.ok(a.x < gate.x && a.me.fields.up, "it got past the gate");
    for (const [i, q] of [b, c].entries()) put(p, q, plate.x + 1.2 + i * 1.6, plate.y + plate.h);
    p.idle(900);
    p.play(shove(a, 1, 900));
    assert.ok(a.x > gate.x + gate.w && a.me.fields.up, "the gate stayed shut");
  });
});
