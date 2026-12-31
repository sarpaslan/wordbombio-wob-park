import { DOG_W, ledge, level, plateWidth, team } from "./kit.js";

const DITCH = 2.25;

const by = (n, list) => list[n - 1];

function press(a, x, top) {
  a.L.solids.push({ x, y: top - 0.75, w: 1.5, h: 0.75, pedestal: 1 });
  a.L.traps.push({ kind: "button", x: x + 0.2, y: top - 1.2, w: 1.1, h: 0.45 });
}

function helloPark(n) {
  const row = n > 3 ? 5 : 4;
  const G = 32;
  const P = G - 4.75;
  const wide = 6.75;
  const e = 53.75 + row * wide - 3.5;
  const top = P - row * 0.5;
  const H = top - 5;
  const a = level("Hello, Park", e + 52, 42);
  a.ground(0, 25, G).ground(25, 36, G - 2).ground(36, 45, G - 4).ground(45, 48.25, G - 4 + DITCH).ground(48.25, 53.75, P);
  a.button(1, G).spawn(9, G);
  press(a, 46.75, G - 4 + DITCH);
  for (let i = 0; i < row; i++) {
    const x = 53.75 + i * wide;
    const floor = P + 1.75 - 0.5 * i;
    a.ground(i ? x - 1.75 : x, i < row - 1 ? x + 5 : e, floor);
    press(a, x + 1.75, floor);
    if (i) a.plank(x - 3.5, P - 0.5 * i, 3.5);
  }
  a.ground(e, e + 15, top).spring(e + 11.5, top).ground(e + 15, e + 25, H);
  a.water(e + 25, e + 31, H + 1.75).plank(e + 25, H, 6).ground(e + 31, e + 37, H - 1.5).ground(e + 37, e + 52, H - 3);
  a.key(e + 19, H).door(e + 41, H - 3).button(e + 49.5, H - 3, -1);
  a.plank(e + 6.5, top - 5.6, 3.5).bone(e + 8, top - 5.6).bone(13, G - (n > 1 ? 5 : 3.8));
  a.sign(20.5, G, "jump").sign(30.5, G - 2, "goal").sign(41.5, G - 4, "dont").sign(e + 3, top, "spring");
  a.deco("tree", 13, G).deco("flowers", 16.8, G).deco("bush", 51.2, P).deco("tree", e + 9, top);
  a.deco("fence", e + 22, H).deco("flowers", e + 32.75, H - 1.5).deco("bush", e + 35.25, H - 1.5).deco("sunflowers", e + 38.75, H - 3).deco("tree", e + 44.75, H - 3);
  return a.L;
}

function puppyPile(n) {
  const G = 38;
  const T = G - ledge(1);
  const two = n > 2;
  const U = T - (two ? 4.65 : ledge(1));
  const S = U - 6;
  const c1 = 27;
  const c2 = c1 + 23;
  const w = c2 + 32;
  const m = Math.max(2, Math.min(n, 4));
  const kx = 11.5;
  const hang = S - m * 1.5 - 1.25;
  const a = level("Puppy Pile", w, 46);
  a.ground(0, c1, G).ground(c1, c2, T).ground(c2, w - 13, U).ground(w - 13, w - 7, U - 2).ground(w - 7, w, U - 4);
  a.spawn(n > 5 ? 8 : 6, G);
  if (n === 1) a.step(15, G).crate(c1 + 9, T, 2, 1.5, 1).crate(20, S, 2, 1.5, 1);
  else {
    a.crate(c1 + 3, T, 2, 1.5, 1).block(kx + 2.25, S - DITCH, 3, DITCH);
    if (two) a.block(c2 - 11, T - DITCH, 3, DITCH).crate(c2 + 3, U, 4, 2.25, 1);
    else a.crate(c2 + 3, U, 2, 1.5, 1);
  }
  for (let i = 0; i < 6; i++) a.plank(w - 14.5 - i * 7, S + [0, 0.75, 0, 1, 0.5, 0][i], 4.5);
  a.block(0, S, 29, 2).plank(kx - 3, hang - 3.8, 6);
  a.L.key = { x: kx - 0.5, y: hang - 1.5 };
  a.L.traps.push({ kind: "hive", x: kx - 0.6, y: hang - 2.8, w: 1.2, h: 1.25 });
  a.door(2.5, S);
  a.bone(w - 2.5, U - 4 - (n > 1 ? 5 : 3.8)).bone(w - 26.5, S - (n > 1 ? 4.4 : 3.4));
  a.sign(18.5, G, n === 1 ? "push" : "tower");
  a.deco("bush", 3, G).deco("flowers", 23.5, G).deco("tree", c1 + 8, T).deco("flowers", c1 + 17.5, T);
  a.deco("bush", c2 + 16, U).deco("tree", w - 10, U - 2).deco("sunflowers", w - 3, U - 4).deco("mailbox", 6.4, S).deco("fence", 25.5, S);
  return a.L;
}

function heaveHo(n) {
  const G = 36;
  const T = G - 2;
  const D = G - 7;
  const U = D - ledge(1);
  const room = Math.max(4, n * DOG_W + 1);
  const cb = 5 + room;
  const pit = cb + 10;
  const wall = pit + 16;
  const big = wall + room;
  const E = big + 13;
  const mid = Math.min(E - 22, 38);
  const a = level("Heave Ho", E + 24, 46);
  a.ground(0, 9, T).ground(9, mid, G + 1.5).ground(mid, E, G).ground(E, E + 8, G + DITCH).ground(E + 8, E + 24, G - 4.5);
  a.block(5, D, pit - 6.5, 1.5).block(pit - 1.5, D, 1.5, 3.25).block(pit, D + DITCH, 6, 1).block(pit + 6, D, 1.5, 3.25).block(pit + 7.5, D, 8.5, 1.5);
  a.block(wall, U, E - wall, 2).block(wall, U + 2, 2, 3);
  a.spikes(pit, D + DITCH, 6).spring(1, T);
  a.crate(mid - 8, G + 1.5, 3, 1.5, team(n, 2)).crate(cb, D, 6, DITCH, Math.ceil(n * 0.6)).crate(pit + 9.5, D, 3, 1.5, Math.ceil(n * 0.4)).crate(big, U, 8, 4.5, n);
  a.L.key = { x: E + 3.5, y: G - 7.2 };
  a.spawn(E - 12, G).door(E + 17, G - 4.5);
  a.bone(E + 4, G + DITCH).bone(2, T - 7.7);
  a.sign(mid + 2.5, G, "heave");
  a.deco("bush", 7, T).deco("flowers", 14, G + 1.5).deco("bush", mid - 12, G + 1.5).deco("fence", 21, G + 1.5).deco("flowers", E - 2.5, G).deco("bush", E - 6.5, G);
  a.deco("flowers", 7, D).deco("fence", pit + 13.5, D).deco("sunflowers", wall + 1.75, U).deco("mailbox", E - 1.5, U).deco("tree", E + 11, G - 4.5).deco("sunflowers", E + 14, G - 4.5).deco("mailbox", E + 21.5, G - 4.5);
  return a.L;
}

function holdTheGate(n) {
  const A = 31;
  const B = A - 9;
  const C = B - 5.25;
  const solo = n === 1;
  const half = Math.max(1, Math.floor(n / 2));
  const pw = plateWidth(half);
  const rest = Math.max(1, n - 1);
  const pa = plateWidth(rest);
  const s = solo ? 5.5 : 0;
  const g4 = solo ? 6 : 6 + pa + 0.5;
  const c0 = g4 + (solo ? 4 : 9);
  const m2 = c0 + 2;
  const g2 = m2 + pw + 1 + s;
  const m1 = g2 + 3;
  const hole = m1 + pw + 2 + s;
  const c1 = hole + 7;
  const t1 = c1 - pw - 3.5;
  const w = hole + 15;
  const p1 = solo ? 14 : Math.max(11, n * 1.7 + 4);
  const g1 = p1 + pa + 0.5;
  const a = level("Hold the Gate", w, 39);
  const under = (x, floor, roof, high) => {
    a.L.gates.push({ x, y: floor - high, w: 1.5, h: high });
    if (floor - high > roof) a.L.solids.push({ x, y: roof, w: 1.5, h: floor - high - roof, pillar: 1 });
  };
  a.ground(0, hole - 7, A).ground(hole - 7, hole - 3.5, A - 2).ground(hole - 3.5, w, A - 4);
  a.block(0, B, hole, 1).block(hole + 4, B, w - hole - 4, 1).block(c0, C, c1 - c0, 1);
  under(g1, A, B + 1, 6);
  a.gate(t1, C, 5);
  under(g2, B, C + 1, 4.25);
  a.gate(c0 + 3, C, 5);
  a.plate(p1, A, rest, 0).plate(g1 + 4, A, 1, 0, 1);
  a.plate(m1, B, half, 1).plate(c0 + 6, C, half, 2).plate(m2, B, half, 3);
  if (solo) a.step(9.5, A).step(m1 + 4.5, B).step(c0 + 11, C).step(m2 + 4.5, B);
  else {
    a.gate(g4, B, 5);
    a.plate(g4 + 2.5, B, 1, 4).plate(5.5, B, rest, 4, 1);
  }
  a.spring(hole + 1, A - 4).spring(c1 + 2, B);
  a.spawn(1, A).key(c0 + 1.4, C).door(2, B);
  a.bone(w - 2, A - 4).bone(c0 + 6 + pw / 2, C - (n > 1 ? 5 : 3.8));
  a.sign(p1 - (n > 1 ? 1.9 : 2.5), A, "plate");
  a.deco("flowers", g1 + 9, A).deco("bush", hole - 5.2, A - 2).deco("hay", hole + 6, A - 4).deco("flowers", hole + 9.5, A - 4);
  a.deco("fence", hole + 6, B).deco("tree", w - 2, B).deco("flowers", c1 - 1.75, C).deco("bush", hole - 1.8, B);
  if (n > 1) a.deco("flowers", c0 - 2, B);
  return a.L;
}

function fetch(n) {
  const G = 26;
  const C = G + 4.5;
  const k = Math.max(1, Math.min(3, n - 1));
  const boat = Math.max(5, Math.ceil(n * DOG_W) + 0.5);
  const cliff = 72 + boat + 0.3;
  const a = level("Fetch!", cliff + 13, 42);
  a.ground(0, 8, G).water(8, 22, G + 0.75).ground(22, 33, G).ground(33, 59.5, C).ground(59.5, 62.5, C + DITCH).ground(62.5, 68, C);
  a.block(33, G, 13.5, 1).block(51, G, 17, 1).block(48.25, G + 2.25, 1, 2.25).ground(68, cliff, G).ground(cliff, cliff + 13, G - 8);
  a.gate(68, G, 7);
  a.lift(17.5, G, 4, [[0, 0], [0, 0], [-9, 0], [-9, 0], [0, 0]], 8);
  a.lift(25, G, 4, [[0, 0], [0, 0], [0, -11], [0, -11], [0, 0]], 10);
  a.lift(72, G, boat, [[0, 0], [0, 0], [0, -8], [0, -8], [0, 0]], 10);
  a.plank(30, G - 11, 6).plank(39, G - 12, 5).plank(48.5, G - 13.5, 3).plank(56, G - 15, 3.5);
  a.crate(54.5, C, 3, DITCH, team(n, 2)).plank(56.5, G - ledge(k), 3.5);
  if (n === 1) a.step(64, G);
  else a.block(63, G - DITCH, 3, DITCH);
  if (n > 2) {
    a.L.gates.push({ x: 38, y: G + 1, w: 1.5, h: 3.5 });
    a.plate(29.3, G, 1, 1);
  }
  a.bone(2.5, G, 0).bone(42.5, G - 12, 0).bone(35, C, 0).bone(65.5, C, 0).bone(58.25, G - ledge(k), 0).bone(58, G - 15);
  a.spawn(37.3, G).key(cliff + 4, G - 8).door(cliff + 8, G - 8);
  a.sign(40, G, "bones").sign(23.5, G, "lift");
  a.deco("tree", 5.5, G).deco("flowers", 1.8, G).deco("flowers", 35, G).deco("bush", 44.5, G).deco("tree", 53.5, G).deco("flowers", 57, G);
  a.deco("bush", 44.5, C).deco("flowers", 52, C).deco("bush", 40.75, G - 12);
  a.deco("sunflowers", cliff + 1.75, G - 8).deco("tree", cliff + 11.75, G - 8);
  return a.L;
}

export default { id: "meadow", theme: 0, name: "Sunny Meadow", levels: [helloPark, puppyPile, heaveHo, holdTheGate, fetch] };
