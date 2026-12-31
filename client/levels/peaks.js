import { DOG_W, helpers, ledge, level, team } from "./kit.js";

const ICE = { ice: 1 };

function firstSnow(n) {
  const crew = team(n, 3);
  const k = helpers(n, 2);
  const deck = Math.max(5, n * DOG_W + 1);
  const G = 40;
  const M = 32;
  const T = 21;
  const c = 62 + n * 1.2;
  const bed = c + 8;
  const R = bed + 24 + n;
  const U = R - 6.5;
  const sled = U - 4 - n * 1.6 - deck;
  const f = sled - 2.5;
  const e = f - deck - 2;
  const a = level("First Snow", R, 48);
  a.ground(0, 19, G).ground(19, 33, G + 1, ICE).ground(33, 38.5, G).ground(38.5, 43.5, G - 2, ICE).ground(43.5, 57, G);
  a.block(46, G - 4, 5, 1, ICE).block(52.5, G - 6, 3, 1, ICE);
  a.ground(57, c - 2, M).ground(c - 2, bed + 7, M, ICE).crate(c, M, 5, 1.5, crew).spikes(bed, M, 7);
  a.ground(bed + 7, R - 13, M - 1).ground(R - 13, R - 9.5, M - 3).ground(R - 9.5, U, M - 5).ground(U, R - 3.5, M - 7, ICE).ground(R - 3.5, R, M - 9, ICE);
  a.block(sled + deck + 2, T, U + 1 - sled - deck - 2, 2);
  a.crate(sled, T, deck, 1.5, team(n, 2)).spikes(e, T, f - e);
  let x = 20;
  let low = 0.5;
  while (x < e - 15) {
    a.block(x + 3.5, T - 1 + low, 5.5, 1, ICE);
    low = 0.5 - low;
    x += 9;
  }
  a.block(x + 3.5, T - 1, e - x - 3.5, 3).block(e, T, sled + deck + 2 - e, 2, ICE).block(0, T - 1, 20, 2.5);
  a.spawn(1, G).key(f - 2 - deck / 2, T - 1.5 - ledge(k) - 1.3).door(6, T - 1);
  a.bone(27, G - 4.6).bone(R - 3.5, T - 2.2);
  a.sign(16.5, G, "ice");
  a.deco("cabin", 4, G).deco("snowdog", 10.5, G).deco("pine", 35.2, G).deco("sapling", 46, G).deco("pine", 55, G);
  a.deco("pine", 58.5, M).deco("sapling", 60.8, M).deco("drift", bed + 9, M - 1).deco("pine", R - 14.5, M - 1).deco("sapling", U - 0.5, T);
  a.deco("pine", e - 1.4, T - 1).deco("flags", 13.5, T - 1).deco("pine", 2.5, T - 1);
  return a.L;
}

function holdTight(n) {
  const G = 46;
  const M = 34;
  const T = 22;
  const stack = [1, 2, 3, 2, 2, 3, 3, 4][n - 1];
  const gale = [12, 8.5, 15, 8.5, 8.5, 15, 15, 22][n - 1];
  const p = 102;
  const b0 = 26 + n * 1.6;
  const b1 = b0 + 11;
  const a = level("Hold On Tight", 131, 54);
  a.ground(0, 43, G).ground(43, 46, G + 3).spikes(43, G + 3, 3).ground(46, p, G).block(46, G - 1, 1, 1);
  a.wind(17, G - 9.5, 48, 11.5, -15, 0, 5.2, 2.4);
  for (const x of [28, 39, 53]) a.block(x, G - 2, 2, 2);
  a.wind(78, G - 9.5, 12, 10, -5.5, 0).crate(80, G, 6, 3, team(n, 4));
  a.ground(p, p + 6, G + 3).spikes(p, G + 3, 6).ground(p + 6, 112, G);
  a.ground(112, 116, G - 2).ground(116, 120, G - 4).ground(120, 124, G - 6).ground(124, 127.5, G - 8).ground(127.5, 131, G - 10);
  a.block(112, M, 13, 2).block(88, M, 16, 2).block(50, M, 16, 2, ICE).block(66, M, 14.5, 2).block(72, M - 1.5, 1.5, 1.5).spikes(62.5, M, 3).block(30, M, 20, 3);
  a.wind(56, T + 3, 57.5, 10, -9, 0, 5, 3.3);
  a.block(26, M - 2, 4, 5).block(22, M - 4, 4, 7).block(18, M - 6, 4, 9).block(14, M - 8, 4, 11).block(10, M - 10, 4, 13).block(2, M - 9.5, 4, 1);
  a.block(16, T, b0 - 16, 2).block(b0, T, 11, 2).wind(b0, T - 12, 11, 13, -gale, 0).block(b1, T, 14 + n * 1.6, 2);
  if (n === 1) a.step(b0 - 5, T);
  a.spawn(1, G).key(b0 + 5.5, stack === 1 ? T : T - stack * 1.5 + 0.6).door(b1 + 8 + n * 1.6, T);
  a.bone(4, M - 9.5);
  a.sign(19.5, G, "gust");
  if (n > 1) a.sign(b0 - 4, T, "heavy");
  a.deco("cabin", 4, G).deco("pine", 10, G).deco("pine", 34, G).deco("icerock", 59, G).deco("pine", 63, G).deco("sapling", 67, G).deco("drift", 72, G);
  a.deco("sapling", 110, G).deco("pine", 122, M).deco("snowdog", 116.5, M).deco("pine", 100, M).deco("sapling", 92, M).deco("icerock", 47, M).deco("pine", 41, M).deco("snowdog", 36, M);
  a.deco("pine", b1 + 3, T).deco("flags", b1 + 3.6 + n * 1.6 / 2, T);
  return a.L;
}

function pupsicle(n) {
  const S = 12;
  const G = 22;
  const k = helpers(n, 2);
  const F = G - (n === 1 ? 2 : ledge(1));
  const bed = n === 1 ? 9 : 11;
  const beat = n > 4 ? 0 : 3;
  const top = 28 + Math.max(6, n * 1.6);
  const dip = top + 26 + n;
  const pond = dip + (n === 1 ? 4 : Math.max(9, 4 + n * 1.5));
  const jet = pond + 13 + n * 1.5;
  const wall = jet + 11;
  const field = wall + 20.5 + n * 1.6;
  const e = field + bed + 4;
  const w = e + 27 + n * 1.5;
  const a = level("Pupsicle", w, 36);
  a.ground(0, top, S).frost(20, S, 2, 6, 3, 2).ground(top, top + 4, S, ICE).frost(top, S, 2, 6, beat, 1.7);
  for (let i = 1; i < 4; i++) a.ground(top - 1 + i * 5, top + 4 + i * 5, S + i * 2.5, ICE).spikes(top - 1 + i * 5, S + i * 2.5, 5);
  a.ground(top + 19, pond, G).frost(dip, G, 2, 6, 3.6, 1.4);
  a.water(pond, pond + 6, G + 1).ground(pond + 6, jet, G).frost(pond + 8, G, 2, 1.25, 3.6, 1.8, 1.8);
  a.ground(jet, wall, G, ICE).frost(jet, G, 2, 6, 3.6, 1.4).spikes(jet + 8, G, 1.7);
  if (n === 1) a.ground(wall, field - 4, F);
  else {
    a.ground(wall, wall + 9, G).block(wall, F, 7, 1).ground(wall + 9, wall + 12, G - 1.75).ground(wall + 12, field - 4, F);
    a.L.gates.push({ x: wall, y: F + 1, w: 1.5, h: G - F - 1 });
    a.plate(wall + 1.8, F, team(n - 1, 2), 0);
  }
  a.ground(field - 4, e, F, ICE).frost(field - 4, F, 2, 1.25, beat, 1.7).spikes(field, F, bed).frost(field + bed + 2, F, 2, 1.25, 3, 1.6, 1.5);
  a.ground(e, e + 6 + n * 0.8, F).ground(e + 6 + n * 0.8, e + 10 + n * 0.8, F - 2).ground(e + 10 + n * 0.8, w, F - 4);
  a.spawn(1, S).key(field + (n === 1 ? 8.5 : 6), F - ledge(k) - 1.3).door(w - 7, F - 4);
  a.bone(top + 11.5, S + 0.4);
  a.sign(14.6, S, "freeze").sign(27.5, S, "thaw");
  a.deco("cabin", 4, S).deco("pine", 10.5, S).deco("sapling", 24, S);
  a.deco("pine", top + 21, G).deco("pine", pond + 7.2, G).deco("snowdog", pond + 12.2, G);
  a.deco("pine", e + 2.5, F).deco("flags", w - 12.5, F - 4).deco("pine", w - 2, F - 4);
  return a.L;
}

function updraft(n) {
  const G = 38;
  const M = 26;
  const P = 24;
  const D = 48;
  const W = 42;
  const T = 9;
  const heavy = Math.min(n, 5);
  const c = 37;
  const e = c + 32;
  const well = e + 13 + n * 1.5;
  const w = well + 17;
  const top = 8 + n * 1.2;
  const a = level("Updraft", w, 54);
  const vent = (x, top, vw, foot, vy, more) => {
    a.wind(x, top - 2.5, vw, foot - top + 2.5, 0, vy);
    Object.assign(a.L.winds[a.L.winds.length - 1], more);
  };
  a.ground(0, 23, G).ground(23, c, M).ground(c, e, D);
  vent(18, M, 5, G, -9);
  vent(c + 3, M, 4, D, -10);
  vent(c + 10.5, M - 4.5, 4, D, -10);
  vent(c + 18, M, 4, D, -10, { period: 4.6, on: 3.4 });
  vent(c + 26.5, M - 5, 4, D, -10);
  a.block(c + 8.25, D - 9, 1, 9).block(c + 15.75, D - 7, 1, 7).block(c + 23.25, D - 7, 1, 7);
  a.ground(e, well, P).ground(well, well + 6, W).ground(well + 6, w, T + 7);
  vent(well, T, 6, W, -11, n === 1 ? { period: 5.6, on: 3.8 } : { sink: heavy });
  a.block(well, W - 12, 1.75, 1).block(well + 4.25, W - 6, 1.75, 1).block(well - top, T, top, 2);
  const lane = (well - top - 30) / 5;
  for (let i = 0; i < 5; i++) {
    const x = 30 + (4 - i) * lane;
    const y = i % 2 ? 13 : 15.5;
    a.block(x, y, 6, 1);
    vent(x, T - 2.5, 6, y, -9, { period: 4.2, on: 2.6, at: i * 1.4 });
  }
  a.wind(24.5, 2, 5.5, 9, -8, 0).block(0, T + 1, 26.5, 2);
  a.spawn(1, G).key(well + (n === 1 ? 5 : 3), W).door(5, T + 1);
  a.bone(c + 14, D - 0.4).bone(w - 2, T + 7);
  a.sign(14, G, "updraft");
  if (n > 1) a.sign(well - 5, P, "sink");
  a.deco("cabin", 4, G).deco("snowdog", 9.5, G).deco("pine", 26, M).deco("sapling", 31, M).deco("icerock", 28.8, M);
  a.deco("pine", e + 2, P).deco("drift", e + 5.5, P).deco("pine", well + 8, T + 7).deco("icerock", well + 11.5, T + 7);
  a.deco("pine", well - 7, T).deco("sapling", well - 4.8, T).deco("flags", 13, T + 1).deco("pine", 2, T + 1).deco("pine", 18, T + 1);
  return a.L;
}

function avalanche(n) {
  const r = 4;
  const A = 14;
  const B = 32;
  const C = 50;
  const k = helpers(n, 1);
  const holes = Math.ceil(n / 2);
  const a = level("Avalanche", 126, 60);
  a.block(0, A, 22, 3).block(22, A + 3, 3, 1.5).spikes(22, A + 3, 3).block(25, A + 1.5, 15, 3, ICE).block(40, A + 4.5, 3, 1.5).spikes(40, A + 4.5, 3);
  a.block(43, A + 3, 17, 3, ICE).block(60, A + 6, 3, 1.5).spikes(60, A + 6, 3).block(63, A + 4.5, 11, 3);
  a.block(88, 9, 9, 25).block(62, B, 26, 3).block(46, B + 1.5, 16, 3).block(40, B + 4.5, 6, 1.5).spikes(40, B + 4.5, 6);
  a.crate(50, B + 1.5, 6, 3, team(n, 4)).block(28, B + 1.5, 12, 3).block(12, B + 3, 16, 3);
  a.ground(0, 20, C).ground(20, 40, C, ICE).frost(21.5, C, 2, 9).spikes(26, C, 8);
  const last = 82 - Math.max(0, n - 5) * 1.75;
  let x = 40;
  for (let i = 0; i < holes; i++) {
    const hole = last - (holes - i) * 6.5 + 3;
    a.ground(x, hole, C).ground(hole, hole + 3.5, C + 2.25);
    x = hole + 3.5;
  }
  a.ground(x, 91, C).wind(91, C - 9.5, 8, 60 - C + 9.5, 0, -11).ground(99, 126, C - 6);
  const slow = [0, 0.2, 0.35, 0.6, 0.7, 0.8, 0.9, 1][n - 1];
  const marks = [[-10, 4.4 + slow], [22, 9 + 1.5 * slow], [74, 17.4 + 3.2 * slow], [80, 19 + 4.8 * slow], [62, 25 + 6 * slow], [50, 28 + 7.5 * slow], [12, 34.4 + 12 * slow], [6, 35.7 + 12 * slow], [91, 53 + 16 * slow]];
  const roll = [[0, -10, A - r]];
  const pass = (leg, tx, ty) => {
    const [x0, t0] = marks[leg];
    const [x1, t1] = marks[leg + 1];
    roll.push([t0 + ((tx - x0) / (x1 - x0)) * (t1 - t0), tx, ty - r]);
  };
  pass(0, -10, A);
  pass(0, 22, A);
  for (const [tx, ty] of [[26, A + 1.5], [40, A + 1.5], [44, A + 3], [60, A + 3], [64, A + 4.5], [74, A + 4.5]]) pass(1, tx, ty);
  pass(3, 80, B);
  pass(3, 62, B);
  pass(4, 58, B + 1.5);
  pass(4, 50, B + 1.5);
  for (const [tx, ty] of [[28, B + 1.5], [24, B + 3], [12, B + 3]]) pass(5, tx, ty);
  pass(7, 6, C);
  pass(7, 91, C);
  const end = marks[8][1];
  roll.push([end + 1.2, 95, 70]);
  a.roll("ball", r, roll);
  a.key(68, B - ledge(k) - 1.3).spawn(1, A).door(118, C - 6);
  a.bone(1.2, C).bone(last - holes * 6.5 + 4.75, C + 2.25);
  a.sign(18.5, A, "ball");
  a.deco("pine", 2, A).deco("sled", 12, A).deco("pine", 33, A + 1.5).deco("sapling", 52, A + 3).deco("pine", 70, A + 4.5);
  a.deco("pine", 90, 9).deco("icerock", 94, 9).deco("snowdog", 85, B).deco("pine", 77, B).deco("pine", 32, B + 1.5).deco("icerock", 20, B + 3).deco("pine", 15, B + 3);
  a.deco("pine", 5, C).deco("sapling", 15.5, C).deco("pine", 42, C).deco("snowdog", 46, C).deco("pine", 87.5, C);
  a.deco("pine", 101, C - 6).deco("cabin", 108.5, C - 6).deco("snowdog", 115, C - 6).deco("pine", 123, C - 6);
  return a.L;
}

export default { id: "peaks", theme: 3, name: "Windy Peaks", levels: [firstSnow, holdTight, pupsicle, updraft, avalanche] };
