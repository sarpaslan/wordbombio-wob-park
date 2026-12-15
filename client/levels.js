export const DOG_W = 1.5;
export const DOG_H = 1.5;

export const PHYS = {
  TICK: 60,
  SPEED: 7,
  ACCEL: 80,
  AIR_ACCEL: 50,
  FRICTION: 70,
  GRAVITY: 70,
  FALL_GRAVITY: 105,
  JUMP_SPEED: 19.6,
  SPRING_SPEED: 30,
  MAX_FALL: 26,
  COYOTE: 6,
  EPS: 1 / 64,
};

function arc(speed, drop) {
  const dt = 1 / PHYS.TICK;
  let vy = -speed;
  let y = 0;
  let top = 0;
  let t = 0;
  for (; t < 600; t++) {
    vy = Math.min(PHYS.MAX_FALL, vy + (vy > 0 ? PHYS.FALL_GRAVITY : PHYS.GRAVITY) * dt);
    y += vy * dt;
    top = Math.min(top, y);
    if (vy > 0 && y >= drop) break;
  }
  return { apex: -top, ticks: t + 1 };
}

export const JUMP = arc(PHYS.JUMP_SPEED, 0).apex;
export const SPRING = arc(PHYS.SPRING_SPEED, 0).apex;
export const LEAP = (arc(PHYS.JUMP_SPEED, 0).ticks / PHYS.TICK) * PHYS.SPEED;

export const CHAPTERS = [
  { id: "meadow", name: "Sunny Meadow" },
  { id: "pier", name: "Puddle Pier" },
  { id: "night", name: "Lantern Night" },
];

export const CAUSES = ["water", "spikes", "fall", "ghost", "button", "hive", "rotten", "bell", "cat", "gate"];

export function ledge(helpers) {
  return 2 + helpers * DOG_H;
}

export function helpers(n, cap) {
  return Math.max(0, Math.min(n - 1, cap));
}

export function team(n, cap) {
  return Math.max(1, Math.min(n, cap));
}

export function ghostsFor(n) {
  return n >= 6 ? 3 : n >= 3 ? 2 : 1;
}

function level(name, chapter, w, h) {
  const L = {
    name, chapter, w, h,
    solids: [], spikes: [], water: [], crates: [], plates: [], gates: [], movers: [], springs: [],
    traps: [], naps: [], ghosts: [], treats: [], signs: [], deco: [], key: null, door: null, spawn: null, spots: [],
  };
  const api = {
    L,
    ground(x0, x1, top) {
      L.solids.push({ x: x0, y: top, w: x1 - x0, h: h - top, ground: 1 });
      return api;
    },
    block(x, y, bw, bh) {
      L.solids.push({ x, y, w: bw, h: bh });
      return api;
    },
    plank(x, y, bw) {
      L.solids.push({ x, y, w: bw, h: 1, plank: 1 });
      return api;
    },
    spikes(x, top, sw) {
      L.spikes.push({ x, y: top - 0.5, w: sw, h: 0.5 });
      return api;
    },
    water(x0, x1, top) {
      L.water.push({ x: x0, y: top, w: x1 - x0, h: h - top });
      return api;
    },
    crate(x, top, cw, ch, weight) {
      L.crates.push({ x, y: top - ch, w: cw, h: ch, weight });
      return api;
    },
    gate(x, top, gh) {
      L.gates.push({ x, y: top - gh, w: 1.5, h: gh });
      L.solids.push({ x, y: 0, w: 1.5, h: top - gh, pillar: 1 });
      return api;
    },
    plate(x, top, need, gate, group = 0) {
      L.plates.push({ x, y: top - 0.25, w: need * DOG_W + 1.5, h: 0.25, need, gate, group });
      return api;
    },
    lift(x, top, lw, path, period) {
      L.movers.push({ x, y: top, w: lw, h: 0.75, path, period });
      return api;
    },
    spring(x, top) {
      L.springs.push({ x, y: top - 0.5, w: 2, h: 0.5 });
      return api;
    },
    button(x, top, side = 1) {
      L.solids.push({ x, y: top - 0.75, w: 1.5, h: 0.75, pedestal: 1 });
      L.traps.push({ kind: "button", x: x + 0.2, y: top - 1.2, w: 1.1, h: 0.45 });
      L.signs.push({ x: side > 0 ? x + 3.5 : x - 2, y: top, kind: "dont" });
      return api;
    },
    hive(x, top) {
      L.deco.push({ kind: "tree", x, y: top });
      L.traps.push({ kind: "hive", x: x - 0.6, y: top - 3.45, w: 1.2, h: 1.25 });
      return api;
    },
    rotten(x0, x1, top) {
      L.traps.push({ kind: "rotten", x: x0, y: top, w: x1 - x0, h: 0.6 });
      return api;
    },
    bell(x, top) {
      L.traps.push({ kind: "bell", x: x - 0.6, y: top - 3.4, w: 1.2, h: 1.15, post: top });
      return api;
    },
    nap(x0, x1, top, cat) {
      L.naps.push({ x: x0, y: top, w: x1 - x0, cat });
      return api;
    },
    ghost(x, y) {
      L.ghosts.push({ x, y });
      return api;
    },
    treat(x, y) {
      L.treats.push({ x, y });
      return api;
    },
    sign(x, top, kind) {
      L.signs.push({ x, y: top, kind });
      return api;
    },
    deco(kind, x, top) {
      L.deco.push({ kind, x, y: top });
      return api;
    },
    key(x, top) {
      L.key = { x: x - 0.5, y: top - 1.5 };
      return api;
    },
    door(x, top) {
      L.door = { x, y: top - 3, w: 2, h: 3 };
      return api;
    },
    spawn(x, top) {
      L.spawn = { x, y: top };
      return api;
    },
  };
  return api;
}

function helloPark() {
  const a = level("Hello, Park", 0, 64, 30);
  a.ground(0, 17, 24).ground(17, 28, 22).water(28, 31, 26).ground(31, 43, 22).ground(43, 49, 23).ground(49, 64, 24);
  a.block(35, 19.5, 4, 1).block(40.5, 17, 2.5, 1);
  a.button(1, 24);
  a.spawn(5, 24).door(58, 24).key(37, 19.5);
  a.sign(15, 24, "jump").sign(51.5, 24, "door");
  a.treat(23, 18.5).treat(29.5, 19.5).treat(41.75, 15.5);
  a.deco("tree", 11, 24).deco("bush", 20, 22).deco("flowers", 25, 22).deco("tree", 33, 22).deco("fence", 45, 23).deco("bush", 54, 24).deco("flowers", 61, 24);
  return a.L;
}

function puppyPile(n) {
  const k = Math.max(1, helpers(n, 2));
  const H = ledge(k);
  const top = 26 - H;
  const a = level("Puppy Pile", 0, 56, 32);
  a.ground(0, 56, 26).block(30, top, 8, H);
  for (let i = 0; i < k + 1; i++) a.block(38 + i * 2.5, top + (i + 1) * (H / (k + 2)), 2.5, H - (i + 1) * (H / (k + 2)));
  if (n === 1) a.crate(20, 26, 2, DOG_H, 1);
  a.hive(14, 26);
  a.spawn(1, 26).door(8, 26).key(34, top);
  a.sign(26, 26, n === 1 ? "push" : "tower");
  a.treat(36.5, top - 1.5).treat(33, top - 4.25).treat(52, 24.5);
  a.deco("flowers", 11, 26).deco("bush", 23, 26).deco("tree", 49, 26).deco("flowers", 54, 26);
  return a.L;
}

function heavyLifting(n) {
  const two = n > 4;
  const w1 = two ? Math.ceil(n / 2) : n;
  const end = two ? 88 : 70;
  const a = level("Heavy Lifting", 0, end, 32);
  const G = 24;
  a.ground(0, 26, G).ground(26, 32, G + 3).ground(32, 46, G);
  a.spikes(26, G + 3, 6).crate(15, G, 6, 3, w1);
  if (two) {
    a.ground(46, 52, G + 3).ground(52, end, G).spikes(46, G + 3, 6).crate(36.5, G, 6, 3, w1);
    a.key(60, G).door(78, G);
  } else {
    a.ground(46, end, G).key(40, G).door(60, G);
  }
  a.button(end - 3, G, -1);
  a.spawn(1, G);
  a.sign(11, G, "team");
  a.treat(29, G - 4.5).treat(two ? 49 : 44, G - 4.5).treat(two ? 70 : 54, G - 3);
  a.block(two ? 68.5 : 52.5, G - 2.25, 3, 0.75);
  a.deco("tree", 7, G).deco("bush", 21, G).deco("fence", 33, G).deco("flowers", 42, G).deco("tree", end - 8, G);
  return a.L;
}

function holdTheGate(n) {
  const need = Math.max(1, n - 1);
  const a = level("Hold the Gate", 0, 70, 30);
  const G = 24;
  const gx = 19 + need * DOG_W + 2;
  const px = gx - 0.5 - (need * DOG_W + 1.5);
  a.ground(0, gx + 6, G).gate(gx, G, 6);
  a.plate(px, G, need, 0);
  if (n === 1) a.crate(px - 5, G, 2, DOG_H, 1);
  const s = gx + 6;
  a.ground(s, s + 3, G).ground(s + 3, s + 7, G + 2).spikes(s + 3, G + 2, 4).ground(s + 7, s + 12, G).block(s + 13, G - 2.5, 3, 1).ground(s + 12, 70, G);
  a.key(Math.min(66, s + 20), G);
  a.spawn(4, G).door(1, G);
  a.sign(px - 2.5, G, "plate");
  a.treat(s + 5, G - 1).treat(s + 14.5, G - 4.5).treat(gx - 2, G - 4.5);
  a.deco("bush", 13, G).deco("tree", s + 9, G).deco("flowers", s + 17, G).deco("fence", 67, G);
  return a.L;
}

function ferryRide() {
  const a = level("Ferry Ride", 1, 80, 30);
  const G = 22;
  a.ground(0, 14, G).water(14, 30, G + 3).ground(30, 41, G).water(41, 59, G + 3).ground(59, 80, G);
  a.lift(14.5, G, 5, [[0, 0], [0, 0], [10.5, 0], [10.5, 0], [0, 0]], 9);
  a.lift(41.5, G, 5, [[0, 0], [0, 0], [12.5, 0], [12.5, 0], [0, 0]], 10);
  a.block(31, G - 1.75, 3, 1.75);
  a.nap(35, 41, G, 38.5);
  a.spawn(1, G).key(32.5, G - 1.75).door(72, G);
  a.sign(11, G, "ride").sign(34.5, G, "shh");
  a.treat(22, G - 4).treat(50, G - 4).treat(77, G - 1.5);
  a.deco("lamp", 7, G).deco("crates", 9.5, G).deco("crates", 62, G).deco("lamp", 66, G);
  return a.L;
}

function catNap(n) {
  const a = level("Shh, Cat Nap", 1, 86, 38);
  const G = 30;
  a.ground(0, 14, G).water(14, 20, G + 3).ground(20, 56, G);
  a.rotten(14, 20, G);
  a.spring(8, G).plank(12, G - 5.5, 10);
  a.crate(28, G, 6, 3, team(n, 3));
  a.nap(26, 56, G, 41);
  a.ground(56, 62, G + 3).spikes(56, G + 3, 6).ground(62, 86, G);
  a.spring(65, G).block(69, G - 5.5, 6, 1);
  a.spawn(0, G).key(72, G - 5.5).door(80, G);
  a.sign(5, G, "spring").sign(24, G, "shh");
  a.treat(9, G - 8.5).treat(40, G - 3.6).treat(72, G - 8);
  a.deco("lamp", 1.5, G).deco("crates", 22, G).deco("lamp", 63.5, G).deco("crates", 77, G).deco("lamp", 84, G);
  return a.L;
}

function liftTower(n) {
  const k = helpers(n, 2);
  const a = level("Up We Go", 1, 54, 44);
  const G = 38;
  const lift = 16;
  const top = G - lift - ledge(k);
  a.ground(0, 24, G).ground(24, 30, G + 2).ground(30, 54, G);
  a.lift(24, G, 6, [[0, 0], [0, 0], [0, -lift], [0, -lift], [0, 0]], 11);
  a.block(30, top, 10, G - top - 9).block(40, top + 2, 6, 1);
  a.hive(16, G);
  a.spawn(1, G).door(10, G).key(35, top);
  a.sign(21, G, n === 1 ? "ride" : "tower");
  a.treat(27, G - lift - 4).treat(43, top + 0.5).treat(48, G - 1.5);
  a.deco("lamp", 6, G).deco("crates", 20, G).deco("lamp", 49, G);
  return a.L;
}

function twoSwitches(n) {
  const holders = n - 1;
  const na = Math.max(1, Math.ceil(holders / 2));
  const nb = Math.max(1, holders - Math.ceil(holders / 2));
  const G = 24;
  const wa = na * DOG_W + 1.5;
  const wb = nb * DOG_W + 1.5;
  const pa = 15;
  const pb = pa + wa + 6;
  const gx = pb + wb + 0.5;
  const k = gx + 1.5;
  const w = k + 30;
  const a = level("Two Switches", 1, w, 32);
  a.ground(0, k + 5, G).water(k + 5, k + 8, G + 3).ground(k + 8, k + 14, G).water(k + 14, k + 17, G + 3).ground(k + 17, w, G);
  a.gate(gx, G, 6);
  a.plate(pa, G, na, 0).plate(pb, G, nb, 0);
  if (holders < 1) a.crate(pa - 3.5, G, 2, DOG_H, 1);
  if (holders < 2) a.crate(pb - 3.5, G, 2, DOG_H, 1);
  a.block(k + 10, G - 2.5, 2.5, 1);
  a.spawn(5, G).door(1, G).key(k + 25, G);
  a.sign(pa - 1.5, G, "plate");
  a.treat(pb - 2.5, G - 4.5).treat(k + 11.25, G - 5.5).treat(k + 15.5, G - 4);
  a.deco("lamp", 10, G).deco("crates", pb - 3.5, G).deco("lamp", k + 21, G).deco("crates", w - 3, G);
  return a.L;
}

function nightBridge(n) {
  const w1 = team(n, 4);
  const a = level("Night Bridge", 2, 96, 34);
  const G = 26;
  a.ground(0, 34, G).ground(34, 40, G + 3).spikes(34, G + 3, 6).ground(40, 60, G);
  a.ground(60, 66, G + 3).spikes(60, G + 3, 6).ground(66, 96, G);
  a.crate(22, G, 6, 3, w1).crate(47, G, 6, 3, w1);
  a.block(71, G - 2.5, 3, 1).spikes(75, G, 3).block(78, G - 2.5, 4, 1);
  a.bell(94, G);
  a.spawn(10, G).key(80, G - 2.5).door(88, G);
  a.ghost(1, G - 9);
  if (ghostsFor(n) > 1) a.ghost(95, G - 12);
  a.sign(19, G, "team").sign(8, G, "look");
  a.treat(37, G - 4.5).treat(63, G - 4.5).treat(76.5, G - 5);
  a.deco("lantern", 6, G).deco("bush", 30, G).deco("lantern", 44, G).deco("tree", 55, G).deco("lantern", 68, G).deco("bush", 85, G);
  return a.L;
}

function dontLookAway(n) {
  const k = Math.max(1, helpers(n, 3));
  const H = ledge(k);
  const a = level("Don't Look Away", 2, 74, 36);
  const G = 30;
  const top = G - H;
  a.ground(0, 74, G).block(40, top, 8, H);
  if (n === 1) a.crate(34, G, 2, DOG_H, 1);
  a.spawn(18, G).door(28, G).key(44, top);
  const count = ghostsFor(n);
  a.ghost(1, G - 8);
  if (count > 1) a.ghost(73, G - 8);
  if (count > 2) a.ghost(36, 2);
  a.sign(16, G, "look").sign(37, G, n === 1 ? "push" : "tower");
  a.treat(41, top - 1.5).treat(47, top - 4.25).treat(60, G - 3.5);
  a.block(58.5, G - 2.25, 3, 0.75);
  a.deco("lantern", 10, G).deco("tree", 6, G).deco("lantern", 33, G).deco("lantern", 53, G).deco("tree", 66, G);
  return a.L;
}

function towerOfBarks(n) {
  const k = Math.max(1, helpers(n, 4));
  const H = ledge(k);
  const a = level("Tower of Barks", 2, 60, 38);
  const G = 32;
  const top = G - H;
  a.ground(0, 60, G).block(32, top, 10, H);
  for (let i = 0; i < k + 1; i++) a.block(42 + i * 2.5, top + (i + 1) * (H / (k + 2)), 2.5, H - (i + 1) * (H / (k + 2)));
  if (n === 1) a.crate(22, G, 2, DOG_H, 1);
  a.bell(2, G);
  a.spawn(5, G).door(12, G).key(37, top);
  a.ghost(58, 3);
  if (ghostsFor(n) > 2) a.ghost(58, G - 4);
  a.sign(26, G, n === 1 ? "push" : "tower");
  a.treat(35, top - 3.75).treat(40.5, top - 1.5).treat(57, G - 1.5);
  a.deco("lantern", 7, G).deco("tree", 18, G).deco("lantern", 28, G).deco("lantern", 54, G);
  return a.L;
}

function grandParade(n) {
  const w1 = team(n, 4);
  const need = Math.max(1, n - 1);
  const G = 30;
  const U = G - 5;
  const gx = 78 + need * DOG_W + 2;
  const px = gx - 0.5 - (need * DOG_W + 1.5);
  const e = gx + 24;
  const a = level("Grand Parade", 2, e + 30, 40);
  a.ground(0, 24, G).ground(24, 30, G + 3).spikes(24, G + 3, 6).ground(30, 46, G).crate(12, G, 6, 3, w1);
  a.water(46, 62, G + 3).lift(46.5, G, 5, [[0, 0], [0, 0], [10, 0], [10, 0], [0, 0]], 8).ground(62, 68, G);
  a.spring(64, G).ground(68, e, U);
  a.plate(px, U, need, 0).gate(gx, U, 6);
  if (n === 1) a.crate(px - 4, U, 2, DOG_H, 1);
  a.block(gx + 1.5, U - 1, 1, 1).plate(gx + 2.5, U, 1, 0, 1).crate(gx + 7, U, 2, DOG_H, 1);
  a.nap(gx + 10, e, U, gx + 16);
  a.ground(e, e + 4, U + 2).ground(e + 4, e + 30, G);
  a.bell(e + 27, G);
  a.key(gx + 20, U).door(e + 20, G);
  a.spawn(1, G);
  a.ghost(1, G - 14);
  if (ghostsFor(n) > 1) a.ghost(e + 28, G - 14);
  a.treat(27, G - 4.5).treat(54, G - 5).treat(gx + 15, U - 3.6);
  a.sign(8, G, "team").sign(px - 2, U, "plate").sign(gx + 11, U, "shh");
  a.deco("lantern", 5, G).deco("tree", 36, G).deco("lantern", 42, G).deco("lantern", 70, U).deco("tree", e + 8, G).deco("lantern", e + 14, G);
  return a.L;
}

const BUILDERS = [helloPark, puppyPile, heavyLifting, holdTheGate, ferryRide, catNap, liftTower, twoSwitches, nightBridge, dontLookAway, towerOfBarks, grandParade];

export const PER_CHAPTER = 4;
export const LEVEL_COUNT = BUILDERS.length;

function overlaps(ax, ay, aw, ah, b) {
  return ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y;
}

function standSpots(L) {
  const sp = L.spawn;
  let x0 = sp.x;
  let x1 = sp.x;
  for (let grew = true; grew; ) {
    grew = false;
    for (const s of L.solids) {
      if (Math.abs(s.y - sp.y) > 0.01) continue;
      if (s.x < x0 && s.x + s.w >= x0 - 0.01) {
        x0 = s.x;
        grew = true;
      }
      if (s.x + s.w > x1 && s.x <= x1 + 0.01) {
        x1 = s.x + s.w;
        grew = true;
      }
    }
  }
  const blockers = [...L.solids, ...L.gates, ...L.traps, ...L.crates, ...L.springs, ...L.plates];
  const free = (x) =>
    x - DOG_W / 2 >= Math.max(0, x0) &&
    x + DOG_W / 2 <= Math.min(L.w, x1) &&
    !blockers.some((b) => overlaps(x - DOG_W / 2 - 0.1, sp.y - DOG_H - 0.4, DOG_W + 0.2, DOG_H + 0.39, b)) &&
    !L.traps.some((t) => overlaps(x - DOG_W / 2 - 1, sp.y - 6, DOG_W + 2, 6, t)) &&
    !L.naps.some((z) => x + DOG_W / 2 > z.x && x - DOG_W / 2 < z.x + z.w && Math.abs(z.y - sp.y) < 3);
  const base = sp.x + 3;
  const row = [];
  const step = DOG_W + 0.2;
  let right = free(base);
  let left = right;
  if (right) row.push(base);
  for (let i = 1; i < 40 && row.length < 8 && (left || right); i++) {
    if (right) {
      right = free(base + i * step);
      if (right) row.push(base + i * step);
    }
    if (left && row.length < 8) {
      left = free(base - i * step);
      if (left) row.push(base - i * step);
    }
  }
  if (!row.length) row.push(base);
  const out = [];
  for (let s = 0; s < 8; s++) out.push({ x: row[s % row.length], y: sp.y - Math.floor(s / row.length) * (DOG_H + 0.5) });
  return out;
}

export function buildLevel(index, players) {
  const n = Math.max(1, Math.min(8, players | 0));
  const L = BUILDERS[index](n);
  L.index = index;
  L.players = n;
  L.stage = `${L.chapter + 1}-${(index % PER_CHAPTER) + 1}`;
  L.spots = standSpots(L);
  return L;
}
