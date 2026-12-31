import { BAYER, INK, canvas, disc, gear, hash, line, rect, wedge } from "../core.js";
import { wrap } from "../scene.js";
import { bigTop, bulbs, coaster, ferrisWheel, slideTower } from "../fair.js";

const X = (b) => Math.round((10 + 3 * b) * 8);
export const HOLE = [X(112.55), X(113.65)];

export const TENT = {
  dim: { red: "#5e1736", cream: "#7c3848", litRed: "#7e2442", litCream: "#a65a58", hem: ["#8a5236", "#b07a44"], over: "#451330", low: "#32102a" },
  full: { red: "#8c2646", cream: "#b4585a", litRed: "#a83450", litCream: "#d07e68", hem: ["#d08a3c", "#ffcf6a"], over: "#6c1c3c", low: "#54183a" },
};

export const tentFar = (tone) => (g, W, H) => {
  const T = TENT[tone];
  const cones = [[70, 44, 150], [238, 330, 210], [420, 380, 460]];
  for (let x = 0; x < W; x++) {
    const cream = Math.floor(x / 16) % 2;
    for (let y = 16; y < H; y++) {
      const k = (y - 10) / (H - 10);
      const on = cones.some(([top, a, b]) => {
        const mid = top + ((a + b) / 2 - top) * k;
        return Math.abs(x - mid) < 5 + 30 * k;
      });
      rect(g, on ? (cream ? T.litCream : T.litRed) : cream ? T.cream : T.red, x, y, 1, 1);
    }
  }
  rect(g, T.over, 0, 0, W, 10);
  for (let x = 0; x < W; x++) {
    const u = x % 32;
    const d = 8 + Math.round(Math.sin(((u + 0.5) / 32) * Math.PI) * 8);
    rect(g, T.over, x, 8, 1, d);
    rect(g, T.hem[0], x, 8 + d, 1, 2);
    if (u % 8 === 4) rect(g, T.hem[1], x, 8 + d + 1, 2, 2);
  }
  rect(g, T.low, 0, H - 4, W, 4);
};

export const tentMid = (tone) => (g, W, H) => rect(g, TENT[tone].low, 0, H - 6, W, 6);

export function nightFar(g, W, H) {
  const lit = ["#ffd982", "#ff9a8a", "#8fd8f0"];
  for (let x = 0; x < W; x++) {
    const h = Math.round(24 + 5 * Math.sin((x / W) * Math.PI * 4) + 3 * Math.sin((x / W) * Math.PI * 10));
    rect(g, "#4a3672", x, H - h, 1, h);
  }
  wrap(g, W, (g) => {
    coaster(g, [[210, 88], [234, 80], [268, 34], [302, 78], [330, 54], [356, 84], [384, 62], [414, 86], [440, 90]], H, ["#5a4488", "#4e3a7a", "#8a6cb8"], { loop: [356, 15], cars: [262, "#ffcf6a", "#ff9a8a", "#ffcf6a"], light: "#fff0b0" });
    slideTower(g, 482, H, 50, ["#6a4c8c", "#8a5c90", "#543c78", "#7a4a84"]);
    ferrisWheel(g, 112, 48, 38, H, ["#6a5298", "#584486", "#ffe9a8"], ["#8a5c98", "#ffcf6a", "#7a78c0"], lit);
  });
  wrap(g, W, (g) => {
    const tone = ["#5c3a72", "#80588a", "#4c3064", "#6c4a7c"];
    for (const [x, w, a, b] of [[34, 40, 10, 20], [190, 46, 11, 24], [300, 34, 9, 16], [446, 38, 9, 18]]) bigTop(g, x, 102, w, a, b, tone, { n: 6, trim: "#ffcf6a", top: "#ffcf6a", door: ["#3a2456", "#ffc870"] });
  });
  rect(g, "#3c2a60", 0, H - 5, W, 5);
}

export function nightMid(g, W, H) {
  const a = ["#38225a", "#523470", "#2e1c4e", "#462c64"];
  const b = ["#2e2a62", "#46427c", "#262256", "#3a366e"];
  const lit = ["#d98a4c", "#ffc870"];
  const pole = "#241844";
  wrap(g, W, (g) => {
    bigTop(g, 70, H - 6, 104, 24, 40, a, { n: 10, trim: "#c8945c", door: lit, pole, top: "#ffcf6a", tail: 10 });
    bigTop(g, 262, H - 6, 88, 22, 34, b, { n: 8, trim: "#c8945c", door: lit, pole, top: "#ffcf6a", tail: 10 });
    bigTop(g, 166, H - 6, 44, 16, 18, b, { n: 6, trim: "#a87c60", pole, top: "#ff9a8a" });
    bigTop(g, 346, H - 6, 46, 16, 20, a, { n: 6, trim: "#a87c60", pole, top: "#ff9a8a" });
    for (const x of [130, 204, 316, 376]) rect(g, pole, x, H - 58, 2, 56);
    for (const [x0, x1, s] of [[130, 204, 9], [204, 316, 13], [316, 376, 8], [-8, 130, 15]]) bulbs(g, x0 + 1, H - 57, x1, H - 57, s, 8, pole, ["#ffe9a0", "#ffb45c"]);
  });
  rect(g, "#241844", 0, H - 7, W, 7);
}

export function boxFar(g, W, H) {
  for (let x = 0; x < W; x++) rect(g, x % 32 === 0 ? "#0f1430" : x % 32 === 1 ? "#1f2a56" : Math.floor(x / 32) % 3 ? "#18204a" : "#151c42", x, 0, 1, H);
  wrap(g, W, (g) => {
    gear(g, ["#212c5c", "#1b2450", "#2a376c"], 92, 40, 34, 14, 0, 5, 0.24);
    gear(g, ["#1f2a58", "#1a234c", "#273466"], 146, 62, 24, 10, 0.3, 4, 0.24);
    gear(g, ["#212c5c", "#1b2450", "#2a376c"], 330, 52, 40, 16, 0, 5, 0.24);
    gear(g, ["#1f2a58", "#1a234c", "#273466"], 268, 30, 22, 9, 0.2, 4, 0.24);
  });
}

export const boxMid = (g, W, H) => rect(g, "#0f1430", 0, H - 4, W, 4);

const diamond = (x, y, w, h) => Math.floor(x / w + y / h) + Math.floor(x / w - y / h);

export const ring = (full) => (x, y, d, near) => {
  if (d <= 3) return "#ffe9b8";
  if (d <= 5) return "#eebb74";
  if (d === 6) return x % 7 < 3 ? "#eebb74" : "#bd7c48";
  if (d === 7) return "#bd7c48";
  if (d === 8) return INK;
  if (d < 11) return d === 9 ? "#ffd96a" : "#d8962c";
  if (d < 25) {
    const u = Math.abs((((x % 24) + 24) % 24) - 11.5);
    const v = Math.abs(d - 17.5);
    if (u / 7 + v / 5.4 < 1) return x % 24 > 11 ? "#dcb88e" : "#f7dfb6";
    return full ? "#c22e42" : "#a92840";
  }
  if (d < 27) return d === 25 ? "#ffd96a" : "#d8962c";
  if (d === 27) return INK;
  if (near) return full ? "#4c1734" : "#36102a";
  return ((diamond(x, y, 32, 40) % 2) + 2) % 2 ? (full ? "#6a2040" : "#4c1734") : full ? "#5e1b3a" : "#431430";
};

export function chest(x, y, d, near) {
  if (d <= 3) return "#ffe08c";
  if (d <= 5) return "#dc9c38";
  if (d === 6) return "#94602c";
  if (d === 7) return INK;
  const u = ((x % 96) + 96) % 96;
  const v = d - 14;
  if (d < 11) return "#7c3c48";
  if (near) return "#4a2236";
  const frame = Math.min(u - 8, 87 - u, v);
  if (frame === 0 || frame === 1) return "#c98a3c";
  if (frame > 1 && frame < 14 && u > 9 && u < 86 && Math.abs(Math.min(u, 95 - u) - 16) + Math.abs(v - 8) < 5) return "#e6b45c";
  return frame > 1 ? "#6e3344" : y % 24 === 0 ? "#4a2236" : "#5c2a3c";
}

export function deck(x, y, d, near) {
  if (d <= 3) return "#bcd2ff";
  if (d <= 5) return "#6c86cc";
  if (d === 6) return "#3c4c8c";
  if (d === 7) return INK;
  if (near) return "#161d42";
  const row = Math.floor((d - 8) / 14);
  const v = (d - 8) % 14;
  const u = (((x + (row % 2) * 32) % 64) + 64) % 64;
  if (v === 0 || u === 0) return "#141a3c";
  if (v === 1) return "#33407a";
  if ((u === 4 || u === 60) && v === 6) return "#6c86cc";
  return hash(row * 7 + Math.floor((x + (row % 2) * 32) / 64)) % 3 ? "#252f60" : "#202956";
}

export const plank = (x, y, d) => (d <= 2 ? "#ffe9b8" : d >= 7 ? "#7c1f38" : (((x + d) % 16) + 16) % 16 < 8 ? "#dc3340" : "#fff0d2");

export function empty(n) {
  const c = canvas(n, n);
  c.getContext("2d");
  return c;
}

export function moon() {
  const R = 38;
  const part = (draw) => {
    const c = canvas(R * 2 + 1, R * 2 + 1);
    draw(c.getContext("2d"), R + 0.5);
    return c;
  };
  return [
    part((g, o) => disc(g, "#ffe9c0", o, o, 37)),
    part((g, o) => disc(g, "#ffe9c0", o, o, 32)),
    part((g, o) => {
      disc(g, "#e8c896", o, o, 27);
      disc(g, "#fff2cc", o - 1, o - 1, 25.5);
      for (const [x, y, r] of [[9, -8, 6], [-10, 9, 5], [12, 11, 3.4], [-6, -13, 3], [-15, -3, 2.4], [2, 17, 2.4]]) disc(g, "#f0d6a4", o + x, o + y, r);
    }),
  ];
}

const DUSK = ["#5a2f66", "#8a3f6a", "#c45a62", "#f08c5c", "#ffc074"];

function outside(g, H, floor) {
  const x1 = X(10) + 122;
  const cuts = [0, 200, 250, 292, 326, floor];
  for (let i = 0; i < 5; i++) for (let y = cuts[i]; y < cuts[i + 1]; y++) {
    rect(g, DUSK[i], 0, y, x1, 1);
    if (i < 4 && cuts[i + 1] - y < 5) for (let x = 0; x < x1; x++) if (BAYER[(y % 4) * 4 + (x % 4)] < (5 - (cuts[i + 1] - y)) * 3) rect(g, DUSK[i + 1], x, y, 1, 1);
  }
  rect(g, "#a04a5e", 0, floor - 14, 120, 14);
  bigTop(g, 14, floor, 54, 14, 26, ["#8c3c58", "#b8606a", "#7a3450", "#a05262"], { n: 6, trim: "#ffc074", top: "#ffc074", door: ["#5a2848", "#ffb060"], pole: "#7a3450" });
  const wall = 74;
  const left = 96;
  const right = X(10) + 122;
  const red = ["#b8344a", "#94284a"];
  const cream = ["#ecbc90", "#c89078"];
  const apex = left + 330;
  for (let y = 0; y < 170; y++) {
    const y0 = floor - wall - 170 + y;
    const k = (y / 170) ** 1.5;
    const w = Math.round(k * (apex - left + 8));
    for (let x = Math.max(0, apex - w); x < right; x++) {
      const u = Math.floor(((apex - x) / Math.max(1, w)) * 9);
      rect(g, u % 2 ? cream[1] : red[1], x, y0, 1, 1);
    }
  }
  for (let x = left; x < right; x++) {
    const u = Math.floor((x - left) / 18) % 2;
    rect(g, u ? cream[0] : red[0], x, floor - wall, 1, wall);
    if ((x - left) % 18 > 13) rect(g, u ? cream[1] : red[1], x, floor - wall, 1, wall);
    const s = (x - left) % 18;
    const d = 6 + Math.round(Math.sin(((s + 0.5) / 18) * Math.PI) * 5);
    rect(g, INK, x, floor - wall - 3, 1, d + 4);
    rect(g, u ? "#dc9c38" : "#ffcf6a", x, floor - wall - 2, 1, d);
  }
  rect(g, INK, left - 1, floor - wall + 3, 1, wall - 3);
  const a = X(10) - 22;
  const b = X(10) + 108;
  rect(g, INK, a - 12, floor - 62, 11, 62);
  rect(g, "#ffcf6a", a - 11, floor - 61, 9, 61);
  rect(g, "#dc9c38", a - 5, floor - 61, 3, 61);
  g.clearRect(a, floor - 58, b - a, 58);
  rect(g, INK, a - 14, floor - 66, b - a + 28, 8);
  rect(g, "#ffcf6a", a - 13, floor - 65, b - a + 26, 6);
  rect(g, "#fff0a0", a - 13, floor - 65, b - a + 26, 1);
  for (let x = a - 8; x < b + 10; x += 9) rect(g, "#fff8d8", x, floor - 63, 3, 3);
  g.clearRect(right, 0, 40, floor);
}

function mast(g, b, y1, tones) {
  const x = X(b);
  for (let y = 0; y < y1; y++) {
    const u = Math.floor((y + 0) / 12) % 2;
    rect(g, tones[u ? 0 : 1], x, y, 9, 1);
    rect(g, tones[2], x + 6, y, 3, 1);
  }
  rect(g, tones[3], x - 3, y1 - 5, 15, 5);
}

function ropes(g, b0, b1, y) {
  for (const x of [X(b0) + 3, X(b1) - 5]) {
    rect(g, "#c89a58", x, 0, 2, y);
    for (let q = 2; q < y; q += 6) rect(g, "#8a5a38", x, q, 2, 1);
  }
}

const WOOD = ["#b8723e", "#7c4428", "#eeb070"];

function legs(g, x, y0, y1, w = 6) {
  rect(g, INK, x - 1, y0, w + 2, y1 - y0);
  rect(g, WOOD[0], x, y0, w, y1 - y0);
  rect(g, WOOD[2], x, y0, 1, y1 - y0);
  rect(g, WOOD[1], x + w - 2, y0, 2, y1 - y0);
}

function brace(g, x0, y0, x1, y1) {
  line(g, INK, x0, y0 - 1, x1, y1 - 1, 5);
  line(g, WOOD[1], x0 + 1, y0, x1 + 1, y1, 3);
}

function ladders(g, L, Y) {
  const rungs = L.steps.filter((s) => s.kind === "rung");
  let run = [];
  const all = [];
  for (const s of rungs) {
    const last = run[run.length - 1];
    if (last && s.b - last.b > 0.4) {
      all.push(run);
      run = [];
    }
    run.push(s);
  }
  if (run.length) all.push(run);
  for (const r of all) {
    const a = r[0];
    const z = r[r.length - 1];
    const [x0, y0] = [a.x * 8 + 1, a.y * 8 + 4];
    const [x1, y1] = [z.x * 8 + 1, z.y * 8 + 4];
    const floor = Y(12);
    brace(g, x1 - 2, y1 + 8, Math.round((x0 + x1) / 2) - 4, floor - 2);
    legs(g, x1 + 1, y1 + 4, floor);
    line(g, INK, x0 - 4, y0 + 4, x1, y1 - 1, 8);
    line(g, WOOD[0], x0 - 3, y0 + 5, x1 + 1, y1, 6);
    line(g, WOOD[2], x0 - 3, y0 + 5, x1 + 1, y1, 1);
  }
}

function slides(g, L, Y) {
  for (const [x, ys] of L.scene.slides) {
    const floor = Y(12);
    for (let i = 10; i < ys.length - 9; i += 12) legs(g, x + i, ys[i] + 4, floor, 4);
    ys.forEach((y, i) => rect(g, INK, x + i, y - 1, 1, 9 + Math.min(6, Math.abs((ys[i + 1] ?? y) - y))));
    ys.forEach((y, i) => {
      const next = Math.min(6, Math.abs((ys[i + 1] ?? y) - y));
      rect(g, Math.floor(i / 6) % 2 ? "#fff0d2" : "#dc3340", x + i, y + 2, 1, 5 + next);
      rect(g, "#ffe9b8", x + i, y, 1, 2);
    });
  }
}

export const roofUp = (x) => {
  const d = (X(113) - x) / 8;
  return 27.5 + d * 0.2 + (d > 0 ? d * d * 0.02 : 0);
};

function roof(g, Y) {
  const stop = X(122.6);
  for (let x = X(101); x < stop; x++) {
    if (x >= HOLE[0] && x < HOLE[1]) continue;
    roofSlice(g, x, x, Math.round(Y(roofUp(x))));
  }
  const y = Math.round(Y(roofUp(stop)));
  for (const b of [116.3, 119.2]) {
    const px = X(b);
    legs(g, px, Y(29.5) + 7, Math.round(Y(roofUp(px))) - 8, 5);
  }
  for (let q = 0; q < Y(0) - y; q++) for (let x = 0; x < 12; x++) rect(g, x === 0 || x === 11 ? INK : Math.floor(q / 14) % 2 ? (x > 7 ? "#c89078" : "#f0cca0") : x > 7 ? "#94284a" : "#c8344a", stop - 12 + x, y + q + 6, 1, 1);
}

export function roofSlice(g, x, at, y) {
  const u = Math.floor(x / 14) % 2;
  rect(g, INK, at, y - 9, 1, 14);
  rect(g, u ? "#f0cca0" : "#c8344a", at, y - 8, 1, 9);
  rect(g, u ? "#fff0d2" : "#f06a68", at, y - 8, 1, 2);
  const s = x % 14;
  const d = 3 + Math.round(Math.sin(((s + 0.5) / 14) * Math.PI) * 3);
  rect(g, INK, at, y + 1, 1, d + 1);
  rect(g, u ? "#dc9c38" : "#ffcf6a", at, y + 1, 1, d);
}

function pits(g, L, Y) {
  for (const [b0, b1, up, low] of L.scene.pits) {
    const [x0, x1] = [Math.round(X(b0) / 8) * 8, Math.round(X(b1) / 8) * 8];
    rect(g, "#2a0d22", x0, Y(up) + 4, x1 - x0, Y(low) - Y(up) - 4);
    rect(g, "#c98a3c", x0, Y(up) + 4, x1 - x0, 2);
    rect(g, "#7c4c2c", x0, Y(up) + 6, x1 - x0, 1);
    for (let x = x0 + 10; x < x1; x += 18) rect(g, "#4a1a34", x, Y(up) + 7, 3, Y(low) - Y(up) - 7);
  }
}

function risers(g, L, floorAt) {
  for (const s of L.drums) {
    const x = Math.round((s.x + s.w / 2) * 8);
    const top = Math.round(s.y * 8) + (s.len > 1 ? 30 : 43);
    const h = floorAt(x) - top;
    if (h < 3) continue;
    const w = s.len > 1 ? 30 : 22;
    rect(g, INK, x - w / 2, top, w, h);
    rect(g, "#c22e42", x - w / 2 + 1, top + 1, w - 2, h);
    rect(g, "#7c1f38", x + w / 2 - 7, top + 1, 6, h);
    rect(g, "#ffcf6a", x - w / 2 + 1, top + 1, w - 2, 2);
    for (let q = x - w / 2 + 4; q < x + w / 2 - 6; q += 8) wedge(g, "#fff0d2", q + 3, top + 4, 6, 1, Math.min(6, h - 4));
  }
}

function comb(g, L, H) {
  const teeth = L.steps.filter((s) => s.kind === "stair");
  for (const s of teeth) {
    const x = s.x * 8;
    const y = Math.round(s.y * 8) + 6;
    rect(g, INK, x, y, 8, H - y);
    rect(g, "#6a78a8", x + 1, y, 6, H - y);
    rect(g, "#a4b4e0", x + 1, y, 2, H - y);
    rect(g, "#46527e", x + 6, y, 1, H - y);
  }
  const z = teeth[teeth.length - 1];
  const x = Math.round((10 + 3 * 140.1667) * 8);
  const y = Math.round(z.y * 8) + 12;
  rect(g, INK, x - 1, y - 1, 14, H - y);
  rect(g, "#6e3344", x, y, 12, H - y);
  rect(g, "#4a2236", x + 8, y, 4, H - y);
  rect(g, "#ffe08c", x, y, 12, 3);
  rect(g, "#dc9c38", x, y + 3, 12, 2);
  const top = H - 31 * 8;
  rect(g, INK, x - 1, 0, 14, top + 1);
  rect(g, "#6e3344", x, 0, 12, top);
  rect(g, "#4a2236", x + 8, 0, 4, top);
  rect(g, "#ffe08c", x, top - 5, 12, 2);
  rect(g, "#dc9c38", x, top - 3, 12, 3);
}

export function paint(g, L, { H, floorAt }) {
  if (!L.scene) return;
  const Y = (up) => H - up * 8;
  outside(g, H, Y(12));
  const dim = ["#6a1c3a", "#96504e", "#561530", "#b07a44"];
  const full = ["#a03048", "#cc7c66", "#8a2844", "#ffcf6a"];
  for (const b of [27.1, 43.1, 58.1, 78.4]) mast(g, b, floorAt(X(b)), dim);
  for (const b of [182.6, 198.6, 234.6, 246.2, 262.8]) mast(g, b, floorAt(X(b)), full);
  for (const [b0, b1, up] of L.scene.racks) ropes(g, b0, b1, Y(up));
  pits(g, L, Y);
  risers(g, L, floorAt);
  ladders(g, L, Y);
  slides(g, L, Y);
  for (let b = 101; b < 111; b += 3) {
    legs(g, X(b), Y(16.5) + 7, Y(12), 6);
    if (b < 108) {
      brace(g, X(b) + 4, Y(16.5) + 10, X(b + 3) - 2, Y(12) - 4);
      brace(g, X(b + 3) - 2, Y(16.5) + 10, X(b) + 4, Y(12) - 4);
    }
  }
  roof(g, Y);
  comb(g, L, H);
}

export function finish(g, L, { H, W }) {
  if (!L.scene) return;
  for (const s of L.solids) if (s.curb) curb(g, Math.round(s.x * 8), Math.round(s.y * 8), Math.round(s.h * 8));
  const y0 = H - 18 * 8;
  for (let x = Math.round((10 + 3 * 140.1667) * 8) + 1; x < X(144.7); x++) for (let d = 2; y0 + d - 1 < H; d++) rect(g, deck(x, y0 + d - 1, d, x > W), x, y0 + d - 1, 1, 1);
}

function curb(g, x, y, h) {
  rect(g, INK, x - 2, y - 1, 12, h + 2);
  rect(g, INK, x - 3, y + h - 2, 14, 3);
  rect(g, "#fff0a0", x - 1, y, 10, 1);
  rect(g, "#ffcf6a", x - 1, y + 1, 10, 1);
  for (let i = 0; i < 10; i++) rect(g, Math.floor(i / 2) % 2 ? "#fff0d2" : "#dc3340", x - 1 + i, y + 2, 1, h - 2);
  rect(g, "#dc9c38", x - 2, y + h - 1, 12, 1);
}

export const hidden = (L, s) => !!s.curb;
