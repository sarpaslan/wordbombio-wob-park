import { DOG_W, helpers, ledge, level, team } from "./kit.js";

const ICE = { ice: 1 };

function firstSnow(n) {
  const crew = team(n, 3);
  const k = helpers(n, 2);
  const deck = Math.max(5, n * DOG_W + 1);
  const G = 26;
  const f1 = 97;
  const r1 = f1 + 8;
  const U = G - 1;
  const sled = r1 + 9 + n;
  const f2 = sled + deck + 2;
  const r2 = f2 + deck + 5.5;
  const a = level("First Snow", r2 + 18, 34);
  a.ground(0, 17, G).ground(17, 33, G, ICE).ground(33, 36, G + 3).spikes(33, G + 3, 3).ground(36, 42, G);
  a.ground(42, 78, G + 4).spikes(42, G + 4, 36).block(45.5, G, 5, 1, ICE).block(54, G - 1.5, 5, 1, ICE).block(62.5, G - 3, 4, 1, ICE).block(70, G - 1, 5, 1, ICE);
  a.ground(78, f1 + 0.5, G).ground(f1 + 0.5, r1, G, ICE).spikes(f1 + 0.5, G, 7).crate(91, G, 5, 1.5, crew);
  a.ground(r1, f2 + 0.5, U).ground(f2 + 0.5, r2, U, ICE).spikes(f2 + 0.5, U, r2 - f2 - 1).crate(sled, U, deck, 1.5, team(n, 2));
  a.ground(r2, r2 + 18, U);
  a.spawn(1, G).key(f2 + 5 + deck / 4, U - 1.5 - ledge(k) - 1.3).door(r2 + 12, U);
  a.sign(14, G, "ice").sign(87, G, "push").sign(r1 + 7, U, "hayride");
  a.deco("cabin", 4, G).deco("snowdog", 9.5, G).deco("pine", 39, G).deco("sapling", 80, G).deco("pine", 83, G).deco("pine", r1 + 2.5, U);
  a.deco("icerock", r2 + 3, U).deco("flags", r2 + 8.3, U).deco("pine", r2 + 16, U);
  return a.L;
}

function holdTight(n) {
  const G = 28;
  const stack = [1, 2, 3, 2, 2, 3, 3, 4][n - 1];
  const gale = [12, 8.5, 15, 8.5, 8.5, 15, 15, 22][n - 1];
  const p = 109;
  const b0 = p + 20;
  const b1 = b0 + 14;
  const c = b1 + 12 + Math.max(0, n - 3) * 2;
  const a = level("Hold On Tight", c + 27, 38);
  a.ground(0, 43, G).ground(43, 46, G + 3).spikes(43, G + 3, 3).ground(46, p, G);
  a.wind(17, G - 12, 48, 14, -15, 0, 5.2, 2.4);
  for (const x of [28, 39, 53]) a.block(x, G - 2, 2, 2);
  a.block(46, G - 1, 1, 1);
  a.wind(82, G - 12, 12, 12, n === 1 ? -6 : -10, 0).crate(84, G, 6, 3, team(n, 4));
  a.ground(p, p + 6, G + 3).spikes(p, G + 3, 6).ground(p + 6, b0, G);
  a.block(b0, G, 14, 1).wind(b0, G - 12, 14, 13, -gale, 0).ground(b1, c, G);
  if (n === 1) a.step(b0 - 6, G);
  a.ground(c, c + 6.5, G + 4).spikes(c, G + 4, 6.5).ground(c + 6.5, c + 27, G);
  a.wind(c - 4, G - 10, 12, 14, 7, 0, 4.6, 2.8);
  a.spawn(1, G).key(b0 + 7, stack === 1 ? G : G - stack * 1.5 + 0.6).door(c + 21, G);
  a.sign(14, G, "gust").sign(79, G, "push").sign(b0 - 10, G, n === 1 ? "push" : "heavy");
  a.deco("cabin", 4, G).deco("pine", 10, G).deco("pine", 34, G).deco("icerock", 59, G).deco("pine", 63, G).deco("sapling", 67, G).deco("drift", 74, G);
  a.deco("snowdog", b1 + 6.5, G).deco("pine", b1 + 3, G).deco("flags", c + 14, G).deco("pine", c + 25, G);
  return a.L;
}

function onTheLeash(n) {
  const G = 16;
  const S = G + ledge(1);
  const rope = 6;
  const deep = Math.floor(n / 2);
  const U = G - ledge(Math.max(1, helpers(n, 2)));
  const rise = 40 + n * 1.5;
  const e = n === 1 ? rise + 16 : rise + 12 + deep * 5 + n * 1.5;
  const f = e + 9;
  const q = f + 8;
  const wall = n === 1 ? q + 37 : f + 9 + n * 1.5;
  const well = n === 1 ? G + 12 : G + deep * rope + 5;
  const w = wall + 22 + n * 1.5;
  const a = level("On the Leash", w, well + 3);
  if (n > 1) a.set({ leash: rope });
  a.ground(0, 20, S).ground(20, 23, S + 3).spikes(20, S + 3, 3).ground(23, 28, S).ground(28, 31, S + 3).spikes(28, S + 3, 3).ground(31, rise, S);
  a.spikes(e, well, 9).ground(wall, w, U);
  if (n === 1) {
    a.step(rise - 7, S).ground(rise, e, G).ground(e, f, well).ground(f, q, G).ground(q, q + 25, G + 5).spikes(q, G + 5, 25).ground(q + 25, wall, G);
    a.crumb(q + 3.5, G, 2).crumb(q + 8.5, G - 1.5, 2).crumb(q + 13.5, G - 3, 2).crumb(q + 18.5, G - 1, 2);
    a.crumb(e + 2.75, G + 4.6, 2).crumb(e + 5.75, G + 2.3, 2).block(e, G + 6.9, 2, 1);
    a.key(e + 0.8, G + 6.9).step(wall - 8, G);
  } else {
    const lip = G + deep * rope - 2.5;
    a.ground(rise, e - 4, G).ground(f, wall, G).block(e - 4, G, 4, lip - G).ground(e - 4, f, well).spikes(e - 4, well, 4);
    a.block(e + 2.6, G, 3.8, 1).key(e - 1.6, lip + 2.6);
  }
  a.spawn(1, S).door(w - 5, U);
  a.sign(16.5, S, n === 1 ? "jump" : "leash").sign(rise - 3, S, n === 1 ? "push" : "tower");
  a.sign(e - 8, G, n === 1 ? "crumble" : "leash").sign(wall - 3, G, n === 1 ? "push" : "tower");
  a.deco("cabin", 4, S).deco("pine", 9, S).deco("snowdog", 25.5, S).deco("pine", rise + 3, G);
  if (n > 1) a.deco("fence", rise + 7, G);
  a.deco("sapling", f + 3, G).deco("pine", f + 5.5, G).deco("icerock", wall + 4.5, U).deco("flags", w - 13, U).deco("pine", w - 1.5, U);
  return a.L;
}

function updraft(n) {
  const G = 44;
  const M = G - 12;
  const T = M - 14;
  const heavy = Math.min(n, 5);
  const c = 36;
  const well = c + 45 + n * 1.5;
  const d = well + 13 + n * 1.5;
  const a = level("Updraft", d + 32, 54);
  const vent = (x, top, w, foot, vy, more) => {
    a.wind(x, top - 2.5, w, foot - top + 2.5, 0, vy);
    Object.assign(a.L.winds[a.L.winds.length - 1], more);
  };
  a.ground(0, 23, G).ground(23, c, M);
  vent(18, M, 5, G, -9);
  vent(c + 3, M, 4, 58, -10);
  vent(c + 10.5, M - 5, 4, 58, -10);
  vent(c + 18, M + 1, 4, 58, -10, { period: 4.6, on: 3.4 });
  vent(c + 25.5, M - 4.5, 4, 58, -10);
  a.ground(c + 31.5, well, M).ground(well, well + 6, M + 10).ground(well + 6, d, M).ground(d, d + 5, M);
  vent(well, M, 6, M + 10, -11, n === 1 ? { period: 4.2, on: 2.7 } : { sink: heavy });
  if (n === 1) a.spikes(well, M + 10, 3);
  a.ground(d + 5, d + 8, M - 5).spikes(d + 5, M - 5, 3).ground(d + 8, d + 32, T);
  vent(d, M - 9, 5, M, -6);
  vent(d, T, 8, M - 11.5, -6);
  a.wind(d - 1, M - 10, 9, 6, 6, 0);
  a.spawn(1, G).key(well + (n === 1 ? 5 : 3), M + 10).door(d + 24, T);
  a.sign(15, G, "updraft").sign(c - 4, M, "updraft").sign(well - 4, M, n === 1 ? "updraft" : "sink").sign(d - 4, M, "gust");
  a.deco("cabin", 4, G).deco("snowdog", 10, G).deco("pine", 26, M).deco("sapling", 29, M);
  a.deco("pine", c + 35, M).deco("icerock", c + 39, M).deco("pine", well + 7.25, M);
  a.deco("pine", d + 11, T).deco("flags", d + 17, T).deco("pine", d + 30, T);
  return a.L;
}

function avalanche(n) {
  const r = 4;
  const Y = 14;
  const A = Y + 1.5;
  const B = A + 1.5;
  const C = B + 1.5;
  const k = helpers(n, 1);
  const kx = 76 + n * 1.5;
  const cx = kx + 8;
  const p = cx + 13;
  const e = p + 50;
  const a = level("Avalanche", e + 38, 46);
  if (n > 1) a.set({ leash: 8 });
  a.ground(0, 22, Y).ground(22, 25, C + 4).spikes(22, C + 4, 3).ground(25, 40, A, ICE).ground(40, 43, C + 4).spikes(40, C + 4, 3);
  a.ground(43, 60, B, ICE).ground(60, 63, C + 4).spikes(60, C + 4, 3).ground(63, cx - 1, C).ground(cx - 1, p, C, ICE);
  a.crate(cx, C, 6, 3, team(n, 4)).ground(p, p + 6, C + 3).spikes(p, C + 3, 6).ground(p + 6, p + 24, C, ICE);
  a.ground(p + 24, p + 27, C + 4).spikes(p + 24, C + 4, 3).ground(p + 27, e, C, ICE);
  a.wind(e + 1.5, C - 8.5, 9.5, 48 - C + 8.5, 0, -11).ground(e + 11, e + 38, C - 6);
  a.key(kx, C - ledge(k) - 1.3).spawn(1, Y).door(e + 31, C - 6);
  const late = [0, 0.3, 0.44, 0.65, 0.76, 0.9, 1, 1.15][n - 1];
  const marks = [[-10, 5 + 4 * late], [17, 10.5 + 4.5 * late], [58, 18 + 9.5 * late], [kx, 22.5 + 15.6 * late], [kx + 16, 29 + 17 * late], [e + 3, 41 + 20.5 * late + Math.max(0, n - 5) * 1.7]];
  const at = (x) => {
    const i = Math.max(1, marks.findIndex(([to]) => x <= to));
    const [x0, t0] = marks[i - 1];
    const [x1, t1] = marks[i];
    return t0 + ((x - x0) / (x1 - x0)) * (t1 - t0);
  };
  a.roll("ball", r, [
    [0, -10, Y - r], [at(-10), -10, Y - r], [at(17), 17, Y - r], [at(22), 22, Y - r], [at(26), 26, A - r], [at(40), 40, A - r], [at(44), 44, B - r],
    [at(58), 58, B - r], [at(64), 64, C - r], [at(kx), kx, C - r], [at(kx + 16), kx + 16, C - r], [at(e), e, C - r], [at(e + 3), e + 4, C], [at(e + 3) + 1.2, e + 5.5, 62],
  ]);
  a.sign(19, Y, "ball").sign(kx - 6, C, n === 1 ? "jump" : "tower").sign(e - 5, C, "updraft");
  a.deco("cabin", 4, Y).deco("pine", 9.5, Y).deco("sled", 13.5, Y).deco("pine", 33, A).deco("sapling", 52, B).deco("pine", 66, C).deco("snowdog", kx - 11, C).deco("pine", kx + 4, C);
  a.deco("icerock", p + 15, C).deco("pine", p + 38, C).deco("pine", e + 14, C - 6).deco("flags", e + 21, C - 6).deco("snowdog", e + 26.5, C - 6).deco("pine", e + 36, C - 6);
  return a.L;
}

export default { id: "peaks", name: "Windy Peaks", levels: [firstSnow, holdTight, onTheLeash, updraft, avalanche] };
