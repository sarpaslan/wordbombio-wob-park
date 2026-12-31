import { ledge, level, plateWidth } from "./kit.js";

const G = 24;

const ram = (a, x, ceil, floor, w, period, at) => a.stomp(x, ceil, w, 3, floor - ceil - 3, period, at);

function assemblyLine(n) {
  const [one, two, three] = [40, 31, 22];
  const solo = n === 1;
  const hold = n > 5 ? 2 : 1;
  const H = ledge([0, 1, 1, 2, 2, 3, 3, 3][n - 1]);
  const pw = solo ? 4 : plateWidth(hold);
  const a = level("Assembly Line", 104, 48);
  a.ground(0, 27, one).ground(27, 45, one + 1).belt(27, one, 18, 3).ground(45, 52, one).ground(52, 70, one + 1).belt(52, one, 18, -3).ground(70, 78, one);
  a.ground(78, 84, one + 1).lift(78, one, 6, [[0, 0], [0, 0], [0, two - one], [0, two - one], [0, 0]], 7).ground(84, 104, three);
  ram(a, 20, two + 1, one, 3, 3, 0);
  ram(a, 35, two + 1, one, 3, 2.8, 1.4);
  ram(a, 56, two + 1, one, 3, 2.8, 0.7);
  ram(a, 64, two + 1, one, 3, 2.8, 2.1);
  a.block(16, two, 14, 1).belt(30, two, 40, -4.5).block(70, two, 8, 1);
  for (const x of [64.4, 52.7, 41]) ram(a, x, three + 1, two, 2, 2.6, 0);
  a.block(28.5, two - 2.25, 8, 0.5).block(21.5, two - 4.5, 5, 0.5).block(28, two - 6.75, 3.5, 0.5).block(12, two - 6.75, 7, 0.5);
  a.block(33, three, 23, 1).belt(56, three, 16, -3).block(72, three, 12, 1).gate(37.5, three, 6);
  a.L.plates.push({ x: 30, y: two - 0.25, w: pw, h: 0.25, need: hold, gate: 0, group: 0 });
  if (solo) a.block(29, two - 1, 1, 1).step(72.5, two);
  else a.block(41, three - 2.25, 4, 0.5).bone(43, three - 2.25, 0);
  a.block(50, three - H, 4, 1).key(52, three - H);
  a.block(61.5, 0, 6, 12, { pillar: 1 });
  ram(a, 63, 12, three, 3, 2.8, 0);
  a.door(96, three).spawn(0, one);
  a.bone(13.5, two - 6.75).bone(58.6, two - 4.9);
  a.sign(14.5, one, "stomp").sign(48.5, one, "belt");
  a.deco("pipes", 5, one).deco("barrels", 75.8, one).deco("gears", 19, two).deco("furnace", 74.6, two).deco("bombrack", 77, three).deco("furnace", 89, three).deco("barrels", 101.5, three);
  return a.L;
}

const rack = (a, x, top, fuse) => a.block(x, top - 2.1, 3, 0.5).bomb(x + 1.75, top - 2.1, fuse);

const LADDER = [[0, 5], [1, 3], [2, 2], [3, 1], [4, 0], [4, 0], [4, 0], [4, 0]];

function hotPotato(n) {
  const solo = n === 1;
  const [passes, hops] = LADDER[n - 1];
  const fuse = solo ? 9 : n === 2 ? 7 : 6;
  const T = G + 8.5;
  const F = G + 12;
  const rungs = [];
  for (let i = 0, y = T; i < passes + hops; i++) rungs.push((y += i < passes ? 3.5 : 2.25));
  const B = rungs.pop();
  const nook = rungs[1] ?? rungs[0];
  const a = level("Hot Potato", 128, 52);
  a.ground(0, 50, F).ground(50, 75, T);
  rack(a, 15, F, solo ? 7 : fuse);
  a.wall(26, F, 2, 4).block(26, 0, 2, F - 4, { pillar: 1 });
  a.block(33.5, F - 2.25, 4, 0.5).block(28, F - 4.5, 4, 0.5).block(33.5, F - 6.75, 12.5, 0.75).block(28, F - 9, 3.5, 0.5);
  rack(a, 40, F, fuse);
  if (solo) a.step(43.5, F);
  a.wall(63, T, 2, 4).block(63, 0, 2, T - 4, { pillar: 1 }).block(53.5, 0, 6, T - 9, { pillar: 1 });
  ram(a, 55, T - 9, T, 3, 2.6, 0);
  a.block(75, T, 5, nook - T - 3).ground(75, 80, nook).ground(80, 90, B);
  rungs.forEach((y, i) => {
    const w = i >= passes && (i % 2 || (i && i === passes)) ? 2.5 : 5;
    a.block(i % 2 ? 80 : 90 - w, y, w, 0.75);
  });
  a.block(83, T, 3.5, 0.5);
  rack(a, solo ? 87 : 80, B, fuse);
  a.wall(98, T, 2, 4).block(98, 0, 2, T - 4, { pillar: 1 });
  if (solo) a.ground(90, 128, T).key(113, T);
  else {
    const need = Math.max(1, n - 5);
    a.block(90, T, 18, B - T - 6, { pillar: 1 }).ground(90, 108, B).L.gates.push({ x: 91, y: B - 6, w: 1.5, h: 6 });
    a.ground(108, 114, B + 1).lift(108, B, 6, [[0, 0], [0, 0], [0, T - B], [0, T - B], [0, 0]], 6).ground(114, 128, T);
    a.plate(101.5, T, need, 0).key(100, B);
  }
  a.door(121, T).spawn(0, F);
  a.bone(29.5, F - 9).bone(76.5, nook);
  a.sign(10.8, F, "bomb").sign(22, F, "wall");
  a.deco("gears", 2.6, F).deco("worklight", 38.6, F).deco("bombrack", 55, T).deco("pipes", 67.6, T).deco("worklight", 95, T).deco("furnace", 117.4, T).deco("barrels", 125.6, T);
  return a.L;
}

const under = (top, up = 0) => top - 5.5 - up * 1.5;

const PRINT = [
  { hall: "BOMB", low: [58, 48], high: [53, 63], turns: [0, 0, 1, 1] },
  { hall: "FUSE", low: [58, 48], high: [53, 63], turns: [0, 1, 0, 1] },
  { hall: "FUSE", low: [58, 48], high: [63, 53], turns: [1, 0, 1, 0] },
  { hall: "SPARK", low: [55, 63, 47], high: [59, 51], turns: [0, 1, 0, 1, 0] },
  { hall: "SPARK", low: [55, 63, 47], high: [59, 51], turns: [0, 1, 0, 1, 0] },
  { hall: "ROCKET", low: [55, 63, 47], high: [59, 51, 65], turns: [0, 1, 0, 1, 0, 1] },
  { hall: "ROCKET", low: [55, 63, 47], high: [59, 51, 65], turns: [0, 1, 0, 1, 0, 1] },
  { hall: "ROCKET", low: [55, 63, 47], high: [59, 51, 65], turns: [0, 1, 0, 1, 0, 1] },
];

function spellIt(n) {
  const { hall, low, high, turns } = PRINT[n - 1];
  const F = G + 14;
  const U = F - 7;
  const T = F - 11;
  const up = Math.max(1, Math.min(3, n - 1));
  const seen = [0, 0];
  const a = level("Spell It", 126, 46);
  a.ground(0, 88, F).word("WOB", 0, [[27, under(F)], [17, under(F)], [22, under(F)]]).gate(33, F, 6);
  a.block(37, F - 2.25, 3.5, 0.5).block(42, F - 4.5, 3, 0.5).block(46.5, U, 21.5, 1);
  a.word(hall, 1, turns.map((t) => (t ? [high[seen[1]++], under(U)] : [low[seen[0]++], under(F)]))).gate(68, F, 6);
  const nest = n < 4 ? 53 : 51;
  a.block(nest - 9.5, U - 2.25, 2.5, 0.5).block(nest - 5.5, U - 4.5, 3, 0.5).bone(nest + 1, under(U));
  a.spring(73.5, F).word("PRESS", 2, [[70, under(F)], [73.5, F - 9], [90.5, under(T)], [99.5, under(T)], [82, under(F, up)]]);
  if (n === 1) a.step(79.5, F);
  a.ground(88, 95, F + 1).lift(88, F, 7, [[0, 0], [0, 0], [0, T - F], [0, T - F], [0, 0]], 6);
  a.ground(95, 126, T + 1).belt(95, T, 11, -3).block(106, T, 20, 1).gate(109, T, 6);
  a.bone(83, under(F, up));
  a.key(115, T).door(119, T).spawn(0, F);
  a.sign(11.5, F, "spell");
  a.deco("gears", 2.6, F).deco("pipes", 57.5, F).deco("barrels", 78, F).deco("furnace", 111, T).deco("worklight", 122.5, T);
  return a.L;
}

function tickTock(n) {
  const solo = n === 1;
  const hold = n > 4 ? 2 : 1;
  const wide = n > 4 ? 13 : 10;
  const F = G + 20;
  const U = F - 9;
  const V = U - 6.75;
  const M = V - 9;
  const T = M - 9;
  const x = 92 - wide;
  const w = x - 7;
  const a = level("Tick Tock", 106, 50).set({ beat: { period: 2 } });
  const rise = (left, top, side) => {
    for (let k = 0; k < 3; k++) a.beat(left, top - 2.25 * (k + 1), wide, (side + k) % 2, 0.5);
  };
  a.ground(0, 23.5, F).ground(23.5, 40, U);
  rise(22 - wide, F, 0);
  const perch = 31.5 + plateWidth(hold);
  a.beat(26.5, U - 2.25, 3.5, 1, 0.5).block(31.5, U - 4.5, perch - 31.5, 0.5).beat(perch + 1.5, U - 6.75, 3, 0, 0.5).block(perch + 6, U - 9, 3, 0.5).bone(perch + 7.5, U - 9);
  a.ground(40, 52, U + 3).spikes(40, U + 3, 12).beat(40, U, 4, 0).beat(44, U, 4, 1).beat(48, U, 4, 0).ground(52, 56.5, U);
  a.ground(56.5, 68, U + 3).spikes(56.5, U + 3, 11.5).beat(58, U - 2.25, 3.5, 1).beat(63, U - 4.5, 3.5, 0).ground(68, 93.5, V);
  if (!solo) {
    a.block(70, T + 1, 1.5, V - T - 7, { pillar: 1 }).L.gates.push({ x: 70, y: V - 6, w: 1.5, h: 6 });
    a.plate(31.5, U - 4.5, hold, 0).plate(93 - plateWidth(1), V, 1, 0, 1);
  }
  rise(x, V, 1);
  a.ground(93.5, 106, M);
  rack(a, 98.5, M, solo ? 9 : 7);
  rise(x, M, 0);
  a.block(94.5, M - 4.5, 3, 0.5).bone(96, M - 4.5);
  a.block(56, T, x - 57.5, 1).wall(w - 2, T, 2, 4).block(w - 2, 0, 2, T - 4, { pillar: 1 });
  a.key(w - 6, T).door(58.5, T).spawn(0, F);
  a.sign(5.5, F, "beat");
  a.deco("gears", 2.4, F).deco("worklight", 24.5, U).deco("worklight", 53.2, U).deco("furnace", 75.6, V).deco("worklight", 103, M).deco("barrels", 62.5, T);
  return a.L;
}

const PACE = [
  [4.7, 12.7, 17.1, 20.7, 24.4, 30.1, 35.5, 46.5],
  [5.9, 15, 20.4, 26.8, 31.8, 38.2, 43.5, 55.5],
  [7.2, 17.6, 22.4, 28.6, 32.6, 40.1, 46.5, 59.5],
  [10.5, 22.5, 27.8, 36.4, 39.8, 45.6, 51, 65.5],
  [11, 23, 27.6, 35.6, 39.6, 46, 51, 66.5],
  [11.8, 23.4, 28.2, 36.6, 40.4, 47, 52, 71],
  [13, 25.4, 30.1, 39.1, 43, 49.5, 54.5, 76],
  [14.8, 25.5, 30.1, 39.1, 43, 49.5, 54.5, 77.5],
];

function bigBomb(n) {
  const R = 3;
  const hold = n > 5 ? 2 : 1;
  const pw = plateWidth(hold);
  const [A, B, C] = [G - 7, G + 6, G + 19];
  const a = level("The Big Bomb", 122, 52);
  const trap = (x, w, top) => a.block(x, top + 2.5, w, 1).spikes(x, top + 2.5, w).block(x - 1, top, 1, 3.5).block(x + w, top, 1, 3.5);
  a.block(0, A, 23, 1);
  trap(24, 3.5, A);
  a.block(28.5, A, 44.5, 1).word("RUN", 0, [[44, under(A)], [36, under(A)], [40, under(A)]]).gate(51, A, 7);
  a.block(57, 0, 13, A - 8, { pillar: 1 });
  ram(a, 58.5, A - 8, A, 3, 2.6, 0);
  ram(a, 65.5, A - 8, A, 3, 2.6, 1.3);
  a.belt(73, A, 13, 3).block(86, A, 3, 1);
  a.block(84, B, 26, 1).belt(71, B, 13, 3).block(62, B, 9, 1);
  ram(a, 75.5, A + 1, B, 3, 2.6, 0);
  a.block(43, B, 19, 1);
  trap(38.5, 3.5, B);
  a.block(29, B, 8.5, 1).belt(12, B, 17, -3);
  if (n > 1) {
    a.block(56, A + 1, 1.5, B - A - 8, { pillar: 1 }).L.gates.push({ x: 56, y: B - 7, w: 1.5, h: 7 });
    a.block(62, B - 2.25, pw, 0.5).plate(62, B - 2.25, hold, 1).block(48, B - 2.25, plateWidth(1), 0.5).plate(48, B - 2.25, 1, 1, 1);
  }
  a.ground(0, 62, C);
  rack(a, 22, C, 6);
  a.wall(42, C, 2, C - B - 1);
  a.ground(62, 65.5, C + 3).spikes(62, C + 3, 3.5).ground(65.5, 92, C);
  ram(a, 52, B + 1, C, 3, 2.6, 0.6);
  a.block(70, C - 2.25, 3.5, 0.5).block(75, C - 4.5, 3, 0.5).bone(76.5, C - 4.5).bone(107.5, B);
  a.spring(90, C).ground(92, 96, C + 4).spikes(92, C + 4, 4).ground(96, 122, C);
  a.key(107, C).door(112, C).spawn(9, A).sign(17, A, "roll");
  a.deco("furnace", 3, A).deco("worklight", 101.5, B).deco("pipes", 30, C).deco("gears", 82.4, C).deco("bombrack", 100, C).deco("barrels", 117, C);
  const [pit, press, edge, belt, gate, side, wall, end] = PACE[n - 1].map((t) => t + 6);
  a.roll("bomb", R, [
    [0, -14, A - R], [pit - 5, -4, A - R], [pit, 24.5, A - R], [press, 56, A - R], [edge, 90, A - R], [edge + 0.6, 95, B - R],
    [belt, 78, B - R], [gate, 57, B - R], [side, 11, B - R], [side + 0.6, 6, C - R], [wall, 36, C - R],
    [end, 91.4, C - R], [end + 0.25, 94, C - 2.1], [end + 0.4, 94, C - 2.6], [end + 0.55, 94, C - 2.25],
  ]);
  return a.L;
}

export default { id: "works", theme: 4, name: "Boom Works", levels: [assemblyLine, hotPotato, spellIt, tickTock, bigBomb] };
