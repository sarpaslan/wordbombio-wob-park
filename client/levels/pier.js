import { DOG_W, helpers, ledge, level, plateWidth, team } from "./kit.js";

const HANG = 3.3;

const wade = (a, x0, x1, top) => a.ground(x0, x1, top).water(x0, x1, top - 0.5, 0.5);

function ferryRide(n) {
  const G = 32;
  const F = G + 1.25;
  const Q = G - 2.25;
  const T = G - 14;
  const few = n > 5 ? 2 : 1;
  const punt = few * DOG_W + 1;
  const k = helpers(n, 3);
  const crowd = Math.max(8, n * 1.6 + 3);
  const shore = n > 5 ? 15.5 : 13;
  const qa = shore + 11.5 + punt;
  const qb = qa + crowd + 2;
  const boat = Math.max(4, Math.ceil(n / 2) * DOG_W + 1);
  const f1 = qb + 0.5;
  const f2 = f1 + 8 + boat + 1.5;
  const qc = f2 + boat + 8.5;
  const qd = qc + crowd;
  const deck = (k + 1) * DOG_W + 1.5;
  const r = qd + 5;
  const cab = Math.max(4.5, n * 1.6 + 2);
  const sky = n * 1.7 + 3;
  const isle = Math.max(13, n * 1.6 + 7);
  const e = r + deck + 1.5;
  const land = e - 0.4 - sky - 1;
  const trip = 20;
  const far = land - 0.4 - sky;
  const dock = far - trip;
  const w = e + cab + 3;
  const a = level("Ferry Ride", w, 45);
  wade(a.ground(0, shore, G).ground(shore, shore + 1.75, F - 0.6), shore + 1.75, w, F);
  a.ground(shore + 3.5, shore + 5.25, F - 0.6).ground(f1 + boat + 1.5, f1 + boat + 3.25, F - 0.6).ground(qd + 1.5, qd + 3, F - 0.6);
  a.block(qa, Q, 1.5, F - Q).plank(qa + 1.5, Q, qb - qa - 1.5).block(qc, Q, 1.5, F - Q).plank(qc + 1.5, Q, crowd - 1.5);
  a.raft(qa - 0.4 - punt, G, punt, few, 1.2).raft(qb + 0.4, G, 2.5, 1, 1.2).raft(r, G, deck, n > 1 ? k + 1 : 0, 1.2);
  a.lift(f1, Q, boat, [[0, 0], [0, 0], [8, 0], [8, 0], [0, 0]], 8);
  a.lift(f2, Q, boat, [[8, 0], [8, 0], [0, 0], [0, 0], [8, 0]], 8);
  a.lift(e, G, cab, [[0, 0], [0, 0], [0, T - G], [0, T - G], [0, 0]], 9);
  a.lift(far, T, sky, [[0, 0], [0, 0], [-trip, 0], [-trip, 0], [0, 0]], 13);
  a.block(dock - 0.4 - isle, T, isle, 2).plank(land, T, sky + 1);
  a.spawn(n > 5 ? 4 : 2, G).key(r + deck / 2, G + (k + 1) * 0.12 - k * 1.5 - HANG).door(dock - isle + 1.6, T);
  a.bone((f1 + qc) / 2, F).bone(dock + trip / 2 + n * 0.9, T - 3.6);
  a.sign(shore - 2.5, G, "raft").sign(qa + 5, Q, "ride");
  a.deco("umbrella", 3, G).deco("lamp", qb - 1, Q).deco("lamp", qc + 0.9, Q).deco("crates", qd - 1.5, Q).deco("lamp", land + sky, T);
  a.deco("sandcastle", dock - isle + 6.5, T).deco("umbrella", dock - 2.6, T).deco("flowers", land + 3, T);
  return a.L;
}

function catNap(n) {
  const G = 36;
  const H = G - 1.5;
  const R = H - 9.5;
  const k = Math.min(n - 1, 2);
  const need = n > 5 ? 2 : 1;
  const z = n > 5 ? 16 : 13;
  const crowd = Math.max(8, n * 1.6 + 3);
  const pit = z + 17;
  const zb = pit + 9.5 + crowd;
  const fence = zb + 10;
  const s = fence + 2.5 + plateWidth(need) + Math.max(4, n * 1.6);
  const eave = s + 3;
  const cat = eave - crowd - 11;
  const door = cat - 18;
  const a = level("Shh, Cat Nap", s + 15, 42);
  a.ground(0, pit, G).ground(pit, pit + 6, G + 3).spikes(pit, G + 3, 6).ground(pit + 6, pit + 9.5, G).ground(pit + 9.5, s + 15, H);
  a.crate(z + 2, G, 6, 3, team(n, 3)).nap(z, pit + 7, G, z + 12.5);
  a.nap(zb, fence + 2, H, zb + 5.5);
  a.L.gates.push({ x: fence, y: H - 1.5, w: 1.5, h: 1.5 });
  a.plate(fence + 2.5, H, need, 0).spring(s, H);
  a.block(s + 3, H - 4.5, 12, 4.5).spring(s + 5.2, H - 4.5);
  a.block(cat - 13, R, eave - cat + 13, 1.5).nap(cat - 8, cat + 8.5, R, cat).block(door - 9, R + 1.5, 14, 1.5);
  if (n === 1) {
    a.lift(zb - 4.5, H - 1.5, 3, [[0, 0], [0, 0], [15.5, 0], [15.5, 0], [0, 0]], 10);
    a.lift(cat + 9, R - 1.5, 3, [[0, 0], [0, 0], [-20, 0], [-20, 0], [0, 0]], 12);
  }
  if (n > 1) a.block(cat + 11.8, R - 1.5, 2, 1.5);
  a.L.key = { x: cat - 0.5, y: R - Math.max(1, k) * 1.5 - 1.5 };
  a.spawn(z - 11.5, G).door(door - 6, R + 1.5);
  a.sign(z - 1.8, G, "shh").sign(zb - 2.4, H, "tower");
  a.deco("umbrella", 3, G).deco("lamp", z - 4.5, G).deco("bush", pit + 11.6, H).deco("sandcastle", s - 2.4, H);
  a.deco("crates", s + 9.2, H - 4.5).deco("umbrella", s + 12.6, H - 4.5).deco("lamp", eave - 1, R).deco("lamp", cat - 11.5, R);
  a.deco("lamp", door - 7.6, R + 1.5).deco("flowers", door - 1.4, R + 1.5).deco("umbrella", door + 2.6, R + 1.5);
  a.bone(zb + 7, H - (n > 1 ? 4.6 : 3)).bone(s + 13, H - 4.5 - (n > 1 ? 5 : 3.8));
  return a.L;
}

function tipTheScales(n) {
  const duo = n < 3;
  const G = 21;
  const R = 2.4;
  const C = G + 3;
  const hops = duo ? 2 : 1;
  const E = C - hops * 4.4;
  const V = E + (duo ? 4.5 : 6);
  const light = Math.max(1, Math.floor((n - 1) / 2));
  const attic = G - (duo ? 4.6 : 5);
  const crowd = Math.max(7, n * 1.6 + 2);
  const big = duo ? 3 : (n - light) * DOG_W + 0.8;
  const small = duo ? 3.5 : light * DOG_W + 1.5;
  const s0 = 2.4 + big + 0.3;
  const s1 = s0 + Math.max(12, n * 1.7 + 3);
  const k = s1 + 0.3 + small + 0.4;
  const exit = k + Math.max(10, plateWidth(light) + 6);
  const z1 = exit + (n > 1 ? 9 : 2) + crowd;
  const z2 = z1 + 6.4 + (hops - 1) * 13;
  const wb = z2 + crowd + 3;
  const hero = n > 4 ? 2 : 1;
  const down = duo ? 3 : (n - hero) * DOG_W + 0.8;
  const up = n === 1 ? 4.5 : n === 2 ? 10.5 : 4.5;
  const u = duo ? wb + 0.4 : wb + 2.7 + down + 0.4;
  const d = duo ? u + up + 0.4 : wb + 2.7;
  const end = Math.max(u + up, d + down) + 13;
  const a = level("Tip the Scales", end, 34);
  const pans = (ax, aw, bx, bw, y, reach, bias) => a.L.scales.push({ a: { x: ax, w: aw }, b: { x: bx, w: bw }, y, h: 0.75, reach, bias });
  a.ground(0, z1, C).block(s0, G, s1 - s0, 0.75).spring(0.2, C);
  pans(2.4, big, s1 + 0.3, small, G, R, duo ? 1 : 0);
  a.block(k, attic, exit - k, C - 2.5 - attic);
  a.L.gates.push({ x: k + 1, y: C - 2.5, w: 1.5, h: 2.5 });
  a.plate(k + 1, attic, light, 0);
  if (n > 1) a.gate(exit - 2, attic, 4).plate(exit + 1, C, 1, 1).plate(exit + 5, C, 1, 0, 1);
  for (let i = 0; i < hops; i++) {
    const x = z1 + i * 13;
    wade(a, x, x + 6.4, C - i * 4.4 + 2.25);
    pans(x + 0.3, 2.2, x + 2.8, 3.2, C - i * 4.4, 2, 1);
    if (i < hops - 1) a.ground(x + 6.4, x + 13, C - (i + 1) * 4.4);
  }
  a.ground(z2, wb, E).ground(wb, end, V).spring(wb + 0.4, V);
  if (duo) {
    pans(d, down, u, up, E, 4.5, 1);
    a.spring(wb - 2.6, E).key(u + (n === 1 ? 2.6 : up - 0.9), E - 4.5 - (n === 2 ? 3.7 : HANG));
  } else {
    pans(u, up, d, down, E + 3, 3, 0.25);
    a.key(u + up - 0.5, E - (hero > 1 ? DOG_W + HANG : 3.7));
  }
  a.spawn((s0 + s1) / 2 - 3, G).door(end - 5, V);
  a.bone(s1 - 0.6, G - R - 3.6).bone(wb - 6, E - (duo ? 6.7 : 5.1));
  a.sign(s1 - 2.2, G, "scale");
  a.deco("umbrella", s0 + 2.2, G).deco("lamp", s1 - 4.8, G).deco("crates", exit - 4, attic).deco("lamp", exit - 6, attic).deco("bush", exit + (n > 1 ? 10.5 : 3), C).deco("lamp", z1 - 1.2, C).deco("fence", z1 - 4.6, C);
  a.deco("flowers", z2 + 3, E).deco("umbrella", z2 + 6.5, E).deco("sandcastle", end - 9, V).deco("lamp", end - 1.5, V).deco("lamp", end - 6, V);
  return a.L;
}

function bubbleTrouble(n) {
  const G = 36;
  const P = G - 9;
  const S = P - 6;
  const Q = S - 2;
  const T = Q - 2;
  const crowd = Math.max(10, n * 1.6 + 4);
  const isle = Math.max(16, n * 1.6 + 9);
  const c1 = Math.max(18, n * 1.7 + (n > 4 ? 14 : 11));
  const l0 = c1 + crowd;
  const l1 = l0 + 13;
  const q = l1 + 3.5;
  const end = q + crowd + 9;
  const land = q - 26;
  const a = level("Bubble Trouble", end, 42);
  a.ground(0, c1, G).ground(c1, l0, P);
  wade(a, l0, l1, P + 1.25);
  a.ground(l1, q, S).ground(q, q + 1.6, Q).ground(q + 1.6, q + 2.9, Q + 1.7).ground(q + 2.9, end, Q);
  a.bubbles(c1 - 6.5, G, P - 4, 2, 0).bubbles(c1 - 3, G, P - 4, 2, 0.5);
  if (n > 4) a.bubbles(c1 - 10, G, P - 4, 2, 0.25);
  a.bubbles(l0 + 3, P + 1.25, P - 10, 2.4, 0).bubbles(l0 + 7.5, P + 1.25, P - 10, 2.4, 0.5);
  a.gull(l0 + 10.5, P - 1.5, [[0, 0], [0, -3.5], [0, 0]], 4.4);
  a.bubbles(q + 2.25, Q + 1.7, Q - 12.5, 2.6, 0);
  a.block(land - isle, T, isle, 2);
  a.gull(q - 9, Q - 13.6, [[0, 0], [-6, 0], [0, 0]], 5);
  if (n > 1) a.gull(q - 17, Q - 13.6, [[0, 0], [-6, 0], [0, 0]], 5);
  else a.plank(q - 18.5, Q - 6, 4).bubbles(q - 17.5, Q - 6, Q - 12.5, 2.4, 0);
  a.L.key = { x: q - 20.5, y: Q - (n === 3 ? 8.5 : 11) };
  a.spawn(1, G).door(land - isle + 2, T);
  a.sign(c1 - 13, G, "bubble").sign(l0 - 3, P, "gull").sign(q + 9.5, Q, "bubble");
  a.deco("umbrella", 2.6, G).deco("lamp", c1 + 1, P).deco("sandcastle", c1 + 4, P).deco("lamp", q + 5, Q).deco("umbrella", end - 3, Q).deco("crates", end - 6.5, Q).deco("bush", q + 13.5, Q);
  a.deco("lamp", land - 1, T).deco("flowers", land - isle + 6.5, T).deco("umbrella", land - 4.5, T);
  a.bone(3, P - 2).bone(q + 2.25, Q - 11);
  return a.L;
}

function highTide(n) {
  const solo = n === 1;
  const boat = Math.max(4, Math.ceil(n / 2) * DOG_W + 1);
  const hole = solo ? 4.6 : 8.7;
  const f0 = 54;
  const f1 = f0 - 9;
  const f2 = f1 - ledge(1);
  const f3 = f2 - 15;
  const deck = f3 - 5.8;
  const ax = hole + Math.max(9, n * 1.6 + 3);
  const bx = ax + boat + 2.5;
  const nest = bx + boat + 0.4;
  const w = nest + 9.3;
  const pipes = n > 4 ? 3 : 2;
  const a = level("High Tide", w, 60);
  a.ground(0, w, f0).plank(0, f1, w - pipes * 3.5 - 1.5);
  for (let i = 0; i < pipes; i++) a.bubbles(w - 3 - i * 3.5, f0, f1 - 3.6, 2, i / pipes);
  a.plank(hole, f2, ax - 0.4 - hole);
  if (solo) a.step(13, f1);
  else {
    a.plank(3.4, f2, 1.9).spring(0.6, f1);
    a.L.gates.push({ x: 3.6, y: f2 + 1, w: 1.5, h: f1 - f2 - 1 });
    a.plate(hole + 2.6, f2, 1, 0);
  }
  a.lift(ax, f2, boat, [[0, 0], [0, 0], [0, -7.5], [0, -7.5], [0, 0]], 8 + n * 0.4);
  a.lift(bx, f3, boat, [[0, 0], [0, 0], [0, 7.5], [0, 7.5], [0, 0]], 8 + n * 0.4);
  a.plank(solo ? bx - 7 : 0, f3, solo ? 6.6 : bx - 0.4).plank(nest, f3, 9.3).bubbles(nest + 7.7, f3, deck - 5, 2.4, 0);
  if (!solo) {
    a.spring(0.6, f3).plate(nest + 1, f3, 1, 1).plate(nest - 6, deck, 1, 2);
    a.L.gates.push({ x: 3.6, y: deck + 1, w: 1.5, h: f3 - deck - 1 }, { x: nest + 4.6, y: deck + 1, w: 1.5, h: f3 - deck - 1 });
  }
  a.plank(3.4, deck, nest + 2.7);
  a.tide([[0, 58], [24 + n * 1.6, f0 + 0.2], [37 + n * 3.1, f1], [50 + n * 5.3, f2], [68 + n * 7.1, f3], [76 + n * 7.1, deck + 2.2]]);
  a.bone(ax + boat / 2, f2 - 11.1).bone(9, deck - (solo ? 3.6 : 5.1));
  a.L.key = { x: nest + 7.2, y: f3 - 6.4 };
  a.spawn(1, f0).door(nest - 1, deck);
  a.sign(n > 4 ? 16 : 11, f0, "tide").sign(ax - 2.1, f2, "lift");
  a.deco("umbrella", 3, f0).deco("sandcastle", w - pipes * 3.5 - 3.5, f0).deco("rowboat", w - pipes * 3.5 - 9, f0);
  a.deco("lamp", w - pipes * 3.5 - 2.6, f1).deco("crates", w - pipes * 3.5 - 5, f1);
  a.deco("lamp", bx - 1.4, f3).deco("lamp", 4.6, deck).deco("umbrella", 12, deck).deco("flowers", nest - 9, deck).deco("lamp", nest + 1.9, deck);
  return a.L;
}

export default { id: "pier", theme: 1, name: "Puddle Pier", levels: [ferryRide, catNap, tipTheScales, bubbleTrouble, highTide] };
