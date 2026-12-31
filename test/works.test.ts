import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { startOf } from "../client/levels.js";
import { Crew, all, type Pup } from "./pilot.js";
import { Pack, clears, noErrors, park, type Bot, type Moves, type Solution } from "./play.js";

afterEach(noErrors);

function* holding(team: Pup[], spots: (k: number) => number, until: () => boolean): Moves {
  yield* all(...team.map((q, k) => q.wait(until, "the others", spots(k))));
}

const found = (p: Pack, gate: number) => p.all("bone").every((b) => p.level.bones[Number(b.i)].gate !== gate || Boolean(b.on));

function assembly(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const [one, two, three] = [40, 31, 22];
  const n = p.n;
  const hold = L.plates[0].need;
  const solo = n === 1;
  const arrived: Pup[] = [];
  const upper: Pup[] = [];
  let back = 0;
  const open = () => p.t.game.world.all("dog").length > 0 && arrived.filter((q) => q.x > L.plates[0].x - 0.6 && q.x < L.plates[0].x + L.plates[0].w + 0.6 && q.y > two - 0.2).length >= hold;
  function* stairs(q: Pup): Moves {
    if (q.y > two - 0.2 && q.x > 38) yield* q.go(38.6);
    yield* q.climb([[q.x > 30 ? 38.6 : 26, two], [q.x > 30 ? 35.4 : 29.6, two - 2.25], [25, two - 4.5, { from: 29 }], [29.4, two - 6.75, { from: 26 }], [33.8, three, { from: 31.6 }]]);
  }
  const crate = () => p.all("crate")[0];
  c.each(function* (q) {
    yield* q.go(48);
    yield* q.go(72.5, { until: () => q.x > 70.5 });
    yield* q.board(0, one, [5.1, 3.5, 1.9, 0.8], 75, two);
    if (solo) {
      yield* q.go(75.6);
      q.bot.move(-1);
      yield* q.bot.wait(() => Number(crate().x) < 69.4, 9000, "the crate on the belt");
      yield* q.go(74);
      yield* q.wait(() => Number(crate().x) < 32, "the crate to arrive");
    }
    const r = arrived.push(q) - 1;
    const lower = !solo && r < hold;
    const seat = () => L.plates[0].x + 0.6 + r * 1.6;
    if (lower) yield* q.go(seat(), { tol: 0.6 });
    if (lower) yield* q.wait(() => found(p, 0), "the bone", seat());
    yield* stairs(q);
    if (!lower && !solo) yield* q.wait(() => open() || found(p, 0), "the gate");
    if (!solo && !lower && back++ === 0) {
      yield* q.go(39.9);
      yield* q.leap(42.6, { y: three - 2.25 });
      yield* q.go(43);
      yield* q.wait(() => found(p, 0), "the bone");
    }
    yield* q.line(49);
  });
  const shelf = L.key!;
  const k = Math.round((three - (shelf.y + 1.5) - 2) / 1.5);
  const line = [...c.pups].sort((a, b) => b.x - a.x);
  const team = line.slice(0, k + 1);
  p.play(c.tower(49, team));
  const top = team[k];
  p.play(top.leap(51.4, { y: shelf.y + 1.5, ride: true }));
  p.play(top.go(52));
  c.leave(top, 2.6, [62.4, 67.2]);
}

function potato(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const solo = n === 1;
  const F = 36;
  const T = 32.5;
  const B = L.bombs[2].y + 2.1;
  const first = c.pups[0];
  p.play(first.take(0));
  p.play(first.plant(0, 0, 20));
  const low = c.pups[0];
  let high: Pup | undefined;
  if (solo) {
    const crate = () => p.all("crate")[0];
    p.play(low.go(40));
    low.bot.move(1);
    p.play(low.bot.wait(() => Number(crate().x) > 47.9, 9000, "the crate"));
    p.play(low.go(45.4), low.take(1));
    p.play(low.climb([[46.6, F], [49, F - 1.5], [51.2, T]]));
    p.play(low.plant(1, 1, 52.6));
  } else {
    c.each(function* (q): Moves {
      if (q === low) {
        yield* q.go(45.5);
        yield* q.wait(() => high !== undefined && high.x > 49.8 && high.y < T + 0.1 && high.ground, "a friend on the ledge");
        assert.ok(high);
        yield* q.take(1);
        yield* q.go(46);
        yield* q.hand(1, high, 49.2);
        yield* q.go(38);
        yield* q.wait(() => q.broken(1), "the wall");
      }
      yield* q.line(31);
      const stairs: [number, number, { from?: number; tol?: number }?][] = [[31.8, F], [34.6, F - 2.25], [31, F - 4.5, { from: 33.8 }], [34.4, F - 6.75, { from: 31.6 }]];
      yield* q.climb(stairs);
      if (q !== low) high ??= q;
      yield* q.line(q === high ? 45.2 : 43);
      if (q !== high) yield* q.wait(() => q.broken(1), "the wall");
      yield* q.climb([...stairs, [45.2, F - 6.75], [51.4, T, { from: 45.4, tol: 2 }]]);
      if (q === high) {
        yield* q.go(50.3, { tol: 0.15 });
        yield* q.wait(() => q.holds(1), "the bomb", 50.3);
        yield* q.plant(1, 1, 52.6);
      }
      yield* q.line(77);
    });
  }
  const steps = L.solids.filter((s) => s.h === 0.75 && s.x >= 80 && s.x < 88);
  const rungs = steps.map((s) => s.y);
  const lip = (k: number) => (k % 2 ? steps[k].x + steps[k].w : steps[k].x);
  const passes = Math.min(n - 1, 4);
  const levels = [...rungs, B];
  const mid = (k: number) => lip(k) + (k % 2 ? -0.9 : 0.9);
  const down = function* (q: Pup, to: number): Moves {
    if (q.y < T + 0.2 && q.x < 81) {
      yield* q.go(77);
      if (to % 2 === 0 || levels.length < 3) {
        yield* q.leap(83.7, { y: T, from: 79.4 });
        yield* q.leap(88.4, { y: levels[0], from: 85.6 });
      } else yield* q.leap(81.5, { y: levels[1], from: 79 });
    }
    for (;;) {
      const at = levels.findIndex((y) => Math.abs(y - q.y) < 0.3);
      if (at >= to || at < 0) return;
      const next = at + 1 < passes ? at + 1 : levels.length - 1;
      const left = at % 2 === 0;
      yield* q.drop(left ? -1 : 1, lip(at), lip(at) + (left ? -1.1 : at < passes ? 1.1 : 1.8), levels[next]);
    }
  };
  const edge = (k: number) => (k === 0 ? 89.2 : k % 2 ? 84.2 : 85.8);
  const seat = (k: number) => (k === 0 ? 90.3 : k % 2 ? 84.7 : 85.3);
  const crew = [...c.pups].sort((a, b) => b.x - a.x);
  const chain = crew.slice(0, passes + 1).reverse();
  const rest = crew.slice(passes + 1);
  const [runner] = chain;
  const over = function* (q: Pup): Moves {
    yield* q.go(77);
    yield* q.leap(83.7, { y: T, from: 79.4 });
    yield* q.leap(91, { y: T, from: 86.4 });
  };
  let ready = 0;
  c.each(function* (q): Moves {
    const k = chain.indexOf(q);
    if (k < 0) {
      yield* q.line(77);
      yield* q.wait(() => q.broken(2), "the last wall");
      return;
    }
    if (solo) {
      yield* down(q, levels.length - 1);
      yield* q.take(2, 85.8);
      yield* q.drop(-1, 87, 85, B);
      yield* q.climb([...levels].reverse().map((y, i, all): [number, number, { from?: number }] => [i === 0 ? 85 : mid(all.length - 1 - i), y, { from: i === 1 ? undefined : (all.length - 1 - i) % 2 ? 84.7 : 82.8 }]).concat([[91, T, { from: 88.6 }]]));
      yield* q.plant(2, 2, 92);
      return;
    }
    yield* q.wait(() => ready >= passes - k, "the ones below");
    if (k === 0) yield* over(q);
    else yield* down(q, k === passes ? levels.length - 1 : k - 1);
    ready++;
    if (k < passes) {
      yield* q.go(seat(k), { tol: 0.2 });
      yield* q.wait(() => q.holds(2), "the bomb", seat(k));
    } else {
      yield* q.go(86);
      yield* q.wait(() => ready > passes, "everybody");
      yield* q.take(2, 84.1);
      if (levels.length > passes) {
        yield* q.drop(1, 83, 84.2, B);
        yield* q.go(lip(levels.length - 2) - 0.85, { tol: 0.25 });
      }
      for (let at = levels.length - 2; at >= passes - 1 && levels.length > passes; at--) yield* q.leap(mid(at), { y: levels[at], from: at === levels.length - 2 ? undefined : at % 2 ? lip(at + 1) - 0.3 : lip(at + 1) + 0.3 });
    }
    if (k === 0) yield* q.plant(2, 2, 92);
    else yield* q.hand(2, chain[k - 1], edge(k - 1));
  });
  if (!solo) {
    const { need } = L.plates[0];
    const holders = [runner, ...rest];
    const lower = chain.slice(1);
    const passed = () => lower.every((q) => q.x > 93);
    c.each(function* (q): Moves {
      const k = holders.indexOf(q);
      if (k > 0) yield* over(q);
      if (k >= 0) {
        const at = L.plates[0].x + L.plates[0].w - 0.7 - 1.6 * k;
        yield* q.go(k < need ? at : 100.4 - 1.6 * (k - need), { tol: 0.4, pass: false });
        yield* q.wait(passed, "the lower team");
        yield* q.wait(() => holders.slice(0, k).every((r) => r.home || r.x > q.x + 2.6), "its turn");
        yield* q.go(106.8);
        yield* q.step(116, { y: T, tol: 1, ride: true });
        yield* q.go(122, { until: () => q.home });
      } else {
        yield* q.wait(() => lower.every((r) => r === q || r.y < q.y + 0.3 || r.x > 88), "the way down");
        yield* down(q, levels.length - 1);
        yield* q.go(95, { when: () => p.t.game.world.all("dog").length > 0 });
        yield* q.board(0, B, [5.1, 3.5, 1.9], 118, T);
        yield* q.go(122, { until: () => q.home });
      }
    });
  }
  c.leave();
}

function spelling(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const F = 38;
  const U = 31;
  const T = 27;
  const [reader] = c.pups;
  for (let k = 0; k < 3; k++) p.play(reader.knock(0, k));
  const { blocks } = L.words[1];
  const upstairs = (k: number) => blocks[k].y < U - 1;
  const stairs: [number, number, { from?: number }?][] = [[35.4, F], [38.6, F - 2.25], [43.2, F - 4.5, { from: 40 }], [47.8, U, { from: 44.6 }]];
  const highs = blocks.map((_, k) => k).filter(upstairs);
  const lows = blocks.map((_, k) => k).filter((k) => !upstairs(k));
  const upper = [...c.pups].sort((a, b) => a.x - b.x).slice(0, Math.min(highs.length, Math.floor(n / 2)));
  const lower = c.pups.filter((q) => !upper.includes(q));
  const spell = function* (q: Pup, team: Pup[], mine: number[]): Moves {
    const spot = (k: number) => blocks[k].x + 1;
    const across = [...mine].sort((a, b) => spot(b) - spot(a));
    const own = across.filter((_, i) => i % team.length === team.indexOf(q));
    if (!own.length) return;
    for (;;) {
      const k = q.read(1);
      if (k >= blocks.length) return;
      const next = own.filter((i) => i >= k).sort((a, b) => a - b)[0];
      if (next === undefined) yield;
      else if (next === k) yield* q.knock(1, k);
      else {
        yield* q.go(spot(next) - 1.8, { tol: 0.6, pass: false, until: () => q.read(1) !== k });
        yield;
      }
    }
  };
  if (n === 1) {
    p.play(reader.go(48));
    for (const k of lows) p.play(reader.knock(1, k));
    p.play(reader.go(35.4), reader.climb(stairs));
    for (const k of highs) p.play(reader.knock(1, k));
  } else
    c.each(function* (q): Moves {
      if (upper.includes(q)) {
        yield* q.go(35.4);
        yield* q.climb(stairs);
        yield* spell(q, upper, highs);
      } else {
        const own = lower.indexOf(q);
        if (own < lows.length) yield* spell(q, lower, lows);
      }
    });
  if (n > 1)
    c.each(function* (q): Moves {
      if (upper.includes(q)) {
        yield* q.go(35.4, { pass: false, until: () => q.y > F - 0.1 && q.ground });
        yield* q.line(60);
      }
    });
  else p.play(reader.go(35.4));
  const k = Math.round((F - 5.5 - L.words[2].blocks[4].y) / 1.5);
  const order = [...c.pups].sort((a, b) => b.x - a.x);
  const [flier] = order;
  const crew = n > k + 1 ? order.slice(1, k + 2) : order;
  const lift = function* (q: Pup): Moves {
    yield* q.go(80.5, { until: () => q.x > 79 });
    yield* q.board(0, F, [6.2, 4.6, 3, 1.4], 97, T);
  };
  const fly = function* (q: Pup): Moves {
    yield* q.knock(2, 0);
    yield* q.go(74.5, { until: () => q.lit(2, 1), ride: true });
    if (n === 1) yield* q.leap(83, { y: F - 1.5 });
    yield* q.go(n === 1 ? 86.5 : 80.5);
    yield* q.board(0, F, [3.5], 91.5, T);
    yield* q.knock(2, 2);
    yield* q.go(98.5, { until: () => q.x > 96 });
    yield* q.knock(2, 3);
  };
  if (n === 1) {
    const crate = () => p.all("crate")[0];
    p.play(flier.knock(2, 0));
    p.play(flier.go(74.5, { until: () => flier.lit(2, 1), ride: true }));
    p.play(flier.go(78.4));
    flier.bot.move(1);
    p.play(flier.bot.wait(() => Number(crate().x) > 81.8, 9000, "the crate"));
    flier.bot.move(0);
  }
  const spare = !crew.includes(flier);
  p.play(
    fly(flier),
    (function* (): Moves {
      yield* all(
        ...c.pups.filter((q) => q !== flier).map(function* (q): Moves {
          yield* q.wait(() => flier.x > 80, "the flier");
          yield* q.line(crew.includes(q) ? 80.6 : 72);
        }),
      );
      if (!spare || n === 1) return;
      yield* c.tower(82.6, crew);
      yield* crew[k].wait(() => crew[k].read(2) >= 3, "the letters before", undefined);
      yield* crew[k].knock(2, 4);
    })(),
  );
  if (!spare) p.play(flier.board(0, T, [3.5], 86, F));
  if (n === 1) p.play(flier.leap(83, { y: F - 1.5 }));
  else if (!spare) p.play(c.tower(82.6, crew));
  if (!spare || n === 1) p.play(crew[n === 1 ? 0 : k].knock(2, 4));
  c.each(function* (q): Moves {
    if (q.y > T + 0.2) {
      if (q.rides) yield* q.off(-1);
      yield* lift(q);
    }
    yield* q.go(120, { until: () => q.home });
  });
}

function ticking(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const F = 44;
  const U = 35;
  const V = 28.25;
  const M = 19.25;
  const T = 10.25;
  const wide = n > 4 ? 13 : 10;
  const x = 92 - wide;
  const hold = n > 1 ? L.plates[0].need : 0;
  const lane = (q: Pup) => c.pups.indexOf(q);
  const per = n > 4 ? 7 : 5;
  const column = (q: Pup, right: number) => right - 1.2 - (lane(q) % per) * 1.7;
  const up = (q: Pup, right: number, floor: number): [number, number][] => [0, 1, 2, 3].map((k) => [right > 90 ? Math.max(x + 0.9, Math.min(91.4, q.x)) : column(q, right), floor - 2.25 * k]);
  const seats = (i: number, k: number) => L.plates[i].x + L.plates[i].w - 0.7 - 1.6 * k;
  const crossed: Pup[] = [];
  const far: Pup[] = [];
  const held = function* (q: Pup): Moves {
    const k = far.push(q) - 1;
    if (n === 1) return;
    if (k < 1) yield* q.go(seats(1, k), { tol: 0.4, pass: false });
    else yield* q.go(L.plates[1].x + 0.6 - 1.6 * k, { tol: 0.6, pass: false });
  };
  const march = function* (q: Pup): Moves {
    yield* q.line(39);
    for (const to of [42, 46, 50, 53.4]) yield* q.step(to, { y: U, tol: 1.2, stay: 30 });
    yield* q.line(55.4);
    yield* q.climb([[55.6, U], [59.4, U - 2.25, { from: 55.9 }], [64.4, U - 4.5, { from: 60.6 }], [69, V, { from: 65.6 }]]);
  };
  c.each(function* (q): Moves {
    yield* q.go(column(q, 22), { tol: 0.5 });
    yield* q.climb([...up(q, 22, F), [24.6, U, { from: 20.8 }]]);
    const k = crossed.push(q) - 1;
    if (k < hold) {
      yield* q.climb([[25.2, U], [28.2, U - 2.25], [32.6, U - 4.5, { from: 28.9 }]]);
      yield* q.go(seats(0, k), { tol: 0.4, pass: false });
      yield* q.wait(() => far.length > 0 && Math.abs(far[0].x - seats(1, 0)) < 0.8, "the first half", seats(0, k));
    } else if (n > 1) yield* q.wait(() => crossed.length > hold && crossed.slice(0, hold).every((r, i) => Math.abs(r.x - seats(0, i)) < 0.8), "the holders");
    if (k < hold) yield* q.go(39, { until: () => q.y > U - 0.1 && q.ground });
    yield* march(q);
    yield* held(q);
  });
  const landing = (q: Pup): [number, number, { from?: number }?] => [94.8, M, { from: Math.max(Math.min(q.x, 92), 91.2) }];
  const top = (q: Pup): [number, number, { from?: number }?][] => [[94.6, M], [90.8, M - 2.25, { from: 93.9 }], [Math.max(x + 1.4, 87.6), M - 4.5], [Math.max(x + 1.4, 84.4), M - 6.75], [x - 2.4, T, { from: x + 0.9 }]];
  const carrier = [...c.pups].sort((a, b) => b.x - a.x)[Math.min(n - 1, 1)];
  let lit = false;
  c.each(function* (q): Moves {
    if (q !== carrier) yield* q.wait(() => lit, "the bomb");
    yield* q.climb([...up(q, 92, V), landing(q)]);
    if (q === carrier) {
      lit = true;
      yield* q.go(97.6, { tol: 0.2 });
      yield* q.wait(() => {
        const t = (q.clock / 60) % 4;
        return t > 2.9 && t < 3.2;
      }, "the beat", 97.6);
      yield* q.take(0, 97.6);
      yield* q.climb([...up(q, 92, V), landing(q), ...top(q).slice(1)]);
      yield* q.plant(0, 0, x - 2.1);
    } else yield* q.climb([...up(q, 92, V), landing(q), ...top(q).slice(1)]);
    yield* q.go(59.5, { until: () => q.home });
  });
}

function running(p: Pack): void {
  const c = new Crew(p);
  const { L } = c;
  const n = p.n;
  const A = 17;
  const B = 30;
  const C = 43;
  const crew = c.pups;
  const readers = n === 1 ? [crew[0], crew[0], crew[0]] : n === 2 ? [crew[0], crew[1], crew[1]] : [crew[0], crew[2], crew[1]];
  const spots = [45, 37, 41];
  const need = n > 1 ? L.plates[0].need : 0;
  const seat = (i: number, k: number) => L.plates[i].x + 0.7 + 1.6 * k;
  const down: Pup[] = [];
  const past: Pup[] = [];
  let carrier: Pup | undefined;
  c.each(function* (q): Moves {
    const jobs = [0, 1, 2].filter((k) => readers[k] === q);
    yield* q.line(22.4);
    yield* q.leap(28.4, { y: A, from: 24 });
    for (const k of jobs) {
      if (k > q.read(0)) yield* q.go(spots[k] + (n === 1 ? 0 : -1.6), { pass: false, tol: 0.6, until: () => q.read(0) >= k });
      yield* q.wait(() => q.read(0) >= k, "the letter before");
      yield* q.knock(0, k);
    }
    if (!jobs.length) yield* q.line(35.4);
    yield* q.wait(() => q.read(0) === 3, "the word");
    yield* q.line(55.8);
    yield* q.go(63.6, { when: () => q.alone(57, 63), tol: 0.5 });
    yield* q.go(72, { until: () => q.x > 70.5, when: () => q.alone(64.4, 69.4) });
    yield* q.go(92, { until: () => q.y > B - 0.2 && q.ground });
    const k = down.push(q) - 1;
    yield* q.go(74, { when: () => q.alone(73.4, 79.4), until: () => q.x < 74.4 });
    yield* q.line(k < need ? 67.6 : 58.6);
    if (n > 1 && k < need) {
      yield* q.leap(L.plates[0].x + L.plates[0].w - 0.4, { y: B - 2.25 });
      yield* q.go(seat(0, k), { tol: 0.3, pass: false });
      yield* q.wait(() => past.length > 0 && Math.abs(past[0].y - B + 2.25) < 0.1 && past[0].x < 51.5, "the other side", seat(0, k));
    }
    yield* q.go(53, { pass: false, until: () => q.x < 54 && q.ground });
    const j = past.push(q) - 1;
    if (n > 1 && j === 0) {
      yield* q.leap(49.3, { y: B - 2.25, from: 52.2 });
      yield* q.go(seat(1, 0), { tol: 0.3 });
      yield* q.wait(() => past.length === n, "the last one", seat(1, 0));
    }
    yield* q.line(44, { until: () => q.y > B - 0.1 && q.x < 44.5 });
    yield* q.leap(37.4, { y: B, from: 42 });
    yield* q.go(9.5, { until: () => q.y > C - 0.2 && q.ground });
    carrier ??= q;
    if (q === carrier) {
      yield* q.take(0);
      yield* q.plant(0, 0, 37);
    } else {
      yield* q.line(36.4);
      yield* q.wait(() => q.broken(0), "the wall");
    }
    yield* q.go(60.6);
    yield* q.leap(66.4, { y: C, from: 62 });
    yield* q.line(87.4);
    yield* q.step(101, { y: C, tol: 0.6 });
    yield* q.go(113, { until: () => q.home });
  });
}

describe("boom works", () => {
  const first = startOf("works");
  const ways: [string, Solution][] = [
    ["Assembly Line", assembly],
    ["Hot Potato", potato],
    ["Spell It", spelling],
    ["Tick Tock", ticking],
    ["The Big Bomb", running],
  ];
  for (const [i, [name, way]] of ways.entries()) {
    for (const n of [1, 3, 8]) it(`${name} clears with ${n}`, () => void clears(first + i, n, way));
    it(`${name} clears with 4 at 300 ms`, () => void clears(first + i, 4, way, { lag: 300, jitter: 40 }));
  }
  it("Tick Tock clears with 4 at 500 ms", () => void clears(first + 3, 4, ticking, { lag: 500, jitter: 40 }));

  const open = (part: number, n: number) => new Pack(park(n, { lv: first + part }), n);
  const put = (p: Pack, b: Bot, x: number, y: number) => p.t.game.world.set(b.e, { x, y, parent: null, vx: 0, vy: 0 });
  const shove = function* (b: Bot, dir: number, ms = 1500): Moves {
    b.move(dir);
    yield* b.pause(ms);
    b.move(0);
  };

  it("Assembly Line keeps its gate shut until a friend holds the plate", () => {
    const p = open(0, 4);
    const [a, b] = p.bots;
    const [gate] = p.level.gates;
    const [plate] = p.level.plates;
    put(p, a, gate.x - 2, gate.y + gate.h);
    p.idle(200);
    p.play(shove(a, 1));
    assert.ok(a.x < gate.x, "it walked through the gate");
    put(p, b, plate.x + 1.5, plate.y + plate.h);
    p.idle(900);
    p.play(shove(a, 1, 900));
    assert.ok(a.x > gate.x + gate.w, "the gate stayed shut");
  });

  it("Hot Potato has ledges that only a thrown bomb climbs", () => {
    const p = open(1, 4);
    const [a] = p.bots;
    const [high, low] = p.level.solids.filter((s) => s.h === 0.75 && s.x >= 80);
    put(p, a, low.x + low.w - 1, low.y);
    p.idle(200);
    p.play(a.hop(high.x + 1.5));
    assert.ok(a.y > high.y + 1, "one jump was enough");
  });

  it("Spell It opens for the right order only", () => {
    const p = open(2, 3);
    const [a] = p.bots;
    const [gate] = p.level.gates;
    const floor = gate.y + gate.h;
    const bump = (i: number) => {
      put(p, a, p.level.words[0].blocks[i].x + 1, floor);
      p.idle(200);
      p.play(a.jump());
      p.idle(900);
    };
    const through = () => {
      put(p, a, gate.x - 2, floor);
      p.idle(900);
      p.play(shove(a, 1, 900));
      return a.x > gate.x + gate.w;
    };
    for (const i of [2, 1, 0]) bump(i);
    assert.ok(!through(), "BOW opened it");
    for (const i of [1, 2]) bump(i);
    assert.ok(through(), "WOB did not open it");
  });

  it("Tick Tock drops a dog that stands still", () => {
    const p = open(3, 2);
    const [a] = p.bots;
    const block = p.level.solids.filter((s) => s.beat === 0 && s.y === p.level.solids[1].y)[0];
    put(p, a, block.x + 2, block.y);
    assert.throws(() => p.play(a.pause(5000)), /died of spikes/);
  });

  it("The Big Bomb rolls over a dog that stays", () => {
    const p = open(4, 2);
    assert.throws(() => p.play(p.bots[0].pause(25000)), /died of/);
  });
});
