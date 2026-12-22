import { DOG_W, helpers, ledge, level, plateWidth, team } from "./kit.js";

const HANG = 3.3;

function ferryRide(n) {
  const G = 22;
  const W = G + 0.75;
  const front = n > 1 ? Math.floor(n / 2) : 0;
  const back = n > 1 ? n - front : 0;
  const k = helpers(n, 3);
  const pack = Math.max(2, k + 1);
  const wide = (dogs) => Math.max(3, dogs * DOG_W);
  const boat = n < 3 ? 4 : Math.ceil(n / 2) * DOG_W + 1.5;
  const tide = 9 + n * 0.5;
  const d = 16.5;
  const a1 = d + wide(back) + 2.5;
  const b1 = a1 + wide(back) + 2.5;
  const f1 = b1 + wide(front) + 2;
  const isle = f1 + boat + 13;
  const land = isle + Math.max(11, n * DOG_W + 4);
  const r = land + 3.5;
  const deck = pack * DOG_W + 1.5;
  const f2 = r + deck + 2;
  const f3 = f2 + boat + 9 + 2.5;
  const end = f3 + boat + 9 + 1;
  const a = level("Ferry Ride", end + 18, 30);
  a.ground(0, 14, G).water(14, isle, W).ground(isle, land, G).water(land, end, W).ground(end, end + 18, G);
  a.raft(d, G, wide(back), back, 1.2).raft(a1, G, wide(back), back).raft(b1, G, wide(front), front).raft(r, G, deck, n > 1 ? pack : 0);
  a.lift(f1, G, boat, [[0, 0], [0, 0], [12, 0], [12, 0], [0, 0]], tide);
  a.lift(f2, G, boat, [[0, 0], [0, 0], [9, 0], [9, 0], [0, 0]], tide);
  a.lift(f3, G, boat, [[9, 0], [9, 0], [0, 0], [0, 0], [9, 0]], tide);
  a.spawn(1, G).key(r + deck / 2, G + (k + 1) * 0.12 - k * 1.5 - HANG).door(end + 11, G);
  a.sign(11.5, G, "raft").sign(isle + 3, G, "ride").sign(land - 2.5, G, n > 1 ? "tower" : "jump");
  a.deco("umbrella", 3, G).deco("lamp", 8, G).deco("buoy", isle + 6.2, G).deco("rowboat", end + 5, G).deco("lamp", end + 9, G).deco("sandcastle", end + 15.5, G);
  return a.L;
}

function catNap(n) {
  const G = 20;
  const B = G + 3;
  const low = Math.ceil(n / 2);
  const need = n > 5 ? 2 : 1;
  const s = 58;
  const u = s + (n > 1 ? low * DOG_W + 0.4 : 2);
  const gx = u + 6;
  const d = u + 10 + plateWidth(need);
  const c = n > 1 ? d : d + 2.5;
  const pit = c + 16;
  const far = pit + 6;
  const a = level("Shh, Cat Nap", far + 27, 31);
  a.ground(0, 31, G).ground(31, 37, B).spikes(31, B, 6).ground(37, 41, G).ground(41, pit, B);
  a.ground(pit, far, B + 3).spikes(pit, B + 3, 6).ground(far, far + 27, B);
  a.crate(16, G, 6, 3, team(n, 3)).spring(41, B).plank(43.6, G, s - 43.6).plank(u, G, d - u);
  if (n > 1) {
    const beat = 9 + n * 0.5;
    a.lift(s, B, u - s, [[0, -1.5], [0, -1.5], [0, -1.5], [0, -1.5], [0, 0], [0, 0], [0, -1.5]], beat);
    a.L.gates.push({ x: gx, y: G + 1, w: 1.5, h: 2 });
    a.plate(u + 9, G, need, 0).plate(gx + 2.2, B, 1, 0, 1);
  } else a.crate(45.5, G, 2, 3, 1);
  a.crate(c, B, 6, 3, low);
  a.nap(15, 38, G, 27).nap(50.5, s - 0.5, G, 54.5).nap(s - 0.5, far + 2, B, c + 11);
  a.spring(far + 6, B).plank(far + 9.5, B - 5, 17.5);
  a.spawn(3, G).key(u + 5, G).door(far + 21, B - 5);
  a.sign(12.5, G, "shh").sign(far + 3.5, B, "spring");
  a.deco("lamp", 1, G).deco("lamp", far + 12, B - 5).deco("crates", far + 25, B - 5).deco("sandcastle", far + 14, B).deco("rowboat", far + 21, B);
  return a.L;
}

function tipTheScales(n) {
  const C = 24;
  const D = C + 3;
  const W = D + 2.4;
  const R = 2.2;
  const up = Math.max(1, Math.floor((n - 1) / 2));
  const wide = Math.max(4.5, (n - up) * DOG_W);
  const bank = wide + 3.7;
  const brink = bank + Math.max(13, n * 1.7 + 3);
  const wall = brink + 1 + wide + 0.8;
  const shelf = C - R - (n > 2 ? 2.2 : 1.7);
  const hops = n < 3 ? 2 : 1;
  const rise = n === 1 ? 2.8 : n === 2 ? 2.6 : 2;
  const x1 = wall + plateWidth(up) + 2.5;
  const shore = x1 + 10;
  const last = shore + hops * 23 - 9;
  const E = D - hops * rise;
  const x4 = last + Math.max(9, n * DOG_W + 1);
  const crew = n > 3 && n % 2 === 0 ? n / 2 : up;
  const deck = Math.max(7, (n - crew) * DOG_W);
  const isle = x4 + deck + 3;
  const cape = isle + Math.max(14, n * DOG_W + 6);
  const end = cape + 1 + deck + 3;
  const a = level("Tip the Scales", end, 34);
  a.ground(0, shore, D).block(bank, C, brink - bank, 1);
  a.spring(0, D).scale(2, brink + 1, C, wide, R, n > 1 ? 0 : 1);
  a.block(wall, shelf, x1 - wall, (n > 1 ? C + 1 : D) - shelf);
  if (n > 1) {
    a.L.gates.push({ x: wall + 1, y: C + 1, w: 1.5, h: 2 });
    a.plate(wall + 1, shelf, up, 0).plate(wall + 3.2, D, 1, 0, 1);
  }
  for (let i = 0; i < hops; i++) {
    const x = shore + i * 23;
    const y = D - i * rise;
    a.water(x, x + 14, y + 2.4).scale(x + 1.6, x + 7.9, y, 4.5, 3.2);
    if (i < hops - 1) a.ground(x + 14, x + 23, y - rise);
  }
  a.ground(last, x4, E).water(x4, isle, E + 2.4).ground(isle, cape, E).water(cape, end, E + 2.4);
  a.scale(x4 + 1.5, cape + 1, E, deck, R, n === 1 || crew > up ? 1 : 0);
  a.spawn(bank + 1, C).key(cape + deck, E - R - (crew - 1) * DOG_W - (n > 2 ? HANG : 2.9)).door(isle + 5, E);
  a.sign(brink - 2.5, C, "scale").sign(cape - 2.5, E, n > 2 ? "tower" : "jump");
  a.deco("lamp", bank + 1.5, C).deco("umbrella", x1 + 2.8, D).deco("buoy", shore - 2, D).deco("rowboat", last + 4, E).deco("lamp", isle + 2, E);
  return a.L;
}

function splitShift(n) {
  const G = 26;
  const U = G - 5;
  const solo = n === 1;
  const low = Math.ceil(n / 2);
  const high = Math.max(1, Math.floor(n / 2));
  const less = n > 2 ? low - 1 : 1;
  const more = n > 2 ? high + 1 : 1;
  const wide = plateWidth(Math.max(low, more));
  const roof = 19.5;
  const p1 = solo ? 24 : 21.5;
  const g1 = roof + high * DOG_W + 2.5;
  const p2 = g1 + (solo ? 7 : 2.5);
  const g2 = Math.max(p1 + wide + 1, p2 + 1);
  const g3 = Math.max(p2 + wide + 1, g2 + 1.5);
  const e1 = solo ? g2 + 5 : g3 + 3.5;
  const e2 = e1 + 17;
  const p3 = e2 + 2;
  const g4 = p3 + wide + 1;
  const t = solo ? e2 + 5 : g4 + 5;
  const p5 = t + (solo ? 9.5 : 5.5);
  const g5 = Math.max(p5 + 0.5, t + 5 + less * DOG_W);
  const c6 = g5 + 2 + less * DOG_W;
  const p6 = c6 + 11;
  const g6 = Math.max(p5 + wide, p6 + 3) + 1;
  const eave = g6 + 6;
  const end = eave + 20;
  const boat = Math.max(4, high * DOG_W + 0.5);
  const a = level("Split Shift", end, 32);
  const under = (x) => a.L.gates.push({ x, y: U + 1, w: 1.5, h: 4 });
  a.ground(0, e1, G).water(e1, e2, G + 0.75).ground(e2, end, G);
  a.plank(roof, U, e1 - roof).plank(e2, U, t - 0.5 - e2).plank(t + 3.6, U, eave - t - 3.6);
  a.spring(16, G).spring(t, G);
  a.raft(e1 + 2.5, G, 4.5, low - 1).raft(e1 + 9.5, G, 4.5, low - 1);
  a.gate(g1, U, 4);
  under(g2);
  under(g5);
  a.gate(g6, U, 4);
  a.plate(p1, G, low, 0).plate(p2, U, high, 1).plate(p5, U, more, 2).plate(p6, G, 1, 3);
  a.crate(c6, G, 3, 2, less).nap(g5 + 1.7, p6 - 5, G, c6 + 4.6);
  if (solo) a.step(20, G).step(p2 - 4, U).step(p5 - 4, U);
  else {
    a.gate(g3, U, 4);
    under(g4);
    a.plate(p3, G, low, 4).plate(p3, U, high, 5);
    a.lift(e1 + 0.5, U, boat, [[0, 0], [0, 0], [16 - boat, 0], [16 - boat, 0], [0, 0]], 7 + n * 0.4);
  }
  a.spawn(1, G).key(g6 + 3.5, U).door(end - 6, G);
  a.sign(9, G, "plate").sign(13, G, "spring").sign(g5 - 2, G, "shh");
  a.deco("lamp", 1, G).deco("umbrella", eave + 4, G).deco("sandcastle", eave + 9, G).deco("lamp", end - 1.5, G);
  return a.L;
}

function highTide(n) {
  const solo = n === 1;
  const boat = Math.max(4, Math.ceil(n / 2) * DOG_W + 1);
  const sky = helpers(n, 3);
  const f0 = 55;
  const f1 = f0 - ledge(solo ? 1 : helpers(n, 2));
  const f2 = f1 - 15;
  const f3 = f2 - (solo ? 5 : ledge(helpers(n, 2)));
  const deck = f3 - 5;
  const ax = 24.8;
  const bx = ax + boat + 2.5;
  const w = bx + boat + 0.6;
  const wet = solo ? 20 : 23 + n * 1.3;
  const late = solo ? 54 : 63 + n * 5.5;
  const a = level("High Tide", w, 60);
  a.ground(0, w, f0);
  if (solo) a.block(0, f1, 24, f0 - f1).step(30, f0);
  else {
    a.plank(5.1, f1, 18.9).spring(1.5, f0);
    a.L.gates.push({ x: 22, y: f1 + 1, w: 1.5, h: f0 - f1 - 1 });
    a.plate(17, f1, 1, 0);
  }
  a.lift(ax, f1, boat, [[0, 0], [0, 0], [0, -7.5], [0, -7.5], [0, 0]], 8 + n * 0.5);
  a.lift(bx, f2, boat, [[0, 0], [0, 0], [0, 7.5], [0, 7.5], [0, 0]], 8 + n * 0.5);
  a.plank(0, f2, bx - 0.8);
  if (solo) {
    a.block(0, f3, 9.5, 5).step(19, f2);
    a.L.crates.push({ x: 13, y: f2 - 3, w: 2, h: 3, weight: 1, home: 1 });
  } else {
    a.plank(5.1, f3, 12.9).spring(1.5, f2);
    a.L.gates.push({ x: 8, y: f3 + 1, w: 1.5, h: f2 - f3 - 1 });
    a.plate(15, f3, 1, 1);
    if (n > 3) a.plate(10.4, f3, 1, 1);
  }
  a.spring(6.6, f3).plank(10.5, deck, w - 10.5);
  a.tide([[0, 58], [wet, f0 + 0.2], [late, f2], [late + 14, deck + 2.2]]);
  a.spawn(w - 10, f0).key(29, deck - sky * DOG_W - HANG).door(w - 4, deck);
  a.sign(12, f1, "tide");
  if (n > 1) a.sign(w - 2, f0, "plate");
  if (n > 2) a.sign(24, deck, "tower");
  a.deco("lamp", 6.5, f1).deco("buoy", 8.6, f1).deco("umbrella", 13.5, deck).deco("sandcastle", 18.5, deck).deco("lamp", w - 1, deck);
  return a.L;
}

export default { id: "pier", name: "Puddle Pier", levels: [ferryRide, catNap, tipTheScales, splitShift, highTide] };
