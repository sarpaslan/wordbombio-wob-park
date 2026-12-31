import { TILE, INK, canvas, rect, blob, hash, outlineBox, paw } from "./core.js";
import { THEMES, lookOf, showOf } from "./themes.js";
import { drawText } from "./font.js";

export function crateArt(wTiles, hTiles, theme) {
  const own = showOf(theme);
  if (own && own.crate) return own.crate(wTiles, hTiles);
  const look = lookOf(theme);
  const w = Math.round(wTiles * TILE);
  const h = Math.round(hTiles * TILE);
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const wood = THEMES[theme].wood;
  outlineBox(g, 0, 0, w, h, wood[0], INK);
  rect(g, wood[2], 1, 1, w - 2, 1);
  rect(g, wood[1], 1, h - 2, w - 2, 1);
  for (let y = 5; y < h - 3; y += 5) rect(g, wood[1], 2, y, w - 4, 1);
  rect(g, wood[3], 1, 1, 2, h - 2);
  rect(g, wood[3], w - 3, 1, 2, h - 2);
  rect(g, wood[3], 1, 1, w - 2, 2);
  rect(g, wood[3], 1, h - 3, w - 2, 2);
  rect(g, wood[2], 2, 2, 1, h - 5);
  rect(g, wood[2], 3, 2, w - 6, 1);
  for (const [px, py] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) rect(g, "#e8e0d0", px, py, 1, 1);
  if (look === 3) {
    rect(g, "#ffffff", 2, 1, w - 4, 2);
    for (let x = 2; x < w - 3; x++) if (hash(x * 5 + w) % 5 < 2) rect(g, "#ffffff", x, 3, 1, 1 + (hash(x) % 2));
    rect(g, "#b4d0ec", 1, 2, 1, 2);
    rect(g, "#b4d0ec", w - 2, 2, 1, 2);
  }
  if (look === 4) {
    const k = h < 16 ? 3 : 5;
    for (const [x, y] of [[1, 1], [w - k - 1, 1], [1, h - k - 1], [w - k - 1, h - k - 1]]) {
      rect(g, "#6a748b", x, y, k, k);
      rect(g, "#98a2b6", x, y, k, 1);
      rect(g, "#cfd6e2", x + (k >> 1), y + (k >> 1), 1, 1);
    }
  }
  if (look === 10) {
    const L = THEMES[theme].top;
    for (const [x, n] of [[1, 5], [w - 5, 4]]) {
      rect(g, L[1], x, 1, n, 2);
      rect(g, L[2], x, 3, n - 2, 1);
      rect(g, L[2], x + (x > 1 ? n - 2 : 0), 4, 1, 1 + (hash(w + h + x) % 3));
    }
  }
  if (look === 5) for (const [x, y] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) rect(g, "#7ff5e0", x, y, 1, 1);
  return c;
}

const MARK = ["..#.#..", "#.#.#.#", "#.....#", "..###..", ".#####.", ".#####."];

export function markArt(color, lit) {
  const c = canvas(9, 8);
  const g = c.getContext("2d");
  const cell = (dx, dy, col) => {
    g.fillStyle = col;
    for (let r = 0; r < MARK.length; r++) for (let x = 0; x < 7; x++) if (MARK[r][x] === "#") g.fillRect(x + dx, r + dy, 1, 1);
  };
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) cell(dx, dy, INK);
  rect(g, INK, 2, 3, 5, 1);
  cell(1, 1, color);
  if (lit) rect(g, "#ffffff", 3, 5, 1, 1);
  return c;
}

export function pipArt(color) {
  const c = canvas(7, 7);
  const g = c.getContext("2d");
  for (const [dx, dy] of [[0, 2], [2, 2], [1, 1], [1, 3]]) paw(g, dx, dy, INK);
  paw(g, 1, 2, color);
  return c;
}

export function markSpots(wTiles, hTiles, need) {
  const w = Math.round(wTiles * TILE);
  const h = Math.round(hTiles * TILE);
  const pick = (mw, mh) => {
    const fit = Math.max(1, Math.floor((w - 4) / mw));
    const tight = mw === 7 && need * mw > w - 2 && h >= mh * 2 + 2;
    const rows = need > Math.min(4, fit) && (tight || h >= mh * 2 + 5) ? 2 : 1;
    return { mw, mh, rows, ok: h >= mh + 6 && Math.ceil(need / rows) * mw <= w - 6 };
  };
  const wide = pick(9, 8);
  const small = !wide.ok;
  const { mw, mh, rows } = small ? pick(7, 7) : wide;
  const first = Math.ceil(need / rows);
  const out = [];
  for (let r = 0; r < rows; r++) {
    const n = r === 0 ? first : need - first;
    const gap = Math.max(0, Math.min(3, Math.floor((w - 6 - n * mw) / Math.max(1, n))));
    const step = Math.min(mw + gap, Math.floor((w - 2 - mw) / Math.max(1, n - 1)));
    const span = (n - 1) * step + mw;
    const x0 = Math.round((w - span) / 2);
    const y0 = Math.round((h - rows * mh - (rows - 1)) / 2) + r * (mh + 1);
    for (let i = 0; i < n; i++) out.push([x0 + i * step, y0]);
  }
  return { small: small ? 1 : 0, at: out };
}

export function keyArt() {
  const c = canvas(12, 8);
  const g = c.getContext("2d");
  blob(g, INK, 3, 4, 3, 3);
  rect(g, INK, 5, 2, 7, 4);
  rect(g, INK, 8, 5, 4, 3);
  blob(g, "#ffc53d", 3, 4, 2, 2);
  rect(g, "#ffc53d", 5, 3, 6, 2);
  rect(g, "#ffc53d", 9, 5, 1, 2);
  rect(g, "#ffc53d", 11, 5, 0, 2);
  rect(g, "#fff3a3", 2, 2, 2, 1);
  rect(g, "#fff3a3", 6, 3, 4, 1);
  rect(g, INK, 3, 4, 1, 1);
  return c;
}

export function doorArt(theme, open) {
  const own = showOf(theme);
  if (own && own.door) return own.door(open);
  const look = lookOf(theme);
  const T = THEMES[theme];
  const c = canvas(30, 34);
  const g = c.getContext("2d");
  const wall = T.wall;
  const roof = T.roof;
  rect(g, INK, 4, 12, 22, 22);
  rect(g, wall[0], 5, 13, 20, 21);
  rect(g, wall[2], 5, 13, 20, 1);
  for (let y = 17; y < 33; y += 4) rect(g, wall[1], 5, y, 20, 1);
  if (look === 3) for (let y = 14; y < 33; y += 4) rect(g, wall[2], 5, y, 20, 1);
  if (look === 11) for (let x = 5; x < 25; x += 6) {
    rect(g, "#e8485c", x, 13, 3, 21);
    rect(g, "#b02c48", x + 2, 13, 1, 21);
  }
  if (look === 4) {
    for (let y = 19; y < 33; y += 4) for (const x of [6, 23]) rect(g, wall[2], x, y, 1, 1);
    rect(g, INK, 19, 1, 6, 12);
    rect(g, "#8a4a40", 20, 2, 4, 11);
    rect(g, "#c06a50", 20, 2, 4, 1);
    rect(g, "#c06a50", 20, 2, 1, 11);
  }
  for (let i = 0; i < 12; i++) {
    rect(g, INK, 14 - i - 1, 2 + i, 2 * i + 4, 2);
    rect(g, i % 3 === 0 ? roof[1] : roof[0], 14 - i, 2 + i, 2 * i + 2, 1);
  }
  rect(g, INK, 1, 13, 28, 2);
  rect(g, roof[1], 2, 13, 26, 1);
  if (look === 3) {
    for (let i = 0; i < 8; i++) rect(g, "#ffffff", 14 - i, 2 + i, 2 * i + 2, 1);
    for (const [x, hgt] of [[7, 2], [10, 1], [12, 3], [15, 2], [18, 1], [20, 2], [22, 1]]) rect(g, "#ffffff", x, 10, 2, hgt);
    rect(g, "#b4d0ec", 8, 9, 14, 1);
    rect(g, "#ffffff", 2, 13, 5, 1);
    rect(g, "#ffffff", 21, 13, 7, 1);
  }
  if (look === 10) {
    for (let x = 2; x < 28; x++) if (hash(x * 3) % 3) rect(g, roof[hash(x) % 2], x, 14, 1, 1 + (hash(x * 7) % 3));
    for (const [x, y, n] of [[4, 11, 4], [22, 9, 5]]) {
      rect(g, "#62a83a", x, y, n, 2);
      rect(g, "#a4d84a", x, y, n - 1, 1);
    }
  }
  if (look === 11) for (let i = 0; i < 12; i++) for (let k = -1; k <= 1; k++) {
    const hw = i + 1;
    if (k) rect(g, "#fff0d4", Math.round(15 + k * hw * 0.62 - hw * 0.14), 2 + i, Math.max(1, Math.round(hw * 0.3)), 1);
  }
  if (look === 5) {
    for (const [x, y, w, h] of [[13, 0, 4, 6], [11, 1, 8, 3], [12, 1, 6, 5]]) rect(g, INK, x, y, w, h);
    rect(g, "#ffd86b", 14, 1, 2, 4);
    rect(g, "#ffd86b", 12, 2, 6, 1);
    rect(g, "#ffd86b", 13, 3, 4, 1);
    rect(g, "#ffd86b", 13, 4, 1, 1);
    rect(g, "#ffd86b", 16, 4, 1, 1);
    rect(g, INK, 14, 4, 2, 1);
    rect(g, "#fff6c0", 14, 1, 1, 2);
    for (const [x, y] of [[7, 20], [22, 23], [6, 28], [23, 30]]) rect(g, "#e0fff6", x, y, 1, 1);
  } else {
    rect(g, INK, 13, 0, 4, 1);
    rect(g, INK, 12, 1, 6, 2);
    rect(g, "#ffd34d", 13, 1, 4, 2);
    rect(g, "#fff3a3", 13, 1, 2, 1);
  }
  rect(g, INK, 9, 17, 12, 17);
  if (open) {
    rect(g, "#2b1d2a", 10, 18, 10, 16);
    rect(g, "#ffc96b", 11, 27, 8, 7);
    rect(g, "#ffe3a0", 12, 29, 6, 5);
    rect(g, "#2b1d2a", 10, 18, 1, 2);
    rect(g, "#2b1d2a", 19, 18, 1, 2);
  } else {
    rect(g, "#9a6440", 10, 18, 10, 16);
    rect(g, "#b57c52", 10, 18, 10, 1);
    rect(g, "#7c4d30", 14, 19, 1, 15);
    rect(g, "#ffc53d", 16, 25, 2, 2);
    rect(g, "#fff3a3", 16, 25, 1, 1);
    rect(g, INK, 16, 27, 2, 1);
  }
  rect(g, INK, 11, 15, 8, 1);
  return c;
}

export function plateArt(wTiles, on) {
  const w = Math.round(wTiles * TILE);
  const c = canvas(w, 5);
  const g = c.getContext("2d");
  const fill = on ? ["#7be495", "#4cbf6a", "#c4ffd0"] : ["#ff6b6b", "#d14b56", "#ffb0a8"];
  const top = on ? 2 : 0;
  outlineBox(g, 0, top, w, 5 - top, fill[0], INK);
  rect(g, fill[2], 1, top + 1, w - 2, 1);
  rect(g, fill[1], 1, 3, w - 2, 1);
  return c;
}

export function needArt(need, have) {
  const dots = Math.max(1, need);
  const w = dots * 6 + 3;
  const c = canvas(w, 9);
  const g = c.getContext("2d");
  outlineBox(g, 0, 0, w, 9, "#fff4d8", INK);
  for (let i = 0; i < dots; i++) paw(g, 2 + i * 6, 3, i < have ? "#4cbf6a" : "#c9b9a0");
  return c;
}

export function gateArt(hTiles, theme) {
  const h = Math.round(hTiles * TILE);
  const c = canvas(12, h);
  const g = c.getContext("2d");
  const bar = THEMES[theme].bar;
  rect(g, INK, 0, 0, 12, h);
  if (lookOf(theme) === 4) {
    rect(g, bar[0], 1, 0, 10, h - 1);
    for (let y = 0; y < h - 1; y++) for (let x = 1; x < 11; x++) if ((((x - y) % 8) + 8) % 8 < 4) rect(g, bar[1], x, y, 1, 1);
    rect(g, bar[2], 1, 0, 1, h - 1);
    for (let y = 3; y < h - 2; y += 8) {
      rect(g, INK, 0, y, 12, 3);
      rect(g, "#98a2b6", 1, y + 1, 10, 1);
      rect(g, "#cfd6e2", 2, y + 1, 1, 1);
      rect(g, "#cfd6e2", 9, y + 1, 1, 1);
    }
    return c;
  }
  for (let x = 1; x < 11; x += 3) {
    rect(g, bar[0], x, 0, 2, h - 1);
    rect(g, bar[2], x, 0, 1, h - 1);
  }
  for (let y = 3; y < h - 2; y += 8) {
    rect(g, INK, 0, y, 12, 2);
    rect(g, bar[1], 1, y, 10, 1);
  }
  return c;
}

export function liftArt(wTiles, theme) {
  const w = Math.round(wTiles * TILE);
  const c = canvas(w, 7);
  const g = c.getContext("2d");
  const col = THEMES[theme].lift;
  outlineBox(g, 0, 0, w, 7, col[0], INK);
  rect(g, col[2], 1, 1, w - 2, 1);
  rect(g, col[1], 1, 5, w - 2, 1);
  const n = Math.max(1, Math.floor((w - 2) / 6));
  for (let i = 0; i < n; i++) rect(g, "#ffffff", Math.round((w - n * 6 + 4) / 2) + i * 6, 3, 2, 1);
  if (lookOf(theme) === 3) for (let x = 1; x < w - 1; x++) rect(g, "#ffffff", x, 1, 1, hash(x * 3) % 3 === 0 ? 2 : 1);
  return c;
}

export function springArt(squash) {
  const c = canvas(16, 8);
  const g = c.getContext("2d");
  const top = squash ? 3 : 0;
  rect(g, INK, 3, top + 3, 10, 5 - top);
  if (!squash) for (const y of [4, 6]) rect(g, "#c9cfdc", 4, y, 8, 1);
  outlineBox(g, 0, top, 16, 4, "#ff5a6e", INK);
  rect(g, "#ffa0ac", 1, top + 1, 14, 1);
  rect(g, INK, 1, 7, 14, 1);
  return c;
}

export function shadowArt() {
  const c = canvas(14, 3);
  const g = c.getContext("2d");
  g.globalAlpha = 0.28;
  rect(g, INK, 2, 0, 10, 3);
  rect(g, INK, 0, 1, 14, 1);
  return c;
}

export function buttonArt(pressed) {
  const c = canvas(14, 10);
  const g = c.getContext("2d");
  outlineBox(g, 1, 4, 12, 6, "#8b93a7", INK);
  rect(g, "#b7bfd0", 2, 5, 10, 1);
  rect(g, "#6c7389", 2, 8, 10, 1);
  const top = pressed ? 3 : 1;
  rect(g, INK, 3, top - 1 + 1, 8, 4 - (pressed ? 1 : 0));
  rect(g, INK, 2, top + 1, 10, 3 - (pressed ? 1 : 0));
  rect(g, "#e2373f", 3, top + 1, 8, 2 - (pressed ? 1 : 0));
  rect(g, "#ff6b6b", 4, top + 1, 3, 1);
  rect(g, "#ffffff", 4, top + 1, 1, 1);
  return c;
}

export function hiveArt(frame) {
  const c = canvas(15, 16);
  const g = c.getContext("2d");
  rect(g, INK, 7, 0, 1, 4);
  blob(g, INK, 7, 9, 6, 6);
  blob(g, "#f2b640", 7, 9, 5, 5);
  rect(g, "#c98a2b", 3, 7, 9, 1);
  rect(g, "#c98a2b", 2, 10, 11, 1);
  rect(g, "#c98a2b", 3, 13, 9, 1);
  rect(g, "#ffe07a", 5, 5, 2, 1);
  rect(g, INK, 6, 11, 3, 2);
  const bx = frame ? 12 : 13;
  const by = frame ? 4 : 3;
  rect(g, INK, bx, by, 2, 2);
  rect(g, "#ffd34d", bx, by, 1, 1);
  rect(g, INK, frame ? 1 : 0, frame ? 12 : 13, 2, 2);
  rect(g, "#ffd34d", frame ? 2 : 1, frame ? 12 : 13, 1, 1);
  return c;
}

export function rottenArt(wTiles, theme) {
  const w = Math.round(wTiles * TILE);
  const c = canvas(w, 9);
  const g = c.getContext("2d");
  const wood = lookOf(theme) === 1 ? ["#9b8a6a", "#6e5f45", "#b8a888"] : ["#8a7a5a", "#5f523c", "#a89a78"];
  for (let x = 0; x < w; x += 6) {
    const gap = hash(x * 7 + w) % 3 === 0;
    if (gap) continue;
    const drop = Math.floor(Math.sin((x / w) * Math.PI) * 2);
    const bw = Math.min(5, w - x);
    rect(g, INK, x, drop, bw, 5);
    rect(g, wood[0], x + 1, drop + 1, bw - 2, 3);
    rect(g, wood[2], x + 1, drop + 1, bw - 2, 1);
    if (hash(x + 3) % 2) rect(g, INK, x + 2, drop + 2, 1, 2);
    rect(g, "#6f8f4a", x + 1, drop + 4, 1, 1);
  }
  return c;
}

export function bellArt(ring) {
  const c = canvas(16, 30);
  const g = c.getContext("2d");
  rect(g, INK, 1, 2, 4, 28);
  rect(g, "#7a5a3e", 2, 3, 2, 27);
  rect(g, INK, 1, 1, 12, 3);
  rect(g, "#7a5a3e", 2, 2, 10, 1);
  rect(g, INK, 9, 4, 1, 2);
  const sway = ring ? 1 : 0;
  const bx = 5 + sway;
  rect(g, INK, bx + 2, 5, 5, 2);
  rect(g, INK, bx + 1, 7, 7, 3);
  rect(g, INK, bx, 10, 9, 3);
  rect(g, "#e9b93a", bx + 3, 6, 3, 1);
  rect(g, "#e9b93a", bx + 2, 7, 5, 3);
  rect(g, "#e9b93a", bx + 1, 10, 7, 2);
  rect(g, "#fff1a8", bx + 3, 7, 1, 2);
  rect(g, INK, bx + 4, 13, 1, 1);
  return c;
}

const CAT = { "#": INK, f: "#f0a35a", d: "#c9773a", w: "#ffffff", r: "#e8434f", p: "#ff8fa8" };

function drawn(rows) {
  const c = canvas(rows[0].length, rows.length);
  const g = c.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((k, x) => CAT[k] && rect(g, CAT[k], x, y, 1, 1)));
  return c;
}

const catAngry = () =>
  drawn([
    "....................##..",
    "...................#ff#.",
    ".#....#...........#dff#.",
    "#f#..#f#...####...#ff#..",
    "#pf##fp#.##dffd##.#df#..",
    "#ffffff##ffdffdff#ff#...",
    "###ff###fffdffdffffd#...",
    "#w##f##w#ffffffffff#....",
    "#wr#f#rw#fffffffff#.....",
    "#ffffff#ffffffffff#.....",
    "##w##w##fffffffff#......",
    ".#rrrr#ffff#fffff#......",
    ".#w##w#df##.#df#df#.....",
    "..####.#f#...#f#.#f#....",
    ".......#ww#..#ww##ww#...",
    "........##....##..##....",
  ]);

const catLeap = () =>
  drawn([
    "..#....#....................",
    ".#f#..#f#...............###.",
    ".#pf##fp#...........###dff#.",
    ".#ffffff####################",
    ".###ff###fdffdffdfffff##....",
    ".#w##f##w#fdffdffdfffff#....",
    ".#wr#f#rw#fffffffffffff##...",
    "##ffffff#fffffffffff##fff##.",
    "w###w##w##ffffffff##..##dff#",
    "#ff#rrrr#fff#####.......##w#",
    "w##ww##ww##fff#...........#.",
    ".#.######..##ww#............",
    ".............##.............",
  ]);

export function emoteArt(kind) {
  const rows = kind === "wake" ? ["..rr..", "..rr..", "..rr..", "..rr..", "......", "..rr..", "..rr.."] : ["..r..r..", "..r..r..", "rrr..rrr", "........", "........", "rrr..rrr", "..r..r..", "..r..r.."];
  const c = canvas(14, 16);
  const g = c.getContext("2d");
  rect(g, INK, 1, 0, 12, 13);
  rect(g, INK, 0, 1, 14, 11);
  rect(g, INK, 5, 13, 4, 1);
  rect(g, INK, 6, 14, 2, 1);
  rect(g, "#ffffff", 1, 1, 12, 11);
  rect(g, "#ffffff", 6, 12, 2, 1);
  const left = 7 - rows[0].length / 2;
  rows.forEach((row, y) => [...row].forEach((k, x) => k === "r" && rect(g, CAT.r, left + x, 3 + y, 1, 1)));
  return c;
}

export function catArt(awake, frame) {
  const c = canvas(22, 14);
  const g = c.getContext("2d");
  const fur = "#f0a35a";
  const dark = "#c9773a";
  if (!awake) {
    blob(g, INK, 11, 10, 9, 4);
    blob(g, fur, 11, 10, 8, 3);
    rect(g, dark, 6, 8, 2, 4);
    rect(g, dark, 11, 7, 2, 4);
    blob(g, INK, 5, 9, 4, 3);
    blob(g, fur, 5, 9, 3, 2);
    rect(g, INK, 2, 5, 2, 2);
    rect(g, INK, 6, 5, 2, 2);
    rect(g, fur, 3, 6, 1, 1);
    rect(g, fur, 6, 6, 1, 1);
    rect(g, INK, 3, 9, 2, 1);
    rect(g, INK, 6, 9, 2, 1);
    rect(g, INK, 16, 12, 5, 2);
    rect(g, dark, 17, 12, 3, 1);
    const zx = frame ? 15 : 14;
    drawText(g, "z", zx, frame ? 0 : 1, "#ffffff");
    return c;
  }
  if (frame) return frame === 2 ? catLeap() : catAngry();
  blob(g, INK, 12, 9, 7, 5);
  blob(g, fur, 12, 9, 6, 4);
  rect(g, INK, 3, 2, 3, 3);
  rect(g, INK, 9, 2, 3, 3);
  blob(g, INK, 7, 6, 5, 4);
  blob(g, fur, 7, 6, 4, 3);
  rect(g, "#ffffff", 4, 5, 2, 2);
  rect(g, "#ffffff", 8, 5, 2, 2);
  rect(g, INK, 5, 5, 1, 2);
  rect(g, INK, 9, 5, 1, 2);
  rect(g, INK, 6, 8, 2, 1);
  rect(g, INK, 19, 2, 2, 8);
  rect(g, fur, 19, 3, 1, 6);
  return c;
}

