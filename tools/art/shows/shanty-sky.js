import { THEMES } from "../themes.js";
import { canvas, disc, hash, plain, rect, wedge } from "../core.js";
import { wrap } from "../scene.js";
import { humps } from "../worlds.js";

const COPPER = ["#d0784a", "#94472f", "#f4b07c"];

const base = {
  ...THEMES[1],
  leaf: ["#2f7a62", "#4a9c78", "#8fd0a0"],
  bark: "#5a3a2c",
  accent: ["#d0784a", "#4a9c8c", "#f0d8a8", "#c03c50"],
  wood: ["#a86c42", "#74452f", "#d8a068", "#543024"],
  sign: ["#a86c42", "#74452f", "#d8a068"],
  plank: ["#ffdf9e", "#b87a48", "#7a4a34"],
  wall: ["#4a8a80", "#2f625e", "#7cbcaa"],
  roof: COPPER,
  glow: "#ffd98a",
};

export const EVENING = {
  ...base,
  id: "shanty",
  sky: ["#2f6478", "#4f8a8a", "#8fb494", "#e0cc90"],
  sun: "#fff0b8", sunEdge: "#f2b060", sunR: 17, sunDrop: 0.2,
  cloud: "#d8c89a", cloudShade: "#a8b08e",
  far: "#5a8c90", farShade: "#4a7a84", mid: "#3f7a80", midShade: "#356a74",
  water: ["#2a6470", "#7cc0b0", "#e8f0c8"],
  mote: ["#ffe8a8", "#f0d8a8"],
};

export const TEMPEST = {
  ...base,
  sky: ["#0c1226", "#121c38", "#1b2a4a", "#2a3e60"],
  sun: "#2a3e60", sunEdge: "#2a3e60", sunR: 1, sunDrop: 0,
  cloud: "#263354", cloudShade: "#18223e",
  far: "#18233f", farShade: "#121a32", mid: "#14223c", midShade: "#0f1a30",
  water: ["#0f1c34", "#4f86a8", "#c8ecf6"],
  mote: ["#8fb8d0", "#5f86a8"],
};

export const CALM = {
  ...base,
  sky: ["#0e1c3a", "#153050", "#1f4a66", "#347484"],
  sun: "#fbf6d8", sunEdge: "#dfe4c0", sunR: 19, sunDrop: 0.1,
  cloud: "#234a68", cloudShade: "#1a3a58",
  far: "#1c4460", farShade: "#173a56", mid: "#173f5a", midShade: "#123450",
  water: ["#103248", "#4f98a8", "#e8f6e0"],
  mote: ["#c8f0e0", "#fbf6d8"],
};

export const SUNRISE = {
  ...base,
  sky: ["#58b4c4", "#96d4c4", "#d8e8b8", "#ffdf98"],
  sun: "#fffbe0", sunEdge: "#ffd878", sunR: 20, sunDrop: 0.16,
  cloud: "#fff2d0", cloudShade: "#f6cf9c",
  far: "#7cc0b8", farShade: "#68aeb0", mid: "#3f9aa4", midShade: "#378c9a",
  water: ["#1f7f8c", "#8fe4d0", "#fffbe0"],
  mote: ["#fffbe0", "#ffe8a8"],
};

function sea(g, W, H, top, tones, glint, n, seed) {
  rect(g, tones[0], 0, top, W, H - top);
  rect(g, tones[1], 0, top, W, 1);
  const h = H - top;
  rect(g, tones[2], 0, top + Math.round(h * 0.45), W, H);
  for (let i = 0; i < n; i++) {
    const s = hash(seed + i * 7);
    const y = top + 3 + ((s >>> 4) % Math.max(1, h - 6));
    const x = s % W;
    const w = 6 + ((s >>> 9) % 14);
    rect(g, glint, x, y, w, 1);
    if (x + w > W) rect(g, glint, 0, y, x + w - W, 1);
  }
}

function hill(g, x, base, w, h, tone) {
  for (let i = 0; i < w; i++) {
    const u = (i / (w - 1)) * 2 - 1;
    const y = Math.round(h * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.4)) + Math.sin(i / 7) * 1.4);
    rect(g, tone, x + i, base - y, 1, y);
  }
}

function boat(g, x, y, k, tones) {
  rect(g, tones[0], x - 9 * k, y - 3 * k, 18 * k, 2 * k);
  rect(g, tones[0], x - 7 * k, y - k, 14 * k, k);
  rect(g, tones[0], x - k / 2, y - 22 * k, Math.max(1, k), 20 * k);
  for (let i = 0; i < 14 * k; i++) {
    rect(g, tones[1], x + k, y - 20 * k + i, Math.round((i * 0.55) / 1) + 1, 1);
    rect(g, tones[2], x - k - Math.round(i * 0.4), y - 18 * k + i, Math.round(i * 0.4), 1);
  }
}

function town(g, x, base, tones, lamp, seed) {
  for (let i = 0; i < 9; i++) {
    const s = hash(seed + i);
    const w = 9 + (s % 5);
    const h = 10 + ((s >>> 3) % 9) + (i > 2 && i < 6 ? 6 : 0);
    const bx = x + i * 11;
    rect(g, i % 2 ? tones[0] : tones[1], bx, base - h, w, h);
    wedge(g, tones[2], bx + w / 2, base - h - 5, 2, w + 3, 5);
    for (let q = base - h + 3; q < base - 3; q += 5) for (let k = bx + 2; k < bx + w - 2; k += 4) if (hash(k * 3 + q) % 3 === 0) rect(g, lamp, k, q, 2, 2);
  }
}

function lighthouse(g, x, base, tones, lamp) {
  wedge(g, tones[0], x, base - 40, 7, 11, 40);
  for (const y of [32, 18]) wedge(g, tones[1], x, base - y, 8, 9, 7);
  rect(g, tones[1], x - 5, base - 42, 10, 2);
  rect(g, lamp, x - 3, base - 47, 6, 5);
  wedge(g, tones[1], x, base - 51, 2, 8, 4);
}

export const eveningFar = (g, W, H) => {
  wrap(g, W, () => {
    hill(g, 20, H - 24, 150, 26, "#7aa292");
    hill(g, 330, H - 24, 170, 20, "#7aa292");
    hill(g, 90, H - 24, 190, 15, "#638f8c");
  });
  wrap(g, W, () => {
    town(g, 108, H - 24, ["#4f7c80", "#568684", "#456e78"], "#ffe09a", 3);
    lighthouse(g, 236, H - 26, ["#c8c4a0", "#a8604c"], "#fff0b0");
    for (const [x, k] of [[300, 1], [410, 1]]) boat(g, x, H - 21, k, ["#4a6a70", "#c8bc92", "#a8a888"]);
  });
  sea(g, W, H, H - 24, ["#5c9896", "#d8d8a0", "#4f8a8e"], "#a8c8a0", 34, 5);
};

export const eveningMid = (g, W, H) => {
  sea(g, W, H, H - 30, ["#438088", "#a0c8a4", "#3a747e"], "#6aa69e", 34, 9);
  wrap(g, W, () => {
    for (const [x, y] of [[84, 24], [262, 20]]) {
      const t = ["#2c5862", "#b8ac84", "#94967c"];
      rect(g, t[0], x - 20, H - y - 9, 42, 6);
      rect(g, t[0], x - 16, H - y - 3, 34, 3);
      rect(g, t[0], x + 20, H - y - 12, 10, 2);
      for (const [dx, h, w] of [[-9, 34, 9], [6, 40, 11]]) {
        rect(g, t[0], x + dx, H - y - 8 - h, 2, h);
        for (let i = 0; i < h - 12; i++) rect(g, i % 9 > 6 ? t[2] : t[1], x + dx + 3, H - y - 4 - h + i, Math.round(w * Math.sin(0.5 + (i / (h - 12)) * 2.2)) + 3, 1);
      }
    }
  });
};

function bank(g, W, y, tones, seed, r) {
  humps(g, W, 200, y, 44, r, tones, seed);
}

export const stormFar = (g, W, H) => {
  bank(g, W, 34, ["#1b2744", "#2a3c5e"], 7, 16);
  bank(g, W, 56, ["#16203a", "#223252"], 3, 13);
  rect(g, "#3a5a7c", 0, H - 27, W, 1);
  for (let x = 0; x < W; x++) {
    const y = Math.round(3 * Math.abs(Math.sin((x / W) * Math.PI * 9)) + 2 * Math.sin((x / W) * Math.PI * 22));
    rect(g, "#1a2c4a", x, H - 28 - y, 1, 60);
    rect(g, "#33506f", x, H - 28 - y, 1, 1);
  }
  rect(g, "#142340", 0, H - 14, W, 14);
};

export const stormMid = (g, W, H) => {
  for (const [y, amp, n, tone, lit] of [[34, 9, 5, "#16284a", "#3a6484"], [17, 8, 4, "#101d38", "#2c4e70"]]) {
    for (let x = 0; x < W; x++) {
      const p = (((x / W) * n) % 1 + 1) % 1;
      const top = Math.round(amp * (p < 0.7 ? (p / 0.7) ** 1.8 : ((1 - p) / 0.3) ** 0.8));
      rect(g, tone, x, H - y - top, 1, 90);
      rect(g, lit, x, H - y - top, 1, p < 0.72 && p > 0.4 ? 2 : 1);
    }
  }
};

export const calmFar = (g, W, H) => {
  wrap(g, W, () => {
    hill(g, 40, H - 24, 170, 13, "#2a5c74");
    hill(g, 300, H - 24, 150, 9, "#2a5c74");
    hill(g, 150, H - 24, 120, 6, "#24526c");
  });
  sea(g, W, H, H - 24, ["#2c6478", "#6fb0b0", "#245a70"], "#4a8c98", 16, 5);
  for (let y = 0; y < 5; y++) rect(g, "#3f7c8c", 0, H - 31 + y * 2, W, 1);
};

export const calmMid = (g, W, H) => {
  sea(g, W, H, H - 28, ["#1f5068", "#3f8090", "#1a465e"], "#35728a", 14, 9);
};

export const sunriseFar = (g, W, H) => {
  humps(g, W, 200, H - 34, 52, 12, ["#ffe6b0", "#fff4d4"], 5);
  wrap(g, W, () => {
    hill(g, 10, H - 24, 170, 28, "#a8d0ac");
    hill(g, 350, H - 24, 150, 22, "#a8d0ac");
    hill(g, 110, H - 24, 180, 16, "#88bca8");
    lighthouse(g, 214, H - 26, ["#fff0d0", "#d8705c"], "#ffd878");
  });
  sea(g, W, H, H - 24, ["#74c0b8", "#f8f0b8", "#64b0b0"], "#c0e4c4", 34, 5);
};

export const sunriseMid = (g, W, H) => {
  sea(g, W, H, H - 30, ["#4aa6ac", "#b8ecd0", "#409aa4"], "#84d0c4", 38, 9);
};

const PUFFS = [[[12, 12, 10, 4], [25, 9, 11, 6], [40, 12, 12, 4]], [[10, 12, 8, 3], [24, 10, 12, 5], [42, 12, 10, 4]], [[16, 11, 12, 5], [34, 9, 12, 6], [46, 13, 8, 3]], [[14, 12, 12, 3], [30, 11, 14, 4], [46, 13, 8, 2]]];

export const cloudOf = (tones, flat) => (i) => plain(56, 20, (g) => {
  for (const [x, y, rx, ry] of PUFFS[i]) disc(g, tones[1], x + 2, y + 2, rx, ry);
  for (const [x, y, rx, ry] of PUFFS[i]) disc(g, tones[0], x, y, rx, ry - (flat ? 2 : 0));
  rect(g, tones[1], 6, 15, 44, 2);
});

export const crestArt = (T) => plain(64, 12, (g) => {
  const [deep, light, foam] = T;
  for (let x = 0; x < 64; x++) {
    const p = (x % 32) / 32;
    const y = Math.round(3 - 3 * (p < 0.66 ? (p / 0.66) ** 1.6 : ((1 - p) / 0.34) ** 0.9));
    rect(g, deep, x, y, 1, 12 - y);
    rect(g, light, x, y, 1, 2);
    if (p > 0.42 && p < 0.8) rect(g, foam, x, y, 1, p > 0.52 && p < 0.72 ? 2 : 1);
  }
  for (const x of [5, 37]) rect(g, light, x, 8, 9, 1);
});

export const SEAS = [
  ["#24606c", "#64b0a4", "#eef4d0"],
  ["#0e1a32", "#3f7898", "#d4f2fa"],
  ["#0f3048", "#3f8496", "#c8ecdc"],
  ["#1b7886", "#74d8c8", "#fffce4"],
];

export const moonArt = () => {
  const R = 30;
  const part = (r, col) => {
    const c = canvas(R * 2 + 1, R * 2 + 1);
    disc(c.getContext("2d"), col, R + 0.5, R + 0.5, r);
    return c;
  };
  const moon = part(19, "#d4dcc0");
  const g = moon.getContext("2d");
  disc(g, "#fbf6d8", R - 0.5, R - 0.5, 17.6);
  for (const [x, y, r] of [[-6, -5, 4], [7, 3, 5], [-4, 9, 3], [6, -10, 2.4]]) disc(g, "#e2e4c4", R + x, R + y, r);
  return [part(29, "#bfe4d8"), part(24, "#e8f4d8"), moon];
};
