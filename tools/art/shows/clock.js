import { BAYER, INK, canvas, disc, edge, hash, inked, line, mix, outlineBox, plain, rect, stamp, wedge } from "../core.js";
import { THEMES } from "../themes.js";
import { wrap } from "../scene.js";
import { PITCH } from "../tune.js";

const BRASS = ["#d69a3a", "#96602a", "#ffdc84", "#6a4224"];
const COPPER = ["#c4683e", "#86402e", "#f4a272", "#5c2c28"];
const IRON = ["#5c6a80", "#3c475c", "#96a6b8", "#2a3246"];
const TEAL = ["#2c686a", "#1e4a50", "#54a098", "#153840"];
const IVORY = ["#f2e4c4", "#c8b08a", "#fffaea"];
const RED = ["#d8483a", "#962c30", "#ff8a64"];
const STEAM = ["#e8f0ec", "#b8ccc8", "#ffffff"];
const TAU = Math.PI * 2;
const EMPTY = { cases: [], bells: [], clocks: [], keys: [], presses: [], joints: [], dings: [], cog: null };
const partsOf = (L) => L.clock || EMPTY;

function wheel({ R, T, S, m = 4, band = 0, hub = 0, open = 0, tones = BRASS, bolts = 0 }, turn) {
  const tip = m * 0.75;
  const root = m * 0.8;
  const W = Math.ceil((R + tip) * 2) + 4;
  const c = canvas(W, W);
  const g = c.getContext("2d");
  const o = W / 2;
  const rim = band || Math.max(4, Math.round(R * 0.16));
  const boss = hub || Math.max(4, Math.round(R * 0.2));
  const arm = Math.max(2, R * 0.055);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const px = x + 0.5 - o;
    const py = y + 0.5 - o;
    const d = Math.hypot(px, py);
    if (d > R + tip) continue;
    const a = Math.atan2(py, px) / TAU + 2 - turn / T;
    const lit = -(px * 0.6 + py * 0.8) / (d || 1);
    const inner = R - root - rim;
    let col = null;
    if (d > R - root) {
      const u = Math.abs(((a * T) % 1) - 0.5) * 2;
      const wide = 0.62 - ((d - R + root) / (tip + root)) * 0.26;
      if (u < wide) col = lit > 0.35 ? tones[2] : lit < -0.45 ? tones[1] : tones[0];
    } else if (d > inner) {
      const e = d - inner;
      col = e > rim - 1.6 ? (lit > 0.1 ? tones[2] : tones[0]) : e < 1.7 ? (lit > 0.1 ? tones[1] : tones[2]) : e < 3 ? tones[1] : tones[0];
      if (lit < -0.55 && e > rim - 1.6) col = tones[1];
      if (bolts) {
        const v = (((a * bolts) % 1) - 0.5) * (TAU / bolts) * d;
        if (Math.hypot(v, e - rim * 0.52) < Math.max(1.1, rim * 0.16)) col = tones[3];
      }
    } else if (open) col = null;
    else if (d < boss) {
      col = d > boss - 1.7 ? (lit > 0 ? tones[2] : tones[1]) : tones[0];
      if (d < boss * 0.42) col = d > boss * 0.42 - 1.4 ? tones[3] : INK;
    } else {
      const v = (((a * S) % 1) - 0.5) * (TAU / S) * d;
      const flare = arm + (d - boss < 5 ? (5 - (d - boss)) * 0.45 : 0) + (inner - d < 5 ? (5 - (inner - d)) * 0.45 : 0);
      if (Math.abs(v) < flare) {
        const side = v * (Math.cos(Math.atan2(py, px)) * 0.8 - Math.sin(Math.atan2(py, px)) * 0.6);
        col = arm > 2.4 && Math.abs(v) > flare - 1.4 ? (side > 0 ? tones[1] : tones[2]) : tones[0];
      }
    }
    if (col) rect(g, col, x, y, 1, 1);
  }
  return edge(c);
}

const HERO = { R: 72, T: 36, S: 12, band: 13, hub: 15, bolts: 36 };
const RING = { R: 96, T: 48, S: 1, band: 15, open: 1, bolts: 48 };

function cleat() {
  return inked(20, 11, (g) => {
    rect(g, BRASS[2], 1, 1, 18, 2);
    rect(g, BRASS[0], 1, 3, 18, 2);
    rect(g, BRASS[1], 1, 5, 18, 1);
    wedge(g, IRON[0], 10, 6, 14, 6, 4);
    rect(g, IRON[2], 4, 6, 2, 1);
  });
}

function claw() {
  return inked(20, 12, (g) => {
    rect(g, IRON[0], 7, 1, 6, 5);
    rect(g, IRON[2], 7, 1, 2, 5);
    rect(g, BRASS[0], 1, 6, 18, 3);
    rect(g, BRASS[2], 1, 6, 18, 1);
    rect(g, BRASS[1], 1, 8, 18, 1);
    for (const x of [1, 17]) rect(g, BRASS[1], x, 9, 2, 2);
  });
}

function key(turn) {
  return inked(54, 54, (g) => {
    for (let y = 0; y < 54; y++) for (let x = 0; x < 54; x++) {
      const px = x + 0.5 - 27;
      const py = y + 0.5 - 27;
      const u = px * Math.cos(turn) + py * Math.sin(turn);
      const v = -px * Math.sin(turn) + py * Math.cos(turn);
      const w = Math.hypot((Math.abs(u) - 14) / 11.5, v / 9.5);
      const hole = Math.hypot((Math.abs(u) - 15.5) / 5.4, v / 4.2);
      const boss = Math.hypot(px, py);
      if (boss < 7) rect(g, boss < 2.6 ? INK : boss > 5.4 ? (px + py < 0 ? BRASS[2] : BRASS[1]) : BRASS[0], x, y, 1, 1);
      else if (w < 1 && hole > 1) rect(g, w > 0.84 ? (px + py < -4 ? BRASS[2] : px + py > 8 ? BRASS[1] : BRASS[0]) : hole < 1.35 ? BRASS[1] : BRASS[0], x, y, 1, 1);
    }
  });
}

function lamp(on) {
  return inked(18, 18, (g) => {
    rect(g, IRON[0], 8, 1, 2, 3);
    wedge(g, TEAL[0], 9, 4, 6, 16, 6);
    rect(g, TEAL[2], 6, 4, 2, 2);
    rect(g, TEAL[2], 3, 8, 3, 1);
    rect(g, TEAL[1], 1, 9, 16, 1);
    if (!on) {
      disc(g, "#33484c", 9, 11, 4, 4);
      return;
    }
    disc(g, "#ffc85a", 9, 11.5, 5, 5);
    disc(g, "#fff6d0", 9, 11, 3, 3);
  });
}

function pool() {
  return plain(56, 64, (g) => {
    for (let y = 0; y < 64; y++) {
      const half = 6 + y * 0.34;
      for (let x = 0; x < 56; x++) {
        const u = Math.abs(x + 0.5 - 28) / half;
        if (u > 1) continue;
        if (u < 0.5 ? (x + y) % 2 === 0 : x % 2 === 0 && (y + x / 2) % 2 === 0) rect(g, "#d8b468", x, y, 1, 1);
      }
    }
  });
}

function ivory(c, lit) {
  const t = lit ? [PITCH[c][0], PITCH[c][1], PITCH[c][2]] : [IVORY[0], IVORY[1], IVORY[2]];
  return plain(10, 14, (g) => {
    outlineBox(g, 0, 0, 10, 14, t[0], INK);
    rect(g, t[2], 1, 1, 8, 2);
    rect(g, t[1], 8, 3, 1, 9);
    rect(g, t[1], 1, 11, 8, 2);
    rect(g, lit ? "#ffffff" : PITCH[c][0], 3, 5, 4, 4);
  });
}

function chime(c, lit) {
  const t = lit ? ["#fff0b0", PITCH[c][0], "#ffffff"] : [BRASS[0], BRASS[1], BRASS[2]];
  return plain(10, 14, (g) => {
    outlineBox(g, 0, 0, 10, 5, lit ? PITCH[c][0] : BRASS[0], INK);
    rect(g, lit ? "#ffffff" : BRASS[2], 1, 1, 8, 2);
    rect(g, INK, 1, 5, 8, 9);
    rect(g, t[0], 2, 5, 6, 9);
    rect(g, t[2], 3, 5, 1, 9);
    rect(g, t[1], 6, 5, 2, 9);
    rect(g, PITCH[c][0], 2, 8, 6, 3);
  });
}

function ebony(c, lit) {
  const t = lit ? [PITCH[c][1], PITCH[c][0], "#ffffff"] : ["#34405a", "#222b44", "#6c7c9c"];
  return plain(10, 14, (g) => {
    outlineBox(g, 0, 0, 10, 14, t[0], INK);
    rect(g, t[2], 1, 1, 8, 1);
    rect(g, t[1], 1, 10, 8, 3);
    rect(g, t[1], 8, 2, 1, 9);
    rect(g, lit ? "#ffffff" : PITCH[c][0], 3, 4, 4, 4);
  });
}

function sharp(c, lit) {
  return plain(10, 14, (g) => {
    outlineBox(g, 0, 0, 10, 5, lit ? PITCH[c][0] : COPPER[0], INK);
    rect(g, lit ? "#ffffff" : COPPER[2], 1, 1, 8, 2);
    rect(g, INK, 1, 5, 8, 9);
    rect(g, lit ? "#ffe0c8" : COPPER[0], 2, 5, 6, 9);
    rect(g, lit ? "#ffffff" : COPPER[2], 3, 5, 1, 9);
    rect(g, lit ? PITCH[c][0] : COPPER[1], 6, 5, 2, 9);
    rect(g, PITCH[c][0], 2, 8, 6, 3);
  });
}

function ding(f) {
  return inked(18, 16, (g) => {
    const x = 9 + f * 2;
    rect(g, BRASS[1], 8 + f, 1, 2, 2);
    wedge(g, BRASS[0], x - f, 3, 4, 8, 6);
    rect(g, BRASS[0], x - 5, 8, 10, 3);
    rect(g, BRASS[2], x - 3 - f, 4, 2, 6);
    rect(g, BRASS[1], x + 2, 5, 2, 6);
    rect(g, BRASS[2], x - 5, 10, 10, 1);
    disc(g, IRON[0], x + f * 2, 13, 2);
  });
}

function plate() {
  return plain(12, 7, (g) => {
    outlineBox(g, 0, 0, 12, 7, IRON[0], INK);
    rect(g, IRON[2], 1, 1, 10, 2);
    rect(g, IRON[1], 1, 5, 10, 1);
    rect(g, INK, 2, 3, 1, 1);
    rect(g, INK, 9, 3, 1, 1);
  });
}

function hammer() {
  return inked(30, 28, (g) => {
    rect(g, IRON[1], 8, 1, 14, 5);
    rect(g, IRON[0], 8, 1, 10, 4);
    rect(g, IRON[2], 8, 1, 14, 1);
    rect(g, IRON[0], 3, 6, 24, 14);
    rect(g, IRON[2], 3, 6, 24, 2);
    rect(g, IRON[2], 3, 6, 2, 14);
    rect(g, IRON[1], 24, 8, 3, 12);
    rect(g, IRON[1], 5, 18, 22, 2);
    rect(g, INK, 1, 20, 28, 1);
    rect(g, COPPER[0], 1, 21, 28, 6);
    rect(g, COPPER[2], 1, 21, 28, 2);
    rect(g, COPPER[1], 1, 25, 28, 2);
    disc(g, INK, 15, 13, 5.4);
    disc(g, BRASS[0], 15, 13, 4.2);
    disc(g, BRASS[2], 14, 12, 2.2);
  });
}

function rod(w, h, t, every) {
  return plain(w, h, (g) => {
    rect(g, INK, 0, 0, w, h);
    rect(g, t[0], 1, 0, w - 2, h);
    rect(g, t[2], 2, 0, Math.max(1, Math.round(w * 0.2)), h);
    rect(g, t[1], w - 1 - Math.max(1, Math.round(w * 0.25)), 0, Math.max(1, Math.round(w * 0.25)), h);
    if (every) for (let y = 0; y < h; y += every) {
      rect(g, INK, 0, y, w, 1);
      rect(g, t[2], 1, y + 1, w - 2, 1);
    }
  });
}

function rack() {
  return plain(14, 64, (g) => {
    rect(g, INK, 0, 0, 10, 64);
    rect(g, IRON[0], 1, 0, 8, 64);
    rect(g, IRON[2], 2, 0, 2, 64);
    rect(g, IRON[1], 7, 0, 2, 64);
    for (let y = 0; y < 64; y += 8) {
      rect(g, INK, 9, y, 5, 6);
      rect(g, BRASS[0], 9, y + 1, 4, 4);
      rect(g, BRASS[2], 9, y + 1, 4, 1);
    }
  });
}

function chain() {
  return plain(6, 64, (g) => {
    for (let y = 0; y < 64; y += 8) {
      rect(g, INK, 0, y, 6, 5);
      rect(g, IRON[2], 1, y + 1, 4, 3);
      rect(g, INK, 2, y + 2, 2, 1);
      rect(g, INK, 1, y + 5, 4, 3);
      rect(g, IRON[0], 2, y + 4, 2, 4);
    }
  });
}

function hook() {
  return inked(22, 18, (g) => {
    rect(g, BRASS[0], 7, 1, 8, 7);
    rect(g, BRASS[2], 7, 1, 8, 2);
    rect(g, BRASS[1], 13, 3, 2, 5);
    rect(g, INK, 10, 4, 2, 2);
    rect(g, IRON[0], 10, 8, 3, 4);
    rect(g, IRON[0], 2, 12, 18, 3);
    rect(g, IRON[2], 2, 12, 18, 1);
    for (const x of [2, 18]) rect(g, IRON[1], x, 15, 2, 2);
  });
}

function boiler() {
  return inked(22, 22, (g) => {
    rect(g, COPPER[0], 2, 4, 18, 14);
    rect(g, COPPER[2], 4, 4, 3, 14);
    rect(g, COPPER[1], 15, 4, 5, 14);
    rect(g, BRASS[0], 1, 9, 20, 3);
    rect(g, BRASS[2], 1, 9, 20, 1);
    for (const x of [3, 8, 13, 18]) rect(g, BRASS[3], x, 10, 1, 1);
    rect(g, IRON[1], 4, 18, 4, 3);
    rect(g, IRON[1], 14, 18, 4, 3);
    rect(g, COPPER[1], 1, 4, 20, 1);
  });
}

function lid() {
  return inked(24, 8, (g) => {
    rect(g, IRON[2], 10, 1, 4, 2);
    rect(g, BRASS[2], 3, 3, 18, 1);
    rect(g, BRASS[2], 1, 4, 22, 1);
    rect(g, BRASS[0], 1, 5, 22, 1);
    rect(g, BRASS[1], 1, 6, 22, 1);
  });
}

function puff(f) {
  const r = [5, 7, 8.5, 9][f];
  return plain(22, 22, (g) => {
    const spots = [[11, 11, 1], [7, 13, 0.72], [15, 12, 0.7], [10, 7, 0.66]];
    for (const [x, y, k] of spots) disc(g, STEAM[1], x, y + 1, r * k);
    for (const [x, y, k] of spots) disc(g, STEAM[0], x - 0.6, y - 0.4, r * k * 0.86);
    disc(g, STEAM[2], 9, 7, r * 0.34);
    if (f < 2) return;
    const d = g.getImageData(0, 0, 22, 22).data;
    for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) if (d[(y * 22 + x) * 4 + 3] && BAYER[(y % 4) * 4 + (x % 4)] < (f === 2 ? 5 : 11)) g.clearRect(x, y, 1, 1);
  });
}

function vent() {
  return inked(30, 8, (g) => {
    rect(g, IRON[0], 1, 1, 28, 6);
    rect(g, IRON[2], 1, 1, 28, 1);
    rect(g, IRON[1], 1, 5, 28, 2);
    for (let x = 4; x < 26; x += 5) rect(g, INK, x, 3, 3, 2);
  });
}

function screws(h) {
  const H = h * 8;
  return inked(18, H, (g) => {
    const n = h - 1;
    for (let k = 0; k < n; k++) {
      const y = 1 + Math.round((k * (H - 2)) / n);
      const e = 1 + Math.round(((k + 1) * (H - 2)) / n);
      rect(g, "#a86c40", 1, y, 16, e - y);
      rect(g, "#dca068", 1, y, 16, 1);
      rect(g, "#d08c54", 2, y + 2, 14, e - y - 4);
      rect(g, INK, 1, e - 1, 16, 1);
      const c = Math.round((y + e) / 2);
      if (k % 2) {
        rect(g, IRON[2], 5, c - 3, 8, 3);
        rect(g, IRON[0], 7, c, 4, 4);
        rect(g, INK, 6, c - 2, 6, 1);
      } else {
        disc(g, INK, 9, c, 4.6);
        disc(g, IRON[2], 9, c, 3.8);
        disc(g, INK, 9, c, 1.6);
      }
    }
  });
}

function hatch() {
  return inked(18, 26, (g) => {
    rect(g, IRON[1], 1, 1, 16, 24);
    rect(g, IRON[0], 1, 1, 14, 22);
    rect(g, IRON[2], 1, 1, 16, 1);
    disc(g, INK, 9, 13, 7.6, 8.6);
    disc(g, "#ff8a3a", 9, 13, 6.4, 7.4);
    disc(g, "#ffd86a", 9, 15, 4.4, 4.6);
    for (const y of [9, 13, 17]) rect(g, INK, 2, y, 14, 2);
    for (const [x, y] of [[2, 3], [14, 3], [2, 22], [14, 22]]) rect(g, BRASS[2], x, y, 2, 2);
  });
}

function bricks() {
  return inked(18, 42, (g) => {
    rect(g, "#5c3430", 1, 1, 16, 40);
    for (let r = 0; r < 8; r++) for (let k = -1; k < 2; k++) {
      const x = Math.max(1, k * 10 + (r % 2 ? 6 : 1));
      const e = Math.min(17, k * 10 + (r % 2 ? 6 : 1) + 9);
      if (e <= x) continue;
      rect(g, hash(r * 5 + k) % 3 ? "#a85a44" : "#8e4a3e", x, 1 + r * 5, e - x, 4);
      rect(g, "#cc7a5c", x, 1 + r * 5, e - x, 1);
    }
  });
}

function alarm(g, x, y, t) {
  disc(g, INK, x - 3.5, y - 6, 3);
  disc(g, INK, x + 3.5, y - 6, 3);
  disc(g, BRASS[2], x - 3.5, y - 6, 2);
  disc(g, BRASS[0], x + 3.5, y - 6, 2);
  disc(g, INK, x, y, 7);
  disc(g, t[0], x, y, 6);
  disc(g, t[2], x - 1, y - 1, 4.8);
  disc(g, t[0], x, y, 4.6);
  disc(g, IVORY[2], x, y, 3.9);
  rect(g, INK, x - 1, y - 3, 1, 3);
  rect(g, INK, x - 1, y - 1, 3, 1);
  rect(g, INK, x - 5, y + 6, 2, 2);
  rect(g, INK, x + 3, y + 6, 2, 2);
}

function alarms(h) {
  const n = h === 3 ? 2 : 3;
  const H = n * 14 + 4;
  return plain(18, H, (g) => {
    for (let i = n - 1; i >= 0; i--) alarm(g, 9 + (i % 2 ? 1 : -1), H - 8 - i * 14 - (n > 2 ? 0 : 0), [RED, TEAL, COPPER][i % 3]);
  });
}

function bit(kind, i) {
  if (kind === "bricks") return inked(12, 12, (g) => {
    const [w, h] = [[8, 5], [6, 5], [5, 4], [4, 3]][i];
    rect(g, "#a85a44", 2, 3, w, h);
    rect(g, "#cc7a5c", 2, 3, w, 1);
    rect(g, "#5c3430", 2, 2 + h, w, 1);
  });
  return inked(12, 12, (g) => {
    if (i === 0) {
      disc(g, BRASS[0], 6, 6, 4.2);
      disc(g, BRASS[2], 5, 5, 2);
      disc(g, INK, 6, 6, 1.4);
      for (const [x, y] of [[5, 1], [5, 10], [1, 5], [10, 5]]) rect(g, BRASS[1], x, y, 2, 1);
    } else if (i === 1) {
      rect(g, IRON[2], 2, 2, 7, 3);
      rect(g, IRON[0], 4, 5, 3, 5);
      rect(g, IRON[1], 4, 6, 3, 1);
      rect(g, IRON[1], 4, 8, 3, 1);
    } else if (i === 2) {
      for (let k = 0; k < 4; k++) rect(g, k % 2 ? IRON[0] : IRON[2], 2 + (k % 2), 1 + k * 2, 7, 1);
      rect(g, IRON[0], 9, 2, 1, 6);
      rect(g, IRON[0], 2, 3, 1, 6);
    } else {
      line(g, COPPER[0], 2, 8, 8, 2, 2);
      line(g, COPPER[2], 2, 8, 8, 2, 1);
    }
  });
}

function face(f) {
  return inked(92, 92, (g) => {
    rect(g, IRON[1], 8, 1, 18, 10);
    rect(g, IRON[0], 9, 1, 8, 10);
    rect(g, IRON[2], 6, 1, 22, 2);
    disc(g, IRON[3], 46, 50, 41);
    disc(g, IRON[1], 45, 49, 40);
    disc(g, IRON[0], 43, 47, 36);
    disc(g, IRON[1], 46, 51, 33);
    for (let k = 0; k < 16; k++) disc(g, k > 6 && k < 13 ? IRON[2] : IRON[3], 45 + Math.cos((k / 16) * TAU) * 36.5, 49 + Math.sin((k / 16) * TAU) * 36.5, 1.8);
    for (const x of [28, 62]) {
      disc(g, INK, x, 41, 14);
      disc(g, BRASS[1], x, 41, 13);
      disc(g, BRASS[0], x - 0.5, 40.5, 12);
      disc(g, INK, x, 41, 10.4);
      disc(g, f === 2 ? "#a8a08c" : IVORY[0], x, 41, 9.6);
      if (f === 2) continue;
      for (let y = -9; y < 9; y++) for (let q = -9; q < 9; q++) {
        const d = Math.hypot(q + 0.5, y + 0.5);
        const a = Math.atan2(y + 0.5, q + 0.5);
        if (d > 6.6 && d < 9.4 && a > -0.9 && a < 0.9) rect(g, RED[0], x + q, 41 + y, 1, 1);
      }
    }
    if (f === 2) {
      for (const x of [28, 62]) {
        rect(g, IRON[0], x - 11, 29, 22, 13);
        rect(g, IRON[2], x - 11, 41, 22, 1);
        rect(g, INK, x - 10, 42, 20, 1);
      }
      rect(g, INK, 32, 66, 28, 2);
      rect(g, INK, 30, 68, 3, 3);
      rect(g, INK, 59, 68, 3, 3);
      return;
    }
    const tall = f ? 17 : 10;
    const top = f ? 60 : 63;
    rect(g, INK, 24, top, 44, tall + 2);
    rect(g, INK, 26, top - 1, 40, tall + 4);
    rect(g, "#ff7a2e", 26, top + 1, 40, tall);
    rect(g, "#ffd05a", 28, top + Math.ceil(tall / 2) + 1, 36, Math.floor(tall / 2));
    for (let x = 30; x < 64; x += 7) rect(g, INK, x, top, 2, tall + 2);
  });
}

function pupil() {
  return plain(16, 5, (g) => {
    rect(g, INK, 1, 1, 14, 3);
    disc(g, INK, 4, 2.5, 3, 2.5);
    rect(g, RED[0], 6, 2, 8, 1);
  });
}

function spring(f) {
  const H = f ? 13 : 22;
  return inked(16, H + 2, (g) => {
    const n = 5;
    for (let k = 0; k < n; k++) {
      const y = 1 + Math.round((k * (H - 3)) / (n - 1));
      rect(g, IRON[2], 2, y, 12, 1);
      rect(g, IRON[0], 2, y + 1, 12, 1);
      if (k < n - 1) line(g, IRON[1], 2, y + 1, 12, y + Math.round((H - 3) / (n - 1)), 2);
    }
  });
}

function whistle(on) {
  return inked(26, on ? 46 : 42, (g) => {
    const y = on ? 0 : 0;
    const s = on ? 4 : 0;
    rect(g, BRASS[0], 8, y + 6, 10, 16 + s);
    rect(g, BRASS[2], 9, y + 6, 3, 16 + s);
    rect(g, BRASS[1], 15, y + 6, 3, 16 + s);
    wedge(g, BRASS[0], 13, y + 1, 4, 10, 5);
    rect(g, BRASS[2], 11, y + 2, 2, 2);
    rect(g, INK, 7, y + 15 + s, 12, on ? 5 : 3);
    rect(g, COPPER[0], 6, y + 22 + s, 14, 5);
    rect(g, COPPER[2], 6, y + 22 + s, 14, 1);
    rect(g, IRON[0], 10, y + 27 + s, 6, 14);
    rect(g, IRON[2], 11, y + 27 + s, 1, 14);
    rect(g, RED[0], 17, y + 30 + s, 7, 3);
    rect(g, RED[2], 17, y + 30 + s, 7, 1);
  });
}

function bell(f) {
  const lean = f * 5;
  return inked(38, 34, (g) => {
    for (let y = 0; y < 27; y++) {
      const k = y / 26;
      const half = y < 2 ? 3 : 5 + 4.5 * Math.sqrt(k) + (k > 0.72 ? (k - 0.72) * 20 : 0);
      const cx = 19 + Math.round((lean * y) / 27);
      const x0 = Math.round(cx - half);
      const w = Math.round(half * 2);
      const band = y === 7 || y === 21;
      rect(g, band ? BRASS[1] : BRASS[0], x0, y + 1, w, 1);
      rect(g, band ? BRASS[0] : BRASS[2], x0 + Math.round(w * 0.16), y + 1, Math.max(1, Math.round(w * 0.16)), 1);
      rect(g, band ? BRASS[3] : BRASS[1], x0 + Math.round(w * 0.74), y + 1, w - Math.round(w * 0.74), 1);
    }
    const cx = 19 + lean;
    disc(g, IRON[0], cx + (f ? 4 : 0), 30, 3);
    rect(g, IRON[2], cx - 1 + (f ? 4 : 0), 28, 2, 1);
  });
}

const FACE = 55;

function dial() {
  return plain(FACE * 2 + 2, FACE * 2 + 2, (g) => {
    const o = FACE + 1;
    disc(g, "#5c3a30", o, o, FACE);
    disc(g, "#a8703c", o, o, FACE - 1);
    disc(g, "#d8a050", o - 1, o - 1, FACE - 3);
    disc(g, "#5c3a30", o, o, FACE - 6);
    disc(g, "#c9b48e", o, o, FACE - 7);
    disc(g, "#d8c6a0", o, o, FACE - 18);
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * TAU;
      if (k % 5) disc(g, "#a08a68", o + Math.cos(a) * (FACE - 10), o + Math.sin(a) * (FACE - 10), 0.8);
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      for (let r = FACE - 18; r < FACE - 9; r += 0.5) disc(g, "#4c3c44", o + Math.cos(a) * r, o + Math.sin(a) * r, k % 3 ? 1.5 : 2.4);
    }
    disc(g, "#b89c74", o, o, 12);
    disc(g, "#d8c6a0", o, o, 11);
  });
}

function hand(k) {
  const a = (k * TAU) / 12 - Math.PI / 2;
  const N = 100;
  return plain(N, N, (g) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = x + 0.5 - N / 2;
      const py = y + 0.5 - N / 2;
      const u = px * Math.cos(a) + py * Math.sin(a);
      const v = Math.abs(-px * Math.sin(a) + py * Math.cos(a));
      const heart = Math.hypot(u - 26, v) < 7.4 && Math.hypot(u - 26, v) > 3.4;
      const tip = u > 32 && u < 46 && v < (46 - u) * 0.34;
      if ((u > -12 && u < 20 && v < 2.6) || heart || tip || Math.hypot(px, py) < 5.4) rect(g, Math.hypot(px, py) < 2.2 ? "#d8a050" : "#2c2438", x, y, 1, 1);
    }
  });
}

function cuckoo(open) {
  return inked(24, 18, (g) => {
    disc(g, "#5aa8c8", 9, 10, 6.5, 5.5);
    disc(g, "#8ad0e4", 8, 8, 4, 2.6);
    disc(g, "#f4e6c4", 10, 13, 4, 2.6);
    disc(g, "#5aa8c8", 14, 6, 4.6);
    disc(g, "#8ad0e4", 13, 4.6, 2.4, 1.6);
    rect(g, "#ffffff", 14, 4, 3, 3);
    rect(g, INK, 15, 5, 2, 2);
    if (open) {
      rect(g, "#ffb03a", 18, 4, 5, 2);
      rect(g, "#e07a2a", 18, 8, 4, 2);
      rect(g, "#a02c38", 18, 6, 2, 2);
    } else rect(g, "#ffb03a", 18, 6, 5, 3);
    rect(g, "#3a7c9c", 3, 9, 5, 3);
    rect(g, "#e0483a", 11, 1, 2, 2);
    rect(g, "#e0483a", 13, 1, 2, 1);
  });
}

function maul() {
  return inked(102, 40, (g) => {
    rect(g, IRON[0], 4, 4, 94, 32);
    rect(g, IRON[2], 4, 4, 94, 3);
    rect(g, IRON[1], 4, 29, 94, 7);
    for (const x of [1, 87]) {
      rect(g, BRASS[0], x, 1, 14, 38);
      rect(g, BRASS[2], x, 1, 14, 3);
      rect(g, BRASS[2], x, 1, 3, 38);
      rect(g, BRASS[1], x + 11, 4, 3, 35);
      rect(g, BRASS[1], x + 2, 36, 12, 3);
    }
    rect(g, BRASS[1], 38, 2, 26, 36);
    rect(g, BRASS[0], 38, 2, 22, 33);
    rect(g, BRASS[2], 38, 2, 26, 2);
    for (const [x, y] of [[43, 9], [56, 9], [43, 27], [56, 27]]) disc(g, BRASS[3], x, y, 2);
    disc(g, INK, 50, 18, 5);
    disc(g, IRON[2], 50, 18, 3.6);
  });
}

function bob(f) {
  const a = [-0.46, 0, 0.46][f];
  return plain(30, 26, (g) => {
    const x = 15 + Math.sin(a) * 17;
    const y = Math.cos(a) * 16;
    line(g, BRASS[1], 15, 0, x, y, 2);
    disc(g, INK, x, y + 0.5, 6);
    disc(g, BRASS[1], x, y + 0.5, 5);
    disc(g, BRASS[0], x - 0.5, y, 4.4);
    disc(g, BRASS[2], x - 1.4, y - 1, 2);
  });
}

function mark() {
  return plain(11, 11, (g) => {
    disc(g, "#e87a3a", 5.5, 5.5, 5);
    disc(g, "#ffb85a", 5.5, 5.5, 3.8);
    disc(g, "#fff0c0", 5, 5, 2);
  });
}

function red(on) {
  return inked(22, 16, (g) => {
    rect(g, IRON[0], 7, 1, 8, 4);
    rect(g, IRON[2], 7, 1, 8, 1);
    disc(g, on ? "#ff5a3c" : "#6c2430", 11, 8, 6.5, 6);
    rect(g, IRON[0], 5, 4, 12, 2);
    rect(g, IRON[2], 5, 4, 12, 1);
    if (on) disc(g, "#ffd8a8", 10, 9, 2.6);
    else rect(g, "#8e3440", 8, 8, 2, 2);
  });
}

function lift() {
  return inked(28, 10, (g) => {
    rect(g, BRASS[2], 1, 1, 26, 2);
    rect(g, BRASS[0], 1, 3, 26, 2);
    rect(g, BRASS[1], 1, 5, 26, 1);
    wedge(g, IRON[0], 14, 6, 18, 8, 3);
  });
}

function dud() {
  return inked(68, 41, (g) => {
    disc(g, "#262a44", 34, 22, 32, 18);
    disc(g, "#3a3f64", 32, 20, 28, 15);
    rect(g, IRON[0], 27, 1, 14, 5);
    rect(g, IRON[2], 27, 1, 14, 1);
    disc(g, "#fff4e2", 34, 20, 18, 9);
    rect(g, "#fff4e2", 25, 25, 18, 8);
    rect(g, "#d9cdc0", 39, 27, 4, 6);
    for (const x of [20, 40]) {
      line(g, "#262a44", x, 17, x + 6, 21, 2);
      line(g, "#262a44", x + 6, 17, x, 21, 2);
    }
    rect(g, "#262a44", 33, 23, 2, 2);
    for (const x of [28, 33, 38]) rect(g, "#262a44", x, 29, 1, 4);
    disc(g, "#8f97c0", 13, 13, 5, 2);
  });
}

function house(open) {
  const W = ["#8a5638", "#5e3830", "#b87c4c"];
  return plain(30, 34, (g) => {
    rect(g, INK, 4, 13, 22, 21);
    rect(g, W[0], 5, 14, 20, 20);
    for (const x of [5, 23]) {
      rect(g, W[2], x, 14, 1, 20);
      rect(g, W[1], x + 1, 14, 1, 20);
    }
    for (let y = 18; y < 34; y += 5) rect(g, W[1], 7, y, 16, 1);
    for (let i = 0; i < 10; i++) {
      rect(g, INK, 9 - i, 3 + i, 12 + i * 2, 2);
      rect(g, i % 3 ? TEAL[0] : TEAL[2], 10 - i, 3 + i, 10 + i * 2, 1);
    }
    rect(g, INK, 0, 13, 30, 3);
    for (let x = 1; x < 29; x += 4) {
      rect(g, BRASS[0], x, 13, 3, 2);
      rect(g, BRASS[2], x, 13, 3, 1);
    }
    rect(g, INK, 8, 0, 14, 4);
    rect(g, BRASS[0], 9, 1, 12, 2);
    rect(g, BRASS[2], 9, 1, 12, 1);
    disc(g, INK, 15, 9.5, 4.2);
    disc(g, IVORY[0], 15, 9.5, 3.2);
    rect(g, INK, 14, 7, 1, 3);
    rect(g, INK, 14, 9, 3, 1);
    rect(g, INK, 9, 17, 12, 17);
    rect(g, open ? "#2b1d2a" : TEAL[0], 10, 18, 10, 16);
    if (open) {
      rect(g, "#ffc96b", 11, 27, 8, 7);
      rect(g, "#ffe3a0", 12, 29, 6, 5);
      return;
    }
    rect(g, TEAL[2], 10, 18, 10, 1);
    rect(g, TEAL[1], 14, 19, 1, 15);
    rect(g, BRASS[2], 16, 25, 2, 2);
  });
}

function bent() {
  return inked(20, 22, (g) => {
    const p = [[4, 20], [12, 18], [5, 15], [13, 13], [7, 10], [15, 9], [10, 5], [17, 4]];
    for (let i = 1; i < p.length; i++) line(g, i % 2 ? IRON[2] : IRON[0], p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 2);
    rect(g, RED[0], 16, 2, 3, 3);
  });
}

function strip(up) {
  const [w, h] = up ? [20, 64] : [64, 20];
  return plain(w, h, (g) => {
    const put = (c, a, b, n, len) => (up ? rect(g, c, a, b, n, len) : rect(g, c, b, a, len, n));
    put(INK, 0, 0, 20, 64);
    put(BRASS[0], 1, 0, 18, 64);
    put(BRASS[2], 1, 0, 3, 64);
    put(BRASS[1], 15, 0, 4, 64);
    put(BRASS[3], 14, 0, 1, 64);
    for (let k = 6; k < 64; k += 16) {
      put(INK, 7, k, 5, 5);
      put(BRASS[2], 8, k + 1, 3, 3);
      put(BRASS[0], 9, k + 2, 2, 2);
    }
  });
}

function emblem() {
  return wheel({ R: 34, T: 16, S: 8, band: 8, hub: 13, tones: BRASS, m: 5 }, 0);
}

const HALL = {
  dusk: { wall: "#1f454e", pier: "#275560", cap: "#336672", glass: ["#35507a", "#6a6488", "#a47c84"], bar: "#1f454e", low: "#16323c", lowlit: "#1e414b", pipe: "#28525c" },
  gold: { wall: "#315856", pier: "#3f6a62", cap: "#7c8c5e", glass: ["#f0c468", "#d8a04c", "#b47a42"], bar: "#3f6a62", low: "#243c40", lowlit: "#36544c", pipe: "#3e6054" },
  heat: { wall: "#33161e", pier: "#401b22", cap: "#522428", glass: ["#561c22", "#782626", "#9c362a"], bar: "#33161e", low: "#200e16", lowlit: "#2c141c", pipe: "#38181f" },
  dark: { wall: "#11232c", pier: "#152a34", cap: "#1a323c", glass: ["#1e3a4a", "#234354", "#284a5c"], bar: "#11232c", low: "#0c1a22", lowlit: "#10222b", pipe: "#152a34" },
};

function hallFar(P) {
  return (g, W, H) => {
    rect(g, P.wall, 0, 30, W, H - 30);
    for (let k = 0; k < 4; k++) {
      const x = k * 128;
      for (let y = 0; y < 30; y++) {
        const half = Math.sqrt(Math.max(0, 1 - ((30 - y) / 30) ** 2)) * 56;
        rect(g, P.wall, x + 8 + Math.round(56 - half), y, Math.round(half * 2), 1);
      }
      for (const [dx, w, top] of [[14, 22, 34], [44, 40, 12], [92, 22, 34]]) {
        const r = w / 2;
        for (let y = top; y < H - 14; y++) {
          const d = y - top;
          const half = d < r ? Math.sqrt(r * r - (r - d) * (r - d)) : r;
          const k2 = (y - top) / (H - 14 - top);
          rect(g, P.glass[k2 < 0.3 ? 0 : k2 < 0.62 ? 1 : 2], Math.round(x + dx + r - half), y, Math.round(half * 2), 1);
        }
        for (let q = dx + (w > 30 ? 10 : 11); q < dx + w - 2; q += w > 30 ? 10 : 11) rect(g, P.bar, x + q - 1, top, 2, H - 14 - top);
        for (let q = top + 18; q < H - 14; q += 18) rect(g, P.bar, x + dx, q, w, 2);
        rect(g, P.cap, x + dx - 3, H - 14, w + 6, 3);
      }
      rect(g, P.pier, x, 18, 10, H - 18);
      rect(g, P.cap, x - 2 + 2, 18, 12, 3);
      rect(g, P.cap, x, 18, 2, H - 18);
      rect(g, P.pier, x + 118, 18, 10, H - 18);
      rect(g, P.cap, x + 116, 18, 12, 3);
    }
    rect(g, P.pier, 0, H - 8, W, 8);
    rect(g, P.wall, 0, H - 1, W, 1);
  };
}

function hallMid(P) {
  return (g, W, H) => {
    wrap(g, W, () => {
      for (const [x, w, h] of [[10, 34, 44], [150, 26, 56], [262, 40, 38]]) {
        const y = H - h;
        for (let i = 0; i < 8; i++) {
          const half = (w / 2) * Math.sqrt(1 - ((8 - i) / 8.5) ** 2);
          rect(g, P.low, Math.round(x + w / 2 - half), y + i, Math.round(half * 2), 1);
        }
        rect(g, P.low, x, y + 8, w, h - 8);
        rect(g, P.lowlit, x + 4, y + 8, 5, h - 8);
        rect(g, P.lowlit, x - 2, y + 16, w + 4, 3);
        rect(g, P.lowlit, x - 2, y + 32, w + 4, 3);
        rect(g, P.low, x + w / 2 - 3, y - 6, 6, 8);
        rect(g, P.lowlit, x + w / 2 - 5, y - 7, 10, 2);
      }
      for (const [x0, y0, x1] of [[44, 50, 150], [176, 42, 262], [302, 58, 394]]) {
        rect(g, P.pipe, x0, y0, x1 - x0, 7);
        rect(g, P.lowlit, x0, y0 + 5, x1 - x0, 2);
        for (let x = x0 + 14; x < x1 - 8; x += 30) rect(g, P.lowlit, x, y0 - 1, 4, 9);
      }
      for (const [x, y] of [[92, 38], [216, 30], [346, 46]]) {
        rect(g, P.pipe, x, y, 3, 14);
        rect(g, P.pipe, x - 5, y - 2, 13, 3);
      }
      for (let x = 0; x < 384; x += 24) {
        rect(g, P.low, x, H - 20, 2, 14);
      }
      rect(g, P.lowlit, 0, H - 21, W, 2);
    });
    rect(g, P.low, 0, H - 10, W, 10);
  };
}

const TOWN = { back: "#2c3c6c", backlit: "#35487c", roof: "#1e2850", rooflit: "#283462", win: "#e0a85c", dim: "#6a5c78" };

function nightFar(g, W, H) {
  wrap(g, W, () => {
    for (let k = 0; k < 14; k++) {
      const x = k * 37 + (hash(k) % 9);
      const w = 30 + (hash(k * 3) % 12);
      const h = 26 + (hash(k * 7) % 20);
      rect(g, TOWN.back, x, H - h, w, h);
      for (let i = 0; i < 12; i++) rect(g, TOWN.back, x - 2 + i * (w / 26), H - h - i, w + 4 - i * (w / 13), 1);
      rect(g, TOWN.backlit, x - 2, H - h - 1, w + 4, 1);
      if (k % 3 === 0) {
        wedge(g, TOWN.back, x + w / 2, H - h - 40, 1, 14, 34);
        rect(g, TOWN.back, x + w / 2 - 7, H - h - 8, 14, 10);
      }
      for (let q = x + 5; q < x + w - 5; q += 8) for (let y = H - h + 6; y < H - 6; y += 10) if (hash(q * 5 + y) % 4 === 0) rect(g, TOWN.dim, q, y, 3, 4);
    }
  });
  rect(g, TOWN.back, 0, H - 14, W, 14);
}

function nightMid(g, W, H) {
  wrap(g, W, () => {
    for (let k = 0; k < 6; k++) {
      const x = k * 64;
      const h = 34 + (hash(k * 11) % 14);
      const w = 56;
      for (let i = 0; i < 20; i++) rect(g, i < 2 ? TOWN.rooflit : TOWN.roof, x + i, H - h - 19 + i + 0, w - i * 2 + 4, 1);
      for (let i = 0; i < 20; i++) rect(g, i > 17 ? TOWN.rooflit : TOWN.roof, x + 20 - i, H - h - 19 + i, 20 + i * 2, 1);
      rect(g, TOWN.roof, x + 2, H - h, w, h);
      rect(g, TOWN.rooflit, x - 1, H - h, w + 6, 2);
      rect(g, TOWN.roof, x + 42, H - h - 26, 8, 20);
      rect(g, TOWN.rooflit, x + 41, H - h - 27, 10, 2);
      for (const [dx, dy] of [[10, 9], [26, 9], [42, 9]]) {
        const on = hash(k * 13 + dx) % 5 < 2;
        rect(g, on ? TOWN.win : TOWN.rooflit, x + dx, H - h + dy, 7, 9);
        rect(g, TOWN.roof, x + dx + 3, H - h + dy, 1, 9);
        rect(g, TOWN.roof, x + dx, H - h + dy + 4, 7, 1);
      }
    }
  });
  rect(g, TOWN.roof, 0, H - 10, W, 10);
}

function nightCloud(i) {
  const [w, h] = [[50, 11], [36, 9], [44, 12], [28, 8]][i];
  return plain(56, 20, (g) => {
    const x0 = Math.round((56 - w) / 2);
    const puffs = [[0.2, 0.62, 0.42], [0.46, 0.4, 0.62], [0.74, 0.58, 0.46]];
    for (const [c, dy] of [["#263a6a", 1], ["#30467c", 0]]) {
      for (const [u, v, r] of puffs) disc(g, c, x0 + w * u, 5 + h * v + dy, h * r * 1.2, h * r * 0.9);
      rect(g, c, x0 + 3, 5 + Math.round(h * 0.7) + dy, w - 6, Math.round(h * 0.3));
    }
  });
}

const blank = (w, h) => () => canvas(w, h);
const noSun = () => [0, 1, 2].map(() => canvas(3, 3));

function deck(edgeTones, body, seam, rivet) {
  return (x, y, d, near) => {
    if (d < 4) return edgeTones[0];
    if (d < 6) return edgeTones[1];
    if (d === 6) return edgeTones[2];
    const r = Math.floor((d - 7) / 20);
    const u = (x + (r % 2) * 16) % 32;
    const v = (d - 7) % 20;
    if (near || v === 19 || u === 0) return seam;
    if (v === 0 || u === 1) return body[2];
    if ((u === 4 || u === 28) && (v === 3 || v === 15)) return rivet;
    return r > 1 ? body[1] : body[0];
  };
}

function stone(x, y, d, near) {
  if (d < 4) return "#b9c4dc";
  if (d < 6) return "#8090b8";
  const r = Math.floor((d - 6) / 9);
  const u = (x + (r % 2) * 11) % 22;
  const v = (d - 6) % 9;
  if (near || v === 8 || u === 0) return "#2b3458";
  if (v === 0) return "#6a78a4";
  return hash(r * 31 + Math.floor((x + (r % 2) * 11) / 22)) % 4 ? "#525e8c" : "#475280";
}

const walk = (tones) => (x, y, d) => {
  if (d <= 2) return tones[0];
  if (d === 3) return tones[1];
  if (d === 4) return tones[2];
  return x % 8 === 3 && d === 6 ? tones[1] : tones[3];
};

const THEME = {
  ...THEMES[4],
  sky: ["#14303a", "#193a45", "#1f4650", "#26535c"],
  cloud: "#1f4650", cloudShade: "#193a45",
  sun: "#c98a78", sunEdge: "#a87080", sunR: 1, sunDrop: 0,
  top: ["#ffdc84", "#d69a3a", "#96602a", "#6a4224"],
  soil: ["#23545a", "#1b444b", "#12303a", "#2f6a6c"],
  stone: ["#96a6b8", "#5c6a80"],
  accent: ["#ffdc84", "#c4683e", "#54a098", "#f2e4c4"],
  plank: ["#ffdc84", "#96602a", "#23343c"],
  wall: ["#8a4a38", "#643430", "#b06a4c"], roof: ["#1e4a50", "#2c686a"],
  bar: ["#d69a3a", "#6a4224", "#ffdc84"], lift: ["#d69a3a", "#96602a", "#ffdc84"],
  water: ["#2c686a", "#54a098", "#d8fff0"], glow: "#ffd88a", mote: ["#ffdc84", "#54a098"],
};

const GROUND = {
  dusk: deck(["#ffdc84", "#d69a3a", "#7a4c26"], ["#23545a", "#1c464d", "#2e666a"], "#143640", "#4a8a88"),
  gold: deck(["#fff0b0", "#e8ac48", "#8a5628"], ["#2c5a58", "#234a4a", "#3c7470"], "#183a40", "#e0a848"),
  heat: deck(["#ffc080", "#d06a3a", "#7a3428"], ["#54303a", "#432630", "#6c3e44"], "#2c1822", "#c05a3c"),
  dark: deck(["#7a9aa0", "#46626c", "#24363e"], ["#1c343e", "#162a33", "#264450"], "#0e1c24", "#3a5a64"),
};

function girder(g, x0, x1, y, t) {
  rect(g, INK, x0, y, x1 - x0, 11);
  for (let x = x0; x < x1 - 1; x++) for (let i = 1; i < 10; i++) {
    const u = (x - x0) % 20;
    const v = u < 10 ? u : 20 - u;
    const open = i > 1 && i < 8 && Math.abs(v - i) > 1.6;
    if (open) g.clearRect(x, y + i, 1, 1);
    else rect(g, i === 8 ? t[2] : t[0], x, y + i, 1, 1);
  }
  rect(g, INK, x0, y + 10, x1 - x0, 1);
}

function brace(g, x, y, h, t, w = 6) {
  rect(g, INK, x - w / 2 - 1, y, w + 2, h);
  rect(g, t[0], x - w / 2, y, w, h);
  rect(g, t[2], x - w / 2, y, 1, h);
  rect(g, t[1], x + w / 2 - 2, y, 2, h);
}

function under(g, L, { floorAt, H }) {
  const planks = L.solids.filter((s) => s.plank).sort((a, b) => a.x - b.x);
  for (const s of planks) {
    const x0 = Math.round(s.x * 8);
    const x1 = Math.round((s.x + s.w) * 8);
    const y = Math.round((s.y + s.h) * 8) - 1;
    const t = s.x > 565 ? IRON : ["#6a4a34", "#4c3428", "#96683c"];
    if (s.w > 1.5) girder(g, x0, x1, y, t);
    else {
      const next = planks.find((q) => Math.abs(q.x - s.x - s.w) < 0.01 && q.w < 1.5);
      const drop = next ? Math.round((next.y - s.y) * 8) : 5;
      for (let i = 0; i < x1 - x0; i++) {
        const top = y + Math.round((i / (x1 - x0)) * drop);
        rect(g, INK, x0 + i, top, 1, 9);
        rect(g, t[0], x0 + i, top, 1, 7);
        rect(g, t[2], x0 + i, top, 1, 1);
        rect(g, t[1], x0 + i, top + 5, 1, 2);
      }
    }
  }
  for (const s of L.steps) {
    const x = Math.round((s.x + s.w / 2) * 8);
    const y = Math.round(s.y * 8) + 8;
    const end = floorAt(x);
    if (end >= H) continue;
    if (s.kind === "ivory" || s.kind === "ebony") {
      brace(g, x, y, end - y, IRON, 4);
      rect(g, INK, x - 5, end - 4, 10, 4);
      rect(g, BRASS[0], x - 4, end - 3, 8, 3);
    } else if (s.kind === "chime" || s.kind === "sharp") {
      const t = s.kind === "chime" ? BRASS : COPPER;
      rect(g, INK, x - 4, y, 8, end - y);
      rect(g, t[0], x - 3, y, 6, end - y);
      rect(g, t[2], x - 2, y, 1, end - y);
      rect(g, t[1], x + 1, y, 2, end - y);
      rect(g, INK, x - 2, end - 9, 4, 6);
    }
  }
}

function caseOf(g, x0, x1, y0, y1) {
  rect(g, INK, x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8);
  rect(g, BRASS[0], x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6);
  rect(g, BRASS[2], x0 - 3, y0 - 3, x1 - x0 + 6, 1);
  rect(g, BRASS[1], x0 - 3, y1 + 2, x1 - x0 + 6, 1);
  rect(g, INK, x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
  g.clearRect(x0, y0, x1 - x0, y1 - y0);
}

function over(g, L, { H, floorAt }) {
  const cog = partsOf(L).cog;
  if (cog) {
    const x0 = Math.round(cog.x * 8) - 12;
    for (let y = Math.round(cog.y * 8); y < H; y++) for (let x = x0; x < x0 + 24; x++) rect(g, GROUND.dark(x, y, 7 + (y % 60), false), x, y, 1, 1);
  }
  for (const b of partsOf(L).joints) {
    const x = Math.round(b * 8) - 6;
    const y = floorAt(x + 6);
    if (y >= H) continue;
    rect(g, INK, x, y, 12, H - y);
    rect(g, BRASS[3], x + 1, y + 1, 10, H - y);
    rect(g, BRASS[1], x + 1, y + 1, 7, H - y);
    rect(g, BRASS[0], x + 1, y + 1, 1, H - y);
    rect(g, BRASS[2], x + 1, y + 1, 10, 2);
    rect(g, BRASS[0], x + 1, y + 3, 10, 2);
    for (let q = y + 9; q < H; q += 14) {
      rect(g, INK, x + 4, q, 4, 4);
      rect(g, BRASS[0], x + 5, q + 1, 2, 2);
    }
  }
  for (const s of partsOf(L).cases) caseOf(g, Math.round(s.x0 * 8), Math.round(s.x1 * 8), Math.round(s.y0 * 8), Math.round(s.y1 * 8));
}

const QUIET = { 16: ["#28525c", "#1f434d", "#356672"], 26: ["#4a6a58", "#38544a", "#64805e"], 36: ["#44202a", "#331820", "#58282e"], 46: ["#1a323c", "#142832", "#22404c"] };

function tallClock(g, x, y, t) {
  const box = (c, a, b, w, h) => rect(g, c, x + a, y + b, w, h);
  box(t[1], -18, -5, 36, 5);
  box(t[2], -18, -5, 36, 1);
  box(t[0], -14, -36, 28, 31);
  box(t[2], -14, -36, 2, 31);
  box(t[1], 12, -36, 2, 31);
  box(INK, -11, -35, 22, 29);
  box("#10262e", -10, -34, 20, 27);
  box(t[1], -17, -63, 34, 28);
  box(t[0], -16, -62, 32, 26);
  box(t[2], -16, -62, 32, 1);
  for (let i = 0; i < 5; i++) box(i ? t[0] : t[2], -4 - i * 3, -67 + i, 8 + i * 6, 1);
  disc(g, t[1], x, y - 49, 13);
  disc(g, "#b8a888", x, y - 49, 11.4);
  disc(g, "#cbbc9c", x - 0.5, y - 49.5, 10.4);
  for (let k = 0; k < 12; k++) rect(g, t[1], Math.round(x + Math.cos((k / 12) * TAU) * 9) - 1, Math.round(y - 49 + Math.sin((k / 12) * TAU) * 9) - 1, 1 + (k % 3 === 0 ? 1 : 0), 1 + (k % 3 === 0 ? 1 : 0));
  line(g, INK, x, y - 49, x, y - 55, 2);
  line(g, INK, x, y - 49, x + 5, y - 47, 2);
}

function barrel(g, x, y, floor, t) {
  rect(g, t[1], x - 9, y, 18, floor - y);
  rect(g, t[0], x - 9, y, 13, floor - y);
  rect(g, t[2], x - 9, y, 2, floor - y);
  rect(g, t[1], x - 18, floor - 7, 36, 7);
  rect(g, t[2], x - 18, floor - 7, 36, 1);
  disc(g, t[1], x + 1, y + 1, 25);
  disc(g, t[0], x, y, 24);
  disc(g, t[2], x - 1, y - 1, 21);
  disc(g, t[0], x, y, 20);
  disc(g, t[1], x, y, 15);
  for (let k = 0; k < 8; k++) disc(g, t[2], x + Math.cos((k / 8 + 0.06) * TAU) * 17.6, y + Math.sin((k / 8 + 0.06) * TAU) * 17.6, 1.6);
}

function anvil(g, x, y, t) {
  wedge(g, t[1], x, y - 5, 14, 22, 5);
  rect(g, t[1], x - 6, y - 9, 12, 5);
  rect(g, t[0], x - 14, y - 15, 28, 7);
  rect(g, t[2], x - 14, y - 15, 28, 2);
}

function behind(g, L, { floorAt, themeAt }) {
  const C = partsOf(L);
  const tone = (x) => QUIET[themeAt(x)] || QUIET[16];
  for (const c of C.clocks) tallClock(g, Math.round(c.x * 8), Math.round(c.y * 8), tone(c.x));
  for (const k of C.keys) barrel(g, Math.round(k.x * 8), Math.round(k.y * 8), floorAt(k.x * 8), tone(k.x));
  for (const p of C.presses) anvil(g, Math.round(p.x * 8), Math.round(p.y * 8), tone(p.x));
  for (const b of C.bells) {
    const x = Math.round(b.x * 8);
    const y = Math.round(b.y * 8);
    for (const dx of [-24, 24]) brace(g, x + dx, y - 62, 62, ["#3c4a78", "#2c375e", "#6474a4"], 6);
    rect(g, INK, x - 30, y - 66, 60, 7);
    rect(g, "#3c4a78", x - 29, y - 65, 58, 5);
    rect(g, "#6474a4", x - 29, y - 65, 58, 1);
  }
  for (const b of C.dings) {
    const x = Math.round(b.x * 8);
    const y = Math.round(b.y * 8) - 16;
    const end = floorAt(x + 12);
    rect(g, INK, x + 10, y - 2, 4, end - y + 2);
    rect(g, "#6474a4", x + 11, y - 1, 1, end - y + 1);
    rect(g, "#3c4a78", x + 12, y - 1, 1, end - y + 1);
    rect(g, INK, x - 3, y - 2, 14, 4);
    rect(g, "#6474a4", x - 2, y - 1, 13, 1);
    rect(g, "#3c4a78", x - 2, y, 13, 1);
  }
}

export default {
  base: 4,
  theme: THEME,
  far: hallFar(HALL.dusk),
  mid: hallMid(HALL.dusk),
  cloud: blank(56, 20),
  sun: noSun,
  ground: GROUND.dusk,
  plank: walk(["#ffdc84", "#d69a3a", "#6a4224", "#23343c"]),
  grass: false,
  door: house,
  behind,
  under,
  over,
  sprites({ add, frames }) {
    frames("clock/hero", 9, (f) => wheel(HERO, f / 3));
    frames("clock/ring", 3, (f) => wheel(RING, f / 3));
    frames("clock/c20", 6, (f) => wheel({ R: 40, T: 20, S: 10, band: 8, hub: 10 }, f / 3));
    frames("clock/c12", 6, (f) => wheel({ R: 24, T: 12, S: 6, band: 5, hub: 7 }, f / 3));
    frames("clock/c8", 6, (f) => wheel({ R: 16, T: 8, S: 4, band: 4, hub: 5 }, f / 3));
    frames("clock/s16", 6, (f) => wheel({ R: 20, T: 16, S: 8, m: 2.5, band: 4, hub: 6 }, f / 3));
    frames("clock/s12", 6, (f) => wheel({ R: 15, T: 12, S: 6, m: 2.5, band: 4, hub: 5 }, f / 3));
    frames("clock/s8", 6, (f) => wheel({ R: 10, T: 8, S: 4, m: 2.5, band: 3, hub: 4 }, f / 3));
    add("clock/cleat", cleat);
    add("clock/claw", claw);
    frames("clock/key", 2, (f) => key((f * Math.PI) / 4));
    frames("clock/lamp", 2, lamp);
    add("clock/pool", pool);
    for (let c = 0; c < 6; c++) for (const on of [0, 1]) {
      add(`clock/ivory:${c}:${on}`, () => ivory(c, on));
      add(`clock/ebony:${c}:${on}`, () => ebony(c, on));
      add(`clock/sharp:${c}:${on}`, () => sharp(c, on));
      add(`clock/chime:${c}:${on}`, () => chime(c, on));
    }
    add("clock/plate", plate);
    add("clock/hammer", hammer);
    add("clock/rod", () => rod(10, 64, IRON, 16));
    add("clock/rack", rack);
    add("clock/chain", chain);
    add("clock/hook", hook);
    add("clock/boiler", boiler);
    add("clock/lid", lid);
    add("clock/vent", vent);
    frames("clock/puff", 4, puff);
    for (const h of [3, 4]) {
      add(`clock/screws:${h}`, () => screws(h));
      add(`clock/alarms:${h}`, () => alarms(h));
    }
    add("clock/hatch", hatch);
    add("clock/bricks", bricks);
    frames("clock/bit", 4, (i) => bit("", i));
    frames("clock/brick", 4, (i) => bit("bricks", i));
    frames("clock/face", 3, face);
    add("clock/pupil", pupil);
    frames("clock/spring", 2, spring);
    frames("clock/whistle", 2, whistle);
    frames("clock/bell", 2, bell);
    frames("clock/ding", 2, ding);
    add("clock/dial", dial);
    frames("clock/hand", 3, hand);
    frames("clock/cuckoo", 2, cuckoo);
    add("clock/maul", maul);
    add("clock/bent", bent);
    frames("clock/bob", 3, bob);
    add("clock/mark", mark);
    frames("clock/red", 2, red);
    add("clock/lift", lift);
    add("clock/dud", dud);
    add("clock/strip", () => strip(1));
    add("clock/beam", () => strip(0));
    add("clock/emblem", emblem);
  },
  looks: [
    { theme: { ...THEME, sky: ["#2c4a46", "#34564e", "#446656", "#56765a"], glow: "#ffe6a0" }, far: hallFar(HALL.gold), mid: hallMid(HALL.gold), ground: GROUND.gold, plank: walk(["#fff0b0", "#e8ac48", "#7a4c26", "#3a3430"]) },
    { theme: { ...THEME, sky: ["#1c0e18", "#30141e", "#4a1a20", "#6a2424"] }, far: hallFar(HALL.heat), mid: hallMid(HALL.heat), ground: GROUND.heat },
    { theme: { ...THEME, sky: ["#0a151c", "#0c1a22", "#0f2029", "#122630"] }, far: hallFar(HALL.dark), mid: hallMid(HALL.dark), ground: GROUND.dark },
    {
      theme: { ...THEME, sky: ["#121a40", "#1a2856", "#263c70", "#38568a"], sun: "#fff2cc", sunEdge: "#d8c498", sunR: 14, sunDrop: -0.15, stars: 1, cloud: "#30467c", cloudShade: "#263a6a" },
      far: nightFar, mid: nightMid, ground: stone, plank: walk(["#d8e0f0", "#8090b8", "#3c475c", "#26304c"]), cloud: nightCloud, sun: undefined,
    },
  ],
};
