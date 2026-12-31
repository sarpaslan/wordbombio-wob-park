import { INK, blob, hash, rect, wedge } from "../core.js";
import { muralArt, shroom } from "./temple-gear.js";
import { wrap } from "../scene.js";
import { humps } from "../worlds.js";
import { giantTree, haze, karst, pyramid, thicket, waterfall } from "../valley.js";

export const AIR = {
  dawn: {
    back: ["#8790b0", "#7a83a6", "#a59fb8", "#6d8a96", "#84a09c"],
    near: ["#6e84a0", "#617795", "#8894ac", "#527a84", "#6b9690"],
    falls: ["#f4e4dc", "#c4c2d0"],
    mist: ["#c9a5ac", "#9aa3b2"],
    pyramid: ["#a08fa6", "#8680a0", "#cfa8a4", "#5c8086", "#5a6484"],
    trees: ["#5a7a84", "#4d6d7c", "#6b8c90", "#4f8484", "#41707a", "#6aa090"],
    low: ["#44707a", "#5c8f88"],
    midBack: ["#456a72", "#3a5c68", "#56807e", "#3f7470", "#336264", "#589080"],
    midFront: ["#3a5058", "#2d414c", "#4c6a6a", "#2c605c", "#234e52", "#478a6c"],
    bush: ["#3a7a62", "#2a5c56", "#234e52"],
    head: ["#54757e", "#456470", "#6d9094", "#37525e"],
    floor: [["#355f62", "#47807a"], ["#23484c", "#35685e"]],
  },
  dusk: {
    back: ["#b8586a", "#a34e68", "#dc7c6c", "#94506a", "#c0685e"],
    near: ["#94486a", "#834064", "#bc6466", "#7a4466", "#a25a60"],
    falls: ["#ffd896", "#ec9c78"],
    mist: ["#f09a62", "#c8685e"],
    pyramid: ["#a85060", "#8c4460", "#d87c64", "#7c4460", "#5c3056"],
    trees: ["#7a4062", "#69385c", "#985066", "#6c4264", "#5a365a", "#985c5c"],
    low: ["#5f385c", "#885058"],
    midBack: ["#643a5a", "#543252", "#80485a", "#5a3c5a", "#4a3050", "#8c5a54"],
    midFront: ["#4a2c4a", "#3b2440", "#663c50", "#443050", "#362444", "#7a5450"],
    bush: ["#5c4450", "#443048", "#362444"],
    head: ["#744860", "#603c58", "#9c6062", "#4a2e4c"],
    floor: [["#4c3050", "#744a54"], ["#32203e", "#573a4a"]],
  },
};

function colossus(g, x, base, tones, k = 1) {
  const [stone, dark, light, deep] = tones;
  const at = (v) => Math.round(v * k);
  for (const side of [-1, 1]) {
    for (let i = 0; i < at(30); i++) {
      const u = i / at(30);
      const w = at(5 + 6 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.1)));
      const cx = x + side * (at(17) + Math.round(at(7) * Math.sin(u * 1.9)));
      rect(g, side < 0 ? stone : dark, cx - (w >> 1), base - at(42) + i, w, 1);
      if (side < 0) rect(g, light, cx - (w >> 1), base - at(42) + i, 1, 1);
    }
  }
  for (let y = 0; y < at(46); y++) {
    const u = y / at(46);
    const half = at(u < 0.3 ? 10 + 7 * Math.sin((u / 0.3) * (Math.PI / 2)) : u < 0.62 ? 17 - (u - 0.3) * 6 : 15);
    rect(g, stone, x - half, base - at(46) + y, half * 2, 1);
    rect(g, dark, x + Math.round(half * 0.45), base - at(46) + y, half - Math.round(half * 0.45), 1);
    rect(g, light, x - half, base - at(46) + y, Math.max(1, at(2)), 1);
  }
  for (const side of [-1, 1]) {
    rect(g, deep, x + side * at(8) - at(4), base - at(28), at(8), Math.max(1, at(2)));
    rect(g, side < 0 ? light : stone, x + side * at(8) - at(5), base - at(33), at(10), Math.max(1, at(2)));
  }
  blob(g, light, x - at(1), base - at(13), at(10), at(7));
  blob(g, stone, x + at(1), base - at(11), at(9), at(6));
  blob(g, deep, x, base - at(18), at(4), at(2));
  rect(g, deep, x, base - at(16), 1, at(6));
  rect(g, deep, x - at(6), base - at(10), at(12), 1);
}

export const far = (tone) => (g, W, H) => {
  const T = AIR[tone];
  wrap(g, W, (g) => {
    for (const [x, t, w, s] of [[30, 30, 44, 5], [96, 46, 28, 9], [250, 20, 40, 13], [292, 34, 28, 19], [456, 26, 48, 23]]) karst(g, x, t, w, H, T.back, s);
    waterfall(g, 252, 30, 6, 44, T.falls);
    waterfall(g, 464, 36, 7, 40, T.falls);
  });
  haze(g, W, 62, 14, H, T.mist[0]);
  wrap(g, W, (g) => {
    pyramid(g, 162, 92, T.pyramid, 1.36);
    karst(g, 356, 40, 34, H, T.near, 31);
    waterfall(g, 360, 50, 5, 34, T.falls);
    colossus(g, 400, 100, [T.near[0], T.near[1], T.near[2], T.trees[4]], 0.9);
  });
  haze(g, W, 82, 10, H, T.mist[1]);
  wrap(g, W, (g) => {
    for (const [x, h, s, k] of [[20, 44, 3, 0.55], [78, 36, 6, 0.46], [240, 46, 9, 0.6], [318, 40, 15, 0.5], [470, 48, 19, 0.6]]) giantTree(g, x, H, h, T.trees, s, k);
  });
  humps(g, W, H, 95, 34, 7, T.low, 5);
};

export const mid = (tone) => (g, W, H) => {
  const T = AIR[tone];
  wrap(g, W, (g) => {
    giantTree(g, 40, H, 62, T.midBack, 5, 0.84);
    giantTree(g, 186, H, 58, T.midBack, 11, 0.8);
    giantTree(g, 318, H, 64, T.midBack, 13, 0.86);
  });
  humps(g, W, H, H - 20, 40, 8, T.floor[0], 9);
  wrap(g, W, (g) => {
    colossus(g, 124, H - 3, T.head, 1.15);
    giantTree(g, 252, H, 72, T.midFront, 25, 1.02);
    giantTree(g, 380, H, 66, T.midFront, 21, 0.94);
    for (const [x, k] of [[92, 0.8], [160, 0.9], [212, 0.8], [300, 1], [344, 0.8]]) thicket(g, x, H - 5, k, T.bush);
  });
  humps(g, W, H, H - 9, 36, 6, T.floor[1], 17);
};

const X = (b) => Math.round((10 + 3 * b) * 8);
const STONES = {
  ruin: ["#3d5f70", "#345465", "#294456", "#4b7180"],
  hall: ["#2b4254", "#263b4c", "#1f303f", "#35505f"],
  deep: ["#1a2b49", "#172643", "#121e36", "#213557"],
  gold: ["#5a3b58", "#50334f", "#3e2741", "#6d4a62"],
};
const ROCK = "#141d2c";
const LIGHT = ["#fff0b4", "#ffd070", "#f0a04c"];
const LEAVES = ["#4a9348", "#316f48", "#8ec653"];

function masonry(g, x0, x1, y0, y1, tones, seed = 0) {
  const [base, side, joint, lit] = tones;
  rect(g, base, x0, y0, x1 - x0, y1 - y0);
  for (let y = Math.floor(y0 / 20) * 20; y < y1; y += 20) {
    const top = Math.max(y0, y);
    if (y >= y0) rect(g, joint, x0, y, x1 - x0, 1);
    const shift = (y / 20) % 2 ? 20 : 0;
    for (let x = Math.floor(x0 / 40) * 40 + shift; x < x1; x += 40) {
      if (x < x0) continue;
      rect(g, joint, x, top, 1, Math.min(20, y1 - top));
      const id = hash((x / 20) * 31 + (y / 20) * 7 + seed) % 9;
      if (id === 0) rect(g, side, x + 1, top + 1, Math.min(39, x1 - x - 1), Math.min(19, y1 - top - 1));
      if (id === 4 && x + 24 < x1 && y >= y0) rect(g, lit, x + 5, y + 4, 12, 1);
    }
  }
}

function ragged(g, x0, x1, base, height, tones, seed) {
  for (let x = x0; x < x1; x += 20) {
    const u = (x - x0) / (x1 - x0);
    const h = Math.round((height * Math.sin(Math.PI * (0.16 + 0.68 * u)) ** 0.7 - (hash(seed + x) % 20)) / 10) * 10;
    if (h < 12) continue;
    masonry(g, x, Math.min(x1, x + 20), base - h, base, tones, seed);
    rect(g, tones[3], x, base - h, Math.min(20, x1 - x), 2);
    if (hash(seed + x * 3) % 2) {
      const w = Math.min(20, x1 - x);
      rect(g, LEAVES[0], x, base - h, w, 3);
      rect(g, LEAVES[2], x + 2, base - h, Math.min(12, w - 2), 1);
      for (let q = 1; q < w - 1; q += 4) rect(g, LEAVES[1], x + q, base - h + 3, 2, 3 + (hash(x + q) % 9));
    }
  }
}

function ledge(g, x0, x1, y, tones) {
  rect(g, tones[2], x0, y + 10, x1 - x0, 3);
  rect(g, tones[0], x0, y, x1 - x0, 10);
  rect(g, tones[3], x0, y, x1 - x0, 2);
  for (let x = Math.ceil(x0 / 16) * 16; x < x1 - 8; x += 16) rect(g, tones[2], x + 3, y + 4, 9, 3);
  for (let x = Math.ceil(x0 / 48) * 48; x < x1 - 20; x += 48) {
    const w = 14 + (hash(x) % 14);
    rect(g, LEAVES[0], x, y - 2, w, 4);
    rect(g, LEAVES[2], x + 2, y - 2, w - 6, 1);
    for (let q = 1; q < w - 1; q += 4) rect(g, LEAVES[1], x + q, y + 2, 2, 3 + (hash(x + q) % 10));
  }
}

function pilaster(g, x, y0, y1, tones, w = 20) {
  rect(g, tones[2], x - 1, y0, w + 2, y1 - y0);
  rect(g, tones[0], x, y0, w, y1 - y0);
  rect(g, tones[3], x, y0, 3, y1 - y0);
  rect(g, tones[1], x + w - 5, y0, 5, y1 - y0);
  for (let y = y0 + 22; y < y1 - 8; y += 24) rect(g, tones[2], x, y, w, 2);
  rect(g, tones[3], x - 4, y0, w + 8, 5);
  rect(g, tones[2], x - 4, y0 + 5, w + 8, 2);
  rect(g, tones[3], x - 4, y1 - 8, w + 8, 8);
}

function limb(g, x0, x1, y, seed) {
  const n = x1 - x0;
  for (let x = 0; x < n; x++) {
    const h = Math.min(9 + Math.round(3 * Math.sin(x / 31 + seed) + 2 * Math.sin(x / 13)), 2 + Math.round(Math.min(x, n - 1 - x) / 2.5));
    const top = y + Math.round(4 * Math.sin(x / 47 + seed));
    rect(g, "#5c4a44", x0 + x, top, 1, h);
    rect(g, "#7c6654", x0 + x, top, 1, 2);
    rect(g, "#43353a", x0 + x, top + h - 3, 1, 3);
  }
  for (let x = x0 - 6; x < x1; x += 34) {
    const s = hash(x + seed);
    const top = y - 6 - (s % 7);
    blob(g, LEAVES[1], x + 16, top + 5, 25, 9);
    blob(g, LEAVES[0], x + 14, top + 3, 22, 7);
    rect(g, LEAVES[2], x + 3, top - 2, 14, 1);
    rect(g, LEAVES[2], x + 18, top + 1, 11, 1);
    if (s % 3) {
      const len = 10 + (s % 26);
      rect(g, LEAVES[1], x + 10, y + 8, 1, len);
      for (let q = 3; q < len; q += 5) rect(g, LEAVES[0], x + 8 + (q % 2) * 2, y + 8 + q, 3, 2);
    }
  }
}

export function viaduct(g, x0, x1, y, bottom, tones, top) {
  const [base, side, joint, lit] = tones;
  const deck = 18;
  rect(g, INK, x0, y, x1 - x0, deck + 2);
  masonry(g, x0 + 1, x1 - 1, y + 8, y + deck + 1, tones, 5);
  const piers = Math.max(1, Math.round((x1 - x0) / 96));
  const span = (x1 - x0) / piers;
  for (let i = 0; i <= piers; i++) {
    const w = i === 0 || i === piers ? 15 : 26;
    const x = Math.round(i === 0 ? x0 : i === piers ? x1 - w : x0 + i * span - w / 2);
    rect(g, INK, x, y + deck, w, bottom - y - deck);
    masonry(g, x + 1, x + w - 1, y + deck, bottom, tones, i);
    rect(g, lit, x + 1, y + deck, 2, bottom - y - deck);
    rect(g, side, x + w - 5, y + deck, 4, bottom - y - deck);
  }
  for (let i = 0; i < piers; i++) {
    const a = Math.round(x0 + i * span + (i ? 13 : 15));
    const b = Math.round(x0 + (i + 1) * span - (i === piers - 1 ? 15 : 13));
    for (let x = a; x < b; x++) {
      const u = (x + 0.5 - a) / (b - a) - 0.5;
      const h = Math.round(20 * (1 - Math.sqrt(Math.max(0, 1 - 4 * u * u))));
      rect(g, base, x, y + deck, 1, h + 3);
      rect(g, INK, x, y + deck + h + 3, 1, 1);
      rect(g, joint, x, y + deck + h + 1, 1, 1);
    }
  }
  for (let x = x0; x < x1; x++) for (let d = 1; d < 10; d++) rect(g, d === 1 || x === x0 || x === x1 - 1 ? INK : top(x, y, d), x, y + d - 1, 1, 1);
}

function window_(g, x, y, w, h) {
  rect(g, "#38203c", x - 3, y - 3, w + 6, h + 5);
  rect(g, LIGHT[2], x, y, w, h);
  rect(g, LIGHT[1], x, y, w, Math.round(h * 0.62));
  rect(g, LIGHT[0], x + 3, y + 3, w - 6, Math.round(h * 0.32));
  for (const k of [1, 2]) rect(g, "#38203c", x + Math.round((w * k) / 3) - 1, y, 2, h);
  rect(g, "#8a5a5c", x - 4, y + h + 1, w + 8, 3);
}

function trunk(g, x, y0, y1) {
  const w = 18;
  rect(g, "#33272e", x - 1, y0, w + 2, y1 - y0);
  rect(g, "#6f5648", x, y0, w, y1 - y0);
  rect(g, "#8c705a", x, y0, 4, y1 - y0);
  rect(g, "#57433c", x + w - 5, y0, 5, y1 - y0);
  rect(g, "#a88a6a", x - 1, y0, w + 2, 3);
  blob(g, "#33272e", x + 9, y0 + 15, 4, 6);
  for (const q of [28, 41]) if (y0 + q < y1 - 6) rect(g, "#57433c", x + 3, y0 + q, 9, 1);
  rect(g, LEAVES[0], x - 3, y1 - 5, 11, 5);
  rect(g, LEAVES[2], x - 2, y1 - 5, 7, 1);
}

function bearer(g, cx, y0, y1, tones) {
  const [base, side, joint, lit] = tones;
  const x = cx - 10;
  const h = y1 - y0;
  rect(g, joint, x - 1, y0, 22, h);
  rect(g, base, x, y0, 20, h);
  rect(g, side, x + 14, y0, 6, h);
  rect(g, lit, x, y0, 2, h);
  rect(g, joint, x, y0, 20, 2);
  for (const dx of [3, 12]) {
    rect(g, joint, x + dx, y0 + 7, 5, 3);
    rect(g, lit, x + dx - 1, y0 + 5, 7, 1);
  }
  blob(g, joint, cx, y0 + 13, 2, 1);
  rect(g, joint, cx - 5, y0 + 17, 11, 1);
  rect(g, lit, x - 3, y1 - 4, 26, 4);
  rect(g, joint, x - 3, y1 - 5, 26, 1);
}

function garland(g, x0, x1, y, sag) {
  for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / (x1 - x0);
    const at = Math.round(y + sag * 4 * u * (1 - u));
    rect(g, "#2c1c34", x, at - 1, 1, 4);
    rect(g, LEAVES[1], x, at, 1, 2);
    rect(g, LEAVES[0], x, at, 1, 1);
    if (x % 9 === 4) {
      rect(g, LEAVES[0], x - 1, at + 2, 3, 3 + (hash(x) % 4));
      rect(g, LEAVES[2], x - 1, at + 2, 1, 2);
    }
  }
}

const CROWNS = {
  dawn: [["#2c5f5a", "#3b7a66", "#28544f"], ["#244f4c", "#316a58", "#1f4543"]],
  dusk: [["#5a3050", "#8a4458", "#4c2a4a"], ["#472744", "#6c3850", "#3c2140"]],
};

function canopy(g, x0, x1, y, H, tones) {
  tones.forEach(([base, lit, low], row) => {
    const top = y + row * 26;
    rect(g, base, x0, top + 12, x1 - x0, H - top);
    for (let x = x0 - 10; x < x1 + 10; x += 34) {
      const s = hash(x + row * 7);
      const cx = Math.max(x0 + 24, Math.min(x1 - 24, x + (s % 13)));
      const cy = top + 8 + (s % 9);
      blob(g, low, cx + 3, cy + 5, 24, 13);
      blob(g, base, cx, cy + 2, 24, 13);
      blob(g, lit, cx - 5, cy - 3, 15, 6);
      blob(g, base, cx - 2, cy, 14, 6);
      rect(g, lit, cx - 14, cy + 4, 9, 1);
      rect(g, lit, cx + 4, cy + 1, 8, 1);
    }
  });
}

export function backstage(g, L, { H }) {
  const y = (up) => H - up * 8;
  const S = L.scene;
  for (const [b0, b1, up, tone] of S.canopy) canopy(g, X(b0), X(b1), y(up), H, CROWNS[tone]);
  for (const [b0, b1, up] of S.limbs) limb(g, X(b0), X(b1), y(up), Math.round(b0));

  for (const [b0, b1, up, h] of S.ruins) ragged(g, X(b0), X(b1), y(up), h * 8, STONES.ruin, Math.round(b0));

  for (const [b0, b1, up, top] of S.front) {
    masonry(g, X(b0), X(b1), y(top), y(up), STONES.ruin, 3);
    ledge(g, X(b0) - 4, X(b1) + 4, y(top) - 10, STONES.ruin);
  }
  for (const s of L.slams) {
    const over = s.kind === "temple/fist" && S.front.find(([b0, b1]) => s.x * 8 > X(b0) && s.x * 8 < X(b1));
    if (!over) continue;
    rect(g, STONES.ruin[2], s.x * 8 - 1, y(over[3]) + 3, 26, 13);
    rect(g, ROCK, s.x * 8 + 1, y(over[3]) + 3, 22, 11);
  }
  for (const [b, up, top] of S.posts) pilaster(g, X(b), y(top) + 3, y(up), STONES.ruin);

  for (const [b0, b1, low, top, kind] of S.halls) {
    const x0 = X(b0);
    const x1 = X(b1);
    rect(g, ROCK, x0, 0, x1 - x0, y(top));
    masonry(g, x0, x1, y(top), low ? y(low) : H, STONES[kind], 11);
    rect(g, "#0f1622", x0, y(top) - 3, x1 - x0, 3);
    for (let x = Math.ceil(x0 / 60) * 60; x < x1 - 30; x += 60) {
      const s = hash(x);
      wedge(g, ROCK, x + 14, y(top), 26 + (s % 12), 5, 9 + (s % 10));
    }
  }
  for (const [b, up, top, kind] of S.pillars) pilaster(g, X(b), y(top), y(up), STONES[kind], 24);
  for (const [b, up, w, h] of S.windows) window_(g, X(b), y(up), w * 8, h * 8);

  for (const [b0, b1, up, sag] of S.ropes) garland(g, X(b0), X(b1), y(up), sag);
  for (const [b, up, low, kind] of S.bearers) bearer(g, X(b), y(up), y(low), STONES[kind]);

  for (const [b, up, k, c] of S.shrooms) shroom(g, X(b), y(up), k, c, false);
  for (const [b, up, h] of S.trunks) trunk(g, X(b) - 9, y(up + h), y(up));
  for (const [b, up, w, h] of S.doors) {
    const x = X(b) - w * 4;
    const top = y(up) - h * 8;
    rect(g, "#1f1830", x - 6, top - 6, w * 8 + 12, h * 8 + 6);
    rect(g, "#6d4a62", x - 5, top - 5, w * 8 + 10, 3);
    rect(g, "#6d4a62", x - 5, top - 5, 3, h * 8 + 5);
    rect(g, LIGHT[2], x, top, w * 8, h * 8);
    rect(g, LIGHT[1], x + 4, top + 5, w * 8 - 8, h * 8 - 5);
    rect(g, LIGHT[0], x + 9, top + 12, w * 8 - 18, h * 8 - 12);
  }
  const [mb, mup] = S.mural;
  g.drawImage(muralArt(false), X(mb), y(mup));
  for (const [b, up] of S.torches) {
    const x = X(b);
    rect(g, INK, x - 5, y(up) - 1, 10, 6);
    rect(g, "#9a6238", x - 4, y(up), 8, 4);
    rect(g, "#efc27e", x - 4, y(up), 8, 1);
    rect(g, INK, x - 2, y(up) + 5, 4, 9);
    rect(g, "#643c30", x - 1, y(up) + 5, 2, 8);
  }
  for (const [b, up] of S.frogs) {
    rect(g, "#3e2741", X(b) - 15, y(up), 30, 7);
    rect(g, "#8a5a5c", X(b) - 15, y(up), 30, 2);
    for (const dx of [-11, 7]) rect(g, "#50334f", X(b) + dx, y(up) + 7, 4, 5);
  }
  const [gb, gup] = S.gate;
  const gx = X(gb);
  const gy = y(gup);
  for (const [dx, w] of [[-34, 18], [16, 18]]) pilaster(g, gx + dx, gy - 104, gy, STONES.gold, w);
  masonry(g, gx - 40, gx + 40, gy - 176, gy - 104, STONES.gold, 2);
  ledge(g, gx - 46, gx + 46, gy - 186, STONES.gold);
  rect(g, STONES.gold[2], gx - 40, gy - 107, 80, 3);
  rect(g, "#2c1c34", gx - 15, gy - 150, 30, 46);
}

export function bridges(g, L, { H }, top) {
  for (const s of L.solids) {
    const kind = L.scene.open.find(([b]) => Math.abs(X(b) - s.x * 8) < 12);
    if (!kind || kind[1] === "none") continue;
    viaduct(g, s.x * 8, (s.x + s.w) * 8, s.y * 8, H, kind[1] === "dusk" ? ["#6c5a78", "#594a68", "#3a2f4c", "#8a7690"] : ["#55788a", "#456678", "#2b4356", "#7199a6"], top);
  }
}

export const open = (L, s) => !!L.scene && L.scene.open.some(([b]) => Math.abs(X(b) - s.x * 8) < 12 && s.ground);
