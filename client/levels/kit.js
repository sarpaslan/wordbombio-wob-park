export const DOG_W = 1.5;
export const DOG_H = 1.5;
export const SIZES = [{ half: 0.75, tall: 1.5 }, { half: 1.5, tall: 3 }, { half: 2.25, tall: 1.5 }];
export const NORMAL = 0;
export const GIANT = 1;
export const LONG = 2;

export const PHYS = {
  TICK: 60,
  SPEED: 7,
  ACCEL: 80,
  AIR_ACCEL: 50,
  FRICTION: 70,
  ICE_ACCEL: 11,
  ICE_FRICTION: 5,
  GRAVITY: 70,
  FALL_GRAVITY: 105,
  JUMP_SPEED: 19.6,
  SPRING_SPEED: 30,
  MAX_FALL: 26,
  COYOTE: 6,
  EPS: 1 / 64,
};

export const PUSH = { SPEED: 3.4, BONUS: 0.5, ACCEL: 9, BRAKE: 16, ICE_BRAKE: 1.4, HEAVE: 14, TEETER: 12, GIANT: 4 };
export const BOMB = { FUSE: 6, HOLD: 40, LATE: 40, PLANT: 1.6, BLAST: 3.4, BACK: 2 };
export const FROST = { TAPS: 5, WARM: 45, MERCY: 12, ICE: 1.2, SNOW: 5, HEAD: 30, WATER: 0.7, DRAFT: 0.9, LIFT: 60, CALM: 15, WARN: 0.5 };
export const LIGHT = 5;
export const POUNCE = 45;
export const VINE = { KNOT: 1.5, HOLD: 1.4, REACH: 1.15, HIGH: 1.6, LOW: 1.2, LEAP: 15.5, WAIT: 18, MOST: 4 };
export const BARREL = { R: 1.5, SPEED: 24, FAR: 11, SOON: 45, NEXT: 5 };
export const STONE = { TICKS: 55, MERCY: 9, WARN: 0.6 };
export const BUBBLE = { R: 1.2, RISE: 2.6, WEIGHT: 1.15, DRIFT: 4.2, LIFE: 600, START: 1, SWAY: 3 };
export const SKIP = { FIRST: 1.6, LAST: 0.95, FASTER: 0.09, READY: 90, AGAIN: 75, STUN: 55, LATE: 24 };
export const BALLOON = { SIDE: 3.6, RISE: 2.6, SINK: 1.7, PULL: 2.2, BURNER: 1.1, BACK: 150, HIGH: 9 };

function arc(speed, drop, grav) {
  const dt = 1 / PHYS.TICK;
  let vy = -speed;
  let y = 0;
  let top = 0;
  let t = 0;
  for (; t < 1200; t++) {
    vy = Math.min(PHYS.MAX_FALL, vy + (vy > 0 ? PHYS.FALL_GRAVITY : PHYS.GRAVITY) * grav * dt);
    y += vy * dt;
    top = Math.min(top, y);
    if (vy > 0 && y >= drop) break;
  }
  return { apex: -top, ticks: t + 1 };
}

export const jumpHeight = (grav = 1) => arc(PHYS.JUMP_SPEED, 0, grav).apex;
export const jumpReach = (grav = 1, drop = 0) => (arc(PHYS.JUMP_SPEED, drop, grav).ticks / PHYS.TICK) * PHYS.SPEED;
export const JUMP = jumpHeight();
export const SPRING = arc(PHYS.SPRING_SPEED, 0, 1).apex;
export const LEAP = jumpReach();

export const CAUSES = ["water", "spikes", "fall", "ghost", "button", "hive", "rotten", "bell", "cat", "gate", "bomb", "stomp", "saw", "ball"];

export const SHY = 0;
export const GRUMPY = 1;
export const MOTH = 2;
export const ECHO = 3;
export const BIG = 4;

export const ledge = (helpers) => 2 + helpers * DOG_H;
export const helpers = (n, cap) => Math.max(0, Math.min(n - 1, cap));
export const team = (n, cap) => Math.max(1, Math.min(n, cap));
export const plateWidth = (need) => need * DOG_W + 1.5;

export function level(name, w, h) {
  const L = {
    name, w, h, chapter: 0, grav: 1, dark: 0, chase: null, lantern: null, song: null, rail: 0, out: 0, hunter: null,
    solids: [], spikes: [], water: [], crates: [], plates: [], gates: [], movers: [], springs: [], traps: [], naps: [], ghosts: [],
    scales: [], rafts: [], crumbs: [], winds: [], frosts: [], stomps: [], saws: [], bombs: [], walls: [], words: [], portals: [], lamps: [],
    notes: [], tiles: [], drums: [], bursts: [], slams: [], shoves: [], steps: [], pipes: [], cars: [], tunnels: [], backs: [], rides: [], mirrors: [], line: [], way: [],
    vines: [], barrels: [], idols: [], totems: [], vents: [], gulls: [], bones: [], skips: [], curtains: [], turns: [], posts: [], wheels: [],
    rope: null, beat: null, hic: null, snack: null, balloon: null,
    signs: [], deco: [], key: null, door: null, spawn: null, spots: [],
  };
  const add = (list, item) => {
    L[list].push(item);
    return api;
  };
  const api = {
    L,
    ground: (x0, x1, top, flags) => add("solids", { x: x0, y: top, w: x1 - x0, h: h - top, ground: 1, ...flags }),
    block: (x, y, bw, bh, flags) => add("solids", { x, y, w: bw, h: bh, ...flags }),
    plank: (x, y, bw, flags) => add("solids", { x, y, w: bw, h: 1, plank: 1, ...flags }),
    belt: (x, y, bw, speed) => add("solids", { x, y, w: bw, h: 1, belt: speed }),
    flip: (x, y, bw, side, bh = 1) => add("solids", { x, y, w: bw, h: bh, flip: side }),
    paint: (x, y, bw, side, bh = 1) => add("solids", { x, y, w: bw, h: bh, team: side }),
    spikes: (x, top, sw) => add("spikes", { x, y: top - 0.5, w: sw, h: 0.5 }),
    water: (x0, x1, top, deep = h - top) => add("water", { x: x0, y: top, w: x1 - x0, h: deep }),
    crate: (x, top, cw, ch, weight) => add("crates", { x, y: top - ch, w: cw, h: ch, weight }),
    step: (x, top) => add("crates", { x, y: top - DOG_H, w: 2, h: DOG_H, weight: 1, home: 1 }),
    gate(x, top, gh) {
      L.gates.push({ x, y: top - gh, w: 1.5, h: gh });
      L.solids.push({ x, y: 0, w: 1.5, h: top - gh, pillar: 1 });
      return api;
    },
    plate: (x, top, need, gate, group = 0) => add("plates", { x, y: top - 0.25, w: plateWidth(need), h: 0.25, need, gate, group }),
    lift: (x, top, lw, path, period) => add("movers", { x, y: top, w: lw, h: 0.75, path, period }),
    wheel: (x, y, from, n) => add("wheels", { x, y, from, n }),
    spring: (x, top) => add("springs", { x, y: top - 0.5, w: 2, h: 0.5 }),
    scale: (ax, bx, y, sw, reach, bias = 0) => add("scales", { a: { x: ax, w: sw }, b: { x: bx, w: sw }, y, h: 0.75, reach, bias }),
    raft: (x, y, rw, hold, sink = 2.5) => add("rafts", { x, y, w: rw, h: 0.75, hold, sink }),
    crumb: (x, y, cw = 2, ch = 1) => add("crumbs", { x, y, w: cw, h: ch }),
    wind: (x, y, ww, wh, vx, vy, period = 0, on = 0, at = 0) => add("winds", { x, y, w: ww, h: wh, vx, vy, period, on, at }),
    frost: (x, top, fw, fh, period = 0, on = 0, at = 0) => add("frosts", { x, y: top - fh, w: fw, h: fh, period, on, at }),
    stomp: (x, y, sw, sh, drop, period, at = 0) => add("stomps", { x, y, w: sw, h: sh, drop, period, at }),
    saw: (x, y, r, path, period, at = 0) => add("saws", { x, y, r, path, period, at }),
    bomb: (x, top, fuse = BOMB.FUSE) => add("bombs", { x, y: top, fuse }),
    wall: (x, top, ww, wh) => add("walls", { x, y: top - wh, w: ww, h: wh }),
    word: (text, gate, blocks) => add("words", { text, gate, blocks: blocks.map(([x, y], i) => ({ x, y, w: 2, h: 2, ch: text[i] })) }),
    portals(ax, atop, bx, btop, ph = 3) {
      const i = L.portals.length;
      L.portals.push({ x: ax, y: atop - ph, w: 1.5, h: ph, to: i + 1 }, { x: bx, y: btop - ph, w: 1.5, h: ph, to: i });
      return api;
    },
    lamp: (x, top, r = 6) => add("lamps", { x, y: top, r }),
    lantern(x, top) {
      L.lantern = { x, y: top };
      L.dark = 1;
      return api;
    },
    tide(points) {
      L.chase = { kind: "tide", points };
      return api;
    },
    roll(kind, r, points) {
      L.chase = { kind, r, points };
      return api;
    },
    set(values) {
      Object.assign(L, values);
      return api;
    },
    button(x, top, side = 1) {
      L.solids.push({ x, y: top - 0.75, w: 1.5, h: 0.75, pedestal: 1 });
      L.traps.push({ kind: "button", x: x + 0.2, y: top - 1.2, w: 1.1, h: 0.45 });
      L.signs.push({ x: side > 0 ? x + 4 : x - 3, y: top, kind: "dont" });
      return api;
    },
    hive(x, top) {
      L.deco.push({ kind: "tree", x, y: top });
      L.traps.push({ kind: "hive", x: x - 0.6, y: top - 3.45, w: 1.2, h: 1.25 });
      return api;
    },
    rotten: (x0, x1, top) => add("traps", { kind: "rotten", x: x0, y: top, w: x1 - x0, h: 0.6 }),
    bell: (x, top) => add("traps", { kind: "bell", x: x - 0.6, y: top - 3.4, w: 1.2, h: 1.15, post: top }),
    nap: (x0, x1, top, cat) => add("naps", { x: x0, y: top, w: x1 - x0, cat }),
    ghost: (x, y, g = SHY, more) => add("ghosts", { x, y, g, ...more }),
    sign: (x, top, kind) => add("signs", { x, y: top, kind }),
    deco: (kind, x, top) => add("deco", { kind, x, y: top }),
    rope(len = 6) {
      L.rope = { len };
      return api;
    },
    post: (x, top) => add("posts", { x, y: top }),
    vine: (x, y, len, amp = 0.8, period = 3, at = 0) => add("vines", { x, y, len, amp, period, at }),
    barrel: (x, y, { dir = 0, turn = 0, period = 4, at = 0, need = 1, auto = 0, path = null, trip = 0, far = BARREL.FAR } = {}) =>
      add("barrels", { x, y, dir, turn, period, at, need, auto, far, lane: path ? { x, y, path, period: trip, at: 0 } : null }),
    idol: (x, top, x0, x1, period = 5, on = 2, at = 0, back = x0 - 2) => add("idols", { x, y: top, x0, x1, period, on, at, back }),
    totem: (x, top, order, gate) => add("totems", { x, y: top, order, gate }),
    bubbles: (x, y, top, period = 4, at = 0, sway = 0) => add("vents", { x, y, top, period, at, sway }),
    gull: (x, y, path, period, at = 0) => add("gulls", { x, y, path, period, at }),
    bone: (x, top, gate = -1) => add("bones", { x, y: top - 0.6, gate }),
    skip: (x0, x1, top, need, gate) => add("skips", { x0, x1, y: top, need, gate }),
    curtain: (x, top, ch, size) => add("curtains", { x, y: top - ch, h: ch, size }),
    snack(x, top) {
      L.snack = { x, y: top };
      return api;
    },
    balloon(x, y, bw = 6) {
      L.balloon = { x, y, w: bw };
      return api;
    },
    beat(x, y, bw, side, bh = 1) {
      L.beat ??= { period: 2.4 };
      L.solids.push({ x, y, w: bw, h: bh, beat: side });
      return api;
    },
    honey: (x, y, bw, bh = 1) => add("solids", { x, y, w: bw, h: bh, honey: 1 }),
    hiccup(period = 3) {
      L.hic = { period };
      return api;
    },
    turn: (x, y, tw, th, up) => add("turns", { x, y, w: tw, h: th, up }),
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

function overlaps(ax, ay, aw, ah, b) {
  return ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y;
}

export const golden = (L) => L.bones.flatMap((b, i) => (b.gate < 0 ? [i] : []));

export function standSpots(L) {
  const sp = L.spawn;
  let x0 = sp.x;
  let x1 = sp.x;
  for (let grew = true; grew; ) {
    grew = false;
    for (const s of L.solids) {
      if (Math.abs(s.y - sp.y) > 0.01 || s.team !== undefined || s.flip !== undefined || s.beat !== undefined) continue;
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
  const blockers = [...L.solids, ...L.gates, ...L.traps, ...L.crates, ...L.springs, ...L.plates, ...L.walls, ...L.portals];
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
