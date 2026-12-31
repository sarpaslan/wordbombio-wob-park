import { TILE, INK, CREAM, BAYER, canvas, rect, hash, outlineBox, disc, line, stamp, inked, plain, mix } from "./core.js";
import { COLORS } from "./sprites.js";
import { SPARK, SPARK_PAL } from "./mechanics.js";

const LEAF = ["#5fb84a", "#2f7a3a", "#a6e05c"];
const VINE = ["#7fb83e", "#4c7f2c", "#bfe36a"];
const WOOD = ["#c98a4b", "#8e5a2c", "#eab878", "#5f3a20"];
const GOLD = ["#ffc53d", "#c98a1c", "#fff0a0"];
const RED = ["#e2473f", "#a92c3a", "#ff8b70"];
const STEEL = ["#98a2b6", "#6a748b", "#cfd6e2", "#454d62"];
const ROPE = ["#e9c98c", "#a4713e", "#fff0c4"];
const STONE = ["#9b9d8c", "#75786a", "#c6c8b2", "#53574c"];
const MOSS = ["#6aa83e", "#437a30", "#a0d050"];
const FLAME = ["#ff6b3d", "#ffb12e", "#fff0a0"];

const px = (t) => Math.round(t * TILE);

function leaf(g, x, y, dir, tones = LEAF) {
  const at = (dx, dy, col) => rect(g, col, dir > 0 ? x + dx : x - dx, y + dy, 1, 1);
  for (const [dx, dy] of [[0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 1], [1, 2], [2, 2]]) at(dx, dy, tones[0]);
  at(1, 0, tones[2]);
  at(2, 0, tones[2]);
  at(1, 2, tones[1]);
  at(2, 2, tones[1]);
}

export const vineInkArt = () => plain(5, 5, (g) => {
  rect(g, INK, 0, 0, 5, 5);
  for (const x of [0, 4]) for (const y of [0, 4]) g.clearRect(x, y, 1, 1);
});

export function vineBitArt(i) {
  const c = canvas(13, 7);
  const g = c.getContext("2d");
  if (i) {
    g.drawImage(inked(13, 7, (q) => {
      if (i !== 2) leaf(q, 8, i === 1 ? 2 : 3, 1);
      if (i !== 1) leaf(q, 4, i === 2 ? 2 : 1, -1);
    }), 0, 0);
  }
  rect(g, VINE[0], 5, 1, 3, 4);
  rect(g, VINE[2], 5, 1, 1, 4);
  rect(g, VINE[1], 7, 1, 1, 4);
  return c;
}

export function vineTopArt() {
  return inked(24, 13, (g) => {
    rect(g, VINE[0], 11, 4, 3, 8);
    rect(g, VINE[2], 11, 4, 1, 8);
    rect(g, VINE[1], 13, 4, 1, 8);
    for (const [x, y, rx, ry] of [[6, 4, 5, 3.4], [18, 4, 5, 3.4], [12, 4.5, 6, 4]]) disc(g, LEAF[1], x, y, rx, ry);
    rect(g, LEAF[1], 2, 1, 20, 3);
    for (const [x, y, rx, ry] of [[6, 3.4, 4, 2.4], [18, 3.4, 4, 2.4], [12, 3.6, 5, 3]]) disc(g, LEAF[0], x, y, rx, ry);
    for (const [x, y] of [[4, 2], [10, 2], [16, 2]]) rect(g, LEAF[2], x, y, 3, 1);
    leaf(g, 5, 7, -1);
    leaf(g, 18, 7, 1);
  });
}

export function vineKnotArt() {
  const c = inked(15, 10, (g) => {
    leaf(g, 4, 4, -1);
    leaf(g, 10, 5, 1);
    disc(g, VINE[1], 7.5, 5, 3.4, 4);
    disc(g, VINE[0], 7, 4.6, 2.8, 3.4);
    rect(g, VINE[2], 5, 2, 2, 2);
  });
  const g = c.getContext("2d");
  for (const [x, y] of [[5, 7], [6, 6], [7, 6], [8, 5]]) rect(g, VINE[1], x, y, 1, 1);
  return c;
}

export function ropeBitArt(i) {
  return plain(3, 3, (g) => {
    const t = i ? ["#b07c46", "#7a4f2a", "#cf9c62"] : [ROPE[0], "#b98a50", ROPE[2]];
    rect(g, t[0], 0, 0, 3, 3);
    rect(g, t[2], 0, 0, 2, 1);
    rect(g, t[1], 0, 2, 3, 1);
  });
}

export function ropeKnotArt() {
  const c = inked(9, 7, (g) => {
    rect(g, ROPE[1], 2, 4, 2, 2);
    rect(g, ROPE[0], 5, 4, 2, 2);
    disc(g, ROPE[1], 4.5, 3, 3.4, 2);
    disc(g, ROPE[0], 4.2, 2.6, 2.8, 1.6);
  });
  const g = c.getContext("2d");
  rect(g, ROPE[2], 2, 1, 3, 1);
  rect(g, ROPE[1], 4, 3, 2, 1);
  return c;
}

export function postArt(tied) {
  const c = inked(14, 23, (g) => {
    rect(g, WOOD[0], 4, 3, 6, 20);
    rect(g, WOOD[2], 4, 3, 2, 20);
    rect(g, WOOD[1], 9, 3, 1, 20);
    disc(g, WOOD[2], 7, 3, 4, 2);
    rect(g, WOOD[0], 4, 4, 7, 1);
    rect(g, WOOD[1], 3, 21, 8, 2);
  });
  const g = c.getContext("2d");
  rect(g, INK, 4, 5, 6, 1);
  rect(g, WOOD[1], 6, 14, 1, 4);
  rect(g, WOOD[1], 8, 12, 1, 3);
  if (!tied) {
    rect(g, WOOD[1], 6, 14, 1, 2);
    rect(g, INK, 5, 7, 4, 2);
    g.drawImage(inked(14, 23, (q) => {
      rect(q, STEEL[2], 4, 9, 1, 3);
      rect(q, STEEL[0], 9, 9, 1, 3);
      rect(q, STEEL[2], 5, 8, 4, 1);
      rect(q, STEEL[1], 5, 12, 4, 1);
    }), 0, 0);
    rect(g, WOOD[0], 6, 10, 2, 1);
    return c;
  }
  rect(g, INK, 2, 7, 10, 8);
  for (const y of [8, 10, 12]) {
    rect(g, ROPE[0], 3, y, 8, 2);
    rect(g, ROPE[2], 3, y, 3, 1);
    rect(g, ROPE[1], 3, y + 1, 8, 1);
  }
  rect(g, INK, 9, 13, 4, 5);
  rect(g, ROPE[0], 10, 13, 2, 4);
  rect(g, ROPE[1], 11, 14, 1, 3);
  return c;
}

const PAWMARK = ["..#.#..", "#.#.#.#", "#.....#", "..###..", ".#####.", ".#####."];

function keg(S, len, wide, dir, tones, badge) {
  const o = S / 2;
  const a = (dir * Math.PI) / 4;
  const ax = Math.sin(a);
  const ay = -Math.cos(a);
  const bx = Math.cos(a);
  const by = Math.sin(a);
  const side = -(bx * 0.6 + by * 0.8);
  const mouth = len - 2;
  const lip = wide * 0.8;
  return inked(S, S, (g) => {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x + 0.5 - o;
        const dy = y + 0.5 - o;
        const u = dx * ax + dy * ay;
        const v = dx * bx + dy * by;
        const half = wide * (1 - 0.2 * (u / len) ** 2);
        const m = Math.hypot((u - mouth) / (wide * 0.3), v / lip);
        if (m < 1) {
          rect(g, m > 0.72 ? (v * side > 0 ? GOLD[2] : GOLD[0]) : u > mouth + 0.6 ? "#4a2c34" : "#2a1a2a", x, y, 1, 1);
          continue;
        }
        if (Math.abs(v) > half || u > mouth || u < -len + 1.6 * (v / wide) ** 2) continue;
        const n = (v / half) * side;
        const k = n > 0.42 ? 2 : n < -0.42 ? 1 : 0;
        const band = (u > mouth - wide * 0.52 && u < mouth - wide * 0.26) || (u < -len * 0.5 && u > -len * 0.5 - wide * 0.26);
        const plank = Math.abs(((v / half) * 2.5 + 10.5) % 1) < 1.5 / half;
        rect(g, band ? GOLD[k] : plank ? tones[1] : tones[k], x, y, 1, 1);
      }
    }
    if (!badge) return;
    const bx0 = Math.round(o - ax * len * 0.12 - badge / 2);
    const by0 = Math.round(o - ay * len * 0.12 - badge / 2);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 7; q++) if (PAWMARK[r][q] === "#") {
      const s = badge / 7;
      rect(g, "#fff4d8", bx0 + Math.round(q * s), by0 + Math.round(r * s), Math.ceil(s), Math.ceil(s));
    }
  });
}

export const barrelArt = (dir) => keg(30, 12.6, 11.2, dir, WOOD, 7);

export function fuseTip(dir) {
  const a = (dir * Math.PI) / 4;
  const spot = (u, v) => [Math.round(23 + Math.sin(a) * u + Math.cos(a) * v), Math.round(23 - Math.cos(a) * u + Math.sin(a) * v)];
  return [spot(-13, 0), spot(-18, -1), spot(-20, 1), spot(-20, 5)];
}

export function bigBarrelArt(dir) {
  const c = canvas(46, 46);
  const g = c.getContext("2d");
  const pts = fuseTip(dir);
  g.drawImage(inked(46, 46, (q) => {
    for (let i = 0; i < pts.length - 1; i++) line(q, i === 1 ? ROPE[2] : ROPE[0], pts[i][0] - 1, pts[i][1] - 1, pts[i + 1][0] - 1, pts[i + 1][1] - 1, 2);
  }), 0, 0);
  g.drawImage(keg(46, 16, 15.4, dir, RED, 14), 0, 0);
  return c;
}

export const sparkArt = (frame) => inked(9, 9, (g) => stamp(g, SPARK[frame], SPARK_PAL, 2, 2));

const PUFFS = [[-8, -4, 5.5], [-1, -9, 6], [7, -6, 5], [10, 2, 6], [4, 9, 5], [-5, 7, 6.5], [0, 0, 7]];

export function muzzleArt(frame) {
  return plain(36, 36, (g) => {
    const o = 18;
    if (frame === 0) {
      for (const [col, k] of [[INK, 1], [FLAME[1], 0], [FLAME[2], -2.6]]) for (const [x, y, r] of PUFFS) disc(g, col, o + x * 0.62, o + y * 0.62, r * 0.8 + k);
      return;
    }
    const far = [0, 1, 1.28, 1.42][frame];
    const cut = [0, 0, 1.6, 3.4][frame];
    const list = frame > 1 ? PUFFS.slice(0, 6) : PUFFS;
    for (const [x, y, r] of list) disc(g, INK, o + x * far, o + y * far, r - cut + 1);
    for (const [x, y, r] of list) disc(g, "#c6cddb", o + x * far, o + y * far, r - cut);
    for (const [x, y, r] of list) disc(g, "#ffffff", o + x * far - 0.8, o + y * far - 1.2, Math.max(1, r - cut - 1));
  });
}

const PALM = ["..##..##..", "..##..##..", "##......##", "##..##..##", "...####...", "..######..", "..######.."];

function clump(g, x, y, w, drops) {
  rect(g, MOSS[1], x, y, w, 3);
  rect(g, MOSS[0], x, y, w, 2);
  for (let i = 0; i < w - 1; i += 3) rect(g, MOSS[2], x + i, y, 2, 1);
  for (const [dx, len] of drops) {
    rect(g, MOSS[0], x + dx, y + 2, 2, len);
    rect(g, MOSS[1], x + dx + 1, y + 2, 1, len);
    rect(g, MOSS[1], x + dx, y + 2 + len, 1, 1);
  }
}

export function idolArt(state) {
  const awake = state >= 2;
  const c = canvas(52, 60);
  const g = c.getContext("2d");
  const [mid, dark, light, deep] = STONE;
  const lit = awake ? "#ffd34d" : null;
  const slab = (x, y, w, h, r = 3) => inked(52, 60, (q) => {
    for (let i = 0; i < h; i++) {
      const cut = Math.max(0, r - i) + Math.max(0, 1 - (h - 1 - i));
      rect(q, mid, x + cut, y + i, w - cut * 2, 1);
      rect(q, light, x + cut, y + i, 2, 1);
      rect(q, dark, x + w - cut - 3, y + i, 3, 1);
    }
    rect(q, light, x + r, y, w - r * 2 - 2, 2);
    rect(q, dark, x + 2, y + h - 2, w - 4, 2);
  });
  g.drawImage(slab(1, 14, 10, 25, 3), 0, 0);
  g.drawImage(slab(41, 14, 10, 25, 3), 0, 0);
  g.drawImage(slab(8, 5, 36, 49, 5), 0, 0);
  g.drawImage(slab(3, 51, 46, 9, 1), 0, 0);
  for (const x of [5, 45]) {
    rect(g, dark, x, 20, 2, 12);
    rect(g, deep, x, 20, 1, 11);
  }
  stamp(g, PALM, { "#": lit || deep }, 21, 9);
  if (!awake) for (const [x, y] of [[23, 16], [29, 16], [21, 13], [29, 13], [23, 11], [27, 11]]) rect(g, dark, x, y, 2, 1);
  rect(g, INK, 11, 21, 30, 1);
  rect(g, light, 11, 18, 30, 1);
  rect(g, mid, 11, 19, 30, 1);
  rect(g, dark, 11, 20, 30, 1);
  rect(g, INK, 24, 18, 4, 3);
  rect(g, dark, 25, 18, 2, 3);
  for (const [x, s] of [[12, 1], [29, -1]]) {
    rect(g, INK, x, 21, 11, 11);
    if (state === 0) {
      rect(g, mid, x + 1, 22, 9, 9);
      rect(g, light, x + 1, 22, 9, 1);
      rect(g, dark, x + 1, 27, 9, 1);
      rect(g, INK, x + 1, 28, 9, 1);
      rect(g, dark, x + 1, 29, 9, 2);
      rect(g, INK, x + 2, 29, 1, 1);
      rect(g, INK, x + 5, 29, 1, 1);
      rect(g, INK, x + 8, 29, 1, 1);
      continue;
    }
    const lid = state === 1 ? 5 : state === 3 ? 6 : 0;
    rect(g, awake ? "#ff8a2b" : "#c98a3a", x + 1, 22, 9, 9);
    rect(g, awake ? "#ffd34d" : "#e6b257", x + 2, 23, 7, 7);
    if (awake) rect(g, "#fff6c0", x + 3, 24, 5, 5);
    const ex = x + 4;
    rect(g, INK, ex, 25, 3, 4);
    if (awake) rect(g, "#ff5a3d", ex + 1, 26, 1, 2);
    if (lid) {
      rect(g, mid, x + 1, 22, 9, lid);
      rect(g, light, x + 1, 22, 9, 1);
      rect(g, INK, x + 1, 22 + lid - 1, 9, 1);
    }
    if (state === 2) for (let i = 0; i < 4; i++) rect(g, i < 3 ? dark : INK, s > 0 ? x + 1 + i * 2 + 2 : x + 8 - i * 2 - 1, 22 + (s > 0 ? 0 : 0), 0, 0);
  }
  if (state === 2) {
    for (let i = 0; i < 5; i++) {
      rect(g, INK, 14 + i * 2, 21 + i - 2, 2, 2);
      rect(g, INK, 36 - i * 2, 21 + i - 2, 2, 2);
    }
    for (let i = 0; i < 4; i++) {
      rect(g, dark, 13 + i * 2 + 3, 18 + i, 2, 1);
      rect(g, dark, 36 - i * 2 - 1, 18 + i, 2, 1);
    }
  }
  const snout = inked(52, 60, (q) => {
    rect(q, light, 17, 32, 18, 13);
    rect(q, mid, 16, 34, 20, 10);
    rect(q, light, 17, 33, 16, 2);
    rect(q, dark, 32, 35, 4, 9);
  });
  g.drawImage(snout, 0, 0);
  rect(g, INK, 21, 31, 10, 5);
  rect(g, INK, 22, 36, 8, 1);
  rect(g, deep, 22, 32, 8, 3);
  rect(g, STEEL[0], 23, 32, 3, 1);
  rect(g, INK, 25, 37, 2, 3);
  if (state < 2) {
    rect(g, INK, 18, 40, 16, 1);
    rect(g, INK, 17, 39, 1, 1);
    rect(g, INK, 34, 39, 1, 1);
    for (const x of [19, 30]) {
      rect(g, INK, x - 1, 37, 5, 4);
      rect(g, CREAM, x, 38, 3, 3);
      rect(g, "#d8cba8", x + 2, 38, 1, 3);
    }
    if (state === 1) rect(g, INK, 23, 41, 6, 1);
  } else {
    rect(g, INK, 15, 39, 22, 10);
    rect(g, "#5a2030", 16, 40, 20, 8);
    if (awake) rect(g, "#ff8a2b", 19, 45, 14, 3);
    for (let i = 0; i < 4; i++) {
      rect(g, CREAM, 17 + i * 5, 40, 3, 3);
      rect(g, "#d8cba8", 19 + i * 5, 40, 1, 3);
    }
    for (const x of [17, 32]) {
      rect(g, INK, x - 1, 43, 5, 5);
      rect(g, CREAM, x, 44, 3, 4);
      rect(g, "#d8cba8", x + 2, 44, 1, 4);
    }
  }
  const crack = (list) => {
    for (const [x, y] of list) rect(g, INK, x, y, 1, 1);
    for (const [x, y] of list) rect(g, light, x + 1, y, 1, 1);
  };
  crack([[38, 7], [37, 8], [37, 9], [36, 10], [37, 11], [36, 12], [35, 13]]);
  crack([[11, 38], [12, 39], [12, 40], [13, 41], [12, 42]]);
  crack([[40, 42], [39, 43], [39, 44], [40, 45]]);
  crack([[22, 53], [23, 54], [23, 55], [22, 56]]);
  clump(g, 9, 4, 13, [[1, 4], [6, 2]]);
  clump(g, 1, 13, 7, [[1, 3], [4, 1]]);
  clump(g, 44, 13, 6, [[3, 5]]);
  clump(g, 35, 50, 12, [[2, 2], [8, 4]]);
  clump(g, 4, 50, 8, [[1, 3]]);
  return c;
}

export function idolRayArt(frame) {
  return plain(16, 40, (g) => {
    for (let y = 0; y < 40; y++) for (let x = 0; x < 16; x++) {
      const k = (y / 40) ** 1.6 * 9 + (frame ? 1 : 0);
      if (BAYER[(y % 4) * 4 + (x % 4)] < k) rect(g, y > 34 ? "#ffd34d" : "#ffb12e", x, y, 1, 1);
    }
  });
}

export function totemPadArt(lit) {
  return plain(24, 4, (g) => {
    rect(g, INK, 1, 0, 22, 4);
    rect(g, INK, 0, 1, 24, 3);
    rect(g, lit ? GOLD[0] : STONE[2], 2, 1, 20, 1);
    rect(g, lit ? GOLD[1] : STONE[0], 1, 2, 22, 1);
    for (const x of [6, 12, 18]) rect(g, lit ? GOLD[2] : STONE[1], x - 1, 2, 2, 1);
  });
}

export const SLOT_H = 11;

export function totemSignArt(n) {
  const w = 29;
  const h = 9 + n * SLOT_H + 11;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const base = h - 10;
  rect(g, INK, 10, base, 9, 10);
  rect(g, WOOD[0], 11, base, 7, 10);
  rect(g, WOOD[2], 11, base, 2, 10);
  rect(g, WOOD[1], 16, base, 2, 10);
  g.drawImage(inked(w, h, (q) => {
    for (const [s, col] of [[-1, "#3fb5a8"], [1, "#2f8f8c"]]) for (let i = 0; i < 9; i++) {
      const x = s < 0 ? 6 - Math.round(i * 0.6) : 22 + Math.round(i * 0.6);
      rect(q, col, x, 12 - i, 1, 5 + (i % 3 === 2 ? 0 : 1));
      if (i % 3 === 1) rect(q, GOLD[0], x, 12 - i, 1, 2);
    }
    rect(q, RED[0], 6, 2, 17, 6);
    rect(q, RED[2], 7, 2, 14, 1);
    rect(q, RED[1], 6, 7, 17, 1);
    rect(q, GOLD[0], 12, 1, 5, 6);
    rect(q, GOLD[2], 13, 1, 2, 2);
  }), 0, 0);
  rect(g, INK, 9, 4, 2, 2);
  rect(g, INK, 18, 4, 2, 2);
  rect(g, GOLD[1], 13, 5, 3, 2);
  outlineBox(g, 5, 8, 19, n * SLOT_H + 3, WOOD[0], INK);
  rect(g, WOOD[2], 6, 9, 1, n * SLOT_H + 1);
  rect(g, WOOD[1], 22, 9, 1, n * SLOT_H + 1);
  for (let i = 0; i < n; i++) {
    const y = 9 + i * SLOT_H;
    rect(g, INK, 7, y, 15, SLOT_H + 1);
    rect(g, "#6b4a34", 8, y + 1, 13, SLOT_H - 1);
    rect(g, "#553828", 8, y + 1, 13, 1);
  }
  return c;
}

const FACE = ["..bbbbbbb..", "eebbbbbbbee", "eebkkbkkbee", "eebkkbkkbee", "eebbbbbbbee", "eebbmkmbbee", ".ebmmkmmbe.", "..bmmpmmb..", "...bbbbb..."];

export function faceArt(color) {
  const c = canvas(11, 9);
  stamp(c.getContext("2d"), FACE, { b: color, e: mix(color, INK, 0.38), k: INK, m: mix(color, "#ffffff", 0.6), p: "#ff6a8c" }, 0, 0);
  return c;
}

export function clamArt(open) {
  const c = canvas(24, 17);
  const g = c.getContext("2d");
  const P = ["#e58fc4", "#b55c9c", "#ffd0ea"];
  const shell = (cy, up, h) => inked(24, 17, (q) => {
    for (let x = -10; x < 10; x++) {
      const k = Math.sqrt(1 - ((x + 0.5) / 10.2) ** 2);
      const rib = Math.floor((x + 10) / 4) % 2;
      const n = Math.max(1, Math.round(h * k));
      rect(q, rib ? P[0] : P[2], 12 + x, up ? cy - n : cy, 1, n);
      rect(q, P[1], 12 + x, up ? cy - 1 : cy + n - 1, 1, 1);
    }
  });
  if (open) {
    g.drawImage(shell(8, true, 7), 0, 0);
    rect(g, INK, 3, 8, 18, 4);
    rect(g, "#ff9fb8", 5, 9, 14, 3);
    rect(g, "#ffd0da", 6, 9, 9, 1);
    disc(g, INK, 12, 9, 3);
    disc(g, "#ffffff", 12, 9, 2.2);
    rect(g, "#cfe6ff", 12, 10, 2, 1);
  } else g.drawImage(shell(12, true, 5), 0, 0);
  g.drawImage(shell(11, false, 5), 0, 0);
  const ey = open ? 3 : 8;
  for (const x of [8, 14]) {
    rect(g, INK, x, ey, 2, open ? 2 : 1);
    if (!open) rect(g, INK, x - 1, ey + 1, 1, 0);
  }
  return c;
}

const GULL = [
  "................####..",
  "...............#wwww#.",
  "..............#wwkkw##",
  "..............#wwkkwoo",
  "...###########wwwwwoo#",
  "##gwwwwwwwwwwwwwwww##.",
  "#ggwwwwwwwwwwwwwww#...",
  ".#gggwwwwwwwwwwww#....",
  "..###gggggwwwwg##.....",
  ".....##########.......",
  ".......#o..#o.........",
];
const WINGS = [
  [
    "..##.........",
    ".#dd##.......",
    ".#dddl##.....",
    "..#ddlll#....",
    "..#gdlllll#..",
    "...#glllllw#.",
    "...#gglllwww#",
    "....#gglwwww#",
    ".....##gwwww#",
    ".......#####.",
  ],
  [
    ".............",
    "#####........",
    "#dddl####....",
    ".#ddlllll##..",
    "..##glllwww#.",
    "....##gglww#.",
    "......#####..",
  ],
  [
    "...########..",
    "..#gllllwww#.",
    "..#gglllwww#.",
    ".#dglllww##..",
    ".#ddllw##....",
    "#ddll##......",
    "#dd##........",
    ".##..........",
  ],
];

export function gullArt(frame) {
  const c = canvas(22, 18);
  const g = c.getContext("2d");
  const pal = { "#": INK, w: "#ffffff", g: "#b4bed2", l: "#d6dce8", d: "#59617e", k: INK, o: "#ff9a2e" };
  stamp(g, GULL, pal, 0, 6);
  const [rows, y] = [[WINGS[0], 0], [WINGS[1], 5], [WINGS[2], 9], [WINGS[1], 5]][frame];
  stamp(g, rows, pal, 2, y);
  rect(g, INK, 15, 7, 2, 1);
  rect(g, INK, 17, 8, 1, 1);
  return c;
}

const BONE = [
  ".##.......##.",
  "#lw#######ww#",
  "#wwlllllllww#",
  ".#wwwwwwwww#.",
  "#wwdddddddwd#",
  "#wd#######dd#",
  ".##.......##.",
];

export function boneArt(gold = false, frame = 0) {
  const c = canvas(13, 7);
  const g = c.getContext("2d");
  stamp(g, BONE, gold ? { "#": INK, w: GOLD[0], d: GOLD[1], l: "#ffe27a" } : { "#": INK, w: "#fff4e2", d: "#d6c3a4", l: "#ffffff" }, 0, 0);
  if (!gold || !frame) return c;
  const x0 = [0, 2, 6, 10][frame];
  for (let y = 0; y < 7; y++) for (let k = 0; k < 3; k++) {
    const x = x0 + k - Math.floor(y / 2) + 1;
    if (BONE[y][x] && BONE[y][x] !== "#" && BONE[y][x] !== ".") rect(g, k === 1 ? "#ffffff" : GOLD[2], x, y, 1, 1);
  }
  return c;
}

const SPOT = [".#.....#.", "#w#####w#", "#wwwwwww#", "#d#####d#", ".#.....#."];

export function boneSpotArt(found) {
  const c = canvas(9, 5);
  stamp(c.getContext("2d"), SPOT, found ? { "#": INK, w: "#fff4e2", d: "#d6c3a4" } : { "#": WOOD[1], w: "#6f4526", d: "#7d4f2c" }, 0, 0);
  return c;
}

export function boneBoardArt(rows) {
  const w = 47;
  const h = rows * 7 + 7;
  const c = canvas(w, h + 8);
  const g = c.getContext("2d");
  const m = w >> 1;
  rect(g, INK, m - 3, h - 1, 7, 9);
  rect(g, WOOD[0], m - 2, h, 5, 8);
  rect(g, WOOD[2], m - 2, h, 1, 8);
  rect(g, WOOD[1], m + 2, h, 1, 8);
  outlineBox(g, 0, 0, w, h, WOOD[0], INK);
  rect(g, WOOD[2], 1, 1, w - 2, 1);
  rect(g, WOOD[1], 1, h - 2, w - 2, 1);
  for (const x of [2, w - 3]) for (const y of [2, h - 3]) rect(g, WOOD[3], x, y, 1, 1);
  return c;
}

const HARE = ["#e8b982", "#b07c4c", "#ffdfb4", "#7c5230"];
export const HANDS = [[24, 9], [24, 20], [23, 30], [23, 20]];

export function skipperArt(frame) {
  const c = canvas(28, 35);
  const g = c.getContext("2d");
  const arm = (behind) => {
    const [hx, hy] = HANDS[frame];
    g.drawImage(inked(28, 35, (q) => {
      const col = behind ? HARE[1] : HARE[0];
      line(q, col, 15, 21, hx - 1, hy - 1, 3);
      if (!behind) line(q, HARE[2], 15, 21, hx - 1, hy - 1, 1);
      disc(q, behind ? HARE[1] : HARE[2], hx, hy, 2.6);
    }), 0, 0);
    rect(g, RED[behind ? 1 : 0], hx - 1, hy - 1, 2, 2);
  };
  if (frame === 3) arm(true);
  g.drawImage(inked(28, 35, (q) => {
    rect(q, RED[1], 3, 32, 18, 3);
    rect(q, RED[0], 3, 32, 18, 2);
    rect(q, RED[2], 4, 32, 14, 1);
  }), 0, 0);
  g.drawImage(inked(28, 35, (q) => {
    for (const x of [7, 13]) {
      rect(q, HARE[0], x, 28, 4, 4);
      rect(q, HARE[1], x + 3, 28, 1, 4);
    }
    rect(q, HARE[0], 6, 18, 12, 10);
    rect(q, "#4a90d8", 6, 23, 12, 6);
    rect(q, "#7ab8f4", 6, 23, 11, 1);
    rect(q, "#2f66a8", 16, 23, 2, 6);
    for (const x of [8, 14]) rect(q, "#4a90d8", x, 19, 2, 4);
  }), 0, 0);
  rect(g, GOLD[0], 8, 23, 2, 1);
  rect(g, GOLD[0], 14, 23, 2, 1);
  g.drawImage(inked(28, 35, (q) => {
    for (const [x, lean] of [[6, 0], [13, 1]]) {
      rect(q, HARE[0], x, 1 + lean, 4, 9);
      rect(q, HARE[2], x, 1 + lean, 1, 8);
      rect(q, "#ff9fb0", x + 1, 3 + lean, 2, 6);
    }
    rect(q, HARE[0], 4, 9, 15, 10);
    rect(q, HARE[0], 5, 8, 13, 12);
    rect(q, HARE[2], 5, 9, 10, 1);
    rect(q, HARE[2], 4, 10, 1, 5);
    rect(q, HARE[1], 18, 11, 1, 7);
    rect(q, HARE[1], 7, 19, 11, 1);
  }), 0, 0);
  for (const x of [8, 14]) {
    rect(g, INK, x, 11, 2, 3);
    rect(g, "#ffffff", x, 11, 1, 1);
  }
  rect(g, "#ff7a90", 11, 14, 2, 1);
  rect(g, "#ff9f8a", 5, 15, 2, 2);
  rect(g, "#ff9f8a", 17, 15, 2, 2);
  rect(g, INK, 8, 16, 1, 1);
  rect(g, INK, 15, 16, 1, 1);
  rect(g, INK, 9, 17, 6, 1);
  rect(g, INK, 10, 18, 4, 1);
  rect(g, "#ffffff", 11, 17, 2, 2);
  rect(g, HARE[1], 6, 11, 1, 1);
  if (frame !== 3) arm(false);
  return c;
}

export function skipBitArt(i) {
  return plain(3, 3, (g) => {
    const t = i ? ["#fff4d8", "#d8c4a0", "#ffffff"] : [RED[0], RED[1], RED[2]];
    rect(g, t[0], 0, 0, 3, 3);
    rect(g, t[2], 0, 0, 2, 1);
    rect(g, t[1], 0, 2, 3, 1);
  });
}

const MINI = {
  0: ["..bbb..", "ebkbkbe", "ebbbbbe", ".bbkbb.", ".b...b."],
  1: ["...bbbbbbb...", "eebbbbbbbbbee", "eebbkbbbkbbee", "eebbkbbbkbbee", "eebbbbbbbbbee", "eebbbmkmbbbee", "..bbbmmmbbb..", "..bbbbbbbbb..", "..bbb...bbb.."],
  2: ["bbbbbbbbbb.....", "bbbbbbbbebkbkbe", "bbbbbbbbebbbbbe", ".bbbbbbbbbbkbb.", ".bb......b...b."],
};

export function millArt(size, frame) {
  const c = canvas(20, 40);
  const g = c.getContext("2d");
  const T = [["#54c878", "#2f8f58", "#a8f0b4"], [RED[0], RED[1], RED[2]], ["#4aa8f0", "#2a6cb8", "#a8dcff"]][size];
  for (let x = 3; x < 17; x++) {
    const strip = Math.floor((x - 3) / 3.5);
    const sway = [0, 1, 0, -1][(frame + strip) % 4];
    const len = 25 + (strip % 2);
    for (let y = 14; y < 14 + len; y++) {
      const k = y > 30 ? sway : 0;
      const xx = Math.min(16, Math.max(3, x + k));
      const at = (x - 3) % 3.5;
      rect(g, strip % 2 ? (at < 1 ? "#ffffff" : "#fff0d0") : at < 1 ? T[2] : at > 2.4 ? T[1] : T[0], xx, y, 1, 1);
    }
  }
  rect(g, "#00000055", 3, 14, 14, 2);
  for (const x of [0, 17]) {
    rect(g, INK, x, 12, 3, 28);
    rect(g, GOLD[0], x + 1, 13, 1, 26);
    for (let y = 15; y < 39; y += 6) rect(g, GOLD[2], x + 1, y, 1, 2);
  }
  outlineBox(g, 0, 0, 20, 14, T[0], INK);
  rect(g, T[2], 1, 1, 18, 1);
  rect(g, T[1], 1, 12, 18, 1);
  rect(g, CREAM, 2, 2, 16, 10);
  for (let i = 0; i < 6; i++) {
    const on = (i + frame) % 2;
    rect(g, on ? "#fff6c0" : GOLD[1], 2 + i * 3, 0, 1, 1);
    rect(g, on ? "#fff6c0" : GOLD[1], 2 + i * 3, 13, 1, 1);
  }
  const rows = MINI[size];
  const col = COLORS[size === 0 ? 0 : size === 1 ? 5 : 1];
  const body = size === 2 ? "#e8a848" : col;
  stamp(g, rows, { b: body, e: mix(body, INK, 0.45), k: INK, m: mix(body, "#ffffff", 0.6) }, Math.floor((20 - rows[0].length) / 2) + (size === 2 ? 0 : 0), 11 - rows.length);
  return c;
}

export function snackArt(frame) {
  const B = ["#dd9a4f", "#a8662c", "#f8cd8c"];
  const bone = (g, col, dx, dy, k) => {
    for (const [x, y] of [[4.4, 8.6], [8.2, 13], [11.8, 3.6], [15.6, 8]]) disc(g, col, x + dx, y + dy, k, k);
    for (let i = 0; i <= 14; i++) disc(g, col, 6.2 + i * 0.54 + dx, 11 - i * 0.4 + dy, k * 0.68, k * 0.68);
  };
  const c = inked(20, 17, (g) => {
    bone(g, B[1], 0, 0, 3.4);
    bone(g, B[0], -0.6, -0.7, 2.8);
    for (const [x, y] of [[2, 7], [10, 1]]) rect(g, B[2], x, y, 3, 1);
    for (const [x, y] of [[1, 8], [9, 2]]) rect(g, B[2], x, y, 1, 2);
    for (const [x, y] of [[8, 7], [9, 6]]) rect(g, B[2], x, y, 2, 1);
    for (const [x, y] of [[7, 11], [10, 8], [4, 9], [15, 7], [12, 3]]) rect(g, B[1], x, y, 1, 1);
  });
  if (frame) {
    const g = c.getContext("2d");
    for (let i = 0; i < 4; i++) rect(g, "#fff4d8", 11 - i, 5 + i, 2, 1);
  }
  return c;
}

export function balloonArt() {
  const S = [[RED[0], RED[1], RED[2]], ["#fff4d8", "#dcc398", "#ffffff"]];
  const c = canvas(74, 82);
  const g = c.getContext("2d");
  const half = (y) => (y < 34 ? 35 * Math.sqrt(1 - ((34 - y - 0.5) / 33.5) ** 2) : 35 - 26 * ((y - 34) / 38) ** 1.7);
  g.drawImage(inked(74, 82, (q) => {
    for (let y = 1; y < 72; y++) {
      const h = half(y);
      if (!(h > 0)) continue;
      for (let x = Math.round(37 - h); x < Math.round(37 + h); x++) {
        const n = (x + 0.5 - 37) / h;
        const a = Math.asin(Math.max(-1, Math.min(1, n))) / Math.PI;
        const gore = Math.floor(a * 7 + 3.5);
        const t = S[gore % 2];
        const sx = (x + 0.5 - 37) / 35;
        const sy = (y - 34) / 35;
        rect(q, t[n > -0.62 && n < -0.46 && y > 11 && y < 33 && y !== 28 ? 2 : sx + sy * 0.5 > 0.52 ? 1 : 0], x, y, 1, 1);
      }
    }
  }), 0, 0);
  g.drawImage(inked(74, 82, (q) => {
    rect(q, GOLD[0], 28, 71, 18, 4);
    rect(q, GOLD[2], 28, 71, 14, 1);
    rect(q, GOLD[1], 28, 74, 18, 1);
    for (let i = 0; i < 6; i++) {
      rect(q, i % 2 ? S[0][0] : S[1][0], 28 + i * 3, 75, 3, 4);
      rect(q, i % 2 ? S[0][0] : S[1][0], 29 + i * 3, 79, 1, 1);
    }
  }), 0, 0);
  return c;
}

export function basketArt(w = 48) {
  const c = canvas(w, 12);
  const g = c.getContext("2d");
  rect(g, INK, 0, 0, w, 5);
  rect(g, INK, 2, 4, w - 4, 7);
  rect(g, INK, 3, 11, w - 6, 1);
  for (let y = 5; y < 11; y++) for (let x = 3; x < w - 3; x++) {
    const row = Math.floor((y - 5) / 2);
    const over = (Math.floor((x - 3) / 3) + row) % 2;
    rect(g, over ? ((y - 5) % 2 ? WOOD[0] : WOOD[2]) : (y - 5) % 2 ? "#75482a" : WOOD[1], x, y, 1, 1);
  }
  rect(g, GOLD[0], 1, 1, w - 2, 3);
  rect(g, GOLD[2], 1, 1, w - 2, 1);
  rect(g, GOLD[1], 1, 3, w - 2, 1);
  for (let x = 5; x < w - 4; x += 6) rect(g, GOLD[1], x, 2, 1, 2);
  g.clearRect(0, 0, 1, 1);
  g.clearRect(w - 1, 0, 1, 1);
  return c;
}

export function balloonRopeArt() {
  return plain(3, 3, (g) => {
    rect(g, INK, 0, 0, 3, 3);
    rect(g, ROPE[0], 1, 0, 1, 3);
  });
}

export function burnerArt(frame) {
  const c = canvas(16, 26);
  const g = c.getContext("2d");
  const tall = [4, 10, 15, 13][frame];
  const wide = [3, 7, 9, 10][frame];
  const lean = [0, 0, 1, -1][frame];
  const tongue = (col, w, h) => {
    for (let i = 0; i < h; i++) {
      const k = i / h;
      const ww = Math.max(1, Math.round(w * (k < 0.3 ? 0.62 + k * 1.27 : (1 - (k - 0.3) / 0.7) ** 0.75)));
      rect(g, col, Math.round(8 - ww / 2 + lean * k * k * 3), 18 - i, ww, 1);
    }
  };
  if (frame) tongue(INK, wide + 2, tall + 1);
  tongue(frame ? FLAME[0] : "#4a90d8", wide, tall);
  tongue(frame ? FLAME[1] : "#a8dcff", wide * 0.66, tall * 0.68);
  if (frame) tongue(FLAME[2], wide * 0.36, tall * 0.4);
  g.drawImage(inked(16, 26, (q) => {
    rect(q, STEEL[0], 3, 18, 10, 3);
    rect(q, STEEL[2], 3, 18, 9, 1);
    rect(q, STEEL[1], 3, 20, 10, 1);
    rect(q, STEEL[1], 6, 21, 4, 4);
    rect(q, STEEL[2], 6, 21, 1, 4);
  }), 0, 0);
  return c;
}

export function ragArt() {
  const S = [[RED[0], RED[1]], ["#fff4d8", "#dcc398"]];
  return inked(50, 28, (g) => {
    for (let x = 1; x < 49; x++) {
      const k = (x - 1) / 47;
      const top = Math.round(3 + Math.sin(k * Math.PI) * -1 + Math.sin(k * 11) * 2 + 2);
      const tooth = Math.abs(((k * 7) % 1) - 0.5) * 2;
      const len = Math.round(9 + Math.sin(k * Math.PI) * 9 + tooth * 5 + (hash(Math.floor(x / 5)) % 4));
      const t = S[Math.floor(k * 7) % 2];
      for (let y = top; y < Math.min(27, top + len); y++) {
        const hole = Math.hypot(x - 17, (y - 13) * 1.2) < 3 || Math.hypot(x - 34, (y - 10) * 1.1) < 2.4;
        if (!hole) rect(g, (x + Math.floor(y / 3)) % 7 > 4 ? t[1] : t[0], x, y, 1, 1);
      }
    }
  });
}

const BEATS = [
  ["#a4dc48", "#5f9a2a", "#e2ff9a"],
  ["#52bcf6", "#2a78c0", "#c0ecff"],
];
const DIALS = [
  [".##.", "#k##", "#kk#", ".##."],
  ["####", ".##.", ".##.", "####"],
];

export function beatArt(side, wTiles, hTiles, state) {
  const w = px(wTiles);
  const h = px(hTiles);
  const [base, dark, light] = BEATS[side];
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const marks = (pal) => {
    for (let y = 2; y + 4 <= Math.max(6, h); y += 8) for (let x = 2; x + 4 <= w; x += 8) stamp(g, DIALS[side], pal, x, y);
  };
  if (state === "off") {
    g.globalAlpha = 0.3;
    rect(g, base, 1, 1, w - 2, h - 2);
    g.globalAlpha = 1;
    for (let x = 0; x < w; x++) if ((x + 1) % 6 < 3) for (const y of [0, h - 1]) rect(g, light, x, y, 1, 1);
    for (let y = 0; y < h; y++) if ((y + 1) % 6 < 3) for (const x of [0, w - 1]) rect(g, light, x, y, 1, 1);
    g.globalAlpha = 0.6;
    marks({ "#": light });
    g.globalAlpha = 1;
    return c;
  }
  const soon = state === "soon";
  outlineBox(g, 0, 0, w, h, soon ? light : base, INK);
  rect(g, soon ? "#ffffff" : light, 1, 1, w - 2, 1);
  rect(g, soon ? base : dark, 1, h - 2, w - 2, 1);
  marks(soon ? { "#": "#ff6b3d", k: "#ffffff" } : { "#": dark, k: light });
  return c;
}

const TURN = [
  ["#5fe0f0", "#2a8fc0", "#e0ffff"],
  ["#ffcf4a", "#d9812a", "#fff8d0"],
];

export function turnGateArt(up, frame) {
  const c = canvas(16, 36);
  const g = c.getContext("2d");
  const T = TURN[up];
  const oval = (x, y, rx, ry) => Math.hypot((x + 0.5 - 8) / rx, (y + 0.5 - 18) / ry);
  g.globalAlpha = 0.24;
  for (let y = 3; y < 33; y++) for (let x = 2; x < 14; x++) if (oval(x, y, 5.6, 15.4) < 1) rect(g, T[0], x, y, 1, 1);
  g.globalAlpha = 1;
  g.drawImage(inked(16, 36, (q) => {
    for (let y = 1; y < 35; y++) for (let x = 1; x < 15; x++) {
      if (oval(x, y, 7, 17) > 1 || oval(x, y, 5, 14.8) < 1) continue;
      const a = Math.atan2((y + 0.5 - 18) / 17, (x + 0.5 - 8) / 7) / (Math.PI * 2);
      const k = (((a * 4 + frame / 4) % 1) + 1) % 1;
      rect(q, k < 0.3 ? "#ffffff" : k < 0.62 ? T[0] : T[1], x, y, 1, 1);
    }
  }), 0, 0);
  const slide = [0, 1, 2, 1][frame];
  const arrow = inked(16, 36, (q) => {
    for (let i = 0; i < 9; i++) {
      const w = i < 4 ? 2 : [8, 6, 4, 2, 0][i - 4];
      const y = up ? 22 - i - slide : 13 + i + slide;
      if (w) rect(q, i < 2 ? T[0] : "#ffffff", 8 - w / 2, y, w, 1);
    }
  });
  g.drawImage(arrow, 0, 0);
  return c;
}
