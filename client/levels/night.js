import { ECHO, BIG, GRUMPY, MOTH, SHY, ledge, level, plateWidth } from "./kit.js";

const per = (n, counts) => counts[n - 1];

function dontBlink(n) {
  const crew = per(n, [1, 1, 2, 2, 3, 4, 4, 5]);
  const k = per(n, [1, 1, 2, 2, 3, 3, 3, 3]);
  const a = level("Don't Blink", 156, 52);
  const G = 44;
  const R = G - 9;
  const U = R - 4.25;
  const top = U - ledge(k);
  a.ground(0, 24, G).ground(24, 62, R).ground(62, 67, R + 2.25).spikes(62, R + 2.25, 5).ground(67, 90, R).ground(90, 132, U).ground(132, 156, G);
  a.block(14, G - 2.25, 5, 0.5).block(19.5, G - 4.5, 4.5, 0.5).block(14, G - 6.75, 5, 0.5).block(19.5, R, 4.5, 0.5);
  a.block(11.5, R - 2.25, 4.5, 0.5).bone(13.4, R - 2.25);
  a.crate(46, R, 5, 2.25, crew).crate(74, R, 4, 2.25, crew);
  a.block(113, top, 4, 1);
  if (n === 1) a.step(107, U);
  a.spawn(n > 5 ? 1 : 3, G).key(115, top).door(146, G);
  a.ghost(38, R - 5.8, SHY, { from: 41 });
  if (n > 2) a.ghost(69, R - 5.8, SHY, { from: 73 });
  a.ghost(125, U - 5.8, SHY, { from: 103 });
  if (n > 1) a.ghost(95, U - 9, SHY, { from: 105 });
  if (n > 5) a.ghost(121, U - 9, SHY, { from: 107 });
  a.ghost(153, G - 5, SHY, { from: 133 });
  a.sign(33, R, "watch");
  a.deco("deadtree", 2.5, G).deco("lantern", 9.5, G).deco("fence", 17, G).deco("pumpkin", 21.5, G).deco("lantern", 27, R).deco("grave", 56, R).deco("pumpkin", 59.5, R);
  a.deco("deadtree", 70, R).deco("grave", 83, R).deco("lantern", 93, U).deco("grave", 99, U).deco("deadtree", 122, U).deco("pumpkin", 129.5, U);
  a.deco("fence", 136, G).deco("grave", 141, G).deco("lantern", 150, G).deco("deadtree", 153.5, G);
  return a.L;
}

function lampHop() {
  const a = level("Stay in the Light", 158, 44);
  const G = 38;
  const V = G - 9;
  a.ground(0, 41, G).ground(41, 45, G + 3).spikes(41, G + 3, 4).ground(45, 122, G).ground(122, 158, V);
  a.lamp(13.5, G, 8).lamp(35, G).lamp(52.5, G).lamp(64, G, 7).lamp(76.5, G, 5).lamp(85, G, 7.5).lamp(97, G).lamp(109, G, 7).lamp(119.5, G - 4.5).lamp(126, V, 6).lamp(148, V);
  a.step(65, G).plate(68.5, G, 1, 0).gate(74, G, 6);
  a.step(86, G).block(90, G - ledge(1), 4, 1);
  chimney(a, 122, G);
  a.spawn(10, G).key(92, G - ledge(1)).door(150, V).bone(98.6, G - 5.6);
  a.block(97, G - 5.6, 3.5, 0.5);
  a.ghost(29, G - 6, MOTH, { from: 20 }).ghost(60, G - 7, MOTH, { from: 42 }).ghost(98, G - 9, MOTH, { from: 77 }).ghost(137, V - 6, MOTH, { from: 124 });
  a.sign(20, G, "lamp");
  a.deco("deadtree", 29, G).deco("pumpkin", 38.5, G).deco("grave", 57.5, G).deco("deadtree", 98, G).deco("grave", 103, G).deco("deadtree", 137, V).deco("pumpkin", 142, V).deco("grave", 131.5, V);
  return a.set({ dark: 1 }).L;
}

function chimney(a, x, G) {
  a.block(x - 10, G - 2.25, 5, 0.5).block(x - 4.5, G - 4.5, 4.5, 0.5).block(x - 10, G - 6.75, 5, 0.5).block(x - 4.5, G - 9, 4.5, 0.5);
}

function stayInTheLight(n) {
  if (n === 1) return lampHop();
  const k = per(n, [0, 1, 2, 3, 3, 3, 4, 4]);
  const high = per(n, [0, 1, 1, 2, 2, 2, 3, 3]);
  const low = per(n, [0, 1, 1, 2, 2, 3, 3, 4]);
  const many = n > 3;
  const wide = n < 5 ? 8 : 9;
  const G = 40;
  const D = G - 3.25;
  const V = G - 9;
  const wh = plateWidth(high);
  const wl = plateWidth(low);
  const pitch = wh + wl + 21;
  const first = 49;
  const over = first + pitch + Math.max(wh, wl) + 9;
  const z = over + 20;
  const end = z + 37;
  const a = level("Stay in the Light", end, 46);
  a.ground(0, z, G).ground(z, end, V);
  a.lamp(13.5, G, wide).lantern(21.5, G).lamp(34, G, wide);
  a.block(37, G - 1.75, 3, 1.75);
  let from = 42.5;
  for (let i = 0; i < 2; i++) {
    const x = first + i * pitch;
    const g = x + wh / 2 - 0.75;
    a.plate(x, D, high, i * 2).plate(g + (many ? 2 : 1.6), G, low, i * 2 + 1);
    a.L.gates.push({ x: g, y: D + 0.5, w: 1.5, h: G - D - 0.5 });
    a.gate(Math.max(x + wh, g + 2) + 1, D, 5);
    if (many) a.lamp(g - 2.4, G, i ? wide : 7).lamp(x + Math.max(wh, wl) + (i ? 5 : 7), G, wide - 1);
    const hole = x + Math.max(wh, wl) + 9.5;
    if (i) a.block(from, D, over - from, 0.5);
    else a.block(from, D, hole - from, 0.5).block(hole + 2, G - 1.75, 2.4, 1.75);
    from = hole + 7;
  }
  chimney(a, z, G);
  a.lamp(z - 14, G, wide).lamp(z - 3, G - 4.5, 6).lamp(z + 4, V, wide).lamp(z + 15, V, wide).lamp(end - 6, V, wide);
  a.block(z + 18, V - ledge(k), 4, 1).key(z + 20, V - ledge(k)).door(end - 5, V);
  a.spawn(n < 5 ? 13 : 10, G).block(over + 1.5, G - 5.75, 3, 0.5).bone(over + 3, G - 5.75);
  a.ghost(29, G - 6, MOTH, { from: 24 }).ghost(first + 12, D - 8, MOTH, { from: 40 }).ghost(z - 5, V - 5, MOTH, { from: first + pitch });
  if (n > 3) a.ghost(first + pitch - 4, D - 8, MOTH, { from: first });
  if (n > 5) a.ghost(z + 11, V - 7, MOTH, { from: z - 12 });
  if (n > 7) a.ghost(z + 27, V - 7, MOTH, { from: z - 12 });
  a.sign(6, G, "light");
  a.deco("deadtree", 28.5, G).deco("grave", 25, G).deco("deadtree", z - 18, G).deco("pumpkin", z + 1.5, V).deco("grave", z + 9, V).deco("deadtree", z + 26, V).deco("pumpkin", z + 29.5, V);
  return a.L;
}

function bothWays(n) {
  const fw = per(n, [4.5, 4.5, 6, 8.25, 9, 10.5, 12, 13.5]);
  const dock = per(n, [20, 20, 20, 20, 20, 21, 22, 24]);
  const G = 50;
  const U = G - 17;
  const T = U - 4.5;
  const V = U - 20;
  const x0 = dock + fw;
  const c = x0 + (n > 6 ? 11 : 7);
  const s2 = c + 31 + n * 1.6;
  const x1 = s2 + fw;
  const q = x1 + 5 + n * 1.5;
  const end = q + 18;
  const a = level("Both Ways", end, 56);
  const ride = (...stops) => [...(n > 5 ? [0] : []), ...(n > 3 ? [0] : []), 0, 0, ...stops, stops[stops.length - 1], ...(n > 3 ? [stops[stops.length - 1]] : []), 0].map((d) => [0, -d]);
  const [up, hop] = [ride(17), ride(13.5, 7.5, 20)];
  a.ground(0, dock, G).water(dock, end, G + 3);
  a.lift(dock, G, fw, up, (up.length - 1) * 2.8).lift(s2, U, fw, hop, (hop.length - 1) * 2.2);
  a.L.movers[0].at = -4.2;
  a.block(x0, U, s2 - x0, 2).block(x1, V, end - x1, 2);
  a.block(c + 4, U - 2.25, 3, 0.5).block(c + 8, T, 19, 1);
  a.block(dock - 9, G - 9, 5.5, 0.5).bone(dock - 7.6, G - 9);
  a.block(q, V - 1.75, 3, 1.75).block(q + 4, V - 3.5, 4, 0.5);
  a.spawn(3, G).key(c + 25.5, U).door(q + 11, V);
  a.ghost(x0 + 5, G - 7, GRUMPY, { reach: 13 });
  a.ghost(dock - 7, G - 18.5, GRUMPY, { reach: 10 });
  a.ghost(c + 23, U - 1.2, GRUMPY, { reach: 13 });
  a.ghost(x1 + 5, U - 7, GRUMPY, { reach: 13 });
  a.ghost(s2 - 6, U - 18.5, GRUMPY, { reach: 10 });
  a.ghost(end - 2.5, V - 5.8, SHY, { from: x1 + 1 });
  if (n > 2) a.ghost(x1 - 13, V - 6, SHY, { from: q + 1 });
  a.sign(12.5, G, "both");
  a.deco("deadtree", 3, G).deco("lantern", 7.5, G).deco("pumpkin", dock - 1.8, G).deco("lantern", x0 + 1.5, U).deco("grave", c + 1, U).deco("pumpkin", c + 12, T).deco("grave", c + 18, T).deco("lantern", s2 - 1.4, U);
  a.deco("lantern", x1 + 1.5, V).deco("grave", x1 + 5, V).deco("fence", q + 6, V).deco("deadtree", end - 2.5, V);
  return a.L;
}

function echoAlley(n) {
  const need = per(n, [1, 1, 1, 1, 2, 2, 2, 2]);
  const w = plateWidth(need);
  const G = 36;
  const U = G - 9;
  const s1 = 40 + Math.max(0, n - 5) * 1.6;
  const px = s1 + 4;
  const s2 = px + w + 14;
  const qx = s2 + (n === 1 ? 4 : 2.5);
  const edge = qx + w + 3;
  const g = edge + 7;
  const end = g + 24;
  const a = level("Echo Alley", end, 42);
  a.ground(0, s2 + 1, G).ground(s2 + 1, s2 + 4.5, G + 3).spikes(s2 + 1, G + 3, 3.5).ground(s2 + 4.5, end, G);
  a.block(0, U, s1 - 10, 1).block(s1, U, s2 - 10 - s1, 1).block(s2, U, edge - s2, 1);
  chimney(a, s1, G);
  chimney(a, s2, G);
  a.plate(px, G, need, 0).gate(22, U, 6).plate(qx, U, need, 1).gate(g, G, 6).block(g + 5, G - 2.25, 4, 0.5).plate(g + 5.5, G - 2.25, 1, 1, 1);
  if (n === 1) a.step(px - 3, G).step(s2 + 0.6, U);
  a.block(s1 + 5, U - 2.25, 3, 0.5).block(s1 + 9.5, U - 4.5, 3.5, 0.5).bone(s1 + 11.2, U - 4.5);
  a.spawn(n > 5 ? 6 : 9, G).key(3, U).door(end - 7, G);
  const many = per(n, [1, 1, 2, 3, 3, 4, 5, 6]);
  for (let i = 0; i < many; i++) a.ghost(1.2 + (i % 3) * 1.1, G - 5.5 + Math.floor(i / 3) * 1.4, ECHO, { lag: per(n, [5.5, 5, 5, 5, 5, 5.5, 5.5, 5.5]), hunt: 1 });
  a.sign(s1 - 17, G, "echo");
  a.deco("lantern", 5, G).deco("deadtree", g - 3.6, G).deco("grave", g + 12, G).deco("deadtree", end - 2.5, G);
  a.deco("lantern", 10, U).deco("pumpkin", 17, U).deco("grave", s1 - 13, U).deco("lantern", s1 + 2, U);
  return a.L;
}

function bigOne(n) {
  const crew = per(n, [1, 1, 1, 2, 2, 3, 3, 4]);
  const G = 42;
  const H = G - 6.75;
  const U = G - ledge(1);
  const W = U - 4.5;
  const log = 47 + n * 1.7;
  const gap = log + 15;
  const px = gap + (n === 1 ? 20 : 17);
  const pw = plateWidth(crew);
  const gx = px + pw + (n === 1 ? 1 : 2 + Math.ceil(1.55 * (n - crew)));
  const wx = gx + 42;
  const end = wx + 47;
  const pit = n === 1 ? 4 : 3;
  const a = level("The Big One", end, 48);
  a.ground(0, 25, G).ground(25, 30, G - 2.25).ground(30, 35, G - 4.5).ground(35, 42, H).ground(42, 42 + pit, H + 3).spikes(42, H + 3, pit).ground(42 + pit, gap, H).ground(gap, gap + 5, H + 2.25).spikes(gap, H + 2.25, 5);
  a.ground(gap + 5, gap + 11, H).ground(gap + 11, gx + 16, G).ground(gx + 16, gx + 16 + pit, G + 3).spikes(gx + 16, G + 3, pit).ground(gx + 16 + pit, wx, G);
  a.ground(wx, wx + 19.5, U).ground(wx + 19.5, wx + 22.5, U + 2.5).spikes(wx + 19.5, U + 2.5, 3).ground(wx + 22.5, wx + 31, U).ground(wx + 31, wx + 35, U - 2.25).ground(wx + 35, end, W).block(end - 1.5, W - 9, 1.5, 9);
  a.crate(log, H, 5, 2.25, crew);
  a.plate(px, G, crew, 0).gate(gx, G, 6).plate(gx + (n > 7 ? 8.5 : 7), G, 1, 0, 1);
  if (n === 1) a.step(px - 3, G);
  a.step(wx - 12, G);
  a.block(35.5, H - 2.4, 3, 0.5).block(39.5, H - 4.8, 3, 0.5).bone(41, H - 4.8);
  a.spawn(11, G).key(end - 5, W).door(wx + 8, U);
  a.ghost(-6, G - 5, BIG, { wait: 3 + Math.max(0, n - 4) * 0.75, fast: per(n, [5.4, 6, 6.4, 6.4, 6.6, 6.6, 6.8, 7]) });
  if (n > 3) a.ghost(end - 9, W - 5.8, SHY, { from: end - 9 });
  a.sign(19.5, G, "big");
  a.deco("lantern", 5, G).deco("deadtree", 1.8, G).deco("grave", 27.5, G - 2.25).deco("pumpkin", 32.5, G - 4.5).deco("lantern", 47.5, H).deco("grave", gap - 5, H).deco("lantern", gap + 8, H).deco("pumpkin", gx + 3, G).deco("deadtree", gx + 23.5, G);
  a.deco("lantern", wx + 5, U).deco("grave", wx + 15, U).deco("pumpkin", wx + 27, U).deco("deadtree", end - 9, W);
  return a.L;
}

export default { id: "night", theme: 2, name: "Lantern Night", levels: [dontBlink, stayInTheLight, bothWays, echoAlley, bigOne] };
