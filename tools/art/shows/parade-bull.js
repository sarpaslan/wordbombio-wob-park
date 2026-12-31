import { INK, rect, disc, wedge, line, inked, canvas } from "../core.js";
import { HAY } from "./parade-scene.js";

const HIDE = ["#5a4468", "#443354", "#7a6084"];
const NOSE = ["#b98a98", "#8f6678", "#d8aeb4"];
const HORN = ["#d2cfc4", "#a29fa4", "#f2f0e4"];
const DAY = ["#8c4a34", "#6a3230", "#b06a46"];
const SNOUT = ["#e0a488", "#b87866", "#f6c8a8"];

function lit(g, color, ...list) {
  g.globalCompositeOperation = "source-atop";
  for (const q of list) disc(g, color, ...q);
  g.globalCompositeOperation = "source-over";
}

export function sleeper() {
  return inked(120, 78, (g) => {
    for (const d of [-1, 1]) {
      for (let i = 0; i < 26; i++) {
        const x = 60 + d * (30 + Math.round(20 * Math.sin((i / 26) * 1.7)));
        const y = 18 - Math.round((i * i) / 44);
        disc(g, HORN[i > 20 ? 1 : 0], x, y, 5.4 - i * 0.16, 5.4 - i * 0.16);
      }
      for (let i = 0; i < 22; i++) rect(g, HORN[2], 60 + d * (30 + Math.round(20 * Math.sin((i / 26) * 1.7))) - 2, 15 - Math.round((i * i) / 44), 2, 1);
    }
    for (const d of [-1, 1]) {
      disc(g, HIDE[1], 60 + d * 44, 32, 13, 7);
      disc(g, "#8f6678", 60 + d * 45, 33, 8, 3.6);
    }
    disc(g, HIDE[1], 61, 40, 38, 30);
    disc(g, HIDE[0], 59, 38, 36.6, 28);
    disc(g, HIDE[2], 47, 18, 16, 3.6);
    for (const [x, y, r] of [[48, 11, 7], [58, 8, 9], [69, 11, 7], [59, 17, 7]]) disc(g, "#2e2240", x, y, r, r - 1);
    for (const [x, y] of [[50, 7], [60, 4], [68, 9]]) rect(g, "#463660", x, y, 5, 1);
    disc(g, NOSE[1], 61, 61, 33, 17);
    disc(g, NOSE[0], 59.6, 59.6, 31.6, 15.4);
    disc(g, NOSE[2], 48, 49, 13, 2.4);
    disc(g, "#4a2c44", 46, 58, 5.6, 4.6);
    disc(g, "#4a2c44", 74, 58, 5.6, 4.6);
    line(g, NOSE[1], 40, 70, 60, 73, 2);
    line(g, NOSE[1], 60, 73, 82, 70, 2);
    for (const [x0, x1] of [[53, 53], [66, 66]]) line(g, "#d9a441", x0, 62, x1, 67, 3);
    rect(g, "#d9a441", 55, 67, 12, 3);
    rect(g, "#f6d27a", 55, 67, 9, 1);
    for (const x of [28, 74]) {
      disc(g, HIDE[1], x + 9, 38, 11, 8);
      disc(g, HIDE[0], x + 9, 36.6, 10.4, 7);
      for (let i = 0; i < 18; i++) rect(g, INK, x + i, 40 + Math.round(3 * Math.sin((i / 17) * Math.PI)), 1, 2);
      for (const i of [2, 8, 14]) rect(g, INK, x + i, 44 + (i === 8 ? 1 : 0), 1, 2);
    }
  });
}

export function lid(f) {
  return inked(26, 24, (g) => {
    disc(g, "#fff6e0", 13, 13, 10.6, 9.6);
    disc(g, "#e4b0a0", 13, 20, 8, 1.6);
    if (f === 0) {
      disc(g, INK, 11, 13, 4.6, 5.4);
      rect(g, "#ffffff", 8, 10, 2, 2);
    } else {
      disc(g, INK, 6.6, 14, 3.6, 4.4);
      rect(g, "#ffffff", 5, 11, 1, 2);
    }
    if (f === 0) {
      disc(g, HIDE[0], 13, 4, 12, 4);
      rect(g, INK, 3, 7, 20, 1);
    } else {
      line(g, "#2e2240", 2, 1, 22, 6, 3);
    }
  });
}

export function sleeperBody() {
  return inked(150, 92, (g) => {
    disc(g, HIDE[1], 68, 66, 66, 64);
    disc(g, HIDE[0], 64, 66, 62, 61);
    lit(g, HIDE[2], [50, 7, 26, 3]);
    rect(g, HIDE[1], 60, 60, 89, 32);
    rect(g, HIDE[0], 40, 44, 104, 44);
    disc(g, HIDE[0], 118, 60, 31, 34);
    lit(g, HIDE[2], [118, 29, 14, 2.6]);
    for (let i = 0; i < 3; i++) line(g, HIDE[1], 40 + i * 14, 22 + i * 2, 46 + i * 14, 58, 2);
    line(g, HIDE[1], 92, 52, 100, 84, 3);
  });
}

export const bubble = (r) => {
  const c = canvas(r * 2 + 4, r * 2 + 4);
  const g = c.getContext("2d");
  const m = r + 2;
  disc(g, "#dff4f4", m, m, r + 1, r + 1);
  disc(g, "#6fa6b8", m, m, r, r);
  disc(g, "#8cc0cc", m - r * 0.1, m - r * 0.1, r * 0.84, r * 0.84);
  disc(g, "#ffffff", m - r * 0.36, m - r * 0.42, r * 0.28, r * 0.22);
  return c;
};

export function runner(f) {
  return inked(92, 62, (g) => {
    const k = [[0, 6, 14, 20], [4, 2, 18, 14], [8, -2, 22, 10], [4, 2, 18, 14]][f];
    const legs = [[16, -10], [26, 8], [60, 10], [70, -8]];
    legs.forEach(([x, d], i) => {
      const reach = f === 1 || f === 3 ? 0 : (f === 0 ? 1 : -1) * d;
      const tone = i % 2 ? DAY[1] : DAY[0];
      line(g, tone, x, 40, x + reach, 54 - (f === 1 && i % 2 ? 4 : 0), 6);
      rect(g, "#3c2028", x + reach, 55 - (f === 1 && i % 2 ? 4 : 0), 8, 5);
    });
    line(g, DAY[1], 6, 24, k[0] % 8 ? 0 : 2, 40, 2);
    disc(g, "#3c2028", k[0] % 8 ? 3 : 4, 42, 3, 4);
    disc(g, DAY[1], 25, 31, 23, 17);
    disc(g, DAY[1], 62, 26, 28, 24);
    disc(g, DAY[0], 24, 29, 22, 15);
    disc(g, DAY[0], 61, 23, 26, 21.4);
    lit(g, DAY[2], [56, 3.6, 15, 3], [19, 15, 12, 2.4]);
    rect(g, DAY[1], 38, 38, 20, 3);
    line(g, DAY[1], 70, 20, 74, 38, 2);
  });
}

export function bullHead(f) {
  return inked(66, 60, (g) => {
    for (const d of [-1, 1]) for (let i = 0; i < 16; i++) {
      const x = 32 + d * (15 + Math.round(13 * Math.sin((i / 16) * 1.7)));
      disc(g, i > 12 ? "#c9a078" : "#f0dcb4", x, 26 - Math.round((i * i) / 18), 3.8 - i * 0.16, 3.8 - i * 0.16);
    }
    for (const d of [-1, 1]) {
      disc(g, DAY[1], 32 + d * 22, 32, 7, 4);
      disc(g, SNOUT[1], 32 + d * 23, 32.4, 4, 2);
    }
    disc(g, DAY[1], 33, 34, 19, 17);
    disc(g, DAY[0], 32, 33, 18, 16);
    disc(g, SNOUT[1], 34, 46, 18, 10.6);
    disc(g, SNOUT[0], 33, 45, 17, 9.6);
    disc(g, SNOUT[2], 27, 38, 8, 1.6);
    disc(g, "#7c4038", 26, 43, 3, 2.6);
    disc(g, "#7c4038", 42, 43, 3, 2.6);
    line(g, "#d9a441", 30, 46, 30, 49, 2);
    line(g, "#d9a441", 37, 46, 37, 49, 2);
    rect(g, "#d9a441", 30, 49, 9, 2);
    disc(g, "#e87a5c", 17, 38, 3.6, 2);
    disc(g, "#e87a5c", 50, 38, 3.6, 2);
    if (f === 2) {
      for (const x of [21, 37]) {
        line(g, INK, x, 27, x + 4, 30, 2);
        line(g, INK, x, 33, x + 4, 30, 2);
      }
      disc(g, "#6a2430", 34, 53, 6, 3);
    } else {
      for (const x of [21, 36]) {
        disc(g, "#ffffff", x + 4, 30, 5.6, 6);
        rect(g, INK, x + (f ? 6 : 4), 29, 3, 4);
      }
      line(g, DAY[1], 18, 23, 26, 20, 2);
      line(g, DAY[1], 46, 23, 38, 20, 2);
      for (let i = 0; i < 12; i++) rect(g, "#7c4038", 28 + i, 53 + (i % 4 < 2 ? 0 : 1), 1, 1);
    }
    disc(g, HAY[1], 32, 17, 21, 4);
    disc(g, HAY[0], 31.4, 16, 20, 3.4);
    rect(g, HAY[2], 16, 14, 22, 1);
    wedge(g, HAY[0], 32, 4, 14, 20, 11);
    rect(g, HAY[2], 26, 5, 6, 1);
    rect(g, "#5b7fa6", 22, 11, 20, 3);
  });
}

export function garland(f) {
  return inked(74, 36, (g) => {
    const s = f ? 1 : 0;
    const at = (x) => Math.round(4 + 10 * Math.sin((x / 73) * Math.PI));
    for (let x = 1; x < 73; x++) rect(g, "#fff2d0", x, at(x), 1, 1);
    rect(g, "#d9594a", 7 + s, at(9) + 1, 5, 9);
    rect(g, "#d9594a", 7 + s, at(9) + 8, 8, 4);
    rect(g, "#f0e4d2", 7 + s, at(9) + 4, 5, 2);
    rect(g, "#f0e4d2", 26 - s, at(33) + 1, 18, 7);
    rect(g, "#f0e4d2", 26 - s, at(33) + 8, 7, 5);
    rect(g, "#f0e4d2", 37 - s, at(33) + 8, 7, 5);
    for (const [x, y] of [[28, 3], [34, 4], [40, 2], [29, 9], [40, 9]]) rect(g, "#d9594a", x - s, at(33) + y, 2, 2);
    rect(g, "#6fa0a8", 60 + s, at(62) + 1, 5, 10);
    rect(g, "#6fa0a8", 60 + s, at(62) + 9, 8, 4);
    rect(g, "#e8d6b4", 60 + s, at(62) + 4, 5, 2);
  });
}
