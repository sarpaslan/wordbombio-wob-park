import { BAYER, INK, canvas, disc, hash, inked, line, plain, rect, wedge } from "../core.js";
import { CREAM, GOLD, HIDE, RED, SKIN, SUIT, plateAt } from "./circus-cast.js";

const BLUE = ["#4468b0", "#2c4480", "#8fb4ec"];
const STEEL = ["#a7b0c4", "#6f7891", "#dfe5ef"];
const WOOD = ["#c9814a", "#8a5030", "#f0b478"];
const YELLOW = ["#ffd23f", "#dc9a22", "#fff2a4"];
const PLATE = ["#f2f6ff", "#a8bbdc", "#4f86d0"];
const NAVY = ["#2a3a72", "#1a2450", "#4a62a8"];
export const DARK = "#0d0b1c";

const layer = (g, w, h, draw) => g.drawImage(inked(w, h, draw), 0, 0);

export function cannon(f) {
  const w = 60;
  const h = 66;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const top = [6, 13, 3][f];
  const fat = [0, 4, -1][f];
  layer(g, w, h, (q) => {
    for (let y = top; y < 56; y++) {
      const k = (y - top) / (56 - top);
      const cx = 37 - k * 11;
      const half = 11 + k * 2.4 + fat * Math.sin(k * Math.PI) + (y - top < 7 ? 2.4 : 0) - (y > 52 ? (y - 52) * 1.6 : 0);
      const x0 = Math.round(cx - half);
      const ww = Math.round(half * 2);
      const gold = y - top < 7 || (y > 26 && y < 31) || (y > 44 && y < 48);
      const t = gold ? GOLD : BLUE;
      rect(q, t[0], x0, y, ww, 1);
      rect(q, t[1], x0 + Math.round(ww * 0.68), y, ww - Math.round(ww * 0.68), 1);
      rect(q, t[2], x0 + 3, y, 3, 1);
    }
    disc(q, GOLD[2], 37, top + 1, 13, 4);
    disc(q, DARK, 37, top + 1.4, 10, 2.8);
  });
  layer(g, w, h, (q) => {
    disc(q, RED[1], 24, 51, 13);
    disc(q, RED[0], 23.4, 50.4, 12);
    disc(q, CREAM[1], 24, 51, 8.6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + 0.35;
      line(q, RED[0], Math.round(24 - Math.cos(a) * 9), Math.round(51 - Math.sin(a) * 9), Math.round(23 + Math.cos(a) * 9), Math.round(50 + Math.sin(a) * 9), 2);
    }
    disc(q, GOLD[1], 24, 51, 4);
    disc(q, GOLD[0], 23.6, 50.4, 3);
  });
  return c;
}

export function puff(f) {
  const r = [9, 13, 12, 8][f];
  return plain(34, 34, (g) => {
    const n = 7;
    for (const [tone, d] of [["#b9a9b4", 0], ["#efe2da", -1.4]]) for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + f * 0.4;
      disc(g, tone, 17 + Math.cos(a) * r * 0.62 + d, 17 + Math.sin(a) * r * 0.62 + d, f === 3 ? 3 : r * 0.42);
    }
    if (f < 2) {
      disc(g, "#ffb02e", 17, 17, r * 0.7);
      disc(g, "#fff3a3", 17, 17, r * 0.42);
    } else if (f === 2) disc(g, "#efe2da", 16, 16, 7);
  });
}

function ringAt(g, cx, cy, rx, ry, thick, from, to, tones) {
  const n = 220;
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / n;
    const k = Math.floor(((a + Math.PI * 2) / (Math.PI * 2)) * 10) % 2;
    for (let d = 0; d < thick; d += 0.7) rect(g, d < 1 ? tones[k][2] : d > thick - 1.4 ? tones[k][1] : tones[k][0], Math.round(cx + Math.cos(a) * (rx - d * 0.8)), Math.round(cy + Math.sin(a) * (ry - d)), 1, 1);
  }
}

export const hoop = (front) => inked(26, 50, (g) => ringAt(g, 12.5, 24.5, 10, 23, 4, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5, [GOLD, RED]));

export function paperHoop(torn) {
  const w = 34;
  const h = 54;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  layer(g, w, h, (q) => {
    if (!torn) {
      disc(q, CREAM[1], 16.5, 25.5, 11.5, 21);
      disc(q, CREAM[0], 15.8, 25, 10.6, 20);
      disc(q, RED[0], 16, 25, 7.4, 14);
      disc(q, CREAM[0], 16, 25, 4.8, 9);
      disc(q, RED[0], 16, 25, 2.4, 4.6);
    } else for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const k = 0.52 + (hash(i * 5) % 30) / 100;
      line(q, i % 3 ? CREAM[0] : CREAM[1], Math.round(16 + Math.cos(a) * 11), Math.round(25 + Math.sin(a) * 21), Math.round(16 + Math.cos(a + 0.12) * 11 * k), Math.round(25 + Math.sin(a + 0.12) * 21 * k), 3);
    }
    ringAt(q, 16, 25, 13.5, 24, 4, 0, Math.PI * 2, [RED, GOLD]);
  });
  return c;
}

export function tub(w = 22, h = 12) {
  return inked(w, h, (g) => {
    for (let y = 1; y < h - 1; y++) {
      const half = w / 2 - 2 - (y / h) * 0 + (y > 3 ? (y / h) * 1.2 : 0);
      const x0 = Math.round(w / 2 - half);
      const ww = Math.round(half * 2);
      rect(g, RED[0], x0, y, ww, 1);
      rect(g, RED[1], x0 + Math.round(ww * 0.7), y, ww - Math.round(ww * 0.7), 1);
    }
    for (let x = 4; x + 6 < w; x += 6) wedge(g, CREAM[0], x + 3, 4, 6, 1, Math.min(5, h - 6));
    rect(g, GOLD[0], 1, 1, w - 2, 2);
    rect(g, GOLD[2], 1, 1, w - 2, 1);
    rect(g, GOLD[1], 1, h - 2, w - 2, 1);
  });
}

export function tubTower(n) {
  const h = n * 11 + 2;
  return plain(26, h, (g) => {
    for (let i = 0; i < n; i++) g.drawImage(tub(24 - (i % 2) * 2, 13), 1 + (i % 2) + [0, 1, -1, 0, 1, 0][i], h - 13 - i * 11);
  });
}

export function stack(h) {
  return inked(20, h, (g) => {
    for (let y = h - 4, i = 0; y > 0; y -= 3, i++) plateAt(g, 3 + [0, 1, 0, -1, 0, 1, 1, 0, -1, -1][i % 10], y, 14 - (i % 3 === 2 ? 2 : 0));
  });
}

function cup(g, x, y) {
  rect(g, RED[0], x, y, 7, 6);
  rect(g, RED[1], x + 5, y, 2, 6);
  rect(g, CREAM[0], x, y, 7, 1);
  rect(g, RED[1], x + 7, y + 1, 2, 3);
}

function potAt(g, x, y) {
  rect(g, STEEL[0], x, y, 13, 8);
  rect(g, STEEL[1], x + 9, y, 4, 8);
  rect(g, STEEL[2], x, y, 2, 7);
  rect(g, STEEL[2], x - 1, y - 1, 15, 2);
  rect(g, STEEL[1], x + 14, y + 1, 5, 2);
}

export function heap(h) {
  const w = 40;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const rows = Math.floor((h - 6) / 3);
  layer(g, w, h, (q) => {
    for (const [x, k, wide] of [[1, 0.42, 13], [25, 0.55, 14], [12, 1, 16]]) for (let i = 0; i < rows * k; i++) plateAt(q, x + [0, 1, 1, 0, -1, 0][(i + x) % 6], h - 4 - i * 3, wide);
  });
  layer(g, w, h, (q) => cup(q, 27, h - 9 - Math.floor(rows * 0.55) * 3));
  layer(g, w, h, (q) => potAt(q, 2, h - 11 - Math.floor(rows * 0.42) * 3));
  return c;
}

export const pot = () => inked(24, 13, (g) => potAt(g, 2, 3));

export function plate(f) {
  return inked(15, 15, (g) => {
    const rx = [6, 4, 1.4, 4][f];
    disc(g, PLATE[1], 7, 7, rx + 0.5, 6.4);
    disc(g, PLATE[0], 6.6, 6.6, rx, 5.8);
    if (rx > 2) {
      disc(g, PLATE[2], 7, 7, rx * 0.66, 3.9);
      disc(g, PLATE[0], 7, 7, rx * 0.5, 3);
    }
  });
}

export const lid = () => inked(20, 6, (g) => plateAt(g, 1, 2, 18));

export function bit(i) {
  return inked(12, 12, (g) => {
    if (i < 2) {
      for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) if (i ? x + y < 9 && y > 1 : x >= y) rect(g, x + y < 5 ? "#ffffff" : i ? PLATE[2] : PLATE[0], x + 1, y + 2, 1, 1);
    } else if (i === 2) cup(g, 1, 3);
    else {
      disc(g, PLATE[0], 5.6, 5.6, 4.6);
      disc(g, PLATE[2], 5.6, 5.6, 3);
      disc(g, PLATE[0], 5.6, 5.6, 2);
    }
  });
}

export const scrap = (i) => inked(12, 12, (g) => {
  const tone = [CREAM[0], RED[0], CREAM[0], GOLD[0]][i];
  for (let y = 0; y < 7; y++) rect(g, y % 3 === i % 3 ? CREAM[1] : tone, 2 + ((y * (i + 1)) % 3), 2 + y, 6 + (i % 2), 1);
});

export const chip = (i) => inked(14, 14, (g) => {
  const [a, b, d] = i % 2 ? GOLD : i ? NAVY : RED;
  for (let y = 0; y < 9; y++) {
    const x0 = 2 + Math.round(Math.abs(y - 4 - (i % 3)) * 0.7);
    rect(g, a, x0, 2 + y, 11 - x0, 1);
    rect(g, d, x0, 2 + y, 2, 1);
    rect(g, b, 9, 2 + y, 2, 1);
  }
});

export function drape() {
  return plain(32, 32, (g) => {
    const tones = ["#7c1630", "#98203a", "#b62c44", "#c8384c", "#b62c44", "#98203a", "#7c1630", "#681028"];
    for (let x = 0; x < 32; x++) rect(g, tones[Math.floor((x % 16) / 2)], x, 0, 1, 32);
  });
}

export function fringe() {
  return plain(32, 14, (g) => {
    for (let x = 0; x < 32; x++) {
      const d = 6 + Math.round(Math.sin(((x % 16) / 16) * Math.PI) * 4);
      rect(g, INK, x, 0, 1, d + 2);
      rect(g, GOLD[1], x, 0, 1, d + 1);
      rect(g, x % 3 ? GOLD[0] : GOLD[2], x, 0, 1, d);
      rect(g, GOLD[2], x, 1, 1, 1);
    }
  });
}

const HATS = [0, 1, 2, 3, 0, 4, 2, 1];
const CROWD = 128;
export function crowd() {
  return plain(CROWD, 26, (g) => {
    for (let i = 0; i < 8; i++) {
      const x = 8 + i * 16;
      const y = 13 + (hash(i * 3) % 3);
      const t = i % 2 ? "#3c1534" : "#34112e";
      disc(g, t, x, y, 6, 6.4);
      disc(g, t, x, y + 12, 9, 7);
      const kind = HATS[i];
      if (kind === 1) {
        rect(g, t, x - 4, y - 12, 8, 8);
        rect(g, t, x - 7, y - 6, 14, 2);
      } else if (kind === 2) for (const d of [-5, 4]) disc(g, t, x + d, y - 5, 3);
      else if (kind === 3) disc(g, t, x, y - 8, 3.4);
      else if (kind === 4) {
        disc(g, t, x, y - 5, 5, 3.4);
        rect(g, t, x - 8, y - 4, 16, 2);
      }
    }
  });
}

export function eyes(f) {
  return plain(CROWD, 26, (g) => {
    for (let i = 0; i < 8; i++) {
      const x = 8 + i * 16;
      const y = 11 + (hash(i * 3) % 3);
      for (const d of [-4, 1]) {
        if (f === 4) {
          rect(g, "#a8708a", x + d, y + 1, 3, 1);
          continue;
        }
        rect(g, "#ffe9c8", x + d, y - (f === 5 ? 1 : 0), 3, f === 5 ? 4 : 3);
        const [px, py] = [[1, 1], [0, 1], [1, 0], [1, 2], [0, 0], [1, 1]][f];
        rect(g, INK, x + d + px, y + py, f === 5 ? 1 : 2, f === 5 ? 1 : f > 1 ? 1 : 2);
      }
    }
  });
}

export function cone() {
  const w = 104;
  const h = 200;
  return plain(w, h, (g) => {
    for (let y = 0; y < h; y++) {
      const half = 5 + (y / h) * 44;
      for (let x = Math.floor(w / 2 - half - 3); x < w / 2 + half + 3; x++) {
        const d = half - Math.abs(x + 0.5 - w / 2);
        if (d < 0 && (d < -3 || BAYER[(y % 4) * 4 + (x & 3)] > 5)) continue;
        rect(g, d > half * 0.42 ? "#4668a4" : "#35528c", x, y, 1, 1);
      }
    }
  });
}

export const HOLE = 112;
export function mask() {
  return plain(HOLE, HOLE, (g) => {
    const o = HOLE / 2;
    for (let y = 0; y < HOLE; y++) for (let x = 0; x < HOLE; x++) {
      const d = Math.hypot(x + 0.5 - o, y + 0.5 - o);
      if (d > 50 || (d > 47 && BAYER[(y % 4) * 4 + (x % 4)] < (d - 47) * 5.3)) rect(g, DARK, x, y, 1, 1);
    }
  });
}

export function seesaw(f) {
  return inked(48, 22, (g) => {
    wedge(g, RED[1], 24, 8, 4, 16, 13);
    wedge(g, RED[0], 23, 8, 3, 12, 13);
    rect(g, GOLD[0], 14, 19, 20, 2);
    for (let x = 1; x < 47; x++) {
      const y = 8 + Math.round((((x - 24) / 22) * 6) * (f ? 1 : -1));
      rect(g, WOOD[2], x, y, 1, 1);
      rect(g, WOOD[0], x, y + 1, 1, 2);
      rect(g, WOOD[1], x, y + 3, 1, 1);
    }
    disc(g, GOLD[0], 24, 10, 2.6);
  });
}

export const pole = () => plain(16, 48, (g) => {
  for (let y = 0; y < 48; y++) {
    const u = Math.floor((y + 0) / 12) % 2;
    rect(g, INK, 0, y, 16, 1);
    rect(g, u ? CREAM[0] : RED[0], 1, y, 14, 1);
    rect(g, u ? CREAM[2] : RED[2], 1, y, 2, 1);
    rect(g, u ? CREAM[1] : RED[1], 10, y, 5, 1);
  }
});

export const patch = (slice) => plain(42, 40, (g) => {
  for (let i = 0; i < 40; i++) slice(g, i);
});

export function drum() {
  return inked(40, 40, (g) => {
    disc(g, RED[1], 20, 20, 18.6);
    disc(g, RED[0], 19.6, 19.6, 17.6);
    disc(g, GOLD[1], 20, 20, 16);
    disc(g, GOLD[0], 19.6, 19.6, 15.2);
    disc(g, CREAM[1], 20, 20, 13.6);
    disc(g, CREAM[0], 19.4, 19.4, 12.8);
    disc(g, RED[0], 20, 20, 5);
    for (const x of [6, 30]) rect(g, SUIT[0], x, 35, 4, 4);
  });
}

function turned(g, cx, cy, w, h, a, paint) {
  const r = Math.ceil(Math.hypot(w, h) / 2);
  const [s, k] = [Math.sin(a), Math.cos(a)];
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const u = x * k + y * s + w / 2;
    const v = -x * s + y * k + h / 2;
    if (u < 0 || v < 0 || u >= w || v >= h) continue;
    const t = paint(u, v);
    if (t) rect(g, t, Math.round(cx + x), Math.round(cy + y), 1, 1);
  }
}

export function pile(r, turn) {
  const o = r + 14;
  const size = o * 2;
  const c = canvas(size, size);
  const g = c.getContext("2d");
  const ink = (draw) => layer(g, size, size, draw);
  const put = (a, d, draw) => ink((q) => draw(q, o + Math.cos(a + turn) * r * d, o + Math.sin(a + turn) * r * d, a + turn));
  const leg = (q, x, y, a) => {
    turned(q, x, y, 20, 9, a, (u, v) => (v < 2 ? YELLOW[2] : v > 6 ? YELLOW[1] : YELLOW[0]));
    turned(q, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 7, 15, a, (u, v) => (u > 5 ? CREAM[0] : v < 4 ? RED[2] : RED[0]));
  };
  const arm = (q, x, y, a) => {
    turned(q, x, y, 18, 5, a, (u, v) => (v < 2 ? "#8cf0e0" : "#2fb6b4"));
    disc(q, "#ffffff", x + Math.cos(a) * 10, y + Math.sin(a) * 10, 4);
  };
  const dish = (k) => (q, x, y) => {
    disc(q, PLATE[1], x, y, k);
    disc(q, PLATE[0], x - 0.6, y - 0.6, k - 1);
    disc(q, PLATE[2], x, y, k * 0.62);
    disc(q, PLATE[0], x, y, k * 0.45);
  };
  put(0.5, 0.84, leg);
  put(1.15, 0.86, leg);
  put(3.6, 0.86, arm);
  put(5.1, 0.8, (q, x, y, a) => turned(q, x, y, 26, 7, a, (u, v) => (u > 19 ? (v > 0.5 ? GOLD[0] : GOLD[2]) : v > 1 && v < 6 ? (v < 3 ? GOLD[2] : v > 4 ? GOLD[0] : null) : null)));
  put(2.4, 0.95, (q, x, y, a) => turned(q, x, y, 15, 14, a, (u, v) => (u > 13 ? "#8f97b8" : u < 3 ? SUIT[2] : u < 6 ? RED[0] : v < 3 ? SUIT[2] : SUIT[0])));
  ink((q) => {
    disc(q, "#54243c", o, o, r);
    disc(q, "#6c3248", o - 2, o - 2, r - 4);
  });
  const k = r / 34;
  put(0.2, 0.56, (q, x, y, a) => turned(q, x, y, 24 * k, 17 * k, a, (u, v) => (v < 3 || v > 17 * k - 3 ? GOLD[0] : (u + 60) % 8 < 3 ? CREAM[0] : RED[0])));
  put(4.3, 0.62, (q, x, y) => {
    disc(q, RED[0], x, y, 12 * k);
    disc(q, GOLD[0], x, y, 10.4 * k);
    disc(q, CREAM[0], x, y, 9 * k);
  });
  put(1.75, 0.6, dish(10 * k));
  put(3.2, 0.5, (q, x, y) => ringAt(q, x, y, 14 * k, 14 * k, 3, 0, Math.PI * 2, [GOLD, RED]));
  put(2.7, 0.74, dish(8 * k));
  put(5.4, 0.72, dish(7 * k));
  put(0.9, 0.86, dish(6 * k));
  put(3.75, 0.86, (q, x, y, a) => turned(q, x, y, 13 * k, 10 * k, a, (u, v) => (v % 3 < 1 ? "#9aa3b8" : "#ffffff")));
  put(0, 0.05, (q, x, y) => {
    disc(q, SKIN[1], x, y, 8 * k);
    disc(q, SKIN[0], x - 0.6, y - 0.6, 7 * k);
    const [s, e] = [Math.sin(turn), Math.cos(turn)];
    const at = (u, v, t, z = 1) => rect(q, t, Math.round(x + u * k * e - v * k * s), Math.round(y + u * k * s + v * k * e), z, z);
    for (const u of [-4, -3, -2, 2, 3, 4]) at(u, 0, INK);
    at(0, 2, "#f0a88c", 2);
    for (let u = -4; u <= 4; u++) at(u, 5, "#8a6248");
  });
  return c;
}

export function key(f) {
  return inked(40, 34, (g) => {
    const k = [1, 0.55, 0.16][f];
    rect(g, GOLD[1], 17, 20, 6, 13);
    rect(g, GOLD[0], 17, 20, 4, 13);
    rect(g, GOLD[2], 17, 20, 1, 13);
    if (k < 0.3) {
      rect(g, GOLD[0], 17, 3, 6, 18);
      rect(g, GOLD[2], 17, 3, 2, 18);
      return;
    }
    for (const d of [-1, 1]) {
      disc(g, GOLD[1], 20 + d * 10 * k, 12, 9 * k, 9);
      disc(g, GOLD[0], 19.4 + d * 10 * k, 11.4, 8.4 * k, 8.4);
    }
    rect(g, GOLD[0], 17, 8, 6, 13);
    rect(g, GOLD[2], 17, 8, 1, 12);
  }).getContext("2d").canvas;
}

export function keyHoles(f) {
  const c = key(f);
  const g = c.getContext("2d");
  const k = [1, 0.55, 0.16][f];
  if (k < 0.3) return c;
  for (const d of [-1, 1]) {
    disc(g, INK, 20 + d * 10 * k, 12, 4.8 * k, 4.8);
    g.globalCompositeOperation = "destination-out";
    disc(g, "#000000", 20 + d * 10 * k, 12, 3.6 * k, 3.6);
    g.globalCompositeOperation = "source-over";
  }
  return c;
}

export function roller(lit) {
  const tones = lit
    ? ["#26346c", "#2e4080", "#385092", "#4462a6", "#5478bc", "#6890d0", "#5478bc", "#4462a6", "#385092", "#2e4080", "#26346c"]
    : ["#141a3c", "#182044", "#1c264e", "#212c58", "#273464", "#2e3d72", "#273464", "#212c58", "#1c264e", "#182044", "#141a3c"];
  return plain(64, 60, (g) => {
    for (let y = 0; y < 60; y++) rect(g, tones[Math.min(10, Math.floor((y / 60) * 11))], 0, y, 64, 1);
  });
}

export const pin = () => inked(5, 5, (g) => {
  rect(g, "#f0d898", 1, 1, 3, 3);
  rect(g, "#fff4c8", 1, 1, 2, 1);
});

export function cog(f) {
  return inked(17, 17, (g) => {
    const k = [1, 0.6, 0.2][f];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      rect(g, GOLD[1], Math.round(8 + Math.cos(a) * 6.5 * k) - 1, Math.round(8 + Math.sin(a) * 6.5) - 1, 3, 3);
    }
    disc(g, GOLD[1], 8.4, 8.4, 6 * k + 0.4, 6);
    disc(g, GOLD[0], 7.8, 7.8, 5.4 * k + 0.4, 5.4);
    if (f < 2) disc(g, "#5a3a1c", 8, 8, 2.4 * k, 2.4);
    rect(g, GOLD[2], Math.round(8 - 3.4 * k), 5, 1, 4);
  });
}

export function comb(gap) {
  return inked(74, 14, (g) => {
    rect(g, "#2a3568", 1, 10, 72, 3);
    for (let i = 0; i < 9; i++) {
      const x = 2 + i * 8;
      if (gap && i === 4) {
        rect(g, "#2a3568", x + 1, 8, 2, 2);
        continue;
      }
      rect(g, "#35427c", x, 2, 5, 9);
      rect(g, "#47569a", x, 2, 1, 9);
    }
  }, "#0f1430");
}

export function hook(f) {
  return inked(24, 40, (g) => {
    const t = ["#d8962c", "#ffcf6a"];
    rect(g, t[0], 10, 1, 3, 5);
    for (const [x, y] of [[1, 5], [17, 5], [1, 25], [17, 25]]) {
      rect(g, t[0], x, y + (y > 9 ? 3 : 0), 6, 3);
      rect(g, t[0], x + (x > 9 ? 3 : 0), y, 3, 6);
    }
    rect(g, t[1], 1, 5, 6, 1);
    rect(g, t[1], 17, 5, 6, 1);
    if (f === 0) return;
    for (let i = 0; i < (f === 1 ? 5 : 11); i++) rect(g, i % 2 ? "#dfe5ef" : "#7c88ac", 9 + (i % 2) * 2, 8 + i * 2, 4, 2);
  });
}

export function wheel(f) {
  return inked(13, 13, (g) => {
    disc(g, SUIT[0], 6, 6, 5.4);
    disc(g, GOLD[0], 6, 6, 3.4);
    if (f) rect(g, RED[0], 3, 5, 6, 2);
    else rect(g, RED[0], 5, 3, 2, 6);
  });
}

export function balloons() {
  const c = canvas(56, 62);
  const g = c.getContext("2d");
  const all = [[28, 9, RED[0]], [14, 15, GOLD[0]], [42, 15, "#46b8d8"], [21, 24, CREAM[0]], [35, 25, RED[0]], [28, 34, GOLD[0]]];
  for (const [x, y] of all) line(g, "#d8c4b8", x, y + 6, 28, 61);
  for (const [x, y, t] of all) layer(g, 56, 62, (q) => {
    disc(q, t, x, y, 7, 8);
    rect(q, "#ffffff", x - 4, y - 5, 2, 3);
    rect(q, t, x - 1, y + 8, 2, 2);
  });
  return c;
}

export function podium(w) {
  return inked(w, 14, (g) => {
    rect(g, RED[0], 1, 1, w - 2, 12);
    rect(g, RED[1], 1, 9, w - 2, 4);
    for (let x = 1; x < w - 1; x++) {
      const k = (x - 1) % 12;
      rect(g, k % 12 < 6 ? CREAM[0] : RED[0], x, 3, 1, 5 + (k % 6 === 0 || k % 6 === 5 ? 0 : 1));
    }
    rect(g, GOLD[0], 1, 1, w - 2, 2);
    rect(g, GOLD[2], 1, 1, w - 2, 1);
    rect(g, GOLD[1], 1, 12, w - 2, 1);
  });
}

export const banana = () => inked(16, 8, (g) => {
  rect(g, YELLOW[0], 6, 2, 4, 3);
  line(g, YELLOW[0], 6, 3, 1, 5, 2);
  line(g, YELLOW[0], 9, 3, 13, 5, 2);
  rect(g, YELLOW[0], 7, 4, 2, 3);
  rect(g, "#8a5030", 7, 1, 2, 1);
  rect(g, YELLOW[2], 6, 2, 3, 1);
});

export const slide = () => inked(28, 9, (g) => {
  rect(g, GOLD[0], 1, 1, 25, 2);
  rect(g, GOLD[2], 1, 1, 25, 1);
  rect(g, GOLD[0], 1, 6, 25, 2);
  rect(g, GOLD[0], 24, 1, 3, 7);
});

export const rung = (lit) => inked(12, 7, (g) => {
  rect(g, lit ? "#fff6d8" : WOOD[2], 1, 1, 10, 1);
  rect(g, lit ? "#ffd98a" : WOOD[0], 1, 2, 10, 3);
  rect(g, WOOD[1], 1, 5, 10, 1);
});

export const stair = (lit) => inked(12, 9, (g) => {
  rect(g, CREAM[2], 1, 1, 10, 1);
  rect(g, lit ? GOLD[0] : "#8a5bd0", 1, 2, 10, 3);
  rect(g, lit ? GOLD[2] : "#b48cf0", 1, 2, 10, 1);
  rect(g, "#4a2c80", 1, 5, 10, 3);
  rect(g, lit ? "#ffffff" : GOLD[0], 5, 5, 2, 2);
});

export function tape(torn) {
  return inked(30, 40, (g) => {
    for (const x of [2, 24]) {
      rect(g, CREAM[0], x, 3, 4, 36);
      for (let y = 4; y < 38; y += 8) rect(g, RED[0], x, y, 4, 4);
      disc(g, GOLD[0], x + 2, 3, 3);
    }
    if (torn) {
      line(g, RED[0], 5, 16, 9, 27, 3);
      line(g, RED[0], 23, 16, 20, 30, 3);
      return;
    }
    rect(g, RED[0], 6, 14, 18, 7);
    rect(g, RED[2], 6, 14, 18, 1);
    rect(g, GOLD[0], 6, 17, 18, 1);
  });
}

export const board = () => inked(30, 14, (g) => {
  for (let i = 0; i < 5; i++) rect(g, i % 2 ? "#dfe5ef" : "#6f7891", 5 + (i % 2), 12 - i * 2, 10, 2);
  for (let x = 1; x < 29; x++) {
    rect(g, RED[2], x, 1 + (x > 14 ? 0 : 1), 1, 1);
    rect(g, x % 8 < 4 ? RED[0] : CREAM[0], x, 2 + (x > 14 ? 0 : 1), 1, 3);
  }
});

export function flap(side) {
  return inked(28, 28, (g) => {
    const path = [[8, 26], [11, 17], [17, 9], [25, 9]];
    const put = (tone, x, y, w, h) => rect(g, tone, side ? x : 28 - x - w, y, w, h);
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * 2.999;
      const a = Math.floor(t);
      const u = t - a;
      const x = path[a][0] + (path[a + 1][0] - path[a][0]) * u;
      const y = path[a][1] + (path[a + 1][1] - path[a][1]) * u + (t > 2 ? 7 * (t - 2) ** 2 : 0);
      const r = 6.5 - t * 1.5;
      const jag = i > 48 ? Math.floor(i / 3) % 2 : 0;
      put(CREAM[1], Math.round(x - r), Math.round(y), Math.round(r) - jag, 2);
      put(RED[0], Math.round(x), Math.round(y - 1), Math.round(r) + 1 - jag, 2);
      put(RED[1], Math.round(x + r) - 1, Math.round(y), 2, 2);
    }
  });
}

export function jumbo(f) {
  const w = 50;
  const h = 78;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const sway = f ? 1 : 0;
  layer(g, w, h, (q) => {
    rect(q, HIDE[1], 12, 34, 26, 40);
    rect(q, HIDE[0], 13, 34, 20, 40);
    rect(q, HIDE[1], 23, 52, 4, 24);
    for (const x of [12, 27]) {
      rect(q, HIDE[0], x, 52, 11, 24);
      for (let i = 0; i < 3; i++) rect(q, CREAM[0], x + 1 + i * 3, 73, 2, 3);
    }
  });
  layer(g, w, h, (q) => {
    for (const s of [-1, 1]) {
      disc(q, HIDE[1], 25 + s * (15 - sway), 24, 8, 14);
      disc(q, HIDE[0], 25 + s * (15 - sway), 23, 7, 12.4);
      disc(q, "#e6a0a8", 25 + s * (16 - sway), 24, 4, 8.6);
    }
  });
  layer(g, w, h, (q) => {
    disc(q, HIDE[1], 25, 25, 12, 16);
    disc(q, HIDE[0], 24.4, 24, 10.8, 14.6);
    disc(q, HIDE[2], 23, 14, 5, 2);
  });
  layer(g, w, h, (q) => {
    disc(q, RED[0], 25, 10, 9, 4);
    rect(q, GOLD[0], 17, 12, 17, 2);
    disc(q, GOLD[0], 25, 5, 3);
  });
  for (const x of [18, 30]) {
    rect(g, INK, x, 20, 3, 1);
    rect(g, INK, x, 22, 2, 3);
  }
  layer(g, w, h, (q) => {
    rect(q, CREAM[0], 16, 36, 3, 7);
    rect(q, CREAM[0], 31, 36, 3, 7);
  });
  return c;
}

export function below() {
  const w = 192;
  const h = 52;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  rect(g, "#241844", 0, 6, w, h - 6);
  const cap = (x, y, r, tones, lit) => {
    for (const k of [-w, 0, w]) {
      for (let i = 0; i < r; i++) {
        const hw = 1 + Math.round(((i + 1) / r) ** 1.3 * r);
        for (let q = -hw; q < hw; q++) rect(g, tones[(Math.floor(((q + hw) / (hw * 2)) * 6) % 2) + (q > hw * 0.4 ? 2 : 0)], x + k + q, y + i, 1, 1);
      }
      for (let q = -r - 1; q < r + 1; q++) if ((q + r) % 4 < 3) rect(g, "#b0804e", x + k + q, y + r, 1, 1);
      rect(g, "#3a2456", x + k - r + 1, y + r + 1, r * 2 - 2, 5);
      rect(g, lit, x + k - 2, y + r + 2, 4, 4);
      rect(g, "#ffcf6a", x + k, y - 3, 1, 3);
    }
  };
  const plum = ["#4a2c66", "#6a4680", "#3c2256", "#583a70"];
  const teal = ["#2e3a72", "#4a5a92", "#262f60", "#3e4c80"];
  const rose = ["#6a2c5a", "#8c4c70", "#582048", "#743c60"];
  for (let i = 0; i < 40; i++) {
    const x = (i * 37) % w;
    const y = 10 + ((i * 23) % 40);
    rect(g, i % 5 ? "#3a2a62" : "#8a5c58", x, y, 2, 2);
  }
  for (const [x, y, r, t] of [[14, 6, 10, plum], [52, 4, 12, teal], [92, 7, 9, rose], [128, 5, 11, plum], [168, 6, 10, teal]]) cap(x, y, r, t, "#e09a50");
  for (const [x, y, r, t] of [[34, 24, 15, rose], [78, 28, 12, plum], [112, 23, 16, teal], [154, 27, 13, plum], [188, 25, 12, rose]]) cap(x, y, r, t, "#ffc870");
  for (let x = 0; x < w; x += 6) rect(g, x % 18 ? "#e0a050" : "#ffe9a0", x, 21 + Math.round(3 * Math.sin((x / w) * Math.PI * 8)), 1, 1);
  return c;
}

export function awning(tones) {
  return plain(64, 100, (g) => {
    for (let x = 0; x < 64; x++) for (let y = 0; y < 100; y++) {
      if (y < 12 + BAYER[(y & 3) * 4 + (x & 3)] * 1.6) continue;
      rect(g, tones[Math.floor(x / 16) % 2], x, y, 1, 1);
    }
  });
}

export function lamp() {
  return inked(22, 24, (g) => {
    rect(g, STEEL[1], 10, 1, 2, 6);
    wedge(g, "#2a2438", 11, 7, 6, 16, 9);
    rect(g, "#4a3c58", 8, 8, 2, 7);
    rect(g, GOLD[0], 3, 16, 16, 2);
    disc(g, "#fff3c0", 11, 19, 6, 2.6);
  });
}
