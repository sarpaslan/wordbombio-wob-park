import { DOG_H, helpers, jumpHeight, ledge, level, plateWidth, team } from "./kit.js";

const MOON = 0.45;

function moonHop(n) {
  const k = helpers(n, 3);
  const G = 52;
  const C = G - 5;
  const M = 31;
  const a = level("Moon Hop", 105, 60).set({ grav: MOON });
  a.ground(0, 16, G).ground(16, 25, G + 3).ground(25, 35, G).ground(35, 47, C);
  a.block(25, C - 4, 4.5, 1).bone(27.25, C - 4);
  a.block(53, 44, 5, 2).block(64, 40.5, 5, 2).block(54, 35.5, 5, 2);
  a.saw(50, 33, 1.3, [[0, 0], [0, 14], [0, 0]], 4.4).saw(61.5, 36.5, 1.3, [[0, 9.5], [0, 0], [0, 9.5]], 4.2);
  a.block(65, M, 31, 3).block(69, M + 3, 23, 2).block(75, M + 5, 11, 2);
  const shelf = M - jumpHeight(MOON) - k * DOG_H + 0.8;
  a.block(82, shelf, 4, 1).key(83.5, shelf).saw(88, shelf - 1.2, 0.9, [[0, 0], [0, 0], [0, 0], [-5.5, 0], [0, 0]], 4.8);
  a.block(99.5, M - 4.5, 3.5, 1).bone(101.25, M - 4.5);
  a.barrel(92, M - 3, { need: n }).barrel(92, 18, { auto: 0.4, dir: 7 }).barrel(84.9, 10.9, { auto: 0.4, dir: 6 }).barrel(74.9, 10.9, { auto: 0.4, dir: 5 }).barrel(68.2, 17.6, { auto: 0.4, dir: 7 });
  a.block(41, 13, 16, 2).block(41, 15, 21, 5).block(44, 20, 14, 2);
  a.block(13, 24, 27, 1).spikes(13, 24, 27);
  if (n > 4) a.block(32.5, 14, 4, 1.5).block(23, 12.5, 4, 1.5);
  else a.crumb(33, 14, 3).crumb(23.5, 12.5, 3);
  a.saw(38.5, 5, 1.2, [[0, 0], [0, 11], [0, 0]], 3.4).saw(29, 4, 1.2, [[0, 11], [0, 0], [0, 11]], 3).block(0, 13, 17, 4).door(12.5, 13);
  a.spawn(0, G).sign(12.5, G, "moon").sign(74.5, M, "barrel");
  a.deco("rocket", 6, G).deco("moonrock", 28, G).deco("crystal", 40, C).deco("moonrock", 69, M).deco("telescope", 52.5, 13).deco("moontree", 45, 13).deco("starlamp", 1, 13).deco("mushrooms", 6, 13);
  return a.L;
}

function flipSide(n) {
  const T = 14;
  const B = T + 22.5;
  const row = Math.ceil(n * 1.6);
  const w = Math.max(4.5, row + 2) + 5;
  const lw = n === 1 ? 3.5 : n * 1.55 + 1.6;
  const d = lw + 4.5;
  const home = 13 + row;
  const F = home + 2.5 + 3 * d + lw;
  const S = Math.max(F + 2, 43 + 2 * row);
  const s = S - 38 - 2 * row;
  const u = s + 30 + row;
  const a = level("Flip Side", Math.ceil(S + w + 22), 46);
  a.block(s - 4, T, 17, 2.5).block(s + 12, T + 2.5, 16, 1.5).block(s + 27, T, 11 + 2 * row, 2.5).block(s - 1, T + 2.5, 13, 2).block(s + 31, T + 2.5, 2 * row + 3, 2);
  a.flip(s + 13, T, 7, 0, 0.5).flip(s + 20, T, 7, 1, 0.5);
  a.block(u - 1.5, T - 8, row + 9, 3).flip(u, T - 5, 1.5, 1, 5).flip(u + 4.5 + row, T - 5, 1.5, 0, 5);
  [0, 5, 10, 5, 0].forEach((off, k) => a.flip(S + off, T + 4.5 * k, w, (k + 1) % 2));
  for (const [x, k, len] of [[S - 2, 1, 7], [S + 3, 2, 7], [S + 5 + w, 3, 5], [S + w, 4, 10]]) a.block(x, T + 4.5 * k, len, 1).spikes(x, T + 4.5 * k, len);
  a.ground(S + 10 + w, Math.ceil(S + w + 22), T + 9).bone(S + w + 16, T + 9);
  a.ground(S + w - 6, S + 10 + w, B + 0.5).spikes(S + w - 6, B + 0.5, 16).ground(F, S + w - 6, B);
  a.ground(0, home, B).ground(home, F, B + 6).spikes(home, B + 6, F - home);
  const at = F - 0.5 - lw;
  const far = -3 * d - 1.5;
  const loop = [];
  for (let i = 0; i < 36; i++) {
    if (i < 7) loop.push([0, 0]);
    else if (i < 13) loop.push([(-d * (i - 6)) / 3, 0]);
    else if (i < 22) loop.push([i < 15 ? -2 * d + ((far + 2 * d) * (i - 12)) / 3 : far, 0]);
    else loop.push([(far * (35 - i)) / 14, i < 23 ? 1.7 : 3.4]);
  }
  for (const turn of [0, 9, 18, 27]) a.lift(at, B, lw, [...loop.slice(turn), ...loop.slice(0, turn), loop[turn]], 12 * (1.2 + lw * 0.1));
  for (let i = 0; i < 3; i++) a.flip(at - 3 - i * d, B - 9, 1.5, i % 2, 9);
  a.bone(at - 1 - 1.5 * d, B - 2.4);
  a.key(home - 4, B).door(4, B).spawn(s - 4, T).sign(s + 10, T, "flip");
  a.deco("moontree", s - 2.6, T).deco("mushrooms", S + w + 19.4, T + 9).deco("telescope", S + w + 12, T + 9).deco("starlamp", home - 1.2, B).deco("rocket", 9.5, B).deco("moontree", 1.4, B);
  return a.L;
}

function trueColors(n) {
  const solo = n === 1;
  const row = Math.ceil(n * 1.6);
  const c0 = Math.ceil(n / 2);
  const c1 = Math.floor(n / 2);
  const held = Math.min(2, c0);
  const G = 46;
  const M = G - 13.5;
  const P = M - 4.5;
  const wp = Math.max(4, 1.6 * c0 + 1);
  const home = 14 + row;
  const b = home + 18;
  const g = b + row + 6;
  const r = g + 1.5 + plateWidth(held) + 3.5 + 1.6 * c0;
  const x0 = r + 4;
  const x1 = x0 + 2 * wp + 1.6;
  const gr = x1 + 6 + 1.6 * c1;
  const W = Math.ceil(gr + 13);
  const s = x0 - 40;
  const a = level("True Colors", W, 54);
  a.ground(s, s + 14, G).ground(s + 14, s + 22, G + 2.25).ground(s + 22, s + 26, G).ground(s + 26, s + 34, G + 2.25).ground(s + 34, x1, G);
  a.paint(s + 14, G, 8, 0, 0.5).paint(s + 26, G, 8, 1, 0.5);
  for (let k = 1; k < 6; k++) a.paint(k % 2 ? x0 : x1 - wp, G - 2.25 * k, wp, 0, 0.5).paint(k % 2 ? x1 - wp : x0, G - 2.25 * k, wp, 1, 0.5);
  if (solo) a.paint(x1 - wp, M, wp, 0, 0.5);
  a.block(b, M, x0 - b, 2.5).block(b + 3, M + 2.5, x0 - b - 6, 2).ground(x1, gr + 5.5, M).ground(gr + 5.5, W, M - 2.25);
  a.paint(r, M - 3.5, 1, 1, 3.5).paint(x1 + 3, M - 3.5, 1, solo ? 1 : 0, 3.5);
  if (solo) {
    a.block(g - 4.5, 0, 1.5, P - 1.35, { pillar: 1 }).block(g - 2.9, P, r + 3.3 - g, 1).paint(r + 0.4, P, 3, 1).block(r + 3.4, P, gr + 0.1 - r, 1);
    a.crate(r - 5.1, P, 3, 1.25, 1).crate(g + 7, M, 2, 1.5, 1);
  } else a.block(g - 0.5, P, gr + 4 - g, 1);
  a.L.gates.push({ x: g, y: M - 3.5, w: 1.5, h: 3.5 });
  if (!solo) a.L.gates.push({ x: gr, y: M - 3.5, w: 1.5, h: 3.5 });
  a.plate(g + 3, M, solo ? 1 : held, solo ? 0 : 1);
  if (!solo) a.plate(g + 4, P, Math.min(2, c1), 0);
  for (let i = 0; i < 3; i++) a.paint(b - 6 - 6 * i, M, 6, i % 2, 0.5);
  a.block(home - 2, M + 5, 21, 1.5).spikes(home, M + 5, 18).block(0, M, home, 2.5).block(0, M + 2.5, home - 2, 4);
  a.bone(b - 9, M - 5).block(W - 4, M - 4.6, 4, 1).bone(W - 1.6, M - 4.6);
  a.key(home - 4, M).door(3.5, M).spawn(s, G).sign(s + 11, G, "colors");
  if (!solo) a.sign(b + 4.5, M, "stack");
  a.deco("moontree", s + 1.6, G).deco("crystal", s + 24, G).deco("mushrooms", s + 37, G).deco("telescope", solo ? b + 1.8 : g - 2.6, M).deco("starlamp", home - 1.4, M).deco("rocket", 9.5, M).deco("moontree", 1.4, M);
  return a.L;
}

function hole(a, ax, ay, bx, by, w) {
  const i = a.L.portals.length;
  a.L.portals.push({ x: ax, y: ay, w, h: 1.5, to: i + 1 }, { x: bx, y: by, w, h: 1.5, to: i });
}

function wormhole(n) {
  const solo = n === 1;
  const row = Math.ceil(n * 1.6);
  const k = n > 3 ? 1 : 0;
  const hold = n > 4 ? 2 : 1;
  const G = 30;
  const F = G - 11;
  const p = 18 + row;
  const v = p + 11 + row;
  const e = v + 9 + row;
  const sw = n > 5 ? 12 : 10;
  const x1 = e + sw;
  const T = G - 3.5;
  const end = x1 + 17 + row;
  const den = e - (solo ? 17 : 12);
  const a = level("Wormhole", end, 58);
  a.ground(0, den, G).block(den, G, e - den, 12.5).block(p, 0, 3, G).portals(p - 3, G, p + 4, G);
  a.spring(1, G).spring(v, G);
  hole(a, 0.5, G - 5.5, 5, F - 0.4, 3);
  a.block(1.5, F, 3.5, 1.5).block(8, F, 4, 1.5).crumb(13.2, F - 0.5, 1.6).block(16, F - 1.5, p - 16, 1.5).bone(p - 1.6, F - 1.5, 0);
  a.saw(14, F - 8, 1.1, [[0, 0], [0, 7], [0, 0]], 3.2);
  hole(a, v - 0.5, G - 5.5, v + 4, F - 0.4, 3);
  a.block(v - 3, F, 7, 1.5).block(v + 7, F, 9, 1.5).block(v + 13, F - ledge(k), 5, 1).bone(v + 16, F - ledge(k), 0);
  a.L.gates.push({ x: e - 1.5, y: G - 4, w: 1.5, h: 4 });
  a.block(e - 1.5, T - 2, sw + 1.5, 1.5).block(x1, T - 2, end - x1, 12.5).bone(end - 3, T - 2).bone(x1 - 1.2, T + 22.2);
  if (solo) a.block(x1 + 3, T - 4.25, 3, 0.5).block(x1 + 7.5, T - 6.5, 3, 0.5).bone(x1 + 9.2, T - 6.5, 0).saw(x1 + 6.75, T - 12, 0.9, [[0, 0], [0, 4.6], [0, 0]], 2.8);
  if (n === 5) a.block(p + 9.5, G - 2.25, 3, 0.5).block(p + 14, G - 4.5, 3, 0.5).bone(p + 15.7, G - 4.5, 0).saw(p + 13.25, G - 10, 0.9, [[0, 0], [0, 4.6], [0, 0]], 2.8);
  if (n > 5) a.block(p + 6, G - ledge(n > 6 ? 2 : 1), 4, 1).bone(p + 7.6, G - ledge(n > 6 ? 2 : 1), 0);
  hole(a, e, T + 25, e, T, sw);
  a.wind(e, T, sw, 26, 0, 8.5);
  a.block(e, T + 9.5, 4.2, 1).spikes(e, T + 9.5, 4.2).block(x1 - 4.2, T + 16.5, 4.2, 1).spikes(x1 - 4.2, T + 16.5, 4.2);
  a.ground(x1, end, T + 15);
  a.L.gates.push({ x: x1, y: T + 10.5, w: 1.5, h: 4.5 });
  a.ground(0, e, T + 21.5).block(0, G + 4, den, 14);
  if (solo) a.plate(e - 11.5, T + 21.5, 1, 2).step(e - 5.6, T + 21.5).L.gates.push({ x: e - 13.7, y: T + 16, w: 1.5, h: 5.5 });
  if (solo) a.bone(e + 1.3, T + 4.6, 1).bone(x1 - 1.3, T + 6, 1).bone(e + 1.3, T + 16.8, 1).bone(x1 - 1.3, T + 11.8, 1);
  else a.plate(e - 4.5 - plateWidth(hold), T + 21.5, hold, 1).plate(end - 4.5, T + 15, 1, 1, 1);
  a.key(solo ? e - 15.4 : e - 2.6, T + 21.5).door(solo ? end - 6 : x1 + 5, T + 15).spawn(4.5, G).sign(p - 7.4, G, "portal");
  a.deco("mushrooms", n > 4 ? v - 4.4 : p + 8.6, G).deco("moonrock", v + 5.6, G).deco("crystal", 10.2, F).deco("flowers", v - 1.2, F).deco("telescope", end - (solo ? 6 : 9), T - 2);
  if (!solo) a.deco("moontree", x1 + 6, T - 2);
  a.deco("crystal", e - (solo ? 7.8 : 10.3), T + 21.5).deco("starlamp", solo ? end - 7.4 : x1 + 8.5, T + 15);
  return a.L;
}

function gates(a, x, L) {
  a.turn(x + 0.5, L + 2.5, 2, 4.5, 1).turn(x + 0.5, L - 7.5, 2, 4.5, 0);
}

function upsideDown(n) {
  const solo = n === 1;
  const row = Math.ceil(n * 1.6);
  const half = Math.ceil(n / 2) * 1.6;
  const hold = team(n, n > 3 ? 2 : 1);
  const L = 40;
  const U = 24;
  const R = U - 3.5;
  const V = R - 5;
  const T = V - 5;
  const a0 = 12 + row;
  const b = a0 + 16 + row;
  const pl = b + (solo ? 8.5 : 6);
  const g = Math.ceil(pl + plateWidth(hold) + 1 + half);
  const c = Math.ceil(g + 6.5 + half);
  const d = c + 7;
  const e = Math.ceil(d + 4 + half);
  const f = e + 7;
  const h = Math.ceil(f + 4 + half);
  const w = h + 9 + row;
  const a = level("Upside Down", w + 9, 60);
  a.ground(0, b, L).block(0, L - 11.5, a0 + 16, 2.5).block(a0 + 14.5, L - 9, 1.5, 3).block(a0 + 5, L - 6.5, 3, 6.5);
  a.turn(a0 + 1, L - 4.5, 2, 4.5, 1).turn(a0 + 11, L - 9, 2, 4.5, 0);
  gates(a, b, L);
  a.block(b + 3, L, c - b - 3, 1.5).plate(pl, L, hold, 0);
  if (solo) a.crate(b + 5.5, L, 2, 1.5, 1);
  a.L.gates.push({ x: g, y: L + 1.5, w: 1.5, h: 4.5 }, { x: g, y: L - 4.5, w: 1.5, h: 4.5 });
  a.block(g, L + 6, 1.5, 4).block(g, L - 8.5, 1.5, 4).bone(g + 4.5, L + 3, 1);
  a.flip(c, L, 7, 0, 1.5).block(d, L, e - d, 1.5).flip(e, L, 7, 1, 1.5).block(f, L, h - f, 1.5);
  gates(a, h, L);
  a.ground(h + 3, w + 5, L).ground(w + 5, w + 9, U - 4).wind(w, U - 2.5, 5, L - U + 2.5, 0, -10);
  const q = w - 17 - Math.ceil(row / 2);
  const p = q - 4 - Math.ceil(row / 2);
  const r = p - 21.6;
  const s = r - 9 - Math.ceil(row * 0.4);
  const t = s - 5 - row;
  a.block(q, U, w - q, 1.5).crate(q + 8, U, 3, 1.5, team(n, 3));
  a.block(p, R, q - p, 5).block(p - 9.6, R + 3.5, 9.6, 1.5).water(p - 9.6, p, R + 1, 2.5).block(p - 15.6, R, 6, 5);
  a.raft(p - 4.1, R, 2.6, 1).raft(p - 8.1, R, 2.6, 1).barrel(p - 14.1, R - 3, { auto: 0.4, dir: 7 });
  a.block(s, V, r - s, 1.5).spring(s + 0.5, V).block(t, T, s - t, 1.5);
  const m = Math.ceil(3.5 + n * 0.7);
  a.set({ beat: { period: 2 } }).beat(t - 4, T, 4, 0, 0.75).beat(t - 4 - m, T, m, 1, 0.75).beat(t - 8 - m, T, 4, 0, 0.75);
  const z = t - m - 20 - row;
  a.block(z, T, 12 + row, 2.5).block(z + 1.5, T + 2.5, 8 + row, 1.5);
  a.bone(f + 2.5, L + 6.1).bone(p - 4.8, R - 3.7);
  a.key(t + 1.6, T).door(z + 2, T).spawn(0, L).sign(a0 - 4.6, L, "turn").sign(b - 5, L, "turn");
  a.deco("crystal", d + 2, L).deco("moontree", f + 2.2, L).deco("pine", h + 5.4, L).deco("pine", h + 8.4, L);
  a.deco("tree", w - 3, U).deco("sunflowers", q + 5.4, U).deco("umbrella", q - 1.8, R).deco("sandcastle", p - 11.7, R).deco("palm", r - 2.2, V).deco("lamp", s + 4.6, V);
  a.deco("balloons", s - 1.6, T).deco("tent", t + (solo ? 3.4 : 5), T).deco("gears", t - m - 11.4, T).deco("starlamp", z + 5.2, T).deco("rocket", z + 8, T).deco("moontree", z + 0.9, T);
  return a.L;
}

export default { id: "stars", theme: 5, name: "Starlight", levels: [moonHop, flipSide, trueColors, wormhole, upsideDown] };
