import { INK, rect, blob, hash, disc, wedge, line, plain, shard } from "./core.js";
import { THEMES } from "./themes.js";
import { ridge, fillRidge, wrap, peak, firs } from "./scene.js";

const CYAN = ["#d8fff6", "#6fe8dc", "#2f9ca4"];
const PINK = ["#ffd8f0", "#f58ad0", "#a8488e"];
const AMBER = ["#fff2c0", "#ffc85a", "#c07a30"];

export function humps(g, W, H, base, step, r0, colors, seed) {
  const lobes = [];
  for (let x = 0; x < W; x += step) {
    const s = hash(x * 7 + seed);
    lobes.push([x + (s % 9), base + 10, step * 0.62 + (s % 8), r0 + ((s >>> 3) % 12)]);
  }
  const tops = ridge(W, lobes, base, 14);
  fillRidge(g, colors[0], tops, H);
  tops.forEach((y, x) => rect(g, colors[1], x, y, 1, 2));
}

function cottage(g, x, y, wall, roof, snow, w = 18) {
  rect(g, roof[1], x + w - 6, y - 21, 4, 8);
  rect(g, wall[0], x, y - 11, w, 11);
  rect(g, wall[1], x + w - 5, y - 11, 5, 11);
  wedge(g, roof[0], x + w / 2, y - 18, w - 8, w + 6, 8);
  rect(g, snow || roof[1], x - 3, y - 11, w + 6, 1);
  if (snow) wedge(g, snow, x + w / 2, y - 18, w - 8, w + 2, 5);
  for (const dx of [3, w - 7]) {
    rect(g, "#ffd873", x + dx, y - 8, 4, 5);
    rect(g, "#fff4c0", x + dx, y - 8, 4, 2);
    rect(g, wall[1], x + dx + 2, y - 8, 1, 5);
  }
}

function steam(g, x, y, col) {
  for (let i = 0; i < 4; i++) blob(g, col, x + i * 3 + (i > 1 ? 2 : 0), y - i * 5, 1 + i, 1 + (i >> 1));
}

function poles(g, W, H, every, top, tones, wire) {
  const n = Math.round(W / every);
  for (let i = 0; i < n; i++) {
    const x = Math.round(i * every + every / 2);
    for (const dy of [2, 9]) for (let k = 0; k <= every; k++) {
      const u = k / every;
      rect(g, wire, (x + k) % W, Math.round(top + dy + 34 * u * (1 - u)), 1, 1);
    }
  }
  for (let i = 0; i < n; i++) {
    const x = Math.round(i * every + every / 2);
    rect(g, tones[0], x - 1, top - 3, 4, H - top);
    rect(g, tones[1], x - 1, top - 3, 1, H - top);
    for (const dy of [2, 9]) {
      rect(g, tones[0], x - 8, top + dy, 18, 2);
      rect(g, tones[1], x - 8, top + dy, 18, 1);
      for (const dx of [-7, -3, 4, 8]) rect(g, "#d8f0ff", x + dx, top + dy - 2, 1, 2);
    }
  }
}

export function expressFar(g, W, H) {
  wrap(g, W, () => {
    for (const [x, t, s, k] of [[70, 40, 1.1, 5], [190, 52, 1.2, 9], [310, 34, 1.05, 14], [440, 46, 1.15, 21]]) peak(g, x, t, H, s, ["#254678", "#1f3c69", "#9fbce0", "#6f92c4"], k);
  });
  humps(g, W, H, 76, 42, 10, ["#1e3b66", "#2d5486"], 3);
  wrap(g, W, () => {
    const c = ["#172e52", "#12243f"];
    for (const [x, y, w] of [[120, 86, 14], [138, 88, 12], [154, 85, 16], [176, 88, 12], [364, 87, 14], [382, 86, 12], [398, 89, 16]]) {
      rect(g, c[0], x, y - 8, w, 14);
      wedge(g, c[1], x + w / 2, y - 14, 3, w + 3, 7);
      for (let k = 2; k < w - 3; k += 5) rect(g, (x + k) % 3 ? "#ffcf6b" : "#ffe9a8", x + k, y - 5, 2, 3);
    }
    rect(g, c[0], 168, 66, 8, 24);
    wedge(g, c[1], 172, 50, 1, 11, 16);
    disc(g, "#ffe9a8", 172, 71, 2.4);
  });
  humps(g, W, H, 94, 36, 7, ["#18315a", "#244877"], 11);
}

export function expressMid(g, W, H) {
  const back = ["#1a3355", "#142845", "#3d6592"];
  const front = ["#122440", "#0d1a30", "#2f5078"];
  wrap(g, W, () => {
    for (let x = 0; x < W; x += 24) firs(g, x + (hash(x * 5) % 9), H - 20, 22 + (hash(x * 5) % 14), back);
  });
  humps(g, W, H, H - 14, 48, 8, ["#152a48", "#23436c"], 5);
  poles(g, W, H, 128, 14, ["#0e1a2e", "#35527c"], "#35527c");
  wrap(g, W, () => {
    cottage(g, 232, H - 15, ["#33466e", "#25365a"], ["#1c2a48", "#28406a"], null);
    steam(g, 247, H - 40, "#5878a4");
    for (let x = 10; x < W; x += 40) {
      const k = hash(x * 11 + 3);
      if (k % 4 === 0 || Math.abs(x - 240) < 30) continue;
      firs(g, x + (k % 13), H - 6, 28 + (k % 14), front);
    }
  });
  humps(g, W, H, H - 6, 40, 4, ["#101f38", "#1b3354"], 17);
}

export function dawnFar(g, W, H) {
  wrap(g, W, () => {
    for (const [x, t, s, k] of [[40, 24, 1, 3], [170, 10, 0.95, 8], [300, 26, 1.05, 12], [420, 14, 0.95, 17]]) peak(g, x, t, H, s, ["#a99fd6", "#8f8ac8", "#ffe2cc", "#d9b8dc"], k);
  });
  wrap(g, W, () => {
    for (const [x, t, s, k] of [[104, 40, 0.95, 31], [236, 48, 1.05, 37], [362, 38, 0.9, 41], [486, 50, 1, 47]]) peak(g, x, t, H, s, ["#8580c2", "#6d6bb0", "#fff0e6", "#c3b0de"], k);
  });
  humps(g, W, H, H - 12, 44, 6, ["#a6a4d8", "#e8d4ea"], 23);
}

export function dawnMid(g, W, H) {
  const back = ["#6f7cbc", "#5f6aac", "#d0d4f0"];
  const front = ["#4d5c9c", "#3f4c88", "#f4ecfa"];
  wrap(g, W, () => {
    for (let x = 0; x < W; x += 24) firs(g, x + (hash(x * 3) % 9), H - 20, 22 + (hash(x * 3) % 14), back);
  });
  humps(g, W, H, H - 16, 48, 8, ["#a0a8dc", "#e4e0f6"], 7);
  poles(g, W, H, 128, 14, ["#48477c", "#8480b4"], "#5c5c94");
  wrap(g, W, () => {
    cottage(g, 88, H - 14, ["#a86a70", "#7e4e64"], ["#6a4870", "#8a6490"], "#fff4f6");
    steam(g, 103, H - 39, "#e8d8ee");
    for (let x = 8; x < W; x += 40) {
      const k = hash(x * 13 + 5);
      if (k % 4 === 0 || Math.abs(x - 96) < 30) continue;
      firs(g, x + (k % 13), H - 6, 28 + (k % 15), front);
    }
  });
  humps(g, W, H, H - 7, 40, 4, ["#b8c0e8", "#ffffff"], 19);
}

function gems(g, x, y, k, tones) {
  for (const [r, a] of [[24, 0.06], [17, 0.07], [11, 0.08]]) {
    g.globalAlpha = a;
    disc(g, tones[1], x, y - 8 * k, r * k);
  }
  g.globalAlpha = 1;
  shard(g, tones, x - 6 * k, y, 5 * k, 11 * k, -3 * k);
  shard(g, tones, x + 7 * k, y, 5 * k, 13 * k, 3 * k);
  shard(g, tones, x, y, 7 * k, 20 * k, 0);
}

function column(g, x, top, w, H, tones, seed) {
  for (let y = 0; y < H - top; y++) {
    const u = y / (H - top);
    const nose = Math.max(1, Math.round(w * (0.08 + 0.72 * u ** 0.8) + Math.sin(y / 5 + seed) * Math.min(2, y / 8)) + (hash(seed + Math.floor(y / 9)) % 3));
    rect(g, tones[1], x - nose, top + y, nose * 2, 1);
    rect(g, tones[0], x - nose, top + y, Math.max(1, Math.round(nose * 1.1)), 1);
    rect(g, tones[2], x - nose, top + y, Math.min(nose, 2), 1);
  }
}

function lantern(g, x, y, wood) {
  for (const [r, a] of [[12, 0.12], [7, 0.16]]) {
    g.globalAlpha = a;
    disc(g, "#ffc46b", x, y, r);
  }
  g.globalAlpha = 1;
  rect(g, wood, x - 2, y - 5, 5, 1);
  rect(g, "#ffb84a", x - 2, y - 4, 5, 6);
  rect(g, "#fff2c0", x - 1, y - 3, 3, 3);
  rect(g, wood, x - 2, y + 2, 5, 1);
}

export function drillFar(g, W, H) {
  const T = THEMES[7];
  const a = [T.farShade, "#222e40", "#3e5268"];
  const b = [T.far, "#293a4c", "#506a7c"];
  wrap(g, W, () => {
    for (const [x, t, w, s] of [[24, 30, 30, 1], [112, 14, 38, 5], [214, 34, 30, 9], [300, 10, 40, 13], [398, 28, 34, 17], [470, 18, 34, 21]]) column(g, x, t, w, H, a, s);
  });
  humps(g, W, H, 84, 40, 12, [a[0], a[2]], 3);
  wrap(g, W, () => {
    gems(g, 66, 78, 1.2, CYAN);
    gems(g, 256, 76, 1.3, PINK);
    gems(g, 436, 78, 1.1, AMBER);
    for (let i = 0; i < 7; i++) {
      const hgt = [18, 26, 34, 40, 34, 26, 18][i];
      const x = 336 + i * 7;
      rect(g, "#8a6430", x, 82 - hgt, 6, hgt + 10);
      rect(g, "#d9a448", x, 82 - hgt, 4, hgt + 10);
      rect(g, "#ffe08a", x + 1, 82 - hgt, 1, hgt + 10);
      rect(g, "#5c4020", x + 1, 88 - hgt, 3, 3);
    }
    column(g, 160, 46, 30, H, b, 33);
    column(g, 498, 50, 28, H, b, 37);
  });
  wrap(g, W, () => {
    for (const [x0, y0, x1, y1] of [[112, 26, 214, 46], [214, 46, 300, 22], [398, 40, 470, 30]]) {
      const n = Math.round((x1 - x0) / 24);
      const at = (u) => y0 + (y1 - y0) * u + 44 * u * (1 - u);
      for (let k = 0; k <= x1 - x0; k++) rect(g, "#4a3a3c", x0 + k, Math.round(at(k / (x1 - x0))), 1, 1);
      for (let i = 1; i < n; i++) lantern(g, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(at(i / n)) + 7, "#5c4636");
    }
  });
  humps(g, W, H, 96, 38, 9, [b[0], b[2]], 9);
  wrap(g, W, () => {
    gems(g, 206, 98, 0.8, AMBER);
    gems(g, 30, 98, 0.8, PINK);
    gems(g, 392, 98, 0.9, CYAN);
  });
}

export function drillMid(g, W, H) {
  const wood = "#3a2c28";
  const hi = "#5c4636";
  const rock = ["#1e2434", "#181c2a", "#323c50"];
  wrap(g, W, () => {
    column(g, 60, 12, 26, H, rock, 41);
    column(g, 236, 22, 24, H, rock, 45);
    for (let x = 96; x < 212; x += 28) {
      line(g, wood, x + 4, 46, x + 26, H, 2);
      line(g, wood, x + 26, 46, x + 4, H, 2);
      rect(g, wood, x, 44, 4, H);
      rect(g, hi, x, 44, 1, H);
    }
    rect(g, wood, 208, 44, 4, H);
    rect(g, wood, 90, 42, 128, 4);
    rect(g, hi, 90, 42, 128, 1);
    for (const [x, tones] of [[112, CYAN], [140, PINK], [168, AMBER]]) {
      for (const dx of [-5, 0, 5]) shard(g, tones, x + dx + 8, 34, 5, 7 + (dx ? 0 : 3), dx / 3);
      wedge(g, "#6a5a5c", x + 8, 31, 22, 16, 8);
      rect(g, "#8f7c78", x - 3, 31, 22, 1);
      disc(g, INK, x + 3, 40, 2.4);
      disc(g, INK, x + 13, 40, 2.4);
    }
    for (const x of [290, 344]) {
      rect(g, wood, x, 26, 5, H);
      rect(g, hi, x, 26, 1, H);
    }
    rect(g, wood, 284, 22, 71, 5);
    rect(g, hi, 284, 22, 71, 1);
    line(g, wood, 294, 36, 304, 26, 2);
    line(g, wood, 344, 36, 334, 26, 2);
    rect(g, hi, 318, 27, 1, 8);
    lantern(g, 318, 39, hi);
    rect(g, hi, 154, 46, 1, 8);
    lantern(g, 154, 58, hi);
  });
  humps(g, W, H, H - 12, 40, 8, [rock[0], rock[2]], 7);
  wrap(g, W, () => {
    gems(g, 28, H - 6, 0.9, CYAN);
    gems(g, 262, H - 6, 0.9, PINK);
    gems(g, 372, H - 6, 0.7, AMBER);
  });
  humps(g, W, H, H - 5, 36, 3, [rock[1], "#283044"], 13);
}

export function sunriseFar(g, W, H) {
  const a = ["#d8909a", "#c27c90"];
  const b = ["#b06e88", "#985c7a"];
  humps(g, W, H, 78, 60, 14, ["#e6a89c", "#ffd0a8"], 5);
  wrap(g, W, () => {
    for (const [x, y, w] of [[60, 58, 40], [104, 50, 30], [138, 62, 44], [330, 56, 44], [378, 48, 34], [416, 60, 40]]) {
      rect(g, a[0], x, y, w, H - y);
      rect(g, a[1], x + w - 6, y, 6, H - y);
      for (let k = x + 5; k < x + w - 8; k += 8) if (hash(k) % 3) rect(g, "#fff0b0", k, y + 8, 4, 5);
    }
    for (const [x, y] of [[112, 26], [128, 32], [386, 22], [402, 30]]) {
      wedge(g, a[0], x, y, 8, 12, H - y);
      rect(g, a[1], x + 1, y, 3, H - y);
      rect(g, "#fff4e2", x - 4, y + 3, 9, 3);
      for (let i = 0; i < 5; i++) blob(g, "#fff4e0", x + i * 6, y - 5 - i * 3, 3 + i, 2 + (i >> 1));
    }
    rect(g, b[0], 176, 66, 60, 40);
    disc(g, b[0], 206, 60, 24);
    disc(g, "#3a3e5c", 206, 48, 15);
    disc(g, "#545a84", 204, 46, 12);
    rect(g, "#8a8fb0", 202, 28, 8, 6);
    line(g, "#fff0c0", 206, 27, 212, 20, 2);
    disc(g, "#fff4e2", 206, 48, 7, 6);
    rect(g, "#fff4e2", 203, 53, 6, 4);
    for (const x of [202, 207]) rect(g, "#3a3e5c", x, 46, 3, 4);
    rect(g, b[1], 172, 76, 68, 3);
  });
  humps(g, W, H, 94, 44, 8, ["#a0647e", "#e89a90"], 11);
}

export function sunriseMid(g, W, H) {
  const T = THEMES[9];
  humps(g, W, H, H - 20, 56, 12, [T.midShade, "#e09a80"], 3);
  wrap(g, W, () => {
    for (const x of [40, 210, 330]) {
      rect(g, "#4c3048", x, H - 38, 4, 24);
      for (const [dx, dy, r] of [[-7, -34, 9], [9, -36, 10], [1, -44, 11]]) blob(g, "#5e3c54", x + 2 + dx, H + dy, r, r - 1);
      for (const [dx, dy, r] of [[-9, -37, 5], [7, -39, 5], [-1, -48, 6]]) blob(g, "#a86468", x + 2 + dx, H + dy, r, r - 2);
      for (const [dx, dy] of [[-11, -40], [5, -42], [-3, -51]]) blob(g, "#ffc080", x + 2 + dx, H + dy, 3, 1);
    }
    for (let x = 92; x < 180; x += 11) {
      rect(g, "#55364e", x, H - 26, 3, 16);
      rect(g, "#e09a80", x, H - 26, 1, 16);
    }
    rect(g, "#55364e", 88, H - 22, 92, 2);
    rect(g, "#e09a80", 88, H - 22, 92, 1);
  });
  humps(g, W, H, H - 8, 44, 6, [T.mid, "#c07a78"], 9);
}

export function glowworms(i) {
  return plain(56, 20, (g) => {
    for (let k = 0; k < 5; k++) {
      const s = hash(i * 31 + k * 7);
      const x = 5 + k * 10 + (s % 7);
      const y = 4 + ((s >>> 3) % 12);
      const col = k % 3 === 1 ? "#ffd98a" : "#a8fff0";
      g.globalAlpha = 0.16;
      disc(g, col, x + 0.5, y + 0.5, 3.4);
      g.globalAlpha = 1;
      rect(g, col, x, y, k % 2 ? 1 : 2, k % 2 ? 1 : 2);
    }
  });
}
