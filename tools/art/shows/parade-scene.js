import { INK, rect, disc, wedge, line, inked, plain, hash, canvas } from "../core.js";
import { THEMES } from "../themes.js";
import { wrap } from "../scene.js";
import { humps } from "../worlds.js";

const T8 = 8;
const LINE = 192;
export const HAY = ["#e2a93a", "#ad7428", "#ffd873", "#7c4a22"];
export const RED = ["#b83a30", "#8c2a2e", "#d9594a", "#651f2a"];
export const WHITE = ["#efe2cc", "#c2ab9a", "#fffaf0"];
export const WOOD = ["#a86a40", "#7a4632", "#d29460", "#54303a"];
const SOFT = "#5e3a3c";
const beatPx = (b) => Math.round((10 + 3 * b) * T8);

export const GOLD = {
  ...THEMES[1],
  sky: ["#6c9fb4", "#9fbca8", "#dccb96", "#f4c47c"],
  sun: "#fff3c4", sunEdge: "#ffd27a", sunR: 19, sunDrop: 0.2,
  cloud: "#fbe9c6", cloudShade: "#e3c49a",
  far: "#d6a06a", mid: "#a2683e",
  leaf: ["#7a7a3a", "#a89c4a", "#dcc872"],
  top: ["#ffe9ac", "#efbc66", "#c78546", "#8f5538"],
  soil: ["#8c4c36", "#763b30", "#5a2b2c", "#a9654a"],
  stone: ["#c4a58c", "#94705e"],
  plank: ["#e6b07a", "#c98a4b", "#8e5a2c"],
  wall: ["#b83a30", "#8c2a2e", "#d9594a"], roof: ["#5a4a62", "#7a6880"],
  water: ["#3f7f94", "#7fbcc4", "#e6f8ff"], glow: "#ffe3a0", mote: ["#fff3c8", "#ffd873"],
};

export const SHADE = {
  ...GOLD,
  sky: ["#0f2240", "#122947", "#15304f", "#183755"],
  sunR: 3, sunDrop: 0,
  top: ["#9cc9cc", "#5f97aa", "#3d6c88", "#2c5272"],
  soil: ["#243c5c", "#1f3452", "#192a44", "#2e4a6c"],
  water: ["#1d4468", "#4a86a4", "#c8e8ee"], glow: "#9fd8e0", mote: ["transparent"],
};

export const HEAT = {
  ...GOLD,
  sky: ["#a8402f", "#d0602f", "#ea8a3c", "#ffbd62"],
  sun: "#fff0b8", sunEdge: "#ffc04e", sunR: 27, sunDrop: 0.16,
  cloud: "#f3a45a", cloudShade: "#d67a44",
  far: "#c8683a", mid: "#8a3f34",
  top: ["#ffe2a0", "#f3a856", "#c56e3c", "#8f4434"],
  soil: ["#7c3834", "#68292d", "#4c2028", "#9a4e40"],
  water: ["#8a4a3a", "#d08a58", "#ffe0b0"], glow: "#ffd080", mote: ["#ffd08a", "#ffb060"],
};

export const DUSK = {
  ...GOLD,
  sky: ["#2b2453", "#4c3670", "#84507e", "#d9826e"],
  sun: "#ffe2c0", sunEdge: "#f3a884", sunR: 15, sunDrop: 0.24,
  cloud: "#8a5c86", cloudShade: "#6d4877",
  far: "#5a4478", mid: "#352c56",
  leaf: ["#34505a", "#4c7468", "#86a884"],
  top: ["#dcdcae", "#98ac86", "#5f7e78", "#42586a"],
  soil: ["#443c62", "#383254", "#2a2642", "#554c78"],
  wall: ["#b83a30", "#8c2a2e", "#d9594a"], roof: ["#3a3560", "#56507e"],
  water: ["#34406e", "#6a7cb0", "#e6e8ff"], glow: "#ffd48a", mote: ["#ffdca0", "#ffb0a0"],
};

export function dirt(T, x, y, d, near) {
  const { top, soil } = T;
  if (d <= 3) return top[0];
  if (d <= 5) return top[1];
  const lip = 7 + (hash(Math.floor(x / 3) * 31) % 3);
  if (d < lip) return top[2];
  if (d === lip) return top[3];
  if (near) return soil[2];
  const row = Math.floor((y + Math.round(Math.sin(x / 23) * 2)) / 11);
  const cell = Math.floor((x + row * 17) / 34);
  const s = hash(cell * 131 + row * 977);
  const u = (((x + row * 17) % 34) + 34) % 34 - (s % 14);
  const v = (y + Math.round(Math.sin(x / 23) * 2)) - row * 11;
  const long = 7 + (s % 7);
  if (d > lip + 4 && s % 3 === 0 && u >= 0 && u < long && v >= 4 && v < 6) return v === 4 ? soil[3] : soil[2];
  return d < lip + 5 ? soil[0] : soil[1];
}

const FLOOR = [2768, 3560];

function deck(x, y, d, near) {
  if (d <= 3) return "#f2cc98";
  if (d <= 5) return "#c98a5a";
  if (d <= 7) return "#8a5238";
  if (near) return "#3a2230";
  if (d < 14) return x % 26 < 2 ? "#3a2230" : "#6a3c34";
  return d < 16 ? "#3a2230" : (x + Math.floor(d / 11) * 19) % 53 < 7 && d % 11 === 3 ? "#5c3a40" : "#4c2c38";
}

export function goldDirt(x, y, d, near) {
  return x >= FLOOR[0] && x < FLOOR[1] ? deck(x, y, d, near) : dirt(GOLD, x, y, d, near);
}

export function shadeDirt(x, y, d, near) {
  if (x < FLOOR[1]) return deck(x, y, d, near);
  if (x >= 505 * T8) return dirt(HEAT, x, y, d, near);
  const { top, soil } = SHADE;
  if (d <= 3) return top[0];
  if (d <= 5) return top[1];
  if (d <= 7) return top[2];
  return near ? soil[2] : d < 14 ? soil[0] : soil[1];
}

export function stubble(T) {
  return (g, x, y, h) => {
    if (h % 5 || (T === GOLD && x >= FLOOR[0])) return;
    const tall = 1 + (h % 3);
    rect(g, h % 2 ? T.top[2] : T.top[1], x, y - tall, 1, tall);
  };
}

function silo(g, x, base, h, tones) {
  rect(g, tones[0], x, base - h, 11, h);
  rect(g, tones[1], x + 8, base - h, 3, h);
  rect(g, tones[2], x, base - h, 2, h);
  disc(g, tones[3], x + 5.5, base - h, 6, 5);
  rect(g, tones[1], x, base - h, 11, 1);
}

function shed(g, x, base, w, h, wall, roof) {
  rect(g, wall[0], x, base - h, w, h);
  rect(g, wall[1], x + w - 6, base - h, 6, h);
  wedge(g, roof, x + w / 2, base - h - Math.round(w / 3), Math.round(w / 3), w + 6, Math.round(w / 3) + 1);
}

function puffTree(g, x, base, r, tones) {
  rect(g, tones[1], x - 1, base - r, 2, r);
  disc(g, tones[1], x, base - r - 2, r, r - 1);
  disc(g, tones[0], x - 1, base - r - 3, r - 2, r - 3);
}

export function goldFar(g, W, H) {
  humps(g, W, H, 66, 64, 15, ["#dcb27c", "#e8c48c"], 5);
  wrap(g, W, () => {
    for (const [x, r] of [[34, 6], [48, 8], [208, 7], [330, 6], [344, 9], [490, 7]]) puffTree(g, x, 70, r, ["#c79a66", "#b98a5c"]);
    silo(g, 118, 74, 32, ["#d08a62", "#bd7656", "#dc9c70", "#b06a50"]);
    silo(g, 132, 74, 25, ["#d08a62", "#bd7656", "#dc9c70", "#b06a50"]);
    shed(g, 146, 76, 40, 17, ["#c8745a", "#b4624e"], "#a05848");
    rect(g, "#e8c098", 262, 40, 7, 34);
    wedge(g, "#b06a50", 265.5, 22, 1, 9, 18);
    shed(g, 268, 76, 26, 13, ["#dcaa80", "#c8946c"], "#b06a50");
    shed(g, 424, 74, 20, 10, ["#dcaa80", "#c8946c"], "#b06a50");
  });
  humps(g, W, H, 84, 56, 9, ["#cd9660", "#dba86e"], 11);
  wrap(g, W, () => {
    for (let x = 6; x < W; x += 9) rect(g, "#c08850", x, 92 - Math.round(Math.sin(x / 40) * 3), 4, 1);
    for (let x = 0; x < W; x += 9) rect(g, "#c08850", x, 98 - Math.round(Math.sin(x / 40 + 1) * 2), 5, 1);
  });
}

function stook(g, x, base, tones, k = 1) {
  for (let i = 0; i < 16 * k; i++) {
    const half = Math.round((i < 6 * k ? 5 - i * 0.5 : 2 + (i - 6 * k) * 0.55) * k);
    rect(g, tones[0], x - half, base - 16 * k + i, half * 2, 1);
    rect(g, tones[1], x + Math.round(half * 0.3), base - 16 * k + i, Math.round(half * 0.7), 1);
  }
  rect(g, tones[2], x - Math.round(2 * k), base - Math.round(10 * k), Math.round(4 * k), 1);
}

export function goldMid(g, W, H) {
  humps(g, W, H, H - 40, 64, 10, ["#b57a48", "#c98c54"], 3);
  wrap(g, W, () => {
    for (const x of [30, 62, 94, 210, 242, 274, 340]) stook(g, x, H - 30 + ((x * 7) % 5), ["#c98f50", "#a87040", "#8a5638"]);
    for (let x = 120; x < 196; x += 14) {
      rect(g, "#d3a678", x, H - 50, 3, 18);
      rect(g, "#b98a64", x + 2, H - 50, 1, 18);
    }
    rect(g, "#d3a678", 118, H - 46, 78, 3);
    rect(g, "#d3a678", 118, H - 39, 78, 3);
  });
  humps(g, W, H, H - 26, 48, 6, ["#a2683e", "#b57a48"], 9);
  wrap(g, W, () => {
    for (let r = 0; r < 3; r++) for (let x = (r * 5) % 11; x < W; x += 11) rect(g, "#925a38", x, H - 20 + r * 7, 5, 1);
  });
}

export function shadeFar(g, W, H) {
  const bands = [[0, "#183755"], [26, "#1c4060"], [44, "#224b6c"], [58, "#2b5c7c"], [66, "#3a728e"], [72, "#2b5c7c"], [75, "#1c3e5c"], [84, "#193652"]];
  bands.forEach(([y, c]) => rect(g, c, 0, y, W, H - y));
}

export function shadeMid(g, W, H) {
  rect(g, "#193652", 0, H - 1, W, 1);
}

export function heatFar(g, W, H) {
  humps(g, W, H, 62, 72, 16, ["#dc7c42", "#ec9450"], 7);
  wrap(g, W, () => {
    for (const [x, r] of [[60, 7], [76, 9], [250, 8], [400, 7], [416, 10]]) puffTree(g, x, 66, r, ["#cc6c3e", "#bc5e3a"]);
    silo(g, 170, 70, 28, ["#c8643c", "#b4553a", "#d8743f", "#a84a36"]);
    shed(g, 184, 72, 36, 15, ["#c25c3a", "#ae4e38"], "#983f34");
  });
  humps(g, W, H, 84, 48, 9, ["#c4623a", "#d67444"], 13);
}

export function heatMid(g, W, H) {
  humps(g, W, H, H - 38, 52, 12, ["#a84f38", "#bf6040"], 5);
  wrap(g, W, () => {
    for (let i = 0; i < 14; i++) {
      const x = i * 27 + 8;
      const lean = ((i * 7) % 5) - 2;
      line(g, "#8a3f34", x, H - 24, x + lean, H - 44 + ((i * 5) % 6), 3);
      if (i % 4 !== 2) line(g, "#8a3f34", x, H - 38, x + 27, H - 38 + (((i * 3) % 5) - 2), 2);
    }
  });
  humps(g, W, H, H - 24, 44, 7, ["#8f4236", "#a65040"], 11);
}

function cottage(g, x, base, w, h, tones, k) {
  const [wall, dark, roof, lit] = tones;
  rect(g, wall, x, base - h, w, h);
  rect(g, dark, x + w - 5, base - h, 5, h);
  const high = Math.round(w * 0.55);
  wedge(g, roof, x + w / 2, base - h - high, 3, w + 8, high);
  rect(g, dark, x + w - 9, base - h - high + 2, 4, 9);
  for (let i = 0; i < Math.floor(w / 11); i++) rect(g, (i + k) % 3 ? lit : dark, x + 4 + i * 10, base - h + 5, 5, 6);
}

export function duskFar(g, W, H) {
  humps(g, W, H, 60, 64, 16, ["#6c5088", "#7c5e94"], 5);
  const t = ["#5a4478", "#4c396c", "#43305f", "#ffd48a"];
  wrap(g, W, () => {
    for (const [x, w, h] of [[20, 24, 16], [52, 30, 20], [92, 22, 14], [216, 26, 17], [250, 34, 22], [292, 24, 15], [404, 28, 18], [440, 24, 15]]) cottage(g, x, 82, w, h, t, x);
    rect(g, t[0], 152, 34, 14, 50);
    rect(g, t[1], 162, 34, 4, 50);
    wedge(g, t[2], 159, 8, 1, 18, 27);
    disc(g, "#ffe6b0", 158, 44, 4);
    rect(g, t[2], 158, 41, 1, 4);
    rect(g, t[2], 158, 44, 3, 1);
  });
  humps(g, W, H, 88, 48, 7, ["#4c3c6c", "#5c4a7c"], 13);
}

export function duskMid(g, W, H) {
  humps(g, W, H, H - 36, 40, 9, ["#40345f", "#4e4070"], 3);
  wrap(g, W, () => {
    for (let x = 4; x < 150; x += 12) {
      rect(g, "#6a5c86", x, H - 44, 4, 20);
      wedge(g, "#6a5c86", x + 2, H - 46, 1, 4, 3);
    }
    rect(g, "#6a5c86", 2, H - 39, 150, 2);
    rect(g, "#6a5c86", 2, H - 31, 150, 2);
    for (const [x, r] of [[190, 13], [214, 16], [300, 14], [326, 17], [352, 13]]) puffTree(g, x, H - 22, r, ["#3a3560", "#302b54"]);
  });
  humps(g, W, H, H - 22, 44, 6, ["#352c56", "#44386a"], 9);
}

function wheat(g, x0, x1, y, tones, tall = 9) {
  for (let x = x0; x < x1; x++) {
    const h = tall + Math.round(Math.sin(x / 17) * 1.2) + (hash(x >> 2) % 2);
    const k = x % 4;
    rect(g, k === 0 ? tones[1] : tones[0], x, y - h, 1, h);
    if (k === 1 || k === 2) rect(g, tones[2], x, y - h - 1, 1, 2);
  }
}

function pales(g, x0, x1, y, tones = WHITE, edge = SOFT) {
  const n = Math.round((x1 - x0) / 16);
  const c = inked(x1 - x0 + 6, 18, (q) => {
    rect(q, tones[0], 1, 5, x1 - x0 + 4, 3);
    rect(q, tones[1], 1, 7, x1 - x0 + 4, 1);
    rect(q, tones[0], 1, 11, x1 - x0 + 4, 3);
    rect(q, tones[1], 1, 13, x1 - x0 + 4, 1);
    for (let i = 0; i <= n; i++) {
      const x = 1 + Math.round((i * (x1 - x0)) / n);
      rect(q, tones[2], x, 2, 4, 16);
      rect(q, tones[1], x + 3, 2, 1, 16);
    }
  }, edge);
  g.drawImage(c, x0, y - 18);
}

function straw(g, x, y, w, h, seed = 0) {
  rect(g, HAY[0], x, y, w, h);
  for (let r = 0; r * 6 < h; r++) for (let k = 0; k * 11 < w; k++) {
    const s = hash(seed * 77 + r * 31 + k * 7);
    const px = x + k * 11 + (s % 6);
    const py = y + r * 6 + ((s >>> 3) % 4);
    const long = Math.min(x + w - px, 3 + ((s >>> 5) % 4));
    if (long > 0 && py < y + h) rect(g, s % 3 ? HAY[1] : HAY[2], px, py, long, 1);
  }
}

export function stackArt(w, h, seed) {
  return inked(w + 6, h + 4, (g) => {
    straw(g, 3, 3, w, h + 1, seed);
    rect(g, HAY[2], 3, 3, w, 3);
    rect(g, HAY[1], w - 1, 6, 4, h);
    for (let x = 3; x < w + 3; x += 3) {
      const s = hash(seed + x * 13);
      if (s % 3 === 0) rect(g, HAY[1], x, 6, 2, 2 + (s % 3));
    }
    for (let y = 9; y < h; y += 5) {
      const s = hash(seed * 3 + y);
      rect(g, HAY[0], 1 + (s % 2), y, 2, 1 + (s % 2));
      rect(g, HAY[1], w + 3, y + 2, 1 + (s % 2), 1);
    }
  });
}

function scarecrow(g, x, y) {
  g.drawImage(inked(36, 44, (q) => {
    rect(q, WOOD[0], 16, 12, 4, 32);
    rect(q, WOOD[0], 2, 18, 32, 3);
    rect(q, "#5b7fa6", 6, 16, 24, 7);
    rect(q, "#5b7fa6", 10, 16, 16, 17);
    rect(q, "#46648a", 22, 22, 4, 11);
    rect(q, "#d9594a", 10, 26, 5, 5);
    for (const [a, b] of [[2, 1], [31, -1]]) for (let i = 0; i < 4; i++) rect(q, HAY[2], a + (i % 2), 15 + i * 2, 3, 1 + (b > 0 ? 0 : 0));
    for (let i = 0; i < 5; i++) rect(q, HAY[0], 11 + i * 3, 33, 2, 3 + (i % 2));
    disc(q, "#ecc890", 18, 11, 6, 5.5);
    rect(q, INK, 15, 10, 2, 2);
    rect(q, INK, 20, 10, 2, 2);
    rect(q, "#8a5638", 15, 14, 6, 1);
    rect(q, "#8a5638", 10, 6, 16, 2);
    rect(q, "#a86a40", 13, 1, 10, 5);
    rect(q, "#d9594a", 13, 4, 10, 2);
  }, SOFT), x - 18, y - 43);
}

function coop(g, x, y) {
  g.drawImage(inked(74, 62, (q) => {
    for (const p of [8, 60]) rect(q, WOOD[1], p, 46, 5, 16);
    rect(q, RED[0], 5, 22, 64, 26);
    rect(q, RED[1], 61, 22, 8, 26);
    for (let i = 5; i < 61; i += 8) rect(q, RED[1], i, 22, 1, 26);
    rect(q, WHITE[0], 5, 22, 3, 26);
    rect(q, WHITE[1], 66, 22, 3, 26);
    rect(q, WHITE[0], 5, 45, 64, 3);
    wedge(q, WOOD[1], 37, 3, 16, 74, 20);
    wedge(q, WOOD[0], 35, 3, 14, 66, 17);
    for (let i = 0; i < 4; i++) rect(q, WOOD[1], 31 - i * 7, 6 + i * 4, 12 + i * 14, 1);
    for (const a of [15, 40]) {
      rect(q, WHITE[0], a - 2, 27, 16, 15);
      rect(q, "#4a2630", a, 29, 12, 13);
      rect(q, HAY[0], a, 39, 12, 3);
      rect(q, HAY[2], a, 39, 12, 1);
    }
    line(q, WOOD[2], 54, 46, 70, 60, 2);
  }, SOFT), x, y - 61);
}

function churn(g, x, y) {
  g.drawImage(inked(14, 20, (q) => {
    rect(q, "#b9bcc4", 2, 7, 10, 13);
    rect(q, "#8c909e", 9, 7, 3, 13);
    rect(q, "#eef0f2", 3, 8, 2, 11);
    rect(q, "#b9bcc4", 4, 4, 6, 3);
    rect(q, "#8c909e", 3, 2, 8, 2);
    rect(q, "#8c909e", 2, 12, 10, 1);
  }, SOFT), x, y - 19);
}

function ditch(g, x0, x1, y, T, H) {
  rect(g, T.soil[2], x0, y + 2, x1 - x0, H - y);
  rect(g, T.water[0], x0, y + 12, x1 - x0, H - y - 12);
  rect(g, T.water[1], x0, y + 12, x1 - x0, 1);
  for (let i = 0; i < 4; i++) rect(g, T.water[1], x0 + 3 + ((i * 11) % (x1 - x0 - 8)), y + 17 + i * 7, 6, 1);
  for (const x of [x0 + 2, x0 + 4, x1 - 5]) {
    rect(g, "#6f7a3c", x, y + 5 + (x % 3), 1, 8);
    rect(g, WOOD[1], x, y + 3 + (x % 3), 1, 3);
  }
}

function boards(g, x0, x1, y0, y1, tones, step = 9) {
  rect(g, tones[0], x0, y0, x1 - x0, y1 - y0);
  for (let x = x0 + step - 1; x < x1; x += step) {
    rect(g, tones[1], x, y0, 1, y1 - y0);
    if ((x - x0) % (step * 3) === step - 1) rect(g, tones[2], x + 1, y0, 1, y1 - y0);
  }
}

function barn(g, y) {
  const x0 = 327 * T8;
  const door = Math.round(346.75 * T8) - 8;
  const x1 = Math.round(441 * T8);
  const end = x1 + 40;
  boards(g, x0, door, 0, y, RED);
  for (let k = 0; k < 84; k++) g.clearRect(x0 - 10, 83 - k, Math.round(k * 0.9) + 8, 1);
  for (let k = 0; k < 84; k++) {
    rect(g, "#5a4a62", x0 - 2 + Math.round(k * 0.9), 83 - k, 14, 1);
    rect(g, "#7a6880", x0 - 2 + Math.round(k * 0.9), 83 - k, 3, 1);
  }
  rect(g, WHITE[0], x0, 88, 5, y - 88);
  rect(g, WHITE[1], x0 + 4, 88, 1, y - 88);
  rect(g, "#8c6a62", x0, y - 9, door - x0, 9);
  rect(g, "#a88478", x0, y - 9, door - x0, 2);
  for (let x = x0 + 10; x < door; x += 19) rect(g, "#6f4f50", x, y - 7, 1, 7);
  for (const wx of [x0 + 30, x0 + 88]) {
    g.drawImage(inked(34, 40, (q) => {
      rect(q, WHITE[0], 1, 1, 32, 38);
      rect(q, WHITE[1], 30, 1, 3, 38);
      rect(q, RED[1], 5, 5, 24, 30);
      line(q, WHITE[0], 5, 5, 27, 33, 3);
      line(q, WHITE[0], 27, 5, 5, 33, 3);
      rect(q, WHITE[0], 5, 18, 24, 3);
    }, RED[3]), wx, 122);
  }
  const wall = ["#6c3f3c", "#59313a", "#7a4a42"];
  boards(g, door, end, 0, y, wall, 11);
  rect(g, "#40232f", door, 0, end - door, 58);
  for (let x = door; x < x1; x += 46) {
    const s = hash(x);
    disc(g, "#8a5a34", x + 20 + (s % 12), 112, 24 + (s % 7), 24 + (s % 9));
    disc(g, "#a3703c", x + 17 + (s % 12), 114, 19 + (s % 7), 20 + (s % 9));
  }
  rect(g, "#40232f", door, 58, end - door, 14);
  rect(g, WOOD[1], door, 108, end - door, 9);
  rect(g, WOOD[0], door, 108, end - door, 3);
  rect(g, "#40232f", door, 117, end - door, 3);
  for (let x = door + 66; x < x1 - 30; x += 118) {
    rect(g, WOOD[1], x, 0, 11, y);
    rect(g, WOOD[0], x, 0, 4, y);
    for (let k = 0; k < 24; k++) {
      rect(g, WOOD[1], x - 24 + k, 117 + 24 - k, 4, 3);
      rect(g, WOOD[1], x + 7 + 24 - k, 117 + 24 - k, 4, 3);
    }
    const w = x + 47;
    if (w + 30 > x1) continue;
    rect(g, "#40232f", w - 2, 124, 30, 28);
    rect(g, "#f6c264", w, 126, 26, 24);
    rect(g, "#ffe09a", w, 126, 26, 7);
    rect(g, WOOD[0], w + 12, 126, 2, 24);
    rect(g, WOOD[0], w, 137, 26, 2);
    rect(g, WOOD[2], w - 3, 151, 32, 2);
  }
  rect(g, WHITE[0], door - 3, 100, 6, y - 100);
  rect(g, WHITE[1], door + 2, 100, 1, y - 100);
  rect(g, WOOD[3], door + 3, y - 13, x1 - door, 13);
  for (let x = door + 3; x < x1; x += 13) {
    rect(g, "#8a5238", x, y - 12, 12, 12);
    rect(g, "#9c6040", x, y - 12, 1, 12);
  }
  rect(g, "#c98a5a", door + 3, y - 14, x1 - door - 3, 3);
  rect(g, "#6a3c34", door + 3, y - 11, x1 - door - 3, 1);
  boards(g, x1 - 8, end + 16, 0, y - 76, RED);
  rect(g, WHITE[0], x1 - 8, y - 78, 70 - 16, 5);
  rect(g, WHITE[1], x1 - 8, y - 74, 70 - 16, 1);
  for (const x of [x1 - 6, end - 6]) {
    rect(g, WHITE[0], x, y - 76, 7, 76);
    rect(g, WHITE[1], x + 6, y - 76, 1, 76);
  }
  rect(g, "#2a1a2a", x1 + 1, y - 73, end - x1 - 7, 73);
  for (let k = 0; k < 84; k++) {
    g.clearRect(end + 26 - Math.round(k * 0.9), 83 - k, 100, 1);
    rect(g, "#4a4664", end + 14 - Math.round(k * 0.9), 83 - k, 14, 1);
  }
}

function cellar(g, x0, x1, y, H) {
  rect(g, "#3a2230", x0, y, x1 - x0, H - y);
  for (let k = 0; k < 5; k++) {
    const x = x0 + 3 + ((k * 9) % (x1 - x0 - 8));
    disc(g, k % 2 ? "#a8607a" : "#c4874a", x + 2, y + 22 + ((k * 5) % 9), 4, 3.4);
  }
  rect(g, "#5a3440", x0, y + 28, x1 - x0, H);
  for (let x = x0 + 2; x < x1 - 2; x += 6) rect(g, HAY[1], x, y + 27 + (x % 3), 4, 1);
}

function bush(g, x0, x1, y, tones = ["#224a64", "#3a6c84", "#1a3a54"]) {
  for (let x = x0; x < x1; x++) {
    const u = x / 7;
    const h = 8 + Math.round(Math.abs(Math.sin(u)) * 4);
    rect(g, tones[0], x, y - h, 1, h);
    rect(g, tones[1], x, y - h, 1, 2);
  }
  for (let x = x0 + 6; x < x1; x += 22) for (let k = 0; k < 4; k++) rect(g, tones[2], x + k, y - 5 + (k >> 1), 1, 3);
}

function root(g, x, y, w) {
  for (let i = 0; i < w; i++) {
    const h = Math.round(Math.sin((i / w) * Math.PI) * 9);
    rect(g, INK, x + i, y - h - 1, 1, h + 1);
    rect(g, "#3f5470", x + i, y - h, 1, h);
    rect(g, "#6d88a0", x + i, y - h, 1, 2);
  }
}

function toadstool(g, x, y, k) {
  g.drawImage(inked(12 + k * 2, 12 + k * 2, (q) => {
    rect(q, "#c9dcd8", 4 + k, 5 + k, 4, 7 + k);
    disc(q, "#7a5f9c", 6 + k, 5 + k, 5 + k, 4 + k);
    rect(q, "#b7a3d0", 3 + k, 3, 3, 1);
    rect(q, "#b7a3d0", 7 + k, 4 + k, 2, 1);
  }), x, y - 11 - k * 2);
}

function snoozer(g, x, y) {
  g.drawImage(inked(26, 14, (q) => {
    disc(q, "#5c5470", 14, 9, 10, 6);
    for (let i = 0; i < 9; i++) line(q, i % 2 ? "#8f86a4" : "#77708e", 8 + i * 2, 5 + (i % 2), 10 + i * 2, 1 + ((i * 3) % 3), 1);
    disc(q, "#c9b09c", 6, 10, 4.5, 3.5);
    rect(q, INK, 1, 9, 2, 2);
    rect(q, INK, 5, 9, 3, 1);
    rect(q, "#5c5470", 4, 12, 18, 2);
  }), x, y - 13);
}

function bales(g, L, y) {
  const steps = L.steps.filter((s) => s.kind === "bale").sort((a, b) => a.b - b.b);
  steps.forEach((s, i) => {
    const mid = Math.round((s.x + s.w / 2) * T8);
    const x = mid - (i % 2 ? 8 : 4);
    const top = Math.round(s.y * T8) + 9;
    rect(g, INK, x - 1, top, 14, y - top);
    straw(g, x, top, 12, y - top, i + 3);
    rect(g, HAY[1], x + 11, top, 1, y - top);
  });
}

function wagon(g, L, y) {
  const steps = L.steps.filter((s) => s.kind === "pumpkin").sort((a, b) => a.b - b.b);
  if (!steps.length) return;
  const x0 = Math.round((steps[0].x - 1) * T8);
  const x1 = Math.round((steps[steps.length - 1].x + 2) * T8);
  const mid = (x0 + x1) / 2;
  const heap = ["#a34e2c", "#c8662e", "#7c3a2c"];
  for (let x = x0 + 14; x < x1 - 14; x++) {
    const s = steps.reduce((a, q) => (Math.abs((q.x + 0.5) * T8 - x) < Math.abs((a.x + 0.5) * T8 - x) ? q : a));
    const top = Math.round(s.y * T8) + 7;
    if (top < y - 12) rect(g, heap[2], x, top, 1, y - 12 - top);
  }
  for (let row = 0; row < 4; row++) for (let x = x0 + 20 + row * 21; x < x1 - 20 - row * 21; x += 12) {
    const py = y - 16 - row * 8;
    disc(g, INK, x + 6, py, 6.5, 5);
    disc(g, (x + row) % 3 ? heap[0] : heap[1], x + 6, py, 5.5, 4);
    rect(g, heap[2], x + 5, py - 3, 1, 7);
  }
  rect(g, INK, x0 + 10, y - 14, x1 - x0 - 20, 9);
  rect(g, WOOD[0], x0 + 11, y - 13, x1 - x0 - 22, 7);
  rect(g, WOOD[2], x0 + 11, y - 13, x1 - x0 - 22, 2);
  for (let x = x0 + 24; x < x1 - 16; x += 24) rect(g, WOOD[1], x, y - 13, 3, 7);
  for (const cx of [x0 + 38, Math.round(mid), x1 - 38]) {
    disc(g, INK, cx, y - 7, 9, 9);
    disc(g, WHITE[0], cx, y - 7, 8, 8);
    disc(g, RED[1], cx, y - 7, 6, 6);
    rect(g, WHITE[0], cx - 6, y - 8, 12, 2);
    rect(g, WHITE[0], cx - 1, y - 13, 2, 12);
    disc(g, INK, cx, y - 7, 2, 2);
  }
}

function house(g, L, y) {
  const x0 = Math.round(655.5 * T8);
  const x1 = Math.round(670 * T8);
  const inner = Math.round(658.75 * T8);
  const top = y - 62;
  boards(g, x0, x1, top, y, ["#d8a878", "#c08e64", "#e8bc8c"], 12);
  rect(g, INK, x0 - 1, top, 1, 62);
  rect(g, INK, x1, top, 1, 62);
  rect(g, "#8ea68c", inner, top + 4, Math.round(665.5 * T8) - inner, 58);
  for (let x = inner + 6; x < 665 * T8; x += 10) rect(g, "#7f9880", x, top + 4, 3, 40);
  rect(g, "#c98a5a", inner, y - 16, Math.round(665.5 * T8) - inner, 16);
  rect(g, "#e2a874", inner, y - 16, Math.round(665.5 * T8) - inner, 2);
  for (let x = inner + 7; x < 665 * T8; x += 9) rect(g, "#b47850", x, y - 14, 1, 14);
  g.drawImage(inked(20, 18, (q) => {
    rect(q, HAY[0], 1, 1, 18, 16);
    rect(q, "#d8ecf0", 3, 3, 14, 12);
    rect(q, "#e88a3c", 5, 6, 4, 3);
    disc(q, "#ffffff", 12, 9, 3.4, 3);
    rect(q, INK, 9, 6, 1, 1);
  }), inner + 3, top + 12);
  rect(g, INK, inner + 27, top + 22, 20, 2);
  for (const [dx, c] of [[29, "#d9594a"], [35, WHITE[0]], [41, "#5b7fa6"]]) rect(g, c, inner + dx, top + 16, 4, 6);
  for (let k = 0; k < 40; k++) {
    const in0 = Math.round(k * 0.85);
    rect(g, INK, x0 - 14 + in0, top - k, x1 - x0 + 28 - in0 * 2, 1);
    rect(g, k % 7 < 5 ? "#9c3a36" : "#7c2a32", x0 - 13 + in0, top - k, x1 - x0 + 26 - in0 * 2, 1);
    if (k % 7 === 4) rect(g, "#c25646", x0 - 13 + in0, top - k, x1 - x0 + 26 - in0 * 2, 1);
  }
  rect(g, INK, x0 - 14, top, x1 - x0 + 28, 2);
}

const HOMES = [[700, 44, 44], [708, 54, 52], [717, 44, 40], [725, 52, 48], [734, 46, 42]];

function home(g, x, y, w, h, k) {
  g.drawImage(inked(w + 14, h + 34, (q) => {
    const roof = 26;
    rect(q, "#6f5c8a", 7, roof, w, h + 8);
    rect(q, "#574872", w - 1, roof, 8, h + 8);
    rect(q, "#8a76a0", 7, roof, 2, h + 8);
    wedge(q, "#43376a", w / 2 + 7, 3, k % 2 ? 4 : 20, w + 12, roof - 1);
    for (let i = 1; i < 4; i++) rect(q, "#54467c", 7 + w / 2 - i * 4, 3 + i * 6, i * 8, 1);
    rect(q, "#574872", w - 6, 1, 6, 12);
    for (const wx of [13, w - 8]) {
      rect(q, "#43376a", wx - 1, roof + 7, 11, 12);
      rect(q, "#ffd48a", wx, roof + 8, 9, 10);
      rect(q, "#43376a", wx + 4, roof + 8, 1, 10);
    }
    rect(q, "#43376a", w / 2 + 2, roof + 24, 10, h);
  }, "#2a2642"), x - 7, y - h - 26, w + 14, h + 34);
}

function streetlamp(g, x, y) {
  for (const [r, a] of [[22, 0.1], [14, 0.14]]) {
    g.globalAlpha = a;
    disc(g, "#ffd48a", x, y - 34, r);
  }
  g.globalAlpha = 1;
  g.drawImage(inked(14, 42, (q) => {
    rect(q, "#4c4670", 6, 12, 2, 30);
    rect(q, "#4c4670", 4, 38, 6, 4);
    rect(q, "#ffd48a", 3, 5, 8, 7);
    rect(q, "#fff2c8", 4, 6, 3, 4);
    wedge(q, "#4c4670", 7, 1, 2, 12, 4);
  }), x - 7, y - 41);
}

export function behind(g, L, { H }) {
  const y = LINE;
  const wheatTone = ["#b67a34", "#965c2c", "#dba24e"];
  const pen = Math.round(326.5 * T8);
  wheat(g, 0, 78 * 3 * T8 + 88, y, wheatTone);
  wheat(g, 318 * T8, pen, y, wheatTone);
  const low = 27 * T8;
  rect(g, "#7c4a34", 246 * T8, low + 4, 76 * T8, H - low);
  wheat(g, 246 * T8, 322 * T8, low + 6, ["#98602f", "#7c4a2c", "#bb8442"], 11);
  for (const [a, b] of [[20.9, 21.9], [28.9, 29.9], [36.9, 37.9], [44.9, 45.9], [64.9, 65.9], [76.9, 77.9]]) {
    const x0 = Math.round(10 + 3 * a) * T8;
    const x1 = Math.round(10 + 3 * b) * T8;
    g.clearRect(x0, y - 14, x1 - x0, 14);
    ditch(g, x0, x1, y, GOLD, H);
  }
  for (const [a, b] of [[116.9, 117.9], [124.9, 125.9]]) cellar(g, Math.round(10 + 3 * a) * T8, Math.round(10 + 3 * b) * T8, y, H);
  for (const [a, b] of [[180.9, 181.9], [188.9, 189.9]]) {
    const x0 = Math.round(10 + 3 * a) * T8;
    const x1 = Math.round(10 + 3 * b) * T8;
    ditch(g, x0, x1, y, HEAT, H);
  }
  const hot = ["#a04a30", "#84382c", "#cc6c3a"];
  wheat(g, 540 * T8, Math.round((10 + 3 * 180.9) * T8), y, hot);
  wheat(g, Math.round((10 + 3 * 181.9) * T8), Math.round((10 + 3 * 188.9) * T8), y, hot);
  wheat(g, Math.round((10 + 3 * 189.9) * T8), 655 * T8, y, hot);
  barn(g, y);
  bush(g, 447 * T8, 500 * T8, y);
  HOMES.forEach(([x, w, h], k) => home(g, x * T8, y, w, h, k));
  bush(g, 692 * T8, 744 * T8, y, ["#34505a", "#4c7468", "#2a4250"]);
  for (const [a, b, tone, dark] of [[51.6, 55.4, wheatTone[0], wheatTone[1]], [195.6, 199.5, hot[0], hot[1]], [225.4, 227.4, "#34505a", "#2a4250"]]) {
    const x0 = Math.round((10 + 3 * a) * T8);
    const x1 = Math.round((10 + 3 * b) * T8);
    rect(g, tone, x0, y, x1 - x0, 14);
    for (let x = x0; x < x1; x += 4) rect(g, dark, x, y, 1, 14);
  }
  rect(g, "#6a3c34", Math.round((10 + 3 * 131.6) * T8), y, Math.round(3.9 * 3 * T8), 14);
}

export function under(g, L, { H }) {
  const y = LINE;
  pales(g, 0, 7 * T8, y);
  pales(g, 11 * T8 + 4, 27 * T8, y);
  pales(g, 104 * T8, 116 * T8, y);
  scarecrow(g, 127 * T8, y);
  churn(g, 137 * T8, y);
  churn(g, 139 * T8, y);
  pales(g, 149 * T8, 157 * T8, y);
  coop(g, 176 * T8 + 2, y);
  pales(g, 233 * T8, 240 * T8, y);
  bales(g, L, y);
  wagon(g, L, y);
  house(g, L, y);
  root(g, 451 * T8, y, 40);
  root(g, 476 * T8, y, 52);
  toadstool(g, beatPx(149) - 7, y, 1);
  toadstool(g, 460 * T8 + 4, y, 0);
  toadstool(g, beatPx(157) - 8, y, 2);
  toadstool(g, 494 * T8, y, 0);
  snoozer(g, beatPx(145) - 13, y);
  snoozer(g, beatPx(153) - 13, y);
  for (const s of L.solids) {
    if (s.look !== "hay") continue;
    const w = Math.round(s.w * T8);
    const top = Math.round(s.y * T8);
    const h = Math.min(H, Math.round((s.y + s.h) * T8)) - top;
    const c = stackArt(w, h, Math.round(s.x));
    g.drawImage(c, 2, 2, w + 2, h + 1, Math.round(s.x * T8) - 1, top, w + 2, h + 1);
  }
  for (const s of L.solids) {
    if (s.look !== "rope") continue;
    const x0 = Math.round(s.x * T8);
    const x1 = Math.round((s.x + s.w) * T8);
    const top = Math.round(s.y * T8);
    rect(g, INK, x0 - 4, top - 1, x1 - x0 + 8, 4);
    rect(g, "#fff2d0", x0 - 4, top, x1 - x0 + 8, 2);
    for (const x of [x0 + 1, x1 - 4]) {
      rect(g, INK, x - 1, top + 3, 5, H);
      rect(g, WOOD[0], x, top + 3, 3, H);
      rect(g, WOOD[2], x, top + 3, 1, H);
    }
  }
  streetlamp(g, 698 * T8 + 4, y);
  streetlamp(g, 715 * T8, y);
}

export const hides = (L, s) => s.look === "hay" || s.look === "rope";

export function noSun() {
  return [0, 1, 2].map(() => canvas(3, 3));
}

export const noCloud = () => plain(56, 20, () => {});
