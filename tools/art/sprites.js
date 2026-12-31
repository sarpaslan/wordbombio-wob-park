export const COLORS = ["#7EB6FF", "#FFE07A", "#96E6A1", "#FF8C8C", "#C3A2FF", "#FFB27A", "#FF9ED2", "#EDEDED"];

const INK = [28, 32, 52];
const W = 16;
const H = 12;
export const CELL_W = W + 2;
export const CELL_H = H + 2;

const POSES = {
  idle: { legs: [[4, 5], [10, 11]], ears: [1, 6], tongue: 1 },
  blink: { legs: [[4, 5], [10, 11]], ears: [1, 6], tongue: 1, blink: true },
  walk1: { legs: [[3, 4], [11, 12]], ears: [1, 5], tongue: 1 },
  walk2: { legs: [[5, 6], [9, 10]], ears: [1, 6], tongue: 1, lift: true },
  jump: { legs: [[5, 6], [9, 10]], ears: [0, 3], tongue: 2 },
  fall: { legs: [[3, 4], [11, 12]], ears: [0, 2], tongue: 2 },
  land: { legs: [[4, 5], [10, 11]], ears: [2, 6], tongue: 1, squash: true },
  push1: { legs: [[2, 3], [9, 10]], ears: [2, 5], push: 5 },
  push2: { legs: [[4, 5], [11, 12]], ears: [2, 6], push: 6 },
  cheer: { legs: [[4, 5], [10, 11]], ears: [0, 3], tongue: 2, blink: true },
  hang: { hang: true },
  stun: { stun: true },
};

export const FRAMES = Object.keys(POSES);

function blank(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill("."));
  const put = (ch, x0, x1, y0, y1) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < h && x >= 0 && x < w) g[y][x] = ch;
  };
  return { g, put };
}

function cross(put, x, y, n) {
  for (let i = 0; i < n; i++) {
    put("k", x + i, x + i, y + i, y + i);
    put("k", x + n - 1 - i, x + n - 1 - i, y + i, y + i);
  }
}

function reach(put, x, y) {
  put("m", x - 1, x + 2, y, y + 1);
  put("b", x - 3, x - 2, y + 1, y + 3);
  put("b", x + 3, x + 4, y + 1, y + 3);
}

function hangGrid() {
  const { g, put } = blank(W, H);
  put("b", 3, 12, 4, 9);
  put("b", 4, 11, 10, 10);
  reach(put, 7, 0);
  for (const x of [5, 9]) put("b", x, x + 1, 11, 11);
  for (const x of [1, 13]) put("e", x, x + 1, 5, 9);
  put("k", 6, 7, 5, 6);
  put("k", 10, 11, 5, 6);
  put("m", 7, 10, 8, 9);
  put("k", 8, 9, 8, 8);
  put("p", 9, 9, 10, 10);
  return g;
}

function stunGrid() {
  const { g, put } = blank(W, H);
  put("b", 2, 13, 5, 10);
  put("b", 1, 14, 9, 11);
  for (const x of [0, 14]) put("e", x, x + 1, 6, 10);
  put("m", 3, 5, 11, 11);
  put("m", 11, 13, 11, 11);
  cross(put, 4, 6, 3);
  cross(put, 9, 6, 3);
  put("m", 6, 9, 9, 10);
  put("k", 7, 8, 9, 9);
  put("p", 8, 9, 11, 11);
  return g;
}

function grid(o) {
  if (o.hang) return hangGrid();
  if (o.stun) return stunGrid();
  const { g, put } = blank(W, H);
  const sq = o.squash ? 1 : 0;
  const top = 1 + sq;
  const l = 3 - sq;
  const r = 12 + sq;
  put("b", l, r, top, 10);
  for (const [a, b] of o.legs) put("b", a, b, 11, 11);
  put("e", l - 2, l - 1, top + o.ears[0], top + o.ears[1]);
  put("e", r + 1, r + 2, top + o.ears[0], top + o.ears[1]);
  if (o.ears[0] <= 1) {
    put("e", l, l, top, top + 1);
    put("e", r, r, top, top + 1);
  }
  const ey = top + 2;
  if (o.blink) {
    put("k", 6, 7, ey + 1, ey + 1);
    put("k", 10, 11, ey + 1, ey + 1);
  } else {
    put("k", 6, 7, ey, ey + 1);
    put("k", 10, 11, ey, ey + 1);
  }
  put("m", 7, 10, ey + 3, ey + 4);
  put("k", 8, 9, ey + 3, ey + 3);
  if (o.tongue) put("p", 9, 9, ey + 5, ey + 4 + o.tongue);
  if (o.push) {
    for (let y = 0; y < H; y++) {
      if (y <= 5) g[y].unshift(g[y].pop());
      else if (y >= 9) g[y].push(g[y].shift());
    }
    put("b", 13, 15, o.push + 1, o.push + 2);
    put("m", 14, 15, o.push + 1, o.push + 2);
  }
  if (o.lift) {
    g.push(g.shift());
    for (const [a, b] of o.legs) for (let x = a; x <= b; x++) g[H - 1][x] = "b";
  }
  return g;
}

function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t));
}

const ECHO = {
  tones: { b: [138, 124, 240, 150], e: [98, 84, 200, 170], m: [178, 166, 255, 170], k: [240, 255, 255, 255], p: [138, 124, 240, 150] },
  line: [200, 190, 255, 235],
};

const STONE = {
  tones: { b: [150, 158, 174], h: [190, 197, 208], e: [112, 120, 140], m: [184, 191, 203], k: [52, 57, 78], p: [122, 130, 150], c: [104, 112, 132], g: [112, 158, 92] },
  line: [66, 72, 94],
};

function skinOf(color) {
  const body = hex(color);
  return {
    tones: { b: body, h: mix(body, [255, 255, 255], 0.3), d: mix(body, INK, 0.16), e: mix(body, INK, 0.38), f: mix(body, INK, 0.5), m: mix(body, [255, 255, 255], 0.55), k: INK, p: [255, 106, 140], r: [214, 66, 104], w: [255, 255, 255] },
    line: mix(body, INK, 0.45),
  };
}

function paint(data, map, skin, flip, ox) {
  const { tones, line } = skin;
  const wide = map[0].length;
  const tall = map.length + 2;
  const px = Array.from({ length: tall }, () => Array(wide + 2).fill(null));
  map.forEach((row, y) => row.forEach((ch, x) => {
    const xx = flip ? wide - 1 - x : x;
    if (tones[ch]) px[y + 1][xx + 1] = tones[ch];
  }));
  const stride = data.width;
  for (let y = 0; y < tall; y++) {
    for (let x = 0; x < wide + 2; x++) {
      let c = px[y][x];
      if (!c) {
        const near = (px[y][x - 1]) || (px[y][x + 1]) || (px[y - 1] && px[y - 1][x]) || (px[y + 1] && px[y + 1][x]);
        if (!near) continue;
        c = line;
      }
      const i = (y * stride + ox + x) * 4;
      data.data[i] = c[0];
      data.data[i + 1] = c[1];
      data.data[i + 2] = c[2];
      data.data[i + 3] = c[3] || 255;
    }
  }
}

function posesSheet(draw, skin, cw, ch) {
  const n = FRAMES.length;
  const canvas = document.createElement("canvas");
  canvas.width = cw * n * 2;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  const data = ctx.createImageData(canvas.width, canvas.height);
  FRAMES.forEach((name, i) => {
    const map = draw(POSES[name], name);
    paint(data, map, skin, false, i * cw);
    paint(data, map, skin, true, (n + i) * cw);
  });
  ctx.putImageData(data, 0, 0);
  return canvas;
}

export function dogSheet(color, echo = false) {
  const n = FRAMES.length;
  return { canvas: posesSheet(grid, echo ? ECHO : skinOf(color), CELL_W, CELL_H), index: (frame, left) => (left ? n : 0) + FRAMES.indexOf(frame) };
}

function carved(o) {
  const g = grid(o);
  const top = g.findIndex((row) => row[8] === "b");
  const cut = (ch, list) => {
    for (const [x, y] of list) if (g[top + y] && g[top + y][x] === "b") g[top + y][x] = ch;
  };
  for (let x = 0; x < W; x++) if (g[top][x] === "b") g[top][x] = "h";
  cut("c", [[4, 2], [4, 3], [5, 4], [4, 5], [11, 8], [12, 7]]);
  cut("g", [[12, 1], [3, 9], [4, 9]]);
  for (const x of [10, 11, 12]) if (g[top][x] === "h") g[top][x] = "g";
  return g;
}

export const stoneSheet = () => posesSheet(carved, STONE, CELL_W, CELL_H);

const BIG_W = 34;
const BIG_H = 26;

function bigEar(put, x, y0, y1, out, up) {
  put("e", x, x + 4, y0 + 1, y1 - 1);
  put("e", out < 0 ? x + 1 : x, out < 0 ? x + 4 : x + 3, y0, y0);
  put("e", x + 1, x + 3, y1, y1);
  const inner = out < 0 ? x + 4 : x;
  put("f", inner, inner, y0 + (up ? 6 : 2), y1 - 1);
}

function bigFace(put, x, y, o) {
  for (const ex of [x, x + 8]) {
    if (o.stun) cross(put, ex - 1, y - 1, 5);
    else if (o.blink) {
      put("k", ex, ex + 2, y + 3, y + 3);
      put("k", ex - 1, ex - 1, y + 2, y + 2);
      put("k", ex + 3, ex + 3, y + 2, y + 2);
    } else {
      put("k", ex, ex + 2, y, y + 3);
      put("w", ex, ex, y, y);
    }
  }
  const mx = x + 1;
  const my = y + 5;
  put("m", mx, mx + 8, my, my + 4);
  put("m", mx + 1, mx + 7, my - 1, my + 5);
  put("k", mx + 2, mx + 6, my - 1, my);
  put("k", mx + 3, mx + 5, my + 1, my + 1);
  put("w", mx + 3, mx + 3, my - 1, my - 1);
  put("k", mx + 4, mx + 4, my + 2, my + 2);
  for (const k of [2, 3, 5, 6]) put("k", mx + k, mx + k, my + 3, my + 3);
  put("k", mx + 1, mx + 1, my + 2, my + 2);
  put("k", mx + 7, mx + 7, my + 2, my + 2);
  if (!o.tongue) return;
  const len = o.tongue > 1 ? 5 : 3;
  put("p", mx + 4, mx + 6, my + 4, my + 3 + len);
  put("r", mx + 5, mx + 5, my + 4, my + 2 + len);
}

function bigGrid(o) {
  const { g, put } = blank(BIG_W, BIG_H);
  const round = (x0, x1, y0, y1) => {
    const cut = [4, 2, 1, 1];
    for (let y = y0; y <= y1; y++) {
      const k = cut[Math.min(y - y0, 9)] || 0;
      const low = [2, 1][y1 - y] || 0;
      put("b", x0 + Math.max(k, low), x1 - Math.max(k, low), y, y);
    }
    put("h", x0 + 5, x0 + 13, y0 + 1, y0 + 1);
    put("h", x0 + 3, x0 + 4, y0 + 2, y0 + 2);
    put("d", x1, x1, y0 + 5, y1 - 2);
    put("d", x1 - 1, x1 - 1, y0 + 9, y1 - 1);
    put("d", x1 - 2, x1 - 2, y1 - 3, y1);
    put("d", x0 + 4, x1 - 3, y1, y1);
  };
  const foot = (x, y, w = 5) => {
    put("b", x, x + w - 1, y - 2, y);
    put("d", x + 2, x + 2, y, y);
    put("d", x + w - 1, x + w - 1, y - 1, y);
  };
  if (o.hang) {
    round(6, 27, 6, 23);
    for (const [y, x0, x1] of [[2, 10, 14], [3, 9, 13], [4, 9, 12], [5, 8, 12], [6, 8, 12]]) {
      put("b", x0, x1, y, y);
      put("b", 33 - x1, 33 - x0, y, y);
      put("d", 33 - x0, 33 - x0, y, y);
    }
    put("m", 12, 21, 1, 3);
    put("m", 13, 20, 0, 0);
    for (const x of [14, 16, 17, 19]) put("d", x, x, 0, 1);
    foot(10, 25, 5);
    foot(19, 25, 5);
    bigEar(put, 1, 9, 20, -1);
    bigEar(put, 28, 9, 20, 1);
    bigFace(put, 13, 11, { tongue: 1 });
    return g;
  }
  if (o.stun) {
    round(3, 30, 10, 24);
    put("b", 2, 31, 19, 24);
    put("d", 6, 27, 24, 24);
    bigEar(put, 0, 14, 23, -1);
    bigEar(put, 29, 14, 23, 1);
    for (const x of [4, 23]) {
      put("m", x, x + 6, 23, 25);
      put("m", x + 1, x + 5, 22, 22);
      put("d", x + 2, x + 2, 24, 25);
      put("d", x + 4, x + 4, 24, 25);
    }
    bigFace(put, 11, 13, { stun: true, tongue: 1 });
    return g;
  }
  const sq = o.squash ? 2 : 0;
  const top = 3 + sq;
  const l = 6 - sq;
  const r = 27 + sq;
  for (const [a] of o.legs) foot(6 + Math.round((a - 3) * 2.2) + (a > 7 ? 1 : 0), 25);
  round(l, r, top, 23);
  const up = o.ears[0] <= 1 && o.ears[1] <= 3;
  const ey0 = top + (up ? -1 : o.ears[0] * 2);
  const ey1 = top + (up ? 2 + o.ears[1] * 2 : o.ears[1] * 2 + 1);
  bigEar(put, l - 5, ey0, ey1, -1, up);
  bigEar(put, r + 1, ey0, ey1, 1, up);
  if (o.ears[0] <= 1) {
    for (const [x0, x1, y] of [[l + 2, l + 3, top], [l + 1, l + 1, top + 1], [r - 3, r - 2, top], [r - 1, r - 1, top + 1]]) put("e", x0, x1, y, y);
    put("e", l, l + 1, top + 2, top + 4);
    put("e", r - 1, r, top + 2, top + 4);
  }
  bigFace(put, 13, top + 6, o);
  if (o.push) {
    for (let y = 0; y < BIG_H; y++) {
      if (y <= 14) g[y].unshift(g[y].pop());
      else if (y >= 21) g[y].push(g[y].shift());
    }
    const y = 14 + (o.push - 5) * 2;
    put("b", 26, 33, y, y + 4);
    put("m", 30, 33, y, y + 4);
    put("d", 24, 29, y + 4, y + 4);
    put("d", 32, 33, y + 2, y + 2);
  }
  if (o.lift) {
    g.push(g.shift());
    for (const [a] of o.legs) {
      const x = 6 + Math.round((a - 3) * 2.2) + (a > 7 ? 1 : 0);
      for (let k = x; k < x + 5; k++) g[BIG_H - 1][k] = "b";
    }
  }
  return g;
}

const LONG_W = 40;
const AHEAD = LONG_W - W;

function longGrid(o, name) {
  const small = grid(o);
  const { g, put } = blank(LONG_W, H);
  const top = small.findIndex((row) => row[8] === "b" || row[8] === "h");
  const end = o.stun ? 11 : 10;
  const l = o.stun || o.squash ? 2 : 3;
  const lean = o.push ? -1 : 0;
  put("b", l + lean, AHEAD + 8, top, end - (o.lift ? 1 : 0));
  if (!o.stun) put("d", l + lean, AHEAD + 4, end - (o.lift ? 1 : 0), end - (o.lift ? 1 : 0));
  const wag = { walk1: 1, jump: 1, fall: 1, push1: 1, cheer: 1 }[name];
  if (o.stun) {
    put("e", 0, 1, 9, 10);
    put("m", 4, 6, 11, 11);
    put("m", 11, 13, 11, 11);
  } else {
    put("b", wag ? 0 : 1, wag ? 1 : 2, top + (wag ? 1 : 0), top + (wag ? 2 : 3));
    put("b", 2, 2, top + 2, top + 3);
  }
  if (o.legs) for (const [a, b] of o.legs) {
    const back = a - (a > 7 ? 1 : 0) + 1;
    put("b", back + lean, b - (a > 7 ? 1 : 0) + 1 + lean, 10, 11);
  }
  if (o.hang) for (const x of [6, 10]) put("b", x, x + 1, 11, 11);
  small.forEach((row, y) => row.forEach((ch, x) => {
    if (ch === "." || (o.stun && x < 2)) return;
    if (o.hang && y < 4) return;
    g[y][x + AHEAD] = ch;
  }));
  if (o.hang) reach(put, 19, 0);
  if (!o.stun) for (const [x, y] of [[8, 5], [9, 6], [9, 7], [8, 8]]) put("d", x + lean, x + lean, top - 1 + y - (o.lift || o.squash || o.hang ? 1 : 0), top - 1 + y - (o.lift || o.squash || o.hang ? 1 : 0));
  return g;
}

export const BIG_CELL = [BIG_W + 2, BIG_H + 2];
export const LONG_CELL = [LONG_W + 2, CELL_H];
export const bigSheet = (color) => posesSheet(bigGrid, skinOf(color), ...BIG_CELL);
export const longSheet = (color) => posesSheet(longGrid, skinOf(color), ...LONG_CELL);

export const GLIDE_W = 28;

const EARS = [
  [[13, 1, 2], [14, 1, 3], [15, 0, 3], [16, 0, 3], [17, 0, 2], [18, 0, 2]],
  [[13, 1, 2], [14, 1, 3], [15, 2, 4], [16, 2, 5], [17, 3, 5], [18, 4, 5]],
];

function glideGrid(frame) {
  const map = grid({ legs: frame ? [[3, 4], [11, 12]] : [[4, 5], [10, 11]], ears: [20, 0], tongue: 2 });
  const out = map.map((row) => [...Array(5).fill("."), ...row, ...Array(5).fill(".")]);
  for (const [x, y0, y1] of EARS[frame]) for (let y = y0; y <= y1; y++) {
    out[y][x + 5] = "e";
    out[y][20 - x] = "e";
  }
  return out;
}

export function glideSheet(color) {
  const canvas = document.createElement("canvas");
  canvas.width = GLIDE_W * 4;
  canvas.height = CELL_H;
  const ctx = canvas.getContext("2d");
  const data = ctx.createImageData(canvas.width, canvas.height);
  for (const f of [0, 1]) {
    paint(data, glideGrid(f), skinOf(color), false, f * GLIDE_W);
    paint(data, glideGrid(f), skinOf(color), true, (f + 2) * GLIDE_W);
  }
  ctx.putImageData(data, 0, 0);
  return canvas;
}
