import { INK, canvas, rect, disc, inked, plain } from "./core.js";
import { drawText } from "./font.js";
import { dogSheet } from "./sprites.js";

const GHOST_BODY = [
  "....#####.....",
  "..##wwwww##...",
  ".#wwwwwwwww#..",
  "#wwwwwwwwwww#.",
  "#wwwwwwwwwww#.",
  "#wwwwwwwwwww#.",
  "#wwwwwwwwwww#.",
  "#wwwwwwwwwww#.",
  "#wwwwwwwwwww#.",
  "#wwwwwwwwwww#.",
  "#ww##ww##www#.",
  "##..##..##.##.",
];
const GHOST_HEM = ["#www##ww##ww#.", "##.##..##..##."];

function ghostBody(g, ox, oy, frame) {
  for (let y = 0; y < GHOST_BODY.length; y++) {
    const row = frame && y > 9 ? GHOST_HEM[y - 10] : GHOST_BODY[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === "#") rect(g, INK, ox + x, oy + y, 1, 1);
      else if (ch === "w") rect(g, y > 7 || x > 9 ? "#c9bff0" : "#efe9ff", ox + x, oy + y, 1, 1);
    }
  }
}

export function ghostArt(shy, frame) {
  const c = canvas(18, 14);
  const g = c.getContext("2d");
  const body = "#efe9ff";
  const ox = 2;
  ghostBody(g, ox, 0, frame);
  if (shy) {
    for (const [x, d] of [[ox + 2, 1], [ox + 10, -1]]) {
      rect(g, INK, x, 4, 1, 1);
      rect(g, INK, x + d, 5, 1, 1);
      rect(g, INK, x, 6, 1, 1);
      rect(g, INK, x + d, 4, 1, 1);
      rect(g, INK, x + d * 2, 5, 1, 1);
      rect(g, INK, x + d, 6, 1, 1);
    }
    rect(g, "#ff9fb4", ox + 1, 8, 2, 1);
    rect(g, "#ff9fb4", ox + 10, 8, 2, 1);
    for (let i = 0; i < 5; i++) rect(g, INK, ox + 4 + i, 8 - (i % 2), 1, 1);
    rect(g, INK, 0, 3, 2, 2);
    rect(g, INK, 15, 3, 2, 2);
    rect(g, body, 1, 3, 1, 1);
    rect(g, body, 15, 3, 1, 1);
    return c;
  }
  rect(g, INK, ox + 3, 4, 2, 3);
  rect(g, INK, ox + 8, 4, 2, 3);
  rect(g, "#ffffff", ox + 3, 4, 1, 1);
  rect(g, "#ffffff", ox + 8, 4, 1, 1);
  rect(g, INK, ox + 4, 8, 5, 2);
  rect(g, "#ffffff", ox + 5, 8, 1, 1);
  rect(g, INK, 0, 6, 2, 2);
  rect(g, INK, 15, 5 + frame, 2, 2);
  rect(g, body, 1, 6, 1, 1);
  rect(g, body, 15, 5 + frame, 1, 1);
  return c;
}


const LILAC = ["#efe9ff", "#c9bff0"];
const ROSE = ["#ffd2c6", "#ee9f98"];
const HOT = ["#ff8f78", "#dc5058"];

function spook(W, H, o) {
  const { cx, top, half, tall, tones, frame = 0, skew = 0, feet = 3, horns = 0 } = o;
  return inked(W, H, (g) => {
    const dome = Math.round(half * 0.9);
    for (let i = 0; i < tall; i++) {
      const y = top + i;
      const v = i < dome ? (dome - i - 0.5) / dome : 0;
      const w = Math.round(half * Math.sqrt(1 - v * v));
      const dx = Math.round((i - tall / 2) * skew);
      for (let x = -w; x < w; x++) {
        const hem = tall - 1 - i;
        const pos = (((x + half) / (half * 2)) * feet + (frame ? 0.5 : 0)) % 1;
        if (hem < 2 && pos > 0.62) continue;
        rect(g, x > half * 0.45 || hem < 3 ? tones[1] : tones[0], cx + x + dx, y, 1, 1);
      }
    }
    if (horns) for (const s of [-1, 1]) {
      const dx = Math.round((-tall / 2) * skew);
      rect(g, tones[1], cx + dx + (s < 0 ? -half + 1 : half - 3), top, 2, 3);
      rect(g, tones[1], cx + dx + (s < 0 ? -half : half - 1), top - 2, 1, 3);
    }
  });
}

export function ghostSkidArt() {
  const c = canvas(26, 17);
  const g = c.getContext("2d");
  const ox = 6;
  const oy = 1;
  ghostBody(g, ox, oy, 0);
  for (const x of [ox + 2, ox + 8]) {
    rect(g, INK, x, oy + 3, 3, 4);
    rect(g, "#ffffff", x, oy + 3, 2, 2);
  }
  rect(g, INK, ox + 5, oy + 7, 3, 3);
  rect(g, "#ff6a8c", ox + 6, oy + 8, 1, 1);
  rect(g, INK, ox - 2, oy + 2, 2, 2);
  rect(g, INK, ox + 13, oy + 2, 2, 2);
  rect(g, "#efe9ff", ox - 1, oy + 2, 1, 1);
  rect(g, "#efe9ff", ox + 13, oy + 2, 1, 1);
  rect(g, "#ffffff", ox + 16, oy + 7, 4, 1);
  rect(g, "#ffffff", ox + 15, oy + 11, 3, 1);
  return c;
}

export function grumpyArt(mode, frame) {
  const c = canvas(30, 24);
  const g = c.getContext("2d");
  if (mode === "sleep") {
    const low = frame ? 1 : 0;
    g.drawImage(spook(30, 24, { cx: 14, top: 9 + low, half: 8, tall: 14 - low, tones: ROSE, horns: 1 }), 0, 0);
    for (const x of [8, 15]) {
      rect(g, INK, x, 15 + low, 4, 1);
      rect(g, INK, x === 8 ? 11 : 15, 14 + low, 1, 1);
      rect(g, INK, x === 8 ? 8 : 18, 14 + low - 1 + 1, 1, 1);
    }
    rect(g, "#c9606a", 8, 11 + low, 2, 1);
    rect(g, "#c9606a", 10, 12 + low, 2, 1);
    rect(g, "#c9606a", 17, 11 + low, 2, 1);
    rect(g, "#c9606a", 15, 12 + low, 2, 1);
    rect(g, INK, 12, 18 + low, 3, 1);
    drawText(g, "z", 23, frame ? 0 : 2, "#ffffff");
    rect(g, "#ffffff", 21, frame ? 8 : 9, 3, 1);
    rect(g, "#ffffff", 22, frame ? 9 : 10, 1, 1);
    rect(g, "#ffffff", 21, frame ? 10 : 11, 3, 1);
    return c;
  }
  if (mode === "wake") {
    g.drawImage(spook(30, 24, { cx: 14, top: 9, half: 8, tall: 14, tones: ROSE, horns: 1 }), 0, 0);
    rect(g, INK, 8, 15, 4, 1);
    rect(g, INK, 8, 12, 4, 1);
    rect(g, INK, 15, 11, 5, 5);
    rect(g, "#ffffff", 16, 12, 3, 3);
    rect(g, INK, 17, 13, 2, 2);
    rect(g, INK, 11, 18, 5, 1);
    rect(g, INK, 13, 0, 4, 8);
    rect(g, "#ffd34d", 14, 1, 2, 3);
    rect(g, "#ffd34d", 14, 5, 2, 2);
    return c;
  }
  g.drawImage(spook(30, 24, { cx: 18, top: 7, half: 8, tall: 15, tones: HOT, frame, skew: -0.4, horns: 1, feet: 3 }), 0, 0);
  for (const [x, s] of [[15, 1], [22, -1]]) {
    rect(g, INK, x, 11, 5, 4);
    rect(g, "#fff0a0", x + 1, 12, 3, 2);
    rect(g, HOT[0], s > 0 ? x + 0 : x + 3, 11, 2, 1);
    rect(g, INK, s > 0 ? x : x + 3, 10, 2, 1);
    rect(g, INK, x + (s > 0 ? 3 : 1), 13, 1, 1);
    rect(g, INK, s > 0 ? x : x + 3, 12 - 1, 2, 1);
  }
  rect(g, INK, 14, 16, 11, 5);
  rect(g, "#8f1f3a", 15, 17, 9, 3);
  for (const x of [15, 18, 21]) rect(g, "#ffffff", x, 17, 2, 1);
  for (const x of [16, 20]) rect(g, "#ffffff", x, 19, 2, 1);
  for (const [x, y, r] of frame ? [[4, 11, 2.6], [7, 5, 2]] : [[5, 8, 2.6], [3, 15, 2]]) {
    disc(g, INK, x, y, r + 1);
    disc(g, "#ffffff", x, y, r);
  }
  return c;
}

const MOTH = [
  [
    ".###...#..#...###.",
    "#vvv#...##...#vvv#",
    "#vuvv#.####.#vvuv#",
    ".#vvvv#wwww#vvvv#.",
    "..#vv#wwwwww#vv#..",
    "...###wkwwkw###...",
    "....#swwwwwws#....",
    ".....#swwwws#.....",
    "......#ssss#......",
    ".......####.......",
  ],
  [
    "......#....#......",
    ".......#..#.......",
    ".####..####..####.",
    "#vvvv##wwww##vvvv#",
    "#vuvv#wwwwww#vvuv#",
    ".####wwkwwkww####.",
    "....#swwwwwws#....",
    ".....#swwwws#.....",
    "......#ssss#......",
    ".......####.......",
  ],
  [
    "......#....#......",
    ".......#..#.......",
    ".......####.......",
    "...###wwwwww###...",
    "..#vv#wwwwww#vv#..",
    ".#vvv#wkwwkw#vvv#.",
    "#vuv#swwwwwws#vuv#",
    "#vv#.#swwwws#.#vv#",
    ".##...#ssss#...##.",
    ".......####.......",
  ],
];

export function mothArt(frame) {
  const pal = { "#": INK, v: "#c4a8ff", u: "#ffcf6b", w: "#f7efff", s: "#c9bff0", k: "#e0355a" };
  return plain(18, 10, (g) => MOTH[frame].forEach((row, y) => [...row].forEach((ch, x) => pal[ch] && rect(g, pal[ch], x, y, 1, 1))));
}

export function echoSheet() {
  return dogSheet("#8a7cf0", true).canvas;
}

export const BIG_W = 76;
export const BIG_H = 72;

export function bigGhostArt(mode, frame) {
  const c = canvas(BIG_W, BIG_H);
  const g = c.getContext("2d");
  const lunge = mode === "lunge";
  const shy = mode === "shy";
  const tones = lunge ? ["#ffe4f0", "#e9a8d4", "#b86cb8"] : ["#efe9ff", "#c9bff0", "#9d8fdc"];
  const cx = 36;
  const lean = lunge ? 0.16 : 0.05;
  const shake = shy && frame ? 1 : 0;
  const half = 30;
  const top = lunge ? 3 : 5;
  const base = 68;
  const mid = top + 27;
  const shape = (y, x) => {
    const sx = x - cx - shake + (y - mid) * lean;
    if (y < mid) {
      const v = (y - mid) / (mid - top);
      return Math.abs(sx) <= half * Math.sqrt(Math.max(0, 1 - v * v)) ? sx : null;
    }
    const grow = half + ((y - mid) / (base - mid)) * 3;
    if (Math.abs(sx) > grow) return null;
    const wave = Math.sin(((sx + 40) / 66) * Math.PI * 7 + frame * 1.57);
    return y <= base - 5 + wave * 4 ? sx : null;
  };
  g.drawImage(inked(BIG_W, BIG_H, (q) => {
    for (let y = 1; y < BIG_H - 1; y++) {
      for (let x = 1; x < BIG_W - 1; x++) {
        const sx = shape(y + 0.5, x + 0.5);
        if (sx === null) continue;
        const lit = Math.hypot(sx + 6, (y - mid + 3) * 0.72);
        rect(q, lit > 37 ? tones[2] : lit < 26 ? tones[0] : tones[1], x, y, 1, 1);
      }
    }
  }), 0, 0);
  const o = cx + shake;
  const arm = (x, y, rx, ry) => {
    disc(g, INK, x, y, rx + 1, ry + 1);
    disc(g, tones[1], x, y, rx, ry);
    disc(g, tones[0], x - 1, y - 1, rx - 1.5, ry - 1.5);
  };
  if (shy) {
    const ex = o + 5;
    for (const [x, d] of [[ex - 11, -1], [ex + 9, 1]]) {
      disc(g, INK, x, top + 23, 6, 7);
      rect(g, "#ffffff", x - 3, top + 18, 3, 3);
      for (let i = 0; i < 9; i++) rect(g, INK, x + d * (i - 3) - 1, top + 11 + Math.round(i * 0.45), 2, 2);
      disc(g, "#ff9fb4", x + d * 5, top + 34, 5, 3);
    }
    for (const x of [ex - 12, ex + 10]) {
      arm(x, top + 28, 7, 5);
      for (const k of [-3, 0, 3]) rect(g, INK, x + k, top + 23, 1, 3);
    }
    for (let i = -7; i <= 7; i++) rect(g, INK, ex - 1 + i, top + 41 + [0, 1, 1, 0][(i + 8) % 4], 1, 2);
    rect(g, "#9ff0ff", o + 24, top + 6 + frame * 2, 3, 4);
    rect(g, "#ffffff", o + 24, top + 6 + frame * 2, 1, 2);
    return c;
  }
  if (lunge) {
    const ex = o + 6;
    for (const [x, s] of [[ex - 14, 1], [ex + 8, -1]]) {
      disc(g, INK, x + 4, top + 20, 8, 7);
      disc(g, "#fff0a0", x + 4, top + 21, 6, 5);
      disc(g, "#e0355a", x + 5, top + 22, 2.6, 3);
      rect(g, INK, x + 5, top + 21, 1, 2);
      for (let i = 0; i < 9; i++) rect(g, tones[0], x + (s > 0 ? i : 8 - i) - (s > 0 ? 1 : 0) - 1, top + 11, 2, Math.round(i * 0.75) + 1);
      for (let i = 0; i < 10; i++) rect(g, INK, x + (s > 0 ? i : 8 - i) - 1, top + 12 + Math.round(i * 0.75), 2, 2);
    }
    const open = frame ? 13 : 11;
    disc(g, INK, ex, top + 41, 18, open + 1);
    disc(g, "#5a1638", ex, top + 41, 16, open - 1);
    disc(g, "#ff6a8c", ex + 1, top + 41 + open * 0.55, 10, open * 0.4);
    rect(g, "#ffa0b8", ex - 4, top + 39 + Math.round(open * 0.45), 6, 1);
    for (let i = -2; i <= 2; i++) {
      const x = ex + i * 6;
      const y = top + 41 - Math.round((open - 1) * Math.sqrt(1 - (i * 6 / 17) ** 2));
      for (let k = 0; k < 5; k++) rect(g, "#ffffff", x - 2 + (k >> 1), y + k, 5 - (k >> 1) * 2, 1);
    }
    arm(o + 31, mid + 2 + frame, 6, 5);
    arm(o - 27, mid + 8 - frame, 6, 5);
    return c;
  }
  const ex = o + 5;
  for (const x of [ex - 11, ex + 9]) {
    disc(g, INK, x, top + 23, 6, 7);
    rect(g, "#ffffff", x - 3, top + 20, 3, 3);
    rect(g, "#ffffff", x + 2, top + 26, 1, 1);
    rect(g, tones[0], x - 7, top + 15, 14, 4);
    rect(g, INK, x - 6, top + 19, 12, 1);
  }
  for (let i = -13; i <= 13; i++) {
    const y = top + 41 - Math.round((i * i) / 26);
    const deep = Math.abs(i) < 9 ? 4 : Math.abs(i) < 12 ? 2 : 0;
    rect(g, INK, ex + i, y - 1, 1, deep + 3);
    if (deep) rect(g, i % 4 ? "#ffffff" : INK, ex + i, y, 1, deep);
  }
  const lift = [0, 1, 2, 1][frame];
  arm(o + 25, mid + 7 - lift, 6, 5);
  arm(o - 24, mid + 9 + lift - 2, 6, 5);
  return c;
}
