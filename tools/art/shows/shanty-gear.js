import { INK, canvas, disc, edge, hash, inked, line, plain, rect, wedge } from "../core.js";
import { WOODS } from "./shanty-ship.js";

const FUR = ["#94603e", "#64402f", "#bc8456"];
const SNOUT = ["#e8c49a", "#c09670"];
const BANDS = [["#c03c50", "#8c2844"], ["#3f8f84", "#2a665f"]];

function walrusHead(g, x, y, open) {
  disc(g, FUR[1], x + 0.5, y + 0.5, 8.5, 8);
  disc(g, FUR[0], x - 0.5, y - 0.5, 7.8, 7.4);
  disc(g, FUR[2], x - 3, y - 3, 3.4, 2.4);
  rect(g, INK, x - 5, y - 2, 2, 3);
  rect(g, INK, x + 3, y - 2, 2, 3);
  if (open) {
    disc(g, "#4a1233", x, y + 6, 4, 3.4);
    rect(g, "#e8607a", x - 2, y + 7, 4, 1);
  }
  disc(g, SNOUT[1], x - 2.5, y + 3.5, 4, 2.8);
  disc(g, SNOUT[1], x + 3, y + 3.5, 4, 2.8);
  disc(g, SNOUT[0], x - 3, y + 3, 3.4, 2.2);
  disc(g, SNOUT[0], x + 2.5, y + 3, 3.4, 2.2);
  rect(g, INK, x - 1, y + 1, 3, 1);
  rect(g, "#fff6dc", x - 4, y + 5, 2, 5);
  rect(g, "#fff6dc", x + 3, y + 5, 2, 5);
}

function bandana(g, x, y, c) {
  for (let i = 0; i < 5; i++) {
    const w = Math.round(8 * Math.sqrt(1 - ((4.4 - i) / 6) ** 2));
    rect(g, c[0], x - w, y - 9 + i, w * 2, 1);
  }
  rect(g, c[1], x - 8, y - 5, 16, 1);
  rect(g, c[1], x + 7, y - 6, 3, 2);
  rect(g, c[0], x + 8, y - 4, 3, 3);
  rect(g, "#fff0d0", x - 3, y - 7, 2, 1);
  rect(g, "#fff0d0", x + 2, y - 8, 2, 1);
}

export const walrus = (i) => inked(30, 34, (g) => {
  const up = i & 1;
  const c = BANDS[i >> 1];
  disc(g, FUR[1], 15, 32, 10, 9);
  disc(g, FUR[0], 14, 32, 9, 8);
  for (let x = 6; x < 25; x++) if (x % 4 < 2) rect(g, "#e8dcc0", x, 26, 1, 8);
  if (up) {
    line(g, FUR[1], 23, 26, 26, 12, 3);
    line(g, FUR[0], 22, 26, 25, 12, 3);
    disc(g, FUR[2], 26, 10, 3, 3);
  } else disc(g, FUR[1], 24, 29, 3, 3);
  walrusHead(g, 13, 16 - up, up);
  bandana(g, 13, 16 - up, c);
});

const HAT = ["#fff4dc", "#d8c4a4"];

function chefHat(g, x, y) {
  disc(g, HAT[1], x + 1, y - 11, 7, 4);
  disc(g, HAT[0], x - 3, y - 12, 4.5, 3.6);
  disc(g, HAT[0], x + 3, y - 12, 4, 3.4);
  rect(g, HAT[0], x - 6, y - 10, 12, 5);
  rect(g, HAT[1], x + 4, y - 10, 2, 5);
  rect(g, HAT[1], x - 6, y - 6, 12, 1);
}

function pot(g, x, y, soup) {
  for (let i = 0; i < 14; i++) {
    const w = i < 9 ? 11 : 11 - (i - 8);
    rect(g, "#4c566e", x - w, y + i, w * 2, 1);
    rect(g, "#6a7690", x - w, y + i, 4, 1);
    rect(g, "#363e54", x + w - 4, y + i, 4, 1);
  }
  rect(g, "#8a96ae", x - 12, y, 24, 2);
  if (soup) {
    rect(g, "#e8a040", x - 9, y - 1, 18, 2);
    rect(g, "#ffd070", x - 7, y - 1, 5, 1);
  }
}

export const cook = (f) => inked(38, 42, (g) => {
  const y = f === 2 ? 17 : 19;
  disc(g, FUR[1], 14, 36, 10, 9);
  disc(g, "#f0e4cc", 15, 36, 8, 8);
  walrusHead(g, 13, y, f === 2);
  chefHat(g, 13, y);
  pot(g, 25, 27, f !== 2);
  if (f === 2) {
    line(g, FUR[0], 20, 27, 26, 15, 3);
    line(g, FUR[0], 6, 28, 2, 17, 3);
  } else {
    const x = f ? 28 : 23;
    line(g, FUR[0], 18, 29, x, 23, 3);
    line(g, "#c89058", x, 27, x + 2, 15, 2);
  }
});

export const potBoat = (f) => inked(40, 46, (g) => {
  disc(g, FUR[1], 18, 30, 10, 8);
  disc(g, "#f0e4cc", 18, 30, 8, 7);
  walrusHead(g, 17, 18 - (f === 1 ? 1 : 0), 0);
  chefHat(g, 17, 18 - (f === 1 ? 1 : 0));
  disc(g, "#8c4a2c", 25, 30, 7, 5);
  disc(g, "#d08848", 24, 29, 6, 4);
  disc(g, INK, 24, 29, 2);
  line(g, "#8c4a2c", 29, 27, 37, 20, 2);
  rect(g, "#ffe0a0", 36, 18, 3, 3);
  disc(g, FUR[0], f ? 22 : 24, f ? 33 : 26, 2.4, 2.4);
  for (let i = 0; i < 12; i++) {
    const w = i < 6 ? 16 : 16 - (i - 5) * 1.5;
    rect(g, "#4c566e", Math.round(19 - w), 33 + i, Math.round(w * 2), 1);
    rect(g, "#6a7690", Math.round(19 - w), 33 + i, 6, 1);
    rect(g, "#363e54", Math.round(19 + w) - 6, 33 + i, 6, 1);
  }
  rect(g, "#8a96ae", 2, 33, 34, 2);
});

export const crab = (f) => inked(22, 16, (g) => {
  const c = ["#e8784a", "#b04c3c", "#ffb07c"];
  const up = f ? 0 : 3;
  for (const s of [-1, 1]) {
    line(g, c[1], 11 + s * 5, 9, 11 + s * (f ? 5 : 8), 5 + up, 2);
    disc(g, c[0], 11 + s * (f ? 3.4 : 8), 3.4 + up, 2.8, 2.8);
    line(g, c[1], 11 + s * 4, 12, 11 + s * 8, 14, 1);
    line(g, c[1], 11 + s * 3, 13, 11 + s * 5, 14, 1);
  }
  disc(g, c[1], 11, 10, 6.4, 4);
  disc(g, c[0], 10.6, 9.6, 6, 3.4);
  disc(g, c[2], 9, 8.4, 3, 1.4);
  rect(g, INK, 8, 9, 2, 2);
  rect(g, INK, 12, 9, 2, 2);
});

export const gull = (f) => inked(22, 20, (g) => {
  const [w, s] = ["#f4ecd8", "#b8c0c4"];
  if (f === 1) {
    disc(g, s, 11, 15, 8, 3.6);
    disc(g, w, 10, 14, 7, 3);
    disc(g, w, 4.6, 15, 3, 2.6);
    rect(g, INK, 3, 14, 2, 1);
    return;
  }
  const y = f === 2 ? 1 : 0;
  rect(g, "#e89040", 9, 16, 1, 3);
  rect(g, "#e89040", 12, 16, 1, 3);
  disc(g, s, 11.5, 12.6, 6.6, 4.4);
  disc(g, w, 10, 11.6, 5.4, 3.8);
  rect(g, "#5a6474", 14, 10, 5, 2);
  rect(g, w, 5, 6 - y, 4, 6);
  disc(g, w, 6.4, 6 - y, 3.4, 3.4);
  rect(g, INK, 5, 5 - y, 2, 2);
  if (f === 2) {
    rect(g, "#e89040", 1, 4, 3, 1);
    rect(g, "#e89040", 1, 7, 3, 1);
  } else rect(g, "#e89040", 1, 6, 3, 2);
});

function cask(g, x, y, w, h, T, hoop) {
  for (let i = 0; i < h; i++) {
    const u = (i / (h - 1)) * 2 - 1;
    const k = Math.round(w / 2 - 1.6 * u * u);
    rect(g, T.hull, x - k, y + i, k * 2, 1);
    rect(g, T.lit, x - k, y + i, 3, 1);
    rect(g, T.seam, x + k - 4, y + i, 4, 1);
    if (i === 3 || i === 4 || i === h - 5 || i === h - 4) {
      rect(g, hoop[0], x - k, y + i, k * 2, 1);
      rect(g, hoop[2], x - k, y + i, 3, 1);
      rect(g, hoop[1], x + k - 4, y + i, 4, 1);
    }
  }
}

export const cask3 = (f) => inked(22, 62, (g) => {
  const T = WOODS[0];
  const d = f ? 2 : 0;
  for (let i = 0; i < 3; i++) cask(g, 11, 3 + d + i * 19, 19, 18, T, T.trim);
  disc(g, "#fff0c8", 11, 3 + d, 9, 2.6);
  disc(g, "#e8c894", 11.5, 3.6 + d, 7, 1.7);
  if (f) disc(g, "#d8a868", 11, 4 + d, 4, 1);
});

const STEPS = {
  stair: (g, w, lit) => {
    rect(g, lit ? "#fff6d0" : "#ffdf9e", 0, 0, w, 3);
    rect(g, lit ? "#f4b07c" : "#c88a50", 0, 3, w, 2);
    rect(g, "#8c5038", 0, 5, w, 4);
    rect(g, "#643630", 0, 8, w, 1);
    for (let x = 4; x < w; x += 8) rect(g, lit ? "#fff6d0" : "#d0784a", x - 1, 6, 2, 2);
  },
  rung: (g, w, lit) => {
    rect(g, lit ? "#fff6d0" : "#ffdf9e", 0, 0, w, 3);
    rect(g, lit ? "#f4b07c" : "#b87a48", 0, 3, w, 2);
    for (const x of w > 8 ? [2, w - 5] : [3]) {
      rect(g, "#e8d0a0", x, 4, 3, 5);
      rect(g, "#a08458", x + 2, 4, 1, 5);
    }
  },
  tooth: (g, w, lit) => {
    rect(g, lit ? "#ffffff" : "#fff6dc", 0, 0, w, 14);
    rect(g, lit ? "#ffe8b0" : "#f0dcb4", 0, 5, w, 9);
    for (let x = w > 8 ? 8 : 0; x <= w; x += 8) {
      rect(g, "#c8a884", x - 1, 3, 1, 11);
    }
    rect(g, "#c8a884", w - 1, 2, 1, 12);
  },
};

export const step = (kind) => (f) => {
  const w = f > 1 ? 16 : 8;
  const h = kind === "tooth" ? 14 : 9;
  const c = canvas(w + 2, h + 2);
  const g = c.getContext("2d");
  g.save();
  g.translate(1, 1);
  STEPS[kind](g, w, f & 1);
  g.restore();
  return edge(c);
};

export const crateOf = (w, h) => inked(w + 2, h + 6, (g) => {
  const T = WOODS[0];
  for (let i = 0; i * 7 < w - 4; i++) {
    disc(g, "#c86428", 6 + i * 7, 5, 4, 4);
    disc(g, "#f08c34", 5.4 + i * 7, 4.4, 3.4, 3.4);
    rect(g, "#ffc070", 4 + i * 7, 2, 2, 1);
    rect(g, "#4a8a4c", 6 + i * 7, 1, 2, 1);
  }
  rect(g, T.seam, 1, 7, w, h - 2);
  for (let y = 7; y < h + 4; y += 6) {
    rect(g, T.lit, 1, y, w, 5);
    rect(g, T.edge, 1, y, w, 1);
    rect(g, T.hull, 1, y + 3, w, 2);
  }
  rect(g, T.hull, 1, 7, 3, h - 2);
  rect(g, T.lit, 1, 7, 1, h - 2);
  rect(g, T.seam, w - 2, 7, 3, h - 2);
  const y = 7 + Math.round(h / 2) - 5;
  disc(g, "#fff0c8", w / 2 + 1, y + 4, 5, 5);
  disc(g, "#f08c34", w / 2 + 1, y + 4, 3.4, 3.4);
});

export const orangeBit = (f) => (f === 3
  ? inked(16, 8, (g) => {
    rect(g, WOODS[0].lit, 1, 2, 14, 4);
    rect(g, WOODS[0].edge, 1, 2, 14, 1);
  })
  : inked(11, 11, (g) => {
    disc(g, "#c86428", 5.6, 5.8, 4.4, 4.2);
    disc(g, "#f08c34", 5, 5, 3.8, 3.8);
    if (f === 1) {
      disc(g, "#ffd890", 5.4, 5.4, 3, 3);
      rect(g, "#f08c34", 5, 2, 1, 7);
      rect(g, "#f08c34", 2, 5, 7, 1);
    } else rect(g, "#ffc070", 3, 3, 2, 2);
  }));

export const spar = () => inked(16, 48, (g) => {
  const T = WOODS[1];
  rect(g, T.hull, 4, 8, 8, 39);
  rect(g, T.edge, 4, 8, 2, 39);
  rect(g, T.seam, 9, 8, 3, 39);
  for (const [x, y] of [[4, 4], [6, 2], [8, 6], [10, 3]]) rect(g, T.lit, x, y, 2, 10);
  for (const y of [16, 28, 40]) {
    rect(g, T.trim[0], 3, y, 10, 4);
    rect(g, T.trim[2], 3, y, 3, 4);
  }
});

export const wall = () => inked(28, 60, (g) => {
  const T = WOODS[1];
  for (let y = 2; y < 59; y++) {
    const l = 2 + (hash(y >> 2) % 3);
    const r = 26 - (hash((y >> 2) + 40) % 3);
    rect(g, y % 8 < 1 ? T.seam : y % 8 < 3 ? T.lit : T.hull, l, y, r - l, 1);
  }
  rect(g, T.wale[0], 2, 26, 24, 5);
  rect(g, T.wale[2], 2, 26, 24, 1);
  disc(g, INK, 14, 16, 7);
  disc(g, T.trim[0], 14, 16, 6);
  disc(g, "#ffb84e", 14, 16, 4);
  rect(g, T.trim[1], 13, 11, 2, 10);
  rect(g, T.trim[0], 6, 2, 3, 57);
  rect(g, T.trim[0], 20, 2, 3, 57);
  rect(g, T.trim[2], 6, 2, 1, 57);
  rect(g, T.trim[2], 20, 2, 1, 57);
});

export const splinter = (f) => inked([16, 12, 14, 9][f], [7, 8, 6, 9][f], (g) => {
  const T = WOODS[1];
  const [w, h] = [[16, 7], [12, 8], [14, 6], [9, 9]][f];
  rect(g, T.lit, 1, 2, w - 2, h - 4);
  rect(g, T.edge, 1, 2, w - 4, 1);
  if (f % 2) rect(g, T.trim[0], 3, 1, 3, h - 2);
});

export const rocketCrate = () => inked(20, 34, (g) => {
  const T = WOODS[3];
  const cols = [["#e0503c", "#fff0d0"], ["#38a090", "#fff0d0"], ["#f0a040", "#c03c50"]];
  cols.forEach(([a, b], i) => {
    const x = 3 + i * 5;
    const y = [6, 2, 5][i];
    wedge(g, b, x + 2, y - 1, 1, 4, 3);
    rect(g, a, x, y + 2, 4, 12);
    rect(g, b, x, y + 5, 4, 2);
  });
  rect(g, T.seam, 1, 12, 18, 21);
  for (let y = 12; y < 32; y += 7) {
    rect(g, T.lit, 1, y, 18, 6);
    rect(g, T.edge, 1, y, 18, 1);
    rect(g, T.hull, 1, y + 4, 18, 2);
  }
  rect(g, T.hull, 1, 12, 3, 21);
  rect(g, T.seam, 16, 12, 3, 21);
  rect(g, "#e0503c", 7, 18, 6, 8);
  rect(g, "#fff0d0", 9, 19, 2, 4);
  rect(g, "#fff0d0", 9, 24, 2, 1);
});

export const rocket = (f) => (f === 3 ? orangeBit(3) : inked(9, 20, (g) => {
  const a = ["#e0503c", "#38a090", "#f0a040"][f];
  wedge(g, "#fff0d0", 4.5, 1, 1, 5, 4);
  rect(g, a, 2, 5, 5, 8);
  rect(g, "#fff0d0", 2, 7, 5, 2);
  rect(g, "#ffd34d", 3, 13, 3, 3);
  rect(g, "#ff8a3d", 4, 16, 1, 3);
}));

export const cannon = (f) => inked(38, 30, (g) => {
  const T = WOODS[1];
  const S = ["#4a5470", "#2c3450", "#8c9cbc"];
  for (let i = 0; i < 26; i++) {
    const h = Math.round(5 + (i / 26) * 1.6);
    rect(g, S[0], 34 - i, 10 - h + Math.round(i * 0.12), 1, h * 2);
    rect(g, S[2], 34 - i, 10 - h + Math.round(i * 0.12), 1, 2);
    rect(g, S[1], 34 - i, 7 + h + Math.round(i * 0.12), 1, 3);
  }
  rect(g, S[0], 33, 3, 4, 14);
  rect(g, S[2], 33, 3, 4, 2);
  rect(g, S[1], 33, 14, 4, 3);
  rect(g, INK, 36, 6, 1, 8);
  rect(g, T.trim[0], 18, 3, 3, 15);
  disc(g, S[0], 6, 13, 3, 3);
  rect(g, T.lit, 5, 18, 26, 5);
  rect(g, T.edge, 5, 18, 26, 1);
  for (const x of [10, 26]) {
    disc(g, T.trim[1], x, 23.5, 6, 6);
    disc(g, T.trim[0], x, 23.5, 4.6, 4.6);
    if (f) {
      rect(g, T.trim[2], x - 1, 19, 2, 9);
      rect(g, T.trim[2], x - 4, 23, 9, 2);
    } else for (const s of [-1, 1]) line(g, T.trim[2], x - 3, 23.5 - s * 3, x + 3, 23.5 + s * 3, 1);
    disc(g, INK, x, 23.5, 1.4);
  }
});

export const net = () => inked(30, 34, (g) => {
  rect(g, "#8c9cbc", 13, 1, 4, 5);
  rect(g, "#c4d0e4", 13, 1, 1, 5);
  disc(g, "#8c9cbc", 15, 9, 4, 4);
  g.clearRect(14, 8, 3, 3);
  for (const s of [-1, 1]) line(g, "#d8bc84", 15, 12, 15 + s * 12, 26, 1);
  rect(g, WOODS[0].edge, 2, 27, 26, 2);
  rect(g, WOODS[0].deck, 2, 29, 26, 2);
  rect(g, WOODS[0].seam, 2, 31, 26, 2);
  for (let x = 6; x < 27; x += 6) rect(g, WOODS[0].seam, x, 28, 1, 4);
});

export const hatch = () => inked(24, 8, (g) => {
  const T = WOODS[0];
  rect(g, T.edge, 1, 1, 22, 2);
  rect(g, T.deck, 1, 3, 22, 2);
  rect(g, T.hull, 3, 5, 18, 2);
  rect(g, T.trim[0], 5, 1, 2, 5);
  rect(g, T.trim[0], 17, 1, 2, 5);
});

export const raft = () => inked(98, 22, (g) => {
  const T = WOODS[2];
  rect(g, T.edge, 1, 1, 96, 2);
  rect(g, T.deck, 1, 3, 96, 2);
  for (let x = 6; x < 96; x += 9) rect(g, T.seam, x, 2, 1, 3);
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 24;
    for (let q = 0; q < 22; q++) {
      const u = (q / 21) * 2 - 1;
      const h = Math.round(6.6 - 1.8 * u * u);
      const hoop = q === 3 || q === 4 || q === 17 || q === 18;
      rect(g, T.ink, x + q, 5, 1, 16);
      rect(g, hoop ? T.trim[0] : T.hull, x + q, 13 - h, 1, h * 2);
      rect(g, hoop ? T.trim[2] : T.lit, x + q, 13 - h, 1, 3);
      rect(g, hoop ? T.trim[1] : T.seam, x + q, 13 + h - 4, 1, 4);
    }
    rect(g, T.deep, x + 10, 12, 3, 3);
    if (i) {
      rect(g, "#c8b088", x - 2, 4, 2, 14);
      rect(g, "#94846c", x - 1, 4, 1, 14);
    }
  }
}, WOODS[2].ink);

export const raftMast = (f) => inked(36, 58, (g) => {
  const T = WOODS[2];
  rect(g, T.hull, 9, 2, 4, 56);
  rect(g, T.edge, 9, 2, 1, 56);
  for (let y = 0; y < 27; y++) {
    const w = 18 + Math.round(Math.sin((y / 27) * 3.1) * (f ? 4 : 2)) - (y > 20 ? hash(y) % 5 : 0);
    rect(g, y % 9 < 5 ? T.sail[0] : T.wale[0], 13, 9 + y, w, 1);
    rect(g, y % 9 < 5 ? T.sail[1] : T.wale[1], 13 + w - 4, 9 + y, 4, 1);
  }
  rect(g, T.lit, 5, 6, 28, 3);
  rect(g, T.trim[0], 19, 17, 7, 6);
  rect(g, "#c8b088", 20, 18, 1, 4);
  rect(g, T.trim[1], 2, 12, 5, 1);
  rect(g, "#ffe08a", 2, 13, 5, 6);
  rect(g, "#fff8d8", 3, 14, 2, 3);
  rect(g, T.trim[1], 2, 19, 5, 1);
  rect(g, T.trim[1], 4, 8, 1, 4);
}, WOODS[2].ink);

export const bell = (f) => inked(20, 22, (g) => {
  const dx = [-1, 0, 1][f];
  const c = ["#e0a040", "#a8682c", "#ffe08a"];
  for (let i = 0; i < 13; i++) {
    const w = i < 3 ? 3 + i : i < 10 ? 5 + Math.round((i - 3) / 4) : 7 + (i - 10);
    const x = 10 + Math.round((dx * i) / 5);
    rect(g, c[0], x - w, 4 + i, w * 2, 1);
    rect(g, c[2], x - w + 1, 4 + i, 2, 1);
    rect(g, c[1], x + w - 3, 4 + i, 3, 1);
  }
  rect(g, c[1], 9, 1, 2, 3);
  disc(g, c[1], 10 + dx * 4, 18.5, 2, 2);
});

export const buoy = (f) => inked(30, 46, (g) => {
  const s = f ? 1 : -1;
  const T = WOODS[2];
  const at = (y) => 15 + Math.round((s * (38 - y)) / 11);
  for (let y = 30; y < 45; y++) {
    const w = Math.round(12 - ((y - 36) / 9) ** 2 * 3);
    rect(g, "#b04a48", 15 - w, y, w * 2, 1);
    rect(g, "#d8706a", 15 - w, y, 5, 1);
    rect(g, "#74304c", 15 + w - 6, y, 6, 1);
  }
  rect(g, "#d8d0b0", 4, 36, 22, 3);
  for (const k of [-1, 1]) line(g, T.edge, at(30) + k * 8, 30, at(6) + k * 3, 6, 2);
  line(g, T.edge, at(18) - 6, 18, at(18) + 6, 18, 1);
  for (let i = 0; i < 7; i++) rect(g, i < 2 ? "#ffe08a" : "#e0a040", at(12) - s * 2 - 2 - (i >> 1), 10 + i, 5 + (i >> 1) * 2, 1);
  rect(g, "#ffd070", at(3) - 2, 2, 5, 4);
}, WOODS[2].ink);

export const bolt = (f) => plain(46, 96, (g) => {
  const pts = f ? [[30, 0], [24, 22], [33, 30], [18, 58], [26, 64], [12, 95]] : [[14, 0], [22, 20], [13, 30], [28, 56], [20, 62], [34, 95]];
  const side = f ? [[24, 22], [10, 36], [4, 50]] : [[28, 56], [40, 66], [43, 78]];
  for (const [t, col] of [[5, "#5f90b8"], [3, "#e4f8ff"]]) {
    const o = t === 5 ? -1 : 0;
    for (let i = 1; i < pts.length; i++) line(g, col, pts[i - 1][0] + o, pts[i - 1][1], pts[i][0] + o, pts[i][1], t);
    for (let i = 1; i < side.length; i++) line(g, col, side[i - 1][0] + o, side[i - 1][1], side[i][0] + o, side[i][1], t - 1);
  }
});

export const fleet = (f) => plain(34, 34, (g) => {
  const t = ["#4f9a9c", "#fff0c4", "#e8c89c", "#d88468"];
  rect(g, t[0], 4, 26, 26, 4);
  rect(g, t[0], 7, 30, 20, 3);
  rect(g, t[0], 29, 24, 5, 2);
  const m = [[10, 20], [21, 24], [16, 0]][f === 2 ? 1 : 0];
  for (const [x, h] of f === 1 ? [[17, 25]] : [[11, 20], [22, 24]]) {
    rect(g, t[0], x, 26 - h, 1, h);
    for (let i = 0; i < h - 8; i++) rect(g, f === 2 && i % 6 < 3 ? t[3] : i > h - 11 ? t[2] : t[1], x + 1, 28 - h + i, 2 + Math.round(5 * Math.sin((i / (h - 8)) * 3)), 1);
    rect(g, t[3], x - 3, 25 - h, 4, 2);
  }
  if (!m) rect(g, t[0], 0, 0, 1, 1);
});

export const wheel = () => inked(28, 28, (g) => {
  const T = WOODS[1];
  for (let i = 0; i < 4; i++) {
    const [c, s] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
    line(g, T.lit, 13 - c * 12, 13 - s * 12, 13 + c * 12, 13 + s * 12, 2);
  }
  disc(g, T.trim[1], 14, 14, 9.4);
  disc(g, T.trim[0], 13.6, 13.6, 8.6);
  g.globalCompositeOperation = "destination-out";
  disc(g, INK, 14, 14, 5.6);
  g.globalCompositeOperation = "source-over";
  for (let i = 0; i < 4; i++) {
    const [c, s] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
    line(g, T.lit, 13 - c * 6, 13 - s * 6, 13 + c * 6, 13 + s * 6, 2);
  }
  disc(g, T.trim[2], 14, 14, 2.6);
});

export const ball = () => inked(10, 10, (g) => {
  disc(g, "#2c3450", 5, 5, 4);
  disc(g, "#5a6888", 4.4, 4.4, 3);
  rect(g, "#a8b8d8", 3, 3, 2, 2);
});

function standing(g) {
  const T = WOODS[1];
  rect(g, T.hull, 25, 2, 7, 114);
  rect(g, T.edge, 25, 2, 2, 114);
  rect(g, T.seam, 30, 2, 2, 114);
  for (let y = 0; y < 40; y++) {
    const w = 23 + Math.round(Math.sin(y / 13) * 2);
    const cut = y > 26 ? hash(y >> 1) % 9 : 0;
    rect(g, y % 14 < 8 ? T.sail[0] : T.sail[1], 28 - w, 18 + y, w - 3 - cut, 1);
    rect(g, y % 14 < 8 ? T.sail[0] : T.sail[1], 33 + (cut >> 1), 18 + y, w - 5 - cut, 1);
  }
  rect(g, T.lit, 2, 14, 52, 4);
  rect(g, T.edge, 2, 14, 52, 1);
  rect(g, T.trim[0], 23, 60, 11, 4);
  rect(g, T.trim[0], 23, 92, 11, 4);
}

export const FALL = 150;

export const stormMast = (f) => {
  const from = plain(56, 116, standing);
  const px = from.getContext("2d").getImageData(0, 0, 56, 116).data;
  const a = [0, 0.32, 0.85, 1.36][f];
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return inked(FALL, 118, (g) => {
    for (let y = 0; y < 118; y++) for (let x = 0; x < FALL; x++) {
      const dx = x - 29.5;
      const dy = y - 116.5;
      const u = Math.floor(28.5 + dx * c + dy * s);
      const v = Math.floor(116 - dx * s + dy * c);
      if (u < 0 || v < 0 || u > 55 || v > 115) continue;
      const i = (v * 56 + u) * 4;
      if (px[i + 3] > 127) rect(g, `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`, x, y, 1, 1);
    }
  }, WOODS[1].ink);
};

export const lurk = (f) => plain(56, 22, (g) => {
  disc(g, "#0a1a30", 28, 12, 28, 9.5);
  disc(g, "#1c1230", 28, 11, 23, 8);
  for (const s of [-1, 1]) {
    const x = 28 + s * 11;
    disc(g, "#5a2348", x, 11, 8.4, 7);
    disc(g, "#0a0f20", x, 11, 7, 5.8);
    if (f) disc(g, "#5a2348", x, 9.4, 7, 5.6);
    else {
      disc(g, "#e8a02c", x, 11, 6.4, 5.2);
      disc(g, "#ffe04e", x, 10.6, 6, 4.8);
      disc(g, "#0a0f20", x - 1, 12, 2.2, 3.4);
      for (let q = -7; q <= 7; q++) {
        const y0 = Math.round(11 - 5.8 * Math.sqrt(Math.max(0, 1 - (q / 7.4) ** 2)));
        const y1 = Math.round(9 - s * q * 0.35);
        if (y1 > y0) rect(g, "#7c3154", x + q, y0, 1, y1 - y0);
      }
    }
  }
});

export const chunk = () => inked(26, 16, (g) => {
  const T = WOODS[1];
  rect(g, T.edge, 1, 1, 24, 2);
  rect(g, T.deck, 1, 3, 24, 2);
  rect(g, INK, 1, 5, 24, 1);
  for (let x = 1; x < 25; x++) rect(g, x % 9 === 0 ? T.seam : T.hull, x, 6, 1, 5 + (hash(x >> 1) % 5));
}, WOODS[1].ink);

export const plank = () => inked(18, 6, (g) => {
  const T = WOODS[1];
  rect(g, T.edge, 1, 1, 16, 2);
  rect(g, T.deck, 1, 3, 16, 2);
  rect(g, T.seam, 3, 3, 1, 1);
  rect(g, T.seam, 14, 3, 1, 1);
}, WOODS[1].ink);

export const curl = (f) => plain(30, 24, (g) => {
  const S = ["#24606c", "#64b0a4", "#eef4d0", "#a8d8c0"];
  for (let y = 0; y < 24; y++) for (let x = 0; x < 30; x++) {
    const u = x - 13;
    const v = y - 12;
    const out = u * u * 0.8 + v * v;
    const inn = (x - 16) ** 2 * 0.9 + (y - 14) ** 2;
    if (out > 118 || (inn < 34 && x > 12) || (x > 17 && y > 14)) continue;
    rect(g, out > 82 ? S[2] : out > 58 ? S[3] : y > 16 ? S[0] : S[1], x, y, 1, 1);
  }
  for (const [x, y, r] of f ? [[23, 13, 3], [26, 17, 2], [20, 18, 1.6], [8, 3, 2]] : [[23, 11, 3], [27, 14, 2.4], [22, 17, 1.6], [11, 2, 2]]) disc(g, S[2], x, y, r, r);
});
