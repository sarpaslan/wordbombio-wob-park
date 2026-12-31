import { TILE, INK, BAYER, canvas, rect, hash, outlineBox, disc, line, inked, plain, mix, paw } from "./core.js";

const STEEL = ["#98a2b6", "#6a748b", "#cfd6e2", "#454d62"];
const GOLD = ["#ffc53d", "#c4831f", "#fff0a0"];
const UP = 40;
const FRAME = 15;

const PAINTS = [
  ["#e04a48", "#a83040", "#ff8a74"],
  ["#2f9fb0", "#1f6c84", "#74dcd8"],
  ["#8a5ad0", "#5e3c9c", "#bd94f4"],
  ["#4a9a58", "#2f6a48", "#8fd880"],
];

export const railOf = (L) => L.rail || L.h - 2;

const wide = (kind) => kind === "engine";

export function wheelSpots(kind, wTiles, hTiles) {
  const w = Math.round(wTiles * TILE);
  const h = Math.round(hTiles * TILE);
  if (wide(kind)) {
    const f = w - 26;
    return [[14, h - 7, 0], [34, h - 7, 0], [f - 80, h - 13, 1], [f - 46, h - 13, 1], [f - 21, h - 7, 0], [f - 4, h - 7, 0]];
  }
  if (w < 30) return [[Math.round(w / 2), h - 7, 0]];
  if (w < 84) return [[w < 42 ? 8 : 13, h - 7, 0], [w - (w < 42 ? 8 : 13), h - 7, 0]];
  return [[13, h - 7, 0], [30, h - 7, 0], [w - 30, h - 7, 0], [w - 13, h - 7, 0]];
}

export function smokeSpot(wTiles) {
  return [Math.round(wTiles * TILE) - 20, -37];
}

function wheel(size, spokes, turn, tones) {
  return inked(size, size, (g) => {
    const o = size / 2;
    const r = o - 1;
    disc(g, tones[1], o, o, r);
    disc(g, tones[0], o - 0.4, o - 0.4, r - 0.6);
    disc(g, "#20243a", o, o, r - 2.4);
    for (let k = 0; k < spokes; k++) {
      const a = (k / spokes) * Math.PI * 2 + turn;
      line(g, tones[0], Math.round(o - 0.5), Math.round(o - 0.5), Math.round(o - 0.5 + Math.cos(a) * (r - 2)), Math.round(o - 0.5 + Math.sin(a) * (r - 2)), 1);
    }
    disc(g, tones[1], o, o, size > 20 ? 4 : 2.4);
    disc(g, tones[2], o - 0.4, o - 0.4, size > 20 ? 2.4 : 1.4);
  });
}

export function trainWheelArt(f) {
  return inked(14, 14, (g) => {
    disc(g, "#8792b0", 7, 7, 6);
    disc(g, "#d6def0", 6.6, 6.6, 5.4);
    disc(g, "#3a4160", 7, 7, 4);
    for (let y = 3; y < 11; y++) for (let x = 3; x < 11; x++) {
      const px = x + 0.5 - 7;
      const py = y + 0.5 - 7;
      if (Math.hypot(px, py) > 4) continue;
      const a = (f / 4) * (Math.PI / 2);
      const u = Math.abs(px * Math.cos(a) + py * Math.sin(a));
      const v = Math.abs(-px * Math.sin(a) + py * Math.cos(a));
      if (Math.min(u, v) < 0.8) rect(g, "#a9b4cf", x, y, 1, 1);
    }
    rect(g, GOLD[0], 6, 6, 2, 2);
  });
}

export function driveWheelArt(f) {
  const a = (f / 8) * Math.PI * 2;
  const c = wheel(26, 8, a, ["#ff6a5a", "#a8303c", GOLD[0]]);
  const g = c.getContext("2d");
  disc(g, INK, 13 + Math.cos(a) * 7, 13 + Math.sin(a) * 7, 2.6);
  disc(g, STEEL[2], 13 + Math.cos(a) * 7, 13 + Math.sin(a) * 7, 1.6);
  return c;
}

export function rodArt() {
  return inked(44, 8, (g) => {
    disc(g, STEEL[0], 5, 4, 3);
    disc(g, STEEL[0], 39, 4, 3);
    rect(g, STEEL[0], 5, 3, 34, 3);
    rect(g, STEEL[2], 4, 2, 36, 1);
    rect(g, STEEL[2], 5, 3, 34, 1);
    for (const x of [5, 39]) rect(g, INK, x - 1, 3, 2, 2);
  });
}

export function smokeArt(frame) {
  return plain(24, 24, (g) => {
    const spots = [
      [[12, 12, 4.4], [9, 13, 3]],
      [[12, 12, 6.4], [6.5, 14, 4], [16.5, 14, 4.4]],
      [[12, 10, 7], [6, 14, 5], [17.5, 13.5, 5.6]],
      [[7, 15, 3.4], [16, 14, 4], [12, 7, 3.6]],
    ][frame];
    g.globalAlpha = [1, 0.95, 0.8, 0.5][frame];
    for (const [x, y, r] of spots) disc(g, "#93a3c8", x, y, r);
    const lit = plain(24, 24, (q) => {
      for (const [x, y, r] of spots) disc(q, "#d6def0", x - 0.6, y - 1, r - 1.2);
    });
    g.drawImage(lit, 0, 0);
    if (frame === 3) return;
    for (const [x, y, r] of spots) rect(g, "#ffffff", Math.round(x - r * 0.5), Math.round(y - r * 0.6), Math.max(1, Math.round(r * 0.5)), 1);
  });
}

function under(g, w, h, spots) {
  rect(g, INK, 3, h - FRAME - 1, w - 6, 7);
  rect(g, STEEL[3], 4, h - FRAME, w - 8, 5);
  rect(g, STEEL[1], 4, h - FRAME, w - 8, 1);
  if (spots.length === 4) for (const [a, b] of [[spots[0][0], spots[1][0]], [spots[2][0], spots[3][0]]]) {
    outlineBox(g, a - 5, h - 12, b - a + 10, 6, STEEL[1], INK);
    rect(g, STEEL[0], a - 4, h - 11, b - a + 8, 1);
  }
  const mid = Math.round(w / 2);
  if (w > 110) {
    outlineBox(g, mid - 16, h - 11, 32, 7, STEEL[3], INK);
    rect(g, STEEL[1], mid - 15, h - 10, 30, 1);
    rect(g, GOLD[0], mid - 11, h - 8, 3, 2);
    rect(g, GOLD[0], mid + 8, h - 8, 3, 2);
  }
}

function roof(g, w, tones) {
  rect(g, INK, 1, 0, w - 2, 7);
  rect(g, INK, 0, 1, w, 5);
  rect(g, tones[0], 1, 1, w - 2, 5);
  rect(g, "#ffffff", 1, 1, w - 2, 1);
  rect(g, tones[2], 1, 2, w - 2, 1);
  rect(g, tones[1], 1, 5, w - 2, 1);
  for (let x = 14; x < w - 6; x += 16) rect(g, tones[1], x, 3, 1, 2);
}

const ROOF = ["#e9d9b8", "#b0946c", "#fff4d8"];

const PLAYERS = [
  [
    "...hhhhh....",
    ".eehhhhhee..",
    ".eehkhhkee..",
    ".eehkhhkee.t",
    ".eehhhhhttTt",
    "..hhhhhtttTt",
    "...hhhhhh..t",
    "..hhhhhhh...",
    ".hhhhhhhh...",
    ".hhhhhhhhh..",
  ],
  [
    "...hhhhh....",
    ".eehhhhhee..",
    ".eehkhhkee.t",
    ".eehkhhkeet.",
    ".eehhhhhht..",
    "..hhhhTTtTT.",
    "...hhTTtTTT.",
    "..hhhTtTTT..",
    ".hhhhthhh...",
    ".hhhthhhhh..",
  ],
  [
    "...hhhhh....",
    ".eehhhhhee..",
    ".eehkhkhee..",
    ".eehkhkhee..",
    "t.ehhhhhe..t",
    ".t.hhhhh..t.",
    "..thhhhhht..",
    "tttttttttttt",
    "TwTwTwTwTwTw",
    "tttttttttttt",
  ],
  [
    "...hhhhh....",
    ".eehhhhhee..",
    ".eehkhkhee..",
    ".eehkhkhee..",
    "..ehhhhhe...",
    "ttt.hhh..ttt",
    "tTtwtwtwttTt",
    "tTtwtwtwttTt",
    "tTtwtwtwttTt",
    "ttt.....ttt.",
  ],
];

const COATS = [["#c98a5a", "#8f5a40"], ["#7a9cc8", "#50709c"], ["#d98078", "#a05458"], ["#9cb878", "#6c8854"]];

function windowArt(g, x, y, w, h, k) {
  rect(g, INK, x, y + 1, w, h - 1);
  rect(g, INK, x + 1, y, w - 2, 1);
  rect(g, GOLD[1], x + 1, y + 1, w - 2, h - 2);
  rect(g, "#ffd873", x + 2, y + 2, w - 4, h - 4);
  rect(g, "#fff2b8", x + 2, y + 2, w - 4, Math.round((h - 4) * 0.4));
  const who = PLAYERS[k % PLAYERS.length];
  const [coat, ear] = COATS[(k * 3 + (k >> 2)) % COATS.length];
  const pal = { h: coat, e: ear, k: INK, t: "#7a2f3c", T: "#d9533f", w: "#fff8ea" };
  const ox = x + Math.round((w - 12) / 2);
  const oy = Math.max(y + 2, y + h - 2 - who.length);
  who.forEach((row, r) => [...row].forEach((ch, c) => pal[ch] && oy + r < y + h - 2 && rect(g, pal[ch], ox + c, oy + r, 1, 1)));
}

function lozenges(g, x, y, w, tones) {
  rect(g, INK, x, y, w, 7);
  rect(g, tones[0], x, y + 1, w, 5);
  const n = Math.max(1, Math.floor((w - 2) / 10));
  for (let i = 0; i < n; i++) {
    const m = x + Math.round(((i + 0.5) * w) / n);
    for (let k = -2; k < 3; k++) rect(g, tones[1], m + k, y + 1 + Math.abs(k), 1, 5 - Math.abs(k) * 2);
  }
}

function calliope(g, w, low) {
  const n = Math.floor((w - 20) / 8);
  const x0 = Math.round((w - n * 8) / 2);
  rect(g, INK, x0 - 3, 10, n * 8 + 5, low - 11);
  rect(g, "#4a2c50", x0 - 2, 11, n * 8 + 3, low - 13);
  for (let i = 0; i < n; i++) {
    const m = Math.abs(i - (n - 1) / 2) / (n / 2);
    const y = 12 + Math.round(m * (low - 24) * 0.6);
    const x = x0 + i * 8;
    rect(g, INK, x, y, 7, low - 2 - y);
    rect(g, GOLD[0], x + 1, y + 1, 5, low - 4 - y);
    rect(g, GOLD[2], x + 2, y + 1, 1, low - 4 - y);
    rect(g, GOLD[1], x + 4, y + 1, 2, low - 4 - y);
    rect(g, INK, x + 2, Math.min(low - 8, y + 5), 3, 2);
  }
  for (const x of [6, w - 10]) {
    rect(g, GOLD[1], x, 10, 4, low - 11);
    rect(g, GOLD[2], x, 10, 1, low - 11);
  }
}

function poster(g, w, low, t) {
  const m = w / 2;
  const cy = Math.round((10 + low) / 2);
  const x0 = 7;
  const x1 = w - 7;
  rect(g, GOLD[1], x0 - 1, 10, x1 - x0 + 2, low - 12);
  for (let y = 11; y < low - 3; y++) for (let x = x0; x < x1; x++) {
    const a = Math.atan2(y + 0.5 - cy, x + 0.5 - m) / (Math.PI * 2) + 1;
    rect(g, (a * 14) % 1 < 0.5 ? "#fff0d0" : t[2], x, y, 1, 1);
  }
  const R = Math.min(9, Math.floor((low - 14) / 2));
  disc(g, INK, m - 1, cy + 1, R);
  disc(g, "#3f4468", m - 1.6, cy + 0.6, R - 1);
  disc(g, "#666d92", m - 4, cy - 2, 2.4, 1.6);
  line(g, INK, Math.round(m + R * 0.5), Math.round(cy - R * 0.7), Math.round(m + R * 0.9), Math.round(cy - R - 1), 2);
  rect(g, "#ffd34d", Math.round(m + R * 0.9), Math.round(cy - R - 1), 3, 3);
  rect(g, "#fff4e2", m - 5, cy - 1, 8, 4);
  rect(g, "#fff4e2", m - 3, cy + 3, 4, 2);
  rect(g, INK, m - 4, cy, 2, 2);
  rect(g, INK, m, cy, 2, 2);
}

function free(w, wells) {
  const out = [];
  let at = 4;
  for (const [a, b] of [...wells].sort((p, q) => p[0] - q[0])) {
    out.push([at, a - 1]);
    at = b + 1;
  }
  out.push([at, w - 4]);
  return out.filter(([a, b]) => b - a >= (wells.length ? 20 : 15));
}

function niche(g, [x0, x1, y1]) {
  rect(g, INK, x0 - 1, 6, x1 - x0 + 2, y1 - 4);
  rect(g, GOLD[0], x0, 6, x1 - x0, y1 - 6);
  rect(g, GOLD[1], x1 - 1, 6, 1, y1 - 6);
  rect(g, "#34203c", x0 + 1, 6, x1 - x0 - 2, y1 - 6);
  rect(g, "#4a2c50", x0 + 1, 11, x1 - x0 - 2, y1 - 11);
  rect(g, GOLD[2], x0, y1 - 2, x1 - x0, 1);
  rect(g, GOLD[0], x0, y1 - 1, x1 - x0, 2);
}

function boxCar(g, w, h, k, keys, wells = []) {
  const t = PAINTS[k % PAINTS.length];
  const b = h - FRAME - 1;
  rect(g, INK, 3, 5, w - 6, b - 3);
  rect(g, t[0], 4, 6, w - 8, b - 5);
  rect(g, t[1], 4, 6, w - 8, 3);
  rect(g, t[2], 4, 9, 1, b - 9);
  rect(g, t[1], w - 5, 9, 1, b - 9);
  if (b > 24) lozenges(g, 4, b - 7, w - 8, ["#fff0d0", t[1]]);
  const low = b > 24 ? b - 9 : b - 1;
  if (!wells.length && k % 5 === 2 && b > 26 && w > 56) calliope(g, w, low);
  else if (!wells.length && k % 5 === 4 && b > 32 && w > 56) poster(g, w, low, t);
  else {
    const rows = Math.max(1, Math.floor((low - 8) / 21));
    for (let q = 0; q < rows; q++) {
      const top = 10 + q * 21;
      const tall = Math.min(18, low - top - (rows > 1 ? 0 : 0));
      if (tall < 8) continue;
      let seat = 0;
      for (const [a, z] of top < 30 ? free(w, wells) : [[4, w - 4]]) {
        const n = Math.max(1, Math.floor((z - a) / 21));
        const step = (z - a) / n;
        for (let i = 0; i < n; i++) {
          windowArt(g, Math.round(a + step * (i + 0.5)) - 8, top, 16, tall, seat++ + k + q * 2);
          if (!i) continue;
          const x = Math.round(a + step * i) - 1;
          rect(g, GOLD[1], x, top - 1, 3, tall + 2);
          rect(g, GOLD[0], x, top - 1, 2, tall + 2);
          rect(g, GOLD[2], x, top - 1, 1, tall + 2);
        }
      }
    }
    if (rows > 1) for (let q = 1; q < rows; q++) rect(g, t[1], 5, 8 + q * 21, w - 10, 1);
  }
  for (const q of wells) niche(g, q);
  roof(g, w, ROOF);
}

function flatCar(g, w, h, k) {
  const b = h - FRAME - 1;
  if (b > 14) {
    for (let i = 0; 11 + i * 24 + 17 < w; i++) {
      const s = hash(i * 13 + w + k);
      const x = 11 + i * 24;
      const t = [["#c98448", "#8e5630", "#f0b878"], ["#5a7a9c", "#3c5678", "#8fb4d4"], ["#b9604a", "#84403a", "#e8907a"]][s % 3];
      outlineBox(g, x, 8, 17, b - 6, t[0], INK);
      rect(g, t[2], x + 1, 9, 15, 1);
      rect(g, t[1], x + 1, 9, 2, b - 9);
      rect(g, t[1], x + 14, 9, 2, b - 9);
      for (let i2 = 0; i2 < b - 10; i2 += 1) rect(g, t[1], x + 3 + Math.round((i2 * 9) / Math.max(1, b - 11)), 9 + i2, 2, 1);
    }
  }
  rect(g, INK, 0, 0, w, 9);
  rect(g, "#e6b07a", 0, 1, w, 7);
  rect(g, INK, 0, 0, 1, 9);
  rect(g, INK, w - 1, 0, 1, 9);
  rect(g, "#fff0c8", 1, 1, w - 2, 1);
  rect(g, "#ffd59c", 1, 2, w - 2, 1);
  rect(g, "#a86c3a", 1, 6, w - 2, 2);
  for (let x = 9; x < w - 3; x += 10) rect(g, "#a86c3a", x, 2, 1, 4);
  for (let x = 5; x < w - 6; x += 24) {
    rect(g, INK, x, 7, 5, b - 6);
    rect(g, STEEL[1], x + 1, 7, 3, b - 7);
    rect(g, STEEL[2], x + 1, 7, 1, b - 7);
  }
}

function podium(g, w, h, k, wells) {
  const b = h - FRAME - 1;
  const t = PAINTS[k % PAINTS.length];
  rect(g, INK, 1, 4, w - 2, b - 3);
  rect(g, "#fff0d4", 2, 5, w - 4, b - 5);
  const n = w > 24 ? 5 : 3;
  for (let i = 0; i < n; i += 2) {
    const x0 = 2 + Math.round((i * (w - 4)) / n);
    const x1 = 2 + Math.round(((i + 1) * (w - 4)) / n);
    rect(g, t[0], x0, 5, x1 - x0, b - 5);
  }
  rect(g, t[1], w - 4, 5, 2, b - 5);
  if (b > 34) {
    const y = Math.round(b * 0.55);
    rect(g, INK, 1, y - 1, w - 2, 5);
    rect(g, GOLD[0], 2, y, w - 4, 3);
    rect(g, GOLD[2], 2, y, w - 4, 1);
  }
  rect(g, INK, 0, b - 4, w, 6);
  rect(g, GOLD[0], 1, b - 3, w - 2, 4);
  rect(g, GOLD[2], 1, b - 3, w - 2, 1);
  for (const q of wells) niche(g, q);
  roof(g, w, ["#fff0d4", "#d8bc94", "#fffaf0"]);
}

function drumCar(g, w, h, k, keys, wells = []) {
  if (w < 56) return podium(g, w, h, k, wells);
  const b = h - FRAME - 1;
  const t = [PAINTS[0], PAINTS[1]][k % 2];
  rect(g, INK, 2, 5, w - 4, b - 4);
  rect(g, t[0], 3, 6, w - 6, b - 6);
  for (let x = 3; x < w - 3; x++) {
    const u = (x - 3) / (w - 6);
    if (u < 0.04) rect(g, t[2], x, 6, 1, b - 6);
    if (u > 0.95) rect(g, t[1], x, 6, 1, b - 6);
  }
  const y0 = 12;
  const y1 = b - 6;
  const n = Math.max(2, Math.round((w - 10) / 20));
  const step = (w - 10) / n;
  for (let i = 0; i < n; i++) {
    const a = 5 + step * i;
    for (const [p, q] of [[a, a + step / 2], [a + step, a + step / 2]]) {
      line(g, INK, Math.round(p) - 1, y0 + 1, Math.round(q) - 1, y1, 3);
    }
  }
  for (let i = 0; i < n; i++) {
    const a = 5 + step * i;
    for (const [p, q] of [[a, a + step / 2], [a + step, a + step / 2]]) line(g, "#fff4d8", Math.round(p) - 1, y0 + 1, Math.round(q) - 1, y1, 2);
  }
  for (const y of [7, b - 5]) {
    rect(g, INK, 1, y - 1, w - 2, 7);
    rect(g, GOLD[0], 2, y, w - 4, 5);
    rect(g, GOLD[2], 2, y, w - 4, 1);
    rect(g, GOLD[1], 2, y + 3, w - 4, 2);
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.round(5 + step * i) - 2;
    for (const y of [8, b - 5]) {
      rect(g, INK, x - 1, y, 6, 5);
      rect(g, "#fff4d8", x, y + 1, 4, 3);
    }
  }
  for (const q of wells) niche(g, q);
  roof(g, w, ["#fff0d4", "#d8bc94", "#fffaf0"]);
}

function pianoKeys(g, w, h, keys) {
  const b = h - FRAME - 1;
  const L = ["#2c3050", "#1c1f38", "#4c547e"];
  const x0 = Math.max(5, keys[0] - 3);
  const last = keys[keys.length - 1] + 8;
  const x1 = last > w - 8 ? last : last + 3;
  rect(g, INK, 1, 4, w - 2, b - 2);
  rect(g, L[0], 2, 5, w - 4, b - 4);
  rect(g, INK, x0 - 1, -2, x1 - x0 + 2, 14);
  rect(g, "#8c2f45", x0, -1, x1 - x0, 12);
  for (let i = 0; i + 1 < keys.length; i++) {
    const a = keys[i] + 8;
    const c = keys[i + 1];
    if (i % 7 === 2) {
      rect(g, "#e8dccb", a, -2, c - a, 11);
      rect(g, INK, Math.round((a + c) / 2), -3, 1, 12);
      continue;
    }
    rect(g, INK, a - 1, -4, c - a + 2, 10);
    rect(g, "#4c547e", a, -3, 1, 7);
  }
  for (const [a, c] of [[0, x0], [x1, w]]) {
    if (c - a < 4) continue;
    outlineBox(g, a, 0, c - a, 14, L[0], INK);
    rect(g, L[2], a + 1, 1, c - a - 2, 2);
  }
  rect(g, INK, 1, 12, w - 2, 5);
  rect(g, GOLD[0], 2, 13, w - 4, 3);
  rect(g, GOLD[2], 2, 13, w - 4, 1);
  const m = Math.round(w / 2);
  if (b < 28) return;
  for (let x = 8; x < w - 20; x += 24) {
    if (Math.abs(x + 7 - m) < 16) continue;
    rect(g, L[1], x, 20, 16, b - 24);
    rect(g, L[2], x, 20, 16, 1);
    rect(g, GOLD[0], x + 7, 22, 2, Math.max(1, b - 28));
  }
  for (const x of [m - 7, m - 1, m + 5]) {
    rect(g, INK, x - 1, b - 9, 5, 9);
    rect(g, GOLD[0], x, b - 8, 3, 7);
    rect(g, GOLD[2], x, b - 8, 1, 7);
  }
}

function pianoCar(g, w, h, k, keys) {
  if (keys && keys.length > 1) return pianoKeys(g, w, h, keys);
  const b = h - FRAME - 1;
  const L = ["#2c3050", "#1c1f38", "#4c547e"];
  rect(g, INK, 1, 5, w - 2, b - 3);
  rect(g, L[0], 2, 6, w - 4, b - 5);
  rect(g, L[2], 2, 21, w - 4, 1);
  const kb = Math.min(18, b - 4);
  rect(g, INK, 5, 6, w - 10, kb - 5);
  const n = Math.max(4, Math.round((w - 12) / 6));
  const at = (i) => 6 + Math.round((i * (w - 12)) / n);
  for (let i = 0; i < n; i++) {
    rect(g, "#fff8ea", at(i), 6, at(i + 1) - at(i) - 1, kb - 7);
    rect(g, "#d8c8b4", at(i), kb - 3, at(i + 1) - at(i) - 1, 1);
  }
  for (let i = 1; i < n; i++) if (![0, 3].includes(i % 7)) rect(g, INK, at(i) - 2, 6, 3, Math.round((kb - 7) * 0.62));
  if (b > 26) {
    rect(g, INK, 2, kb + 1, w - 4, 1);
    rect(g, GOLD[0], 4, kb + 3, w - 8, 1);
    rect(g, GOLD[1], 4, b - 4, w - 8, 1);
    const m = Math.round(w / 2);
    for (let x = 14; x < w - 14; x += 26) {
      if (Math.abs(x + 6 - m) < 14) continue;
      rect(g, L[1], x, kb + 6, 14, b - kb - 13);
      rect(g, L[2], x, kb + 6, 14, 1);
      rect(g, GOLD[0], x + 6, kb + 8, 2, Math.max(1, b - kb - 17));
    }
    for (const x of [m - 7, m - 1, m + 5]) {
      rect(g, INK, x - 1, b - 9, 5, 9);
      rect(g, GOLD[0], x, b - 8, 3, 7);
      rect(g, GOLD[2], x, b - 8, 1, 7);
    }
  }
  roof(g, w, ["#ffffff", "#c9b8a8", "#ffffff"]);
}

function xyloCar(g, w, h) {
  const b = h - FRAME - 1;
  rect(g, INK, 2, 5, w - 4, b - 3);
  rect(g, "#3a2c4c", 3, 6, w - 6, b - 5);
  const n = Math.max(2, Math.floor((w - 20) / 10));
  const gap = (w - 20 - n * 6) / (n + 1);
  for (let i = 0; i < n; i++) {
    const x = 10 + Math.round(gap + i * (6 + gap));
    const len = Math.round((b - 9) * (1 - (0.55 * i) / n));
    rect(g, INK, x - 1, 6, 8, len + 1);
    rect(g, GOLD[0], x, 6, 6, len);
    rect(g, GOLD[2], x + 1, 6, 1, len);
    rect(g, GOLD[1], x + 4, 6, 2, len);
    rect(g, INK, x, 6 + len - 3, 6, 1);
  }
  rect(g, INK, 2, b - 4, w - 4, 6);
  rect(g, "#c9783f", 3, b - 3, w - 6, 4);
  rect(g, "#f0b070", 3, b - 3, w - 6, 1);
  for (const x of [2, w - 9]) {
    rect(g, INK, x - 1, 5, 9, b - 3);
    rect(g, "#c9783f", x, 6, 7, b - 5);
    rect(g, "#f0b070", x, 6, 2, b - 5);
    rect(g, "#8a4a2c", x + 5, 6, 2, b - 5);
  }
  roof(g, w, ["#e8a060", "#a8623a", "#ffd8a0"]);
}

function coalCar(g, w, h) {
  const b = h - FRAME - 1;
  rect(g, INK, 1, 7, w - 2, b - 5);
  rect(g, "#4d5a86", 2, 8, w - 4, b - 7);
  rect(g, "#7c8cbc", 2, 12, w - 4, 1);
  rect(g, "#384268", 2, b - 5, w - 4, 5);
  const badges = w > 76 ? 3 : 1;
  const m = Math.round(w / 2);
  const side = badges * 7 + 4;
  const ribs = [];
  for (let x = m - side - 6; x > 6; x -= 22) ribs.push(x, w - x - 6);
  for (const x of ribs) {
    rect(g, INK, x, 12, 6, b - 11);
    rect(g, "#6474a4", x + 1, 12, 4, b - 11);
    rect(g, "#8f9ecc", x + 1, 12, 1, b - 11);
  }
  if (b > 24) {
    for (let i = badges > 1 ? -1 : 0; i < (badges > 1 ? 2 : 1); i++) {
      const x = m + i * 14;
      disc(g, INK, x, 22, 6);
      disc(g, i || badges < 2 ? GOLD[0] : "#ff6a5a", x, 22, 5);
      disc(g, "#fff4d8", x, 22, 3);
      disc(g, INK, x, 22, 1.4);
    }
  }
  const lumps = [];
  for (let x = 6; x < w - 5; x += 7) lumps.push([x + (hash(x) % 3), 4 + (hash(x * 3) % 2), 4.6]);
  g.drawImage(inked(w, 15, (q) => {
    for (const [x, y, r] of lumps) disc(q, "#363a56", x, y + 3, r, r + 0.6);
    rect(q, "#363a56", 4, 4, w - 8, 10);
    for (const [x, at] of lumps) {
      const y = at + 2;
      rect(q, "#6a7198", x - 2, y - 2, 3, 1);
      rect(q, "#54597c", x - 3, y - 1, 5, 1);
      rect(q, "#23263c", x + 2, y + 2, 2, 2);
    }
  }), 0, -3);
  rect(g, INK, 0, 8, w, 5);
  rect(g, GOLD[0], 1, 9, w - 2, 3);
  rect(g, GOLD[2], 1, 9, w - 2, 1);
}

function engineCar(g, w, h) {
  const b = h - FRAME - 1;
  const T = ["#2f7f6c", "#1f5a54", "#5fc09a", "#a8e8c0"];
  const RED = ["#e2504a", "#a8303c", "#ff8f78"];
  const f = w - 26;
  const bx = 58;
  const W = w + 12;
  const H = UP + h;
  const part = (draw) => g.drawImage(inked(W, H, (q) => {
    q.save();
    q.translate(0, UP);
    draw(q);
    q.restore();
  }), 0, 0);
  const tube = (q, t, x, y, n, tall) => {
    rect(q, t[0], x, y, n, tall);
    rect(q, t[2], x, y, Math.max(1, Math.round(n * 0.3)), tall);
    rect(q, t[1], x + n - Math.max(1, Math.round(n * 0.3)), y, Math.max(1, Math.round(n * 0.3)), tall);
  };
  part((q) => {
    rect(q, STEEL[3], 4, b + 1, f + 12, 5);
    rect(q, STEEL[1], 4, b + 1, f + 12, 1);
    rect(q, "#363d54", bx, 24, f - bx + 16, b - 23);
  });
  part((q) => {
    for (let y = 26; y < h - 3; y++) {
      const u = (y - 26) / (h - 29);
      const n = Math.round(9 + 17 * u ** 1.2);
      rect(q, RED[1], f + 9, y, n, 1);
      for (let i = 0; i < 4; i++) {
        const x = Math.round(((i + 0.5) * n) / 4);
        rect(q, GOLD[0], f + 8 + x, y, 2, 1);
      }
    }
    rect(q, RED[0], f + 8, 25, 12, 4);
    rect(q, RED[2], f + 8, 25, 12, 1);
    rect(q, RED[0], f + 9, h - 5, 27, 2);
  });
  part((q) => tube(q, RED, f, -33, 11, 14));
  part((q) => {
    rect(q, GOLD[0], f - 4, -38, 19, 6);
    rect(q, GOLD[2], f - 4, -38, 19, 2);
    rect(q, GOLD[1], f - 4, -33, 19, 1);
  });
  part((q) => {
    rect(q, GOLD[1], f - 2, -25, 15, 3);
    rect(q, GOLD[0], f - 2, -25, 15, 1);
  });
  part((q) => {
    disc(q, GOLD[0], bx + 24, -22, 9, 11);
    rect(q, GOLD[1], bx + 30, -27, 2, 5);
    disc(q, GOLD[2], bx + 20.5, -26, 2.6, 3.4);
    rect(q, GOLD[0], bx + 12, -22, 24, 3);
    rect(q, GOLD[2], bx + 12, -22, 24, 1);
  });
  part((q) => {
    rect(q, GOLD[0], bx + 56, -30, 5, 10);
    rect(q, GOLD[2], bx + 56, -30, 1, 10);
    rect(q, GOLD[1], bx + 60, -30, 1, 10);
    disc(q, GOLD[0], bx + 58.5, -31, 4, 2.6);
    rect(q, GOLD[2], bx + 56, -33, 3, 1);
    rect(q, GOLD[1], bx + 52, -23, 13, 3);
    rect(q, GOLD[0], bx + 52, -23, 13, 1);
  });
  part((q) => {
    rect(q, T[0], bx - 1, -20, f - bx + 1, 40);
    rect(q, mix(T[0], T[2], 0.45), bx - 1, -20, f - bx + 1, 3);
    rect(q, T[2], bx - 1, -17, f - bx + 1, 5);
    rect(q, T[3], bx - 1, -16, f - bx + 1, 2);
    rect(q, mix(T[0], T[1], 0.5), bx - 1, 5, f - bx + 1, 6);
    rect(q, T[1], bx - 1, 11, f - bx + 1, 9);
    const n = Math.max(2, Math.round((f - bx) / 30));
    for (let i = 0; i < n; i++) {
      const x = Math.round(bx + 6 + (i * (f - bx - 16)) / (n - 1));
      rect(q, INK, x - 1, -20, 6, 40);
      rect(q, GOLD[0], x, -20, 4, 40);
      rect(q, GOLD[1], x + 3, -20, 1, 40);
      rect(q, GOLD[2], x, -17, 4, 5);
      rect(q, GOLD[1], x, 11, 4, 9);
    }
    rect(q, INK, bx, -6, f - bx, 3);
    rect(q, STEEL[2], bx, -5, f - bx, 1);
  });
  part((q) => {
    rect(q, STEEL[1], f, -22, 17, 43);
    rect(q, STEEL[0], f, -22, 17, 9);
    rect(q, STEEL[2], f, -19, 17, 2);
    rect(q, STEEL[3], f, 8, 17, 13);
    rect(q, STEEL[2], f, -22, 1, 43);
    for (const y of [-11, -3, 5, 13]) {
      rect(q, STEEL[2], f + 3, y, 2, 2);
      rect(q, INK, f + 3, y + 2, 2, 1);
    }
  });
  part((q) => {
    rect(q, STEEL[3], f + 18, -4, 3, 20);
    rect(q, STEEL[1], f + 18, -2, 2, 14);
    rect(q, GOLD[0], f + 21, 4, 3, 4);
    rect(q, GOLD[2], f + 21, 4, 3, 1);
  });
  part((q) => {
    rect(q, GOLD[0], f + 18, -20, 9, 13);
    rect(q, GOLD[2], f + 18, -20, 9, 2);
    rect(q, GOLD[1], f + 18, -9, 9, 2);
    rect(q, GOLD[0], f + 20, -22, 5, 2);
  });
  part((q) => {
    rect(q, "#fff0a0", f + 28, -21, 4, 15);
    rect(q, "#ffffff", f + 28, -19, 2, 11);
  });
  part((q) => {
    rect(q, RED[0], bx - 1, 20, f - bx + 24, 6);
    rect(q, RED[2], bx - 1, 20, f - bx + 24, 1);
    rect(q, GOLD[0], bx - 1, 22, f - bx + 24, 1);
    rect(q, RED[1], bx - 1, 24, f - bx + 24, 2);
  });
  part((q) => {
    rect(q, STEEL[0], f - 28, 28, 25, 7);
    rect(q, STEEL[2], f - 28, 28, 25, 2);
    rect(q, STEEL[1], f - 28, 33, 25, 2);
    for (const x of [f - 28, f - 6]) {
      rect(q, GOLD[0], x, 27, 3, 9);
      rect(q, GOLD[2], x, 27, 3, 2);
    }
  });
  part((q) => {
    rect(q, T[0], 2, 4, bx - 4, b - 4);
    rect(q, T[2], 2, 4, 1, b - 4);
    rect(q, T[1], 2, b - 4, bx - 4, 4);
    rect(q, T[1], bx - 4, 4, 2, b - 4);
  });
  outlineBox(g, 7, UP + 10, bx - 14, b - 16, GOLD[0], INK);
  rect(g, RED[1], 9, UP + 12, bx - 18, b - 20);
  rect(g, RED[0], 9, UP + 13, bx - 18, b - 21);
  const c = Math.round(bx / 2);
  paw(g, c - 3, UP + Math.round((b + 4) / 2) - 3, "#fff4d8");
  for (const x of [14, bx - 17]) {
    rect(g, GOLD[0], x, UP + Math.round((b + 4) / 2) - 2, 3, 3);
    rect(g, GOLD[2], x, UP + Math.round((b + 4) / 2) - 2, 3, 1);
  }
  g.save();
  g.translate(0, UP);
  roof(g, bx, ROOF);
  g.restore();
}

const CARS = { box: boxCar, flat: flatCar, drum: drumCar, piano: pianoCar, xylo: xyloCar, coal: coalCar, engine: engineCar };
export const CAR_KINDS = Object.keys(CARS);

export function carArt(kind, wTiles, hTiles, k = 0, keys = null, wells = []) {
  const w = Math.round(wTiles * TILE);
  const h = Math.round(hTiles * TILE);
  const c = canvas(kind === "piano" || wide(kind) ? w + 12 : w, h + UP);
  const g = c.getContext("2d");
  g.save();
  if (!wide(kind)) {
    g.translate(0, UP);
    CARS[kind](g, w, h, k, keys, wells);
  } else CARS[kind](g, w, h, k);
  g.restore();
  return { art: c, up: UP };
}

export function insideCar(L, s) {
  const rail = railOf(L);
  return (L.cars || []).some((c) => s.x >= c.x - 0.01 && s.x + s.w <= c.x + c.w + 0.01 && s.y >= c.y - 0.01 && s.y < rail);
}

function coupling(g, x0, x1, y) {
  const w = x1 - x0;
  if (w < 4) return;
  const c = inked(w + 8, 16, (q) => {
    const n = Math.max(1, Math.round(w / 8));
    for (let i = 0; i < n; i++) {
      const x = 4 + Math.round((i * w) / n);
      const ww = Math.round(((i + 1) * w) / n) - Math.round((i * w) / n);
      rect(q, STEEL[i % 2 ? 1 : 0], x, 4, ww, i % 2 ? 3 : 5);
      rect(q, STEEL[2], x, 4, ww, 1);
    }
    for (const x of [1, w + 4]) {
      rect(q, STEEL[1], x, 2, 4, 9);
      rect(q, STEEL[2], x, 2, 1, 9);
    }
  });
  g.drawImage(c, x0 - 4, y);
}

const BED = {
  6: { gravel: ["#59627f", "#434b68", "#7a86a6"], tie: ["#7a5a48", "#53403c"], deep: "#2a3048" },
  8: { gravel: ["#e4ecfa", "#bccbe8", "#ffffff"], tie: ["#8a6450", "#5e4744"], deep: "#8fa2cc" },
};

export function trackArt(theme) {
  const B = BED[theme];
  return plain(64, 16, (g) => {
    rect(g, B.gravel[1], 0, 3, 64, 13);
    for (let i = 0; i < 70; i++) {
      const x = hash(i * 7) % 64;
      const y = 5 + (hash(i * 7 + 2) % 8);
      rect(g, B.gravel[i % 3 ? 0 : 2], x, y, Math.min(2, 64 - x), 1);
    }
    for (let x = 4; x < 64; x += 16) {
      rect(g, INK, x, 3, 9, 6);
      rect(g, B.tie[0], x + 1, 4, 7, 3);
      rect(g, B.tie[1], x + 1, 7, 7, 1);
    }
    rect(g, INK, 0, 0, 64, 4);
    rect(g, STEEL[2], 0, 1, 64, 1);
    rect(g, STEEL[1], 0, 2, 64, 1);
    rect(g, B.deep, 0, 14, 64, 2);
    for (let x = 0; x < 64; x++) if (BAYER[(x % 4) + 4] < 8) rect(g, B.deep, x, 13, 1, 1);
  });
}

export function drawBed(g, L, W, H, themeAt) {
  const y = Math.round(railOf(L) * TILE);
  for (let x = 0; x < W; x++) {
    const B = BED[themeAt(x / TILE) === 8 ? 8 : 6];
    rect(g, B.gravel[1], x, y, 1, H - y);
    rect(g, B.gravel[0], x, y + 5, 1, 1);
    rect(g, B.gravel[2], x, y + 7, 1, 1);
    rect(g, B.gravel[0], x, y + 10, 1, 1);
    rect(g, B.deep, x, y + 13, 1, H - y - 13);
    rect(g, INK, x, y, 1, 4);
    rect(g, STEEL[2], x, y + 1, 1, 1);
    rect(g, STEEL[1], x, y + 2, 1, 1);
  }
}

const joined = (a, b) => a && b && b.x - (a.x + a.w) < 1.6;
const slim = (c) => c.kind !== "engine" && c.w < 4.5;

function berth(L, c) {
  if (c.kind !== "drum" || !slim(c)) return [c.x, c.w];
  const over = (L.drums || []).filter((d) => Math.abs(d.y - c.y) < 0.8 && d.x + d.w > c.x && d.x < c.x + c.w);
  const x = Math.min(c.x, ...over.map((d) => d.x));
  return [x, Math.max(c.x + c.w, ...over.map((d) => d.x + d.w + (c.x + c.w - d.x - d.w < 0.25 && c.w > d.w ? 0.25 : 0))) - x];
}

function trains(L) {
  const cars = [...(L.cars || [])].sort((a, b) => a.x - b.x);
  const sets = [];
  cars.forEach((c, i) => {
    const last = sets[sets.length - 1];
    if (slim(c) && last && slim(last[last.length - 1].c) && joined(last[last.length - 1].c, c)) last.push({ c, i });
    else sets.push([{ c, i }]);
  });
  return sets.map((set) => {
    const x = Math.round(berth(L, set[0].c)[0] * TILE);
    const end = berth(L, set[set.length - 1].c);
    return { set, x, w: Math.round((end[0] + end[1]) * TILE) - x, y: Math.max(...set.map((q) => q.c.y)) };
  });
}

function chassis(t, rail) {
  const h = rail - Math.round(t.y * TILE);
  const one = t.set[0].c;
  return { h, spots: wheelSpots(t.set.length > 1 ? "group" : one.kind, t.w / TILE, h / TILE) };
}

function snowCap(g, x, y, w, seed, wells) {
  let at = 2 + (hash(seed * 31) % 5);
  for (let i = 0; at < w - 8; i++) {
    const s = hash(seed * 97 + i * 13);
    const next = Math.min(w, ...wells.filter(([, b]) => b > at).map(([a]) => a - 2));
    const len = Math.min(next - 2 - at, 12 + (s % 17));
    if (len < 7) {
      const well = wells.find(([a, b]) => b > at && a - 2 === next);
      if (!well) return;
      at = well[1] + 3;
      continue;
    }
    for (let k = 0; k < len; k++) {
      const deep = 2 + Math.min(2, k, len - 1 - k);
      rect(g, "#ffffff", x + at + k, y + 3, 1, deep);
      rect(g, "#b4c6ea", x + at + k, y + 3 + deep, 1, 1);
    }
    at += len + 5 + ((s >>> 6) % 14);
  }
}

export function drawCars(g, L, themeAt) {
  const rail = Math.round(railOf(L) * TILE);
  const sets = trains(L);
  for (let i = 1; i < sets.length; i++) {
    const x0 = sets[i - 1].x + sets[i - 1].w;
    const x1 = sets[i].x;
    if (x1 - x0 < 12 * TILE) coupling(g, x0 - 3, x1 + 3, rail - FRAME - 3);
  }
  for (const t of sets) {
    for (const { c, i } of t.set) {
      const [cx, span] = berth(L, c);
      const x = Math.round(cx * TILE);
      const y = Math.round(c.y * TILE);
      const keys = (L.steps || []).filter((s) => s.kind === "key" && s.x >= c.x - 0.6 && s.x + s.w <= c.x + c.w + 1.1).map((s) => Math.round(s.x * TILE) - x).sort((a, b) => a - b);
      const cw = Math.round(span * TILE);
      const wells = (L.drums || []).filter((d) => Math.abs(d.y - c.y) < 0.8 && d.x + d.w > cx && d.x < cx + span).map((d) => {
        const at = Math.round(d.x * TILE) - x;
        return [Math.max(4, at - 1), Math.min(cw - 4, at + Math.round(d.w * TILE) + 1), Math.round(d.y * TILE) - y + Math.round(d.w * 5) + 5];
      });
      const { art, up } = carArt(c.kind, span, rail / TILE - c.y, i, keys, wells);
      g.drawImage(art, x, y - up);
      if (themeAt(c.x + 1) === 8 && !(c.kind === "drum" && cw < 56) && ["box", "flat", "drum", "engine"].includes(c.kind)) snowCap(g, x, y, c.kind === "engine" ? 7 * TILE : cw, i, wells);
    }
    if (wide(t.set[0].c.kind)) continue;
    const { h, spots } = chassis(t, rail);
    const frame = canvas(t.w, h);
    under(frame.getContext("2d"), t.w, h, spots);
    g.drawImage(frame, t.x, rail - h);
  }
}

export function trainMarks(L) {
  const wheels = [];
  const smoke = [];
  const rail = Math.round(railOf(L) * TILE);
  for (const t of trains(L)) {
    const { h, spots } = chassis(t, rail);
    for (const [x, y, big] of spots) wheels.push([t.x + x, rail - h + y, big]);
    for (const { c } of t.set) if (c.kind === "engine") smoke.push([t.x + smokeSpot(c.w)[0], Math.round(c.y * TILE) + smokeSpot(c.w)[1]]);
  }
  return { wheels, smoke };
}

export function drawStands(g, L) {
  const roofs = L.solids.filter((s) => !s.plank);
  const below = (x, y) => Math.min(railOf(L), ...roofs.filter((s) => x >= s.x && x <= s.x + s.w && s.y > y).map((s) => s.y));
  const over = (x) => roofs.some((s) => x >= s.x + 0.3 && x <= s.x + s.w - 0.3);
  const near = (x, x0, x1) => {
    for (let k = 0; k < 3; k += 0.25) for (const q of [x + k, x - k]) if (q >= x0 && q <= x1 && over(q)) return q;
    return x;
  };
  const post = (x, y0, y1) => {
    if (y1 - y0 < 4) return;
    rect(g, INK, x - 2, y0, 5, y1 - y0);
    rect(g, "#c98a4b", x - 1, y0, 3, y1 - y0);
    rect(g, "#f0c086", x - 1, y0, 1, y1 - y0);
  };
  for (const s of L.solids) {
    if (!s.plank || s.w < 2) continue;
    const n = Math.max(1, Math.round(s.w / 5));
    for (let i = 0; i <= n; i++) {
      const x = near(s.x + 0.6 + ((s.w - 1.2) * i) / n, s.x + 0.4, s.x + s.w - 0.4);
      post(Math.round(x * TILE), Math.round((s.y + 1) * TILE), Math.round(below(x, s.y + 1) * TILE));
    }
  }
  for (const d of L.drums || []) {
    const x = d.x + d.w / 2;
    const floor = below(x, d.y);
    if (floor - d.y > 2) post(Math.round(x * TILE), Math.round((d.y + d.w * 0.625) * TILE), Math.round(floor * TILE));
  }
  const list = (L.steps || []).filter((s) => s.kind === "xylo").sort((a, b) => a.x - b.x);
  const mid = (s) => [Math.round((s.x + s.w / 2) * TILE), Math.round(s.y * TILE) + 20];
  const roofAt = (x) => Math.round(below(x / TILE, 4) * TILE);
  const rail = Math.round(railOf(L) * TILE);
  const runs = [];
  for (const s of list) {
    const last = runs[runs.length - 1];
    if (last && s.x - last[last.length - 1].x < 3) last.push(s);
    else runs.push([s]);
  }
  for (const run of runs) {
    run.forEach((s, i) => {
      const [x, y] = mid(s);
      const floor = roofAt(x);
      if ((i % 3 === 0 || i === run.length - 1) && floor < rail) post(x, y, floor);
    });
    const beam = [];
    for (let i = 0; i + 1 < run.length; i++) {
      const [x0, y0] = mid(run[i]);
      const [x1, y1] = mid(run[i + 1]);
      for (let x = i ? x0 + 1 : x0 - 2; x <= (i + 2 === run.length ? x1 + 2 : x1); x++) beam.push([x, Math.round(y0 + ((y1 - y0) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))))]);
    }
    const on = beam.filter(([x, y]) => y < roofAt(x) && (roofAt(x) < rail || y < roofAt(x) - 6 * TILE));
    if (on.length) {
      for (const [x, y] of on) rect(g, INK, x, y - 1, 1, 6);
      rect(g, INK, on[0][0] - 1, on[0][1], 1, 4);
      rect(g, INK, on[on.length - 1][0] + 1, on[on.length - 1][1], 1, 4);
      for (const [x, y] of on) {
        rect(g, "#c98a4b", x, y, 1, 4);
        rect(g, "#f0c086", x, y, 1, 1);
      }
    }
    for (const s of run) {
      const [x, y] = mid(s);
      const w = Math.round(s.w * TILE);
      const n = Math.max(1, Math.round(w / 12));
      for (let i = 0; i < n; i++) {
        const under = (L.cars || []).filter((c) => c.x < s.x + s.w && c.x + c.w > s.x - 1 && c.y > s.y).pop();
        const edge = under ? Math.round((under.x + under.w) * TILE) : Infinity;
        const at = Math.round(s.x * TILE) + Math.round(((i + 0.5) * w) / n) - 3;
        const top = y - 14;
        const out = at + 6 > edge;
        const end = out ? Math.round(under.y * TILE) + 1 : Math.min(y, roofAt(x));
        if (out) {
          const from = edge - 8;
          rect(g, INK, from, end - 1, at + 6 - from, 6);
          rect(g, "#ffc53d", from + 1, end, at + 4 - from, 4);
          rect(g, "#fff0a0", from + 1, end, at + 4 - from, 1);
          rect(g, "#c4831f", from + 1, end + 3, at + 4 - from, 1);
        }
        if (end - top < 2) continue;
        rect(g, INK, at, top, 6, end - top + (end === y ? 1 : 0));
        rect(g, "#ffc53d", at + 1, top, 4, end - top);
        rect(g, "#fff0a0", at + 1, top, 1, end - top);
        rect(g, "#c4831f", at + 4, top, 1, end - top);
      }
    }
  }
}
