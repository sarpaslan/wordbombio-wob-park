import { helpers, ledge, level } from "./kit.js";

function jumpRope(n) {
  const G = 42;
  const M = 30;
  const T = 20;
  const big = n > 4;
  const wide = Math.max(9, n * 1.7 + 2);
  const r1 = 18 + wide;
  const g1 = r1 + 2;
  const hall = 9;
  const seat = big ? n * 1.6 + 0.4 : 6;
  const b0 = g1 + 7 - hall;
  const p0 = b0 - 3 - seat;
  const r3 = 19 + Math.max(13, n * 1.7 + 4);
  const kx = r3 - 1.5;
  const edge = Math.max(r3 + 8, g1 + 8);
  const cx = edge + 13;
  const car = big ? 4.6 : 3.5;
  const w = cx + 28 + Math.max(4, n * 1.75);
  const a = level("Jump Rope", w, 48);
  a.ground(0, w, G).block(cx + 13, T, w - cx - 13, 3).block(0, M, p0 - 3, 2).block(p0, M, seat, 2).block(b0, M, g1 + 7 - b0, 2);
  for (const x of [p0 - 3, p0 + seat]) a.block(x, M + 3.25, 3, 1).spring(x + 0.5, M + 3.25);
  a.block(g1, M + 2, 1.5, 5).skip(18, r1, G, 3, 0);
  for (let i = 0; i < (big ? 4 : 5); i++) {
    if (big) a.block(g1 + 7 + i * 4.6, M + 2 + i * 2, 4.6, 1);
    else a.block(g1 + 8 + i * 5, M + 2 + i * 2, 3, 1);
  }
  if (big) a.spring(g1 + 26.6, G);
  a.skip(p0, p0 + seat, M, 5, 1);
  const g2 = p0 - 6.5;
  a.block(g2, T, 1.5, 5).spring(0.25, M).block(3, T + 5.25, 7, 1).block(10, T + 2, 1.5, 4.25).spring(7, T + 5.25);
  a.block(10, T, edge - 10, 2).skip(19, r3, T, 9, 2).gate(r3 + 2, T, 5);
  a.L.gates.unshift({ x: g1, y: G - 5, w: 1.5, h: 5 }, { x: g2, y: M - 5, w: 1.5, h: 5 });
  const ring = [[-1, 0], [-0.7071, -0.7071], [0, -1], [0.7071, -0.7071], [1, 0], [0.7071, 0.7071], [0, 1], [-0.7071, 0.7071], [-1, 0]].flatMap(([x, y]) => [[x * 10.5, y * 10.5], [x * 10.5, y * 10.5]]);
  for (let i = 0; i < 8; i++) {
    a.lift(cx - car / 2, T, car, ring.slice(1), 20.8);
    a.L.movers[i].at = i * 2.6;
  }
  a.wheel(cx, T + 0.4, 0, 8);
  a.spawn(1, G).key(kx, T - ledge(helpers(n, 1)) - 1.3).door(w - 8, T);
  a.bone(w - 2, G).bone(cx, T - 13.7);
  a.sign(10, G, "skip");
  a.deco("tent", 3.75, G).deco("lamp", g1 + 4, G).deco("popcorn", g1 + 8, G);
  if (big) a.deco("horse", g1 + 12.8, G).deco("balloons", g1 + 17.3, G);
  else a.deco("balloons", g1 + 12, G).deco("horse", g1 + 15.5, G).deco("drum", g1 + 20.5, G);
  a.deco("tent", cx + 13, G).deco("striker", cx + 20, G).deco("ticket", cx + 25, G);
  a.deco("lamp", b0 + 1.5, M).deco("lollipops", g1 + 4.5, M).deco("drum", 5, M);
  a.deco("bunting", 14.6, T).deco("lamp", r3 + 5, T).deco("balloons", cx + 14.5, T).deco("popcorn", cx + 18.5, T).deco("lollipops", w - 3, T);
  return a.L;
}

function longDog(n) {
  const G = 36;
  const M = 24;
  const T = M - 5;
  const duo = n > 1;
  const big = n > 4;
  const up = duo ? 3.5 : 2;
  const a = level("Long Dog", 90, 44);
  a.ground(0, 26, G).ground(26, 27.25, G + 1.5).ground(27.25, 30.5, G + 5).spikes(27.25, G + 5, 3.25).ground(30.5, 31.75, G + 1.5).ground(31.75, 39, G).ground(39, 42, G + 2).ground(42, 90, G);
  a.curtain(3, G, 5, 2);
  a.block(0, M, 26, 4).block(24.5, M + 4, 8, 6).block(32.5, M + 4, 33.5, 2).block(66, M, 8, 6);
  a.block(54, G - up, 18, duo ? 1.5 : 2);
  if (duo) {
    a.L.gates.push({ x: 54, y: G - 2, w: 1.5, h: 2 }, { x: 44.5, y: T - 2, w: 1.5, h: 2 });
    a.curtain(59, G - up, 4, 2).curtain(71.25, G - up, 4, 0).plate(63, G - up, 1, 0).plate(67.5, G - up, 1, 0);
    a.plate(34, T + 1.5, 1, 1).plate(37, T + 1.5, 1, 1).plate(58, T, 1, 1, 1).plate(62.5, T, 1, 1, 1);
  } else a.curtain(35.5, G, 5, 0);
  if (big) a.block(77.6, G - 1.7, 2.2, 1.7, { ground: 1 }).block(79.8, G - 3.4, 2.2, 3.4, { ground: 1 }).block(82, G - 5, 8, 5, { ground: 1 });
  else a.spring(76, G).block(80, G - 5, 10, 1);
  a.spring(87.75, G - 5).block(74, G - 9.75, 11.75, 1.5);
  for (let x = 30; x < 66; x += 5) a.block(x, M, 1, 4).spikes(x - 4, M + 4, 4);
  a.curtain(70, M, 3, 2).curtain(21, M, 3, 0).spring(5.25, M);
  a.block(8, T, 18, 1.5).block(26, T, 8, 3).block(34, T + 1.5, 6, 1.5).block(40, T, 26, 3).block(66, T, 20, 1.5);
  a.block(0, T - 1.5, 4.75, 4.5).curtain(2, T - 1.5, 5, 2).block(30, T - 9, 16, 7);
  if (duo) a.curtain(71, T, 5, 2);
  a.spawn(8, G).key(40.5, G + 2).door(66.5, T);
  a.bone(big ? 81.5 : 88, big ? G - 12.6 : G).bone(85, T);
  a.sign(10.5, G, "long").sign(19.8, G, "bridge");
  a.deco("popcorn", 46, G).deco("balloons", 50.5, G).deco("flowers", 83.5, G - 5);
  if (!big) a.deco("crates", 85, G);
  a.deco("lamp", 11, M).deco("flowers", 15.5, M).deco("balloons", 77, G - 9.75);
  a.deco("bunting", 19, T).deco("tent", 51, T).deco("striker", 77, T).deco("balloons", 82, T);
  return a.L;
}

function hiccups(n) {
  const G = 42;
  const B = G - 4;
  const C = B - 2;
  const T = 14;
  const need = n > 3 ? 2 : 1;
  const big = n > 4;
  const HONEY = { honey: 1 };
  const a = level("Hiccups", 110, 48);
  a.hiccup(2).ground(0, 14, G).ground(14, 20, G, HONEY).ground(20, 28, G - 2).ground(28, 33, G - 2, HONEY).ground(33, 69, B).ground(69, 73, B, HONEY).ground(73, 105, C).ground(105, 110, C - 2);
  a.bell(49, B).bell(53, B).bell(57, B);
  if (n > 1) {
    a.L.gates.push({ x: 89, y: C - 5, w: 1.5, h: 5 });
    a.block(89, C - 7, 1.5, 2).plate(75.5, C, need, 0).plate(94, C, need, 0, 1);
  }
  for (let k = 0; k < 9; k++) a.honey(98.5 - 4 * k, C - 4 - 2 * k, 4, 1.5);
  if (big) a.spring(103, C).block(60, T, 6.5, 2).block(52, T, 8, 2, HONEY).block(50, T + 2, 2, 1).spikes(50, T + 2, 2).block(42, T, 8, 2, HONEY).block(40, T + 2, 2, 1).spikes(40, T + 2, 2).block(12, T, 28, 2);
  else a.block(59, T, 7.5, 2).block(53, T, 6, 2, HONEY).block(50, T + 2, 3, 1).spikes(50, T + 2, 3).block(46, T, 4, 2, HONEY).block(43, T + 2, 3, 1).spikes(43, T + 2, 3).block(12, T, 31, 2);
  a.spawn(1, G).key(55, B - ledge(0) - 1.3).door(29, T);
  a.bone(51, B - 3.3).bone(36, T - 3.4);
  a.sign(10.5, G, "hiccup");
  a.deco("lamp", 3, G).deco("flowers", 22, G - 2).deco("lamp", 26.5, G - 2);
  a.deco("popcorn", 36.5, B).deco("balloons", 40.5, B).deco("striker", 44.5, B).deco("horse", 62.5, B).deco("lollipops", 66.5, B);
  a.deco("balloons", 82, C).deco("ticket", 85.5, C).deco("crates", 108.5, C - 2);
  if (big) a.deco("flowers", 36, T);
  else a.deco("bunting", 35, T).deco("popcorn", 40.5, T);
  a.deco("tent", 23, T).deco("crates", 14, T).deco("lamp", 65, T);
  return a.L;
}

function upUpAndAway(n) {
  const G = 46;
  const B = 41;
  const F = 36;
  const T = 27;
  const x0 = 31;
  const x1 = 60;
  const s = x1 + 4;
  const w = s + 40;
  const a = level("Up, Up and Away", w, 52);
  a.ground(0, 4.75, G).ground(4.75, 11.25, G + 1.25).ground(11.25, x0 + 3, G).ground(x0 + 3, x0 + 5, G + 2).ground(x0 + 5, x0 + 6.5, G).ground(x0 + 6.5, x0 + 8.5, G + 2).ground(x0 + 8.5, x1, G);
  a.ground(x1, s + 37, F).ground(s + 37, w, T - 6).block(s + 9, T, 19, 4);
  a.balloon(5, G + 0.5).spikes(x0 + 3, G + 2, 2).spikes(x0 + 6.5, G + 2, 2).saw(x1 - 9, G, 0.9, [[0, 0], [0, -3.4], [0, -3.4], [0, 0]], 3.6);
  a.spring(x1 - 2.75, G).block(x0 - 1, B, x1 - 3.5 - x0, 0.75).block(x0 - 1, F + 1, 1, B - F - 1);
  a.saw(x0 + 14, B, 0.9, [[0, 0], [0, -3.4], [0, -3.4], [0, 0]], 3.4, 1.7).spikes(x0 + 8.5, B, 1);
  a.spring(x0 + 0.75, B).block(x0 + 4.5, F, x1 - x0 - 4.5, 0.75);
  a.spikes(x0 + 17, F, 1).block(x0 + 23.5, F - 1.5, 2.5, 1.5);
  a.block(s - 26, 7, 13.5, 6.5).block(s - 12.5, 7, 4, 9);
  a.L.gates.push({ x: x0 + 13.5, y: F - 4.25, w: 1.5, h: 4.25 }, { x: n > 1 ? s + 0.5 : s + 18, y: (n > 1 ? F : T) - 4.25, w: 1.5, h: 4.25 });
  if (n < 2) a.block(s + 18, 0, 1.5, T - 4.25);
  a.bone(x0 + 10, 30, 0).bone(s - 3.4, 25, 1);
  a.saw(s + 11, F, 0.9, [[0, 0], [0, -3.4], [0, -3.4], [0, 0]], 3.6, 0.8).spikes(s + 16, F, 1).saw(s + 25.5, F, 0.9, [[0, 0], [0, -3.4], [0, -3.4], [0, 0]], 3.6, 2.6);
  a.spring(s + 33.5, F).block(s + 28, F - 4.5, 4.5, 1).spring(s + 29.5, F - 4.5);
  a.block(s + 6.5, 20.5, 2.5, 1).spikes(s + 6.5, 20.5, 2.5).block(s + 21.5, 20.5, 2.5, 1).spikes(s + 21.5, 20.5, 2.5);
  a.bone(2, 18);
  a.spawn(14, G).key(s + 1, 18.8).door(s + 20.5, T);
  a.sign(24, G, "balloon");
  a.deco("flowers", 43, G).deco("lamp", 55, G).deco("crates", 52, B);
  a.deco("drum", s + 20, F).deco("bunting", s + 13.5, T).deco("flowers", s + 25, T).deco("balloons", s + 38.5, T - 6);
  return a.L;
}

function bigDog(n) {
  const G = 40;
  const H = 37;
  const R = 23.5;
  const C = 31;
  const duo = n > 1;
  const crew = Math.min(n, 4);
  const a = level("Big Dog", 110, 44);
  a.ground(0, 72, G).ground(72, 79, G + 2).spikes(72, G + 2, 7).ground(79, 84, G).ground(84, 86, G - 1.5).ground(86, 108, H).ground(108, 110, R - 6);
  a.snack(20, G).wall(26, G, 2, 4.5).block(26, C, 2, G - 4.5 - C);
  a.block(duo ? 33 : 41, G - 1.5, 2.5, 1.5).block(47, G - 5, 14, 1.5).block(47, C, 14, 2);
  if (duo) {
    a.L.gates.push({ x: 49, y: G - 3.5, w: 1.5, h: 3.5 }, { x: 58.5, y: G - 7, w: 1.5, h: 2 });
    a.plate(51, G - 5, crew - 1, 0).plate(60.5 - crew * 1.5, G, crew, 1);
  } else a.block(43.5, G - 3, 3.5, 3).block(47, G - 3.5, 14, 3.5).curtain(38, G, 4.5, 0).curtain(62.5, G, 4.5, 1);
  a.crate(65, G, 6, 2, crew).key(75.5, duo ? G - 6.6 : G - 5.2);
  a.wall(89, H, 2, 4.5).block(89, C, 2, H - 4.5 - C).curtain(92.5, H, 4.5, 0).block(94.5, C, 3.5, H - 2 - C);
  a.spring(103.75, H).block(98, H - 4.5, 4.5, 1).spring(99.5, H - 4.5).block(104, H - 9, 4, 1).spring(105.5, H - 9);
  a.block(98, R, 6, 1).block(80, R, 18, C - R).block(66, R + 1.5, 14, C - R - 1.5).block(50, R + 3, 16, C - R - 3).block(0, R + 4.5, 50, C - R - 4.5);
  a.L.gates.push({ x: 85.5, y: R - 5, w: 1.5, h: 5 });
  a.skip(88.5, 101.5, R, 3, a.L.gates.length - 1).curtain(82.5, R, 4.5, 1);
  for (const [x, y] of [[76.5, R + 1.5], [71, R + 1.5], [63, R + 3], [57.5, R + 3], [52, R + 3], [46.5, R + 4.5], [41, R + 4.5], [35.5, R + 4.5], [30, R + 4.5], [24.5, R + 4.5]]) a.wall(x, y, 1.5, 4.5);
  a.bone(duo ? 41 : 32, duo ? G - 6.6 : G - 5.2);
  a.spawn(2, G).door(9, R + 4.5);
  a.sign(12, G, "giant");
  a.deco("lamp", 24, G).deco("drum", 31, G).deco("popcorn", duo ? 39 : 35, G).deco("balloons", 82.5, G).deco("flowers", 87.5, H);
  a.deco("bunting", 95, R).deco("horse", 74.4, R + 1.5).deco("flowers", 68.2, R + 1.5).deco("lamp", 60.8, R + 3).deco("popcorn", 55.3, R + 3);
  a.deco("crates", 44, R + 4.5).deco("flowers", 39, R + 4.5).deco("balloons", 33.2, R + 4.5).deco("lollipops", 27.8, R + 4.5).deco("lamp", 21, R + 4.5).deco("tent", 15.2, R + 4.5).deco("balloons", 6.2, R + 4.5).deco("ticket", 2.5, R + 4.5);
  return a.L;
}

export default { id: "fair", theme: 11, name: "Wob Fair", levels: [jumpRope, longDog, hiccups, upUpAndAway, bigDog] };
