import { ledge, level, plateWidth } from "./kit.js";

const LOW = 2.2;

const by = (n, list) => list[n - 1];

function hang(a, x, floor, { len = 7, period = 2.6, at = 0, amp = 0.8, rock = 0 } = {}) {
  const y = floor - LOW - len;
  a.vine(x, y, len, amp, period, at);
  if (rock) a.block(x - rock / 2, y - 1.25, rock, 1.25);
}

function bars(a, x, top, high, roof) {
  a.L.gates.push({ x, y: top - high, w: 1.5, h: high });
  a.block(x, roof, 1.5, top - high - roof, { pillar: 1 });
}

function swingTime(n) {
  const need = by(n, [1, 1, 1, 1, 2, 2, 2, 3]);
  const G = 36;
  const R = G - 11;
  const A = G - 4.5;
  const U = A - 2.25;
  const C = R - 4.5;
  const T = C - 2.25;
  const pit = G + 5.5;
  const a = level("Swing Time", n > 4 ? 129 : 126, 44);

  const s = n > 4 ? 3 : 0;
  a.ground(0, 20, G).ground(20, 22.5, G + 2.25).ground(22.5, 30, G + 4.5).ground(30, 45, G);
  a.ground(45, 55.5, pit).ground(55.5, 63 + s, G).ground(63 + s, 73 + s, pit).ground(73 + s, 108 + s, G);
  a.ground(108 + s, 113 + s, A).ground(113 + s, 126 + s, U);
  a.block(20, R, 82 + s, 11 - LOW - 7);
  hang(a, 25, G);
  hang(a, 49.3, G);
  hang(a, 67.5 + s, G, { at: 0.5 });
  a.spring(45.1, pit).spring(63.1 + s, pit);
  a.plate(n === 1 ? 59.7 : 57.5, G, need, 0).plate(82.5 + s, G, 1, 0, 1);
  bars(a, 78 + s, G, 6, R + 11 - LOW - 7);
  if (n === 1) a.step(57, G);

  hang(a, 101 + s, G);
  hang(a, 107.5 + s, U, { rock: 5 });
  hang(a, 91 + s, R, { rock: 5 });
  a.block(74 + s, T, 6.5, 4).block(80.5 + s, C, 4, 1.75);
  a.key(77 + s, T);

  for (let i = 0; i < 3; i++) hang(a, 68.5 + s - i * 7.5, T, { at: i % 2 ? 0.5 : 0, rock: 5 });
  a.block(37 + s, T, 10, 3);
  hang(a, 31.5 + s, T, { rock: 5 });
  a.block(5, T, 19.5 + s, 3).door(8, T);

  a.block(118 + s, U - 4.5, 8, 4.5).bone(122 + s, U - 4.5).bone(61 + s, T - 4.6);
  a.spawn(2, G);
  a.sign(11.5, G, "vine");
  a.deco("palm", 3, G).deco("fern", 26, G + 4.5).deco("statue", 37.5, G).deco("bigflower", 32.2, G).deco("bush", 52, pit).deco("fern", 70, pit);
  a.deco("arch", 92 + s, G).deco("column", 105.5 + s, G).deco("bush", 110.6 + s, A).deco("palm", 124.5 + s, U - 4.5).deco("bigflower", 116.2 + s, U);
  a.deco("hangleaves", 37.5, R + 1.8).deco("hangleaves", 58.5, R + 1.8).deco("hangleaves", 88 + s, R + 1.8);
  a.deco("fern", 24, R).deco("tree", 34, R).deco("bush", 44, R).deco("drum", 50, R).deco("bush", 64, R).deco("palm", 71, R).deco("flowers", 98, R);
  a.deco("flowers", 78.5 + s, T).deco("palm", 41.5 + s, T).deco("fern", 14, T).deco("tree", 20, T);
  return a.L;
}

function tiedAlone() {
  const T = 15;
  const DOWN = 4.8;
  const R = 7;
  const a = level("Tied Together", 88, 50);
  const under = (edge, y) => a.post(edge - 0.8, y).post(edge + 3.9, y + DOWN).block(edge + 1.6, R + 1.25, 1, y + 1.15 - R, { pillar: 1 });
  const [b, c, d, e] = [1, 2, 3, 4].map((k) => T + DOWN * k);
  a.block(4.5, T, 9.5, 2.5).ground(0, 17.4, T + 9).lift(0.75, T, 3, [[0, 0], [0, 0], [0, 9], [0, 9], [0, 0]], 7);
  under(14, T);
  a.ground(17.4, 29, b);
  under(29, b);
  a.water(29, 32.4, d).ground(32.4, 43, c);
  under(43, c);
  a.water(43, 56.4, e + 4).block(46.4, d, 6.6, 2.5);
  under(53, d);
  a.ground(56.4, 88, e);
  a.key(31.4, b + 6.8);
  a.spring(66, e).block(68.5, e - 5, 7, 1.5).spring(72.7, e - 5).block(60, e - 10, 11.5, 1.5).spring(60.5, e - 10).block(63.5, e - 15, 9, 1.5);
  a.lift(73.5, e - 15, 3, [[0, 0], [0, 0], [0, R - e + 15], [0, R - e + 15], [0, 0]], 8);
  a.block(55, R, 17.5, 1.25).block(38, R, 12.5, 1.25).block(20, R, 13.5, 1.25).block(3, R, 12.6, 1.25).door(5, R);
  a.bone(83, e - 8).block(79, e - 8, 9, 8);
  a.rope().sign(10, T, "rope");
  a.deco("fern", 8, T + 9).deco("bush", 13, T + 9).deco("statue", 23.4, b).deco("hangleaves", 9.5, T + 2.5).deco("bigflower", 37, c).deco("flowers", 49.7, d);
  a.deco("bush", 71, e).deco("fern", 61.2, e).deco("palm", 86, e - 8).deco("bush", 65.5, e - 10).deco("drum", 69, e - 15);
  a.deco("tree", 60, R).deco("bush", 65, R).deco("fern", 44, R).deco("palm", 26, R).deco("flowers", 12, R).deco("hangleaves", 26.5, R + 1.25).deco("hangleaves", 64, R + 1.25);
  return a.spawn(4.5, T);
}

function tiedTogether(n) {
  if (n === 1) return tiedAlone().L;
  const deep = Math.min(3, n - 1);
  const twin = n > 4 ? 1 : 0;
  const boost = Math.min(2, n - 1);
  const crowd = Math.ceil((n - 1) * 1.6);
  const T = 21;
  const B = T + 1.5;
  const C = B - ledge(boost);
  const D = C - 3.1;
  const e0 = 6 + crowd;
  const e1 = e0 + 15;
  const p2 = e1 + 4;
  const m1 = p2 + (twin ? 14 : 10) + crowd;
  const m2 = twin ? m1 + 4 : m1;
  const e2 = m2 + (twin ? 20 : deep * 6);
  const p3 = e2 + 4;
  const c1 = p3 + 10 + crowd;
  const c2 = c1 + 9 + crowd;
  const c3 = c2 + 2.5;
  const end = c3 + 14 + crowd;
  const a = level("Tied Together", end, T + 25);
  a.ground(0, e0, T + 2.25).block(0, T - 6, 1, 8.25).ground(e0, e1, T).water(e1, p2, T + 12);
  if (twin) a.ground(p2, m1, T).water(m1, m2, T + 11).ground(m2, e2, T);
  else a.ground(p2, e2, T);
  a.water(e2, p3, T + 6 * deep + 4).ground(p3, c1, B).ground(c1, c2, C).water(c2, c3, D + 17).ground(c3, end, D);
  if (boost > 1) a.block(c1 - 6, B - 1.5, 2.5, 1.5);
  a.rope().spawn(0, T + 2.25);
  a.gate(p2 + 7, T, 6).bone(e1 + 1, T + 5.6, 0);
  if (twin) a.gate(p3 + 6, B, 7).bone(m2 - 1, T + 5.6, 1);
  a.key(e2 + 1, T + 6 * deep - 0.4).door(end - 5, D);
  a.bone(e2 + 3, T + 5.4);
  const roof = (x, y, w, plant) => a.block(x, y, w, 2).deco("hangleaves", x + w / 2, y + 2).deco(plant, x + w / 2 - 1, y);
  roof(e0 - 3, T - 9, 11, "fern");
  roof(p2 + 19, T - 10, 10, "tree");
  roof(p3 + 10, B - 13, 9, "bush");
  a.sign(e0 + 6, T, "rope").sign(e2 - 6.5, T, "haul").deco("palm", 3.6, T + 2.25).deco("column", p2 + 3.2, T);
  if (m1 - p2 > 12.4) a.deco("arch", p2 + 13.2, T);
  if (twin) a.deco("fern", m1 - 2.4, T);
  if (twin) a.deco("drum", m2 + 3.4, T);
  a.deco("bigflower", p3 + 3, B).deco("palm", p3 + 6, B).deco("column", c1 + 3.5, C).deco("tree", c2 - 3, C);
  a.deco("bush", c3 + 2.4, D).deco("statue", c3 + 7, D).deco("palm", end - 1.8, D);
  return a.L;
}

function barrelBlast(n) {
  const G = 46;
  const a = level("Barrel Blast", 128, 52);
  a.ground(0, 16.5, G).ground(16.5, 34, G - 10).ground(34, 103.5, G).ground(103.5, 128, 24);
  a.barrel(13.5, G - 3);
  a.block(4, G - 11, 6.5, 2).bone(6, G - 11);

  a.barrel(30, 33, { dir: 0, turn: 2, period: 4 });
  a.block(18, 23, 10, 2).bone(20, 23, 0).barrel(25, 20, { dir: 2 });
  a.block(40, 36, 16, 2).bone(53.6, 36, 0).barrel(45.2, 33);
  a.barrel(37, G - 3);
  a.block(39, 26, 5, 2).block(46.4, 26, 3, 2).block(51.8, 26, 16.7, 2);
  bars(a, 61, 26, 6, 15);

  a.barrel(66, 23, { dir: 2 }).barrel(75.5, 23, { dir: 0, turn: 2, period: 3.6 }).barrel(82.5, 16, { dir: 2, turn: 2, period: 4 });
  a.barrel(92.5, 13, { dir: 2, path: [[0, 0], [0, 9], [0, 0]], trip: 4 });
  a.barrel(70.8, G - 3, { far: 18 });
  a.key(75.5, 14.5).bone(88, 22.4);

  a.barrel(107, 21).block(110, 13, 18, 2);
  a.barrel(116, 10, { dir: 6, need: n, far: 70 });
  a.block(22, 13, 23, 2).door(25, 13);
  a.block(80, G - 2.25, 14, 2.25).block(86, G - 4.5, 8, 2.25);
  a.spawn(1, G).sign(7.5, G, "barrel");
  a.deco("palm", 2, G).deco("fern", 20, G - 10).deco("statue", 25.4, G - 10).deco("flowers", 8.8, G - 11).deco("hangleaves", 7.2, G - 9);
  a.deco("bigflower", 41.8, G).deco("arch", 49, G).deco("bush", 56, G).deco("column", 62, G).deco("fern", 76, G).deco("bush", 83, G - 2.25).deco("palm", 91, G - 4.5).deco("statue", 98.5, G);
  a.deco("hangleaves", 23, 25).deco("bush", 50, 36).deco("hangleaves", 48, 38).deco("fern", 55.4, 26).deco("hangleaves", 60, 28).deco("bush", 41.6, 26);
  a.deco("statue", 113.5, 24).deco("arch", 121.8, 24).deco("palm", 126, 13).deco("drum", 113, 13).deco("hangleaves", 118, 15);
  a.deco("tree", 23.4, 13).deco("bigflower", 30, 13).deco("bush", 35, 13).deco("palm", 43, 13).deco("hangleaves", 28, 15).deco("hangleaves", 39, 15);
  return a.L;
}

function freeze(n) {
  const G = 44;
  const U = G - 5.75;
  const H = G - 4;
  const T = 21;
  const a = level("Freeze!", 117, 50);
  a.ground(0, 78, G).ground(78, 117, H);
  a.block(20, G - 1.5, 4, 1.5).block(24, G - 3, 5, 3);
  a.idol(33, G, 14, 30, 4.8, 1.8, 0, 9).bone(26.5, G - 6.4);

  a.block(42, G - 4, 4, 0.75).block(48.5, U, 25.5, 1);
  a.idol(75.6, G, 48, 77, 4.8, 1.8, 1, 46);
  if (n === 1) a.step(38, G);
  else {
    a.crate(50, G, 2.5, 1.5, by(n, [1, 1, 2, 2, 3, 3, 3, 4])).bone(71, U, 0);
    bars(a, 80.5, H, 6, T + 2);
  }

  a.idol(109.5, H, 94, 108, 4.6, 1.8, 0, 92).key(101, H - 4.6).barrel(113.5, H - 3, { far: 16.5 });
  if (n === 1) a.step(95, H);

  a.block(86, T, 25, 2).block(66, T, 10, 2).block(24, T, 32, 2).block(4, T - 2.25, 20, 4.25).door(8, T - 2.25);
  a.idol(68, T, 34, 76, 6.5, 1.6, 3.25, 75).idol(74, T, 66, 98, 6.5, 1.6, 0, 109.4);
  hang(a, 81, T, { rock: 4 });
  hang(a, 61, T, { rock: 4, at: 0.5 });
  a.spawn(1, G).sign(6, G, "idol");
  a.deco("palm", 2.2, G).deco("fern", 11.4, G).deco("drum", 17, G).deco("bigflower", 37.6, G).deco("bush", 45.4, G);
  a.deco("statue", 57, G).deco("fern", 65, G).deco("column", 71.4, G).deco("palm", 60.4, U).deco("bush", 66, U).deco("hangleaves", 53, U + 1);
  a.deco("arch", 88, H).deco("bush", 98.4, H).deco("fern", 104.4, H).deco("hangleaves", 90, T + 2).deco("hangleaves", 99, T + 2).deco("hangleaves", 71, T + 2);
  a.deco("palm", 105.6, T).deco("drum", 100.6, T).deco("arch", 93.4, T).deco("fern", 52, T).deco("column", 43.6, T).deco("bigflower", 37.4, T).deco("bush", 31, T);
  a.deco("hangleaves", 48, T + 2).deco("hangleaves", 34, T + 2).deco("hangleaves", 14, T + 2).deco("palm", 22, T - 2.25).deco("flowers", 14.4, T - 2.25);
  return a.L;
}

const TOTEMS = [
  [[[0, 1]], [[1, 2]], [[1, 0], [2, 3]], [[1, 2], [3, 4]], [[0, 1], [3, 2], [4, 5]], [[1, 2], [4, 3], [5, 6]], [[1, 0], [2, 3], [5, 4], [6, 7]]],
  [[[1, 0]], [[1, 0, 2]], [[2, 1, 3]], [[1, 0], [3, 2, 4]], [[2, 0, 1], [3, 4, 5]], [[3, 1, 2], [4, 5, 6]], [[1, 0], [4, 2, 3], [5, 6, 7]]],
  [[[1, 0]], [[1, 2]], [[0, 2], [1, 3]], [[1, 3], [2, 4]], [[0, 1], [2, 4], [3, 5]], [[1, 2], [3, 5], [4, 6]], [[0, 2], [1, 3], [4, 6], [5, 7]]],
  [[[0, 1]], [[0, 1, 2]], [[1, 0, 2, 3]], [[1, 3, 2, 4]], [[1, 0], [2, 4, 3, 5]], [[2, 0, 1], [3, 5, 4, 6]], [[3, 1, 2, 0], [4, 6, 5, 7]]],
];

function totemAlone() {
  const a = level("Totem", 58, 58);
  const F1 = 52;
  const F2 = F1 - 10.5;
  const F3 = F2 - 10.5;
  const C = F3 - 10.5;
  a.ground(0, 58, F1).spawn(1, F1).step(13, F1);
  a.block(22, F1 - 4, 8, 4).totem(27, F1 - 4, [0], 0);
  bars(a, 36.5, F1, 5, F2 + 1.25);
  a.block(44, F1 - 2.75, 14, 2.75).block(51, F1 - 5.5, 7, 2.75).spring(51.4, F1 - 5.5);

  a.block(33.5, F2, 16.5, 1.25).block(22.75, F2, 3.5, 1.25).block(0, F2, 13.5, 1.25);
  hang(a, 29.5, F2);
  hang(a, 18.5, F2, { at: 0.5 });
  a.totem(24.5, F2, [0], 1);
  bars(a, 9, F2, 5, F3 + 1.25);
  a.barrel(5, F2 - 3, { far: 12.5 });

  a.block(8, F3, 50, 1.25);
  a.barrel(14, F3 - 3, { dir: 0, turn: 2, period: 3.6 }).block(20.5, F3 - 5.75, 7, 5.75).totem(24, F3 - 5.75, [0], 2);
  bars(a, 36, F3, 5, C + 1.25);
  a.block(44, F3 - 2.75, 14, 2.75).block(51, F3 - 5.5, 7, 2.75).spring(51.4, F3 - 5.5);

  a.block(34, C, 16, 1.25).block(6, C, 16, 1.25).door(9, C);
  hang(a, 28, C, { rock: 4 });
  a.key(28, C - 1.4);
  a.bone(56.2, F2 - 1.6);
  a.sign(8, F1, "totem");
  a.deco("palm", 2.4, F1).deco("fern", 33.2, F1).deco("bush", 40.4, F1).deco("bigflower", 46.4, F1 - 2.75).deco("palm", 56.6, F1 - 5.5);
  a.deco("fern", 41.6, F2).deco("bush", 47, F2).deco("hangleaves", 41.4, F2 + 1.25).deco("hangleaves", 5, F2 + 1.25).deco("flowers", 1.8, F2);
  a.deco("statue", 30.4, F3).deco("column", 40.8, F3).deco("palm", 56.6, F3 - 5.5).deco("bush", 46.4, F3 - 2.75).deco("hangleaves", 44, F3 + 1.25);
  a.deco("arch", 43.4, C).deco("bush", 36.8, C).deco("bigflower", 15, C).deco("palm", 20, C).deco("hangleaves", 13, C + 1.25).deco("hangleaves", 45, C + 1.25);
  return a.L;
}

function totem(n) {
  if (n === 1) return totemAlone();
  const [A, B, C, D, E, F] = [42, 38.5, 33.5, 35, 31.5, 25];
  const orders = TOTEMS.map((list) => by(n - 1, list));
  const room = 6 + n * 1.5;
  const x1 = 15 + orders[0].length * 4.5;
  const p1 = x1 + room;
  const x2 = p1 + orders[1].length * 5.5;
  const g = x2 + room;
  const x3 = g + 9.25 + orders[2].length * 4.5;
  const p3 = x3 + room;
  const x4 = p3 + orders[3].length * 5.5;
  const end = Math.ceil(x4 + room + 12);
  const a = level("Totem", end, 48);
  const pads = (from, y, gate) => orders[gate].forEach((_, i, all) => a.totem(from + (all.length - 1 - i) * 4.5, y, all[all.length - 1 - i], gate));
  const slots = (from, depth, next, gate) =>
    [...orders[gate]].reverse().forEach((order, i, all) => {
      const x = from + (all.length - 1 - i) * 5.5;
      const y = next + 0.5 + order.length * 1.5;
      a.ground(x, x + 2.5, depth).ground(x + 2.5, x + 5.5, y).totem(x + 4, y, order, gate);
    });
  a.block(0, A - 6, 1, 6).ground(0, x1, A).ground(x1, p1, B).ground(x2, g, C).ground(g, x3, D).ground(x3, p3, E).ground(x4, end, F);
  a.spawn(0, A).rope().sign(8.5, A, "totem");
  pads(18, A, 0);
  slots(p1, B - 1.25, C, 1);
  a.idol(g + 3, D, g + 8, x3, 5, 1.8, 0, g + 6.5);
  pads(g + 12.25, D, 2);
  slots(p3, E - 2.5, F, 3);
  [[x1, B], [x2, C], [x3, E], [x4, F]].forEach(([x, y]) => bars(a, x, y, 5, y - 12));
  const last = a.L.totems.find((t) => t.gate === 3);
  a.key(last.x, last.y - last.order.length * 1.5 + 0.3).door(x4 + room + 4, F);
  a.bone(p1 - 4, B - 4.6).bone(g + 2.6, C - 3.2);
  const wide = room > 14;
  a.deco("palm", 3, A).deco("fern", 14, A);
  a.deco(wide ? "arch" : "bush", x1 + (wide ? 7 : 3.4), B);
  a.deco("statue", x2 + 4.4, C).deco(wide ? "drum" : "tree", g - (wide ? 3 : 1), C);
  a.deco("fern", g + 6.8, D).deco(wide ? "column" : "bigflower", x3 + (wide ? 6 : 3.4), E);
  a.deco("bigflower", x4 + 4, F).deco("fern", x4 + 8.6, F).deco("arch", end - 6, F).deco("palm", end - 1, F);
  return a.L;
}

export default { id: "vines", theme: 10, name: "Vine Valley", levels: [swingTime, tiedTogether, barrelBlast, freeze, totem] };
