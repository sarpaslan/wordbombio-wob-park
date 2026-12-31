import { INK, canvas, disc, edge, hash, inked, line, mix, rect, silhouette, wedge } from "../core.js";
import { paper } from "./finale-kit.js";

export const X = (b) => Math.round((10 + 3 * b) * 8);
const beat = (x) => (x / 8 - 10) / 3;
const mod = (a, n) => ((a % n) + n) % n;
const SKIRT = 15;
const DARK = "#2a2038";
const POST = ["#46344e", "#5c4862", "#352840"];

const planks = (a, b, lit, w = 13) => (x, e) => (mod(x, w) === 0 ? b : e < 2 ? lit : mod(x, w * 3) < w ? mix(a, b, 0.35) : a);

const STYLES = {
  pave: { top: ["#ffe6b8", "#d8a470"], skirt: (x, e) => (e % 8 === 7 || mod(x + (e >> 3) * 9, 18) === 0 ? "#7a4a52" : "#a86a5c"), trim: "#ffcf6b" },
  meadow: { top: ["#e2f79c", "#93d65c"], skirt: (x, e) => (Math.abs(mod(x, 14) - 7) + 3 > e ? "#5cb85a" : "#3c8f50"), trim: "#ffd65a" },
  quay: { top: ["#ffe6b4", "#e0b070"], skirt: planks("#b87a50", "#7c4a3c", "#d89a64"), trim: "#5ab0c8" },
  vine: { top: ["#e6f79c", "#86c85a"], skirt: (x, e) => (e < 3 + Math.round(Math.sin(x / 4) * 1.4 + Math.sin(x / 9) * 1.6) ? "#5ca64a" : e % 8 === 7 || mod(x + (e >> 3) * 10, 20) === 0 ? "#76684a" : mod(x + (e >> 3) * 10, 20) === 1 ? "#d6c898" : "#b4a474"), trim: "#e8604c" },
  night: { top: ["#d4c4ff", "#8c78dc"], skirt: (x, e) => { const u = Math.abs(mod(x, 16) - 8); return u > 6 || e < 2 + Math.max(0, (u - 1) >> 1) ? "#6654b0" : "#30285e"; }, trim: "#ffcf6b" },
  peaks: { top: ["#ffffff", "#d4e8fb"], skirt: (x, e) => (e < 4 + Math.round(Math.abs(Math.sin(x / 6)) * 5) ? "#eaf4ff" : "#7ea8dc"), trim: "#e8506a" },
  fair: { top: ["#fff4c8", "#ffc53d"], skirt: (x, e) => (mod(x, 16) < 8 ? "#e8506a" : "#ffeac8"), trim: "#ffc53d" },
  works: { top: ["#ffdf9a", "#c87048"], skirt: (x, e) => (e < 5 ? (mod(x + e, 10) < 5 ? "#ffb52e" : "#3c2c48") : mod(x, 24) === 0 ? "#43345a" : (mod(x, 24) === 3 || mod(x, 24) === 21) && (e === 8 || e === 13) ? "#b8a4c4" : "#6a587e"), trim: "#c87048" },
  gold: { top: ["#fffbe0", "#ffe07a"], skirt: (x, e) => { const u = Math.abs(mod(x, 18) - 9) + Math.abs(e - 7); return u < 4 ? "#fff0b0" : u < 6 ? "#b8702a" : "#eba63a"; }, trim: "#fff0b0" },
  dark: { top: ["#9c8ac8", "#5c4c88"], skirt: planks("#3a3058", "#2a2244", "#463a68"), trim: "#5c4c88" },
  raw: { top: ["#eccb9c", "#c09466"], skirt: planks("#8c644c", "#664638", "#a47a58"), trim: "#664638" },
};

const ZONES = [
  [26.7, "grass"], [32.58, "pave"], [48.58, "meadow"], [64.58, "quay"], [80.58, "vine"], [96.58, "night"], [112.58, "peaks"], [128.58, "fair"], [147, "works"], [166, "dust"],
  [170.4, "meadow"], [173.2, "vine"], [176.5, "night"], [180.6, "peaks"], [184.5, "fair"], [189.02, "works"],
  [192.58, "dark"], [240.7, "gold"], [248.75, "meadow"], [256.15, "raw"], [999, "grass"],
];

export function zone(x) {
  const b = beat(x);
  for (const [to, name] of ZONES) if (b < to) return name;
  return "grass";
}

function soil(T, x, y, d, near, h) {
  const { top, soil: s, stone } = T;
  const fringe = 5 + (hash(x * 31) % 3);
  if (d <= 2) return top[0];
  if (d <= 4) return top[1];
  if (d < fringe) return top[2];
  if (d === fringe) return x % 3 === 0 ? top[3] : s[0];
  const sx = Math.floor(x / 11);
  const sy = Math.floor(y / 9);
  const q = hash(sx * 131 + sy * 977);
  const cx = sx * 11 + 3 + (q % 5);
  const cy = sy * 9 + 3 + ((q >> 3) % 3);
  if (q % 5 === 0 && d > fringe + 4 && x >= cx && x < cx + 3 && y >= cy && y < cy + 2) return y === cy ? stone[0] : stone[1];
  if (near) return s[2];
  if (h % 23 === 0) return s[3];
  if (h % 7 === 0) return s[2];
  return d < fringe + 3 ? s[0] : s[1];
}

function understage(x, y) {
  const u = mod(x, 36);
  if (u < 5) return u === 0 ? POST[1] : u === 4 ? POST[2] : POST[0];
  const v = mod(y, 40);
  if (v < 3) return v === 0 ? POST[0] : POST[2];
  const k = mod(x, 72) < 36 ? u : 36 - u;
  if (Math.abs(k - v) < 2) return POST[2];
  return DARK;
}

export const ground = (T) => (x, y, d, near, h) => {
  const name = zone(x);
  if (name === "grass" || name === "dust") return soil(T, x, y, d, near, h);
  const s = STYLES[name];
  if (d <= 3) return s.top[0];
  if (d === 4) return s.top[1];
  const e = d - 5;
  if (e < SKIRT) return e === SKIRT - 1 ? s.trim : s.skirt(x, e);
  if (e === SKIRT) return INK;
  return understage(x, y);
};

const RACKS = { meadow: ["#ffe2a0", "#d8a24c", "#8e5a2c"], quay: ["#ffe2a0", "#d8a24c", "#8e5a2c"], vine: ["#e6f79c", "#c49a5c", "#6e4a34"], fair: ["#fff4c8", "#e8506a", "#8c2c48"], gold: ["#fffbe0", "#e8a83c", "#96602a"] };
export function plank(x, y, d) {
  const t = RACKS[zone(x)] || RACKS.meadow;
  return d <= 2 ? t[0] : d >= 6 || mod(x, 12) === 0 ? t[2] : t[1];
}

export function hides(L, s) {
  const b = beat((s.x + s.w / 2) * 8);
  return s.ground && ((b > 48.6 && b < 60.4) || (b > 147 && b < 161.5));
}

function facade(g, y) {
  const x0 = X(26.9);
  const x1 = X(32.58);
  const w = x1 - x0;
  const top = y - 60;
  const wall = ["#8a4254", "#6c3148"];
  for (let i = 0; i < 46; i++) {
    const half = Math.round(Math.sqrt(1 - ((45 - i) / 46) ** 2) * 92);
    rect(g, "#4a6a86", x1 - half, top - 46 + i, half, 1);
    rect(g, "#6c90a8", x1 - half, top - 46 + i, Math.max(2, half >> 3), 1);
    for (const k of [0.62, 0.34]) rect(g, "#365270", x1 - Math.round(half * k), top - 46 + i, 2, 1);
  }
  rect(g, wall[0], x0, top, w, 60);
  for (let yy = top + 12; yy < y; yy += 7) rect(g, wall[1], x0, yy, w, 1);
  rect(g, "#e8b468", x0 - 4, top, w + 4, 9);
  rect(g, "#fff0c0", x0 - 4, top, w + 4, 1);
  rect(g, "#a87038", x0 - 4, top + 8, w + 4, 2);
  for (const x of [x0 + 2, x0 + 45, x0 + 88]) {
    rect(g, "#e2c4a4", x, top + 10, 10, 50);
    rect(g, "#fff0d8", x, top + 10, 2, 50);
    rect(g, "#b48e80", x + 8, top + 10, 2, 50);
    rect(g, "#fff0d8", x - 2, top + 10, 14, 4);
    rect(g, "#fff0d8", x - 2, y - 5, 14, 5);
  }
  for (const x of [x0 + 17, x0 + 60]) {
    disc(g, "#5a2840", x + 11, top + 26, 12, 10);
    rect(g, "#5a2840", x - 1, top + 26, 24, 26);
    disc(g, "#ffd98a", x + 11, top + 26, 9.5, 8);
    rect(g, "#ffd98a", x + 2, top + 26, 18, 24);
    rect(g, "#ffb45e", x + 2, top + 38, 18, 12);
    rect(g, "#5a2840", x + 10, top + 18, 2, 32);
    rect(g, "#5a2840", x + 2, top + 32, 18, 2);
  }
}

function column(g, x, y, w, base, kind) {
  const h = base - y;
  if (h < 3) return;
  if (kind === "stair") {
    rect(g, INK, x - 1, y, w + 2, h);
    rect(g, "#e2c4a4", x, y, w, h);
    rect(g, "#b48e80", x + w - 2, y, 2, h);
    rect(g, "#c83c50", x + 2, y, w - 5, h);
    rect(g, "#e8606a", x + 2, y, 1, h);
  } else if (kind === "hay") {
    for (let yy = base; yy > y; yy -= 9) {
      const t = Math.max(y, yy - 9);
      rect(g, INK, x - 1, t, w + 2, yy - t);
      rect(g, "#e8b84a", x, t, w, yy - t);
      rect(g, "#ffe08a", x, t + 1, w, 1);
      rect(g, "#b8802c", x + w - 2, t, 2, yy - t);
      for (const k of [3, w - 5]) rect(g, "#c8506a", x + k, t, 1, yy - t);
      rect(g, INK, x - 1, yy - 1, w + 2, 1);
    }
  } else if (kind === "slab") {
    rect(g, INK, x - 1, y, w + 2, h);
    rect(g, "#b4a474", x, y, w, h);
    rect(g, "#d6c898", x, y, 2, h);
    rect(g, "#8a7a54", x + w - 3, y, 3, h);
    for (let yy = base - 8; yy > y; yy -= 8) rect(g, "#76684a", x, yy, w, 1);
  } else if (kind === "podium") {
    rect(g, INK, x - 1, y, w + 2, h);
    for (let i = 0; i < w; i++) rect(g, i % 6 < 3 ? "#e8506a" : "#ffeac8", x + i, y, 1, h);
    rect(g, "#ffc53d", x, base - 3, w, 2);
  }
}

function clownBoard(g, cx, cy, base) {
  for (const x of [cx - 17, cx + 14]) {
    rect(g, INK, x - 1, cy + 10, 5, base - cy - 10);
    rect(g, "#d8a24c", x, cy + 10, 3, base - cy - 10);
    rect(g, "#ffe2a0", x, cy + 10, 1, base - cy - 10);
  }
  g.drawImage(inked(76, 70, (q) => {
    for (const [x, y] of [[12, 24], [10, 38], [18, 12], [64, 24], [66, 38], [58, 12]]) disc(q, "#ff9a3c", x, y, 10), disc(q, "#ffc26a", x - 3, y - 3, 4);
    disc(q, "#fff0dc", 38, 34, 26, 27);
    disc(q, "#ecd2bc", 52, 42, 10, 15);
    disc(q, "#fff0dc", 36, 34, 23, 25);
    for (const x of [27, 47]) {
      disc(q, "#7ac8e0", x, 24, 6, 9);
      disc(q, "#ffffff", x, 26, 4, 5);
      rect(q, INK, x - 1, 24, 3, 5);
      rect(q, "#ffffff", x - 1, 24, 1, 2);
    }
    disc(q, "#e8506a", 38, 48, 16, 9);
    disc(q, "#fff0dc", 38, 43, 15, 8);
    disc(q, "#7a2440", 38, 50, 9, 3);
    for (const x of [18, 56]) disc(q, "#ff9ab0", x + 1, 40, 4, 3);
    wedge(q, "#3fb0c4", 38, 0, 3, 18, 11);
    rect(q, "#ffc53d", 28, 9, 20, 3);
  }), cx - 38, cy - 38);
}

function planet(g, L, b0, b1, tones, H) {
  const x0 = X(b0);
  const x1 = X(b1);
  const list = L.solids.filter((s) => s.ground && s.x * 8 >= x0 - 2 && (s.x + s.w) * 8 <= x1 + 2);
  const tops = new Int32Array(x1 - x0).fill(H);
  for (const s of list) for (let x = Math.round(s.x * 8); x < Math.round((s.x + s.w) * 8); x++) if (x >= x0 && x < x1) tops[x - x0] = Math.round(s.y * 8);
  const w = x1 - x0;
  const mid = Math.max(...tops) + 4;
  const r = 58;
  const c = canvas(w + 2, r + 40);
  const q = c.getContext("2d");
  const oy = mid - 24;
  for (let x = 0; x < w; x++) {
    const u = (x + 0.5 - w / 2) / (w / 2);
    const low = mid + Math.round(r * Math.sqrt(Math.max(0, 1 - u * u)));
    const y = tops[x];
    rect(q, tones[0], x + 1, y - oy, 1, low - y);
    const cut = Math.round((low - y) * (0.62 - u * 0.3));
    rect(q, tones[1], x + 1, y - oy + cut, 1, Math.max(0, low - y - cut));
    rect(q, tones[2], x + 1, y - oy, 1, 3);
    rect(q, tones[3], x + 1, y - oy + 3, 1, 1);
  }
  for (const [dx, dy, a, b] of [[24, 18, 7, 4], [104, 16, 8, 5], [36, 38, 5, 3], [92, 40, 4, 3], [66, 52, 6, 3]]) {
    disc(q, tones[1], dx, mid - oy + dy, a, b);
    disc(q, tones[4], dx, mid - oy + dy + 1, a - 2, b - 1.4);
  }
  g.drawImage(edge(c), x0 - 1, oy);
}

export function behind(g, L, kit) {
  facade(g, Math.round((L.h - 6) * 8));
}

export function under(g, L, kit) {
  const floorOf = (b) => {
    const y = kit.floorAt(X(b));
    return y;
  };
  for (const s of L.steps) if (s.kind !== "spark") column(g, Math.round(s.x * 8), Math.round(s.y * 8) + 3, Math.round(s.w * 8), floorOf(s.b), s.kind);
  for (const t of L.tiles) clownBoard(g, Math.round(t.x * 8) + 8, Math.round(t.y * 8) + 8, floorOf(t.b));
  for (const s of L.solids) {
    if (!s.plank) continue;
    const x0 = Math.round(s.x * 8);
    const x1 = Math.round((s.x + s.w) * 8);
    const y = Math.round(s.y * 8) + 8;
    const t = RACKS[zone(x0)] || RACKS.meadow;
    for (const x of [x0 + 5, x1 - 8]) {
      const base = kit.floorAt(x);
      rect(g, INK, x - 1, y, 5, base - y);
      rect(g, t[1], x, y, 3, base - y);
      rect(g, t[0], x, y, 1, base - y);
    }
  }
  planet(g, L, 147.75, 153, ["#e88a74", "#c8646a", "#ffe6c0", "#ffb48c", "#a84e60"], kit.H);
  planet(g, L, 155.75, 161, ["#4fb0a8", "#35888e", "#e8ffd8", "#8adcb8", "#2a6c78"], kit.H);
}

const WW = 56;
const WH = 66;

function board(draw, base = "#c89a68") {
  return inked(WW, WH, (g) => {
    rect(g, base, 1, 1, WW - 2, WH - 2);
    draw(g);
    rect(g, "#fff0d2", 1, 1, WW - 2, 2);
    rect(g, "#fff0d2", 1, 1, 2, WH - 2);
    rect(g, "#8e6444", WW - 4, 3, 3, WH - 4);
    rect(g, "#c89a68", WW - 4, 1, 3, 2);
  });
}

const WALLS = {
  curtain: () => board((g) => {
    for (let x = 1; x < WW - 1; x++) rect(g, ["#e0485a", "#c83448", "#a82440", "#8a1c38", "#a82440", "#c83448"][(x >> 1) % 6], x, 1, 1, WH - 2);
    for (let x = 1; x < WW - 1; x++) rect(g, "#ffc53d", x, 14 + Math.round(Math.abs(Math.sin((x - 1) / 17.2)) * 8), 1, 4);
    for (let x = 3; x < WW - 4; x += 4) rect(g, "#ffe28c", x, WH - 9, 2, 8);
    rect(g, "#ffc53d", 1, WH - 12, WW - 2, 4);
  }),
  sea: () => board((g) => {
    rect(g, "#fbbd88", 1, 1, WW - 2, WH - 2);
    disc(g, "#ffe28c", 40, 14, 8);
    for (const [k, c, l] of [[0, "#7cc4dc", "#e6f8ff"], [1, "#5aa6c8", "#a6dcec"], [2, "#4690b8", "#8fd0e6"], [3, "#36789f", "#6cb8d4"], [4, "#2c668c", "#5aa6c8"]]) {
      const y = 26 + k * 9;
      rect(g, c, 1, y, WW - 2, WH);
      for (let x = (k % 2) * 8 - 2; x < WW + 6; x += 16) {
        disc(g, l, x, y, 8, 6);
        disc(g, c, x, y + 1, 6, 4.4);
        disc(g, l, x, y + 2, 3, 2);
      }
    }
    wedge(g, "#fff6e0", 18, 5, 1, 13, 11);
    rect(g, "#d8c8b8", 18, 6, 1, 10);
    rect(g, "#e8604c", 8, 17, 21, 3);
    rect(g, "#c83c48", 11, 20, 15, 2);
  }),
  jungle: () => board((g) => {
    rect(g, "#3f8a50", 1, 1, WW - 2, WH - 2);
    for (const [x, y, r] of [[6, 10, 10], [50, 12, 11], [4, 36, 9], [52, 40, 9]]) disc(g, "#5cae5c", x, y, r, r * 0.8), disc(g, "#8fd46a", x - 2, y - 3, r * 0.5, r * 0.3);
    rect(g, "#b4a474", 9, 6, 38, 59);
    rect(g, "#d6c898", 9, 6, 38, 3);
    rect(g, "#d6c898", 9, 6, 3, 59);
    rect(g, "#8a7a54", 41, 9, 6, 56);
    for (const x of [14, 31]) {
      rect(g, "#5c5038", x, 16, 12, 11);
      rect(g, "#ffe28c", x + 2, 18, 8, 7);
      rect(g, "#e8604c", x + 5, 19, 3, 6);
      rect(g, "#e8604c", x, 12, 12, 3);
    }
    wedge(g, "#d6c898", 28, 25, 4, 12, 8);
    rect(g, "#5c5038", 14, 36, 28, 29);
    for (let x = 15; x < 41; x += 7) rect(g, "#fff0c8", x, 36, 5, 5);
  }),
  moon: () => inked(66, WH, (g) => {
    rect(g, "#b98a5e", 28, 54, 9, 11);
    disc(g, "#c8b470", 33, 31, 30, 30);
    disc(g, "#f2e4a4", 31, 30, 27, 28);
    disc(g, "#fff8d4", 26, 24, 17, 17);
    disc(g, "#f2e4a4", 30, 28, 16, 16);
    for (const [x, y, r] of [[46, 13, 4], [12, 40, 4], [52, 40, 5]]) disc(g, "#dcca88", x, y, r);
    for (const x of [17, 35]) {
      line(g, "#6a5a88", x, 24, x + 4, 27, 2);
      line(g, "#6a5a88", x + 4, 27, x + 9, 24, 2);
    }
    for (const x of [12, 45]) disc(g, "#f0a890", x + 1, 34, 4, 2.4);
    disc(g, "#6a5a88", 31, 36, 3, 3);
  }),
  snow: () => inked(68, WH, (g) => {
    disc(g, "#a4c4ec", 34, 34, 31, 31);
    disc(g, "#dcecfc", 32, 32, 28, 28);
    disc(g, "#ffffff", 26, 26, 18, 18);
    for (const [x, y] of [[50, 24], [18, 48], [42, 50], [54, 40]]) disc(g, "#b8d2f2", x, y, 4, 2.4);
    rect(g, "#eaf4ff", 4, 60, 60, 5);
  }),
  hoop: () => inked(68, WH, (g) => {
    for (const x of [16, 48]) rect(g, "#a8661e", x, 54, 5, 11);
    for (let y = 0; y < WH; y++) for (let x = 0; x < 68; x++) {
      const dx = x + 0.5 - 34;
      const dy = y + 0.5 - 32;
      const d = Math.hypot(dx, dy);
      const t = mod(Math.atan2(dy, dx) / (Math.PI * 2), 1);
      if (d > 30.6) continue;
      if (d >= 24) rect(g, (t * 16) % 2 < 1 ? "#ffeac8" : d < 26 ? "#b83050" : "#e8506a", x, y, 1, 1);
      else rect(g, mod(t * 5 + d / 24, 1) < 0.5 ? "#ff9a4c" : "#ffd65a", x, y, 1, 1);
    }
  }),
  steel: () => board((g) => {
    for (let y = 1; y < WH - 1; y++) for (let x = 1; x < WW - 1; x++) {
      const r = y >> 3;
      rect(g, y % 8 === 0 || (x + r * 7) % 14 === 0 ? "#5e2c3c" : y % 8 === 1 ? "#d0785c" : "#a8503c", x, y, 1, 1);
    }
    rect(g, "#4a3c5c", 8, 12, 38, 53);
    rect(g, "#8674a0", 10, 14, 34, 51);
    rect(g, "#a892b8", 10, 14, 34, 2);
    rect(g, "#6a587e", 26, 14, 2, 51);
    for (let y = 22; y < 31; y++) for (let x = 10; x < 44; x++) rect(g, mod(x + y, 12) < 6 ? "#ffb52e" : "#3c2c48", x, y, 1, 1);
    disc(g, "#4a3c5c", 27, 42, 8);
    disc(g, "#e8604c", 27, 42, 6);
    rect(g, "#ffd0a0", 23, 38, 3, 2);
  }),
};

export function holeShape(g, color) {
  const p = (x, y, w, h) => rect(g, color, x, y, w, h);
  p(7, 13, 20, 13);
  p(9, 26, 5, 6);
  p(20, 26, 5, 6);
  p(18, 5, 14, 13);
  p(17, 2, 5, 8);
  p(28, 2, 5, 8);
  p(31, 10, 4, 6);
  p(3, 8, 4, 9);
  p(5, 13, 4, 4);
}

function hole() {
  return paper(39, 35, (g) => {
    const c = canvas(39, 35);
    const q = c.getContext("2d");
    q.translate(1, 1);
    holeShape(q, "#ffffff");
    q.setTransform(1, 0, 0, 1, 0, 0);
    const big = edge(edge(c, "#fff8e8"), "#e2c4a4");
    g.drawImage(big, 0, 0);
    const inner = canvas(39, 35);
    const r = inner.getContext("2d");
    r.translate(1, 1);
    holeShape(r, "#000000");
    g.globalCompositeOperation = "destination-out";
    g.drawImage(inner, 0, 0);
    g.globalCompositeOperation = "source-over";
  }, null);
}

function drape() {
  return canvasOf(64, 32, (g) => {
    for (let x = 0; x < 64; x++) {
      const k = Math.sin((x / 64) * Math.PI * 12) + 0.3 * Math.sin((x / 64) * Math.PI * 4);
      rect(g, k > 0.75 ? "#c23a50" : k > 0 ? "#a62a46" : k > -0.7 ? "#861e3c" : "#6a1734", x, 0, 1, 32);
    }
  });
}

function canvasOf(w, h, draw) {
  const c = canvas(w, h);
  draw(c.getContext("2d"));
  return c;
}

function valance() {
  return canvasOf(48, 20, (g) => {
    for (let x = 0; x < 48; x++) {
      const u = x / 48;
      const h = 9 + Math.round(Math.sin(u * Math.PI) * 6);
      const f = Math.sin(u * Math.PI * 8 + 0.6);
      rect(g, f > 0.5 ? "#c23a50" : f > -0.4 ? "#a62a46" : "#7c1c3a", x, 0, 1, h);
      rect(g, "#e8a83c", x, h - 1, 1, 2);
      rect(g, x % 2 ? "#ffdf8c" : "#c88428", x, h + 1, 1, 3);
    }
    rect(g, "#5e1430", 0, 0, 48, 1);
  });
}

function hem() {
  return canvasOf(48, 22, (g) => {
    rect(g, "#c88428", 0, 0, 48, 12);
    rect(g, "#ffdf8c", 0, 0, 48, 2);
    rect(g, "#e8a83c", 0, 2, 48, 7);
    for (let x = 0; x < 48; x += 12) {
      wedge(g, "#fff0b0", x + 6, 3, 1, 5, 3);
      wedge(g, "#fff0b0", x + 6, 6, 5, 1, 3);
    }
    for (let x = 0; x < 48; x += 3) rect(g, x % 2 ? "#ffdf8c" : "#e8a83c", x, 12, 2, 9 - (x % 6 ? 1 : 0));
  });
}

function giant() {
  return canvasOf(48, 48, (g) => {
    for (let x = 0; x < 48; x++) {
      const k = Math.sin((x / 48) * Math.PI * 6) + 0.35 * Math.sin((x / 48) * Math.PI * 4 + 1);
      rect(g, k > 0.9 ? "#d8465a" : k > 0.3 ? "#b83049" : k > -0.5 ? "#942241" : "#721838", x, 0, 1, 48);
    }
  });
}

const NIGHT = "#170f2a";
const RIM = "#6c539c";
const player = (draw, w = 32, h = 36) => {
  const c = canvas(w, h);
  draw(c.getContext("2d"));
  const out = canvas(w, h);
  const g = out.getContext("2d");
  g.drawImage(silhouette(edge(c, RIM), RIM), 0, 0);
  g.drawImage(c, 0, 1);
  g.drawImage(c, 0, 0);
  return out;
};
const cat = (g, x, y, r = 6) => {
  disc(g, NIGHT, x, y, r, r * 0.9);
  wedge(g, NIGHT, x - r + 2, y - r - 3, 1, 5, 6);
  wedge(g, NIGHT, x + r - 2, y - r - 3, 1, 5, 6);
};
const dog = (g, x, y, r = 6) => {
  disc(g, NIGHT, x, y, r, r * 0.9);
  rect(g, NIGHT, x - r - 3, y - 4, 4, 8);
  rect(g, NIGHT, x + r - 1, y - 4, 4, 8);
};
const torso = (g, x, y, w) => {
  disc(g, NIGHT, x, y + 6, w / 2, 7);
  rect(g, NIGHT, x - w / 2, y + 6, w, 30);
};

const BAND = {
  violin: [4, (f) => player((g) => {
    const up = f === 3;
    torso(g, 14, 15, 18);
    cat(g, 14, 11);
    if (up) {
      line(g, NIGHT, 6, 20, 3, 4, 3);
      line(g, NIGHT, 22, 20, 25, 4, 3);
      line(g, "#c89a68", 25, 4, 30, 1, 1);
      return;
    }
    disc(g, "#8a4a3c", 21, 19, 5, 3);
    line(g, "#8a4a3c", 24, 18, 30, 15, 2);
    const k = [0, 4, 8][f];
    line(g, "#e8c89c", 14 + k, 8 + k * 0.4, 24 + k * 0.6, 23 - k * 0.2, 1);
    line(g, NIGHT, 22, 27, 17 + k, 13 + k, 3);
  })],
  brass: [3, (f) => player((g) => {
    torso(g, 13, 16, 19);
    dog(g, 13, 10);
    if (f === 2) {
      line(g, NIGHT, 5, 20, 2, 4, 3);
      line(g, NIGHT, 21, 20, 24, 4, 3);
      return;
    }
    const y = f ? 2 : 18;
    line(g, "#e8a83c", 17, 14, 26, f ? 6 : 17, 2);
    for (let i = 0; i < 6; i++) rect(g, i < 2 ? "#ffdf8c" : "#e8a83c", 25 + i, y - i + (f ? 3 : 0), 1, 3 + i * 2);
    line(g, NIGHT, 21, 26, 22, f ? 11 : 18, 3);
  }, 34, 36)],
  bass: [3, (f) => player((g) => {
    torso(g, 12, 13, 18);
    cat(g, 12, 9);
    disc(g, "#8a4a3c", 24, 30, 8, 10);
    disc(g, "#8a4a3c", 24, 18, 6, 7);
    rect(g, "#5c2c30", 23, 2, 3, 20);
    disc(g, "#5c2c30", 24, 3, 3, 3);
    rect(g, "#5c2c30", 23, 20, 1, 12);
    const k = [0, 3, -3][f];
    line(g, "#e8c89c", 13 + k, 24, 33 + k * 0.6, 21, 1);
    line(g, NIGHT, 16, 20, 14 + k, 25, 3);
  }, 36, 36)],
  timp: [3, (f) => player((g) => {
    torso(g, 17, 14, 18);
    dog(g, 17, 8);
    disc(g, "#a85a3c", 17, 30, 14, 9);
    rect(g, "#ffdf8c", 3, 26, 28, 2);
    rect(g, "#fff4d8", 4, 25, 26, 1);
    for (const s of [-1, 1]) {
      const up = f === 2 || (f === 0) === (s < 0);
      line(g, NIGHT, 17 + s * 8, 19, 17 + s * 13, up ? 9 : 19, 3);
      line(g, "#c89a68", 17 + s * 13, up ? 9 : 19, 17 + s * 9, up ? 2 : 24, 1);
      disc(g, "#fff4d8", 17 + s * 9, up ? 2 : 24, 2);
    }
  }, 34, 36)],
  boss: [4, (f) => player((g) => {
    torso(g, 16, 14, 16);
    cat(g, 16, 9, 7);
    rect(g, NIGHT, 5, 31, 22, 6);
    const [ax, ay, bx, by] = [[4, 24, 28, 24], [3, 14, 24, 17], [2, 17, 31, 15], [6, 3, 26, 3]][f];
    line(g, NIGHT, 10, 20, ax, ay, 3);
    line(g, NIGHT, 21, 20, bx, by, 3);
    line(g, "#fff4d8", bx + 1, by, bx + (f === 1 ? -4 : 4), by - 6, 1);
  }, 38, 36)],
};

function lampArt(on) {
  return inked(11, 7, (g) => {
    disc(g, on ? "#ffdf8c" : "#a87038", 5.5, 6, 4.5, 4.5);
    rect(g, on ? "#fffbe0" : "#c8904c", 3, 2, 3, 2);
  });
}

function bulbArt(on) {
  return canvasOf(3, 3, (g) => {
    rect(g, on ? "#ffe28c" : "#a86038", 0, 0, 3, 3);
    if (on) rect(g, "#ffffff", 0, 0, 2, 2);
  });
}

function chandelier() {
  return paper(58, 26, (g) => {
    rect(g, "#e8a83c", 28, 0, 2, 14);
    for (let i = 0; i < 44; i++) rect(g, "#e8a83c", 7 + i, 14 + Math.round(Math.sin((i / 43) * Math.PI) * 6), 1, 3);
    disc(g, "#c88428", 29, 21, 4, 3);
    for (const x of [6, 17, 39, 50]) rect(g, "#fff4d8", x, 8, 3, 7), rect(g, "#ffb45e", x, 5, 3, 3);
  }, "#ffdf8c");
}

export function stage({ add, frames }) {
  for (const k of Object.keys(WALLS)) add(`finale/wall:${k}`, WALLS[k]);
  add("finale/hole", hole);
  add("finale/through", () => canvasOf(39, 35, (g) => {
    g.translate(1, 1);
    holeShape(g, "#ffffff");
  }));
  add("finale/drape", drape);
  add("finale/valance", valance);
  add("finale/hem", hem);
  add("finale/giant", giant);
  add("finale/chandelier", chandelier);
  for (const k of Object.keys(BAND)) frames(`finale/pit:${k}`, BAND[k][0], BAND[k][1]);
  frames("finale/lamp", 2, lampArt);
  frames("finale/bulb", 2, bulbArt);
}
