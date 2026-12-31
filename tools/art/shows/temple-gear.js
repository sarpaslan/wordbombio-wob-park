import { INK, blob, canvas, disc, hash, inked, line, plain, rect, stamp } from "../core.js";
import { leaf } from "../valley.js";

export const CLAY = { base: "#cf9455", light: "#efc27e", dark: "#9a6238", deep: "#643c30", shine: "#ffe6ae", glow: "#ffd34d" };
export const LEAF = ["#5da646", "#377a45", "#a8d85c"];
export const BALL_R = 37;
export const BALL_FRAMES = 16;

const inEllipse = (u, v, cx, cy, rx, ry) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;

function features(mood) {
  const asleep = mood === "sleep";
  const happy = mood === "happy";
  const oops = mood === "oops";
  const eye = (u, v, side) => {
    const cx = side * 13;
    if (asleep) return inEllipse(u, v, cx, -5, 9, 5) && v > -5 && !inEllipse(u, v, cx, -7, 8, 4.5) ? "deep" : null;
    if (happy) return inEllipse(u, v, cx, -5, 9, 8) && v < -4 && !inEllipse(u, v, cx, -2, 7, 7) ? "deep" : null;
    const ry = oops ? 10 : 8;
    if (!inEllipse(u, v, cx, -6, 9, ry)) return null;
    if (!oops && v < -10 + side * (u - cx) * -0.55) return "dark";
    if (!inEllipse(u, v, cx, -6, 7, ry - 2)) return "deep";
    const p = oops ? 2 : 3.2;
    if (inEllipse(u, v, cx - side * (oops ? 0 : 2), oops ? -6 : -4, p, p)) return "deep";
    return "glow";
  };
  return (u, v) => {
    const r = Math.hypot(u, v);
    if (r > 34 && r < 35.6) return null;
    if (r > 30.5 && r < 32.5) return "deep";
    for (const side of [-1, 1]) {
      const e = eye(u, v, side);
      if (e) return e;
      if (!asleep && !happy) {
        const lift = oops ? -21 : -15 + side * (u - side * 13) * -0.5;
        if (Math.abs(u - side * 13) < 11 && Math.abs(v - lift) < 2.6) return "light";
        if (Math.abs(u - side * 13) < 11 && Math.abs(v - lift - 3.4) < 1) return "deep";
      }
      const ear = side * u - Math.max(0, 6 - v) * 0.22;
      if (inEllipse(ear, v, 25, 5, 6, 13) && r < 31) return inEllipse(ear, v, 25, 5, 4.6, 11.6) && r < 30 ? "dark" : "deep";
    }
    if (inEllipse(u, v, 0, 7, 6.5, 4.5)) return v < 5 && u < 1 && u > -4 ? "dark" : "deep";
    if (Math.abs(u) < 1 && v > 10 && v < 15) return "deep";
    if (happy) {
      if (inEllipse(u, v, 0, 13, 12, 9) && !inEllipse(u, v, 0, 10.5, 12, 8) && v > 13) return "deep";
      if (inEllipse(u, v, 4, 22, 4.5, 6) && v > 19) return "tongue";
    } else if (oops) {
      if (inEllipse(u, v, 0, 20, 6, 6)) return "deep";
    } else if (inEllipse(u, v, 0, 23, 12, 8) && !inEllipse(u, v, 0, 25.5, 12, 8) && v < 23) return "deep";
    if (!asleep && !happy && !oops && Math.abs(v - 23.5) < 2.4 && (Math.abs(u - 7) < 2 || Math.abs(u + 7) < 2)) return "shine";
    return null;
  };
}

export function ballArt(turn, mood = "grump") {
  const R = BALL_R;
  const size = R * 2 + 2;
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const map = features(mood);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const what = (x, y) => map(x * cos + y * sin, y * cos - x * sin);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const x = px + 0.5 - size / 2;
    const y = py + 0.5 - size / 2;
    const r = Math.hypot(x, y);
    if (r > R - 0.2) continue;
    if (r > R - 1.3) {
      rect(g, INK, px, py, 1, 1);
      continue;
    }
    const lit = (-x * 0.62 - y * 0.78) / R;
    const shade = r > 0 ? lit * 0.9 - (r / R) ** 4 * 0.12 : 0;
    let tone = shade > 0.52 ? "light" : shade > -0.42 ? "base" : "dark";
    const f = what(x, y);
    if (f) tone = f;
    else if (what(x - 1, y - 1) === "deep") tone = shade > -0.42 ? "shine" : "base";
    const u = Math.floor((x * cos + y * sin + 60) / 3);
    const v = Math.floor((y * cos - x * sin + 60) / 3);
    if (!f && tone !== "shine" && hash(u * 57 + v * 131) % 23 === 0) tone = tone === "light" ? "base" : tone === "base" ? "dark" : "deep";
    rect(g, tone === "tongue" ? "#f0647c" : CLAY[tone], px, py, 1, 1);
  }
  return c;
}

export const ballTurn = (f) => (f / BALL_FRAMES) * Math.PI * 2;

const { base: B, light: H, dark: D, deep: P, shine: S, glow: Y } = CLAY;

const GLYPHS = [["..x..", ".xxx.", "xx.xx"], ["x.x.x", ".xxx.", "..x.."], ["xxxxx", "x...x", "x.x.x"]];

export function slabArt(k, lit) {
  return plain(13, 9, (g) => {
    rect(g, INK, 0, 0, 13, 9);
    rect(g, lit ? S : B, 1, 1, 11, 7);
    rect(g, lit ? "#ffffff" : S, 1, 1, 11, 1);
    rect(g, lit ? H : D, 1, 6, 11, 2);
    stamp(g, GLYPHS[k], { x: lit ? "#e0563c" : P }, 4, 3);
  });
}

export function drumArt(w, hit) {
  const W = w * 8;
  const T = Math.round(w * 5) + 4;
  return plain(W, T, (g) => {
    for (let y = 0; y < T; y++) {
      const in_ = Math.round(2.4 * Math.sin((Math.PI * Math.max(0, y - 3)) / (T - 3)));
      rect(g, INK, in_, y, W - in_ * 2, 1);
      if (y > 0 && y < T - 1) {
        rect(g, B, in_ + 1, y, W - in_ * 2 - 2, 1);
        rect(g, H, in_ + 1, y, 2, 1);
        rect(g, D, W - in_ - 4, y, 3, 1);
      }
    }
    rect(g, INK, 0, 0, W, 5);
    rect(g, hit ? "#ffffff" : "#fff0d0", 1, 1, W - 2, hit ? 2 : 3);
    rect(g, "#e0563c", 1, hit ? 3 : 4, W - 2, 1);
    const c = W >> 1;
    const e = w > 2 ? 6 : 4;
    const y = w > 2 ? 8 : 7;
    for (const s of [-1, 1]) {
      rect(g, P, c + s * e - 1, y, 2, hit ? 1 : 2);
      if (!hit) rect(g, Y, c + s * e - (s > 0 ? 1 : 0), y, 1, 1);
    }
    rect(g, P, c - e + 2, y + 2, e * 2 - 4, hit ? T - y - 4 : 2);
    if (hit) rect(g, "#e0563c", c - e + 3, T - 4, e * 2 - 6, 2);
  });
}

export function pawArt() {
  return inked(32, 28, (g) => {
    rect(g, B, 8, 1, 16, 12);
    rect(g, H, 8, 1, 3, 12);
    rect(g, D, 20, 1, 4, 12);
    rect(g, S, 6, 1, 20, 3);
    rect(g, D, 6, 4, 20, 1);
    blob(g, D, 16, 18, 14, 8);
    blob(g, B, 15, 17, 13, 7);
    rect(g, D, 3, 20, 26, 6);
    for (const [x, w] of [[2, 9], [11, 10], [21, 9]]) {
      blob(g, B, x + w / 2, 21, w / 2, 5);
      rect(g, H, x + 1, 17, w - 5, 2);
      rect(g, S, x + 2, 16, w - 6, 1);
      rect(g, P, x + w - 1, 17, 1, 8);
      rect(g, "#fff0d0", x + 2, 24, 3, 2);
      rect(g, P, x + 5, 24, 1, 2);
    }
  });
}

export function armArt() {
  return plain(18, 8, (g) => {
    rect(g, INK, 0, 0, 18, 8);
    rect(g, B, 1, 0, 16, 8);
    rect(g, H, 1, 0, 3, 8);
    rect(g, D, 13, 0, 4, 8);
    rect(g, P, 4, 6, 9, 1);
  });
}

export function rockWallArt(sorry) {
  return plain(16, 40, (g) => {
    rect(g, INK, 0, 0, 16, 40);
    rect(g, B, 1, 1, 14, 38);
    rect(g, H, 1, 1, 2, 38);
    rect(g, D, 12, 1, 3, 38);
    rect(g, S, 1, 1, 14, 2);
    for (const y of [9, 30]) rect(g, P, 1, y, 14, 1);
    rect(g, P, 7, 3, 1, 6);
    rect(g, P, 9, 31, 1, 8);
    for (const s of [-1, 1]) {
      const x = 8 + s * 3;
      rect(g, P, x - 2, 15, 4, 5);
      rect(g, sorry ? "#ffffff" : Y, x - 1, 16, 3, 3);
      rect(g, P, x + (sorry ? 0 : -s), sorry ? 16 : 17, 1, 2);
      if (sorry) line(g, P, x - s * 2, 11, x + s * 2, 13);
      else rect(g, P, x - 2, 14, 4, 1);
    }
    if (sorry) {
      rect(g, P, 5, 24, 6, 3);
      rect(g, "#fff0d0", 6, 24, 4, 1);
      line(g, P, 2, 28, 6, 34);
      line(g, P, 13, 20, 10, 23);
    } else rect(g, P, 4, 25, 8, 1);
  });
}

export function chipArt(i) {
  const [w, h] = [[9, 7], [6, 6], [8, 5], [5, 4]][i];
  return inked(w, h, (g) => {
    rect(g, B, 1, 1, w - 2, h - 2);
    rect(g, S, 1, 1, w - 3, 1);
    rect(g, D, w - 3, 2, 2, h - 3);
  });
}

export function pillarArt(awake) {
  return plain(50, 40, (g) => {
    rect(g, INK, 0, 0, 50, 8);
    rect(g, B, 1, 1, 48, 6);
    rect(g, S, 1, 1, 48, 2);
    rect(g, D, 1, 6, 48, 1);
    rect(g, INK, 2, 8, 46, 32);
    rect(g, B, 3, 8, 44, 32);
    rect(g, H, 3, 8, 4, 32);
    rect(g, D, 39, 8, 8, 32);
    rect(g, P, 3, 8, 44, 1);
    for (const s of [-1, 1]) {
      const x = 25 + s * 9;
      rect(g, P, x - 5, 13, 10, 8);
      rect(g, awake ? Y : D, x - 4, awake ? 14 : 13, 8, awake ? 6 : 7);
      if (awake) rect(g, P, x - 1 - s * 2, 16, 3, 3);
      rect(g, S, x - 6, 11, 12, 2);
      blob(g, P, 25 + s * 19, 20, 4, 9);
      blob(g, D, 25 + s * 19, 20, 3, 8);
    }
    blob(g, P, 25, 23, 4, 2);
    rect(g, P, 24, 25, 2, 3);
    rect(g, P, 14, 29, 22, awake ? 8 : 2);
    if (awake) {
      rect(g, "#e0563c", 17, 33, 16, 4);
      for (const x of [15, 31]) rect(g, "#fff0d0", x, 29, 4, 3);
    }
    rect(g, P, 3, 39, 44, 1);
  });
}

export function shaftArt() {
  return plain(50, 16, (g) => {
    rect(g, INK, 2, 0, 46, 16);
    rect(g, B, 3, 0, 44, 16);
    rect(g, H, 3, 0, 4, 16);
    rect(g, D, 39, 0, 8, 16);
    rect(g, P, 3, 15, 44, 1);
    rect(g, S, 3, 0, 36, 1);
    rect(g, P, 24, 0, 1, 15);
  });
}

export const VINE_LEN = 62;
export const VINES = 17;
export const vineAngle = (i) => ((i - (VINES - 1) / 2) / ((VINES - 1) / 2)) * 0.8;

export function vineArt(i) {
  const a = vineAngle(i);
  const w = Math.round(Math.abs(Math.sin(a)) * VINE_LEN) + 14;
  const h = Math.round(Math.cos(a) * VINE_LEN) + 8;
  const x0 = a >= 0 ? 7 : w - 7;
  const c = inked(w, h, (g) => {
    for (let q = 0; q <= VINE_LEN; q++) {
      const sway = Math.sin((q / VINE_LEN) * Math.PI) * 2.4 * -Math.sign(a || 1) * Math.min(1, Math.abs(a) * 2);
      const x = x0 + Math.sin(a) * q + Math.cos(a) * sway;
      const y = 2 + Math.cos(a) * q - Math.sin(a) * sway;
      rect(g, "#4f8a3c", x - 1, y, 2, 2);
      rect(g, "#8cc852", x - 1, y, 1, 1);
      if (q % 21 === 10) {
        const s = (q / 21) % 2 < 1 ? -1 : 1;
        rect(g, LEAF[0], x + (s < 0 ? -6 : 1), y - 1, 5, 3);
        rect(g, LEAF[2], x + (s < 0 ? -5 : 1), y - 1, 4, 1);
      }
      if (q > VINE_LEN - 5) rect(g, "#a8d85c", x - 2, y, 5, 2);
    }
  });
  return c;
}

export function faceArt(mood) {
  const tones = ["#5f8494", "#47697a", "#86aab4", "#263c4c"];
  const [st, dk, lt, dp] = tones;
  return inked(50, 48, (g) => {
    for (const s of [-1, 1]) for (let i = 0; i < 28; i++) {
      const w = 5 + Math.round(5 * Math.sin((Math.PI * (i + 3)) / 32));
      rect(g, s < 0 ? dk : dp, 25 + s * (18 + Math.round(2 * Math.sin(i / 9))) - (w >> 1), 6 + i, w, 1);
    }
    for (let y = 0; y < 44; y++) {
      const half = y < 10 ? 10 + Math.round(7 * Math.sin((y / 10) * (Math.PI / 2))) : y < 26 ? 17 : 17 - Math.round((y - 26) * 0.22);
      rect(g, st, 25 - half, 2 + y, half * 2, 1);
      rect(g, dk, 25 + Math.round(half * 0.5), 2 + y, half - Math.round(half * 0.5), 1);
      rect(g, lt, 25 - half, 2 + y, 2, 1);
    }
    rect(g, lt, 17, 2, 14, 2);
    const shout = mood === "shout";
    for (const s of [-1, 1]) {
      const x = 25 + s * 8;
      const open = mood === "shout" || (mood === "wink" && s > 0) || mood === "stare";
      rect(g, dp, x - 5, 14, 10, 8);
      if (open) {
        rect(g, Y, x - 4, 15, 8, 6);
        rect(g, dp, x - 2, 17, 3, 3);
        rect(g, "#fff6c8", x - 3, 15, 2, 1);
      } else {
        rect(g, dk, x - 4, 14, 8, 6);
        rect(g, lt, x - 4, 19, 8, 1);
      }
      rect(g, lt, x - 6, open ? 10 : 12, 12, 2);
      rect(g, dp, x - 6, open ? 12 : 14, 12, 1);
    }
    blob(g, lt, 24, 31, 11, 6);
    blob(g, st, 26, 33, 10, 6);
    blob(g, dp, 25, 26, 5, 3);
    rect(g, lt, 22, 24, 3, 1);
    rect(g, dp, 25, 29, 1, 4);
    if (shout) {
      blob(g, dp, 25, 38, 9, 7);
      rect(g, "#e0563c", 20, 41, 10, 3);
      for (const x of [18, 29]) rect(g, "#f4ecd0", x, 33, 3, 4);
    } else if (mood === "wink") {
      rect(g, dp, 16, 35, 18, 3);
      for (const x of [18, 22, 26, 30]) rect(g, "#f4ecd0", x, 35, 2, 2);
    } else rect(g, dp, 16, 35, 18, 1);
  });
}

export function toucanArt(f) {
  return inked(24, 18, (g) => {
    const fly = f > 1;
    if (!fly) {
      rect(g, INK, 2, 9, 5, 3);
      rect(g, "#e0563c", 4, 12, 3, 2);
    }
    blob(g, "#2c2e4a", 9, 9, 5, 5);
    blob(g, "#2c2e4a", 13, 6, 4, 4);
    rect(g, "#fff4d8", 12, 6, 4, 6);
    rect(g, "#ffd34d", 12, 10, 3, 2);
    rect(g, "#4a4e78", 5, 6, 4, 4);
    rect(g, "#7fc4ff", 13, 4, 3, 3);
    rect(g, INK, 14, 5, 1, 1);
    if (f === 1) {
      rect(g, "#ff8a3d", 16, 2, 6, 2);
      rect(g, "#ffd34d", 16, 3, 5, 1);
      rect(g, "#e0563c", 16, 7, 5, 2);
    } else {
      rect(g, "#ff8a3d", 16, 4, 7, 3);
      rect(g, "#ffd34d", 16, 4, 5, 1);
      rect(g, "#c23a34", 21, 5, 2, 2);
      rect(g, "#7a3420", 16, 7, 5, 1);
    }
    if (fly) {
      for (let i = 0; i < 7; i++) rect(g, i % 3 ? "#4a4e78" : "#7fc4ff", 4 + i, f === 2 ? 1 + Math.abs(3 - i) : 9 + Math.abs(3 - i) * 0.5, 1, f === 2 ? 7 : 8 - Math.abs(3 - i));
      rect(g, INK, 1, 8, 4, 2);
    } else for (const x of [8, 11]) rect(g, "#ffb27a", x, 14, 1, 3);
  });
}

const MACAWS = [["#e8433c", "#a82a3a", "#ff8a6c", "#ffd34d", "#3a8ae0"], ["#2f86e0", "#1f5aa8", "#7cc0ff", "#ffd34d", "#ffb03c"], ["#46b04c", "#2a7a44", "#a0e070", "#ff6f61", "#3a8ae0"]];

export function macawArt(k, f) {
  const [body, dark, light, mid_, tip] = MACAWS[k];
  return inked(58, 44, (g) => {
    for (let i = 0; i < 4; i++) line(g, i % 2 ? dark : i ? tip : body, 14, 24 + i, 1, 30 + i * 2, 2);
    blob(g, dark, 27, 25, 15, 7);
    blob(g, body, 26, 24, 14, 6);
    blob(g, body, 42, 19, 7, 7);
    rect(g, light, 17, 19, 16, 1);
    blob(g, "#fff4e4", 44, 19, 4, 3);
    rect(g, INK, 44, 18, 2, 2);
    rect(g, "#ffffff", 44, 18, 1, 1);
    rect(g, "#3a3648", 48, 17, 5, 4);
    rect(g, "#5c5870", 48, 17, 4, 1);
    rect(g, "#3a3648", 51, 20, 3, 4);
    rect(g, "#3a3648", 47, 22, 3, 2);
    const lift = [-20, -9, 15, 5][f];
    const span = [16, 19, 15, 19][f];
    if (f < 2) for (let i = 0; i < 14; i++) rect(g, i > 8 ? tip : dark, 34 - i * 0.2 - span * 0.25, 22 + (lift * i) / 15, span * 0.5, 2);
    for (let i = 0; i < 20; i++) {
      const u = i / 19;
      const y = 22 + lift * u ** 1.3;
      const w = span * (1 - 0.55 * u ** 2);
      const x = 28 - 9 * u;
      const col = u < 0.4 ? body : u < 0.68 ? mid_ : tip;
      const t = Math.max(1, Math.abs(lift) / 19 + 1);
      rect(g, col, x - w / 2, y, w, t);
      rect(g, u < 0.4 ? light : col, x + w / 2 - 2, y, 2, t);
      if (i % 5 === 4) rect(g, dark, x - w / 2, y, 3, 1);
    }
    for (const x of [24, 30]) rect(g, "#5c5870", x, 31, 3, 2);
  });
}

export function doorArt(k) {
  return plain(36, 80, (g) => {
    rect(g, INK, 0, 0, 36, 80);
    rect(g, B, 1, 1, 34, 78);
    rect(g, H, 1, 1, 3, 78);
    rect(g, D, 30, 1, 5, 78);
    rect(g, P, 5, 5, 24, 70);
    rect(g, B, 6, 6, 22, 68);
    rect(g, S, 6, 73, 22, 1);
    rect(g, D, 6, 6, 22, 2);
    for (let i = 0; i <= k; i++) disc(g, P, 17 + (i - k / 2) * 5, 16, 1.6);
    disc(g, P, 17, 38, 11);
    disc(g, k % 2 ? D : H, 17, 38, 9.4);
    for (const s of [-1, 1]) rect(g, P, 17 + s * 4 - 1, 34, 3, 4);
    blob(g, P, 17, 42, 2, 1);
    rect(g, P, 13, 45, 9, 1);
    for (const y of [56, 62, 68]) rect(g, D, 9, y, 16, 2);
  });
}

export function frogArt(hit, nap = false) {
  return inked(26, 22, (g) => {
    const c = "#5da646";
    const d = "#377a45";
    blob(g, d, 13, 14 + hit, 10, 6);
    blob(g, c, 12, 13 + hit, 9, 6);
    for (const s of [-1, 1]) {
      blob(g, c, 13 + s * 5, 6 + hit, 3, 3);
      if (nap) rect(g, d, 11 + s * 5, 7, 5, 1);
      else {
        rect(g, "#fff4d8", 12 + s * 5, 5 + hit, 3, 3);
        rect(g, INK, 13 + s * 5, 6 + hit, 1, 2);
      }
      rect(g, d, 13 + s * 8 - 1, hit ? 15 : 7, 3, hit ? 6 : 5);
      disc(g, "#efc27e", 13 + s * 9, hit ? 20 : 5, 1.8);
    }
    rect(g, hit ? "#7a2f3c" : d, 8, 11 + hit, 10, hit ? 4 : 1);
    rect(g, "#a8d85c", 7, 8 + hit, 4, 1);
  });
}

export function flameArt(f) {
  const h = [12, 14, 11][f];
  return plain(10, 16, (g) => {
    for (let i = 0; i < h; i++) {
      const u = i / h;
      const w = Math.max(1, 8 * Math.sin(Math.PI * (0.2 + 0.72 * u)) * u ** 0.4);
      const x = 5 + Math.round(Math.sin(f * 2.1 + i * 0.7) * (1 - u) * 1.8);
      rect(g, "#ff8a3d", x - w / 2, 16 - h + i, w, 1);
      if (u > 0.35) rect(g, "#ffd34d", x - w / 4, 16 - h + i, Math.max(1, w / 2), 1);
      if (u > 0.7) rect(g, "#fff6c8", x - 1, 16 - h + i, 2, 1);
    }
  });
}

export function ringArt(f) {
  const w = [8, 18, 28][f];
  return plain(28, 7, (g) => {
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w - 0.5;
      const y = Math.sqrt(Math.max(0, 0.25 - u * u)) * 2 * [1, 2, 3][f];
      if (f === 2 && x % 4 > 2) continue;
      rect(g, f === 2 ? "#5fa8d8" : "#a8e4ff", 14 - w / 2 + x, 3 - y, 1, 1);
      rect(g, f === 2 ? "#5fa8d8" : "#a8e4ff", 14 - w / 2 + x, 3 + y, 1, 1);
    }
  });
}

export function gateArt() {
  return plain(26, 82, (g) => {
    rect(g, INK, 0, 0, 26, 82);
    rect(g, B, 1, 1, 24, 81);
    rect(g, H, 1, 1, 3, 81);
    rect(g, D, 20, 1, 5, 81);
    for (const y of [12, 24, 56]) {
      rect(g, P, 1, y, 24, 1);
      rect(g, S, 1, y + 1, 19, 1);
    }
    for (const s of [-1, 1]) {
      rect(g, P, 13 + s * 5 - 3, 33, 6, 6);
      rect(g, Y, 13 + s * 5 - 2, 34, 4, 4);
      rect(g, P, 13 + s * 5 - 1, 35, 2, 2);
      rect(g, S, 13 + s * 5 - 3, 30, 6, 2);
    }
    blob(g, P, 13, 43, 3, 2);
    rect(g, P, 6, 48, 14, 2);
    for (const x of [7, 16]) rect(g, "#fff0d0", x, 48, 3, 3);
    rect(g, INK, 3, 66, 20, 16);
    rect(g, "#2c2038", 4, 67, 18, 15);
    rect(g, S, 3, 64, 20, 2);
    rect(g, D, 1, 66, 2, 16);
  });
}

export function rootArt() {
  const bark = ["#9a7658", "#c29c74", "#6a4e40", "#4a363a"];
  const arch = (g, x0, x1, high, wide) => {
    const mid_ = (x0 + x1) / 2;
    const half = (x1 - x0) / 2;
    for (let x = x0; x <= x1; x++) {
      const u = (x - mid_) / half;
      const top = Math.round(15 - high * Math.sqrt(1 - Math.abs(u) ** 2.4));
      const inner = Math.abs(x - mid_) < half - wide ? 15 - (high - wide + 1) * Math.sqrt(1 - ((x - mid_) / (half - wide)) ** 2) : 15;
      const low = Math.max(top + 1, Math.round(inner));
      rect(g, bark[0], x, top, 1, low - top);
      rect(g, bark[1], x, top, 1, u < 0.25 ? 2 : 1);
      if (low - top > 3) rect(g, bark[2], x, low - 2, 1, 2);
      if (u > 0.55) rect(g, bark[2], x, top + 2, 1, Math.max(0, low - top - 2));
    }
  };
  return inked(42, 17, (g) => {
    arch(g, 24, 40, 8, 5);
    arch(g, 2, 29, 14, 6);
    rect(g, bark[3], 10, 6, 5, 1);
    rect(g, bark[3], 19, 4, 4, 1);
    rect(g, LEAF[0], 9, 1, 13, 3);
    rect(g, LEAF[2], 10, 1, 9, 1);
    for (const [x, h] of [[10, 3], [14, 2], [19, 4]]) rect(g, LEAF[1], x, 4, 2, h);
  });
}

const SHARD = ["#7d9fae", "#527283", "#b4d0d6", "#37505f"];

export function shardArt(up) {
  const slab = (g, x0, x1, y0, y1, stone) => {
    for (let x = x0; x <= x1; x++) {
      const y = Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
      rect(g, stone, x, y, 1, 16 - y);
      rect(g, "#5da646", x, y + 2, 1, 1);
      rect(g, "#a6d85a", x, y + 1, 1, 1);
      rect(g, "#e9f6a8", x, y, 1, 1);
    }
  };
  return inked(36, 17, (g) => {
    const top = up ? 2 : 9;
    slab(g, 18, 34, top + 3, 14, SHARD[1]);
    slab(g, 1, 17, 14, top, SHARD[0]);
    rect(g, SHARD[2], 16, top + 3, 2, 15 - top);
    rect(g, SHARD[3], 18, top + 3, 1, 15 - top);
    for (let i = 0; i < 4; i++) rect(g, SHARD[3], 9 + (i % 2), 12 + i, 1, 1);
    g.clearRect(0, 16, 36, 1);
  });
}

export function stumpArt() {
  return inked(36, 16, (g) => {
    const [stone, dark, light, deep] = ["#a08aa4", "#7a6686", "#ccb8c8", "#54446a"];
    rect(g, stone, 7, 1, 26, 13);
    rect(g, light, 7, 1, 26, 2);
    rect(g, dark, 7, 10, 26, 4);
    for (const y of [5, 8]) rect(g, dark, 13, y, 20, 1);
    rect(g, deep, 30, 1, 1, 13);
    rect(g, light, 31, 1, 2, 9);
    rect(g, dark, 31, 10, 2, 4);
    blob(g, light, 7, 7, 5, 6);
    blob(g, stone, 7, 7, 4, 5);
    blob(g, dark, 7, 7, 1, 2);
    rect(g, "#9a9a3c", 16, 1, 11, 2);
    rect(g, "#e6c84c", 17, 1, 8, 1);
    rect(g, "#9a9a3c", 19, 3, 2, 2);
    rect(g, "#9a9a3c", 24, 3, 2, 3);
  });
}

export function boulderArt(k) {
  const r = [5, 8, 12][k];
  return inked(r * 2 + 4, r * 2 + 2, (g) => {
    const tones = ["#55788a", "#3a5868", "#86aab4"];
    for (let y = -r; y <= r; y++) for (let x = -r - 1; x <= r + 1; x++) {
      const a = Math.atan2(y, x);
      const lump = r * (0.95 + 0.05 * Math.cos(a * 3 + k * 2) + 0.03 * Math.cos(a * 7 + k));
      if (Math.hypot(x * 0.94, y) > lump) continue;
      rect(g, x + y * 1.2 < -r * 0.7 ? tones[2] : x + y > r * 0.5 ? tones[1] : tones[0], r + 2 + x, r + 1 + y, 1, 1);
    }
    rect(g, tones[1], r, r - 1, 3, 1);
  });
}

export function plateArt(down) {
  return plain(50, 12, (g) => {
    const y = down ? 6 : 0;
    rect(g, INK, 0, y, 50, 12 - y);
    rect(g, down ? Y : B, 1, y + 1, 48, 10 - y);
    rect(g, down ? "#fff6c8" : S, 1, y + 1, 48, 2);
    rect(g, D, 1, 10, 48, 1);
    for (let x = 5; x < 46; x += 8) rect(g, P, x, y + 4, 4, down ? 1 : 3);
  });
}

export function coverArt() {
  return inked(84, 42, (g) => {
    for (const [x, y, rx, ry, c] of [[42, 28, 36, 12, 1], [20, 27, 17, 10, 0], [62, 27, 18, 10, 0], [41, 18, 24, 11, 0], [30, 15, 14, 7, 0], [52, 13, 13, 7, 0]]) blob(g, LEAF[c], x, y, rx, ry);
    for (const [x, y, w] of [[8, 20, 12], [24, 9, 14], [47, 8, 12], [62, 19, 13], [33, 19, 16], [14, 30, 10], [54, 30, 12]]) {
      rect(g, LEAF[2], x, y, w, 1);
      rect(g, LEAF[2], x + 2, y - 1, w - 5, 1);
      rect(g, LEAF[1], x + 2, y + 4, w, 1);
    }
    for (const [x, len] of [[8, 5], [18, 8], [31, 4], [47, 6], [60, 9], [74, 5]]) rect(g, LEAF[1], x, 36, 2, Math.min(5, len));
    for (const [x, y] of [[36, 6], [66, 23], [17, 23]]) {
      rect(g, "#ff9ab0", x - 2, y, 5, 1);
      rect(g, "#ff9ab0", x, y - 2, 1, 5);
      rect(g, "#ffd34d", x, y, 1, 1);
    }
  });
}

export function snoreArt(f) {
  const r = [2.5, 4.5, 7][f];
  return plain(16, 16, (g) => {
    disc(g, "#dff4ff", 8, 8, r);
    disc(g, "#a4d4ec", 8, 8, r - 1);
    rect(g, "#ffffff", 8 - r * 0.5, 8 - r * 0.5, Math.max(1, r / 3), 1);
  });
}

export function beamArt() {
  return plain(120, 132, (g) => {
    for (let y = 0; y < 132; y++) for (let x = 0; x < 120; x++) {
      const u = x + y * 0.55 - 74;
      const wide = 16 + y * 0.12;
      if (u < 0 || u > wide) continue;
      const rim = u < 4 || u > wide - 4;
      if (rim ? (x + y) % 4 || y % 2 : (x + y) % 2) continue;
      rect(g, "#ffe9a8", x, y, 1, 1);
    }
  });
}

export function lilyArt() {
  return inked(30, 14, (g) => {
    blob(g, LEAF[1], 15, 9, 13, 3);
    blob(g, LEAF[0], 14, 8, 13, 2);
    rect(g, LEAF[2], 5, 7, 12, 1);
    for (const [x, y] of [[17, 4], [21, 4], [19, 2], [19, 5]]) blob(g, "#ffb8d8", x, y, 2, 1);
    rect(g, "#ffd34d", 18, 4, 2, 1);
    for (const x of [3, 9, 24]) rect(g, LEAF[1], x, 11, 2, 2);
  });
}

export function muralArt(lit) {
  const ink_ = lit ? "#ffd98a" : "#33507a";
  const hot = lit ? "#ff9a5c" : "#33507a";
  return plain(126, 50, (g) => {
    const dog = (x, y, flip) => {
      const p = ["...........x..", "..........xxx.", ".x........xxxx", "x.xxxxxxxxxx..", "..xxxxxxxxx...", "..xxxxxxxxx...", "..x.x....x.x..", ".x..x...x..x.."];
      stamp(g, p, { x: ink_ }, x, y, flip);
    };
    for (const [i, x] of [2, 17, 32, 47, 62, 77, 92, 107].entries()) dog(x, 34 + (i % 2) * 2, false);
    disc(g, hot, 63, 17, 15);
    disc(g, lit ? "#7a3c4c" : "#1f3354", 63, 17, 13);
    for (const s of [-1, 1]) {
      disc(g, hot, 63 + s * 5, 14, 2.4);
      rect(g, hot, 63 + s * 11 - 1, 12, 3, 9);
    }
    rect(g, hot, 61, 18, 4, 2);
    rect(g, hot, 57, 23, 12, 1);
    rect(g, hot, 56, 22, 1, 1);
    rect(g, hot, 69, 22, 1, 1);
    for (const [x, y] of [[6, 14], [28, 8], [88, 8], [110, 14]]) {
      rect(g, ink_, x, y, 10, 2);
      for (const dx of [-1, 9]) for (const dy of [-1, 1]) rect(g, ink_, x + dx, y + dy, 2, 2);
    }
    rect(g, ink_, 1, 46, 124, 1);
    for (let x = 4; x < 122; x += 10) rect(g, ink_, x, 48, 5, 1);
  });
}

export function clumpArt() {
  return inked(44, 24, (g) => {
    for (const [x, y, rx, ry, c] of [[22, 13, 19, 8, 1], [12, 11, 10, 6, 0], [31, 11, 11, 7, 0], [21, 8, 12, 6, 0]]) blob(g, LEAF[c], x, y, rx, ry);
    for (const [x, y, w] of [[7, 7, 8], [17, 3, 9], [28, 6, 9], [14, 12, 8]]) rect(g, LEAF[2], x, y, w, 1);
    for (const x of [8, 17, 27, 35]) rect(g, LEAF[1], x, 19, 2, 3);
  });
}

export function brickArt(k) {
  return plain(24, 18, (g) => {
    rect(g, INK, 0, 0, 24, 18);
    rect(g, k ? "#456678" : "#55788a", 1, 1, 22, 16);
    rect(g, "#e9f6a8", 1, 1, 22, 2);
    rect(g, "#a6d85a", 1, 3, 22, 2);
    for (let x = 1; x < 22; x += 3) rect(g, "#5da646", x + k, 5, 2, 1);
    rect(g, "#2b4356", 1, 14, 22, 3);
    rect(g, "#7199a6", 1, 7, 1, 7);
    line(g, "#2b4356", k ? 7 : 15, 7, k ? 11 : 12, 14);
  });
}


const SHROOMS = [["#3fc4d4", "#b4fbff", "#8fb8d8"], ["#e070c0", "#ffc4ec", "#c8a4d8"], ["#5a8cff", "#c0d8ff", "#90a8d8"]];
const ASLEEP = ["#2b4a72", "#3d638c", "#2f4d74"];

export function shroom(g, x, y, k, c, lit) {
  const [cap, shine, stem] = lit ? SHROOMS[c] : ASLEEP;
  const at = (v) => Math.round(v * k);
  if (lit) for (const [r, tone] of [[34, "#1c3154"], [25, "#22406a"], [16, "#2c5480"]]) blob(g, tone, x, y - at(13), Math.round(r * k * 0.8), Math.round(r * k * 0.62));
  rect(g, stem, x - at(2), y - at(12), at(4), at(12));
  blob(g, cap, x, y - at(13), at(10), at(5));
  rect(g, shine, x - at(7), y - at(17), at(9), Math.max(1, at(2)));
  rect(g, stem, x - at(9), y - at(10), at(18), 1);
  for (const dx of [-5, 1, 6]) rect(g, lit ? "#ffffff" : shine, x + at(dx), y - at(14), Math.max(1, at(2)), Math.max(1, at(1)));
}

export function shroomArt(k, c) {
  const w = Math.round(30 * k) * 2;
  const up = Math.round(36 * k);
  return plain(w, up, (g) => shroom(g, w / 2, up, k, c, true));
}

export function dropArt() {
  return plain(3, 6, (g) => {
    rect(g, "#a8e4ff", 1, 0, 1, 2);
    rect(g, "#a8e4ff", 0, 2, 3, 3);
    rect(g, "#ffffff", 0, 3, 1, 1);
    rect(g, "#5fa8d8", 1, 5, 1, 1);
  });
}

export function sprigArt(k) {
  return inked(16, 12, (g) => {
    blob(g, LEAF[k ? 1 : 0], 8, 6, 6, 4);
    rect(g, LEAF[2], 4, 3, 6, 1);
    rect(g, LEAF[1], 6, 8, 6, 1);
    if (k) {
      rect(g, "#ff9ab0", 10, 4, 3, 1);
      rect(g, "#ff9ab0", 11, 3, 1, 3);
    }
  });
}
