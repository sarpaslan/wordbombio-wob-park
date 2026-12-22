import { helpers, ledge, level, plateWidth } from "./kit.js";

const G = 24;

function press(a, x, top, w, period, at, rise = 6) {
  return a.stomp(x, top - rise - 4, w, 4, rise, period, at);
}

function assemblyLine(n) {
  const need = Math.max(1, n - 1);
  const k = Math.max(1, helpers(n, n > 5 ? 3 : 2));
  const H = ledge(k);
  const t = 66 + Math.max(4, Math.ceil(n * 1.7));
  const pw = plateWidth(need) + (n === 1 ? 0 : 2);
  const gx = t + (n === 1 ? 10 : 2) + Math.ceil(pw);
  const r = gx + 1.5;
  const m = r + 14 + Math.max(4, Math.ceil(n * 1.7));
  const e = m + 14;
  const a = level("Assembly Line", e + 39, 30);
  a.ground(0, 17, G).ground(17, 35, G + 1).belt(17, G, 18, 2.5).ground(35, 43, G);
  press(a, 18.5, G, 3, 3, 0);
  press(a, 30, G, 3, 3, 1.5);
  a.ground(43, 60, G + 1).belt(43, G, 17, -3).ground(60, 64, G + 3).spikes(60, G + 3, 4).ground(64, t, G);
  press(a, 47, G, 3, 2.8, 0.7);
  press(a, 55.5, G, 3, 2.8, 2.1);
  a.ground(t, gx, G + 1).belt(t, G, gx - t, n === 1 ? -1.2 : -5).gate(gx, G, 6);
  a.L.plates.push({ x: gx - pw, y: G - 0.25, w: pw, h: 0.25, need, gate: 0, group: 0 });
  if (n === 1) press(a, t + 5.5, G, 2.5, 4, 0).step(t - 4, G);
  a.ground(gx, r + 1, G).block(r, G - 1, 1, 1);
  a.ground(r + 1, r + 10, G + 1).belt(r + 1, G, 9, -2.5).ground(r + 10, m, G);
  if (n > 1) a.plate(r + 1, G, 1, 0, 1).step(r + 11, G);
  press(a, r + 5.5, G, 2.5, 3, 1);
  a.ground(m, e, G + 1);
  if (n === 1) press(a, m + 1, G, 2.5, 3, 0.5, 7.5).belt(m, G, e - m, 2.5).block(m + 8, G - 1, 1, 1).step(m - 3, G);
  else a.belt(m, G, e - m, -7);
  a.block(m + 8, G - H, 4, 1).key(m + 10, G - H);
  a.ground(e, e + 7, G).ground(e + 7, e + 25, G + 3).spikes(e + 7, G + 3, 3).spikes(e + 21, G + 3, 4).belt(e + 10, G, 11, -3);
  press(a, e + 14, G, 3, 2.8, 1.2);
  a.ground(e + 25, e + 39, G).door(e + 32, G);
  a.spawn(1, G);
  a.sign(14.6, G, "stomp").sign(39.6, G, "belt");
  if (n === 1) a.sign(m - 6, G, "push");
  else a.sign(m - 3, G, "tower");
  a.deco("pipes", 6.5, G).deco("furnace", e + 3, G).deco("gears", e + 28, G).deco("barrels", e + 37, G);
  return a.L;
}

const bob = (a, x, top, r, period, at) => a.saw(x, top - 0.6, r, [[0, 0], [0, -5.2], [0, 0]], period, at);

const MACHINES = [
  (a, x) => {
    a.ground(x, x + 13, G + 1).belt(x, G, 13, -3);
    press(a, x + 5.5, G, 3, 2.8, 0);
    return x + 13;
  },
  (a, x) => {
    a.ground(x, x + 4, G + 3).spikes(x, G + 3, 4).ground(x + 4, x + 12, G);
    bob(a, x + 8.5, G, 1.25, 2.4, 0);
    return x + 12;
  },
  (a, x) => {
    a.ground(x, x + 11, G + 1).belt(x, G, 11, -3.5);
    bob(a, x + 6, G, 1.25, 2.4, 1);
    return x + 11;
  },
  (a, x) => {
    a.ground(x, x + 3, G + 3).spikes(x, G + 3, 3).ground(x + 3, x + 11, G + 1).belt(x + 3, G, 8, 3);
    a.ground(x + 11, x + 15, G + 3).spikes(x + 11, G + 3, 4);
    press(a, x + 5.5, G, 3, 2.6, 0.6);
    return x + 15;
  },
  (a, x) => {
    a.ground(x, x + 13, G);
    press(a, x + 2, G, 2.5, 2.4, 0);
    press(a, x + 8, G, 2.5, 2.4, 1.2);
    return x + 13;
  },
];
const POTATO = [
  { run: 2, fuse: 17 },
  { run: 1, fuse: 10 },
  { run: 2, fuse: 8 },
  { run: 3, fuse: 9 },
  { run: 2, fuse: 8 },
  { run: 3, fuse: 9 },
  { run: 4, fuse: 8.5 },
  { run: 5, fuse: 8 },
];

const rack = (a, x, top, fuse) => a.block(x, top - 2.1, 3, 0.5).bomb(x + 1.75, top - 2.1, fuse);

function hotPotato(n) {
  const { run, fuse } = POTATO[n - 1];
  const H = ledge(n > 4 ? 2 : 1);
  const U = G - H;
  const plan = level("", 1, 30);
  let len = 0;
  for (let i = 0; i < run; i++) len = MACHINES[i](plan, len) + 5;
  const c = 42 + len;
  const a = level("Hot Potato", c + 27, 30);
  a.ground(0, 42, G);
  rack(a, 19, G, 9);
  a.wall(31, G, 2, 4).block(31, 0, 2, G - 4, { pillar: 1 });
  rack(a, 36, G, fuse);
  let x = 42;
  for (let i = 0; i < run; i++) {
    const e = MACHINES[i](a, x);
    a.ground(e, e + 5, G);
    if (i < run - 1) a.deco("worklight", e + 1.5, G);
    x = e + 5;
  }
  a.ground(c, c + 8, G).door(c + 1, G);
  if (n === 1) a.step(c - 3.5, G);
  a.ground(c + 8, c + 27, U).wall(c + 17, U, 2, 4).block(c + 17, 0, 2, U - 4, { pillar: 1 }).key(c + 21.5, U);
  a.spawn(1, G);
  a.sign(14.6, G, "bomb").sign(26, G, "wall");
  if (n > 1) a.sign(c + 4.8, G, "tower");
  a.deco("furnace", 3.4, G).deco("bombrack", 9.2, G).deco("gears", c + 11, U).deco("barrels", c + 25, U);
  return a.L;
}

const under = (top, up = 0) => top - 5.5 - up * 1.5;

const SPELL = [
  { hall: "BOMB", belt: "WORD", up: 1 },
  { hall: "FUSE", belt: "BOOM", up: 1 },
  { hall: "FUSE", belt: "WORDS", up: 2 },
  { hall: "FUSE", belt: "PARTY", up: 2 },
  { hall: "SPARK", belt: "PARTY", up: 3 },
  { hall: "SPARK", belt: "WORDS", up: 3 },
  { hall: "ROCKET", belt: "PUPPY", up: 3 },
  { hall: "ROCKET", belt: "PUPPY", up: 3 },
];
const HALL = { 2: [1, 0], 3: [1, 2, 0] };
const MIX = { 4: [2, 0, 3, 1], 5: [3, 1, 4, 0, 2] };

function spellIt(n) {
  const { hall, belt, up } = SPELL[n - 1];
  const U = G - 6.5;
  const st = 6.5 - ledge(up);
  const s = 50;
  const d = s + 3 + hall.length * 4.5;
  const g2 = d + 5;
  const b0 = g2 + 15;
  const b1 = b0 + 5 + belt.length * 4;
  const g3 = b1 + 5;
  const a = level("Spell It", g3 + 21, 30);
  a.ground(0, b0 - 7, G).word("WOB", 0, [[31, under(G)], [21, under(G)], [26, under(G)]]).gate(36, G, 7);
  if (st === 3) a.block(39, G - 1.5, 2, 1.5).plank(43.5, G - 3, s - 43.5);
  if (st === 1.5) a.block(42.5, G - 1.5, s - 42.5, 1.5);
  if (n === 1) a.step(45, G - 3);
  a.block(s, U, d - s, 1);
  const high = n > 6 ? 2 : n > 3 ? 1 : 0;
  a.word(hall, 1, [...hall].map((_, i) => {
    const row = i % 2;
    const count = row ? Math.floor(hall.length / 2) : Math.ceil(hall.length / 2);
    const k = (i - row) / 2;
    const x = s + 3 + HALL[count][k] * 9 + row * 4.5;
    return row ? [x, under(G)] : [x, under(U, i ? 0 : high)];
  }));
  a.gate(g2, G, 7);
  a.ground(b0 - 7, b0 - 4, G + 3).spikes(b0 - 7, G + 3, 3).ground(b0 - 4, b0, G).ground(b0, b1, G + 1).belt(b0, G, b1 - b0, -2.5);
  a.word(belt, 2, [...belt].map((_, i) => [b0 + 4 + MIX[belt.length][i] * 4, under(G, n > 1 ? i % 2 : 0)]));
  a.ground(b1, g3 + 21, G).gate(g3, G, 9);
  a.key(g3 + 7, G).door(g3 + 12, G);
  a.spawn(1, G).sign(14.6, G, "spell");
  if (up === 3) a.sign(43, G, "tower");
  a.deco("furnace", 4, G).deco("pipes", g2 + 4.6, G).deco("bombrack", g3 + 17.5, G);
  return a.L;
}

const FUSE = [
  { gates: 2, hold: 1, up: 1, fuse: 9.5 },
  { gates: 2, hold: 1, up: 1, fuse: 8.5 },
  { gates: 2, hold: 1, up: 2, fuse: 5.5 },
  { gates: 3, hold: 2, up: 2, fuse: 9.5 },
  { gates: 3, hold: 2, up: 3, fuse: 7 },
  { gates: 3, hold: 3, up: 3, fuse: 7 },
  { gates: 3, hold: 3, up: 3, fuse: 7 },
  { gates: 3, hold: 4, up: 3, fuse: 7 },
];
const LANE = [
  (a, x) => a.stomp(x + 8.5, G - 5.5, 3, 2, 3.5, 2.4, 0.3),
  (a, x) => a.saw(x + 9, G - 0.6, 1.25, [[0, 0], [0, -3.6], [0, 0]], 2.2),
  (a, x) => a.stomp(x + 4.5, G - 5.5, 2.5, 2, 3.5, 2.2, 0).stomp(x + 11, G - 5.5, 2.5, 2, 3.5, 2.2, 1.1),
];

function shortFuse(n) {
  const { gates, hold, up, fuse } = FUSE[n - 1];
  const U = G - 6.5;
  const st = 6.5 - ledge(up);
  const s = 60;
  const run = 20;
  const w = plateWidth(hold);
  const b = s + 1 + Math.ceil(hold * 1.8);
  const f = b + Math.max(4, Math.ceil(w));
  const d = f + gates * run - 4;
  const m = d + 12;
  const a = level("Short Fuse", m + 28, 30);
  a.ground(0, 18, G).ground(18, 40, G + 1).belt(18, G, 22, 3).ground(40, m + 28, G).gate(43, G, 7);
  a.word("BOOM", 0, [[33, under(G)], [21, under(G)], [29, under(G)], [25, under(G)]]);
  if (st === 3) a.block(49, G - 1.5, 2, 1.5).plank(53.5, G - 3, s - 53.5);
  if (st === 1.5) a.block(52.5, G - 1.5, s - 52.5, 1.5);
  if (n === 1) a.step(55, G - 3).block(s, U, d - s, 1);
  else a.block(s, U, b - s, 1).belt(b, U, d - b, -2);
  for (let i = 0; i < gates; i++) {
    const x = f + i * run;
    a.L.gates.push({ x, y: U + 1, w: 1.5, h: 5.5 });
    a.plate(x + 1.5 - w, U, hold, i + 1);
    if (n === 1) a.step(x + 4, U);
    if (i > 0) LANE[i - 1](a, x - run + 3);
  }
  rack(a, f + 4.5, G, fuse);
  a.wall(m, G, 2, 4).block(m, 0, 2, G - 4, { pillar: 1 });
  a.block(d + 5.5, G - 2.1, 2, 0.5).spring(d + 5.5, G - 2.1);
  if (n > 1) for (let i = 0; i < gates; i++) a.plate(m + 4, G, 1, i + 1, 1);
  a.key(m + 13, G).door(m + 18, G);
  a.spawn(1, G);
  a.sign(d + 2.6, G, "wall");
  a.deco("furnace", 4, G).deco("bombrack", 14, G).deco("gears", m + 9.5, G).deco("barrels", m + 25, G);
  return a.L;
}

const R = 3.5;
const PACE = [
  [11.8, 13.3, 20.3, 28, 33.3],
  [12.1, 14.1, 21.5, 31.2, 35.8],
  [12.9, 15.9, 22.3, 33.3, 36.8],
  [13.7, 16.8, 25, 36, 40],
  [14.2, 16.8, 25.5, 37.5, 41.5],
  [15, 17.2, 28.9, 39.9, 44.9],
  [15.2, 18.4, 31, 41.2, 47.7],
  [15.8, 18.6, 31.4, 42.3, 49.2],
];

function bigBomb(n) {
  const up = Math.max(1, helpers(n, n > 3 ? 2 : 1));
  const hold = n > 5 ? 2 : 1;
  const H = ledge(up);
  const U = G - H;
  const c = 100 + Math.ceil(n * 1.6);
  const f = c + 14 + Math.ceil(plateWidth(hold));
  const m = f + 14 + Math.ceil(n * 1.6);
  const g = m + 24;
  const dash = n < 4 ? 2 : 1;
  const z = g + 5 + dash * 18;
  const a = level("The Big Bomb", z + 26, 30);
  const tall = (x) => a.L.gates.push({ x, y: G - 9, w: 1.5, h: 9 });
  const gap = n > 4 ? 3 : 4;
  const near = 26 - gap;
  a.ground(0, near, G).ground(near, 26, G + 3).spikes(near, G + 3, gap);
  a.ground(26, 38, G + 1).belt(26, G, 12, 3);
  if (n > 4) a.ground(38, 65, G);
  else a.ground(38, 42, G + 3).spikes(38, G + 3, 4).ground(42, 65, G);
  a.word("RUN", 0, [[48, under(G)], [52, under(G)], [56, under(G)]]);
  tall(62);
  a.ground(65, 86, G);
  press(a, 70, G, 3, 2.6, 0);
  press(a, 79, G, 3, 2.6, -1.3);
  a.ground(86, 96, G + 1).belt(86, G, 10, -3).ground(96, m + 2, G).block(c, U, f - c, 1);
  if (n === 1) a.block(c, U + 1, 2, H - 1).step(c - 5, G);
  else {
    a.L.gates.push({ x: c, y: U + 1, w: 1.5, h: H - 1 });
    a.plate(c + 5, U, hold, 1);
  }
  a.bomb(m - 4, G, 6).wall(m, G, 2, 9);
  a.ground(m + 2, g + 5, G);
  for (let i = 0; i < dash; i++) {
    const x = g + 5 + i * 18;
    a.ground(x, x + gap, G + 3).spikes(x, G + 3, gap).ground(x + gap, x + 14, G + 1).belt(x + gap, G, 14 - gap, 3).ground(x + 14, x + 18, G);
  }
  a.word("BYE", n === 1 ? 1 : 2, [[m + 11, under(G)], [m + 6.5, under(G)], [m + 15.5, under(G)]]);
  tall(g);
  const last = n > 4 ? 3 : 3.5;
  a.ground(z, z + last, G + 3).spikes(z, G + 3, last).ground(z + last, z + 26, G);
  a.key(z + 10, G).door(z + 19, G);
  a.spawn(1, G).sign(19, G, "roll");
  a.deco("furnace", 4, G).deco("barrels", 12, G).deco("worklight", f + 2.5, G).deco("gears", z + 23.5, G);
  const t = PACE[n - 1];
  if (t) {
    const y = G - R;
    const lag = 4 + n * 0.2;
    const tail = 5.8 + n * 1.6;
    const [run, stomp, cliff, wall, gate] = [62, 72, c, m, g].map((x, i) => [t[i] + lag, x - tail, y]);
    const over = cliff[0] + (tail - 2) / 7;
    a.roll("bomb", R, [
      [0, -14, y], [5 + n * 0.35, -11, y], run, stomp, cliff,
      [over, c - 2, y], [over + 0.3, c + 1, U - R], [over + 0.3 + (f - c) / 9, f, U - R], [over + 0.7 + (f - c) / 9, f + 2.5, y],
      wall, gate, [gate[0] + (z + 2 - gate[1]) / 6.5, z + 1, y], [gate[0] + (z + 2 - gate[1]) / 6.5 + 0.4, z + 1.75, y + 1.2],
    ]);
  }
  return a.L;
}

export default { id: "works", name: "Boom Works", levels: [assemblyLine, hotPotato, spellIt, shortFuse, bigBomb] };
