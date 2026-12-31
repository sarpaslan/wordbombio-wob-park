import { INK, BAYER, canvas, rect, blob, hash, disc, line, inked, paw } from "./core.js";
import { wrap } from "./scene.js";
import { humps } from "./worlds.js";

export function haze(g, W, y, h, H, color) {
  for (let i = 0; i < h; i++) for (let k = 0; k < 4; k++) if (BAYER[(i % 4) * 4 + k] < ((i + 0.5) / h) * 16) for (let x = k; x < W; x += 4) rect(g, color, x, y + i, 1, 1);
  rect(g, color, 0, y + h, W, H - y - h);
}

export function karst(g, cx, top, w, H, tones, seed) {
  const [rock, shade, lit, leaf, bright] = tones;
  for (let y = 0; y < H - top; y++) {
    const dome = y < w * 0.35 ? Math.sqrt(1 - (1 - y / (w * 0.35)) ** 2) : 1;
    const half = Math.max(1, Math.round((w / 2) * dome * (0.84 + (0.3 * y) / (H - top)) + (hash(seed + (y >> 3)) % 3) - 1));
    rect(g, rock, cx - half, top + y, half * 2, 1);
    rect(g, shade, cx + Math.round(half * 0.35), top + y, half - Math.round(half * 0.35), 1);
    rect(g, lit, cx - half, top + y, 2, 1);
  }
  for (let i = 0; i < 3; i++) {
    const s = hash(seed * 7 + i);
    rect(g, shade, cx - Math.round(w * 0.3) + (s % Math.max(1, Math.round(w * 0.3))), top + Math.round(w * 0.5) + i * 13 + (s % 5), 2, 7);
  }
  const n = Math.max(2, Math.round(w / 9));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5;
    const x = Math.round(cx + u * w * 0.86);
    const y = Math.round(top + 3 + u * u * w * 0.62);
    blob(g, leaf, x, y, 6, 4);
    blob(g, bright, x - 1, y - 2, 4, 1);
  }
}

export function waterfall(g, x, y, w, h, tones) {
  rect(g, tones[1], x, y, w, h);
  rect(g, tones[0], x, y, Math.max(1, w - 2), h);
  for (let i = 0; i < h; i += 5) rect(g, tones[1], x + 1 + (hash(x + i) % Math.max(1, w - 2)), y + i, 1, 3);
  for (const [dx, r] of [[-3, 3], [2, 4], [w, 3]]) blob(g, tones[0], x + dx, y + h, r + 1, r - 1);
}

export function pyramid(g, cx, base, tones, k = 1) {
  const [wall, shade, lit, leaf, dark] = tones;
  const tiers = 5;
  const hh = Math.round(7 * k);
  for (let i = 0; i < tiers; i++) {
    const w = Math.round((92 - i * 14) * k);
    const y = base - (i + 1) * hh;
    rect(g, wall, cx - (w >> 1), y, w, hh);
    rect(g, shade, cx + Math.round(w * 0.28), y, (w >> 1) - Math.round(w * 0.28), hh);
    rect(g, lit, cx - (w >> 1) - 1, y, w + 2, 1);
    rect(g, shade, cx - (w >> 1), y + 1, w, 1);
  }
  const top = base - tiers * hh;
  const s = Math.round(20 * k);
  const t = Math.round(12 * k);
  rect(g, wall, cx - (s >> 1), top - t, s, t);
  rect(g, shade, cx + (s >> 2), top - t, s >> 2, t);
  rect(g, lit, cx - (s >> 1) - 2, top - t - 2, s + 4, 2);
  rect(g, lit, cx - (s >> 2), top - t - 5, s >> 1, 3);
  rect(g, dark, cx - 2, top - t + 3, 5, t - 3);
  const st = Math.round(7 * k);
  for (let y = top; y < base; y++) rect(g, y % 2 ? lit : wall, cx - st, y, st * 2, 1);
  for (const x of [cx - st - 2, cx + st]) rect(g, shade, x, top, 2, base - top);
  for (const [x, y, r] of [[-40, 7, 6], [-31, 13, 4], [34, 10, 6], [24, 22, 5], [-22, 28, 4]]) {
    blob(g, leaf, Math.round(cx + x * k), Math.round(base - y * k), r, Math.max(2, r - 3));
    rect(g, leaf, Math.round(cx + x * k) - 1, Math.round(base - y * k), 1, 6);
    rect(g, leaf, Math.round(cx + x * k) + 2, Math.round(base - y * k), 1, 4);
  }
}

export function giantTree(g, x, base, h, tones, seed, k = 1) {
  const [bark, dark, light, leaf, deep, bright] = tones;
  const top = base - h;
  const at = (v) => Math.round(v * k);
  for (let y = at(4); y < h; y++) {
    const u = y / h;
    const half = Math.max(2, at(6 + 2 * u + 13 * Math.max(0, (u - 0.7) / 0.3) ** 2.4));
    rect(g, bark, x - half, top + y, half * 2, 1);
    rect(g, dark, x + Math.round(half * 0.35), top + y, half - Math.round(half * 0.35), 1);
    rect(g, light, x - half + 1, top + y, Math.max(1, at(1.4)), 1);
    if (u > 0.78) for (const q of [-0.35, 0.1]) rect(g, dark, x + Math.round(half * q), top + y, 1, 1);
  }
  line(g, bark, x - at(3), top + at(26), x - at(24), top + at(9), Math.max(2, at(4)));
  line(g, dark, x + at(2), top + at(24), x + at(23), top + at(9), Math.max(2, at(4)));
  const lobes = [[-32, 6, 14, 6], [31, 5, 15, 6], [-17, 8, 15, 6], [16, 9, 16, 6], [-20, -4, 15, 7], [19, -5, 16, 7], [0, 2, 20, 8], [-3, -11, 17, 7]];
  for (const [dx, dy, rx, ry] of lobes) blob(g, deep, x + at(dx), top + at(dy + 2), at(rx), at(ry));
  for (const [dx, dy, rx, ry] of lobes) blob(g, leaf, x + at(dx - 1), top + at(dy), at(rx - 1), Math.max(1, at(ry - 2)));
  for (const [dx, dy, rx] of [[-33, 6, 9], [17, 9, 9], [-17, 9, 8], [1, 6, 9]]) rect(g, deep, x + at(dx - rx * 0.7), top + at(dy + 3), at(rx * 1.4), 1);
  for (const [dx, dy, rx] of [[-35, 2, 7], [-22, -8, 9], [18, -9, 10], [-5, -15, 11], [31, 1, 8], [2, -3, 9]]) {
    blob(g, bright, x + at(dx), top + at(dy), at(rx), Math.max(0, at(1)));
    rect(g, bright, x + at(dx + rx * 0.4), top + at(dy + 3), Math.max(1, at(4)), 1);
  }
  for (let i = 0; i < 8; i++) {
    const s = hash(seed + i * 5);
    const dx = -40 + i * 11.5 + (s % 5);
    if (Math.abs(dx) < 11) continue;
    const vx = x + at(dx);
    const vy = top + at(13);
    const len = at(5 + (s % 20));
    rect(g, deep, vx, vy, 1, len);
    for (let q = 3; q < len; q += 4) rect(g, q % 8 === 3 ? leaf : deep, vx - 1 + ((q >> 2) % 2), vy + q, 2, 2);
    rect(g, leaf, vx - 1, vy + len, 3, 2);
    rect(g, leaf, vx, vy + len + 2, 1, 1);
  }
}

export function leaf(g, tones, x, y, a, len, fat, bend = 0, teeth = 0) {
  const spine = [];
  let px = x;
  let py = y;
  for (let i = 0; i <= len; i++) {
    spine.push([px, py, a + (bend * i) / len]);
    px += Math.cos(a + (bend * i) / len);
    py += Math.sin(a + (bend * i) / len);
  }
  const xs = spine.map((q) => q[0]);
  const ys = spine.map((q) => q[1]);
  for (let v = Math.floor(Math.min(...ys) - fat); v <= Math.max(...ys) + fat; v++) for (let u = Math.floor(Math.min(...xs) - fat); u <= Math.max(...xs) + fat; u++) {
    let best = 1e9;
    let at = 0;
    spine.forEach(([sx, sy], i) => {
      const d = (u + 0.5 - sx) ** 2 + (v + 0.5 - sy) ** 2;
      if (d < best) {
        best = d;
        at = i;
      }
    });
    const [sx, sy, t] = spine[at];
    const k = at / len;
    const off = (v + 0.5 - sy) * Math.cos(t) - (u + 0.5 - sx) * Math.sin(t);
    const half = (fat / 2) * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.08)) ** 0.75;
    if (Math.abs(off) > half || (teeth && k > 0.2 && at % teeth === 0 && Math.abs(off) > half * 0.4)) continue;
    const up = Math.cos(t) >= 0 ? off < 0 : off > 0;
    rect(g, tones[2] && Math.abs(off) < 0.5 && k < 0.85 ? tones[2] : up ? tones[0] : tones[1], u, v, 1, 1);
  }
}

export function thicket(g, x, y, k, tones) {
  for (const [a, len, fat] of [[-2.75, 21, 8], [-0.4, 21, 8], [-2.2, 24, 9], [-0.95, 25, 9], [-1.57, 24, 9]]) leaf(g, tones, x, y, a, len * k, fat * k, a < -1.57 ? -0.5 : a > -1.57 ? 0.5 : 0.1);
}

export function ruin(g, x, base, tones, vine) {
  const [wall, shade, lit] = tones;
  for (const [dx, h] of [[0, 40], [34, 40]]) {
    rect(g, wall, x + dx, base - h, 11, h);
    rect(g, lit, x + dx, base - h, 2, h);
    rect(g, shade, x + dx + 8, base - h, 3, h);
    for (let y = base - h + 9; y < base; y += 10) rect(g, shade, x + dx, y, 11, 1);
  }
  rect(g, wall, x - 5, base - 50, 54, 10);
  rect(g, lit, x - 5, base - 50, 54, 2);
  rect(g, shade, x - 5, base - 41, 54, 2);
  rect(g, wall, x + 6, base - 55, 32, 5);
  rect(g, lit, x + 6, base - 55, 32, 1);
  for (const dx of [2, 10, 30, 38]) rect(g, shade, x + dx, base - 47, 4, 4);
  paw(g, x + 20, base - 47, shade);
  for (const [dx, h] of [[-4, 12], [1, 6], [27, 9], [44, 15], [47, 7]]) {
    rect(g, vine, x + dx, base - 50, 2, h);
    rect(g, vine, x + dx - 1, base - 50 + h, 3, 2);
  }
  blob(g, vine, x + 2, base - 51, 7, 2);
  blob(g, vine, x + 42, base - 51, 6, 2);
}

export function valleyFar(g, W, H) {
  const back = ["#b3d59c", "#a2c993", "#c8e2a6", "#93c088", "#b2d896"];
  const near = ["#97c08a", "#84b082", "#aed095", "#74a578", "#97c684"];
  const trees = ["#7ba97c", "#6b9b74", "#8fba86", "#74a873", "#61946c", "#98c57c"];
  const falls = ["#fbfdea", "#dcedc4"];
  wrap(g, W, () => {
    for (const [x, t, w, s] of [[34, 24, 46, 3], [104, 40, 30, 7], [214, 14, 52, 11], [392, 20, 50, 17], [450, 36, 30, 21]]) karst(g, x, t, w, H, back, s);
    waterfall(g, 44, 32, 6, 38, falls);
    waterfall(g, 220, 22, 7, 46, falls);
    waterfall(g, 400, 28, 6, 40, falls);
  });
  haze(g, W, 66, 12, H, "#dce8ae");
  wrap(g, W, () => {
    karst(g, 138, 34, 38, H, near, 31);
    karst(g, 484, 40, 34, H, near, 37);
    waterfall(g, 143, 44, 5, 38, falls);
    pyramid(g, 306, 88, ["#a3b98a", "#87a47c", "#c4d29c", "#6b9d70", "#5b876a"], 1.1);
  });
  haze(g, W, 80, 10, H, "#c3dca0");
  wrap(g, W, () => {
    giantTree(g, 18, H, 50, trees, 3, 0.62);
    giantTree(g, 84, H, 40, trees, 6, 0.5);
    giantTree(g, 222, H, 56, trees, 9, 0.7);
    giantTree(g, 386, H, 46, trees, 15, 0.6);
    giantTree(g, 440, H, 54, trees, 19, 0.66);
  });
  humps(g, W, H, 94, 34, 7, ["#669a6c", "#83b578"], 5);
}

export function valleyMid(g, W, H) {
  const back = ["#5a8a62", "#4e7d5c", "#6d9d6c", "#57905c", "#4a8056", "#78ab66"];
  const front = ["#4a6b4c", "#3a5945", "#5e8256", "#3f7a4e", "#336848", "#66a054"];
  wrap(g, W, () => {
    giantTree(g, 14, H, 60, back, 5, 0.86);
    giantTree(g, 142, H, 56, back, 11, 0.8);
    giantTree(g, 258, H, 62, back, 13, 0.86);
  });
  humps(g, W, H, H - 22, 40, 9, ["#4a7f56", "#5f9860"], 9);
  wrap(g, W, () => {
    ruin(g, 128, H - 6, ["#6f8c68", "#5b785c", "#8da678"], "#33684a");
    giantTree(g, 80, H, 68, front, 21, 1);
    giantTree(g, 206, H, 64, front, 25, 0.92);
    giantTree(g, 332, H, 69, front, 29, 1);
    const big = ["#569a50", "#3c7a4a", "#33684a"];
    for (const [x, k] of [[24, 1], [120, 0.8], [172, 0.9], [268, 1.1], [384, 0.9]]) thicket(g, x, H - 6, k, big);
  });
  humps(g, W, H, H - 9, 36, 6, ["#2f5f48", "#44804e"], 17);
}

const STONE = ["#b3ab90", "#8a836c", "#d2cbb0", "#625d50"];
const MOSS = ["#6fb03c", "#4a8436", "#a8d850"];
const WOOD = ["#b0713a", "#7c4a28", "#dca060"];

function moss(g, x, y, w, seed, tones = MOSS) {
  rect(g, tones[0], x, y, w, 2);
  rect(g, tones[2], x + 1, y, Math.max(1, w - 3), 1);
  for (let i = 0; i < w; i += 2) {
    const n = hash(seed + i) % 4;
    rect(g, tones[n > 2 ? 1 : 0], x + i, y + 2, 1 + (n & 1), n);
  }
}

export function palm(T) {
  const c = inked(62, 54, (g) => {
    for (let y = 16; y < 54; y++) {
      const u = (y - 16) / 38;
      const x = Math.round(35 - Math.sin(u * 1.9) * 7);
      const w = y > 49 ? 7 : 5;
      rect(g, "#a8733e", x - (w >> 1), y, w, 1);
      rect(g, "#7a4e2a", x + (w >> 1) - 1, y, 2, 1);
      if ((y - 16) % 5 === 0) rect(g, "#7a4e2a", x - (w >> 1), y, w, 1);
      else rect(g, "#d09a5a", x - (w >> 1), y, 1, 1);
    }
  });
  const L = T.leaf;
  const g = c.getContext("2d");
  const back = [L[1], L[0]];
  const front = [L[2], L[1], L[0]];
  for (const [a, len, bend, tones] of [[-2.1, 19, -1.5, back], [-1.05, 19, 1.5, back], [-2.75, 24, -1.5, front], [-0.4, 24, 1.5, front], [-2.35, 25, -0.9, front], [-0.8, 25, 0.9, front]]) g.drawImage(inked(62, 54, (q) => leaf(q, tones, 34, 17, a, len, 7.5, bend, 6)), 0, 0);
  g.drawImage(inked(62, 54, (q) => {
    disc(q, "#8a5a30", 31, 20, 2.4);
    rect(q, "#d09a5a", 30, 19, 1, 1);
  }), 0, 0);
  g.drawImage(inked(62, 54, (q) => {
    disc(q, "#7a4e2a", 36, 21, 2.4);
    rect(q, "#c88a4c", 35, 20, 1, 1);
  }), 0, 0);
  return c;
}

export function fern(T) {
  const L = T.leaf;
  const c = canvas(36, 20);
  const g = c.getContext("2d");
  const back = [L[1], L[0]];
  const front = [L[2], L[1], L[0]];
  for (const [a, len, bend, tones] of [[-2.05, 18, -0.7, back], [-1.09, 18, 0.7, back], [-2.5, 19, -1.3, front], [-0.64, 19, 1.3, front], [-1.57, 17, 0.12, front]]) g.drawImage(inked(36, 20, (q) => leaf(q, tones, 18, 20, a, len, 6.4, bend, 5)), 0, 0);
  return c;
}

export function bigflower(T) {
  const L = T.leaf;
  const c = canvas(34, 38);
  const g = c.getContext("2d");
  g.drawImage(inked(34, 38, (q) => rect(q, L[1], 16, 18, 3, 20)), 0, 0);
  for (const [a, bend] of [[-2.7, -0.7], [-0.45, 0.7]]) g.drawImage(inked(34, 38, (q) => leaf(q, [L[2], L[1], L[0]], 17, 36, a, 15, 8, bend)), 0, 0);
  g.drawImage(inked(34, 38, (q) => {
    const at = [0, 1, 2, 3, 4].map((i) => -Math.PI / 2 + (i * Math.PI * 2) / 5);
    for (const a of at) disc(q, "#c23a5c", 17.5 + Math.cos(a) * 8.4, 13 + Math.sin(a) * 7.4, 5.8, 5.4);
    for (const a of at) disc(q, "#f2587a", 17 + Math.cos(a) * 8.2, 12.4 + Math.sin(a) * 7.2, 4.8, 4.4);
    for (const a of at) rect(q, "#ff9ab0", Math.round(16 + Math.cos(a) * 9), Math.round(10 + Math.sin(a) * 8), 3, 1);
    disc(q, "#c23a5c", 17.5, 13, 5.2);
    disc(q, "#ffb52e", 17.5, 13, 4);
    disc(q, "#ffe07a", 17, 12.4, 2.4);
    rect(q, "#c97a1c", 17, 13, 2, 2);
  }), 0, 0);
  return c;
}

export function statue() {
  const c = inked(40, 36, (g) => {
    for (const [x, w] of [[1, 8], [31, 8]]) {
      rect(g, STONE[1], x, 10, w, 19);
      rect(g, STONE[1], x + 1, 9, w - 2, 21);
      rect(g, x < 9 ? STONE[0] : STONE[1], x, 11, 5, 16);
    }
    disc(g, STONE[1], 20, 19, 14, 16);
    rect(g, STONE[1], 6, 19, 28, 17);
    disc(g, STONE[0], 19, 18, 12.6, 14.6);
    rect(g, STONE[0], 7, 18, 23, 18);
    disc(g, STONE[2], 15, 9, 6, 3);
    disc(g, STONE[2], 20, 26, 8, 5);
    disc(g, STONE[0], 20.5, 27, 8, 5);
    rect(g, STONE[3], 18, 23, 5, 3);
    rect(g, STONE[3], 20, 26, 1, 3);
    for (const [x, d] of [[15, 1], [21, 1]]) rect(g, STONE[3], x, 29, 5, d);
    for (const x of [10, 24]) {
      rect(g, STONE[3], x, 18, 6, 1);
      rect(g, STONE[3], x - 1, 17, 1, 1);
      rect(g, STONE[3], x + 6, 17, 1, 1);
    }
    for (const [x, y, w, h] of [[27, 9, 1, 3], [28, 12, 1, 2], [26, 13, 2, 1], [9, 30, 3, 1], [11, 31, 1, 2]]) rect(g, STONE[3], x, y, w, h);
    moss(g, 10, 4, 14, 3);
    moss(g, 1, 9, 6, 8);
    moss(g, 32, 9, 7, 11);
    moss(g, 5, 33, 11, 21);
  });
  const g = c.getContext("2d");
  g.drawImage(inked(40, 36, (q) => {
    for (const [a, len] of [[-2.4, 7], [-1.5, 8], [-0.7, 7]]) leaf(q, [MOSS[2], MOSS[1]], 26, 6, a, len, 3.4, a < -1.6 ? -0.4 : 0.4);
  }), 0, 0);
  return c;
}

export function brokenColumn() {
  const c = inked(34, 36, (g) => {
    rect(g, STONE[0], 2, 32, 18, 4);
    rect(g, STONE[2], 2, 32, 18, 1);
    rect(g, STONE[1], 16, 33, 4, 3);
    for (let y = 4; y < 32; y++) for (let x = 4; x < 18; x++) {
      if (y < 4 + Math.abs(x - 13) * 0.7 + (hash(x) % 2)) continue;
      const seam = y === 18 || y === 19;
      rect(g, seam ? STONE[3] : x > 14 ? STONE[1] : (x - 4) % 4 === 3 ? STONE[1] : x === 4 || y === 20 ? STONE[2] : STONE[0], x, y, 1, 1);
    }
    moss(g, 4, 20, 8, 5);
    moss(g, 1, 32, 7, 9);
    rect(g, MOSS[1], 13, 6, 1, 9);
    rect(g, MOSS[0], 12, 9, 3, 2);
    rect(g, MOSS[0], 13, 15, 3, 2);
  });
  c.getContext("2d").drawImage(inked(34, 36, (g) => {
    rect(g, STONE[1], 19, 25, 13, 11);
    for (let y = 26; y < 36; y += 3) rect(g, STONE[0], 20, y, 9, 2);
    disc(g, STONE[2], 30, 30.5, 3, 5.4);
    disc(g, STONE[1], 30, 30.5, 1.6, 3.4);
    moss(g, 20, 25, 7, 14);
  }), 0, 0);
  return c;
}

export function templeArch() {
  return inked(68, 60, (g) => {
    ruin(g, 11, 57, [STONE[0], STONE[1], STONE[2]], MOSS[1]);
    for (const x of [8, 42]) {
      rect(g, STONE[0], x, 55, 17, 5);
      rect(g, STONE[2], x, 55, 17, 1);
      rect(g, STONE[1], x + 13, 56, 4, 4);
    }
    for (const x of [14, 48]) for (const y of [21, 41]) rect(g, STONE[3], x + 1, y + 3, 4, 4), rect(g, STONE[2], x + 2, y + 4, 2, 2);
    moss(g, 7, 7, 13, 4);
    moss(g, 42, 7, 17, 9);
    moss(g, 21, 2, 9, 15);
    moss(g, 9, 55, 8, 31);
  });
}

export function hangleaves(T) {
  const L = T.leaf;
  const c = canvas(38, 28);
  const g = c.getContext("2d");
  for (const [x, n, side] of [[7, 17, 1], [18, 11, -1], [30, 21, 1]]) g.drawImage(inked(38, 28, (q) => {
    rect(q, L[0], x, 1, 2, n);
    for (let y = 7, k = side; y < n - 1; y += 5, k = -k) {
      rect(q, L[1], x + (k > 0 ? 2 : -3), y, 3, 2);
      rect(q, L[2], x + (k > 0 ? 2 : -3), y, 2, 1);
    }
    disc(q, L[1], x + 1, n + 2, 2.4);
    rect(q, L[2], x, n, 1, 2);
  }), 0, 0);
  for (const [x, a, len, b] of [[13, 1.4, 12, 0.2], [25, 1.75, 13, -0.2]]) g.drawImage(inked(38, 28, (q) => leaf(q, [L[1], L[2], L[0]], x, 1, a, len, 8, b)), 0, 0);
  rect(g, INK, 1, 0, 36, 1);
  return c;
}

const BIRD = [
  "...rrrr.....",
  "..rrrrrr....",
  "..rrrwwwy...",
  ".rrrrwKwyy..",
  ".rrrrwwwyk..",
  ".rrrrrr.k...",
  ".Rrrrrrr....",
  "RyyrrrrR....",
  "Rbyyrrrr....",
  "Rbbyyrrr....",
  "RbbbyrrR....",
  ".BbbbrR.....",
  ".BBbbooo....",
  "..BBR.......",
  "..BbR.......",
  "..RRR.......",
  "..RR........",
  "..RR........",
  "...R........",
];

export function parrot() {
  const c = inked(26, 40, (g) => {
    rect(g, WOOD[0], 12, 15, 3, 25);
    rect(g, WOOD[2], 12, 15, 1, 25);
    rect(g, WOOD[1], 14, 17, 1, 23);
    rect(g, WOOD[0], 2, 14, 22, 3);
    rect(g, WOOD[2], 2, 14, 22, 1);
    rect(g, WOOD[0], 7, 37, 13, 3);
    rect(g, WOOD[2], 7, 37, 13, 1);
  });
  const pal = { r: "#ee4a44", R: "#b03038", y: "#ffc53d", b: "#4a90e8", B: "#2e62b8", w: "#ffffff", K: INK, k: "#4a4660", o: "#8a8fa6" };
  c.getContext("2d").drawImage(inked(26, 40, (g) => BIRD.forEach((row, y) => [...row].forEach((ch, x) => pal[ch] && rect(g, pal[ch], 5 + x, 1 + y, 1, 1)))), 0, 0);
  return c;
}

export function tamtam() {
  const c = canvas(26, 26);
  const g = c.getContext("2d");
  g.drawImage(inked(26, 26, (q) => {
    for (let y = 5; y < 26; y++) {
      const u = (y - 5) / 20;
      const half = Math.round(u < 0.62 ? 11 - u * 8 : 6 + (u - 0.62) * 9);
      rect(q, WOOD[0], 13 - half, y, half * 2, 1);
      rect(q, WOOD[1], 13 + Math.round(half * 0.4), y, half - Math.round(half * 0.4), 1);
      rect(q, WOOD[2], 13 - half, y, 2, 1);
    }
    for (let x = 5; x < 21; x++) rect(q, "#ffd34d", x, 12 + Math.abs(((x - 5) % 6) - 3), 1, 2);
    rect(q, "#e0563c", 8, 19, 10, 2);
    disc(q, "#d8b888", 13, 5, 12, 4);
    disc(q, "#fff0d0", 13, 4.4, 11, 3.2);
    rect(q, "#c23a3a", 2, 6, 22, 2);
    for (let x = 3; x < 24; x += 4) rect(q, "#ffe8c0", x, 6, 1, 4);
  }), 0, 0);
  return c;
}
