import { INK, canvas, disc, edge, inked, plain, rect } from "../core.js";

export const DAY = { base: "#cc4460", dark: "#93294f", deep: "#6b1d43", light: "#ea6c70", rim: "#ffb09a", cup: "#ffdcbc", cupDark: "#d98a86", ink: INK };
export const NIGHT = { base: "#3d1d46", dark: "#2a1538", deep: "#1c0f2a", light: "#54295a", rim: "#7fc0de", cup: "#c9a4a8", cupDark: "#7a4a68", cheek: "#54295a", ink: "#0a0f20" };
export const HAZE = { base: "#dc8688", dark: "#c67080", deep: "#a85a74", light: "#e99e98", rim: "#f8c2ac", cup: "#ffdcbc", cupDark: "#d98a86", cheek: "#f2a49c", ink: "#c67080" };
export const STORM = { base: "#b23655", dark: "#74214a", deep: "#4a1638", light: "#d95468", rim: "#a8e2f4", cup: "#ffd8c0", cupDark: "#b46a78", ink: "#0d1224" };

export const HEAD_W = 208;
export const HEAD_H = 136;
const HALF = 104;
const TALL = 120;

export const domeDrop = (dx) => {
  const u = Math.min(1, Math.abs(dx) / HALF);
  return TALL * (1 - (1 - u ** 2.6) ** (1 / 2.6));
};

export function headArt(T) {
  const c = canvas(HEAD_W, HEAD_H);
  const g = c.getContext("2d");
  const spots = [[64, 13, 9, 4], [84, 22, 5, 3], [146, 17, 12, 5], [168, 32, 6, 4], [24, 66, 6, 9], [16, 88, 4, 6], [190, 74, 5, 8], [120, 9, 4, 2]];
  for (let x = 0; x < HEAD_W; x++) {
    const dx = x + 0.5 - HALF;
    const top = Math.round(domeDrop(dx));
    for (let y = top; y < HEAD_H; y++) {
      const d = y - top;
      const u = dx / HALF;
      const v = y / HEAD_H;
      let col = T.base;
      if (u * 0.9 + v * 0.45 > 0.92 || (u > 0 && u * u + v * v * 0.35 > 0.95)) col = T.dark;
      if (u < -0.35 && u * u * 0.9 + (v - 0.35) ** 2 * 0.5 > 0.62) col = T.light;
      for (const [sx, sy, rx, ry] of spots) if (((x - sx) / rx) ** 2 + ((y - sy) / ry) ** 2 < 1) col = T.dark;
      if (d < 4) col = u < 0.45 ? T.rim : T.light;
      else if (d < 7 && u < 0.7) col = T.light;
      rect(g, col, x, y, 1, 1);
    }
  }
  for (const s of [-1, 1]) {
    const cx = HALF + s * 74;
    disc(g, T.light, cx, 78, 11, 6);
    disc(g, T.cheek || "#ff9a90", cx, 78, 8, 4);
  }
  return edge(c, T.ink);
}

export const EYE = 42;

export function eyeArt(T, lid, far) {
  const [amber, gold, glow] = far ? ["#e8b070", "#f8dc98", "#fff0c0"] : ["#e8a02c", "#ffe04e", "#fff6b0"];
  return inked(EYE, EYE, (g) => {
    const m = EYE / 2;
    disc(g, T.dark, m, m, 20);
    if (lid === 2) {
      disc(g, T.base, m, m - 1, 18);
      disc(g, T.light, m - 3, m - 5, 13, 10);
      disc(g, T.base, m, m, 15, 12);
      for (let x = -15; x <= 15; x++) rect(g, far ? T.deep : T.ink, m + x, Math.round(m + 7 - (x * x) / 30), 1, 3);
      return;
    }
    disc(g, amber, m, m, 18);
    disc(g, gold, m - 1, m - 1, 17);
    disc(g, glow, m - 5, m - 6, 8, 6);
    disc(g, gold, m - 3, m - 3, 8, 6);
    if (lid === 1) {
      for (let y = 0; y < m - 3; y++) for (let x = 0; x < EYE; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 < 19.6 ** 2) rect(g, y > m - 6 ? T.dark : y < 9 ? T.light : T.base, x, y, 1, 1);
      rect(g, T.ink, 2, m - 4, EYE - 4, 2);
    }
  }, T.ink);
}

export function pupilArt(kind) {
  if (kind === 0) return plain(18, 10, (g) => {
    disc(g, INK, 9, 5, 9, 5);
    rect(g, INK, 2, 2, 14, 6);
    rect(g, "#ffffff", 4, 2, 3, 2);
  });
  return plain(18, 20, (g) => {
    disc(g, INK, 9, 10, 9, 10);
    disc(g, "#ffffff", 6, 6, 3.4);
    disc(g, "#ffffff", 12, 14, 1.8);
  });
}

export function browArt(T, kind) {
  return inked(44, 20, (g) => {
    for (let x = 2; x < 42; x++) {
      const u = (x - 2) / 39;
      const y = kind === 0 ? 3 + u * 11 : 12 - Math.sin(u * 2.4 + 0.35) * 9;
      const t = Math.round(5 * Math.sin(Math.min(1, u * 1.2 + 0.25) * 2.2) + 1);
      rect(g, T.deep, x, Math.round(y), 1, Math.max(3, t));
      rect(g, T.dark, x, Math.round(y), 1, 1);
    }
  }, T.ink);
}

function tooth(g, x, y, w, h, tip = 2) {
  for (let i = 0; i < h; i++) {
    const cut = i > h - 1 - tip ? i - (h - 1 - tip) : 0;
    rect(g, "#fff6dc", x + cut, y + i, w - cut * 2, 1);
    rect(g, "#d8b890", x + w - 2 - cut, y + i, 2, 1);
  }
}

export function mouthArt(T, kind) {
  if (kind === 0) return plain(92, 26, (g) => {
    for (let x = 0; x < 92; x++) {
      const y = Math.round(16 - ((x - 46) / 46) ** 2 * 13);
      rect(g, T.ink, x, y, 1, 3);
      if (x > 6 && x < 86) rect(g, T.dark, x, y + 3, 1, 2);
    }
    rect(g, T.ink, 26, 13, 13, 11);
    tooth(g, 27, 15, 11, 8);
    rect(g, T.ink, 0, 1, 4, 3);
    rect(g, T.ink, 88, 1, 4, 3);
  });
  if (kind === 1) return inked(92, 46, (g) => {
    for (let y = 1; y < 45; y++) {
      const half = y < 6 ? 38 + y : Math.round(44 * Math.sqrt(Math.max(0, 1 - ((y - 6) / 39) ** 2)));
      rect(g, "#4a1233", 46 - half, y, half * 2, 1);
      if (y > 28) rect(g, "#e8607a", 46 - Math.max(0, half - 12), y, Math.max(0, half - 12) * 2, 1);
      if (y === 28) rect(g, "#a83a5e", 46 - Math.max(0, half - 12), y, Math.max(0, half - 12) * 2, 1);
    }
    tooth(g, 24, 1, 13, 11);
    tooth(g, 54, 1, 11, 8);
  }, T.ink);
  return inked(38, 34, (g) => {
    disc(g, T.light, 19, 17, 17.5, 15.5);
    disc(g, T.dark, 20, 18, 15.5, 13.5);
    disc(g, "#4a1233", 19, 17, 12, 11);
    disc(g, "#2c0a24", 19, 15, 10, 8);
  }, T.ink);
}

const spline = (pts, k) => {
  const n = pts.length - 1;
  const i = Math.min(n - 1, Math.floor(k * n));
  const u = k * n - i;
  const at = (j) => pts[Math.max(0, Math.min(n, j))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return [0, 1].map((q) => b[q] + 0.5 * u * (c[q] - a[q] + u * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q] + u * (3 * (b[q] - c[q]) + d[q] - a[q]))));
};

export function limb(w, h, pts, r0, r1, T, { side = 1, cups = 1, cut = 0 } = {}) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const N = 120;
  const way = Array.from({ length: N + 1 }, (_, i) => {
    const k = i / N;
    const [x, y] = spline(pts, k);
    const [x1, y1] = spline(pts, Math.min(1, k + 0.01));
    const [x2, y2] = spline(pts, Math.max(0, k - 0.01));
    const l = Math.hypot(x1 - x2, y1 - y2) || 1;
    return { x, y, r: r0 + (r1 - r0) * k ** 0.85, nx: (-(y1 - y2) / l) * side, ny: ((x1 - x2) / l) * side };
  });
  for (const p of way) disc(g, T.ink, p.x, p.y, p.r + 1);
  for (const p of way) disc(g, T.dark, p.x, p.y, p.r);
  for (const p of way) disc(g, T.base, p.x - p.r * 0.14, p.y - p.r * 0.14, p.r * 0.84);
  for (const p of way) disc(g, T.light, p.x - p.r * 0.4, p.y - p.r * 0.42, p.r * 0.36);
  for (const p of way) if (p.r > 3) disc(g, T.rim, p.x - p.r * 0.56, p.y - p.r * 0.6, Math.max(1, p.r * 0.13));
  if (cups) {
    let last = null;
    for (const p of way) {
      if (last && Math.hypot(p.x - last.x, p.y - last.y) < p.r * 0.92) continue;
      last = p;
      const q = Math.max(1.6, p.r * 0.32);
      const x = p.x + p.nx * p.r * 0.62;
      const y = p.y + p.ny * p.r * 0.62;
      disc(g, T.deep, x, y, q + 1);
      disc(g, T.cup, x, y, q);
      if (q > 2.4) disc(g, T.cupDark, x + 0.4, y + 0.4, q * 0.45);
    }
  }
  if (cut) g.clearRect(0, h - cut, w, cut);
  return c;
}

export const SLAM_W = 96;
export const SLAM_H = 84;

const SLAMS = [
  [[66, 98], [68, 74], [60, 52], [62, 34], [76, 24], [84, 32], [78, 40]],
  [[64, 98], [70, 72], [74, 48], [66, 26], [50, 18], [40, 26], [46, 35], [54, 31]],
  [[66, 98], [70, 66], [62, 38], [44, 26], [27, 32], [16, 44], [20, 54]],
  [[72, 98], [77, 66], [71, 42], [55, 35], [41, 50], [32, 68], [20, 74], [9, 74]],
];

export const slamArt = (T, f) => limb(SLAM_W, SLAM_H, SLAMS[f], 17, [5, 5, 5, 8][f], T, { side: -1 });

const WAVES = [
  [[30, 104], [28, 78], [20, 54], [24, 32], [14, 14], [6, 16]],
  [[30, 104], [31, 78], [28, 54], [32, 32], [28, 12], [20, 8]],
  [[30, 104], [34, 78], [40, 54], [38, 32], [48, 16], [55, 20]],
];

export const waveArt = (T, f) => limb(62, 100, WAVES[f], 13, 4.5, T, { side: -1 });

export function coil(g, path, thick, T, { grow = 0, first = 0 } = {}) {
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const p of path) {
    x0 = Math.min(x0, p[0]);
    x1 = Math.max(x1, p[0]);
    y0 = Math.min(y0, p[1]);
    y1 = Math.max(y1, p[1]);
  }
  const n = path.length;
  const dir = path.map((_, i) => {
    const a = path[Math.max(0, i - 5)];
    const b = path[Math.min(n - 1, i + 5)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  for (let y = Math.floor(y0); y <= y1 + (first ? thick : 0); y++) {
    for (let x = Math.floor(x0); x <= x1; x++) {
      let best = 1e9;
      let s = 0;
      for (let i = 0; i < n; i++) {
        const d = (x - path[i][0]) ** 2 + (y - path[i][1]) ** 2;
        if (d < best) {
          best = d;
          s = i;
        }
      }
      const [tx, ty] = dir[s];
      const d = Math.sqrt(best);
      const wide = grow && s < grow ? 8 + (thick - 8) * Math.sin((s / grow) * Math.PI * 0.5) : thick;
      if (d >= wide || (best > 0 && (x - path[s][0]) * -ty + (y - path[s][1]) * tx < -0.5)) continue;
      const face = ty * -0.5 + tx * 0.8;
      let c = T.base;
      if (d < 1 || d > wide - 1.2) c = T.ink;
      else if (face < -0.1 ? d < 5 : d > thick - 5) c = T.dark;
      else if (d < 3) c = T.rim;
      else if (d < 6) c = T.light;
      else if (d > thick - 14) c = T.dark;
      else if (((s % 63) - 31) ** 2 / 36 + (d - 11) ** 2 / 7 < 1 && thick > 28) c = T.dark;
      rect(g, c, x, y, 1, 1);
    }
  }
  const deep = thick - 9;
  let last = null;
  for (let i = Math.round(Math.max(6, first, grow * 0.8)); i < n - 6; i++) {
    const x = path[i][0] - dir[i][1] * deep;
    const y = path[i][1] + dir[i][0] * deep;
    if (last && Math.hypot(x - last[0], y - last[1]) < 18) continue;
    let least = 1e9;
    for (let k = 0; k < n; k += 2) least = Math.min(least, Math.hypot(x - path[k][0], y - path[k][1]));
    if (least < deep - 1.5) continue;
    last = [x, y];
    disc(g, T.deep, x + 0.5, y + 0.5, 5.6);
    disc(g, T.cup, x + 0.5, y + 0.5, 4.4);
    disc(g, T.cupDark, x + 0.8, y + 0.8, 1.9);
  }
}

export function archArt(L, s, T) {
  const sea = L.zero * 8;
  const x0 = Math.round((10 + 3 * s.b) * 8);
  const x1 = Math.round((10 + 3 * (s.b + s.len)) * 8);
  const topAt = (x) => {
    const q = Math.max(0, ((x - 80) / 24) * 8);
    const i = Math.floor(q);
    const a = L.line[i];
    const b = L.line[Math.min(L.line.length - 1, i + 1)];
    return (a + (b - a) * (q - i) + 0.75) * 8;
  };
  const tops = [];
  for (let x = x0; x <= x1; x += 0.5) tops.push([x, topAt(x)]);
  const path = [];
  const put = (x, y) => {
    const p = path[path.length - 1];
    const l = p ? Math.hypot(x - p[0], y - p[1]) : 0;
    const m = Math.max(1, Math.round(l));
    for (let i = 1; i <= m; i++) path.push(p ? [p[0] + ((x - p[0]) * i) / m, p[1] + ((y - p[1]) * i) / m] : [x, y]);
  };
  const low = sea + 12;
  put(x0, low);
  for (const [x, y] of tops) if (!path.length || Math.hypot(x - path[path.length - 1][0], y - path[path.length - 1][1]) >= 1) put(x, y);
  const lift = s.kind === "lift";
  if (!lift) put(x1, low);
  const high = Math.floor(Math.min(...tops.map((p) => p[1]))) - 1;
  const h = low - high;
  return plain(x1 - x0 + 3, h, (g) => {
    g.translate(1 - x0, -high);
    coil(g, path, lift ? 34 : 23, T);
  });
}

export const shadeArt = (color, f) => plain(170, 46, (g) => {
  disc(g, color, 128, 23, 40, 20);
  disc(g, color, 100, 23, 24, 14);
  for (let a = 0; a < 6; a++) {
    const y0 = 13 + a * 4;
    const long = 78 + ((a * 5) % 3) * 9;
    for (let q = 0; q < long; q++) {
      const k = q / long;
      const y = y0 + (a - 2.5) * 5 * k + Math.sin(k * 5 + a * 1.3 + f * 1.6) * 5 * k;
      disc(g, color, 100 - q, y, 3, 4.6 - 3.4 * k);
    }
  }
});

export function suckerArt(T, f) {
  return inked(24, 16, (g) => {
    const y = f === 1 ? 5 : f === 2 ? 0 : 2;
    const h = 14 - y;
    for (let i = 0; i < h; i++) {
      const w = Math.round(14 + (1 - i / h) * 6 + (f === 1 ? 2 : 0));
      rect(g, i > h - 4 ? T.cupDark : T.cup, 12 - (w >> 1), y + 1 + i, w, 1);
      rect(g, T.cupDark, 12 + (w >> 1) - 3, y + 1 + i, 3, 1);
    }
    const r = f === 1 ? 10.5 : 10;
    disc(g, "#fff0d8", 12, y + 2.5, r, 2.6);
    disc(g, T.cupDark, 12, y + 3, r - 3, 1.7);
    if (f === 1) disc(g, T.base, 12, y + 3, r - 4, 1.2);
  });
}

export const bridgeArt = (T) => limb(74, 46, [[56, 86], [55, 50], [46, 27], [30, 18.5], [18, 16], [11, 14.5]], 17, 9, T, { side: -1 });

export const MAW_W = 132;
export const MAW_H = 74;

export function mawArt(T) {
  return inked(MAW_W, MAW_H, (g) => {
    const half = (y) => Math.round(64 * Math.min(1, ((y + 3) / 16) ** 0.5));
    for (let y = 1; y < MAW_H - 1; y++) rect(g, T.light, 66 - half(y), y, half(y) * 2, 1);
    for (let y = 5; y < MAW_H; y++) rect(g, T.dark, 66 - half(y - 4) + 5, y, half(y - 4) * 2 - 10, 1);
    for (let y = 7; y < MAW_H; y++) rect(g, "#4a1233", 66 - half(y - 6) + 8, y, half(y - 6) * 2 - 16, 1);
    disc(g, "#34092a", 66, 34, 38, 20);
    disc(g, "#6a1c40", 66, 20, 5, 9);
    disc(g, "#8c2c50", 65, 19, 3, 7);
    disc(g, "#c84a68", 66, 72, 44, 17);
    disc(g, "#e8708a", 62, 71, 36, 12);
    rect(g, "#c84a68", 65, 60, 2, 14);
    for (const [x, w, h] of [[16, 14, 13], [32, 13, 9], [88, 13, 10], [103, 13, 14]]) {
      rect(g, T.ink, x - 1, 6, w + 2, h + 2);
      tooth(g, x, 6, w, h);
    }
  }, T.ink);
}
