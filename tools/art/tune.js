import { TILE, INK, canvas, rect, hash, outlineBox, disc, wedge, line, stamp, inked, plain, mix } from "./core.js";
import { star } from "./scenery.js";

const px = (t) => Math.round(t * TILE);

export const PITCH = [
  ["#ff5d68", "#c42f4e", "#ffc2bd"],
  ["#ff9d3f", "#cc6420", "#ffe0ac"],
  ["#ffdc45", "#d69a1e", "#fffac8"],
  ["#62e283", "#279a5c", "#d6ffdc"],
  ["#4fc8ff", "#2380cc", "#d4f6ff"],
  ["#c590ff", "#8450d4", "#f1deff"],
];

const NOTE = [
  "....lbb.....",
  "....lbbbb...",
  "....lbbbbb..",
  "....lb.dbbb.",
  "....lb...bb.",
  "....lb...bd.",
  "....lb......",
  ".lllbb......",
  "lllbbb......",
  "lbbbbb......",
  "bbbbdd......",
  ".bddd.......",
];

export function noteArt(c, frame) {
  const [base, dark, light] = PITCH[c];
  const out = canvas(16, 16);
  const g = out.getContext("2d");
  const dy = [0, -1, 0, 1][frame];
  g.globalAlpha = 0.16;
  disc(g, base, 8, 8, 8);
  g.globalAlpha = 0.2;
  disc(g, base, 8, 8, 6);
  g.globalAlpha = 1;
  const body = plain(16, 16, (q) => stamp(q, NOTE, { l: light, b: base, d: dark }, 3, 2 + dy));
  g.drawImage(inked(16, 16, (q) => q.drawImage(body, 0, 0)), 0, 0);
  rect(g, "#ffffff", 4, 10 + dy, 2, 1);
  rect(g, "#ffffff", 4, 11 + dy, 1, 1);
  if (frame === 1) rect(g, "#ffffff", 7, 2 + dy, 2, 2);
  if (frame === 2) rect(g, "#ffffff", 9, 3 + dy, 3, 1);
  if (frame === 3) rect(g, "#ffffff", 7, 7 + dy, 1, 3);
  return out;
}

export function notePopArt(frame) {
  return plain(28, 28, (g) => {
    const o = 14;
    if (frame === 0) {
      star(g, "#ffe27a", o, o, 9);
      star(g, "#ffffff", o, o, 6);
      disc(g, "#ffffff", o, o, 4);
      return;
    }
    const r = [0, 8, 11, 12.5][frame];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.39;
      const x = o + Math.cos(a) * r;
      const y = o + Math.sin(a) * r;
      const s = [0, 3, 2, 1][frame];
      rect(g, i % 2 ? "#ffffff" : "#ffe27a", Math.round(x - s / 2), Math.round(y - s / 2), s, s);
      if (frame < 3) rect(g, i % 2 ? "#ffe27a" : "#ffffff", Math.round(o + Math.cos(a) * (r - 4) - 0.5), Math.round(o + Math.sin(a) * (r - 4) - 0.5), 1, 1);
    }
    if (frame === 1) star(g, "#ffffff", o, o, 4);
  });
}

export function ribbonArt(c) {
  const [base, dark, light] = PITCH[c];
  return plain(16, 6, (g) => {
    rect(g, INK, 0, 0, 16, 6);
    rect(g, light, 0, 1, 16, 1);
    rect(g, base, 0, 2, 16, 2);
    rect(g, dark, 0, 4, 16, 1);
    for (const x of [0, 8]) {
      rect(g, "#ffffff", x + 1, 2, 3, 1);
      rect(g, light, x + 2, 3, 3, 1);
    }
  });
}

export const drumHeight = (wTiles) => Math.round(wTiles * 5) + 4;

export function drumArt(wTiles, hit) {
  const w = px(wTiles);
  const h = drumHeight(wTiles);
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const m = w / 2;
  const bowl = inked(w, h, (q) => {
    const top = 6;
    const deep = h - top - 4;
    for (let i = 0; i < deep; i++) {
      const half = (m - 2) * Math.sqrt(1 - ((i + 0.5) / deep) ** 2.4);
      const x0 = Math.round(m - half);
      const ww = Math.round(half * 2);
      rect(q, "#d9713a", x0, top + i, ww, 1);
      rect(q, "#ffb070", x0 + Math.round(ww * 0.14), top + i, Math.max(1, Math.round(ww * 0.16)), 1);
      rect(q, "#9c4528", x0 + Math.round(ww * 0.72), top + i, ww - Math.round(ww * 0.72), 1);
    }
    rect(q, "#6a748b", m - 3, h - 5, 6, 2);
    rect(q, "#98a2b6", m - 7, h - 3, 14, 2);
    rect(q, "#cfd6e2", m - 7, h - 3, 14, 1);
  });
  g.drawImage(bowl, 0, 0);
  rect(g, INK, 0, 3, w, 5);
  rect(g, "#ffc53d", 1, 4, w - 2, 3);
  rect(g, "#fff0a0", 1, 4, w - 2, 1);
  rect(g, "#c98a1c", 1, 6, w - 2, 1);
  const lugs = Math.max(2, Math.round(w / 11));
  for (let i = 0; i < lugs; i++) {
    const x = Math.round(3 + ((w - 9) * i) / (lugs - 1));
    rect(g, INK, x, 5, 3, 6);
    rect(g, "#ffe07a", x + 1, 5, 1, 5);
  }
  if (!hit) {
    rect(g, INK, 1, 0, w - 2, 4);
    rect(g, INK, 0, 1, w, 3);
    rect(g, "#fff4d8", 1, 1, w - 2, 2);
    rect(g, "#ffffff", 2, 1, w - 4, 1);
    return c;
  }
  g.clearRect(0, 0, w, 3);
  rect(g, INK, 0, 2, w, 3);
  for (let x = 1; x < w - 1; x++) {
    const d = Math.round(Math.sin(((x + 0.5) / w) * Math.PI) * 3);
    rect(g, INK, x, 1 + d, 1, 4);
    rect(g, "#ffffff", x, 2 + d, 1, 2);
  }
  rect(g, "#fff4d8", 1, 2, 2, 2);
  rect(g, "#fff4d8", w - 3, 2, 2, 2);
  return c;
}

export const STEP_H = { xylo: 8, key: 12, crystal: 20 };

export function stepArt(kind, wTiles, c, lit) {
  const w = px(wTiles);
  const h = STEP_H[kind];
  const [base, dark, light] = PITCH[c];
  const out = canvas(w, h);
  const g = out.getContext("2d");
  if (kind === "xylo") {
    const t = lit ? [light, base, "#ffffff"] : [base, dark, light];
    outlineBox(g, 0, 0, w, 8, t[0], INK);
    rect(g, t[2], 1, 1, w - 2, 2);
    rect(g, t[1], 1, 6, w - 2, 1);
    if (w > 16) for (const x of [4, w - 7]) {
      disc(g, INK, x + 1.5, 4.5, 1.6);
      rect(g, "#cfd6e2", x + 1, 4, 1, 1);
    }
    return out;
  }
  if (kind === "key") {
    const t = lit ? [base, dark, light] : ["#fff4e0", "#c9b8a8", "#ffffff"];
    outlineBox(g, 0, 0, w, 12, t[0], INK);
    rect(g, t[2], 1, 1, w - 2, 2);
    rect(g, t[1], 1, 10, w - 2, 1);
    if (w > 12) rect(g, t[1], w - 2, 3, 1, 8);
    rect(g, lit ? "#ffffff" : base, w > 12 ? 3 : 2, 6, w > 12 ? w - 7 : w - 4, 3);
    return out;
  }
  const n = Math.max(1, Math.round(w / 10));
  for (let i = 0; i < n; i++) {
    const x0 = Math.round((i * w) / n);
    const m = Math.round(((i + 1) * w) / n) - x0;
    const t = lit ? ["#ffffff", light, "#ffffff"] : [base, dark, light];
    g.drawImage(inked(m, h, (q) => prism(q, 1, 1, m - 2, h - 1, t, (c + i) % 2), lit ? base : INK), x0, 0);
  }
  return out;
}

export function prism(g, x0, y0, w, h, t, flip, gloom = null) {
  const apex = flip ? w - 1 - Math.round(w * 0.28) : Math.round(w * 0.28);
  for (let x = 0; x < w; x++) {
    const steep = flip ? x > apex : x < apex;
    const top = Math.round(Math.abs(x - apex) * (steep ? 1.3 : 0.75));
    const u = (flip ? w - x - 0.5 : x + 0.5) / w;
    const side = u < 0.34 ? (flip ? t[0] : t[2]) : u < 0.68 ? (flip ? t[2] : t[0]) : t[1];
    const cut = Math.round(w * 0.55 + (1 - u) * w * 0.9);
    for (let y = top; y < h; y++) {
      const col = y < cut && u > 0.3 ? (u > 0.8 ? t[0] : t[2]) : y === cut && u > 0.3 ? "#ffffff" : side;
      rect(g, gloom ? gloom(col, y0 + y) : col, x0 + x, y0 + y, 1, 1);
    }
  }
}

export function glowArt(c) {
  const out = canvas(32, 40);
  const g = out.getContext("2d");
  for (const [r, a] of [[15.5, 0.14], [11, 0.2], [7, 0.26]]) {
    g.globalAlpha = a;
    disc(g, PITCH[c][0], 16, 18, r, r * 1.15);
  }
  return out;
}

export function pipeArt(wTiles) {
  const w = px(wTiles);
  const c = canvas(w, 32);
  const g = c.getContext("2d");
  const tone = (k) => (k < 0.1 ? "#c98a2c" : k < 0.22 ? "#ffd86b" : k < 0.36 ? "#fff6c0" : k < 0.62 ? "#ffd04d" : k < 0.82 ? "#dd9a30" : "#a8661e");
  for (let x = 2; x < w - 2; x++) rect(g, tone((x - 1.5) / (w - 3)), x, 5, 1, 27);
  rect(g, INK, 1, 5, 1, 27);
  rect(g, INK, w - 2, 5, 1, 27);
  outlineBox(g, 0, 0, w, 6, "#ffd34d", INK);
  rect(g, "#fffbe0", 1, 1, w - 2, 2);
  rect(g, "#c98a1c", 1, 4, w - 2, 1);
  const mw = Math.round((w - 6) / 2) * 2;
  const x0 = Math.round((w - mw) / 2);
  rect(g, INK, x0, 13, mw, 7);
  rect(g, INK, x0 + 1, 11, mw - 2, 2);
  rect(g, INK, x0 + 2, 10, mw - 4, 1);
  rect(g, "#6a2c34", x0 + 1, 14, mw - 2, 3);
  rect(g, "#fffbe0", x0 + 1, 18, mw - 2, 1);
  rect(g, "#ffe07a", x0 + 1, 17, mw - 2, 1);
  return c;
}

function crateBox(g, x, y, w, h, k) {
  const t = [["#d99a58", "#9c6236", "#ffcf8e", "#6e432c"], ["#c98448", "#8e5630", "#f0b878", "#643c28"], ["#e2a868", "#a86e40", "#ffdca0", "#744830"]][k % 3];
  rect(g, INK, x, y, w, h);
  rect(g, t[0], x + 1, y + 1, w - 2, h - 2);
  for (let i = y + 5; i < y + h - 3; i += 4) rect(g, t[1], x + 2, i, w - 4, 1);
  rect(g, t[3], x + 1, y + 1, 2, h - 2);
  rect(g, t[3], x + w - 3, y + 1, 2, h - 2);
  for (let i = 0; i < h - 4; i++) rect(g, t[3], x + 2 + Math.round((i * (w - 6)) / Math.max(1, h - 5)), y + 2 + i, 2, 1);
  rect(g, t[2], x + 1, y + 1, w - 2, 1);
  rect(g, t[1], x + 1, y + h - 2, w - 2, 1);
}

function rockFace(g, w, h, tones, size) {
  const spots = [];
  const cols = Math.max(1, Math.round(w / size));
  const rows = Math.max(1, Math.round(h / (size * 0.8)));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols + 1; c++) {
    const s = hash(r * 31 + c * 7 + w);
    spots.push([((c + (r % 2 ? 0 : 0.5) + ((s % 5) - 2) / 12) * w) / cols, ((r + 0.5 + (((s >>> 4) % 5) - 2) / 14) * h) / rows, s]);
  }
  const near = (x, y) => {
    let a = 1e9;
    let b = 1e9;
    let k = 0;
    spots.forEach(([sx, sy], i) => {
      const d = Math.hypot(x - sx, (y - sy) * 1.2);
      if (d < a) {
        b = a;
        a = d;
        k = i;
      } else if (d < b) b = d;
    });
    return [k, b - a];
  };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const corner = Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y);
    if (corner < 4) continue;
    const [k, gap] = near(x + 0.5, y + 0.5);
    const [sx, sy] = spots[k];
    const lit = (x - sx) * 0.7 + (y - sy);
    rect(g, gap < 1.3 ? INK : gap < 2.6 && lit < 0 ? tones[2] : lit > size * 0.22 ? tones[1] : tones[0], x, y, 1, 1);
  }
}

const ROCK = ["#b49a8a", "#7c665e", "#ecd8c0"];

export function burstArt(kind, wTiles, hTiles) {
  const w = px(wTiles);
  const h = px(hTiles);
  if (kind === "rock") return inked(w, h, (g) => rockFace(g, w, h, ROCK, 13));
  const c = canvas(w, h);
  const g = c.getContext("2d");
  if (kind === "crates") {
    const cols = Math.max(1, Math.round(w / 15));
    const rows = Math.max(1, Math.round(h / 14));
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const x0 = Math.round((i * (w - 1)) / cols);
      const x1 = Math.round(((i + 1) * (w - 1)) / cols) + 1;
      const y0 = Math.round((r * (h - 1)) / rows);
      const y1 = Math.round(((r + 1) * (h - 1)) / rows) + 1;
      crateBox(g, x0, y0, x1 - x0, y1 - y0, hash(r * 5 + i * 3) % 3);
    }
    return c;
  }
  const t = ["#d99a58", "#9c6236", "#ffcf8e"];
  const n = Math.max(2, Math.round(w / 7));
  rect(g, INK, 0, 1, w, h - 1);
  for (let i = 0; i < n; i++) {
    const x0 = Math.round((i * (w - 1)) / n);
    const x1 = Math.round(((i + 1) * (w - 1)) / n);
    const y0 = i % 2;
    rect(g, INK, x0, y0, x1 - x0 + 1, h - y0);
    rect(g, t[0], x0 + 1, y0 + 1, x1 - x0 - 1, h - y0 - 2);
    rect(g, t[2], x0 + 1, y0 + 1, 1, h - y0 - 2);
    rect(g, t[1], x1 - 1, y0 + 2, 1, h - y0 - 3);
  }
  for (const y of [Math.round(h * 0.16), Math.round(h * 0.74)]) {
    rect(g, INK, 0, y, w, 6);
    rect(g, "#b9763e", 1, y + 1, w - 2, 4);
    rect(g, "#f0b878", 1, y + 1, w - 2, 1);
    for (let x = 4; x < w - 3; x += 7) rect(g, "#fff0d0", x, y + 2, 1, 1);
  }
  const m = Math.round(w / 2);
  const y = Math.round(h * 0.46);
  const r = Math.min(8, w * 0.38);
  disc(g, INK, m, y, r + 1);
  disc(g, "#ff5d68", m, y, r);
  disc(g, "#fff4e2", m, y, r * 0.68);
  disc(g, "#ff5d68", m, y, r * 0.34);
  return c;
}

export function burstBitArt(kind, i) {
  if (kind === "rock") return inked(12, 12, (g) => {
    const rows = [[[3, 5], [2, 8], [1, 10], [1, 10], [1, 9], [2, 7], [3, 4]], [[4, 5], [2, 8], [2, 8], [1, 8], [2, 5]], [[3, 4], [2, 7], [2, 7], [3, 5]], [[4, 3], [3, 5], [3, 4]]][i];
    const y0 = 6 - (rows.length >> 1);
    rows.forEach(([x, n], k) => {
      rect(g, ROCK[0], x, y0 + k, n, 1);
      rect(g, ROCK[1], x + Math.ceil(n * 0.65), y0 + k, n - Math.ceil(n * 0.65), 1);
      if (k === rows.length - 1) rect(g, ROCK[1], x, y0 + k, n, 1);
      if (k < 2) rect(g, ROCK[2], x, y0 + k, Math.ceil(n * 0.6), 1);
    });
  });
  const t = kind === "crates" ? ["#d99a58", "#7a4a2e", "#ffcf8e"] : ["#d99a58", "#9c6236", "#ffcf8e"];
  return inked(12, 12, (g) => {
    if (i === 0) {
      line(g, t[0], 1, 8, 8, 1, 3);
      line(g, t[2], 1, 8, 8, 1, 1);
    } else if (i === 1) {
      line(g, t[0], 2, 2, 8, 7, 3);
      line(g, t[2], 2, 2, 8, 7, 1);
    } else if (i === 2) {
      rect(g, t[0], 2, 4, 8, 4);
      rect(g, t[2], 2, 4, 8, 1);
      rect(g, t[1], 4, 5, 1, 3);
    } else {
      rect(g, t[0], 4, 3, 4, 6);
      rect(g, t[2], 4, 3, 1, 6);
      rect(g, t[1], 4, 8, 4, 1);
    }
  });
}

export function bubbleArt(frame) {
  return plain(28, 28, (g) => {
    const o = 14;
    if (frame < 2) {
      const [rx, ry] = frame ? [12.4, 13.4] : [13.4, 12.6];
      disc(g, INK, o, o, rx, ry);
      g.globalCompositeOperation = "destination-out";
      disc(g, "#000000", o, o, rx - 1, ry - 1);
      g.globalCompositeOperation = "source-over";
      const shell = plain(28, 28, (q) => {
        disc(q, "#8fdcff", o, o, rx - 1, ry - 1);
        q.globalCompositeOperation = "destination-out";
        disc(q, "#000000", o, o, rx - 2.4, ry - 2.4);
      });
      g.globalAlpha = 0.24;
      disc(g, "#bfeeff", o, o, rx - 1, ry - 1);
      g.globalAlpha = 1;
      g.drawImage(shell, 0, 0);
      for (const [x, y, w, h] of [[6, 8, 2, 4], [7, 6, 2, 3], [9, 5, 3, 2], [20, 19, 2, 2], [18, 21, 2, 1]]) rect(g, "#ffffff", x + frame, y, w, h);
      return;
    }
    const r = frame === 2 ? 12 : 12.8;
    const n = frame === 2 ? 10 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (frame === 2 ? 0 : 0.3);
      const x = Math.round(o + Math.cos(a) * r);
      const y = Math.round(o + Math.sin(a) * r);
      const s = frame === 2 ? 3 : 1;
      if (s > 1) {
        rect(g, INK, x - 2, y - 1, 4, 2);
        rect(g, INK, x - 1, y - 2, 2, 4);
        rect(g, i % 2 ? "#ffffff" : "#8fdcff", x - 1, y - 1, 2, 2);
      } else rect(g, "#ffffff", x - 1, y - 1, 2, 2);
    }
  });
}

const CRACKS = [
  [[6, 1, 8, 4], [8, 4, 6, 6]],
  [[15, 5, 12, 7], [12, 7, 13, 10], [8, 4, 10, 6]],
  [[2, 11, 5, 9], [5, 9, 6, 6], [5, 9, 8, 12], [12, 1, 11, 4], [11, 4, 12, 7]],
  [[8, 12, 7, 15], [13, 10, 16, 12], [13, 10, 11, 14], [1, 5, 4, 6], [4, 6, 6, 6], [10, 6, 11, 4]],
];

export function cubeArt(stage) {
  return plain(18, 16, (g) => {
    g.globalAlpha = 0.5;
    rect(g, "#8fdcff", 1, 1, 16, 14);
    g.globalAlpha = 0.45;
    rect(g, "#ffffff", 1, 1, 16, 3);
    rect(g, "#4a9ad8", 14, 4, 3, 11);
    rect(g, "#4a9ad8", 1, 13, 13, 2);
    g.globalAlpha = 1;
    rect(g, INK, 1, 0, 16, 1);
    rect(g, INK, 1, 15, 16, 1);
    rect(g, INK, 0, 1, 1, 14);
    rect(g, INK, 17, 1, 1, 14);
    rect(g, "#ffffff", 1, 1, 16, 1);
    rect(g, "#e4f8ff", 1, 2, 1, 12);
    rect(g, "#5fb4e8", 1, 14, 16, 1);
    rect(g, "#5fb4e8", 16, 2, 1, 12);
    for (const [x, y] of [[3, 6], [4, 5], [5, 4], [3, 8], [4, 7], [5, 6]]) rect(g, "#ffffff", x, y, 1, 1);
    for (let i = 0; i < stage; i++) for (const [x0, y0, x1, y1] of CRACKS[i]) line(g, INK, x0, y0, x1, y1);
    if (stage > 2) {
      g.clearRect(0, 0, 2, 2);
      rect(g, INK, 2, 0, 1, 2);
      rect(g, INK, 0, 2, 2, 1);
    }
    if (stage > 3) {
      g.clearRect(15, 13, 3, 3);
      rect(g, INK, 14, 13, 1, 3);
      rect(g, INK, 15, 12, 3, 1);
    }
  });
}

export function cubeBitArt(i) {
  return inked(8, 8, (g) => {
    const [w, h] = [[6, 5], [5, 4], [4, 5], [3, 3]][i];
    const x = Math.round(4 - w / 2);
    const y = Math.round(4 - h / 2);
    rect(g, "#a8e4fa", x, y, w, h);
    rect(g, "#ffffff", x, y, w - 1, 1);
    rect(g, "#ffffff", x, y, 1, h - 1);
    rect(g, "#5fb4e8", x + w - 1, y + 1, 1, h - 1);
  });
}

export function frostArt(wTiles, frame) {
  const w = px(wTiles);
  const c = canvas(w, 8);
  const g = c.getContext("2d");
  outlineBox(g, 1, 0, w - 2, 8, "#5f7fb0", INK);
  rect(g, "#b4d8f4", 2, 1, w - 4, 1);
  rect(g, INK, 0, 5, w, 3);
  rect(g, "#7f9fcc", 1, 6, w - 2, 1);
  rect(g, "#3f5a88", 1, 7, w - 2, 1);
  rect(g, INK, 3, 2, w - 6, 3);
  const n = Math.max(1, Math.floor((w - 6) / 5));
  const x0 = Math.round((w - n * 5 + 2) / 2);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 5;
    rect(g, ["#2f4a78", "#5fb4e8", "#a8ecff"][frame], x, 3, 3, 2);
    if (frame) rect(g, frame === 2 ? "#ffffff" : "#a8ecff", x, 3, frame === 2 ? 3 : 1, 1);
  }
  rect(g, "#ffffff", 2, 1, 3, 1);
  rect(g, "#ffffff", w - 5, 1, 3, 1);
  if (frame) {
    rect(g, "#ffffff", 1, 6, 3, 1);
    rect(g, "#ffffff", w - 4, 6, 3, 1);
  }
  return c;
}

export function mistArt(frame) {
  return plain(16, 16, (g) => {
    const spots = [
      [[8, 8, 3.4]],
      [[7, 9, 4.4], [10.5, 6.5, 3]],
      [[6, 9.5, 4.4], [11, 7, 4], [8, 4.5, 2.5]],
      [[4, 11, 2.4], [12, 9, 2.6], [8, 4, 2]],
    ][frame];
    g.globalAlpha = 0.85;
    for (const [x, y, r] of spots) disc(g, "#8fd4f8", x + 0.7, y + 0.7, r);
    g.globalAlpha = 1;
    for (const [x, y, r] of spots) disc(g, "#e8faff", x, y, r - 0.6);
    for (const [x, y] of [[[8, 8]], [[4, 5], [12, 11]], [[3, 4], [13, 12], [2, 13]], [[8, 9], [2, 6], [14, 4]]][frame]) {
      rect(g, "#ffffff", x - 1, y, 3, 1);
      rect(g, "#ffffff", x, y - 1, 1, 3);
    }
  });
}

export const DRILL_W = 128;
export const DRILL_H = 104;

const T_STEEL = ["#98a2b6", "#6a748b", "#cfd6e2", "#454d62"];
const T_BRASS = ["#e8a94a", "#b0702c", "#ffdc8a"];

function hazard(g, x0, y0, w, h) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) rect(g, (((x - y) % 10) + 10) % 10 < 5 ? "#ffb12e" : "#2b2d44", x, y, 1, 1);
}

function noseDrill(q, x0, x1, cy, R, frame) {
  const S = T_STEEL;
  for (let x = x0; x <= x1; x++) {
    const u = (x1 + 1 - x) / (x1 + 1 - x0);
    for (let y = cy - R - 3; y <= cy + R + 3; y++) {
      const half = R * u ** 0.9;
      const v = (y + 0.5 - cy) / Math.max(1, half);
      if (Math.abs(v) > 1.12) continue;
      const turn = u * 3.6 + Math.asin(Math.max(-1, Math.min(1, v))) / (Math.PI * 1.25) + frame / 4;
      const k = ((turn % 1) + 1) % 1;
      if (Math.abs(v) > (k < 0.36 ? 1.1 : 0.9)) continue;
      const tone = v < -0.45 ? 2 : v < 0.3 ? 0 : 1;
      const blade = ["#ffd34d", "#e0962a", "#fff6c0"];
      rect(q, k < 0.36 ? blade[tone] : k < 0.44 ? INK : [S[1], S[3], S[0]][tone], x, y, 1, 1);
    }
  }
}

function grumpEye(g, x, y, r, lid, tilt) {
  disc(g, INK, x, y, r + 2);
  disc(g, "#ffe8d8", x, y, r);
  disc(g, "#ff4a3a", x + r * 0.32, y + 1, r * 0.66);
  disc(g, "#8f1626", x + r * 0.42, y + 1, r * 0.34);
  rect(g, "#ffffff", Math.round(x + r * 0.42), Math.round(y - r * 0.3), 2, 2);
  for (let i = -Math.ceil(r + 1); i <= r + 1; i++) {
    const half = Math.sqrt(Math.max(0, (r + 1) ** 2 - i * i));
    const top = Math.round(y - half);
    const down = Math.round(y - r + lid * 2 * r + i * tilt);
    if (down <= top) continue;
    const to = Math.min(down, Math.round(y + half));
    rect(g, T_STEEL[1], Math.round(x + i - 0.5), top, 1, to - top);
    rect(g, INK, Math.round(x + i - 0.5), to, 1, 2);
  }
}

export function drillArt(frame) {
  const c = canvas(DRILL_W, DRILL_H);
  const g = c.getContext("2d");
  const S = T_STEEL;
  const bob = [0, 1, 1, 0][frame];
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => {
    disc(q, "#3a4058", 14, 93, 10);
    disc(q, "#3a4058", 74, 93, 10);
    rect(q, "#3a4058", 14, 83, 60, 20);
  }), 0, 0);
  const off = frame * 2;
  for (let i = 0; i < 8; i++) {
    const x = ((i * 8 + off) % 60) + 14;
    rect(g, "#6a748b", x, 83, 4, 2);
    rect(g, "#6a748b", 84 - x, 101, 4, 2);
  }
  for (const x of [14, 34, 54, 74]) {
    disc(g, INK, x, 93, 7);
    disc(g, "#ffb12e", x, 93, 6);
    disc(g, "#ffd873", x - 0.8, 92, 4.4);
    disc(g, INK, x, 93, 2.4);
    const a = (frame * Math.PI) / 8;
    for (const k of [0, Math.PI / 2]) line(g, "#b0702c", Math.round(x - 0.5 - Math.cos(a + k) * 4), Math.round(92.5 - Math.sin(a + k) * 4), Math.round(x - 0.5 + Math.cos(a + k) * 4), Math.round(92.5 + Math.sin(a + k) * 4));
    disc(g, INK, x, 93, 1.6);
  }
  g.save();
  g.translate(0, bob);
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => {
    for (const [x, y] of [[4, 22], [14, 14]]) {
      rect(q, S[1], x, y, 7, 30);
      rect(q, S[0], x, y, 4, 30);
      rect(q, S[2], x + 1, y, 1, 30);
      rect(q, T_BRASS[1], x - 2, y - 3, 11, 5);
      rect(q, T_BRASS[0], x - 2, y - 3, 11, 3);
      rect(q, T_BRASS[2], x - 2, y - 3, 11, 1);
    }
  }), 0, 0);
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => {
    for (let y = 12; y < 84; y++) for (let x = 4; x < 88; x++) {
      const u = (x + 0.5 - 46) / 39;
      const v = (y + 0.5 - 50) / 38;
      const d = Math.abs(u) ** 2.7 + Math.abs(v) ** 2.7;
      if (d > 1 || (y > 80 && Math.abs(u) > 0.8)) continue;
      const lit = u * 0.7 + v;
      rect(q, lit < -0.95 ? S[2] : lit < 0.62 ? S[0] : S[1], x, y, 1, 1);
    }
  }), 0, 0);
  const inside = (y) => Math.floor(39 * Math.max(0, 1 - (Math.abs(y + 0.5 - 50) / 38) ** 2.7) ** (1 / 2.7));
  for (let y = 74; y < 82; y++) {
    const half = inside(y);
    rect(g, y === 74 ? INK : "#2b2d44", 46 - half, y, half * 2, 1);
    if (y > 74) for (let x = 46 - half; x < 46 + half; x++) if ((((x - y) % 10) + 10) % 10 < 5) rect(g, "#ffb12e", x, y, 1, 1);
  }
  for (const [x, y] of [[13, 34], [11, 48], [13, 62], [24, 20], [31, 68]]) {
    disc(g, INK, x + 1, y + 1, 1.8);
    rect(g, S[2], x, y, 1, 1);
  }
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => {
    disc(q, "#ffb12e", 50, 17, 25, 13);
    q.clearRect(20, 18, 62, 14);
    disc(q, "#ffd34d", 47, 16.5, 20, 10.6);
    q.clearRect(20, 18, 62, 14);
    disc(q, "#fff0a0", 40, 10, 6, 2.4);
    rect(q, "#d98a1c", 20, 17, 64, 4);
    rect(q, "#ffe07a", 20, 17, 64, 1);
  }), 0, 0);
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => {
    disc(q, S[1], 70, 11, 6.4);
    disc(q, "#fff2b0", 71, 11, 4.8);
    disc(q, "#ffffff", 72, 10.4, 2.6);
  }), 0, 0);
  const mx = 52;
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => {
    for (let i = -22; i <= 20; i++) {
      const y = 63 + Math.round((i * i) / 90) * -1 + 3;
      const deep = Math.round(9 * Math.sqrt(1 - (i / 23) ** 2));
      rect(q, "#5a1a2c", mx + i, y - 1, 1, deep);
    }
    disc(q, "#ff7a8c", mx + 2, 72, 8, 2);
  }), 0, 0);
  for (const [x, w, h] of [[mx - 15, 7, 7], [mx + 5, 8, 8]]) {
    rect(g, INK, x - 1, 70 - h, w + 2, h + 2);
    rect(g, "#fff4e2", x, 71 - h, w, h);
    rect(g, "#ffffff", x, 71 - h, 2, h - 1);
    rect(g, "#d8c8b8", x, 70, w, 1);
  }
  disc(g, "#ff9a86", 28, 57, 5, 3);
  grumpEye(g, 39, 37, 9, 0.34, 0.24);
  grumpEye(g, 62, 36, 10, 0.16, -0.18);
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => {
    for (let y = 30; y < 74; y++) for (let x = 76; x < 84; x++) {
      const v = Math.abs(y + 0.5 - 52) / 21;
      if (v > 1 - (x < 78 ? 0.08 : 0)) continue;
      rect(q, y < 40 ? T_BRASS[2] : y < 60 ? T_BRASS[0] : T_BRASS[1], x, y, 1, 1);
    }
  }), 0, 0);
  g.drawImage(inked(DRILL_W, DRILL_H, (q) => noseDrill(q, 84, 126, 52, 19, frame)), 0, 0);
  for (let i = 0; i < 9; i++) rect(g, INK, 77 + (i % 2), 34 + i * 4, 6, 1);
  g.restore();
  return c;
}
