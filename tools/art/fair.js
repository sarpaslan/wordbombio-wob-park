import { INK, canvas, rect, disc, wedge, line, inked, paw, mix } from "./core.js";
import { wrap } from "./scene.js";
import { humps } from "./worlds.js";

export function bulbs(g, x0, y0, x1, y1, sag, step, wire, colors) {
  const n = Math.abs(x1 - x0);
  const at = (i) => Math.round(y0 + ((y1 - y0) * i) / n + (4 * sag * i * (n - i)) / (n * n));
  for (let i = 0; i <= n; i++) rect(g, wire, x0 + i, at(i), 1, 1);
  for (let i = Math.round(step / 2), k = 0; i < n; i += step, k++) {
    rect(g, colors[k % colors.length], x0 + i, at(i) + 1, 2, 2);
  }
}

export function flag(g, x, y, pole, tone, w = 8) {
  rect(g, pole, x, y - 9, 1, 10);
  for (let i = 0; i < w; i++) rect(g, tone, x + 1 + i, y - 9 + (i >> 1) - (i > 4 ? 1 : 0), 1, Math.max(1, 5 - (i >> 1)));
}

export function bigTop(g, cx, base, w, wall, roof, tones, { n = 8, trim, door, pole = tones[1], top = tones[0], tail = 8 } = {}) {
  const half = w / 2;
  const eave = base - wall;
  const wide = (i) => 2 + (half + 3) * ((i + 1) / roof) ** 1.55;
  for (let i = 0; i < roof; i++) {
    const hw = wide(i);
    for (let x = Math.round(-hw); x < Math.round(hw); x++) {
      const k = Math.floor(((x + 0.5) / hw + 1) * n * 0.5);
      rect(g, tones[(k % 2) + (x > hw * 0.45 ? 2 : 0)], cx + x, eave - roof + i, 1, 1);
    }
  }
  for (let x = Math.round(-half); x < half; x++) {
    const k = Math.floor(((x + 0.5) / half + 1) * n);
    rect(g, tones[(k % 2) + (x > half * 0.5 ? 2 : 0)], cx + x, eave, 1, wall);
  }
  const hw = Math.round(half + 5);
  for (let x = -hw; x < hw; x++) rect(g, trim, cx + x, eave, 1, ((x + hw) % 7) % 6 === 0 ? 2 : (x + hw) % 7 < 2 || (x + hw) % 7 > 4 ? 3 : 4);
  if (door) {
    for (let y = 4; y < wall; y++) {
      const d = Math.round(2 + ((y - 4) / wall) * w * 0.11);
      rect(g, door[0], cx - d, eave + y, d * 2, 1);
      if (d > 3) rect(g, door[1], cx - d + 2, eave + y, d * 2 - 4, 1);
    }
  }
  if (top) flag(g, cx, eave - roof, pole, top, tail);
}

export function ferrisWheel(g, cx, cy, r, base, tones, cars, lights) {
  const [frame, spoke, light] = tones;
  const n = 12;
  for (const s of [-1, 1]) line(g, frame, cx, cy, Math.round(cx + s * r * 0.55), base, 3);
  rect(g, frame, Math.round(cx - r * 0.36), Math.round(cy + (base - cy) * 0.62), Math.round(r * 0.72), 2);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    line(g, spoke, cx, cy, Math.round(cx + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1)));
  }
  for (const [q, col, t] of [[r - 5, spoke, 1], [r, frame, 2]]) for (let i = 0; i < 260; i++) {
    const a = (i / 260) * Math.PI * 2;
    rect(g, col, Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q), t, t);
  }
  disc(g, frame, cx + 0.5, cy + 0.5, 5);
  disc(g, light, cx + 0.5, cy + 0.5, 3);
  for (let i = 0; i < n * 2; i++) {
    const a = ((i + 0.5) / (n * 2)) * Math.PI * 2;
    rect(g, lights[i % lights.length], Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2);
  }
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(a) * (r + 1));
    const y = Math.round(cy + Math.sin(a) * (r + 1));
    const col = cars[i % cars.length];
    rect(g, col, x - 3, y + 3, 7, 4);
    rect(g, col, x - 2, y + 7, 5, 1);
    rect(g, col, x - 3, y - 1, 7, 2);
    rect(g, col, x - 2, y - 2, 5, 1);
    rect(g, light, x - 2, y + 1, 5, 2);
  }
}

export function coaster(g, points, base, tones, { loop, cars, light } = {}) {
  const [rail, post, lit] = tones;
  const y = (x) => {
    let i = 0;
    while (i < points.length - 2 && x > points[i + 1][0]) i++;
    const [[ax, ay], [bx, by]] = [points[i], points[i + 1]];
    return Math.round(ay + ((by - ay) * (1 - Math.cos((Math.PI * (x - ax)) / (bx - ax)))) / 2);
  };
  const x0 = points[0][0];
  const x1 = points[points.length - 1][0];
  for (let x = x0; x <= x1; x += 8) {
    rect(g, post, x, y(x), 1, base - y(x));
    for (let q = base - 10; q > y(x) + 3 && q > y(Math.min(x1, x + 8)) + 3 && x < x1; q -= 10) line(g, post, x, q + 8, x + 8, q);
  }
  for (let x = x0; x <= x1; x++) {
    rect(g, rail, x, y(x), 1, 3);
    rect(g, lit, x, y(x), 1, 1);
  }
  if (loop) {
    const [lx, r] = loop;
    const cy = y(lx) - r + 1;
    for (const [q, col] of [[r, rail], [r - 1, rail], [r - 2, lit]]) for (let i = 0; i < 160; i++) rect(g, col, Math.round(lx + Math.cos((i / 80) * Math.PI) * q * 0.92), Math.round(cy + Math.sin((i / 80) * Math.PI) * q), 1, 1);
  }
  if (cars) {
    const [cx, ...cols] = cars;
    cols.forEach((col, i) => {
      const x = cx - i * 9;
      rect(g, col, x - 4, y(x) - 5, 8, 5);
      rect(g, light, x - 3, y(x) - 7, 2, 2);
      rect(g, light, x + 1, y(x) - 7, 2, 2);
    });
  }
}

export function slideTower(g, x, base, h, tones) {
  const [a, b, dark, roof] = tones;
  for (let y = 0; y < h; y++) {
    const half = Math.round(6 + (5 * y) / h);
    rect(g, a, x - half, base - h + y, half * 2, 1);
    rect(g, dark, x + half - 3, base - h + y, 3, 1);
    if (((y + 2) % 14) < 5) rect(g, b, x - half - 2, base - h + y, half * 2 + 4, 1);
  }
  wedge(g, roof, x, base - h - 11, 1, 18, 11);
}

export function fairFar(g, W, H) {
  const c = ["#b0604e", "#9c5250", "#d08058"];
  const gold = ["#ffe59a", "#fff6cc"];
  humps(g, W, H, 80, 52, 9, ["#d98f58", "#efab68"], 5);
  wrap(g, W, () => {
    coaster(g, [[214, 86], [236, 78], [270, 30], [304, 74], [330, 52], [356, 82], [384, 60], [414, 84], [440, 88]], H, ["#a85a50", "#bd6e52", "#e89a5e"], { loop: [356, 15], cars: [262, "#8a3f50", "#f6d08a", "#8a3f50"], light: "#ffe59a" });
    slideTower(g, 480, H, 48, ["#e0a068", "#b0584e", "#c27e58", "#9c4850"]);
    ferrisWheel(g, 112, 46, 38, H, [c[1], "#b86a54", "#ffe9a8"], ["#8f4350", "#f3c27a", "#c0604c"], gold);
  });
  humps(g, W, H, 92, 40, 5, [c[0], "#c87456"], 11);
  wrap(g, W, () => {
    const tone = ["#a04a4e", "#dc9a68", "#8c4048", "#c08058"];
    bigTop(g, 34, 100, 40, 10, 20, tone, { n: 6, trim: "#8a3f4a", top: "#f3c27a" });
    bigTop(g, 190, 100, 46, 11, 24, tone, { n: 6, trim: "#8a3f4a", top: "#f3c27a" });
    bigTop(g, 446, 100, 36, 9, 18, tone, { n: 6, trim: "#8a3f4a", top: "#f3c27a" });
  });
  humps(g, W, H, 99, 36, 3, ["#8f4650", "#a8584e"], 17);
}

export function fairMid(g, W, H) {
  const a = ["#6d3450", "#8a4a58", "#5c2b48", "#743e50"];
  const b = ["#5c3560", "#7c5068", "#4d2b54", "#69435e"];
  const lit = ["#d98a4c", "#ffc870"];
  const pole = "#4a2742";
  humps(g, W, H, H - 24, 48, 8, ["#8a4a56", "#a35c5a"], 5);
  wrap(g, W, () => {
    bigTop(g, 70, H - 6, 104, 24, 40, a, { n: 10, trim: "#94505a", door: lit, pole, top: "#d98a4c", tail: 10 });
    bigTop(g, 262, H - 6, 88, 22, 34, b, { n: 8, trim: "#865870", door: lit, pole, top: "#d98a4c", tail: 10 });
    bigTop(g, 166, H - 6, 44, 16, 18, b, { n: 6, trim: "#865870", pole, top: "#a8605a" });
    bigTop(g, 346, H - 6, 46, 16, 20, a, { n: 6, trim: "#94505a", pole, top: "#a8605a" });
    for (const x of [130, 204, 316, 376]) {
      rect(g, pole, x, H - 58, 2, 56);
      rect(g, "#6d3f58", x, H - 58, 1, 56);
    }
    const col = ["#ffd982", "#ffb45c"];
    for (const [x0, x1, s] of [[130, 204, 9], [204, 316, 13], [316, 376, 8], [-8, 130, 15]]) bulbs(g, x0 + 1, H - 57, x1, H - 57, s, 8, pole, col);
  });
  humps(g, W, H, H - 8, 40, 4, ["#4d2944", "#6b3a50"], 17);
}

const RED = ["#e8485c", "#b02c48", "#ff8a90"];
const CREAM = ["#fff0d4", "#e0c39c"];
const GOLD = ["#ffc53d", "#d08a24", "#fff0a0"];
const WOOD = ["#c07a44", "#84492c", "#e8aa6c"];
const TEAL = ["#36b8c4", "#208098", "#a0f0ec"];
const TENT = [RED[0], CREAM[0], RED[1], CREAM[1]];

export function tent() {
  const c = inked(62, 56, (g) => bigTop(g, 30, 56, 46, 22, 22, TENT, { n: 5, trim: GOLD[0], door: ["#5a2c48", "#ffb85a"], pole: WOOD[1], top: TEAL[0], tail: 9 }));
  const g = c.getContext("2d");
  for (let x = 4; x < 56; x++) rect(g, GOLD[2], x, 34, 1, 1);
  return c;
}

export function popcorn() {
  const c = inked(38, 42, (g) => {
    rect(g, GOLD[1], 5, 10, 2, 13);
    rect(g, GOLD[1], 28, 10, 2, 13);
    rect(g, "#ffe9b0", 7, 10, 21, 13);
    rect(g, "#fff8dc", 8, 11, 5, 5);
    for (const [x, y] of [[8, 20], [11, 18], [14, 17], [17, 16], [20, 18], [23, 19], [25, 21], [12, 21], [16, 20], [20, 21]]) {
      disc(g, "#ffffff", x + 1, y + 1, 2);
      rect(g, "#f0c060", x + 1, y + 1, 1, 1);
    }
    rect(g, RED[0], 3, 23, 29, 11);
    rect(g, RED[2], 3, 23, 29, 1);
    rect(g, RED[1], 3, 32, 29, 2);
    for (let x = 7; x < 30; x += 8) rect(g, CREAM[0], x, 24, 4, 8);
    rect(g, WOOD[0], 32, 24, 5, 2);
    rect(g, WOOD[0], 27, 34, 3, 8);
    for (let x = 1; x < 34; x++) {
      const s = Math.floor(x / 4) % 2;
      rect(g, TENT[s], x, 5, 1, 5 + (x % 4 === 1 || x % 4 === 2 ? 2 : 1));
      if (x > 3 && x < 31) rect(g, TENT[s], x, 2, 1, 3);
    }
    rect(g, GOLD[0], 14, 1, 7, 1);
  });
  c.getContext("2d").drawImage(inked(38, 42, (g) => {
    disc(g, GOLD[1], 11, 36, 5);
    disc(g, GOLD[0], 11, 36, 4);
    disc(g, RED[1], 11, 36, 2.6);
    rect(g, GOLD[2], 10, 32, 2, 8);
    rect(g, GOLD[2], 7, 35, 8, 2);
  }), 0, 0);
  return c;
}

export function ticket() {
  const c = inked(34, 46, (g) => {
    rect(g, TEAL[0], 5, 16, 24, 30);
    rect(g, TEAL[1], 24, 16, 5, 30);
    rect(g, TEAL[2], 5, 16, 1, 30);
    rect(g, INK, 9, 19, 16, 12);
    rect(g, "#ffcf6b", 10, 20, 14, 10);
    rect(g, "#fff2b8", 11, 21, 5, 4);
    rect(g, CREAM[0], 7, 31, 20, 3);
    rect(g, CREAM[1], 7, 33, 20, 1);
    rect(g, TEAL[1], 9, 37, 16, 7);
    rect(g, TEAL[0], 10, 38, 14, 5);
    for (let i = 0; i < 9; i++) {
      const hw = 5 + i * 1.2;
      for (let x = Math.round(-hw); x < hw; x++) rect(g, TENT[Math.floor(((x + 0.5) / hw + 1) * 3.5) % 2 ? 1 : 0], 17 + x, 5 + i, 1, 1);
    }
    for (let x = 0; x < 32; x++) rect(g, TENT[Math.floor(x / 5) % 2], 1 + x, 14, 1, x % 5 === 0 || x % 5 === 4 ? 3 : 4);
    disc(g, GOLD[0], 17, 4, 2.6);
  });
  const g = c.getContext("2d");
  g.drawImage(inked(34, 46, (q) => {
    rect(q, "#ffe07a", 11, 37, 12, 7);
    rect(q, "#fff6c4", 11, 37, 12, 1);
    rect(q, "#d99a34", 11, 43, 12, 1);
    q.clearRect(11, 40, 1, 1);
    q.clearRect(22, 40, 1, 1);
  }), 0, 0);
  paw(g, 15, 39, RED[0]);
  return c;
}

export function bunting() {
  return inked(66, 34, (g) => {
    for (const x of [2, 61]) {
      rect(g, WOOD[0], x, 3, 3, 31);
      rect(g, WOOD[2], x, 3, 1, 31);
      disc(g, GOLD[0], x + 1.5, 2.5, 2);
    }
    const sag = (x) => 5 + Math.round((36 * (x - 5) * (61 - x)) / (56 * 56));
    for (let x = 5; x < 61; x++) rect(g, WOOD[1], x, sag(x), 1, 1);
    const cols = [RED[0], CREAM[0], TEAL[0], GOLD[0], "#a878e0", RED[0], CREAM[0], TEAL[0]];
    cols.forEach((col, i) => {
      const x = 6 + i * 7;
      for (let k = 0; k < 6; k++) {
        const w = 5 - Math.floor(k * 0.9);
        rect(g, mix(col, INK, 0.2), x + ((k * 0.9) >> 1), sag(x + 2) + 1 + k, w, 1);
        rect(g, col, x + ((k * 0.9) >> 1), sag(x + 2) + 1 + k, Math.max(1, w - 2), 1);
      }
    });
  });
}

export function carouselHorse() {
  const c = canvas(40, 48);
  const g = c.getContext("2d");
  g.drawImage(inked(40, 48, (q) => {
    rect(q, GOLD[0], 18, 4, 3, 40);
    for (let y = 5; y < 44; y += 4) rect(q, GOLD[1], 18, y, 3, 1);
    rect(q, GOLD[2], 18, 4, 1, 40);
    disc(q, GOLD[0], 19.5, 3.5, 2.6);
    rect(q, RED[0], 7, 43, 25, 5);
    rect(q, GOLD[0], 7, 43, 25, 1);
    rect(q, RED[1], 7, 47, 25, 1);
    for (let x = 10; x < 31; x += 6) rect(q, "#fff2a8", x, 45, 2, 1);
  }), 0, 0);
  g.drawImage(inked(40, 48, (q) => {
    const white = "#fff6ec";
    const shade = "#d8c0c4";
    for (const [pts, col] of [[[[13, 28], [8, 31], [11, 37]], shade], [[[26, 28], [32, 28], [31, 34]], shade], [[[11, 27], [5, 29], [5, 35]], white], [[[24, 29], [28, 33], [25, 38]], white]]) {
      for (let i = 0; i < 2; i++) line(q, col, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3);
      rect(q, GOLD[1], pts[2][0], pts[2][1] + 2, 3, 2);
    }
    disc(q, shade, 18.5, 25, 10.5, 6);
    disc(q, white, 18, 24, 10, 5);
    for (let i = 0; i < 12; i++) {
      rect(q, shade, 24 + Math.round(i * 0.45), 23 - i, 6, 1);
      rect(q, white, 24 + Math.round(i * 0.45), 23 - i, 4, 1);
    }
    rect(q, white, 28, 9, 6, 6);
    rect(q, white, 32, 11, 5, 5);
    rect(q, shade, 31, 15, 6, 2);
    rect(q, white, 29, 6, 2, 4);
  }), 0, 0);
  g.drawImage(inked(40, 48, (q) => {
    for (let i = 0; i < 13; i++) rect(q, i % 4 === 3 ? "#d06a9a" : "#ff9ac4", 22 + Math.round(i * 0.42), 21 - i, 4 - (i % 3 === 0 ? 1 : 0), 1);
    for (let i = 0; i < 10; i++) rect(q, i % 4 === 3 ? "#d06a9a" : "#ff9ac4", 7 - Math.round(Math.sin(i / 3.4) * 4), 21 + i, 3, 1);
    rect(q, RED[0], 14, 18, 10, 7);
    rect(q, RED[2], 14, 18, 10, 1);
    rect(q, GOLD[0], 14, 24, 10, 1);
    rect(q, GOLD[0], 13, 17, 3, 2);
    rect(q, GOLD[0], 22, 17, 3, 2);
  }), 0, 0);
  rect(g, INK, 32, 11, 1, 2);
  rect(g, INK, 35, 13, 1, 1);
  rect(g, RED[0], 31, 9, 1, 6);
  rect(g, GOLD[0], 31, 14, 6, 1);
  rect(g, GOLD[2], 18, 5, 1, 12);
  return c;
}

export function lollipops() {
  const c = canvas(34, 44);
  const g = c.getContext("2d");
  const candy = (cx, cy, r, a, b, foot) => g.drawImage(inked(34, 44, (q) => {
    rect(q, "#fff6ec", cx - 1, cy, 2, foot - cy);
    for (let y = -r; y < r; y++) for (let x = -r; x < r; x++) {
      const d = Math.hypot(x + 0.5, y + 0.5);
      if (d > r) continue;
      const t = (Math.atan2(y + 0.5, x + 0.5) / (Math.PI * 2) + 1 + d / (r * 1.15)) * 4;
      rect(q, Math.floor(t) % 2 ? a : b, cx + x, cy + y, 1, 1);
    }
    rect(q, "#ffffff", cx - Math.round(r * 0.55), cy - Math.round(r * 0.6), 2, 1);
  }), 0, 0);
  candy(17, 11, 10, "#ff6f91", "#fff0e0", 34);
  candy(7, 21, 5, "#56c8d0", "#fff0e0", 34);
  candy(27, 21, 5, "#ffc53d", "#fff0e0", 34);
  g.drawImage(inked(34, 44, (q) => {
    rect(q, WOOD[0], 4, 31, 26, 13);
    rect(q, WOOD[2], 4, 31, 26, 1);
    for (let x = 4; x < 30; x++) rect(q, TENT[Math.floor((x - 4) / 4) % 2], x, 32, 1, (x - 4) % 4 === 1 || (x - 4) % 4 === 2 ? 5 : 4);
    rect(q, WOOD[1], 4, 40, 26, 1);
    rect(q, WOOD[1], 26, 37, 4, 7);
  }), 0, 0);
  return c;
}

export function balloons() {
  const c = canvas(36, 50);
  const g = c.getContext("2d");
  const all = [[18, 7, "#ffc53d"], [8, 12, "#e8485c"], [28, 13, "#36b8c4"], [13, 21, "#a878e0"], [24, 22, "#ff8a4a"]];
  g.drawImage(inked(36, 50, (q) => {
    rect(q, "#6a748b", 14, 45, 8, 5);
    rect(q, "#98a2b6", 14, 45, 8, 1);
  }), 0, 0);
  for (const [x, y] of all) line(g, INK, x, y + 7, 18, 45);
  for (const [x, y, col] of all) g.drawImage(inked(36, 50, (q) => {
    disc(q, mix(col, INK, 0.22), x, y, 6, 6.6);
    disc(q, col, x - 0.5, y - 0.5, 5.2, 5.8);
    rect(q, mix(col, "#ffffff", 0.65), x - 3, y - 4, 2, 3);
    rect(q, mix(col, INK, 0.22), x - 1, y + 6, 2, 2);
  }), 0, 0);
  return c;
}

export function striker() {
  const c = inked(30, 64, (g) => {
    rect(g, TEAL[0], 7, 14, 12, 42);
    rect(g, TEAL[1], 16, 14, 3, 42);
    rect(g, CREAM[0], 10, 16, 5, 38);
    for (let i = 0; i < 6; i++) rect(g, ["#e8485c", "#ff8a4a", "#ffc53d", "#c8d850", "#6fc87a", "#56c8d0"][i], 10, 17 + i * 6, 5, 4);
    disc(g, RED[0], 13, 9, 8);
    disc(g, RED[1], 13, 9, 6.6);
    disc(g, GOLD[0], 13, 9, 4.6);
    disc(g, GOLD[2], 12, 8, 2.2);
    rect(g, WOOD[0], 3, 55, 20, 9);
    rect(g, WOOD[2], 3, 55, 20, 1);
    rect(g, WOOD[1], 3, 61, 20, 3);
  });
  const g = c.getContext("2d");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    rect(g, i % 2 ? "#ffd86b" : "#fff6c4", Math.round(12.5 + Math.cos(a) * 6.4), Math.round(8.5 + Math.sin(a) * 6.4), 1, 1);
  }
  g.drawImage(inked(30, 64, (q) => {
    line(q, "#ffe2a8", 26, 62, 23, 48, 2);
    rect(q, RED[0], 18, 43, 10, 6);
    rect(q, RED[2], 18, 43, 10, 1);
    rect(q, GOLD[0], 18, 43, 2, 6);
    rect(q, GOLD[0], 26, 43, 2, 6);
  }), 0, 0);
  g.drawImage(inked(30, 64, (q) => {
    disc(q, "#6a748b", 9, 55, 5, 2);
    disc(q, "#cfd6e2", 9, 54, 4, 1.4);
  }), 0, 0);
  return c;
}

export function bassDrum() {
  const c = canvas(30, 28);
  const g = c.getContext("2d");
  g.drawImage(inked(30, 28, (q) => {
    line(q, WOOD[0], 9, 18, 3, 26, 2);
    line(q, WOOD[0], 19, 18, 25, 26, 2);
    disc(q, GOLD[1], 25, 8, 2.4, 6);
    disc(q, GOLD[0], 24.6, 8, 1.6, 5);
  }), 0, 0);
  g.drawImage(inked(30, 28, (q) => {
    disc(q, RED[1], 14.5, 14, 12, 12);
    disc(q, RED[0], 14, 13.6, 11.4, 11.4);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      rect(q, GOLD[0], Math.round(13.5 + Math.cos(a) * 10.4), Math.round(13 + Math.sin(a) * 10.4), 2, 2);
    }
    disc(q, CREAM[1], 14, 14, 9, 9);
    disc(q, CREAM[0], 13.6, 13.4, 8.4, 8.4);
  }), 0, 0);
  ["..##..##..", "#.##..##.#", "##......##", "##..##..##", "...####...", "..######..", "..######..", "..##..##.."].forEach((row, y) => [...row].forEach((ch, x) => ch === "#" && rect(g, RED[0], 9 + x, 9 + y, 1, 1)));
  return c;
}
