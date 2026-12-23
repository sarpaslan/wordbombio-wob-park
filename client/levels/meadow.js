import { DOG_W, ledge, level, plateWidth } from "./kit.js";

const DITCH = 2.25;
const HAY = 3.5;

const by = (n, list) => list[n - 1];

function press(a, x, top) {
  a.L.solids.push({ x, y: top - 0.75, w: 1.5, h: 0.75, pedestal: 1 });
  a.L.traps.push({ kind: "button", x: x + 0.2, y: top - 1.2, w: 1.1, h: 0.45 });
}

function branch(a, x, seat) {
  a.plank(x - 2, seat - 4.45, 4);
  a.L.traps.push({ kind: "hive", x: x - 0.6, y: seat - 3.45, w: 1.2, h: 1.25 });
}

function start(a, n, to, top) {
  if (n === 1) a.water(0, 3, top + 1.5).ground(3, to, top).spawn(2, top);
  else a.ground(0, to, top).spawn(1, top);
}

function helloPark(n) {
  const row = by(n, [4, 4, 5, 5, 5, 6, 6, 6]);
  const U = 16;
  const T = 7;
  const B = 31;
  const e = 49 + row * 6;
  const w = e + 16;
  const a = level("Hello, Park", w, 37);
  a.block(0, U, 28, T).block(28, U - 2, 7, T + 2).block(35, U, 6, T).block(41, U + DITCH, 3.5, T - DITCH).block(44.5, U, 7.5, T);
  a.block(52, U + DITCH, e - 52, T - DITCH).block(e, U, 9, T);
  a.button(1, U).sign(17, U, "jump").sign(23.9, U, "goal").sign(48, U, "dont").sign(e + 5.5, U, "lift");
  press(a, 42, U + DITCH);
  for (let i = 0; i < row; i++) {
    press(a, 52.75 + i * 6, U + DITCH);
    if (i) a.plank(49 + i * 6, U, 3);
  }
  a.lift(e + 9.5, U, 6, [[0, 0], [0, 0], [0, B - U], [0, B - U], [0, 0]], 12);

  const k = w - 18;
  a.ground(k + 5, w, B).ground(k, k + 5, B - 5).spring(k + 5.5, B).key(k + 1.5, B - 5);
  a.ground(k - 6, k, B).water(k - 9, k - 6, B + 1).ground(k - 13, k - 9, B).water(k - 16, k - 13, B + 1);
  let x = 0;
  for (let i = 0; i < row - 2; i++) {
    const d = 22 + i * 10;
    a.ground(x, d, B).ground(d, d + 3.5, B + DITCH);
    press(a, d + 1, B + DITCH);
    x = d + 3.5;
  }
  a.ground(x, k - 16, B);
  a.button(1, B).door(9, B).sign(18, B, "door").sign(k + 10.5, B, "spring");
  a.spawn(9, U);

  a.deco("tree", 10, U).deco("bush", 31.5, U - 2).deco("flowers", 38, U);
  a.deco("tree", 28.5, B).deco("bush", 38.5, B).deco("flowers", k - 11, B).deco("fence", k - 3, B);
  if (row > 4) a.deco("sunflowers", 48.5, B);
  if (row > 5) a.deco("tree", 57, B);
  return a.L;
}

function puppyPile(n) {
  const k = by(n, [1, 1, 2, 2, 3, 3, 3, 3]);
  const G = 34;
  const M = G - ledge(1);
  const U = M - ledge(1);
  const top = U - ledge(k);
  const x = k > 1 ? 90 : 78.5;
  const a = level("Puppy Pile", x + 11, 40);
  start(a, n, 22, G);
  a.ground(22, 33, M).water(33, 36.5, M + 1.5).ground(36.5, 49.5, M);
  a.ground(49.5, 60, U).water(60, 63.5, U + 1.5).ground(63.5, x, U).ground(x, x + 11, top);
  if (n === 1) a.step(10, G).crate(39.25, M, 2, 1.5, 1).crate(69.5, U, 2, 1.5, 1);
  else a.crate(26, M, 2, 1.5, 1).crate(53.5, U, 2, 1.5, 1);
  if (k > 1) a.block(79.5, U - DITCH, 3, DITCH);
  a.hive(44, M).hive(73, U).hive(x + 5.5, top);
  a.door(66, U).key(x + 7.4, top);
  a.sign(18, G, n === 1 ? "push" : "tower");
  if (k > 1) a.sign(86, U, "stack");
  a.deco("tree", 7.5, G).deco("flowers", 13.5, G).deco("bush", 30.5, M).deco("fence", 57.5, U);
  return a.L;
}

function heaveHo(n) {
  const G = 24;
  const U = G - 4.5;
  const all = n > 4 ? Math.ceil(n * 0.75) : n;
  const most = Math.ceil(n * 0.75);
  const lane = n > 4 ? 16 : 11;
  const first = n > 4 ? 22 : 17;
  const pits = [];
  const crates = [];
  let x = 9 + first;
  for (let i = 0; i < (n > 4 ? 2 : 1); i++) {
    crates.push([x, 6, DITCH, i ? Math.ceil(n / 2) : all]);
    pits.push([x + 13, 6, DITCH]);
    x += 19 + lane;
  }
  crates.push([x, 8, 5, most]);
  pits.push([x + 15, 8, 5 - DITCH]);
  const cliff = x + 23;
  const a = level("Heave Ho", cliff + 18, 34);
  a.water(0, 9, G + 1.5);
  let from = 9;
  for (const [p, wide, deep] of pits) {
    a.ground(from, p, G).ground(p, p + wide, G + deep).spikes(p, G + deep, wide);
    from = p + wide;
  }
  a.ground(cliff, cliff + 18, U);
  for (const [at, wide, tall, need] of crates) a.crate(at, G, wide, tall, need);
  a.spawn(10.5, G).key(cliff + 6.5, U).door(cliff + 13, U);
  a.sign(crates[0][0] - 5.7, G, "heave");
  a.deco("flowers", pits[0][0] - 3, G).deco("bush", x - 5, G).deco("tree", x - 2.4, G);
  a.deco("fence", cliff + 3, U).deco("mailbox", cliff + 16.75, U).deco("sunflowers", cliff + 10, U);
  if (n > 4) a.deco("tree", crates[1][0] - 4, G).deco("flowers", pits[1][0] - 3, G);
  return a.L;
}

function holdTheGate(n) {
  const G = 24;
  const first = Math.max(1, n - 1);
  const half = Math.ceil(n / 2);
  const rest = Math.max(1, Math.floor(n / 2));
  const last = Math.max(1, n - 2);
  const up = n > 2 ? ledge(1) : 2;
  const p1 = 19;
  const g1 = p1 + plateWidth(first) + 0.5;
  const p2 = g1 + 15;
  const g2 = p2 + plateWidth(half) + (n === 1 ? 11.5 : 0.5);
  const back = g2 + 7;
  const z = back + plateWidth(rest) + 6;
  const p3 = z + 9;
  const g3 = p3 + plateWidth(last) + 0.5;
  const b = g3 + 22 + Math.max(0, n - 5) * DOG_W;
  const a = level("Hold the Gate", b + 16, 30);
  start(a, n, g2 - (n === 1 ? 6 : 0), G);
  if (n === 1) a.water(g2 - 6, g2 - 3, G + 1.5).ground(g2 - 3, g2, G);
  a.ground(g2, g2 + 3, G).water(g2 + 3, g2 + 6, G + 1.5).ground(g2 + 6, z - 3, G).water(z - 3, z, G + 1.5);
  if (n === 1) a.ground(z, p3, G - 2).ground(p3, g3 + 5, G);
  else a.ground(z, g3 + 5, G);
  a.ground(g3 + 5, g3 + 9, G + 2).spikes(g3 + 5, G + 2, 4).ground(g3 + 9, b, G).ground(b, b + 16, G - up);
  a.gate(g1, G, 6).plate(p1, G, first, 0).plate(g1 + 4, G, 1, 0, 1);
  a.gate(g2, G, 6).plate(p2, G, half, 1).plate(back, G, rest, 1, 1);
  a.gate(g3, G, 6).plate(p3, G, last, 2).plate(b + 1, G - up, 1, 2, 1);
  if (n === 1) a.step(12, G).crate(p2 + 3.5, G, 2, 1.5, 1).crate(z + 4.5, G - 2, 2, 1.5, 1);
  a.hive(b - 4.5, G).button(b + 13, G - up, -1);
  a.key(b + 6, G - up).door(g3 + 12, G);
  a.sign(n === 1 ? 17.5 : 14.6, G, "plate");
  a.deco("tree", 4.4, G).deco("bush", 8.9, G).deco("flowers", g1 + 9, G).deco("tree", g1 + 13, G);
  a.deco("flowers", z - 4.5, G).deco("mailbox", g3 + 10.1, G);
  if (n > 1) a.deco("sunflowers", z + 5, G);
  return a.L;
}

function hayride(n) {
  const pushers = by(n, [1, 1, 1, 2, 3, 3, 4, 5]);
  const pile = by(n, [0, 0, 1, 1, 1, 2, 2, 2]);
  const far = n > 4;
  const B = 26;
  const seat = B - HAY;
  const long = pile > 1 ? 10 : 8;
  const e = far ? 74 : 64;
  const wall = e + 6;
  const top = seat - ledge(pile);
  const a = level("Hayride", wall + 14, 32);
  a.ground(0, wall, B).block(4, seat, 20, 1).ground(wall, wall + 14, top);
  a.crate(24, B, long, HAY, pushers).spring(26 + long, B).spikes(e, B, 6);
  a.plank(40.5, seat - 1.2, 1).plank(56.5, seat - 1.2, 1).plank(e - 0.5, seat - 1.2, 1);
  branch(a, 49, seat);
  if (far) branch(a, 65, seat);
  if (n === 1) a.spring(e - 4.2, B);
  a.button(wall + 11, top, -1);
  a.spawn(6, seat).key(wall + 3.5, top).door(e - 13, B);
  a.sign(20.5, seat, n === 1 ? "push" : "hayride");
  a.deco("hay", 6, seat).deco("tree", 10, seat).deco("fence", 14.6, seat);
  a.deco("flowers", 43.5, B).deco("flowers", e - 6.5, B);
  if (far) a.deco("sunflowers", 54, B);
  return a.L;
}

export default { id: "meadow", theme: 0, name: "Sunny Meadow", levels: [helloPark, puppyPile, heaveHo, holdTheGate, hayride] };
