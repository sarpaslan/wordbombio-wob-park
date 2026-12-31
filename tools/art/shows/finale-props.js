import { INK, disc, hash, inked, line, plain, rect, wedge } from "../core.js";
import { paper, peep, smile } from "./finale-kit.js";

const mod = (a, n) => ((a % n) + n) % n;

export const BOATS = [72, 77, 90];
const HULLS = [["#e8604c", "#b83c40", "#ff9a7c"], ["#3fa8b4", "#28788a", "#8ae0dc"], ["#f0b040", "#c07c28", "#ffdc8c"]];

function boat(k) {
  const w = BOATS[k];
  const [base, dark, light] = HULLS[k];
  return inked(w + 2, 34, (g) => {
    for (let i = 0; i < 24; i++) {
      const cut = i < 9 ? 0 : Math.round(((i - 9) / 15) ** 2 * 13);
      rect(g, i < 4 ? light : i < 9 ? "#fff0dc" : i < 18 ? base : dark, 1 + cut, 5 + i, w - cut * 2, 1);
    }
    rect(g, "#ffe6b4", 1, 1, w, 3);
    rect(g, "#c08a58", 1, 4, w, 2);
    for (let x = 12; x < w - 6; x += 15) disc(g, INK, x, 18.5, 4), disc(g, "#a6e4f0", x, 18.5, 3), rect(g, "#ffffff", x - 2, 16, 2, 2);
  });
}

function wave(f) {
  const [a, b, c] = [["#6cbcd8", "#4a98be", "#d8f4fc"], ["#4a98be", "#36789f", "#a6dcec"], ["#36789f", "#2a6488", "#6cb8d4"]][f];
  return plain(64, 40, (g) => {
    for (let x = 0; x < 64; x++) {
      const u = mod(x, 32) / 32;
      const y = Math.round(9 - Math.sin(u * Math.PI) ** 0.8 * 8);
      rect(g, a, x, y, 1, 40 - y);
      rect(g, c, x, y, 1, 2);
      rect(g, b, x, y + 13, 1, 40);
      if (mod(x, 32) > 8 && mod(x, 32) < 22) rect(g, c, x, 15 + Math.round(Math.sin(((mod(x, 32) - 8) / 14) * Math.PI) * -3), 1, 1);
    }
  });
}

function surf(f) {
  return inked(34, 20, (g) => {
    for (let x = 0; x < 32; x++) {
      const u = x / 31;
      const y = Math.round(3 + (1 - u) * 11 * (1 - u * 0.2) - Math.sin(u * 9 + f * 2) * 0.8);
      rect(g, "#4a98be", 1 + x, y, 1, 19 - y);
      rect(g, "#d8f4fc", 1 + x, y, 1, 3);
      if (y + 7 < 18) rect(g, "#a6dcec", 1 + x, y + 7, 1, 1);
    }
    disc(g, "#ffffff", 30, 5, 3);
    disc(g, "#ffffff", 26, 3, 3 - f);
    rect(g, "#ff9a4c", 5, 1, 20, 3);
    rect(g, "#ffe28c", 5, 1, 20, 1);
  });
}

const CAPS = {
  stair: [["#e8606a", "#ff9a94", "#a82a44"], ["#ffb04c", "#fff0c0", "#d8702c"]],
  hay: [["#f4cc5c", "#fff0a8", "#b8802c"], ["#ffe88a", "#fffbe0", "#e0a03c"]],
  slab: [["#d6c898", "#f4ecc4", "#8a7a54"], ["#8adc8c", "#e6ffc8", "#4a9a56"]],
  podium: [["#ffc53d", "#fff0b0", "#c8802c"], ["#7ae0ec", "#e8ffff", "#3f9cb8"]],
};

function cap(kind, f) {
  if (kind === "spark") return spark(f);
  const [base, light, dark] = CAPS[kind][f];
  return inked(16, 7, (g) => {
    rect(g, base, 1, 1, 14, 5);
    rect(g, light, 1, 1, 14, 2);
    rect(g, dark, 1, 5, 14, 1);
    if (kind === "podium") for (let x = 3; x < 14; x += 4) rect(g, dark, x, 3, 2, 2);
    if (kind === "hay") for (let x = 2; x < 14; x += 3) rect(g, dark, x, 3 + (x % 2), 2, 1);
  });
}

function starShape(g, color, cx, cy, r, k = 0.5, turn = 0) {
  g.fillStyle = color;
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const dx = x + 0.5 - cx;
    const dy = y + 0.5 - cy;
    const a = mod(Math.atan2(dx, -dy) / (Math.PI * 2) * 5 + turn, 1);
    const u = Math.abs(a - 0.5) * 2;
    const p = Math.PI / 5;
    const t = (1 - u) * p;
    const lim = (r * r * k * Math.sin(p)) / (r * Math.sin(t) + r * k * Math.sin(p - t));
    if (Math.hypot(dx, dy) < lim) g.fillRect(x, y, 1, 1);
  }
}

function spark(f) {
  return inked(24, 24, (g) => {
    starShape(g, f ? "#ffe88a" : "#e8a83c", 12, 13, 11.5, 0.56);
    starShape(g, f ? "#fffbe0" : "#ffd65a", 11.5, 12, 8.5, 0.56);
    for (const x of [8, 14]) peep(g, "#6a3c2c", x, 11);
    if (f) rect(g, "#6a3c2c", 10, 15, 4, 3), rect(g, "#ff8a7a", 11, 17, 2, 1);
    else rect(g, "#6a3c2c", 10, 15, 4, 1);
  });
}

function drum(f) {
  return inked(24, 24, (g) => {
    const d = f ? 2 : 0;
    rect(g, "#b4a474", 3, 6, 18, 17);
    rect(g, "#d6c898", 3, 6, 3, 17);
    rect(g, "#8a7a54", 17, 6, 4, 17);
    rect(g, "#5a4a34", 6, 12, 4, 4);
    rect(g, "#5a4a34", 13, 12, 4, 4);
    rect(g, "#ffe28c", 7, 13, 2, 2);
    rect(g, "#ffe28c", 14, 13, 2, 2);
    rect(g, "#5a4a34", 7, 18, 9, 3);
    for (let x = 8; x < 15; x += 3) rect(g, "#fff0c8", x, 18, 2, 1);
    rect(g, "#e8604c", 1, 4 + d, 22, 5);
    rect(g, "#ffa88c", 1, 4 + d, 22, 1);
    rect(g, "#fff0d4", 2, 1 + d, 20, 3);
    if (!f) rect(g, "#ffffff", 4, 1, 12, 1);
  });
}

function timpani(f) {
  return inked(38, 38, (g) => {
    const d = f ? 2 : 0;
    for (let i = 0; i < 24; i++) {
      const half = Math.round(17 * Math.sqrt(1 - (i / 24) ** 2.2));
      rect(g, "#eba63a", 19 - half, 8 + i, half * 2, 1);
      rect(g, "#ffe28c", 19 - half + 3, 8 + i, Math.max(1, half >> 2), 1);
      rect(g, "#b8702a", 19 + Math.round(half * 0.45), 8 + i, half - Math.round(half * 0.45), 1);
    }
    line(g, "#8a4e28", 12, 28, 7, 36, 2);
    line(g, "#8a4e28", 25, 28, 30, 36, 2);
    rect(g, "#8a4e28", 18, 30, 3, 7);
    rect(g, "#c83c50", 1, 5 + d, 36, 5);
    rect(g, "#ff8a8a", 1, 5 + d, 36, 1);
    for (let x = 4; x < 36; x += 7) rect(g, "#ffe28c", x, 6 + d, 2, 5);
    rect(g, "#fff8e4", 2, 2 + d, 34, 3);
    if (!f) rect(g, "#ffffff", 5, 1, 20, 1);
  });
}

function lantern(k) {
  const [a, b, c] = [["#ffb45e", "#e8703c", "#fff0b0"], ["#f08aa8", "#c04c80", "#ffe0e8"], ["#8ad8c8", "#4a98a0", "#e8fff4"]][k];
  return paper(20, 26, (g) => {
    rect(g, "#5a4a8c", 6, 1, 8, 3);
    disc(g, b, 10, 12, 8, 8.4);
    disc(g, a, 9, 12, 6.4, 8);
    disc(g, c, 9, 12, 3.4, 5.5);
    rect(g, "#5a4a8c", 6, 19, 8, 2);
    rect(g, "#ffcf6b", 9, 21, 2, 4);
  }, "#fff0d2");
}

function boo() {
  return inked(66, 62, (g) => {
    for (let y = 2; y < 61; y++) for (let x = 1; x < 65; x++) {
      const dx = x + 0.5 - 33;
      const dy = y + 0.5 - 28;
      const wide = y < 28 ? 29 * Math.sqrt(Math.max(0, 1 - (dy / 27) ** 2)) : 29 + (y - 28) * 0.05;
      const foot = 55 + Math.sin(x / 4.1) * 4;
      if (Math.abs(dx) > wide || y > foot) continue;
      rect(g, dx > 17 || y > foot - 4 ? "#b4a4e8" : dx < -20 ? "#ffffff" : "#e6deff", x, y, 1, 1);
    }
    for (const s of [-1, 1]) {
      disc(g, "#e6deff", 33 + s * 27, 30, 6, 8);
      disc(g, INK, 33 + s * 12, 19, 7.5, 8);
      disc(g, "#ffe28c", 33 + s * 12, 20, 5.5, 6);
      disc(g, "#e0355a", 33 + s * 12 + 1, 21, 2.4, 3);
    }
    disc(g, INK, 33, 40, 15, 11);
    disc(g, "#7a1a48", 33, 41, 13, 9);
    disc(g, "#ff7a94", 34, 46, 8, 4);
    for (let i = -2; i <= 2; i++) wedge(g, "#ffffff", 33 + i * 5, 31 + Math.abs(i), 4, 1, 5);
  });
}

function nose(f) {
  return inked(28, 26, (g) => {
    const [r, ry] = f ? [13, 8.5] : [12, 12];
    const y = f ? 16 : 13;
    disc(g, "#a81c38", 14, y, r, ry);
    disc(g, "#e8304c", 13, y - 0.8, r - 1.6, ry - 1.4);
    disc(g, "#ff6a74", 11.5, y - 2, r - 5, ry - 4.4);
    disc(g, "#ffffff", 9.5, y - ry * 0.45, 2.6, 2);
  });
}

function comet(f) {
  return inked(48, 26, (g) => {
    for (const [y, x, c] of [[10, 3 + f * 3, "#ff8a6a"], [13, 0 + f * 2 + 1, "#ffc53d"], [16, 6 - f * 2, "#7ad8e8"]]) rect(g, c, x, y, 30 - x, 3);
    starShape(g, "#eba63a", 34, 14, 12, 0.6);
    starShape(g, "#ffe07a", 33, 13, 9.4, 0.6);
    for (const x of [30, 37]) peep(g, "#6a3c2c", x, 13);
    smile(g, "#6a3c2c", 34, 17, 2);
  });
}

function singer(k, f) {
  const [dark, cheek] = [["#7a2c48", "#ffd0a8"], ["#1c5260", "#c8ffd8"]][k];
  return plain(44, 26, (g) => {
    for (const x of [4, 34]) {
      if (f) disc(g, dark, x + 3, 7, 3.4, 5), rect(g, "#ffffff", x + 1, 4, 2, 2);
      else rect(g, dark, x, 7, 7, 2), rect(g, dark, x - 1, 6, 1, 2), rect(g, dark, x + 7, 6, 1, 2);
    }
    for (const x of [1, 41]) disc(g, cheek, x + 1, 14, 3.4, 2);
    if (f) {
      disc(g, dark, 22, 17, 7, 8);
      disc(g, "#ff8a8a", 22, 21, 5, 3);
    } else smile(g, dark, 22, 14, 5);
  });
}

const spot = () => plain(44, 44, (g) => disc(g, "#ffffff", 22, 22, 21.5));
const pool = () => plain(64, 12, (g) => disc(g, "#ffffff", 32, 6, 31.5, 5.6));

function rocket(f) {
  return inked(28, 58, (g) => {
    wedge(g, "#ff7a3c", 14, 40, 9, 3, f ? 16 : 12);
    wedge(g, "#ffd65a", 14, 40, 6, 1, f ? 11 : 9);
    wedge(g, "#e8506a", 14, 1, 1, 13, 10);
    rect(g, "#ff9ab0", 11, 7, 2, 4);
    rect(g, "#fff0dc", 8, 11, 13, 29);
    rect(g, "#d8b8a8", 18, 11, 3, 29);
    for (const y of [15, 23, 31]) for (let i = 0; i < 13; i++) rect(g, i > 9 ? "#b83050" : "#e8506a", 8 + i, y + ((i / 3) | 0), 1, 3);
    for (const s of [-1, 1]) wedge(g, "#3fb0c4", 14 + s * 8, 28, 1, 7, 12);
  });
}

function house() {
  return inked(58, 62, (g) => {
    rect(g, "#d8a874", 8, 26, 42, 35);
    rect(g, "#f0cca0", 8, 26, 42, 2);
    for (let y = 30; y < 61; y += 6) rect(g, "#c4905c", 8, y, 42, 1);
    rect(g, "#a87448", 46, 28, 4, 33);
    for (let i = 0; i < 24; i++) {
      const w = 6 + i * 2.1;
      rect(g, i % 6 < 3 ? "#8468c4" : "#6a50a8", Math.round(29 - w / 2), 3 + i, Math.round(w), 1);
    }
    rect(g, "#e8d4ff", 4, 27, 50, 2);
    disc(g, "#5c3c30", 29, 46, 12, 13);
    rect(g, "#5c3c30", 17, 46, 24, 15);
    disc(g, "#7a5240", 27, 48, 9, 11);
    rect(g, "#fff0d2", 21, 30, 16, 5);
    rect(g, "#c4905c", 23, 32, 12, 1);
    for (const [x, y] of [[11, 31], [44, 31], [11, 55], [44, 55]]) rect(g, "#fff0d2", x, y, 3, 3), rect(g, "#a87448", x + 1, y + 1, 1, 1);
    rect(g, "#fff4b0", 27, 7, 5, 5);
  });
}

function bunting() {
  return paper(96, 22, (g) => {
    for (let x = 0; x < 96; x++) {
      const y = 2 + Math.round(Math.sin((x / 95) * Math.PI) * 6);
      rect(g, "#fff0d2", x, y, 1, 1);
      const u = mod(x, 12) - 6;
      const h = 11 - Math.abs(u) * 1.8;
      if (h > 1) rect(g, ["#e8506a", "#ffc53d", "#3fb0c4", "#5cb85a"][Math.floor(x / 12) % 4], x, y + 1, 1, Math.round(h));
    }
  }, null);
}

function rawwall() {
  return plain(96, 96, (g) => {
    for (let x = 0; x < 96; x++) rect(g, x % 16 === 0 ? "#5a3e38" : x % 16 === 1 ? "#a07860" : (x >> 4) % 3 === 1 ? "#80604e" : "#8a6854", x, 0, 1, 96);
    for (let i = 0; i < 26; i++) rect(g, "#6e5044", (hash(i * 3) % 6) * 16 + 4 + (hash(i) % 8), hash(i * 5) % 90, 1, 6 + (hash(i * 7) % 8));
    for (const y of [10, 58]) rect(g, "#b08a68", 0, y, 96, 9), rect(g, "#d8b48c", 0, y, 96, 1), rect(g, "#5a3e38", 0, y + 8, 96, 1);
    for (let i = 0; i < 40; i++) rect(g, "#b08a68", 4 + i * 2, 57 - i, 3, 8), rect(g, "#d8b48c", 4 + i * 2, 57 - i, 3, 1), rect(g, "#5a3e38", 4 + i * 2, 64 - i, 3, 1);
  });
}

function ghostlight() {
  return inked(22, 60, (g) => {
    rect(g, "#5c4c74", 10, 16, 2, 38);
    rect(g, "#8674a0", 10, 16, 1, 38);
    wedge(g, "#5c4c74", 11, 53, 6, 18, 6);
    disc(g, "#fff0b0", 11, 9, 6.5, 7.5);
    disc(g, "#ffffff", 10, 8, 3.4, 4.4);
    rect(g, "#c8a04c", 8, 15, 6, 3);
  });
}

function bone(f) {
  return inked(30, 16, (g) => {
    const y = f ? 7 : 3;
    const h = f ? 5 : 8;
    const r = f ? 3.4 : 4.4;
    for (const x of [6, 24]) for (const s of [-1, 1]) disc(g, "#e04868", x + 0.6, y + h / 2 + s * r * 0.7 + 1, r + 0.8, r * 0.9), disc(g, "#ff7a94", x, y + h / 2 + s * r * 0.7, r, r * 0.8);
    rect(g, "#ff7a94", 6, y + 1, 18, h - 2);
    rect(g, "#e04868", 6, y + h - 2, 18, 1);
    rect(g, "#ffd0d8", 5, y, 6, 1);
    rect(g, "#ffd0d8", 12, y + 2, 8, 1);
  });
}

function cloud(k) {
  const w = [66, 48][k];
  const h = [32, 24][k];
  return paper(w, h, (g) => {
    const list = k ? [[12, 15, 9], [24, 11, 10], [36, 15, 9]] : [[14, 20, 11], [29, 13, 12], [44, 15, 11], [54, 21, 9]];
    for (const [x, y, r] of list) disc(g, "#f0b8c4", x, y, r, r * 0.86);
    rect(g, "#f0b8c4", list[0][0], h - 9, list.at(-1)[0] - list[0][0], 6);
    for (const [x, y, r] of list) disc(g, "#ffe6dc", x - 1, y - 1.6, r - 1.6, r * 0.72);
  }, "#fffaf0");
}

function flake() {
  return paper(22, 22, (g) => {
    for (const [dx, dy] of [[1, 0], [0, 1], [0.72, 0.72], [0.72, -0.72]]) line(g, "#ffffff", 10 - dx * 9, 10 - dy * 9, 10 + dx * 9, 10 + dy * 9, 2);
    for (const [x, y] of [[10, 4], [10, 16], [4, 10], [16, 10]]) disc(g, "#ffffff", x + 1, y + 1, 2.4);
    disc(g, "#ffffff", 11, 11, 4);
  }, null, "#98a4dc");
}

function bloom(f) {
  return plain(96, 96, (g) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const [r0, r1] = [[4, 20], [16, 38], [32, 46]][f];
      const long = i % 2 ? 1 : 0.8;
      const c = Math.cos(a);
      const s = Math.sin(a);
      line(g, "#ffffff", 47 + c * r0 * long, 47 + s * r0 * long, 47 + c * r1 * long, 47 + s * r1 * long, f === 2 ? 1 : 2);
      disc(g, "#ffffff", 48 + c * r1 * long, 48 + s * r1 * long, 2.6 - f * 0.4);
    }
  });
}

function whale() {
  return paper(78, 60, (g) => {
    for (const [x, y] of [[29, 8], [25, 4], [35, 5], [21, 9], [39, 10]]) disc(g, "#d8f4fc", x, y, 4, 3);
    rect(g, "#a6dcec", 30, 8, 3, 13);
    disc(g, "#4678a8", 32, 40, 29, 20);
    rect(g, "#4678a8", 32, 38, 34, 22);
    for (let i = 0; i < 16; i++) rect(g, "#4678a8", 56 + (i >> 1), 40 - i, 11 - (i >> 2), 2);
    for (const k of [-1, 1]) for (let i = 0; i < 12; i++) rect(g, "#4678a8", 67 + k * i - 2, 25 - Math.round(i * 0.7) + (k > 0 ? 0 : 1), 4, 6 - (i >> 2));
    disc(g, "#5a90c0", 27, 34, 22, 12);
    disc(g, "#e8f4fc", 26, 54, 22, 9);
    for (let x = 10; x < 44; x += 5) rect(g, "#a8c8e0", x, 50, 1, 9);
    peep(g, "#1c3050", 15, 36, 4, 5);
    disc(g, "#f0a0a8", 23, 44, 4, 2.4);
    smile(g, "#1c3050", 14, 45, 4);
  }, "#fff6e0", "#c87858");
}

function rays() {
  return plain(288, 160, (g) => {
    g.fillStyle = "#ffffff";
    for (let y = 0; y < 160; y++) {
      let from = -1;
      for (let x = 0; x <= 288; x++) {
        const v = ((Math.atan2(y + 0.5 - 158, x + 0.5 - 144) / (Math.PI * 2) + 1) * 16) % 1;
        const on = x < 288 && v < 0.5;
        if (on && from < 0) from = x;
        if (!on && from >= 0) {
          g.fillRect(from, y, x - from, 1);
          from = -1;
        }
      }
    }
  });
}

function slide(f) {
  return inked(24, 15, (g) => {
    disc(g, "#33406a", 12, 7, 9, 5);
    disc(g, "#eef4ff", 13, 10, 8, 3.4);
    disc(g, "#33406a", 18, 6, 4.6, 4.6);
    disc(g, "#eef4ff", 19, 7.5, 3, 3);
    rect(g, INK, 19, 5, 2, 2);
    rect(g, "#ffb04c", 21, 7, 2, 2);
    rect(g, "#ffb04c", 1, f ? 6 : 8, 4, 2);
    rect(g, "#222c50", 8, f ? 2 : 5, 6, 2);
    rect(g, "#b8d2f2", 3, 13, 18, 1);
  });
}

function roses() {
  return inked(24, 14, (g) => {
    for (let i = 0; i < 5; i++) line(g, "#4a9a56", 2 + i, 12 - (i >> 1), 13, 7, 1);
    wedge(g, "#fff0d2", 12, 4, 7, 3, 8);
    rect(g, "#ffc53d", 9, 6, 2, 4);
    for (const [x, y, c] of [[17, 4, "#e8506a"], [20, 8, "#ff8aa8"], [15, 9, "#e8506a"], [18, 11, "#ffd65a"]]) {
      disc(g, c, x, y, 2.6, 2.6);
      rect(g, "#fff0d2", x - 1, y - 1, 1, 1);
    }
  });
}

function sandbag() {
  return inked(22, 16, (g) => {
    disc(g, "#c09466", 11, 10, 9.5, 5);
    disc(g, "#e2c08c", 9, 8, 6, 2.6);
    rect(g, "#8c644c", 5, 13, 13, 1);
    rect(g, "#e8506a", 9, 3, 5, 2);
    wedge(g, "#c09466", 11.5, 1, 6, 2, 3);
    for (let x = 6; x < 17; x += 4) rect(g, "#a47a58", x, 9 + (x % 3), 2, 1);
  });
}

function shred(kind, i) {
  const [a, b] = { card: ["#e2b98a", "#a87448"], red: ["#d8465a", "#8a1c38"], snow: ["#ffffff", "#b8d2f2"], gold: ["#ffdf8c", "#c88428"], cloud: ["#ffe6dc", "#f0b8c4"], ghost: ["#e6deff", "#a894e0"] }[kind];
  return inked(12, 12, (g) => {
    const s = [[8, 6], [5, 9], [9, 4], [6, 6]][i];
    for (let y = 0; y < s[1]; y++) rect(g, y < s[1] / 2 ? a : b, 1 + ((y * (i + 1)) % 3), 1 + y, s[0], 1);
  });
}

export function props({ add, frames }) {
  for (let k = 0; k < 3; k++) add(`finale/boat:${k}`, () => boat(k));
  frames("finale/wave", 3, wave);
  frames("finale/surf", 2, surf);
  for (const k of [...Object.keys(CAPS), "spark"]) frames(`finale/cap:${k}`, 2, (f) => cap(k, f));
  frames("finale/drum", 2, drum);
  frames("finale/timpani", 2, timpani);
  frames("finale/lantern", 3, lantern);
  add("finale/boo", boo);
  frames("finale/nose", 2, nose);
  frames("finale/comet", 2, comet);
  for (const k of [0, 1]) frames(`finale/singer:${k}`, 2, (f) => singer(k, f));
  add("finale/spot", spot);
  add("finale/pool", pool);
  frames("finale/rocket", 2, rocket);
  add("finale/house", house);
  add("finale/bunting", bunting);
  add("finale/rawwall", rawwall);
  add("finale/ghostlight", ghostlight);
  frames("finale/bone", 2, bone);
  frames("finale/cloud", 2, cloud);
  add("finale/flake", flake);
  frames("finale/slide", 2, slide);
  add("finale/roses", roses);
  add("finale/sandbag", sandbag);
  frames("finale/bloom", 3, bloom);
  add("finale/pop:whale", whale);
  add("finale/rays", rays);
  for (const kind of ["card", "red", "snow", "gold", "cloud", "ghost"]) frames(`finale/bit:${kind}`, 4, (f) => shred(kind, f));
}
