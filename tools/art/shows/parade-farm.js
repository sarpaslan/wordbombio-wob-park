import { INK, rect, disc, wedge, line, inked, plain, canvas, edge } from "../core.js";
import { HAY, RED, WHITE, WOOD, stackArt } from "./parade-scene.js";

const GOOSE = ["#efe9e0", "#c4bccb", "#ffffff"];
const BILL = ["#f08a2c", "#bd5c22", "#ffb45c"];
const HEN = ["#c9603a", "#97402f", "#e88c56"];
const COW = ["#f0e4d2", "#c2ab9c", "#fffaf0"];
const PATCH = ["#6b4038", "#53302f"];
const PINK = ["#e4a496", "#bd7a74"];

export function goose(f) {
  return inked(34, 38, (g) => {
    const honk = f === 1;
    const cam = f === 2;
    const nx = honk ? 9 : 11;
    disc(g, GOOSE[1], 21, 27.5, 10.5, 7);
    disc(g, GOOSE[0], 20.5, 26.5, 10, 6.4);
    wedge(g, GOOSE[0], 31, 20, 2, 6, 6);
    disc(g, GOOSE[1], 23, 26, 7, 4);
    disc(g, GOOSE[2], 22.5, 25, 6.4, 3.2);
    rect(g, GOOSE[1], 24, 27, 7, 1);
    for (let y = 9; y < 27; y++) rect(g, GOOSE[0], nx + Math.round((y - 9) * 0.12), y, 5, 1);
    for (let y = 11; y < 25; y++) rect(g, GOOSE[1], nx + 4 + Math.round((y - 9) * 0.12), y, 1, 1);
    disc(g, GOOSE[0], nx + 2.5, 7, 4.6, 4.6);
    rect(g, GOOSE[2], nx, 4, 3, 1);
    if (honk) {
      rect(g, BILL[0], nx - 7, 3, 7, 2);
      rect(g, BILL[2], nx - 7, 3, 6, 1);
      rect(g, "#8a2c34", nx - 5, 5, 5, 5);
      rect(g, "#e4707a", nx - 5, 8, 4, 1);
      rect(g, BILL[1], nx - 6, 9, 6, 2);
      rect(g, INK, nx + 1, 5, 3, 1);
    } else if (cam) {
      rect(g, INK, nx, 5, 1, 3);
      rect(g, INK, nx + 4, 5, 1, 3);
      rect(g, BILL[0], nx, 9, 5, 4);
      rect(g, BILL[2], nx, 9, 5, 1);
      rect(g, BILL[1], nx + 1, 12, 3, 1);
      rect(g, INK, nx, 8, 5, 1);
    } else {
      rect(g, BILL[0], nx - 5, 7, 6, 3);
      rect(g, BILL[2], nx - 4, 7, 4, 1);
      rect(g, BILL[1], nx - 5, 9, 6, 1);
      rect(g, INK, nx + 1, 5, 1, 3);
    }
    for (const x of [18, 23]) {
      rect(g, BILL[1], x, 33, 2, 4);
      rect(g, BILL[0], x - 3, 36, 5, 1);
    }
  });
}

export function flying(f) {
  return inked(46, 36, (g) => {
    if (f) for (let i = 0; i < 4; i++) line(g, GOOSE[1], 24 + i * 3, 18, 26 + i * 5, 31 - i * 2, 4);
    disc(g, GOOSE[1], 29, 19, 11, 6);
    disc(g, GOOSE[0], 28, 18, 10.4, 5.4);
    wedge(g, GOOSE[0], 41, 13, 2, 6, 6);
    for (let i = 0; i < 14; i++) rect(g, GOOSE[0], 8 + i, 9 + Math.round(i * 0.55), 6, 5);
    disc(g, GOOSE[0], 10, 9, 4.6, 4.4);
    rect(g, GOOSE[2], 8, 6, 4, 1);
    rect(g, BILL[0], 1, 9, 6, 3);
    rect(g, BILL[2], 2, 9, 4, 1);
    rect(g, INK, 8, 7, 1, 3);
    rect(g, BILL[1], 38, 22, 5, 2);
    if (!f) for (let i = 0; i < 4; i++) {
      line(g, GOOSE[1], 23 + i * 3, 17, 25 + i * 5, 2 + i * 3, 4);
      line(g, i ? GOOSE[0] : GOOSE[2], 22 + i * 3, 17, 24 + i * 5, 2 + i * 3, 3);
    }
    else for (let i = 0; i < 4; i++) line(g, i ? GOOSE[0] : GOOSE[2], 23 + i * 3, 18, 25 + i * 5, 30 - i * 2, 3);
  });
}

export function neck(f) {
  return inked(26, 34, (g) => {
    const x = f === 1 ? 12 : 13;
    rect(g, GOOSE[0], x, 8, 6, 26);
    rect(g, GOOSE[1], x + 4, 10, 2, 24);
    disc(g, GOOSE[1], x + 3.4, 7, 6, 5.8);
    disc(g, GOOSE[0], x + 3, 6.6, 5.4, 5.2);
    rect(g, GOOSE[2], x, 3, 4, 1);
    if (f === 1) {
      rect(g, BILL[0], 2, 1, 10, 3);
      rect(g, BILL[2], 2, 1, 9, 1);
      rect(g, "#8a2c34", 5, 4, 8, 7);
      rect(g, "#e4707a", 5, 8, 6, 2);
      rect(g, BILL[1], 3, 10, 9, 2);
      rect(g, INK, x + 2, 4, 4, 1);
      rect(g, INK, x + 2, 6, 4, 1);
      rect(g, INK, x + 5, 5, 1, 1);
    } else {
      rect(g, BILL[0], 5, 7, 9, 4);
      rect(g, BILL[2], 6, 7, 7, 1);
      rect(g, BILL[1], 5, 10, 9, 1);
      if (f === 2) rect(g, INK, x + 1, 6, 4, 1);
      else {
        rect(g, INK, x + 2, 4, 2, 4);
        rect(g, GOOSE[2], x + 2, 4, 1, 1);
      }
    }
  });
}

export function gooseBig(f) {
  return inked(96, 56, (g) => {
    rect(g, GOOSE[0], 58, 14, 38, 28);
    rect(g, GOOSE[2], 58, 14, 38, 4);
    rect(g, GOOSE[1], 58, 34, 38, 8);
    for (const x of [70, 82]) for (let i = 0; i < 3; i++) rect(g, GOOSE[1], x + i * 3, 24 + i, 3, 1);
    disc(g, GOOSE[1], 50, 28, 22, 20);
    disc(g, GOOSE[0], 49, 26, 21, 18.6);
    disc(g, GOOSE[2], 44, 13, 11, 3.6);
    if (f) {
      wedge(g, BILL[0], 21, 6, 30, 36, 12);
      rect(g, BILL[2], 6, 6, 28, 3);
      disc(g, "#7a2432", 28, 27, 14, 13);
      disc(g, "#e4707a", 26, 33, 9, 5);
      wedge(g, BILL[1], 24, 37, 34, 22, 9);
      rect(g, BILL[0], 8, 37, 30, 4);
      rect(g, INK, 11, 10, 4, 1);
      line(g, INK, 46, 17, 56, 22, 2);
      line(g, INK, 46, 27, 56, 22, 2);
    } else {
      wedge(g, BILL[0], 22, 22, 20, 40, 8);
      wedge(g, BILL[0], 22, 30, 40, 32, 7);
      rect(g, BILL[2], 12, 22, 20, 3);
      rect(g, BILL[1], 4, 31, 38, 2);
      wedge(g, BILL[1], 23, 35, 34, 26, 3);
      rect(g, INK, 13, 26, 4, 1);
      disc(g, INK, 50, 21, 5, 6);
      disc(g, GOOSE[2], 48.4, 18.4, 2, 2);
      rect(g, GOOSE[0], 44, 14, 13, 4);
      rect(g, INK, 44, 17, 13, 1);
    }
  });
}

export const feather = () => inked(14, 14, (g) => {
  for (let i = 0; i < 11; i++) {
    const w = i < 2 ? 2 : i < 8 ? 5 : 4;
    const x = 9 - Math.round(i * 0.55) - (w >> 1);
    rect(g, GOOSE[0], x, 1 + i, w, 1);
    rect(g, GOOSE[1], x + w - 1, 1 + i, 1, 1);
  }
  rect(g, GOOSE[2], 8, 2, 1, 4);
});

export function hen(f) {
  return inked(30, 30, (g) => {
    const flat = f === 3;
    const shock = f === 2 || f === 4;
    const by = flat ? 23 : 20;
    if (!flat) {
      wedge(g, HEN[1], 25, 9, 3, 7, 9);
      wedge(g, HEN[0], 26, 7, 2, 5, 8);
    } else rect(g, HEN[1], 22, 17, 7, 5);
    disc(g, HEN[1], 15, by, flat ? 14 : 11, flat ? 6 : 8);
    disc(g, HEN[0], 14, by - 1, flat ? 13 : 10, flat ? 5 : 7);
    disc(g, HEN[2], 11, by - (flat ? 4 : 5), 5, 1.4);
    if (!flat) {
      disc(g, HEN[1], 17, 20, 5, 4);
      rect(g, HEN[2], 13, 18, 6, 1);
    }
    const hy = flat ? 16 : f === 4 ? 6 : 9;
    const hx = 7;
    rect(g, HEN[0], hx - 2, hy, 7, by - hy);
    disc(g, HEN[0], hx + 1, hy, 5, 5);
    for (let i = 0; i < 3; i++) rect(g, "#d8443a", hx - 2 + i * 3, hy - 7 + (i === 1 ? 0 : 1), 2, 4);
    rect(g, "#d8443a", hx - 4, hy + 4, 3, 4);
    if (f === 4) {
      rect(g, BILL[0], hx - 7, hy - 2, 5, 2);
      rect(g, "#7a2432", hx - 5, hy, 3, 3);
      rect(g, BILL[1], hx - 6, hy + 3, 4, 1);
    } else wedge(g, BILL[0], hx - 5, hy - 1, 2, 4, 3);
    if (shock || flat) {
      rect(g, "#ffffff", hx - 1, hy - 4, 6, 6);
      rect(g, INK, hx + 1, hy - 2, 2, 2);
    } else if (f === 1) {
      rect(g, "#ffffff", hx, hy - 3, 4, 4);
      rect(g, INK, hx, hy - 3, 2, 2);
    } else {
      rect(g, INK, hx, hy - 2, 4, 1);
      rect(g, INK, hx + 1, hy - 1, 2, 1);
    }
  });
}

export const nest = (w) => inked(w + 6, 11, (g) => {
  rect(g, HAY[1], 2, 2, w + 2, 8);
  rect(g, HAY[0], 2, 2, w + 2, 4);
  for (let x = 2; x < w + 2; x += 4) {
    rect(g, HAY[2], x, 1 + (x % 3), 3, 1);
    rect(g, HAY[1], x + 1, 4 + (x % 2), 3, 1);
  }
  rect(g, WOOD[0], 1, 7, w + 4, 3);
  rect(g, WOOD[2], 1, 7, w + 4, 1);
});

export function egg(big) {
  const [w, h] = big ? [26, 30] : [10, 12];
  return inked(w, h, (g) => {
    disc(g, "#d8b896", w / 2, h * 0.56, w / 2 - 1, h * 0.42);
    disc(g, "#f6e2c4", w / 2 - (big ? 1.5 : 0.6), h * 0.53, w / 2 - (big ? 3 : 1.6), h * 0.38);
    disc(g, "#fff6e4", w * 0.38, h * 0.36, big ? 4 : 1.4, big ? 5 : 1.6);
  });
}

export function peep(f) {
  return inked(13, 13, (g) => {
    const y = f === 1 ? 1 : 0;
    disc(g, "#e0a838", 6.5, 7 + y * 0.4, 5, 4.6 - y * 0.4);
    disc(g, "#ffd768", 6, 6.4 + y * 0.4, 4.4, 4 - y * 0.4);
    rect(g, "#fff0a8", 4, 3 + y, 3, 1);
    rect(g, INK, 8, 5 + y, 1, 2);
    rect(g, BILL[0], 10, 6 + y, 2, f === 2 ? 3 : 2);
    rect(g, "#e0a838", 3, 7 + y - (f === 2 ? 2 : 0), 3, 2);
    rect(g, BILL[1], f === 1 ? 3 : 5, 11, 2, 1);
    rect(g, BILL[1], f === 1 ? 9 : 7, 11, 2, 1);
  });
}

export function snail(f) {
  return inked(20, 14, (g) => {
    const t = ["#d8c08a", "#b09460", "#f0dcae"];
    if (f < 2) {
      rect(g, t[0], 2, 10, 14 + f, 3);
      rect(g, t[1], 2, 12, 14 + f, 1);
      rect(g, t[0], 13 + f, 6, 4, 6);
      rect(g, t[0], 13 + f, 3, 1, 4);
      rect(g, t[0], 16 + f, 3, 1, 4);
      rect(g, INK, 13 + f, 2, 1, 2);
      rect(g, INK, 16 + f, 2, 1, 2);
    }
    disc(g, "#8c4a5c", 8, 7.6, 5.8, 5.4);
    disc(g, "#b0647a", 7.4, 7, 5, 4.6);
    disc(g, "#8c4a5c", 8, 7.6, 2.8, 2.6);
    disc(g, "#d08a9c", 7.6, 7.4, 1.6, 1.4);
  });
}

export function lamb(f) {
  return inked(24, 20, (g) => {
    const t = ["#efe4d0", "#c4b29e", "#fffaf0"];
    const run = f === 1;
    const leap = f === 2;
    for (const [x, d] of leap ? [[4, -2], [8, -2], [14, 2], [17, 2]] : run ? [[6, 1], [9, -1], [13, 1], [16, -1]] : [[5, 0], [8, 0], [14, 0], [17, 0]]) line(g, "#5c4650", x, 13, x + d, leap ? 15 : 17, 2);
    for (const [x, y, r] of [[7, 10, 5], [12, 9, 5.4], [16, 11, 4]]) disc(g, t[1], x, y, r, r - 0.4);
    for (const [x, y, r] of [[6.6, 9, 4.4], [11.6, 8, 4.8], [15.6, 10, 3.4]]) disc(g, t[0], x, y, r, r - 0.4);
    rect(g, t[2], 8, 4, 5, 1);
    if (f < 3) {
      disc(g, "#5c4650", 19, 7, 3.6, 4);
      rect(g, "#43323e", 15, 6, 3, 2);
      disc(g, t[0], 18.5, 3.4, 2.6, 2);
      rect(g, "#fdf3e4", 19, 6, 2, 2);
      rect(g, INK, 20, 6, 1, 2);
    } else {
      rect(g, "#8d93a0", 16, 3, 7, 9);
      rect(g, "#5f6678", 21, 3, 2, 9);
      rect(g, "#c4c9d2", 17, 4, 1, 7);
      rect(g, "#5f6678", 15, 11, 9, 1);
    }
  });
}

export const bucket = () => inked(14, 14, (g) => {
  for (let y = 3; y < 13; y++) rect(g, "#8d93a0", 2 + Math.floor((y - 3) / 5), y, 10 - 2 * Math.floor((y - 3) / 5), 1);
  rect(g, "#5f6678", 9, 4, 2, 9);
  rect(g, "#c4c9d2", 3, 4, 1, 7);
  rect(g, "#c4c9d2", 1, 3, 12, 1);
  line(g, "#5f6678", 2, 2, 6, 0, 1);
  line(g, "#5f6678", 7, 0, 11, 2, 1);
});

export const lowFence = (down) => inked(28, 18, (g) => {
  if (down) {
    rect(g, WHITE[0], 2, 14, 24, 3);
    rect(g, WHITE[1], 2, 16, 24, 1);
    line(g, WHITE[2], 4, 15, 12, 11, 2);
    return;
  }
  rect(g, WHITE[0], 1, 8, 26, 3);
  rect(g, WHITE[1], 1, 10, 26, 1);
  for (const x of [4, 20]) {
    rect(g, WHITE[2], x, 4, 4, 14);
    rect(g, WHITE[1], x + 3, 4, 1, 14);
  }
});

export const puddle = () => plain(34, 6, (g) => {
  disc(g, "#8f5538", 17, 3, 16, 2.6);
  disc(g, "#3f7f94", 17, 3.2, 14, 1.8);
  rect(g, "#7fbcc4", 8, 2, 8, 1);
  rect(g, "#7fbcc4", 20, 3, 6, 1);
});

export function bather(who, f) {
  return inked(22, 20, (g) => {
    const t = who === "pig" ? ["#ea9f98", "#c07478", "#f8c4b8"] : who === "frog" ? ["#7aa84a", "#527c38", "#a6cc6c"] : ["#e8b84a", "#c08c30", "#fadc84"];
    if (who === "pig") for (const x of [6, 16]) wedge(g, t[1], x, 2, 1, 5, 5);
    if (who === "frog") for (const x of [6, 16]) disc(g, t[0], x, 5, 4, 4);
    disc(g, t[1], 11, 12, 9, 8);
    disc(g, t[0], 10.6, 11.4, 8.4, 7.4);
    const y = who === "frog" ? 3 : 8;
    for (const x of who === "frog" ? [5, 14] : [6, 13]) {
      rect(g, "#fdf3e4", x, y, 3, 3);
      rect(g, INK, x + 1, f ? y : y + 1, 2, 2);
    }
    if (who === "pig") {
      rect(g, t[1], 7, 12, 8, 4);
      rect(g, "#8f4e58", 9, 13, 1, 2);
      rect(g, "#8f4e58", 12, 13, 1, 2);
      rect(g, "#5f86a0", 5, 3, 12, 2);
      rect(g, "#8fb4c8", 6, 2, 8, 2);
    } else if (who === "frog") {
      rect(g, INK, 5, 12, 12, 1);
      if (f) rect(g, "#c8443c", 9, 13, 5, 2);
      rect(g, t[2], 7, 8, 5, 1);
    } else {
      rect(g, BILL[0], 7, 12, 8, 3 + f);
      rect(g, BILL[2], 7, 12, 8, 1);
      rect(g, BILL[1], 7, 14 + f, 8, 1);
    }
  });
}

export function cowFront(f) {
  return inked(48, 36, (g) => {
    rect(g, COW[0], 1, 16, 20, 14);
    rect(g, COW[2], 1, 16, 20, 2);
    rect(g, COW[1], 1, 27, 20, 3);
    disc(g, PATCH[0], 9, 21, 6, 4);
    disc(g, COW[0], 20, 22, 7, 8);
    for (let i = 0; i < 9; i++) rect(g, COW[0], 18 + i, 24 - i * 2, 12, 5);
    rect(g, "#d8c6a0", 26, 1, 3, 6);
    rect(g, "#d8c6a0", 38, 1, 3, 6);
    rect(g, PATCH[0], 19, 8, 8, 4);
    rect(g, PATCH[0], 40, 8, 7, 4);
    disc(g, COW[1], 34, 12, 8.6, 8);
    disc(g, COW[0], 33.4, 11.4, 7.8, 7.4);
    disc(g, PATCH[0], 38, 9, 4, 4.6);
    disc(g, PINK[1], 35, 18.6, 9.4, 5);
    disc(g, PINK[0], 34.6, 18, 8.6, 4.2);
    rect(g, "#8f4e58", 30, 17, 2, 2);
    rect(g, "#8f4e58", 37, 17, 2, 2);
    if (f) {
      rect(g, "#ffffff", 28, 6, 5, 6);
      rect(g, "#ffffff", 36, 6, 5, 6);
      rect(g, INK, 30, 8, 2, 2);
      rect(g, INK, 38, 8, 2, 2);
      disc(g, "#7a2432", 34.5, 21.6, 3, 2);
    } else {
      rect(g, COW[1], 28, 8, 5, 2);
      rect(g, INK, 28, 10, 5, 1);
      rect(g, INK, 36, 10, 5, 1);
      rect(g, "#9c5a5c", 31, 21, 7, 1);
    }
    rect(g, "#b83a30", 21, 25, 12, 2);
    rect(g, "#d9a441", 25, 27, 6, 6);
    rect(g, "#a4702c", 29, 27, 2, 6);
    rect(g, "#f6d27a", 25, 27, 1, 5);
    rect(g, "#a4702c", 24, 32, 8, 1);
  });
}

export const cowRear = (f) => inked(30, 34, (g) => {
  line(g, COW[1], 6, 8, f ? 2 : 4, 20, 2);
  disc(g, PATCH[0], f ? 3 : 5, 22, 2.6, 3.4);
  disc(g, COW[1], 15, 15, 10.4, 9);
  disc(g, COW[0], 15.6, 14, 10, 8);
  rect(g, COW[0], 15, 6, 14, 14);
  rect(g, COW[2], 12, 6, 17, 2);
  rect(g, COW[1], 15, 17, 14, 3);
  disc(g, PATCH[0], 18, 11, 5, 4);
  disc(g, PINK[0], 21, 21, 5, 3);
  rect(g, PINK[1], 19, 23, 2, 2);
  rect(g, PINK[1], 23, 23, 2, 2);
  for (const [x, d] of f ? [[9, 1], [15, -1]] : [[9, -1], [15, 1]]) {
    line(g, COW[0], x, 20, x + d, 29, 4);
    rect(g, PATCH[1], x + d, 30, 5, 3);
  }
});

export const cowMid = () => {
  const c = canvas(64, 16);
  const g = c.getContext("2d");
  rect(g, INK, 0, 0, 64, 16);
  rect(g, COW[0], 0, 1, 64, 14);
  rect(g, COW[2], 0, 1, 64, 2);
  rect(g, COW[1], 0, 12, 64, 3);
  for (const [x, y, rx, ry] of [[10, 6, 7, 4], [31, 9, 5, 3.4], [50, 6, 8, 4]]) disc(g, PATCH[0], x, y, rx, ry);
  for (let x = 7; x < 64; x += 8) rect(g, COW[1], x, 3, 1, 9);
  return c;
};

export const cowLeg = () => {
  const c = canvas(7, 40);
  const g = c.getContext("2d");
  rect(g, INK, 0, 0, 7, 40);
  rect(g, COW[0], 1, 0, 5, 36);
  rect(g, COW[1], 4, 0, 2, 36);
  rect(g, PATCH[1], 1, 36, 5, 3);
  return c;
};

export const bale = () => inked(16, 13, (g) => {
  rect(g, HAY[0], 1, 1, 14, 11);
  rect(g, HAY[2], 1, 1, 14, 2);
  rect(g, HAY[1], 13, 3, 2, 9);
  for (const [x, y] of [[3, 5], [8, 6], [5, 9], [10, 10]]) rect(g, HAY[1], x, y, 3, 1);
  rect(g, "#c8443c", 5, 1, 1, 11);
  rect(g, "#c8443c", 10, 1, 1, 11);
});

export const pumpkin = (f) => inked(18, 15, (g) => {
  const y = f ? 2 : 0;
  rect(g, "#6f7a3c", 8, 0 + y, 3, 3);
  disc(g, "#a34e2c", 9, 8.4 + y * 0.5, 8, 5.8 - y * 0.5);
  disc(g, "#e87a34", 8.6, 8 + y * 0.5, 7, 5 - y * 0.5);
  rect(g, "#ffb060", 4, 4 + y, 9, 1);
  for (const x of [5, 9, 13]) rect(g, "#b8562c", x, 5 + y, 1, 7 - y);
  if (f) {
    rect(g, INK, 5, 7, 2, 2);
    rect(g, INK, 11, 7, 2, 2);
    rect(g, INK, 6, 10, 6, 1);
  }
});

export function wash(kind, f) {
  const lean = [-2, 0, 2][f];
  const cloth = {
    shirt: ["#d9594a", "#a83a38", "#f08a70"], long: ["#efe2cc", "#c2ab9a", "#fffaf0"], sock: ["#6fa0a8", "#4c7a86", "#9cc8c8"], dots: ["#f0e4d2", "#c8b4a4", "#fffaf0"],
  }[kind];
  const c = canvas(26, 34);
  const src = canvas(26, 34);
  const g = src.getContext("2d");
  const [a, b, l] = cloth;
  if (kind === "shirt") {
    rect(g, a, 5, 3, 16, 19);
    rect(g, a, 1, 3, 24, 7);
    rect(g, b, 18, 10, 3, 12);
    rect(g, l, 5, 3, 3, 14);
    rect(g, "#7a2432", 9, 2, 8, 4);
    for (const y of [9, 14, 19]) rect(g, "#ffe0b0", 12, y, 2, 1);
  } else if (kind === "long") {
    rect(g, a, 6, 2, 14, 11);
    rect(g, a, 6, 13, 6, 17);
    rect(g, a, 14, 13, 6, 17);
    rect(g, b, 10, 13, 2, 17);
    rect(g, b, 18, 4, 2, 26);
    rect(g, l, 6, 2, 14, 2);
    rect(g, "#d9594a", 6, 28, 6, 2);
    rect(g, "#d9594a", 14, 28, 6, 2);
  } else if (kind === "sock") {
    for (const x of [3, 15]) {
      rect(g, a, x, 2, 5, 14);
      rect(g, a, x, 13, 9, 5);
      rect(g, l, x, 2, 5, 3);
      rect(g, "#e8d6b4", x, 7, 5, 2);
      rect(g, "#e8d6b4", x, 11, 5, 1);
      rect(g, b, x + 6, 16, 3, 2);
    }
  } else if (kind === "dots") {
    rect(g, a, 2, 2, 22, 8);
    rect(g, a, 2, 10, 9, 6);
    rect(g, a, 15, 10, 9, 6);
    rect(g, b, 2, 2, 22, 1);
    for (const [x, y] of [[4, 5], [10, 6], [16, 4], [21, 7], [5, 11], [18, 11]]) rect(g, "#d9594a", x, y, 3, 3);
  }
  const q = c.getContext("2d");
  for (let y = 0; y < 34; y++) q.drawImage(src, 0, y, 26, 1, Math.round((lean * y) / 30), y, 26, 1);
  edge(c, INK);
  for (const x of [6, 18]) rect(q, WOOD[2], x, 0, 2, 4);
  return c;
}

export const gate = () => inked(18, 26, (g) => {
  for (const y of [4, 11, 18]) {
    rect(g, WHITE[0], 1, y, 16, 4);
    rect(g, WHITE[1], 1, y + 3, 16, 1);
  }
  line(g, WHITE[1], 3, 20, 14, 6, 2);
  for (const x of [2, 13]) {
    rect(g, WHITE[2], x, 1, 4, 24);
    rect(g, WHITE[1], x + 3, 1, 1, 24);
  }
});

export const picket = () => inked(18, 18, (g) => {
  rect(g, WHITE[1], 1, 7, 16, 2);
  rect(g, WHITE[1], 1, 13, 16, 2);
  for (const x of [1, 7, 13]) {
    rect(g, WHITE[0], x, 4, 4, 13);
    wedge(g, WHITE[2], x + 2, 1, 1, 4, 3);
    rect(g, WHITE[1], x + 3, 4, 1, 13);
  }
});

export const cans = () => inked(20, 27, (g) => {
  const can = (x, y) => {
    rect(g, "#b9bcc4", x, y + 4, 9, 9);
    rect(g, "#8c909e", x + 6, y + 4, 3, 9);
    rect(g, "#eef0f2", x + 1, y + 5, 2, 7);
    rect(g, "#8c909e", x + 1, y + 1, 7, 2);
    rect(g, "#b9bcc4", x + 2, y + 2, 5, 2);
    rect(g, INK, x, y + 13, 9, 1);
  };
  can(1, 13);
  can(10, 13);
  can(5, 0);
});

export const barnDoor = () => inked(18, 74, (g) => {
  rect(g, RED[0], 1, 1, 16, 72);
  rect(g, RED[2], 4, 4, 1, 66);
  rect(g, RED[1], 13, 4, 1, 66);
  for (const y of [1, 35, 69]) rect(g, WHITE[0], 1, y, 16, 4);
  line(g, WHITE[0], 2, 38, 14, 66, 3);
  line(g, WHITE[0], 14, 6, 2, 32, 3);
  rect(g, WHITE[0], 1, 1, 3, 72);
  rect(g, WHITE[1], 14, 1, 3, 72);
});

export const slab = () => inked(26, 40, (g) => {
  rect(g, RED[0], 1, 1, 24, 38);
  for (const x of [9, 17]) rect(g, RED[1], x, 3, 1, 34);
  rect(g, WHITE[0], 1, 1, 24, 4);
  rect(g, WHITE[0], 1, 34, 24, 5);
  rect(g, WHITE[1], 1, 38, 24, 1);
  line(g, WHITE[0], 3, 32, 20, 6, 3);
  rect(g, WHITE[0], 1, 1, 3, 38);
  rect(g, WHITE[1], 22, 1, 3, 38);
});

export function bits(kind) {
  const t = { wood: WHITE, red: RED, tin: ["#b9bcc4", "#8c909e", "#eef0f2"], brick: ["#c06a4c", "#8f4638", "#e0946a"] }[kind];
  return [0, 1, 2, 3].map((i) => inked([12, 9, 7, 10][i], [6, 8, 7, 5][i], (g) => {
    const [w, h] = [[12, 6], [9, 8], [7, 7], [10, 5]][i];
    if (i === 1) line(g, t[0], 1, h - 4, w - 4, 1, 3);
    else rect(g, t[0], 1, 1, w - 2, h - 2);
    if (i !== 1) rect(g, t[2], 1, 1, w - 2, 1);
    if (i !== 1) rect(g, t[1], 1, h - 2, w - 2, 1);
  }));
}

export function tubaDrum(f) {
  return inked(30, 40, (g) => {
    const B = ["#d9a441", "#a4702c", "#f6d27a"];
    const dip = f ? 3 : 0;
    rect(g, B[0], 11, 14 + dip, 8, 26);
    rect(g, B[2], 11, 14 + dip, 2, 26);
    rect(g, B[1], 17, 14 + dip, 2, 26);
    wedge(g, B[1], 15, 6 + dip, 24, 8, 11);
    wedge(g, B[0], 14.5, 6 + dip, 22, 6, 9);
    disc(g, B[1], 15, 5 + dip, 13.4, 4);
    disc(g, B[2], 14.6, 4.6 + dip, 12.6, 3.4);
    disc(g, "#5e3a24", 15, 5 + dip, 10.4, 2.4);
    if (f) disc(g, "#efe0c0", 15, 5 + dip, 5, 1.2);
    disc(g, B[1], 15, 31, 12, 7);
    disc(g, B[0], 14.6, 30.4, 11, 6);
    disc(g, "#59313a", 15, 31, 6, 3);
    rect(g, B[2], 6, 26, 8, 1);
  });
}

export function woolly(f) {
  return inked(30, 28, (g) => {
    const t = ["#efe0cc", "#c4a894", "#fffaf0"];
    const y = f === 1 ? 5 : 0;
    const bare = f === 2;
    for (const x of [7, 11, 19, 22]) rect(g, "#5c4650", x, 21, 2, 6);
    if (bare) {
      disc(g, "#c08078", 15, 17, 10, 6);
      disc(g, "#e4a496", 14.6, 16.4, 9.4, 5.4);
      rect(g, "#f4c4b4", 9, 12, 8, 1);
      rect(g, "#c08078", 12, 17, 3, 1);
      rect(g, "#c08078", 18, 15, 3, 1);
    } else {
      const rx = f === 1 ? 13 : 11;
      disc(g, t[1], 15, 15 + y * 0.6, rx, 8 - y * 0.6);
      for (const [x, dy] of [[6, 12], [11, 9], [17, 9], [23, 12]]) disc(g, t[0], x, dy + y, 5, 4.6);
      disc(g, t[0], 14.6, 14 + y * 0.6, rx - 1, 7 - y * 0.6);
      disc(g, t[2], 11, 7 + y, 5, 1.4);
      rect(g, t[1], 9, 14 + y * 0.6, 4, 1);
      rect(g, t[1], 16, 17 + y * 0.4, 4, 1);
    }
    disc(g, "#5c4650", 25, 13 + y * 0.4, 4, 4.8);
    rect(g, "#43323e", 20, 10 + y * 0.4, 4, 2);
    if (!bare) disc(g, t[0], 24, 8.4 + y * 0.4, 3, 2);
    rect(g, "#fdf3e4", 24, 11 + Math.round(y * 0.4), 4, f ? 4 : 3);
    rect(g, INK, f ? 25 : 26, 12 + Math.round(y * 0.4), 2, 2);
  });
}

export function boom(f) {
  return inked(24, 24, (g) => {
    const y = f ? 3 : 0;
    rect(g, "#b83a30", 2, 6 + y, 20, 14 - y);
    rect(g, "#8c2a2e", 17, 6 + y, 5, 14 - y);
    disc(g, "#d9a441", 12, 5 + y, 11, 3.6);
    disc(g, "#fff4dc", 12, 4.4 + y, 9.6, 2.8);
    rect(g, "#d9a441", 1, 17, 22, 3);
    rect(g, "#a4702c", 1, 19, 22, 1);
    for (let i = 0; i < 4; i++) line(g, "#fff4dc", 3 + i * 5, 9 + y, 6 + i * 5, 16, 1);
    rect(g, WOOD[1], 3, 20, 4, 3);
    rect(g, WOOD[1], 17, 20, 4, 3);
  });
}

export const hayPile = (f) => {
  const c = inked(26, 21, (g) => {
    const up = f ? 0 : 1;
    disc(g, HAY[1], 13, 13 + up, 11.6, 9);
    rect(g, HAY[1], 2, 13 + up, 23, 5);
    disc(g, HAY[0], 12, 12 + up, 10.6, 8.4);
    rect(g, HAY[0], 2, 12 + up, 20, 6);
    for (const [x, y] of [[8, 5], [11, 8], [4, 10], [6, 15], [12, 16], [19, 17], [3, 13]]) rect(g, HAY[2], x, y + up, 4, 1);
    for (const [x, y] of [[13, 6], [5, 12], [9, 13], [16, 15], [21, 9]]) rect(g, HAY[1], x, y + up, 3, 1);
    rect(g, HAY[0], 9, 2 + up, 1, 3);
    rect(g, HAY[2], 13, 1 + up, 1, 4);
    rect(g, HAY[0], 17, 2 + up, 1, 3);
  });
  const g = c.getContext("2d");
  g.globalCompositeOperation = "destination-out";
  disc(g, "#000000", 18.5, 11.5 + (f ? 0 : 1), 5.6, 4.6);
  return c;
};

export const hayBig = () => stackArt(34, 26, 9);

export const heap = () => inked(38, 16, (g) => {
  disc(g, HAY[1], 19, 15, 17.6, 13);
  disc(g, HAY[0], 18, 15, 16.4, 12);
  for (const [x, y] of [[12, 5], [20, 6], [8, 10], [16, 11], [25, 9], [5, 13], [21, 14], [30, 13]]) rect(g, HAY[2], x, y, 4, 1);
  for (const [x, y] of [[16, 8], [10, 13], [27, 12], [22, 4]]) rect(g, HAY[1], x, y, 4, 1);
  g.clearRect(0, 16, 38, 4);
});

export const bell = (f) => {
  const c = canvas(28, 30);
  const g = c.getContext("2d");
  const lean = [0, 2, -2][f];
  const B = ["#d9a441", "#a4702c", "#f6d27a"];
  rect(g, "#b83a30", 11 + lean, 2, 6, 5);
  for (let y = 6; y < 26; y++) {
    const half = y < 9 ? 7 : y < 22 ? 9 + Math.floor((y - 9) / 6) : 12;
    const x = 14 + Math.round((lean * (y - 4)) / 16) - half;
    rect(g, B[0], x, y, half * 2, 1);
    rect(g, B[1], x + half * 2 - 5, y, 5, 1);
    if (y > 7 && y < 21) rect(g, B[2], x + 2, y, 2, 1);
  }
  rect(g, B[1], 2 + lean, 24, 24, 2);
  disc(g, "#7a4a24", 14 + lean * 1.6, 27, 3, 2.4);
  return edge(c, INK);
};

export function farmer(f) {
  return inked(40, 44, (g) => {
    rect(g, WOOD[1], 28, 12, 5, 32);
    rect(g, WOOD[1], 10, 34, 22, 4);
    rect(g, "#4c6a94", 12, 24, 15, 13);
    rect(g, "#38507a", 23, 24, 4, 13);
    rect(g, "#c8564a", 12, 20, 15, 6);
    rect(g, "#4c6a94", 6, 33, 14, 5);
    rect(g, "#4c6a94", 6, 36, 5, 6);
    rect(g, "#53302f", 3, 41, 9, 3);
    disc(g, "#d99a74", 19, 14, 6.4, 6.6);
    disc(g, "#f0ba92", 18, 13.6, 5.8, 6);
    rect(g, "#efe4d0", 13, 15, 10, 4);
    disc(g, "#d98a70", 13, 13.4, 2.4, 2);
    rect(g, HAY[0], 9, 7, 20, 2);
    rect(g, HAY[2], 9, 7, 16, 1);
    rect(g, HAY[0], 13, 2, 12, 5);
    rect(g, "#b83a30", 13, 5, 12, 2);
    if (f === 2) {
      rect(g, "#ffffff", 13, 10, 4, 4);
      rect(g, INK, 13, 11, 2, 2);
    } else rect(g, INK, 14, 12, 3, 1);
    const p = f === 1 ? 2 : 0;
    rect(g, "#f2ead8", 1, 18 - p, 9, 14);
    rect(g, "#f2ead8", 8, 17 - p, 7, 14);
    rect(g, "#cabfae", 8, 17 - p, 1, 14);
    for (let y = 20; y < 30; y += 2) {
      rect(g, "#a39a90", 2, y - p, 5, 1);
      rect(g, "#a39a90", 10, y - p - 1, 4, 1);
    }
    rect(g, "#f0ba92", 12, 24 - p, 5, 3);
    if (f === 1) {
      rect(g, "#c8564a", 24, 18, 5, 4);
      rect(g, "#f0ba92", 22, 14, 4, 4);
      rect(g, "#fffaf0", 18, 14, 6, 6);
      rect(g, "#5b7fa6", 18, 16, 6, 1);
    }
  });
}

export const table = () => inked(26, 22, (g) => {
  rect(g, WOOD[0], 1, 7, 24, 3);
  rect(g, WOOD[2], 1, 7, 24, 1);
  rect(g, WOOD[1], 3, 10, 3, 12);
  rect(g, WOOD[1], 20, 10, 3, 12);
  rect(g, "#5b7fa6", 6, 2, 7, 5);
  rect(g, "#8fb4c8", 6, 2, 2, 5);
  rect(g, "#fffaf0", 16, 4, 6, 3);
});

export const wall = () => inked(18, 34, (g) => {
  rect(g, "#d8a878", 1, 1, 16, 32);
  rect(g, "#e8bc8c", 1, 1, 3, 32);
  rect(g, "#c08e64", 13, 1, 4, 32);
  rect(g, RED[0], 4, 6, 9, 27);
  rect(g, RED[1], 10, 6, 3, 27);
  rect(g, "#ffd48a", 6, 10, 4, 5);
  rect(g, "#d9a441", 5, 21, 2, 2);
});

export function puff(f, kind) {
  const t = { dust: ["#f0b070", "#d08850", "#ffd8a0"], cloud: ["#c9b4d4", "#9c84b4", "#efe0ea"] }[kind];
  return plain(56, 48, (g) => {
    const list = [[[16, 26, 14], [32, 18, 15], [42, 30, 12], [26, 34, 13]], [[14, 20, 12], [30, 26, 16], [44, 20, 10], [22, 36, 10]], [[20, 20, 15], [38, 24, 14], [28, 36, 11], [12, 32, 9]]][f];
    for (const [x, y, r] of list) disc(g, t[1], x + 1.5, y + 2, r, r - 1);
    for (const [x, y, r] of list) disc(g, t[0], x, y, r - 0.6, r - 2);
    for (const [x, y, r] of list) disc(g, t[2], x - r * 0.25, y - r * 0.55, r * 0.45, r * 0.2);
  });
}

export const leaves = () => plain(128, 40, (g) => {
  rect(g, "#0c1c34", 0, 0, 128, 14);
  for (let i = 0; i < 9; i++) disc(g, "#0c1c34", i * 16 + 2, 13 + ((i * 7) % 9), 11, 12);
  for (let i = 0; i < 8; i++) {
    const x = i * 16 + 9;
    const y = 19 + ((i * 5) % 11);
    for (let k = 0; k < 3; k++) rect(g, "#1a3454", (x + k * 5) % 126, y + ((k * 3) % 5) - 8, 4, 2);
  }
});

export const sweat = () => inked(6, 8, (g) => {
  rect(g, "#9fdcf0", 2, 1, 2, 2);
  rect(g, "#9fdcf0", 1, 3, 4, 3);
  rect(g, "#ffffff", 1, 3, 1, 2);
  rect(g, "#9fdcf0", 2, 6, 2, 1);
});
