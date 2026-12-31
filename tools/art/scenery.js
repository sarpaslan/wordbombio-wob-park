import { INK, canvas, rect, blob, hash, outlineBox, disc, wedge, line, stamp, inked, paw, mix } from "./core.js";
import { THEMES, lookOf, showOf } from "./themes.js";
import * as V from "./valley.js";
import * as F from "./fair.js";

function treeArt(T, theme) {
  const c = inked(40, 46, (g) => {
    rect(g, T.bark, 18, 24, 5, 22);
    rect(g, mix(T.bark, "#ffffff", 0.2), 18, 24, 1, 22);
  });
  const L = T.leaf;
  c.getContext("2d").drawImage(inked(40, 46, (g) => {
    for (const [x, y, r] of [[12, 22, 9], [28, 21, 9], [20, 13, 11]]) blob(g, L[0], x, y, r, r - 1);
    for (const [x, y, r] of [[11, 20, 7], [27, 19, 7], [19, 11, 9]]) blob(g, L[1], x, y, r, r - 2);
    for (const [x, y, r] of [[9, 17, 3], [24, 15, 3], [16, 6, 4]]) blob(g, L[2], x, y, r, r - 1);
    if (theme === 0) for (const [x, y] of [[8, 23], [29, 24], [21, 17]]) {
      rect(g, "#d9483f", x, y, 3, 3);
      rect(g, "#ff8b7a", x, y, 2, 2);
    }
    if (theme === 2) for (const [x, y] of [[10, 24], [27, 25], [18, 18], [23, 9]]) rect(g, "#c8fff0", x, y, 1, 1);
  }), 0, 0);
  return c;
}

function bushArt(T) {
  return inked(26, 13, (g) => {
    const L = T.leaf;
    const lobes = [[7, 9.5, 6, 4.5], [19, 9.5, 6, 4.5], [13, 7.5, 7, 6.5]];
    for (const [x, y, rx, ry] of lobes) disc(g, L[0], x, y, rx, ry);
    rect(g, L[0], 1, 9, 24, 4);
    for (const [x, y, rx, ry] of lobes) disc(g, L[1], x - 0.5, y - 0.5, rx - 0.5, ry - 0.5);
    rect(g, L[1], 1, 8, 22, 3);
    for (const [x, y] of [[5, 7], [11, 3], [18, 7]]) blob(g, L[2], x, y, 2, 1);
    for (const [col, x, y] of [[T.accent[0], 8, 9], [T.accent[1], 16, 10]]) rect(g, col, x, y, 2, 2);
  });
}

function flowersArt(T) {
  const c = canvas(24, 10);
  const g = c.getContext("2d");
  [[0, 0], [6, 3], [12, 1], [18, 3]].forEach(([x, y], i) => {
    rect(g, INK, x + 1, y + 5, 3, 5 - y);
    rect(g, T.stem ?? T.top[2], x + 2, y + 5, 1, 5 - y);
    g.drawImage(inked(5, 5, (q) => {
      rect(q, T.accent[i], 1, 2, 3, 1);
      rect(q, T.accent[i], 2, 1, 1, 3);
      rect(q, i === 1 ? "#ff9b3d" : "#ffe07a", 2, 2, 1, 1);
    }), x, y);
  });
  return c;
}

function fenceArt() {
  return inked(32, 12, (g) => {
    for (const x of [4, 11, 19, 26]) {
      rect(g, "#f0e6d0", x, 1, 2, 11);
      rect(g, "#d8cbb0", x + 1, 2, 1, 10);
    }
    for (const y of [3, 8]) {
      rect(g, "#f0e6d0", 1, y, 30, 1);
      rect(g, "#d8cbb0", 1, y + 1, 30, 1);
    }
  });
}

function lampArt(theme) {
  const [body, shine] = theme === 1 ? ["#4b5a6e", "#7f92a8"] : ["#565d75", "#8b93b8"];
  const c = inked(12, 32, (g) => {
    rect(g, body, 5, 10, 2, 22);
    rect(g, shine, 5, 10, 1, 22);
    rect(g, body, 3, 30, 6, 2);
    rect(g, shine, 3, 30, 5, 1);
    rect(g, body, 1, 1, 10, 2);
    rect(g, shine, 1, 1, 9, 1);
    rect(g, "#ffe3a0", 2, 4, 8, 5);
    rect(g, "#fff8dc", 3, 5, 3, 3);
  });
  rect(c.getContext("2d"), INK, 2, 3, 8, 1);
  return c;
}

function paperLantern() {
  return inked(12, 32, (g) => {
    rect(g, "#5a4460", 5, 10, 2, 22);
    rect(g, "#8d6f92", 5, 10, 1, 22);
    rect(g, "#5a4460", 3, 30, 6, 2);
    rect(g, "#8d6f92", 3, 30, 5, 1);
    rect(g, "#d9693a", 4, 1, 4, 1);
    disc(g, "#ff9b5e", 6, 6, 5, 4);
    rect(g, "#d9693a", 2, 8, 8, 1);
    disc(g, "#ffcf6b", 6, 6, 3, 2);
    rect(g, "#fff0a0", 5, 5, 2, 2);
  });
}

function cratesArt() {
  const c = canvas(19, 18);
  const g = c.getContext("2d");
  const box = (x, y, h) => {
    rect(g, INK, x, y, 10, h);
    rect(g, "#c98a4b", x + 1, y + 1, 8, 8);
    rect(g, "#e6b07a", x + 1, y + 1, 8, 1);
    for (const k of [3, 6]) rect(g, "#8e5a2c", x + 1, y + k, 8, 1);
    rect(g, "#a8703a", x + 8, y + 2, 1, 7);
    for (const k of [2, 7]) rect(g, "#6b4226", x + k, y + 4, 1, 1), rect(g, "#6b4226", x + k, y + 7, 1, 1);
  };
  box(0, 9, 9);
  box(9, 9, 9);
  box(4, 0, 10);
  return c;
}

function prism(tones, W, H, [cx, w, h]) {
  return inked(W, H, (g) => {
    for (let i = 0; i < h; i++) {
      const ww = Math.min(w, 2 + 2 * i);
      const x = cx - ww / 2;
      const y = H - h + i;
      const a = Math.max(1, Math.round(ww * 0.4));
      const b = ww > 3 ? Math.round(ww * 0.28) : 0;
      rect(g, tones[1], x, y, ww, 1);
      rect(g, tones[0], x, y, a, 1);
      rect(g, tones[2], x + ww - b, y, b, 1);
    }
  });
}

function cog(tones, W, H, cx, cy, r, teeth, turn, depth, half) {
  return inked(W, H, (g) => {
    for (let y = Math.floor(cy - r); y < cy + r; y++) {
      for (let x = Math.floor(cx - r); x < cx + r; x++) {
        const px = x + 0.5 - cx;
        const py = y + 0.5 - cy;
        const d = Math.hypot(px, py);
        const step = (Math.PI * 2) / teeth;
        const a = Math.atan2(py, px) - turn;
        const off = a - Math.round(a / step) * step;
        const tooth = Math.abs(Math.sin(off)) * d < half && Math.cos(off) * d < r;
        if (d > r - depth && !tooth) continue;
        const lit = px + py < 0;
        let col = tones[0];
        if (d > r - depth - 2) col = lit ? tones[2] : tones[1];
        if (d < r * 0.4) col = lit ? tones[1] : tones[2];
        if (d < r * 0.24) col = INK;
        rect(g, col, x, y, 1, 1);
      }
    }
  });
}

function commonArt(kind, theme) {
  const T = THEMES[theme];
  if (kind === "tree") return treeArt(T, lookOf(theme));
  if (kind === "bush") return bushArt(T);
  if (kind === "flowers") return flowersArt(T);
  if (kind === "fence") return fenceArt();
  if (kind === "lamp") return lampArt(lookOf(theme));
  if (kind === "lantern") return paperLantern();
  if (kind === "crates") return cratesArt();
  return null;
}

const RED = ["#e9624f", "#b8423a", "#ff9a86"];
const GOLD = ["#ffc53d", "#d9912a", "#fff0a0"];
const STEEL = ["#98a2b6", "#6a748b", "#cfd6e2"];
const COAL = ["#363a55", "#272a42", "#5b6183"];

function tier(g, L, cx, y, w0, w1, h, seed) {
  wedge(g, L[1], cx, y, w0, w1, h);
  const half = Math.round(w1 / 2);
  for (let x = -half; x < half; x += 4) {
    rect(g, L[1], cx + x, y + h, 3, 1);
    rect(g, L[1], cx + x + 1, y + h + 1, 1, 1);
  }
  for (let i = 0; i < h; i++) {
    const w = Math.round(w0 + ((w1 - w0) * i) / (h - 1));
    rect(g, L[0], Math.round(cx + w / 2) - Math.max(1, Math.round(w * 0.24)), y + i, Math.max(1, Math.round(w * 0.24)), 1);
  }
  rect(g, L[0], cx - half + 1, y + h - 1, w1 - 2, 1);
  for (let i = 0; i < h - 3; i++) {
    const w = Math.round(w0 + ((w1 - w0) * i) / (h - 1));
    const x0 = Math.round(cx - w / 2);
    for (let k = 0; k < Math.max(1, Math.round(w * 0.68)); k++) if (i < h - 5 || hash(seed + x0 + k) % 2) rect(g, L[2], x0 + k, y + i, 1, 1);
  }
}

function pine(T) {
  return inked(30, 44, (g) => {
    rect(g, T.bark, 13, 36, 4, 8);
    rect(g, "#7d574a", 13, 36, 1, 8);
    tier(g, T.leaf, 15, 24, 10, 26, 12, 3);
    rect(g, T.leaf[0], 9, 24, 12, 2);
    tier(g, T.leaf, 15, 13, 8, 20, 11, 11);
    rect(g, T.leaf[0], 11, 13, 8, 2);
    tier(g, T.leaf, 15, 2, 2, 14, 11, 7);
  });
}

function sapling(T) {
  const L = T.leaf;
  return inked(16, 20, (g) => {
    rect(g, T.bark, 7, 16, 2, 4);
    for (const [y, w0, w1, h] of [[10, 6, 14, 6], [5, 4, 10, 6], [1, 2, 6, 5]]) {
      wedge(g, L[0], 8, y, w0, w1, h);
      for (let i = 0; i < h - 1; i++) {
        const w = 2 * Math.round((w0 + ((w1 - w0) * i) / (h - 1)) / 2);
        rect(g, i < 2 || (i === 2 && w > 8) ? L[2] : L[1], 8 - w / 2, y + i, Math.max(1, w / 2 + 1), 1);
      }
    }
  });
}

function snowdog() {
  return inked(22, 22, (g) => {
    disc(g, "#cfe0f2", 11, 16, 9, 7);
    disc(g, "#ffffff", 10, 15, 8, 6);
    disc(g, "#cfe0f2", 11, 7, 7, 6);
    disc(g, "#ffffff", 10.5, 6.5, 6, 5);
    rect(g, "#8a6a5a", 2, 3, 3, 7);
    rect(g, "#a98672", 2, 3, 1, 6);
    rect(g, "#8a6a5a", 17, 3, 3, 7);
    rect(g, "#a98672", 17, 3, 1, 6);
    rect(g, INK, 8, 5, 2, 2);
    rect(g, INK, 13, 5, 2, 2);
    rect(g, INK, 10, 8, 3, 1);
    rect(g, "#ff6a8c", 11, 9, 1, 2);
    rect(g, "#ff6b7d", 5, 11, 12, 2);
    rect(g, "#cc4a62", 5, 12, 12, 1);
    rect(g, "#ff6b7d", 14, 12, 3, 5);
    rect(g, "#cc4a62", 14, 16, 3, 1);
    rect(g, INK, 9, 16, 1, 1);
    rect(g, INK, 9, 19, 1, 1);
  });
}

function sled() {
  const c = inked(32, 13, (g) => {
    const run = "#e2b48c";
    rect(g, run, 6, 11, 24, 1);
    for (const [x, y, w, h] of [[4, 10, 2, 1], [3, 9, 1, 1], [2, 5, 1, 4], [3, 4, 2, 1], [5, 11, 1, 1], [3, 8, 1, 1], [3, 5, 1, 1]]) rect(g, run, x, y, w, h);
    for (const x of [9, 24]) rect(g, "#8a5a46", x, 7, 2, 4);
    rect(g, RED[0], 5, 4, 26, 3);
    rect(g, RED[2], 5, 4, 25, 1);
    rect(g, RED[1], 5, 6, 26, 1);
  });
  c.getContext("2d").drawImage(inked(32, 13, (g) => {
    rect(g, "#ffffff", 17, 2, 11, 2);
    rect(g, "#ffffff", 19, 1, 7, 1);
    rect(g, "#cfe0f2", 17, 3, 11, 1);
  }), 0, 0);
  return c;
}

function cluster(tones, w, h, list) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  for (const s of list) g.drawImage(prism(tones, w, h, s), 0, 0);
  return c;
}

function cabin(T) {
  return inked(58, 46, (g) => {
    rect(g, "#7888b4", 40, 4, 7, 14);
    rect(g, "#92a2ca", 40, 4, 2, 14);
    rect(g, "#ffffff", 39, 2, 9, 3);
    rect(g, T.wall[0], 7, 22, 44, 24);
    for (let y = 22; y < 46; y += 4) {
      rect(g, T.wall[2], 7, y, 44, 1);
      rect(g, T.wall[1], 7, y + 3, 44, 1);
    }
    for (const x of [5, 50]) for (let y = 23; y < 46; y += 4) {
      rect(g, "#ecc9a2", x, y, 3, 3);
      rect(g, T.wall[1], x + 1, y + 1, 1, 1);
    }
    wedge(g, "#e3f0fb", 29, 6, 6, 56, 16);
    wedge(g, "#ffffff", 28, 6, 4, 50, 14);
    rect(g, "#b4d0ec", 1, 21, 56, 2);
    for (const [x, k] of [[4, 3], [9, 2], [16, 4], [23, 2], [30, 3], [38, 2], [44, 4], [52, 3]]) rect(g, "#e3f0fb", x, 23, 2, k);
    for (const x of [13, 33]) {
      rect(g, INK, x, 28, 12, 11);
      rect(g, "#ffc96b", x + 1, 29, 10, 9);
      rect(g, "#ffe9b0", x + 2, 30, 4, 3);
      rect(g, INK, x + 5, 29, 1, 9);
      rect(g, INK, x + 1, 33, 10, 1);
      rect(g, "#ffffff", x - 1, 39, 14, 2);
    }
  });
}

function flags(T) {
  return inked(50, 28, (g) => {
    for (const x of [2, 45]) {
      rect(g, T.bark, x, 2, 3, 26);
      rect(g, "#8a6256", x, 2, 1, 26);
      rect(g, "#ffffff", x, 1, 3, 2);
    }
    const cols = ["#7EB6FF", "#FFE07A", "#FF8C8C", "#96E6A1", "#ffffff", "#C3A2FF"];
    const sag = (x) => 4 + Math.round(Math.sin(((x - 4.5) / 40) * Math.PI) * 7);
    for (let x = 5; x < 45; x++) rect(g, "#8a6256", x, sag(x), 1, 1);
    for (let i = 0; i < 6; i++) {
      const x = 7 + i * 6 + (i > 2 ? 1 : 0);
      const y = sag(x + 2) + 1;
      for (const [k, w] of [[0, 5], [1, 5], [2, 5], [3, 3], [4, 3], [5, 1]]) {
        rect(g, mix(cols[i], INK, 0.2), x + (5 - w) / 2, y + k, w, 1);
        rect(g, cols[i], x + (5 - w) / 2, y + k, Math.ceil(w * 0.6), 1);
      }
    }
  });
}

function drift() {
  const c = inked(28, 12, (g) => {
    rect(g, "#fff4d8", 17, 1, 3, 3);
    rect(g, "#fff4d8", 21, 1, 3, 3);
    rect(g, "#fff4d8", 18, 3, 5, 1);
    rect(g, "#fff4d8", 19, 4, 3, 6);
    rect(g, "#d9c4a8", 21, 4, 1, 6);
    rect(g, "#d9c4a8", 23, 2, 1, 2);
  });
  c.getContext("2d").drawImage(inked(28, 12, (g) => {
    disc(g, "#cfe0f2", 14, 12.5, 13, 4.5);
    disc(g, "#cfe0f2", 11, 12, 9, 7);
    disc(g, "#ffffff", 13, 12, 11.5, 3.6);
    disc(g, "#ffffff", 10, 12, 7.6, 6.2);
  }), 0, 0);
  return c;
}

function furnace(T) {
  return inked(42, 44, (g) => {
    rect(g, STEEL[1], 16, 1, 10, 14);
    rect(g, STEEL[0], 16, 1, 6, 14);
    rect(g, STEEL[2], 17, 1, 1, 14);
    rect(g, STEEL[2], 14, 3, 14, 2);
    rect(g, STEEL[1], 14, 5, 14, 1);
    disc(g, T.soil[0], 21, 26, 19, 14);
    rect(g, T.soil[0], 2, 26, 38, 18);
    for (let y = 14; y < 44; y += 4) {
      const half = y < 26 ? Math.floor(19 * Math.sqrt(Math.max(0, 1 - ((y - 26) / 14) ** 2))) - 1 : 19;
      rect(g, T.soil[2], 21 - half, y, half * 2, 1);
      for (let x = 4 + (y % 8 ? 4 : 0); x < 40; x += 8) if (Math.abs(x - 21) < half) rect(g, T.soil[2], x, y, 1, 4);
    }
    rect(g, T.soil[3], 3, 25, 3, 2);
    rect(g, T.soil[3], 34, 33, 4, 2);
    disc(g, INK, 21, 29, 11, 9);
    rect(g, INK, 10, 29, 22, 15);
    disc(g, "#8f2f2a", 21, 30, 10, 8);
    rect(g, "#8f2f2a", 11, 30, 20, 11);
    disc(g, "#ff6b3d", 21, 34, 9, 7);
    rect(g, "#ff6b3d", 12, 34, 18, 7);
    for (const [x, h, w] of [[13, 8, 4], [18, 12, 5], [24, 9, 4]]) wedge(g, "#ffb12e", x + w / 2, 41 - h, 1, w + 1, h);
    for (const [x, h] of [[15, 4], [20, 7], [26, 4]]) wedge(g, "#fff0a0", x, 41 - h, 1, 3, h);
    rect(g, STEEL[0], 9, 41, 24, 3);
    rect(g, STEEL[2], 9, 41, 24, 1);
  });
}

function gears() {
  const c = inked(42, 38, (g) => {
    rect(g, "#454d62", 13, 16, 5, 19);
    rect(g, "#6a748b", 13, 16, 2, 19);
    rect(g, "#454d62", 30, 24, 4, 11);
    rect(g, "#6a748b", 30, 24, 2, 11);
    rect(g, "#6a748b", 7, 35, 32, 3);
    rect(g, "#98a2b6", 7, 35, 32, 1);
  });
  const g = c.getContext("2d");
  g.drawImage(cog(["#e0a02e", "#a8661e", "#ffcf52"], 42, 38, 15, 15, 14, 8, 0, 3.2, 2.6), 0, 0);
  g.drawImage(cog(STEEL, 42, 38, 32, 24, 8, 6, Math.PI / 6, 2.4, 1.6), 0, 0);
  return c;
}

function pipes() {
  const tones = ["#5b9c8c", "#3c7268", "#8fd0ba"];
  const c = inked(46, 38, (g) => {
    for (const x of [4, 35]) {
      rect(g, tones[0], x, 5, 7, 33);
      rect(g, tones[2], x + 1, 8, 2, 30);
      rect(g, tones[1], x + 5, 11, 2, 27);
    }
    rect(g, tones[0], 5, 4, 36, 7);
    rect(g, tones[2], 6, 5, 34, 2);
    rect(g, tones[1], 10, 9, 26, 2);
    rect(g, tones[1], 40, 7, 2, 5);
  });
  const g = c.getContext("2d");
  const collar = (x, y, w, h) => {
    outlineBox(g, x - 1, y - 1, w + 2, h + 2, "#ffb12e", INK);
    if (w > h) {
      rect(g, "#ffe07a", x, y, w, 1);
      rect(g, "#c97a1c", x, y + h - 1, w, 1);
    } else {
      rect(g, "#ffe07a", x, y, 1, h);
      rect(g, "#c97a1c", x + w - 1, y, 1, h);
    }
  };
  for (const x of [3, 34]) {
    collar(x, 15, 9, 3);
    collar(x, 30, 9, 3);
  }
  g.drawImage(inked(46, 38, (q) => {
    disc(q, RED[1], 23, 8, 7);
    disc(q, RED[0], 22.5, 7.5, 6.5);
    for (const [x, y] of [[19, 4], [24, 4], [19, 9], [24, 9]]) rect(q, INK, x, y, 3, 3);
    rect(q, RED[2], 20, 1, 4, 1);
    rect(q, "#ffe07a", 22, 7, 2, 2);
  }), 0, 0);
  return c;
}

export function miniBomb(g, x, y, r) {
  disc(g, INK, x, y, r + 1);
  disc(g, COAL[0], x, y, r);
  disc(g, COAL[1], x + 1, y + 1, r - 1);
  rect(g, COAL[2], Math.round(x - r * 0.5), Math.round(y - r * 0.6), Math.max(1, Math.round(r / 2)), 1);
  rect(g, "#ffffff", Math.round(x - r * 0.5), Math.round(y - r * 0.6), 1, 1);
}

function barrel(g, x, y) {
  rect(g, INK, x, y, 12, 15);
  rect(g, INK, x - 1, y + 3, 14, 9);
  rect(g, "#a8593a", x + 1, y + 1, 10, 13);
  rect(g, "#a8593a", x, y + 4, 12, 7);
  rect(g, "#cc7a50", x + 2, y + 1, 2, 13);
  rect(g, "#7a3c2a", x + 9, y + 1, 2, 13);
  rect(g, STEEL[1], x, y + 3, 12, 2);
  rect(g, STEEL[1], x, y + 10, 12, 2);
  rect(g, STEEL[2], x + 2, y + 3, 2, 1);
  rect(g, STEEL[2], x + 2, y + 10, 2, 1);
}

function barrels() {
  const c = canvas(30, 30);
  const g = c.getContext("2d");
  barrel(g, 1, 15);
  barrel(g, 17, 15);
  barrel(g, 9, 0);
  return c;
}

function bombrack() {
  const c = canvas(42, 32);
  const g = c.getContext("2d");
  for (const x of [1, 37]) {
    rect(g, INK, x - 1, 0, 6, 32);
    rect(g, "#6a748b", x, 1, 4, 31);
    rect(g, "#98a2b6", x, 1, 2, 31);
  }
  for (const y of [13, 28]) {
    rect(g, INK, 0, y - 1, 42, 5);
    rect(g, "#98a2b6", 1, y, 40, 3);
    rect(g, "#cfd6e2", 1, y, 40, 1);
    for (const x of [2, 39]) rect(g, INK, x, y + 1, 1, 1);
  }
  for (const y of [8, 23]) for (const x of [11, 21, 31]) {
    rect(g, INK, x - 1, y - 8, 3, 3);
    rect(g, INK, x - 2, y - 6, 4, 3);
    miniBomb(g, x, y, 4);
    rect(g, "#d8c49a", x, y - 7, 1, 2);
    rect(g, "#98a2b6", x - 1, y - 5, 2, 1);
  }
  return c;
}

function worklight() {
  return inked(20, 38, (g) => {
    line(g, "#6a748b", 9, 19, 3, 37, 2);
    line(g, "#6a748b", 9, 19, 15, 37, 2);
    line(g, "#98a2b6", 9, 19, 3, 37, 1);
    rect(g, "#6a748b", 5, 31, 10, 1);
    rect(g, "#6a748b", 9, 14, 2, 6);
    rect(g, "#98a2b6", 9, 14, 1, 6);
    rect(g, "#ffb12e", 8, 18, 4, 2);
    rect(g, "#454d62", 2, 2, 16, 12);
    rect(g, "#ffb12e", 2, 2, 16, 2);
    rect(g, "#fff0a0", 4, 5, 12, 7);
    rect(g, "#ffffff", 5, 6, 5, 3);
  });
}

function moontree(T) {
  const c = canvas(46, 46);
  const g = c.getContext("2d");
  g.drawImage(inked(46, 46, (q) => {
    line(q, T.bark, 22, 45, 19, 30, 5);
    line(q, T.bark, 19, 30, 24, 16, 4);
    line(q, T.bark, 20, 29, 10, 24, 3);
    line(q, T.bark, 22, 24, 34, 19, 3);
    line(q, "#7a62b8", 22, 45, 19, 30, 1);
    line(q, "#7a62b8", 19, 30, 24, 16, 1);
    rect(q, T.bark, 19, 43, 11, 3);
  }), 0, 0);
  for (const [x, y] of [[4, 27], [9, 30], [33, 26], [40, 24]]) {
    rect(g, INK, x, 20, 1, y - 20);
    g.drawImage(inked(5, 5, (q) => {
      rect(q, "#7ff5e0", 1, 1, 3, 3);
      rect(q, "#ffffff", 1, 1, 2, 1);
      rect(q, "#40adac", 1, 3, 3, 1);
    }), x - 2, y - 1);
  }
  for (const [x, y, rx, ry] of [[10, 21, 9, 5], [35, 17, 10, 5], [22, 9, 15, 7]]) {
    g.drawImage(inked(46, 46, (q) => {
      disc(q, T.leaf[0], x, y, rx, ry);
      disc(q, T.leaf[1], x - 1, y - 1, rx - 1, ry - 1);
      disc(q, T.leaf[2], x - rx * 0.35, y - ry * 0.4, rx * 0.4, ry * 0.36);
    }), 0, 0);
  }
  return c;
}

function telescope() {
  return inked(32, 32, (g) => {
    line(g, "#54418a", 14, 16, 7, 31, 2);
    line(g, "#54418a", 14, 16, 22, 31, 2);
    line(g, "#7a62b8", 14, 16, 14, 31, 2);
    for (let i = 0; i < 20; i++) {
      const y = 18 - Math.round(Math.max(0, i - 1) * 0.7);
      const h = i > 13 ? 8 : 6;
      rect(g, GOLD[0], 5 + i, y - 3, 1, h);
      rect(g, GOLD[2], 5 + i, y - 3, 1, 1);
      rect(g, GOLD[1], 5 + i, y + h - 5, 1, 2);
      if (i === 5 || i === 13) rect(g, INK, 5 + i, y - 3, 1, h);
    }
    rect(g, "#a8fff0", 25, 2, 2, 8);
    rect(g, "#ffffff", 25, 2, 1, 3);
    rect(g, RED[0], 3, 16, 2, 4);
    rect(g, RED[2], 3, 16, 2, 1);
  });
}

function starlamp(T) {
  const c = canvas(20, 34);
  const g = c.getContext("2d");
  g.drawImage(inked(20, 34, (q) => {
    rect(q, T.bark, 14, 4, 2, 30);
    rect(q, "#7a62b8", 14, 4, 1, 30);
    rect(q, T.bark, 7, 1, 7, 2);
    rect(q, T.bark, 13, 2, 2, 2);
    rect(q, T.bark, 6, 2, 2, 3);
    rect(q, T.bark, 11, 32, 8, 2);
  }), 0, 0);
  g.drawImage(inked(20, 34, (q) => star(q, "#ffd86b", 7, 11, 6)), 0, 0);
  rect(g, "#fff6c0", 6, 8, 2, 3);
  rect(g, "#fff6c0", 4, 10, 3, 1);
  return c;
}

export function star(g, color, cx, cy, r) {
  g.fillStyle = color;
  const R = Math.ceil(r);
  for (let y = -R; y <= R; y++) {
    for (let x = -R; x <= R; x++) {
      const a = Math.atan2(x, -y);
      const k = Math.abs(((((a / (Math.PI * 2)) * 5) % 1) + 1.5) % 1 - 0.5) * 2;
      if (Math.hypot(x, y) <= r * (0.5 + 0.55 * (1 - k)) + 0.2) g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
    }
  }
}

function mushrooms() {
  const c = canvas(32, 22);
  const g = c.getContext("2d");
  const toadstool = (x, y, rx, h, stem, tones) => g.drawImage(inked(32, 22, (q) => {
    rect(q, "#f3eaff", x - stem, y + h, stem * 2, 22 - y - h);
    rect(q, "#b7a2e6", x + stem - 1, y + h, 1, 22 - y - h);
    for (let i = 0; i < h; i++) {
      const k = 1 - (i + 1) / h;
      const half = i === h - 1 ? rx - 1 : Math.round(rx * Math.sqrt(1 - k * k));
      rect(q, tones[1], x - half, y + i, half * 2, 1);
      if (i < h - 1) rect(q, tones[0], x - half, y + i, half * 2 - Math.max(1, Math.round(half * 0.4)), 1);
    }
    for (const [u, v] of rx > 5 ? [[-0.6, 0.45], [0.1, 0.2], [0.35, 0.6]] : [[-0.4, 0.4]]) rect(q, "#ffffff", Math.round(x + rx * u), y + Math.round(h * v), 2, rx > 8 ? 2 : 1);
  }), 0, 0);
  toadstool(12, 1, 10, 9, 2, ["#ff9ed2", "#c866a6"]);
  toadstool(24, 9, 6, 6, 2, ["#7ff0dc", "#40adac"]);
  toadstool(5, 14, 4, 5, 1, ["#ffd86b", "#d9912a"]);
  return c;
}

function rocket() {
  const c = inked(32, 48, (g) => {
    wedge(g, RED[0], 16, 1, 1, 13, 10);
    rect(g, RED[2], 14, 5, 1, 4);
    rect(g, RED[2], 13, 8, 1, 3);
    rect(g, "#fff4d8", 9, 11, 14, 20);
    rect(g, "#fff4d8", 10, 31, 12, 5);
    rect(g, "#ffffff", 10, 11, 2, 22);
    rect(g, "#d9c4a8", 19, 11, 4, 20);
    rect(g, "#d9c4a8", 19, 31, 3, 5);
    rect(g, RED[0], 9, 26, 14, 2);
    rect(g, RED[1], 19, 26, 4, 2);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) rect(g, s < 0 ? RED[0] : RED[1], s < 0 ? 8 - Math.min(6, i) : 23, 26 + i, Math.min(7, i + 1), 5 + (i > 5 ? 2 : 0));
    rect(g, "#6a748b", 12, 36, 8, 3);
    rect(g, "#98a2b6", 12, 36, 3, 3);
    rect(g, "#6a748b", 5, 41, 2, 7);
    rect(g, "#6a748b", 25, 41, 2, 7);
    rect(g, "#98a2b6", 3, 46, 6, 2);
    rect(g, "#98a2b6", 23, 46, 6, 2);
  });
  const g = c.getContext("2d");
  disc(g, INK, 16, 18, 5);
  disc(g, "#7ff0dc", 16, 18, 4);
  rect(g, "#ffffff", 13, 16, 2, 2);
  paw(g, 14, 29, "#e9624f");
  return c;
}

function moonrock() {
  const c = inked(32, 30, (g) => {
    rect(g, "#cbb4ff", 21, 2, 2, 18);
    rect(g, "#fff4d8", 9, 2, 12, 8);
    rect(g, "#d9c4a8", 9, 9, 12, 1);
    disc(g, "#8f86c8", 16, 26, 14, 9);
    disc(g, "#b5aee4", 14, 25, 11, 7);
    disc(g, "#d6d0f6", 11, 22, 5, 3);
    disc(g, "#7d74b4", 20, 26, 3.4, 2.2);
    disc(g, "#7d74b4", 11, 28, 2.4, 1.4);
    disc(g, "#7d74b4", 25, 23, 2, 1.4);
  });
  const g = c.getContext("2d");
  bone(g, 11, 4, RED[0]);
  return c;
}

export function bone(g, x, y, color) {
  rect(g, color, x, y + 1, 8, 1);
  for (const dx of [0, 6]) for (const dy of [0, 2]) rect(g, color, x + dx, y + dy, 2, 1);
}

function hay() {
  return inked(30, 24, (g) => {
    disc(g, "#d9912a", 15, 12.5, 14, 11.5);
    disc(g, "#f0bd4a", 14, 12, 12, 10);
    for (const [r, col] of [[9, "#d9912a"], [8, "#f0bd4a"], [6, "#d9912a"], [5, "#f7d878"], [2.4, "#d9912a"]]) disc(g, col, 14, 12.5, r, r * 0.84);
    rect(g, "#fff0a0", 7, 5, 4, 1);
    rect(g, "#fff0a0", 5, 7, 2, 1);
  });
}

function mailbox() {
  const c = inked(18, 24, (g) => {
    rect(g, "#7a4b32", 6, 11, 3, 13);
    rect(g, "#a06a48", 6, 11, 1, 13);
    disc(g, "#5e7ce2", 7, 7, 6, 6);
    rect(g, "#5e7ce2", 1, 7, 12, 5);
    rect(g, "#a6b8ff", 4, 2, 5, 1);
    rect(g, "#a6b8ff", 2, 4, 1, 2);
    rect(g, "#3a52a8", 1, 11, 12, 1);
    rect(g, "#3a52a8", 12, 6, 1, 6);
    rect(g, "#fff4d8", 14, 1, 1, 8);
    rect(g, "#fff4d8", 13, 8, 1, 1);
    rect(g, "#ff6b6b", 14, 1, 3, 3);
    rect(g, "#d14b56", 15, 3, 2, 1);
  });
  bone(c.getContext("2d"), 3, 6, "#fff4d8");
  return c;
}

function sunflowers() {
  const c = canvas(30, 30);
  const g = c.getContext("2d");
  for (const [x, y, r, leaves] of [[23, 13, 5, [[1, 21]]], [7, 10, 6, [[-1, 20], [1, 23]]], [16, 18, 4, [[1, 26]]]]) {
    g.drawImage(inked(30, 30, (q) => {
      rect(q, "#4fa83f", x - 1, y, 2, 30 - y);
      rect(q, "#7fd157", x - 1, y, 1, 30 - y);
      for (const [s, ly] of leaves) {
        const at = (dx, w) => (s > 0 ? x + 1 + dx : x - 1 - dx - w);
        rect(q, "#7fd157", at(1, 3), ly - 1, 3, 1);
        rect(q, "#4fa83f", at(0, 3), ly, 3, 1);
      }
      disc(q, "#ffc53d", x, y, r);
      for (const [dx, dy] of [[-r, -1], [r - 1, -1], [-1, -r - 1], [-1, r - 1]]) rect(q, "#ffe07a", x + dx, y + dy, 2, 2);
      disc(q, "#8a5530", x, y, r - 2.4);
      rect(q, "#b57c52", x - 1, y - 1, 1, 1);
    }), 0, 0);
  }
  return c;
}

function umbrella() {
  const c = inked(38, 36, (g) => {
    rect(g, "#fff4d8", 18, 14, 3, 22);
    rect(g, "#d9c4a8", 20, 14, 1, 22);
  });
  const g = c.getContext("2d");
  g.drawImage(inked(38, 36, (q) => {
    const tone = (k) => (k % 2 ? (k > 4 ? "#d9c4c0" : "#ffffff") : k > 4 ? "#d9534f" : "#ff6f61");
    for (let y = 2; y < 15; y++) {
      const half = Math.round(17 * Math.sqrt(Math.max(0, 1 - ((14.5 - y) / 13) ** 2)));
      for (let x = -half; x <= half; x++) rect(q, tone(Math.min(6, Math.floor(((x + half + 0.5) / (half * 2 + 1)) * 7))), 19 + x, y, 1, 1);
    }
    for (let k = 0; k < 7; k++) rect(q, tone(k), 3 + k * 5, 15, 3, 1);
    rect(q, "#ffd34d", 18, 1, 3, 1);
  }), 0, 0);
  g.drawImage(inked(38, 36, (q) => {
    rect(q, "#ffffff", 8, 27, 4, 9);
    rect(q, "#3fb5d9", 7, 28, 2, 7);
    rect(q, "#3fb5d9", 6, 29, 1, 5);
    rect(q, "#ffd34d", 11, 28, 2, 7);
    rect(q, "#ffd34d", 13, 29, 1, 5);
  }), 0, 0);
  return c;
}

function sandcastle() {
  return inked(32, 26, (g) => {
    const tower = (x, y, w, step) => {
      rect(g, "#e8c484", x, y, w, 26 - y);
      rect(g, "#f8e0ac", x, y, 2, 26 - y);
      rect(g, "#c4955a", x + w - 2, y, 2, 26 - y);
      for (let k = 0; k < w; k += step) rect(g, "#f8e0ac", x + k, y - 2, 2, 2);
    };
    rect(g, "#7a4b32", 15, 1, 2, 7);
    rect(g, "#ff6f61", 17, 1, 6, 3);
    rect(g, "#d9534f", 17, 3, 6, 1);
    tower(11, 9, 10, 4);
    tower(3, 14, 8, 3);
    tower(21, 14, 8, 3);
    rect(g, "#c4955a", 1, 23, 30, 3);
    rect(g, "#f8e0ac", 1, 23, 30, 1);
    disc(g, INK, 16, 20, 2, 3);
    rect(g, INK, 14, 20, 4, 6);
    rect(g, INK, 6, 17, 2, 3);
    rect(g, INK, 24, 17, 2, 3);
  });
}

function buoy() {
  const c = inked(20, 26, (g) => {
    rect(g, "#8a5a3a", 9, 2, 2, 24);
    rect(g, "#b98a5e", 9, 2, 1, 24);
    rect(g, "#f0e6d0", 8, 1, 4, 2);
  });
  c.getContext("2d").drawImage(inked(20, 26, (g) => {
    disc(g, "#d9534f", 10, 13, 8);
    disc(g, "#ff6f61", 9.5, 12.5, 7.5);
    rect(g, "#ffffff", 8, 5, 4, 16);
    rect(g, "#ffffff", 2, 11, 16, 4);
    g.globalCompositeOperation = "destination-out";
    disc(g, INK, 10, 13, 4);
    g.globalCompositeOperation = "source-over";
  }), 0, 0);
  return c;
}

function rowboat() {
  const c = inked(42, 16, (g) => {
    for (let i = 0; i < 10; i++) {
      const w = 40 - 2 * Math.round(i * i * 0.1 + i * 0.25);
      rect(g, i < 2 ? "#ffffff" : i < 7 ? "#3fb5d9" : "#2a86ad", 21 - w / 2, 4 + i, w, 1);
    }
    rect(g, "#ffffff", 1, 2, 3, 2);
    rect(g, "#ffffff", 38, 2, 3, 2);
    rect(g, "#9fe6ff", 3, 6, 36, 1);
    rect(g, "#d6e4ee", 1, 5, 40, 1);
    for (const x of [9, 29]) {
      rect(g, "#8e5a2c", x, 13, 4, 3);
      rect(g, "#c98a4b", x, 13, 1, 3);
    }
  });
  const g = c.getContext("2d");
  g.drawImage(inked(42, 16, (q) => {
    line(q, "#c98a4b", 8, 1, 21, 8, 2);
    line(q, "#e6b07a", 8, 1, 21, 8, 1);
    rect(q, "#e6b07a", 21, 7, 3, 3);
    rect(q, "#e6b07a", 22, 8, 5, 3);
    rect(q, "#e6b07a", 24, 9, 4, 3);
    rect(q, "#c98a4b", 22, 10, 2, 1);
    rect(q, "#c98a4b", 24, 11, 4, 1);
  }), 0, 0);
  return c;
}

function pumpkin() {
  const c = inked(22, 19, (g) => {
    disc(g, "#d8692a", 11, 11.5, 10, 7.5);
    disc(g, "#f08a3a", 10, 11, 8.5, 6.5);
    for (const x of [6, 10, 15]) rect(g, "#d8692a", x, 5, 1, 13);
    rect(g, "#ffb46b", 3, 7, 2, 3);
    rect(g, "#4f9a8a", 10, 1, 3, 4);
    rect(g, "#8fd4b8", 10, 1, 1, 4);
  });
  const face = [
    ".##......##.",
    "#yy#....#yy#",
    "#yy#....#yy#",
    "####....####",
    "............",
    "############",
    "#yy#yyyy#yy#",
    ".#yyyyyyyy#.",
    "..########..",
  ];
  stamp(c.getContext("2d"), face, { "#": INK, y: "#ffe07a" }, 5, 7);
  return c;
}

function grave() {
  const c = inked(20, 22, (g) => {
    disc(g, "#5f6790", 10, 9, 8, 7.5);
    rect(g, "#5f6790", 2, 9, 16, 13);
    disc(g, "#838cb8", 9, 9, 7, 6.5);
    rect(g, "#838cb8", 2, 9, 14, 11);
    rect(g, "#a9b1d8", 4, 5, 3, 1);
    rect(g, "#a9b1d8", 3, 7, 1, 6);
    rect(g, "#4fa889", 1, 20, 18, 2);
    rect(g, "#7fd6b0", 1, 19, 4, 1);
    rect(g, "#7fd6b0", 13, 19, 5, 1);
    rect(g, "#5f6790", 13, 14, 1, 3);
    rect(g, "#5f6790", 12, 16, 1, 3);
  });
  bone(c.getContext("2d"), 6, 8, INK);
  return c;
}

function deadtree(T) {
  const c = inked(42, 44, (g) => {
    const b = "#56405c";
    for (const [x0, y0, x1, y1, t] of [[19, 43, 19, 20, 6], [21, 22, 28, 8, 4], [28, 10, 36, 6, 2], [28, 9, 26, 2, 2], [19, 24, 9, 14, 4], [10, 15, 3, 15, 2], [10, 15, 9, 4, 2], [30, 14, 37, 15, 2]]) line(g, b, x0, y0, x1, y1, t);
    rect(g, b, 16, 41, 13, 3);
    rect(g, "#7a5f80", 19, 22, 1, 20);
    line(g, "#7a5f80", 9, 14, 19, 24, 1);
    line(g, "#7a5f80", 28, 8, 21, 22, 1);
  });
  const g = c.getContext("2d");
  disc(g, INK, 22, 30, 2.6, 3.6);
  rect(g, "#ffcf6b", 20, 29, 1, 2);
  rect(g, "#ffcf6b", 23, 29, 1, 2);
  return c;
}

function luggage() {
  const c = canvas(28, 24);
  const g = c.getContext("2d");
  const bag = (x, y, w, h, t) => {
    const m = x + (w >> 1);
    rect(g, INK, m - 4, y - 3, 8, 4);
    rect(g, "#f0c886", m - 3, y - 2, 6, 1);
    rect(g, t[0], m - 2, y - 1, 4, 1);
    outlineBox(g, x, y, w, h, t[0], INK);
    rect(g, t[2], x + 1, y + 1, w - 2, 1);
    rect(g, t[1], x + 1, y + h - 2, w - 2, 1);
    for (const k of [x + 4, x + w - 6]) {
      rect(g, "#f0c886", k, y + 1, 2, h - 2);
      rect(g, "#a8703a", k, y + h - 2, 2, 1);
    }
  };
  bag(0, 13, 28, 11, ["#b8583c", "#843a30", "#e8906a"]);
  bag(4, 3, 19, 11, ["#3f8fa8", "#2a6480", "#86d0d8"]);
  rect(g, "#ffe07a", 11, 17, 5, 3);
  rect(g, "#ff6b7d", 14, 7, 3, 3);
  return c;
}

function horn(g, cx, cy, rx, ry, tones) {
  disc(g, tones[1], cx, cy, rx, ry);
  disc(g, tones[0], cx - 0.6, cy - 0.6, rx - 1, ry - 1);
  disc(g, tones[2], cx - 1.4, cy - 1.6, rx * 0.6, ry * 0.5);
  disc(g, "#7a3a24", cx + 0.6, cy + 0.4, rx * 0.5, ry * 0.46);
}

function gramophone() {
  return inked(28, 32, (g) => {
    rect(g, "#a8623a", 3, 22, 18, 9);
    rect(g, "#d99058", 3, 22, 18, 2);
    rect(g, "#6e3c28", 3, 29, 18, 2);
    rect(g, GOLD[0], 5, 25, 14, 1);
    rect(g, INK, 2, 21, 20, 1);
    rect(g, "#2c3050", 4, 19, 16, 2);
    rect(g, "#5a628c", 4, 19, 16, 1);
    rect(g, GOLD[1], 21, 25, 4, 2);
    rect(g, GOLD[0], 24, 25, 2, 4);
    line(g, GOLD[1], 6, 17, 6, 12, 2);
    line(g, GOLD[0], 6, 12, 12, 13, 3);
    horn(g, 18, 9.5, 8.5, 8.5, GOLD);
  });
}

function tuba() {
  const c = inked(26, 32, (g) => {
    horn(g, 9, 6, 8, 5, GOLD);
    for (let i = 0; i < 9; i++) rect(g, GOLD[0], 5 + Math.round(i / 4), 8 + i, 8 - Math.round(i / 2), 1);
    disc(g, GOLD[1], 13, 21, 10.5, 9.5);
    disc(g, GOLD[0], 12.4, 20.4, 9.6, 8.6);
    disc(g, GOLD[2], 9, 17, 3.4, 2);
    rect(g, GOLD[0], 7, 14, 5, 8);
    line(g, GOLD[1], 20, 14, 23, 8, 2);
    rect(g, "#fff4d8", 22, 6, 3, 3);
  });
  const g = c.getContext("2d");
  disc(g, INK, 13.5, 22, 6, 5);
  for (const x of [9, 13, 17]) {
    rect(g, GOLD[1], x - 1, 19, 3, 7);
    rect(g, GOLD[2], x - 1, 19, 1, 7);
    rect(g, "#fff4d8", x - 1, 17, 3, 2);
  }
  return c;
}

function stovepipe() {
  return inked(14, 20, (g) => {
    rect(g, STEEL[1], 5, 6, 5, 14);
    rect(g, STEEL[0], 5, 6, 3, 14);
    rect(g, STEEL[2], 5, 6, 1, 14);
    wedge(g, "#e2504a", 7.5, 1, 3, 12, 4);
    rect(g, "#ff8f78", 3, 3, 4, 1);
    rect(g, "#a8303c", 2, 5, 11, 1);
    rect(g, STEEL[1], 3, 17, 9, 3);
    rect(g, STEEL[2], 3, 17, 9, 1);
  });
}

function semaphore() {
  return inked(30, 50, (g) => {
    rect(g, "#e8ecf6", 7, 5, 4, 45);
    rect(g, "#a8b0c8", 10, 5, 1, 45);
    for (const y of [22, 34]) rect(g, "#5d6688", 7, y, 4, 5);
    rect(g, "#5d6688", 3, 46, 12, 4);
    rect(g, "#8a94b4", 3, 46, 12, 1);
    wedge(g, "#ff5d68", 9, 1, 2, 6, 4);
    for (let i = 0; i < 18; i++) {
      const y = 12 - Math.round(i * 0.35);
      rect(g, i > 11 && i < 15 ? "#fff4d8" : "#ff5d68", 11 + i, y, 1, 6);
      rect(g, i > 11 && i < 15 ? "#d8c8b8" : "#b8303c", 11 + i, y + 5, 1, 1);
    }
    rect(g, "#3a4160", 2, 11, 6, 12);
    disc(g, "#5fe07a", 5, 14, 2);
    disc(g, "#7a3040", 5, 20, 2);
    rect(g, "#e0ffe4", 4, 13, 1, 1);
  });
}

function stationclock() {
  const c = inked(20, 44, (g) => {
    rect(g, "#2f7f6c", 8, 18, 4, 26);
    rect(g, "#6fd0ac", 8, 18, 1, 26);
    rect(g, "#1f5a54", 11, 18, 1, 26);
    rect(g, "#2f7f6c", 5, 40, 10, 4);
    rect(g, "#6fd0ac", 5, 40, 10, 1);
    rect(g, GOLD[0], 6, 21, 8, 2);
    disc(g, "#2f7f6c", 10, 10, 9);
    disc(g, GOLD[0], 10, 10, 7.6);
    disc(g, "#fffbe8", 10, 10, 6.4);
    rect(g, GOLD[0], 8, 0, 4, 2);
  });
  const g = c.getContext("2d");
  rect(g, INK, 10, 5, 1, 6);
  rect(g, INK, 10, 10, 4, 1);
  for (const [x, y] of [[10, 4], [10, 15], [4, 10], [15, 10]]) rect(g, "#c4831f", x, y, 1, 1);
  return c;
}

const GEMS = [["#ddfff8", "#6fe8dc", "#2f9ca4"], ["#ffe0f4", "#f58ad0", "#a8488e"], ["#fff6c8", "#ffc85a", "#c07a30"]];

function gemPile() {
  const c = canvas(32, 28);
  const g = c.getContext("2d");
  g.drawImage(prism(GEMS[0], 32, 28, [16, 8, 27]), 0, 0);
  g.drawImage(prism(GEMS[1], 32, 28, [7, 8, 18]), 0, 0);
  g.drawImage(prism(GEMS[2], 32, 28, [25, 8, 15]), 0, 0);
  g.drawImage(prism(GEMS[1], 32, 28, [18, 6, 9]), 0, 0);
  return c;
}

function minecart() {
  const c = canvas(36, 28);
  const g = c.getContext("2d");
  for (const [t, x, w, h] of [[0, 11, 8, 15], [2, 18, 8, 18], [1, 25, 8, 14]]) {
    const p = prism(GEMS[t], 36, 14, [x, w, Math.min(13, h)]);
    g.drawImage(p, 0, 0);
  }
  g.drawImage(inked(36, 28, (q) => {
    wedge(q, "#8a5c44", 18, 12, 32, 26, 11);
    wedge(q, "#a8745a", 16, 12, 27, 21, 9);
    rect(q, "#6a748b", 2, 11, 32, 3);
    rect(q, "#cfd6e2", 2, 11, 32, 1);
    for (const x of [9, 26]) rect(q, "#6a748b", x, 14, 2, 9);
  }), 0, 0);
  for (const x of [10, 26]) {
    disc(g, INK, x, 23, 5);
    disc(g, STEEL[0], x, 23, 4);
    disc(g, STEEL[2], x - 0.6, 22.4, 2.4);
    disc(g, INK, x, 23, 1.2);
  }
  return c;
}

function pitprop(T) {
  const c = inked(50, 46, (g) => {
    for (const x of [4, 41]) {
      rect(g, T.wood[1], x, 8, 5, 38);
      rect(g, T.wood[0], x, 8, 3, 38);
      rect(g, T.wood[2], x, 8, 1, 38);
      rect(g, T.wood[3], x, 24, 3, 1);
      rect(g, T.wood[3], x + 1, 36, 3, 1);
    }
    line(g, T.wood[1], 8, 19, 17, 9, 3);
    line(g, T.wood[1], 39, 19, 30, 9, 3);
    rect(g, T.wood[1], 1, 2, 48, 7);
    rect(g, T.wood[0], 1, 2, 48, 4);
    rect(g, T.wood[2], 1, 2, 48, 1);
    for (const x of [6, 43]) rect(g, INK, x, 5, 1, 1);
    rect(g, "#98a2b6", 25, 9, 1, 4);
    rect(g, "#98a2b6", 21, 13, 9, 2);
    rect(g, "#ffc85a", 22, 15, 7, 8);
    rect(g, "#fff6d0", 23, 16, 4, 5);
    rect(g, "#98a2b6", 21, 23, 9, 2);
  });
  return c;
}

function pickaxe(T) {
  const c = canvas(28, 26);
  const g = c.getContext("2d");
  g.drawImage(inked(28, 26, (q) => {
    line(q, T.wood[1], 6, 20, 17, 7, 3);
    line(q, T.wood[2], 6, 20, 17, 7, 1);
    for (let i = -9; i <= 9; i++) {
      const y = Math.round((i * i) / 15);
      const x = 18 + Math.round(i * 0.72 - y * 0.35);
      const yy = 6 + Math.round(i * 0.68 + y * 0.3);
      rect(q, i < 0 ? "#cfd6e2" : "#98a2b6", x, yy, 3, 3);
    }
  }), 0, 0);
  g.drawImage(inked(28, 26, (q) => {
    const S = T.soil;
    for (const [x, y, w, h] of [[3, 19, 14, 7], [5, 16, 9, 4], [14, 21, 11, 5]]) rect(q, S[0], x, y, w, h);
    rect(q, S[3], 5, 16, 7, 1);
    rect(q, S[3], 3, 19, 3, 1);
    rect(q, S[3], 17, 21, 6, 1);
    rect(q, S[2], 11, 19, 3, 7);
    rect(q, S[2], 21, 23, 4, 3);
    rect(q, GEMS[0][1], 6, 21, 2, 2);
    rect(q, GEMS[0][0], 6, 21, 1, 1);
  }), 0, 0);
  return c;
}

function organ() {
  return inked(42, 44, (g) => {
    const list = [16, 21, 26, 30, 26, 21, 16];
    list.forEach((h, i) => {
      const x = 3 + i * 5 + (i > 2 ? 0 : 0);
      rect(g, GOLD[1], x, 31 - h, 5, h);
      rect(g, GOLD[0], x, 31 - h, 3, h);
      rect(g, GOLD[2], x + 1, 31 - h, 1, h);
      rect(g, INK, x + 1, 25, 3, 2);
      rect(g, INK, x + 4, 31 - h, 1, h);
    });
    rect(g, "#a8623a", 1, 31, 40, 13);
    rect(g, "#d99058", 1, 31, 40, 2);
    rect(g, "#6e3c28", 1, 42, 40, 2);
    rect(g, INK, 5, 34, 32, 5);
    for (let x = 6; x < 36; x += 3) rect(g, "#fff8ea", x, 35, 2, 3);
    for (let x = 8; x < 35; x += 6) rect(g, INK, x, 35, 1, 2);
  });
}

function dynamite() {
  const c = inked(28, 24, (g) => {
    rect(g, "#c08a56", 3, 11, 22, 13);
    rect(g, "#e2b27c", 3, 11, 22, 2);
    rect(g, "#8a5c38", 3, 22, 22, 2);
    rect(g, STEEL[0], 13, 4, 2, 7);
    rect(g, STEEL[2], 13, 4, 1, 7);
    rect(g, "#e2504a", 6, 1, 16, 3);
    rect(g, "#ff8f78", 6, 1, 16, 1);
  });
  const g = c.getContext("2d");
  disc(g, INK, 14, 17.5, 4.6);
  disc(g, "#ffd34d", 14, 17.5, 3.6);
  rect(g, INK, 14, 15, 1, 3);
  rect(g, INK, 13, 18, 2, 1);
  rect(g, INK, 6, 15, 2, 2);
  rect(g, INK, 21, 15, 2, 2);
  return c;
}

const TEAL = ["#e0fff6", "#7ff0dc", "#40adac"];
const FROST = ["#ffffff", "#a8def6", "#5f9fd4"];

const PIECES = {
  hay: { themes: [0], foot: 3, stand: 3, draw: hay },
  mailbox: { themes: [0], foot: 1.5, stand: 3, draw: mailbox },
  sunflowers: { themes: [0], foot: 3, stand: 3.75, draw: sunflowers },
  umbrella: { themes: [1], foot: 3.5, stand: 4.5, draw: umbrella },
  sandcastle: { themes: [1], foot: 4, stand: 3.25, draw: sandcastle },
  buoy: { themes: [1], foot: 1.5, stand: 3.25, draw: buoy },
  rowboat: { themes: [1], foot: 4, stand: 2, draw: rowboat },
  pumpkin: { themes: [2], foot: 2.75, stand: 2.25, draw: pumpkin },
  grave: { themes: [2], foot: 2.5, stand: 2.75, draw: grave },
  deadtree: { themes: [2], foot: 2, stand: 2.75, draw: deadtree },
  pine: { themes: [3], foot: 1.5, stand: 2.5, draw: pine },
  sapling: { themes: [3], foot: 1, stand: 2.5, draw: sapling },
  snowdog: { themes: [3], foot: 2.75, stand: 2.75, draw: snowdog },
  sled: { themes: [3], foot: 4, stand: 1.75, draw: sled },
  icerock: { themes: [3], foot: 3.25, stand: 3.25, draw: () => cluster(FROST, 28, 26, [[14, 8, 25], [5, 6, 16], [22, 8, 18], [10, 6, 9]]) },
  cabin: { themes: [3], foot: 6.5, stand: 5.75, draw: cabin },
  flags: { themes: [3], foot: 6.25, stand: 3.5, draw: flags },
  drift: { themes: [3], foot: 3.5, stand: 1.5, draw: drift },
  furnace: { themes: [4], foot: 5.25, stand: 5.5, draw: furnace },
  gears: { themes: [4], foot: 4.25, stand: 4.75, draw: gears },
  pipes: { themes: [4], foot: 5, stand: 4.75, draw: pipes },
  barrels: { themes: [4], foot: 3.75, stand: 3.75, draw: barrels },
  bombrack: { themes: [4], foot: 5.25, stand: 4, draw: bombrack },
  worklight: { themes: [4], foot: 2, stand: 4.75, draw: worklight },
  moontree: { themes: [5], foot: 1.75, stand: 3, draw: moontree },
  crystal: { themes: [5], foot: 3.25, stand: 3.5, draw: () => cluster(TEAL, 28, 28, [[16, 8, 27], [6, 8, 19], [24, 6, 14], [12, 6, 9]]) },
  telescope: { themes: [5], foot: 2.5, stand: 4, draw: telescope },
  starlamp: { themes: [5], foot: 1.5, stand: 4.75, draw: starlamp },
  mushrooms: { themes: [5], foot: 3.5, stand: 2.75, draw: mushrooms },
  rocket: { themes: [5], foot: 3.5, stand: 6, draw: rocket },
  moonrock: { themes: [5], foot: 3.5, stand: 3.75, draw: moonrock },
  luggage: { themes: [6, 8], foot: 3.5, stand: 3, draw: luggage },
  gramophone: { themes: [6, 8], foot: 3, stand: 4, draw: gramophone },
  tuba: { themes: [6, 8], foot: 2.75, stand: 4, draw: tuba },
  stovepipe: { themes: [6, 8], foot: 1.5, stand: 2.5, draw: stovepipe },
  semaphore: { themes: [6, 8], foot: 2, stand: 6.25, draw: semaphore },
  stationclock: { themes: [6, 8], foot: 1.5, stand: 5.5, draw: stationclock },
  minecart: { themes: [7, 9], foot: 4, stand: 3.5, draw: minecart },
  gems: { themes: [7, 9], foot: 4, stand: 3.5, draw: gemPile },
  pitprop: { themes: [7], foot: 6, stand: 5.75, draw: pitprop },
  pickaxe: { themes: [7, 9], foot: 3, stand: 3.25, draw: pickaxe },
  organ: { themes: [7], foot: 5.25, stand: 5.5, draw: organ },
  dynamite: { themes: [7, 9], foot: 3, stand: 3, draw: dynamite },
  palm: { themes: [10], foot: 1.75, stand: 2.5, draw: V.palm },
  fern: { themes: [10], foot: 4.5, stand: 2.5, draw: V.fern },
  bigflower: { themes: [10], foot: 3, stand: 4.75, draw: V.bigflower },
  statue: { themes: [10], foot: 5, stand: 4.5, draw: V.statue },
  column: { themes: [10], foot: 4.5, stand: 4.25, draw: V.brokenColumn },
  arch: { themes: [10], foot: 8.5, stand: 7.5, draw: V.templeArch },
  hangleaves: { themes: [10], foot: 4.75, hang: 3.5, draw: V.hangleaves },
  parrot: { themes: [10], foot: 2, stand: 5, draw: V.parrot },
  drum: { themes: [10, 11], foot: 3.25, stand: 3.5, draw: (T, theme) => (theme === 11 ? F.bassDrum() : V.tamtam()) },
  tent: { themes: [11], foot: 6.5, stand: 7, draw: F.tent },
  popcorn: { themes: [11], foot: 4.5, stand: 5.25, draw: F.popcorn },
  ticket: { themes: [11], foot: 3.5, stand: 5.75, draw: F.ticket },
  bunting: { themes: [11], foot: 8.25, stand: 4.25, draw: F.bunting },
  horse: { themes: [11], foot: 3.5, stand: 6, draw: F.carouselHorse },
  lollipops: { themes: [11], foot: 3.5, stand: 5.5, draw: F.lollipops },
  balloons: { themes: [11], foot: 1.5, stand: 3, draw: F.balloons },
  striker: { themes: [11], foot: 3.5, stand: 8, draw: F.striker },
};

const COMMON = {
  tree: { themes: [0, 1, 2, 10, 11], foot: 1.5, stand: 2 },
  bush: { themes: [0, 1, 2, 3, 4, 5, 10, 11], foot: 3.25, stand: 1.5 },
  flowers: { themes: [0, 1, 2, 5, 10, 11], foot: 3, stand: 1 },
  fence: { themes: [0, 1, 2, 3, 5, 6, 7, 8, 9, 11], foot: 4, stand: 1.5 },
  lamp: { themes: [0, 1, 2, 3, 4, 6, 7, 8, 11], foot: 1.5, stand: 3 },
  lantern: { themes: [2], foot: 1.5, stand: 3 },
  crates: { themes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], foot: 2.5, stand: 2.25 },
};

export const SCENERY = { ...COMMON, ...PIECES };
export const HANGING = { hangleaves: 1 };
export const GLOWING = { lantern: 26, lamp: 26, starlamp: 23, worklight: 30, furnace: 14, cabin: 14, pitprop: 27, gems: 13, minecart: 18, popcorn: 26, ticket: 24 };

export const ownScenery = (kind, theme) => showOf(theme)?.scenery?.[kind];

export function decoArt(kind, theme) {
  const look = lookOf(theme);
  const p = ownScenery(kind, theme) || PIECES[kind];
  if (p) return p.draw(THEMES[theme], look);
  if (kind === "tree" && look === 3) return pine(THEMES[theme]);
  if (kind === "tree" && look === 5) return moontree(THEMES[theme]);
  return commonArt(kind, theme);
}
