import { DOG_H, GRUMPY, helpers, jumpHeight, ledge, level, team } from "./kit.js";

const MOON = 0.45;

function moonHop(n) {
  const k = helpers(n, 3);
  const G = 40;
  const E = 149;
  const a = level("Moon Hop", E + 60, 56).set({ grav: MOON });
  a.ground(0, 18, G).ground(18, 25, G + 4).ground(25, 33, G);
  a.block(39.5, G - 1, 6, 3).block(52, G, 6, 3);
  a.saw(36.2, G - 12, 1.3, [[0, 0], [0, 16], [0, 0]], 4.4);
  a.saw(48.7, G - 13, 1.3, [[0, 16], [0, 0], [0, 16]], 4);
  a.saw(61.2, G - 12, 1.3, [[0, 0], [0, 16], [0, 0]], 3.6);
  a.ground(64.5, 75, G).ground(75, 79.6, G + 3).ground(79.6, 86, G).ground(86, 90.6, G + 4).spikes(86, G + 4, 4.6).ground(90.6, 98, G);
  a.crumb(104, G - 1, 3).crumb(113, G - 3, 3).crumb(122, G - 1, 3).ground(131, E, G);
  a.block(71, G - 11, 25, 7);
  a.lift(E + 0.5, G, 6, [[0, 0], [0, 0], [8.5, -7], [17, 0], [17, 0], [8.5, 7], [0, 0]], 12);
  if (n > 4) a.lift(E + 0.5, G, 6, [[17, 0], [17, 0], [8.5, 7], [0, 0], [0, 0], [8.5, -7], [17, 0]], 12);
  a.block(E + 10, G - 2, 4, 3);
  const top = G - 7 - jumpHeight(MOON) - k * DOG_H + 0.8;
  a.block(E + 15.5, top, 4, 1).key(E + 17.5, top);
  a.ground(E + 24, E + 38, G).spring(E + 35, G).block(E + 41, G - 12, 16, 3).door(E + 51, G - 12);
  a.saw(E + 28, G - 8, 1.3, [[0, 0], [11, 0], [0, 0]], 4);
  a.spawn(1, G);
  a.sign(15.5, G, "moon").sign(E - 3, G, k ? "tower" : "ride").sign(95.5, G, "crumble");
  a.deco("rocket", 11, G).deco("flowers", 28, G).deco("moontree", 42.5, G - 1).deco("crystal", 55, G).deco("bush", 68, G).deco("mushrooms", 135, G).deco("crystal", E + 12, G - 2);
  a.deco("mushrooms", E + 29, G).deco("starlamp", E + 43.5, G - 12).deco("telescope", E + 47, G - 12).deco("flowers", E + 55, G - 12);
  return a.L;
}

function flipSide(n) {
  const k = helpers(n, 3);
  const steps = n === 1 ? 7 : 8;
  const G = 22;
  const F = G + 7;
  const end = 116 + steps * 4;
  const a = level("Flip Side", end + 16, 40);
  a.ground(0, 15, G).ground(15, 17, G + 2).ground(17, 32, G + 4).ground(32, 39, G);
  a.flip(17.5, G, 3, 1).flip(22.5, G, 3, 0).flip(27.5, G, 3, 1);
  a.ground(39, 48, G + 4).spikes(39, G + 4, 9).flip(39, G, 9, 0).ground(48, 53, G);
  a.ground(53, 62, G + 4).spikes(53, G + 4, 9).flip(53, G, 9, 1).ground(62, 67, G);
  a.ground(67, 76, G + 4).spikes(67, G + 4, 9).flip(67, G, 9, 0).ground(76, 87, G);
  const lane = 6 + k * DOG_H;
  a.saw(43.5, G - lane - 1, 1.2, [[0, 0], [0, lane], [0, 0]], 4);
  a.saw(57.5, G - lane - 1, 1.2, [[0, lane], [0, 0], [0, lane]], 3.6);
  a.saw(71.5, G - lane - 1, 1.2, [[0, 0], [0, lane], [0, 0]], 3.2);
  const top = G - ledge(k);
  a.flip(87, G, 13, 0).flip(93, top, 4, 1).key(95, top);
  a.ground(87, 116, F).lift(100.25, G, 3.5, [[0, 0], [0, 0], [0, 7], [0, 7], [0, 0]], 8);
  a.block(104, 4, 3, F - 11.5);
  a.ground(116, end, F + 5).spikes(116, F + 5, steps * 4);
  for (let i = 0; i < steps; i++) a.flip(116 + i * 4, F, 4, (i + 1) % 2);
  a.ground(end, end + 16, F).door(end + 9, F);
  a.spawn(1, G);
  a.sign(12.5, G, "flip").sign(81.5, G, k ? "tower" : "flip");
  a.deco("moontree", 2, G).deco("starlamp", 35, G).deco("mushrooms", 50.5, G).deco("crystal", 64.5, G).deco("flowers", 78, G);
  a.deco("crystal", 90, F).deco("starlamp", 111, F).deco("moontree", end + 5, F).deco("flowers", end + 14, F);
  return a.L;
}

function trueColors(n) {
  const G = 44;
  const solo = n === 1;
  const room = solo ? 15 : 8 + n;
  const b1 = 27 + room;
  const b2 = b1 + 11 + room;
  const C = b2 + 11;
  const D = C + 4 + n;
  const X = D + (solo ? 42 : 57);
  const top = G - 7.6;
  const a = level("True Colors", X + 38, 58);
  a.ground(0, 14, G).ground(14, 27, G + 3).paint(14, G, 13, 0, 0.5).paint(24, G + 1.5, 3, 1, 1.5);
  a.ground(27, b1, G).ground(b1, b1 + 11, G + 4).spikes(b1, G + 4, 11).paint(b1, G, 11, 0);
  a.ground(b1 + 11, b2, G).ground(b2, C, G + 4).spikes(b2, G + 4, 11).paint(b2, G, 11, 1);
  a.ground(C, X + 38, G);
  a.block(D + 5, G - 17, 33, 8).block(D + 5, G - 4.5, 33, 0.5);
  if (solo) {
    a.crate(b1 + 16, G, 6, 1.5, 1);
    a.step(D + 12, G).plate(D + 17, G, 1, 0);
    a.L.gates.push({ x: D + 26, y: G - 4, w: 1.5, h: 4 });
    a.paint(D + 8, G - 9, 1, 0, 4.5).paint(D + 8, G - 4, 1, 1, 4);
  } else {
    const oranges = Math.min(3, Math.ceil(n / 2));
    const indigos = Math.min(3, Math.floor(n / 2));
    a.saw(b2 + 2, G - 0.9, 0.9, [[0, 0], [8, 0], [0, 0]], 5);
    a.block(D + 1.5, G - 2.25, 2.5, 2.25).paint(D + 8, G - 9, 1, 0, 4.5).paint(D + 8, G - 4, 1, 1, 4);
    a.L.gates.push({ x: D + 17, y: G - 9, w: 1.5, h: 4.5 }, { x: D + 27, y: G - 4, w: 1.5, h: 4 }, { x: D + 36.5, y: G - 9, w: 1.5, h: 4.5 });
    a.plate(D + 10.5, G, oranges, 0).plate(D + 21, G - 4.5, indigos, 1).plate(D + 29.5, G, oranges, 2);
  }
  if (solo) {
    a.paint(X + 10, G - 1.9, 7, 0, 0.5).paint(X + 0.5, G - 3.8, 7, 0, 0.5).paint(X + 11, G - 5.7, 7, 0, 0.5);
    a.paint(X + 0.5, G - 1.9, 7, 1, 0.5).paint(X + 10, G - 3.8, 7, 1, 0.5).paint(X + 0.5, G - 5.7, 7, 1, 0.5);
    a.saw(X + 1.5, G - 4.7, 0.8, [[0, 0], [7, 0], [0, 0]], 4).saw(X + 14.2, G - 6.5, 0.9, [[0, 0], [0, -4.5], [0, 0]], 2.8);
  } else {
    a.paint(X + 2, G - 3, 10, 1, 0.5).paint(X + 4.2, G - 6, 11.5, 0, 0.5);
    a.paint(X - 2.5, G - 2.35, 3, 0, 0.5).paint(X + 13.5, G - 5.3, 3.5, 1, 0.5);
  }
  a.block(X + 18, top, 20, 2).key(X + 23, top).door(X + 32, top);
  a.spawn(1, G);
  a.sign(11, G, "colors").sign(b1 - 2, G, solo ? "colors" : "hayride").sign(X - 5, G, solo ? "jump" : "tower");
  a.deco("rocket", 31, G).deco("moontree", X - 9, G).deco("mushrooms", X + 24, G).deco("crystal", X + 30, G);
  a.deco("starlamp", X + 20, top).deco("flowers", X + 27, top).deco("moontree", X + 36, top);
  return a.L;
}

function wormhole(n) {
  const k = helpers(n, 3);
  const solo = n === 1;
  const hold = n > 7 ? 2 : 1;
  const G = 40;
  const U = 32;
  const N = 13;
  const s = Math.max(36, 30 + Math.ceil(n * 1.7));
  const g0 = s + 14 + Math.ceil(n * 1.7);
  const W = g0 + 9.5;
  const I = W + 3;
  const rise = ledge(k);
  const end = I + 21.5 + hold * 1.5;
  const V = end + 6 + Math.ceil(n * 1.65);
  const a = level("Wormhole", V + 60, 54);
  a.ground(0, s, G).block(22, 0, 3, G).portals(19.5, G, 26, G);
  a.ground(s, s + 2.8, G + 9).ground(s + 2.8, g0, U).portals(s + 0.65, G + 9, s + 0.65, 13);
  a.block(25, 0, s - 25, 22).block(25, 22, s - 33, 5).block(25, 27, s - 25, 8).block(s, 0, 2.8, 8).block(s + 2.8, 0, 6, 27);
  a.key(s - 6, 27);
  a.ground(g0, g0 + 4, U + 3).spikes(g0, U + 3, 4).ground(g0 + 4, I, U).block(W, N, 3, U - N);
  if (solo) {
    a.ground(I, I + 2.7, U + 5).spikes(I, U + 5, 2.7).ground(I + 2.7, I + 9, U);
    a.ground(I + 9, I + 23.5, U + 5).spikes(I + 9, U + 5, 14.5).crumb(I + 12.5, U, 2.5).crumb(I + 18, U, 2.5).ground(I + 23.5, V + 6, U);
    a.saw(I + 10.8, U - 8, 1.2, [[0, 0], [0, 9], [0, 0]], 2.8);
  } else {
    a.ground(I, V + 6, U);
    a.L.gates.push({ x: I + 5.5, y: U - rise + 0.5, w: 1.5, h: rise - 0.5 });
    a.block(I + 5.5, U - rise, end - I - 5.5, 0.5).plate(I + 10.5, U - rise, hold, 0);
  }
  a.portals(W - 2, U, I + 0.8, U);
  a.spring(V, U).portals(V + 0.25, U - 4, V + 0.25, N);
  a.block(V - 8, N, 14, 2).ground(V + 6, V + 11, N).ground(V + 11, V + 15, N + 4).spikes(V + 11, N + 4, 4).ground(V + 15, V + 20, N);
  a.ground(V + 20, V + 24, N + 4).spikes(V + 20, N + 4, 4).ground(V + 24, V + 29, N);
  a.ground(V + 29, V + 43.5, N + 5).spikes(V + 29, N + 5, 14.5).crumb(V + 32.5, N, 2.5).crumb(V + 38, N, 2.5).ground(V + 43.5, V + 60, N).door(V + 52, N);
  a.saw(V + 13, N - 8, 1.2, [[0, 0], [0, 9], [0, 0]], 2.8).saw(V + 22, N - 8, 1.2, [[0, 9], [0, 0], [0, 9]], 2.4).saw(V + 30.8, N - 8, 1.2, [[0, 0], [0, 9], [0, 0]], 2.6);
  a.spawn(1, G);
  a.sign(16, G, "portal").sign(g0 - 4, U, solo ? "portal" : "tower").sign(V - 3, U, "spring").sign(V + 26.4, N, "crumble");
  a.deco("rocket", 11, G).deco("crystal", s - 4.5, G).deco("mushrooms", s + 7.6, U).deco("starlamp", s + 5, U).deco("starlamp", s - 7.2, 27);
  a.deco("crystal", end + 2.3, U).deco("moontree", V - 6.5, N).deco("telescope", V - 3, N).deco("flowers", V + 8.5, N).deco("bush", V + 17.5, N);
  a.deco("starlamp", V + 48, N).deco("mushrooms", V + 57, N);
  return a.L;
}

const under = (top, up) => top - 5.5 - up * DOG_H;

function grandParade(n) {
  const k = helpers(n, 3);
  const G = 40;
  const T = G - 3.5;
  const M = G - 5;
  const e = 92 + (n > 6 ? (n - 6) * 1.5 : 0);
  const p = e + 56 + Math.ceil(n * 1.7);
  const F = M + 3.5;
  const f = p + 15.5;
  const q = f + 4 + Math.ceil(n * 1.65);
  const a = level("Grand Parade", q + 32, 52);
  a.ground(0, 30, G).crate(20, G, 3, 1.5, team(n, 4)).ground(30, 45, T);
  a.word("P", 0, [[36, under(T, helpers(n, 1))]]).gate(43.5, T, 6);
  a.ground(45, 52, G).water(52, 68, G + 2).raft(54.5, G, 3.5, 1).raft(61, G, 3.5, 1).ground(68, e + 11, G);
  a.word("A", 1, [[61.75, under(G, 0)]]).gate(71.5, G, 2.6);
  a.ghost(73.9, G - 5.6, GRUMPY, { reach: 12 }).word("R", 2, [[84, under(G, k)]]).gate(e, G, 7);
  a.ground(e + 11, e + 17, G + 6).spikes(e + 11, G + 6, 6).wind(e + 11, M - 2.5, 6, G + 8.5 - M, 0, -9);
  a.word("A", 3, [[e + 11.5, M - 5]]).ground(e + 17, e + 30, M).gate(e + 27, M, 5);
  a.ground(e + 30, e + 48, M + 1).belt(e + 30, M, 18, -3).stomp(e + 33, M - 10, 3, 4, 6, 2.8, 0).stomp(e + 42, M - 10, 3, 4, 6, 2.8, 1.4);
  a.word("D", 4, [[e + 37.5, under(M, 0)]]).ground(e + 48, p, M).gate(e + 50, M, 7);
  a.ground(p, p + 14, M + 7.5).spikes(p, M + 7.5, 14).flip(p, M, 14, 0).flip(p, F, 14, 1);
  a.word("E", 5, [[p + 8, under(M, k)]]).gate(p + 14, F, 5.5);
  a.ground(p + 14, q, F).ground(q, q + 4, F + 4).spikes(q, F + 4, 4).ground(q + 4, q + 9, F).ground(q + 9, q + 13, F + 4).spikes(q + 9, F + 4, 4).ground(q + 13, q + 32, F);
  a.saw(q + 2, F - 8, 1.2, [[0, 0], [0, 9], [0, 0]], 2.4).saw(q + 11, F - 8, 1.2, [[0, 9], [0, 0], [0, 9]], 2);
  a.key(f + 4, F).door(q + 23, F).spawn(1, G);
  a.sign(27, G, "heave").sign(49, G, "raft").sign(79, G, "both").sign(e + 8, G, "updraft").sign(e + 54, M, "flip");
  a.deco("tree", 2, G).deco("flowers", 10, G).deco("bush", 33, T).deco("fence", 41, T).deco("crystal", 89, G).deco("starlamp", e + 3.5, G);
  a.deco("bush", e + 21, M).deco("flowers", q - 2, F).deco("mushrooms", q + 6.5, F);
  a.deco("moontree", q + 16.5, F).deco("telescope", q + 20, F).deco("rocket", q + 28.5, F);
  return a.L;
}

export default { id: "stars", name: "Starlight", levels: [moonHop, flipSide, trueColors, wormhole, grandParade] };
