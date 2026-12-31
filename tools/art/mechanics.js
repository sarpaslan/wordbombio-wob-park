import { TILE, INK, CREAM, BAYER, canvas, rect, hash, outlineBox, disc, wedge, line, stamp, inked, mix } from "./core.js";
import { THEMES, lookOf } from "./themes.js";
import { star } from "./scenery.js";
import { GLYPHS } from "./letters.js";

const STEEL = ["#98a2b6", "#6a748b", "#cfd6e2", "#454d62"];
const ROPE = ["#e6c78c", "#a97c48", "#fff0c4"];
const FIRE = ["#ff6b3d", "#ffb12e", "#fff0a0"];

const px = (t) => Math.round(t * TILE);

function boards(g, x, y, w, h, tones, seam = 12) {
  outlineBox(g, x, y, w, h, tones[0], INK);
  rect(g, tones[2], x + 1, y + 1, w - 2, 1);
  rect(g, tones[1], x + 1, y + h - 2, w - 2, 1);
  for (let k = seam; k < w - 2; k += seam) rect(g, tones[1], x + k, y + 2, 1, h - 3);
}

export function panArt(wTiles, theme) {
  const T = THEMES[theme];
  const w = px(wTiles);
  const c = canvas(w, 10);
  const g = c.getContext("2d");
  boards(g, 0, 0, w, 7, T.wood);
  rect(g, INK, 6, 6, w - 12, 4);
  rect(g, STEEL[0], 7, 6, w - 14, 3);
  rect(g, STEEL[1], 7, 8, w - 14, 1);
  for (const x of [1, w - 5]) {
    rect(g, STEEL[1], x, 1, 4, 5);
    rect(g, STEEL[2], x, 1, 4, 1);
    rect(g, INK, x + 1, 3, 2, 1);
  }
  return c;
}

export function yokeArt(wTiles) {
  const w = px(wTiles);
  const h = 26;
  return inked(w, h, (g) => {
    const mid = Math.floor(w / 2);
    line(g, ROPE[0], mid - 1, 4, 2, h - 1, 2);
    line(g, ROPE[0], mid - 1, 4, w - 4, h - 1, 2);
    for (let i = 0; i < h; i += 4) {
      const t = i / (h - 5);
      rect(g, ROPE[1], Math.round(mid - 1 + (3 - mid) * t), 4 + i, 2, 1);
      rect(g, ROPE[1], Math.round(mid - 1 + (w - 3 - mid) * t), 4 + i, 2, 1);
    }
    disc(g, STEEL[0], mid, 4, 3);
    rect(g, INK, mid - 1, 3, 2, 2);
  });
}

export function ropeArt(across) {
  const c = canvas(across ? 8 : 4, across ? 4 : 8);
  const g = c.getContext("2d");
  for (let i = 0; i < 8; i++) {
    for (let k = 0; k < 4; k++) {
      const col = k === 0 || k === 3 ? INK : (i + k) % 4 === 0 ? ROPE[1] : (i + k) % 4 === 1 && k === 1 ? ROPE[2] : ROPE[0];
      if (across) rect(g, col, i, k, 1, 1);
      else rect(g, col, k, i, 1, 1);
    }
  }
  return c;
}

export function wheelArt(frame) {
  return inked(20, 20, (g) => {
    disc(g, "#a46d3a", 10, 10, 9);
    disc(g, "#d39a5a", 9.5, 9.5, 8);
    disc(g, INK, 10, 10, 6);
    disc(g, "#7a4b28", 10, 10, 5.4);
    for (let k = 0; k < 2; k++) {
      const a = ((k + frame / 4) * Math.PI) / 2;
      line(g, "#f0c48a", Math.round(9 - Math.cos(a) * 5), Math.round(9 - Math.sin(a) * 5), Math.round(9 + Math.cos(a) * 5), Math.round(9 + Math.sin(a) * 5), 2);
    }
    disc(g, INK, 10, 10, 2.6);
    disc(g, "#ffc53d", 10, 10, 1.6);
  });
}

export function wheelPostArt() {
  return inked(12, 16, (g) => {
    rect(g, STEEL[1], 1, 1, 10, 3);
    rect(g, STEEL[2], 1, 1, 10, 1);
    rect(g, STEEL[0], 4, 4, 4, 12);
    rect(g, STEEL[2], 4, 4, 1, 12);
  });
}

export function raftArt(wTiles, hTiles, theme) {
  const T = THEMES[theme];
  const w = px(wTiles);
  const h = Math.max(6, px(hTiles));
  const c = canvas(w, h + 5);
  const g = c.getContext("2d");
  const n = Math.max(2, Math.floor((w - 1) / 14));
  const fw = Math.min(11, 2 * Math.floor((w / n - 2) / 2) + 1);
  for (let i = 0; i < n; i++) {
    const x = Math.round(3 + ((w - 6 - fw) * i) / (n - 1));
    rect(g, INK, x, h - 2, fw, 7);
    rect(g, "#c9543f", x + 1, h - 1, fw - 2, 5);
    rect(g, "#ff8b6e", x + 1, h - 1, fw - 2, 1);
    rect(g, "#fff4d8", x + (fw - 3) / 2, h - 1, 3, 5);
  }
  boards(g, 0, 0, w, h, T.wood, 9);
  for (const x of [5, w - 9]) {
    rect(g, INK, x - 1, 0, 6, h);
    rect(g, ROPE[0], x, 1, 4, h - 2);
    rect(g, ROPE[2], x, 1, 4, 1);
    for (let y = 2; y < h - 1; y += 2) rect(g, ROPE[1], x, y, 4, 1);
  }
  return c;
}

function crumbTones(theme) {
  const T = THEMES[theme];
  const look = lookOf(theme);
  return look === 0 ? ["#c9b28a", "#9a8460", "#ecd9b0"] : look === 1 ? ["#d9b77c", "#a88450", "#f4dca8"] : look === 4 ? ["#b85a44", "#6e2f30", "#e08a68"] : [T.stone[0], T.stone[1], mix(T.stone[0], "#ffffff", 0.55)];
}

export function crumbArt(wTiles, hTiles, theme, stage) {
  const w = px(wTiles);
  const h = px(hTiles);
  const [base, dark, light] = crumbTones(theme);
  const deep = mix(dark, INK, 0.35);
  const c = canvas(w, h + 2);
  const g = c.getContext("2d");
  const n = Math.max(1, Math.round(w / 12));
  for (let i = 0; i < n; i++) {
    const x0 = Math.round((i * w) / n);
    const x1 = Math.round(((i + 1) * w) / n);
    const dy = stage ? (hash(i * 3 + stage) % 2) + (stage === 2 ? i % 2 : 0) : 0;
    const bw = x1 - x0;
    rect(g, INK, x0 + (i ? 0 : 1), dy, bw - (i === n - 1 ? 1 : 0) - (i ? 0 : 1), h);
    rect(g, INK, x0, dy + 1, bw, h - 2);
    rect(g, base, x0 + 1, dy + 1, bw - 2, h - 2);
    rect(g, light, x0 + 1, dy + 1, bw - 2, 1);
    rect(g, light, x0 + 1, dy + 1, 1, h - 3);
    rect(g, dark, x0 + 1, dy + h - 2, bw - 2, 1);
    rect(g, dark, x1 - 2, dy + 2, 1, h - 3);
    const m = x0 + Math.floor(bw / 2) + (hash(i) % 3) - 1;
    rect(g, deep, m, dy + 1, 1, 2);
    rect(g, deep, m + 1, dy + 3, 1, 1);
    if (stage) {
      rect(g, INK, m, dy + 1, 1, 2);
      rect(g, INK, m + 1, dy + 3, 1, 2);
      rect(g, INK, m - 1, dy + 5, 2, 1);
      rect(g, INK, m - 2, dy + 6, 1, Math.max(1, h - 7));
      rect(g, INK, m + 2, dy + 4, 2, 1);
    }
  }
  return c;
}

export function bitArt(theme, i) {
  const [base, dark, light] = crumbTones(theme);
  const sizes = [[7, 6], [6, 5], [5, 5], [4, 4]];
  const [w, h] = sizes[i];
  return inked(w + 2, h + 2, (g) => {
    rect(g, base, 1, 2, w, h - 1);
    rect(g, base, i % 2 ? 1 : 2, 1, w - 1, h - (i % 2 ? 0 : 1));
    rect(g, light, 2, 1 + (i % 2), Math.max(1, w - 3), 1);
    rect(g, dark, 2, h, w - 1, 1);
  });
}

export function beltArt(dir, part, frame) {
  const c = canvas(8, 8);
  const g = c.getContext("2d");
  const f = dir ? 3 - frame : frame;
  rect(g, INK, 0, 0, 8, 8);
  rect(g, "#4a5068", 0, 1, 8, 5);
  rect(g, "#7a839c", 0, 1, 8, 1);
  for (let y = 0; y < 5; y++) {
    const lean = 2 - Math.abs(y - 2);
    const x = f * 2 + (dir ? -lean : lean);
    for (let k = 0; k < 3; k++) rect(g, y === 0 ? "#ffe07a" : "#ffb12e", (((x + k) % 8) + 8) % 8, 1 + y, 1, 1);
  }
  rect(g, STEEL[1], 0, 6, 8, 1);
  if (part === "l" || part === "r") {
    const x = part === "l" ? 0 : 7;
    g.clearRect(x, 0, 1, 1);
    g.clearRect(x, 7, 1, 1);
    rect(g, INK, x, 1, 1, 6);
  }
  return c;
}

export function stompArt(wTiles, hTiles) {
  const w = px(wTiles);
  const h = px(hTiles);
  const c = canvas(w, h);
  const g = c.getContext("2d");
  outlineBox(g, 0, 0, w, h, STEEL[1], INK);
  rect(g, STEEL[0], 1, 1, w - 3, h - 7);
  rect(g, STEEL[2], 1, 1, w - 2, 1);
  rect(g, STEEL[2], 1, 1, 1, h - 7);
  for (const [x, y] of [[3, 3], [w - 5, 3], [3, h - 10], [w - 5, h - 10]]) {
    if (y < 3) continue;
    rect(g, INK, x, y, 2, 2);
    rect(g, STEEL[2], x, y, 1, 1);
  }
  rect(g, INK, 0, h - 7, w, 1);
  for (let y = h - 6; y < h - 1; y++) for (let x = 1; x < w - 1; x++) rect(g, (((x + y) % 8) + 8) % 8 < 4 ? "#ffb12e" : "#2b2d44", x, y, 1, 1);
  rect(g, "#fff0a0", 1, h - 6, 2, 1);
  if (h >= 22 && w >= 16) {
    const y = Math.floor((h - 7) / 2) - 2;
    const m = Math.floor(w / 2);
    for (const s of [-1, 1]) {
      const x = s < 0 ? m - 7 : m + 2;
      rect(g, INK, x, y, 5, 5);
      rect(g, "#ff5a4a", x + 1, y + 2, 3, 2);
      rect(g, "#ffd0a0", x + (s < 0 ? 3 : 1), y + 2, 1, 1);
      rect(g, STEEL[0], s < 0 ? x : x + 3, y, 2, 1);
      rect(g, STEEL[0], s < 0 ? x : x + 4, y + 1, 1, 1);
    }
  }
  return c;
}

export function shaftArt() {
  const c = canvas(10, 8);
  const g = c.getContext("2d");
  rect(g, INK, 0, 0, 10, 8);
  rect(g, STEEL[0], 1, 0, 8, 8);
  rect(g, STEEL[2], 2, 0, 2, 8);
  rect(g, STEEL[1], 7, 0, 2, 8);
  rect(g, STEEL[3], 1, 6, 8, 1);
  return c;
}

export function socketArt(wTiles) {
  const w = px(wTiles);
  const c = canvas(w, 8);
  const g = c.getContext("2d");
  outlineBox(g, 0, 0, w, 8, STEEL[3], INK);
  rect(g, STEEL[1], 1, 1, w - 2, 2);
  rect(g, STEEL[2], 1, 1, w - 2, 1);
  const n = Math.floor((w - 1) / 6);
  for (let i = 0; i < n; i++) rect(g, "#ffb12e", Math.round((w - n * 6 + 3) / 2) + i * 6, 5, 3, 1);
  return c;
}

export function sawArt(rTiles, frame) {
  const r = px(rTiles);
  const s = r * 2 + 2;
  const teeth = Math.max(8, Math.round(r * 0.9));
  return inked(s, s, (g) => {
    const o = r + 1;
    for (let y = -r; y < r; y++) {
      for (let x = -r; x < r; x++) {
        const qx = x + 0.5;
        const qy = y + 0.5;
        const d = Math.hypot(qx, qy);
        const a = (Math.atan2(qy, qx) / (Math.PI * 2) + 1) * teeth - frame / 3;
        const k = ((a % 1) + 1) % 1;
        if (d > r - k * Math.max(2.4, r * 0.28)) continue;
        let col = qx + qy < -r * 0.15 ? STEEL[2] : STEEL[0];
        if (d > r * 0.7) col = "#ffffff";
        else if (d < r * 0.42 && d > r * 0.34) col = STEEL[1];
        rect(g, col, o + x, o + y, 1, 1);
      }
    }
    const a = (frame / 3 / teeth) * Math.PI * 2;
    if (r > 5) for (let i = 0; i < 3; i++) disc(g, STEEL[3], o + Math.cos(a + i * 2.094) * r * 0.55, o + Math.sin(a + i * 2.094) * r * 0.55, Math.max(1, r * 0.1));
    disc(g, INK, o, o, r * 0.3);
    disc(g, "#ff5a4a", o, o, r * 0.3 - 1);
    rect(g, "#ffb0a0", o - Math.round(r * 0.14), o - Math.round(r * 0.14), 1, 1);
  });
}

export function weightArt() {
  return inked(12, 11, (g) => {
    rect(g, STEEL[1], 4, 1, 4, 1);
    rect(g, STEEL[1], 3, 2, 1, 2);
    rect(g, STEEL[1], 8, 2, 1, 2);
    rect(g, STEEL[3], 2, 4, 8, 2);
    rect(g, STEEL[3], 1, 6, 10, 4);
    rect(g, STEEL[1], 2, 4, 3, 1);
    rect(g, STEEL[1], 1, 6, 1, 3);
  });
}

export function railArt() {
  const c = canvas(4, 4);
  const g = c.getContext("2d");
  rect(g, INK, 0, 0, 4, 4);
  rect(g, STEEL[1], 1, 1, 2, 2);
  return c;
}

const SKULL = [".www.", "wkwkw", "wwkww", ".www.", ".k.k."];
export const SPARK = [
  ["..y..", ".yoy.", "yowoy", ".yoy.", "..y.."],
  ["y...y", ".oyo.", ".ywy.", ".oyo.", "y...y"],
  ["..o..", "..y..", "oywyo", "..y..", "..o.."],
  [".o.o.", "oyyyo", ".ywy.", "oyyyo", ".o.o."],
];
export const SPARK_PAL = { y: "#ffd34d", o: "#ff7a3d", w: "#ffffff" };

export function bombArt(mode, frame) {
  const c = canvas(18, 22);
  const g = c.getContext("2d");
  const hot = mode === "hot" && frame % 2 === 1;
  const T = hot ? ["#e8433f", "#b02a35", "#ff9a86"] : ["#3a3e5c", "#292c46", "#666d92"];
  g.drawImage(inked(18, 22, (q) => {
    disc(q, T[0], 8, 15, 6);
    disc(q, T[1], 9.5, 16.5, 4.4);
    disc(q, T[0], 7.5, 14.5, 4.6);
    rect(q, STEEL[1], 6, 7, 4, 3);
    rect(q, STEEL[2], 6, 7, 2, 1);
  }), 0, 0);
  rect(g, INK, 8, 4, 3, 4);
  rect(g, INK, 10, 3, 4, 3);
  rect(g, ROPE[0], 9, 5, 1, 2);
  rect(g, ROPE[0], 10, 4, 3, 1);
  rect(g, T[2], 4, 11, 2, 1);
  rect(g, T[2], 3, 12, 1, 2);
  rect(g, "#ffffff", 4, 12, 1, 1);
  stamp(g, SKULL, { w: "#fff4e2", k: hot ? "#7a1626" : "#15172a" }, 6, 13);
  if (mode !== "off") stamp(g, SPARK[frame], SPARK_PAL, 12, 2);
  return c;
}

export function bombStandArt() {
  return inked(20, 8, (g) => {
    rect(g, "#ffb12e", 1, 1, 18, 3);
    for (let x = 1; x < 19; x++) for (let y = 1; y < 4; y++) if ((x + y) % 6 < 3) rect(g, "#2b2d44", x, y, 1, 1);
    rect(g, STEEL[0], 3, 4, 14, 4);
    rect(g, STEEL[2], 3, 4, 14, 1);
    rect(g, STEEL[1], 3, 7, 14, 1);
  });
}

export function boomArt(frame) {
  const S = 64;
  const c = canvas(S, S);
  const g = c.getContext("2d");
  const o = S / 2;
  const spikes = (color, r, dip, turn) => {
    for (let y = -r; y < r; y++) {
      for (let x = -r; x < r; x++) {
        const d = Math.hypot(x + 0.5, y + 0.5);
        const a = (Math.atan2(y + 0.5, x + 0.5) / (Math.PI * 2) + 1) * 10 + turn;
        const k = Math.abs((a % 1) - 0.5) * 2;
        const far = 1 - (hash(Math.floor(a) % 10) % 5) * 0.06;
        if (d <= r * far - (1 - k) * dip) rect(g, color, o + x, o + y, 1, 1);
      }
    }
  };
  if (frame === 0) {
    spikes(INK, 15, 6, 0);
    spikes("#ffffff", 13, 6, 0);
  } else if (frame === 1) {
    spikes(INK, 27, 10, 0.3);
    spikes(FIRE[0], 25, 9, 0.3);
    spikes(FIRE[1], 19, 7, 0.1);
    spikes(FIRE[2], 12, 4, 0.4);
  } else if (frame === 2) {
    const lobes = [[-14, -13, 13], [12, -16, 12], [17, 6, 13], [-1, 16, 13], [-18, 8, 11], [0, 0, 15]];
    for (const [x, y, r] of lobes) disc(g, INK, o + x, o + y, r + 1);
    for (const [x, y, r] of lobes) disc(g, "#6a4460", o + x, o + y, r);
    for (const [x, y, r] of lobes) disc(g, FIRE[0], o + x * 0.86, o + y * 0.86, r - 2);
    for (const [x, y, r] of lobes) disc(g, FIRE[1], o + x * 0.7, o + y * 0.7, r - 5);
    for (const [x, y, r] of lobes) disc(g, FIRE[2], o + x * 0.45, o + y * 0.45, r - 9);
  } else {
    const puffs = [[-15, -11, 9], [12, -15, 10], [17, 7, 9], [-3, 15, 11], [-19, 8, 8], [1, -2, 10]];
    const shrink = frame === 3 ? 0 : 5;
    const push = frame === 3 ? 1 : 1.25;
    for (const [x, y, r] of puffs) disc(g, INK, o + x * push, o + y * push, r - shrink + 1);
    for (const [x, y, r] of puffs) disc(g, "#6a748b", o + x * push, o + y * push, r - shrink);
    for (const [x, y, r] of puffs) disc(g, "#98a2b6", o + x * push - 1, o + y * push - 1, Math.max(1, r - shrink - 2));
    if (frame === 3) for (const [x, y] of [[-6, -6], [7, 3], [-9, 5]]) disc(g, FIRE[0], o + x, o + y, 3);
  }
  return c;
}

export function wallArt(wTiles, hTiles, theme) {
  const T = THEMES[theme];
  const w = px(wTiles);
  const h = px(hTiles);
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const tones = lookOf(theme) === 4 || lookOf(theme) === 0 ? ["#c96a50", "#93402f", "#e79272"] : [T.stone[0], T.stone[1], mix(T.stone[0], "#ffffff", 0.5)];
  outlineBox(g, 0, 0, w, h, tones[1], INK);
  for (let y = 1; y < h - 1; y += 6) {
    const off = (Math.floor(y / 6) % 2) * 6;
    for (let x = 1 - off; x < w - 1; x += 12) {
      const x0 = Math.max(1, x);
      const x1 = Math.min(w - 1, x + 11);
      const y1 = Math.min(h - 1, y + 5);
      if (x1 - x0 < 1) continue;
      rect(g, tones[0], x0, y, x1 - x0, y1 - y);
      rect(g, tones[2], x0, y, x1 - x0, 1);
    }
  }
  const crack = (x, y, steps, dir) => {
    for (let i = 0; i < steps && y < h - 1 && y > 0; i++) {
      const run = 2 + (hash(i * 13 + x) % 3);
      const sx = (i % 2 ? 1 : -1) * (hash(i + y) % 3 ? 1 : 2);
      rect(g, INK, x, y, 2, run);
      y += run * dir;
      x = Math.max(2, Math.min(w - 4, x + sx * 2));
      rect(g, INK, Math.min(x, x - sx * 2), y, 3, 1);
    }
  };
  const mx = Math.floor(w / 2) - 1;
  const my = Math.floor(h * 0.45);
  crack(mx, my, 20, 1);
  crack(mx, my, 20, -1);
  disc(g, INK, mx + 1, my, 3, 2.6);
  line(g, INK, mx, my, 2, my - 5, 1);
  line(g, INK, mx + 2, my, w - 3, my + 4, 1);
  line(g, INK, mx, my + 8, 3, my + 13, 1);
  return c;
}

export function rubbleArt(wTiles, theme) {
  const T = THEMES[theme];
  const w = px(wTiles) + 12;
  const tones = lookOf(theme) === 4 || lookOf(theme) === 0 ? ["#c96a50", "#93402f", "#e79272"] : [T.stone[0], T.stone[1], mix(T.stone[0], "#ffffff", 0.5)];
  const c = canvas(w, 14);
  const g = c.getContext("2d");
  const most = Math.max(2, Math.floor((w - 1) / 7));
  for (let row = 2; row >= 0; row--) {
    const n = Math.max(1, most - row);
    const x0 = Math.round((w - n * 7 - 1) / 2);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 7;
      const bh = 5 + (hash(i * 3 + row) % 2);
      const y = 14 - row * 4 - bh;
      outlineBox(g, x, y, 8, bh, tones[0], INK);
      rect(g, tones[2], x + 1, y + 1, 6, 1);
      rect(g, tones[1], x + 1, y + bh - 2, 6, 1);
    }
  }
  return c;
}

export function letterArt(ch, state) {
  const c = canvas(16, 16);
  const g = c.getContext("2d");
  const tones = state === 3 ? ["#ff6b6b", "#b8323f", "#ffc0b8"] : state === 2 ? ["#7be495", "#3f9e5c", "#d0ffd8"] : state === 1 ? ["#ffd34d", "#d9912a", "#fff6c0"] : [CREAM, "#d3b88c", "#ffffff"];
  outlineBox(g, 0, 0, 16, 16, tones[0], INK);
  rect(g, tones[1], 1, 12, 14, 3);
  rect(g, tones[2], 1, 1, 14, 1);
  rect(g, tones[2], 1, 1, 1, 11);
  rect(g, tones[1], 14, 2, 1, 11);
  const gl = GLYPHS[ch];
  if (gl) stamp(g, gl, { "#": INK }, Math.floor((16 - gl[0].length) / 2), 3);
  return c;
}

const PORTAL = [
  ["#ff9a3d", "#ffd34d", "#c2502e", "#fff6c0"],
  ["#3fc4ff", "#a8f0ff", "#2a66c8", "#ffffff"],
  ["#ff6fc0", "#ffc4ea", "#a8348c", "#ffffff"],
  ["#5fe08a", "#c8ffd0", "#218a5c", "#ffffff"],
];

export function portalArt(wTiles, hTiles, color, frame) {
  const w = Math.max(12, px(wTiles)) + 6;
  const h = px(hTiles) + 4;
  const P = PORTAL[color];
  return inked(w, h, (g) => {
    const cx = w / 2;
    const cy = h / 2;
    const rx = cx - 1;
    const ry = cy - 1;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const u = (x + 0.5 - cx) / rx;
        const v = (y + 0.5 - cy) / ry;
        const d = Math.hypot(u, v);
        if (d > 1) continue;
        const a = Math.atan2(v, u) / (Math.PI * 2);
        let col;
        if (d > 0.8) {
          const k = (((a * 8 + frame / 2) % 1) + 1) % 1;
          col = k < 0.5 ? P[0] : P[1];
        } else if (d > 0.72) col = INK;
        else {
          const k = (((a * 2 + d * 2.2 - frame / 4) % 1) + 1) % 1;
          col = k < 0.22 ? P[1] : k < 0.5 ? P[0] : k < 0.75 ? P[2] : mix(P[2], INK, 0.45);
          if (d < 0.16) col = P[3];
        }
        rect(g, col, x, y, 1, 1);
      }
    }
  });
}

const FLIP = [
  ["#ff7fb0", "#c44a80", "#ffc4dc"],
  ["#3fd0c0", "#1f8f94", "#b4fff0"],
];
const TEAMS = [
  ["#ffb04a", "#c4742a", "#ffe0a0"],
  ["#7c8cff", "#4a55c4", "#c4ccff"],
];

function ghosted(w, h, tones, draw) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  g.globalAlpha = 0.3;
  rect(g, tones[0], 1, 1, w - 2, h - 2);
  g.globalAlpha = 1;
  for (let x = 0; x < w; x++) if ((x + 1) % 6 < 3) for (const y of [0, h - 1]) rect(g, tones[2], x, y, 1, 1);
  for (let y = 0; y < h; y++) if ((y + 1) % 6 < 3) for (const x of [0, w - 1]) rect(g, tones[2], x, y, 1, 1);
  if (draw) draw(g);
  return c;
}

export function flipArt(kind, wTiles, hTiles, on) {
  const w = px(wTiles);
  const h = px(hTiles);
  const t = FLIP[kind];
  const marks = (g, col, hi) => {
    for (let y = 4; y + 4 <= Math.max(8, h); y += 8) {
      for (let x = 4; x + 4 <= w; x += 8) {
        if (kind) {
          rect(g, col, x - 2, y - 2, 4, 4);
          if (hi) rect(g, hi, x - 1, y - 1, 1, 1);
        } else {
          rect(g, col, x - 1, y - 2, 2, 4);
          rect(g, col, x - 2, y - 1, 4, 2);
          if (hi) rect(g, hi, x - 1, y - 1, 1, 1);
        }
      }
    }
  };
  if (!on) return ghosted(w, h, t, (g) => {
    g.globalAlpha = 0.5;
    marks(g, t[0], null);
    g.globalAlpha = 1;
  });
  const c = canvas(w, h);
  const g = c.getContext("2d");
  outlineBox(g, 0, 0, w, h, t[0], INK);
  rect(g, t[2], 1, 1, w - 2, 1);
  rect(g, t[1], 1, h - 2, w - 2, 1);
  marks(g, t[1], t[2]);
  return c;
}

export function teamArt(kind, wTiles, hTiles, on) {
  const w = px(wTiles);
  const h = px(hTiles);
  const t = TEAMS[kind];
  if (!on) return ghosted(w, h, t);
  const c = canvas(w, h);
  const g = c.getContext("2d");
  outlineBox(g, 0, 0, w, h, t[0], INK);
  rect(g, t[2], 1, 1, w - 2, 1);
  rect(g, t[1], 1, h - 2, w - 2, 1);
  for (let x = kind ? 3 : 5; x < w - 2; x += 4) rect(g, t[1], x, h - 3, kind ? 1 : 2, 1);
  for (const x of [1, w - 3]) {
    rect(g, t[1], x, 2, 2, h - 3);
    rect(g, t[2], x, 2, 1, 1);
  }
  return c;
}

export function lampPostArt(on, frame) {
  const c = canvas(20, 42);
  const g = c.getContext("2d");
  g.drawImage(inked(20, 42, (q) => {
    rect(q, "#565d75", 9, 18, 3, 24);
    rect(q, "#8b93b8", 9, 18, 1, 24);
    rect(q, "#565d75", 6, 39, 9, 3);
    rect(q, "#8b93b8", 6, 39, 9, 1);
    rect(q, "#565d75", 7, 22, 7, 2);
    wedge(q, "#565d75", 10.5, 2, 3, 15, 4);
    rect(q, "#8b93b8", 9, 1, 3, 2);
    rect(q, on ? "#ffcf6b" : "#2f3560", 4, 6, 13, 11);
    rect(q, "#565d75", 6, 17, 9, 2);
  }), 0, 0);
  if (on) {
    rect(g, "#ffe9a8", 5, 7, 11, 9);
    const f = frame ? [["#ff8a3d", 8, 9, 5, 7], ["#ffd34d", 9, 11, 3, 5], ["#ffffff", 10, 13, 1, 3], ["#ff8a3d", 9, 8, 2, 1]] : [["#ff8a3d", 8, 10, 5, 6], ["#ffd34d", 9, 11, 3, 5], ["#ffffff", 10, 13, 1, 3], ["#ff8a3d", 10, 8, 2, 2]];
    for (const [col, x, y, w, h] of f) rect(g, col, x, y, w, h);
  } else {
    rect(g, "#454c7c", 5, 7, 3, 8);
    rect(g, "#5f6790", 5, 7, 1, 5);
    rect(g, "#8b93b8", 10, 13, 1, 3);
  }
  rect(g, INK, 7, 6, 1, 11);
  rect(g, INK, 13, 6, 1, 11);
  return c;
}

export function lanternArt(frame) {
  const c = canvas(14, 17);
  const g = c.getContext("2d");
  g.drawImage(inked(14, 17, (q) => {
    rect(q, "#d9912a", 5, 1, 4, 1);
    rect(q, "#d9912a", 4, 2, 1, 2);
    rect(q, "#d9912a", 9, 2, 1, 2);
    rect(q, "#ffc53d", 3, 4, 8, 2);
    rect(q, "#ffe9a8", 2, 6, 10, 7);
    rect(q, "#ffc53d", 2, 13, 10, 2);
    rect(q, "#d9912a", 3, 15, 8, 1);
  }), 0, 0);
  rect(g, "#fff0a0", 3, 4, 4, 1);
  rect(g, INK, 3, 6, 1, 7);
  rect(g, INK, 10, 6, 1, 7);
  rect(g, "#ff8a3d", 5, frame ? 8 : 7, 4, frame ? 5 : 6);
  rect(g, "#ffd34d", 6, 9, 2, 4);
  rect(g, "#ffffff", 6, 11, 1, 2);
  if (frame) rect(g, "#ff8a3d", 7, 7, 1, 1);
  return c;
}

export function lightArt(rTiles) {
  const r = px(rTiles);
  const c = canvas(r * 2, r * 2);
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  const soft = Math.min(12, r * 0.3);
  for (let y = 0; y < r * 2; y++) {
    for (let x = 0; x < r * 2; x++) {
      const d = Math.hypot(x + 0.5 - r, y + 0.5 - r);
      const k = (r - d) / soft;
      if (k > 0 && BAYER[(y % 4) * 4 + (x % 4)] < k * 16) g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

const GUST = [
  [
    "...........................####...",
    "..........................######..",
    ".........................##...##..",
    "..............................##..",
    "################################..",
    "..#############################...",
  ],
  [
    ".........................",
    "....#####################",
    "#######################..",
  ],
  [
    "..#############.....",
    ".....###############",
  ],
];

export function windArt(i, up) {
  const rows = GUST[i];
  const w = rows[0].length;
  const h = rows.length;
  const c = up ? canvas(h, w) : canvas(w, h);
  const g = c.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== "#") return;
    const col = x < 4 ? "#d4e4fb" : "#ffffff";
    if (up) rect(g, col, y, w - 1 - x, 1, 1);
    else rect(g, col, x, y, 1, 1);
  }));
  return c;
}

export function ventArt(wTiles, frame) {
  const w = px(wTiles);
  const c = canvas(w, 8);
  const g = c.getContext("2d");
  outlineBox(g, 0, 0, w, 8, STEEL[1], INK);
  rect(g, STEEL[2], 1, 1, w - 2, 1);
  rect(g, INK, 3, 2, w - 6, 4);
  const hot = ["#ff8a4a", "#ffc46b", "#ff8a4a"][frame % 3];
  const n = Math.floor((w - 6) / 5);
  for (let i = 0; i < n; i++) {
    const x = Math.round((w - n * 5 + 2) / 2) + i * 5;
    rect(g, hot, x, 3, 3, 2);
    rect(g, (i + frame) % 3 === 0 ? "#fff6c8" : hot, x, 3, 3, 1);
  }
  rect(g, STEEL[3], 1, 6, w - 2, 1);
  return c;
}

function ballSpots(seed, n, r) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (hash(seed + i * 5) % 628) / 100;
    const d = Math.sqrt((hash(seed + i * 5 + 1) % 100) / 100) * r * 0.86;
    out.push([a, d, 1.5 + (hash(seed + i * 5 + 2) % 30) / 10]);
  }
  return out;
}

export const SNOWBALL_FRAMES = 8;
export const BIGBOMB_FRAMES = 12;

export function snowballArt(rTiles, frame) {
  const r = px(rTiles);
  const s = r * 2 + 6;
  const o = s / 2;
  const turn = (frame / SNOWBALL_FRAMES) * Math.PI * 2;
  return inked(s, s, (g) => {
    for (let y = 1; y < s - 1; y++) {
      for (let x = 1; x < s - 1; x++) {
        const dx = x + 0.5 - o;
        const dy = y + 0.5 - o;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) - turn;
        if (d > r + Math.sin(a * 5) * 0.8 + Math.sin(a * 9 + 1) * 0.7) continue;
        const lit = Math.hypot(dx + r * 0.22, dy + r * 0.26);
        rect(g, lit < r * 0.78 ? "#ffffff" : lit < r * 1.02 ? "#dcebfa" : "#a9c8e8", x, y, 1, 1);
      }
    }
    const at = (a, d) => [o + Math.cos(a + turn) * d, o + Math.sin(a + turn) * d];
    for (const [a, d, k] of ballSpots(40, 13, r)) {
      const [x, y] = at(a, d);
      disc(g, "#b9d4ee", x, y, k + 0.6, k * 0.8);
      disc(g, "#e9f4fd", x - 0.6, y - 0.8, k * 0.8, k * 0.55);
    }
    for (const [a, d, len] of [[0.4, 0.62, 8], [2.7, 0.55, 7], [4.4, 0.7, 6]]) {
      const [x, y] = at(a, r * d);
      const [x2, y2] = at(a + len / r, r * d + 4);
      line(g, "#7d5240", Math.round(x), Math.round(y), Math.round(x2), Math.round(y2), 2);
    }
    const [bx, by] = at(5.5, r * 0.45);
    disc(g, "#ff6b7d", bx, by, 3, 2.4);
  });
}

export function bigBombArt(rTiles, frame) {
  const r = px(rTiles);
  const pad = 16;
  const s = (r + pad) * 2;
  const o = s / 2;
  const turn = (frame / BIGBOMB_FRAMES) * Math.PI * 2;
  const c = canvas(s, s);
  const g = c.getContext("2d");
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  g.drawImage(inked(s, s, (q) => {
    for (let y = 1; y < s - 1; y++) {
      for (let x = 1; x < s - 1; x++) {
        const dx = x + 0.5 - o;
        const dy = y + 0.5 - o;
        const u = dx * cos + dy * sin;
        const v = -dx * sin + dy * cos;
        if (Math.abs(u) < r * 0.27 && v < -r * 0.85 && v > -r - 4) rect(q, u < 0 ? STEEL[0] : STEEL[1], x, y, 1, 1);
        else if (Math.abs(u) < 1.6 && v <= -r - 4 && v > -r - 9) rect(q, ROPE[0], x, y, 1, 1);
      }
    }
  }), 0, 0);
  disc(g, INK, o, o, r + 1);
  disc(g, "#262a44", o, o, r);
  disc(g, "#3a3f64", o - r * 0.08, o - r * 0.1, r * 0.86);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = x + 0.5 - o;
      const dy = y + 0.5 - o;
      const u = (dx * cos + dy * sin) / r;
      const v = (-dx * sin + dy * cos) / r;
      const m = Math.abs(u);
      const head = (u / 0.58) ** 2 + ((v + 0.14) / 0.46) ** 2 < 1;
      const jaw = m < 0.33 && v > 0 && v < 0.5;
      if (!head && !jaw) continue;
      const eye = ((m - 0.25) / 0.17) ** 2 + ((v + 0.04) / 0.18) ** 2 < 1;
      const nose = v > 0.13 && v < 0.24 && m < 0.09;
      const tooth = v > 0.35 && Math.abs(m - 0.12) < 0.035;
      rect(g, eye || nose || tooth ? "#181a2c" : dx + dy > r * 0.4 ? "#d9cdc0" : "#fff4e2", x, y, 1, 1);
    }
  }
  for (const [x, y, rx, ry] of [[-0.56, -0.62, 0.17, 0.09], [-0.74, -0.42, 0.07, 0.1]]) disc(g, "#8f97c0", o + r * x, o + r * y, r * rx, r * ry);
  const fx = Math.round(o + sin * (r + 9));
  const fy = Math.round(o - cos * (r + 9));
  const big = frame % 2;
  for (const [col, k] of [["#ff7a3d", 5], ["#ffd34d", 3.4], ["#ffffff", 1.6]]) star(g, col, fx, fy, k + (big ? 0.6 : 0));
  return c;
}
