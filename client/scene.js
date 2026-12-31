import { CUT, TILE, canvas, levelImage, sprite, theme as themeOf } from "./art.js";
import { V, g } from "./view.js";

let L = null;
const DEEP = 16;
const NONE = { img: null, failed: true };
const PLAIN = 5;
const AGAIN = 2500;
const sets = new Map();
const backs = [];
let theme = 0;
let T = null;
let set = null;
let layer = null;
let askAt = Infinity;
let waters = [];
const tone = { water: "#000000" };

export const motes = { colors: ["#ffffff"], glow: "#ffffff" };
export const rush = { x: 0, beat: 0 };

function hash(i) {
  let x = Math.imul((i | 0) + 977, 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

function footing(img) {
  const p = img.getContext("2d").getImageData(1, img.height - 1, 1, 1).data;
  return `rgb(${p[0]},${p[1]},${p[2]})`;
}

function build(i) {
  const key = themeOf(i) ? i : PLAIN;
  let s = sets.get(key);
  if (s) return s;
  const far = sprite(`far:${key}`);
  const mid = sprite(`mid:${key}`);
  s = { theme: key, T: themeOf(key), far, mid, farFill: footing(far), midFill: footing(mid), crest: skyline(far), clouds: [0, 1, 2, 3].map((k) => sprite(`cloud:${key}:${k}`)), sky: null, skyKey: "" };
  sets.set(key, s);
  return s;
}

function wear(s) {
  if (set === s) return;
  set = s;
  T = s.T;
  theme = s.theme;
  motes.colors = T.mote;
  motes.glow = T.glow;
}

export function setScene(level, again) {
  L = level;
  if (again) sets.clear();
  layer = levelImage(L.index, L.players) || NONE;
  rush.x = 0;
  rush.beat = 0;
  backs.length = 0;
  for (const b of L.backs || []) {
    const s = build(b.theme);
    ensureSky(s);
    backs.push({ x: b.x, set: s });
  }
  const s = build(L.theme);
  backs.unshift({ x: -Infinity, set: s });
  for (const key of sets.keys()) if (!backs.some((b) => b.set.theme === key)) sets.delete(key);
  wear(s);
  tone.water = T.water[0];
  waters = [0, 1, 2, 3].map((i) => sprite(`water:${theme}:${i}`));
}

function turn() {
  const x = (V.camX + V.w / 2) / TILE;
  let s = backs[0].set;
  for (const b of backs) if (x >= b.x) s = b.set;
  wear(s);
}

export const loaded = () => !!layer && (!!layer.img || layer.failed);

function skyline(img) {
  const w = img.width;
  const c = canvas(w, img.height);
  const q = c.getContext("2d");
  q.drawImage(img, 0, 0);
  const px = q.getImageData(0, 0, w, img.height).data;
  const tops = [];
  for (let x = 0; x < w; x += 4) {
    let y = 0;
    while (y < img.height && px[(y * w + x) * 4 + 3] < 128) y++;
    tops.push(y);
  }
  return tops.sort((a, b) => a - b)[tops.length >> 1];
}

function skyArt(s, w, h) {
  const { T, theme, far, crest } = s;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const q = c.getContext("2d");
  const bands = T.sky;
  const step = Math.ceil(h / bands.length);
  const zone = Math.min(4, Math.floor(step / 2));
  for (let i = 0; i < bands.length; i++) {
    q.fillStyle = bands[i];
    q.fillRect(0, i * step, w, step + 1);
  }
  if (zone > 0) {
    for (let i = 1; i < bands.length; i++) {
      const tile = sprite(`blend:${theme}:${i}:${zone}`);
      for (let x = 0; x < w; x += 4) q.drawImage(tile, 0, 0, Math.min(4, w - x), zone * 2, x, i * step - zone, Math.min(4, w - x), zone * 2);
    }
  }
  if (T.stars) {
    for (let i = 0; i < Math.floor((w * h) / 900); i++) {
      const x = hash(i * 3) % w;
      const y = hash(i * 3 + 1) % Math.round(h * 0.7);
      q.fillStyle = i % 5 ? "#c9d2ff" : "#ffffff";
      q.fillRect(x, y, 1, 1);
      if (i % 11 === 0) {
        q.fillStyle = "#ffffff";
        q.fillRect(x - 1, y, 3, 1);
        q.fillRect(x, y - 1, 1, 3);
      }
    }
  }
  if (theme === 5) {
    q.drawImage(sprite("planet:0"), Math.round(w * 0.14), Math.round(h * 0.12));
    q.drawImage(sprite("planet:1"), Math.round(w * 0.47), Math.round(h * 0.07));
  }
  const sx = Math.round(w * 0.78);
  const sy = Math.round(Math.max(6, Math.min(Math.min(h * 0.28, 60) + h * T.sunDrop, h * 0.78 - far.height + crest - 10)));
  const R = Math.floor(sprite(`sun:${theme}:2`).width / 2);
  q.globalAlpha = 0.22;
  q.drawImage(sprite(`sun:${theme}:0`), sx - R, sy - R);
  q.globalAlpha = 0.35;
  q.drawImage(sprite(`sun:${theme}:1`), sx - R, sy - R);
  q.globalAlpha = 1;
  q.drawImage(sprite(`sun:${theme}:2`), sx - R, sy - R);
  return c;
}

function ensureSky(s) {
  const key = `${V.S0}|${V.cw}|${V.ch}`;
  if (key === s.skyKey) return;
  s.skyKey = key;
  s.sky = skyArt(s, Math.ceil(V.cw / V.S0) + 1, Math.ceil(V.ch / V.S0) + 1);
}

export function redoSky() {
  for (const s of sets.values()) s.skyKey = "";
}

function strip(img, offset, y, color) {
  const w = img.width;
  if (w < 2) return;
  const S = V.S;
  let x = -(((offset % w) + w) % w);
  const top = Math.round(y * S);
  while (x < V.w) {
    g.drawImage(img, Math.round(x * S), top, w * S, img.height * S);
    x += w;
  }
  const bottom = top + Math.floor(img.height * S);
  if (bottom < V.ch) {
    g.fillStyle = color;
    g.fillRect(0, bottom, V.cw, V.ch - bottom);
  }
}

function askAgain(now) {
  if (!layer.failed) askAt = Infinity;
  else if (askAt === Infinity) askAt = now + AGAIN;
  else if (now > askAt) {
    askAt = Infinity;
    layer = levelImage(L.index, L.players) || NONE;
  }
}

export function drawBackdrop(now) {
  askAgain(now);
  turn();
  ensureSky(set);
  const { sky, clouds, far, mid, farFill, midFill } = set;
  const S = V.S;
  const thump = rush.beat;
  g.drawImage(sky, 0, 0, sky.width * V.S0, sky.height * V.S0);
  const ground = L.spawn.y * TILE;
  const base = ground - Math.min(L.h * TILE - V.h, Math.max(0, ground - V.h * 0.6));
  const lift = Math.max(-40, Math.min(60, base - V.camY - V.h * 0.6));
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const span = V.w + c.width * 2;
    const x = ((((i * 97 + now * 0.004 * (1 + i * 0.3) - V.camX * 0.05 - rush.x * 0.03) % span) + span) % span) - c.width;
    const y = 6 + ((i * 23) % 40) + lift * 0.1;
    g.drawImage(c, Math.round(x * S), Math.round(y * S), c.width * S, c.height * S);
  }
  strip(far, V.camX * 0.15 + rush.x * 0.12, V.h * 0.78 - far.height + lift * 0.25, farFill);
  strip(mid, V.camX * 0.35 + rush.x, V.h * 0.9 - mid.height + lift * 0.45 - thump, midFill);
}

function slab(img, sx, sy, sw, sh, y, h) {
  const S = V.S;
  for (let i = Math.floor(sx / CUT); i < img.cuts.length && i * CUT < sx + sw; i++) {
    const from = Math.max(sx, i * CUT);
    const w = Math.min(sx + sw, (i + 1) * CUT) - from;
    g.drawImage(img.cuts[i], from - i * CUT, sy, w, sh, Math.round(from * S) - V.px, y, Math.round((from + w) * S) - Math.round(from * S), h);
  }
}

export function drawLayer() {
  const S = V.S;
  const img = layer && layer.img;
  if (!img) {
    if (!L) return;
    g.fillStyle = "#6f7891";
    for (const s of L.solids) if (s.team === undefined && s.flip === undefined) g.fillRect(Math.round(s.x * TILE * S) - V.px, Math.round(s.y * TILE * S) - V.py, s.w * TILE * S, s.h * TILE * S);
    return;
  }
  const sx = Math.max(0, Math.floor(V.camX));
  const sy = Math.max(0, Math.floor(V.camY));
  const sw = Math.min(img.width - sx, Math.ceil(V.w) + 2);
  const sh = Math.min(img.height - sy, Math.ceil(V.h) + 2);
  if (sw > 0 && sh > 0) slab(img, sx, sy, sw, sh, Math.round(sy * S) - V.py, sh * S);
  if (sw <= 0) return;
  const deep = L.rail ? 1 : Math.min(DEEP, img.height);
  const step = L.rail ? Math.ceil(V.h) : deep;
  for (let y = img.height; y < V.camY + V.h; y += step) slab(img, sx, img.height - deep, sw, deep, Math.round(y * S) - V.py, Math.ceil(step * S));
}

function surface(x0, x1, y, bottom, now) {
  const S = V.S;
  const from = Math.max(x0, V.camX);
  const to = Math.min(x1, V.camX + V.w + 1);
  if (to <= from) return;
  const top = Math.round((y + 3) * S) - V.py;
  if (top - 3 * S > V.ch) return;
  const left = Math.round(from * S) - V.px;
  const end = Math.min(V.ch, Math.round(bottom * S) - V.py);
  g.globalAlpha = 0.86;
  g.fillStyle = tone.water;
  if (end > top) g.fillRect(left, top, Math.round(to * S) - V.px - left, end - top);
  g.globalAlpha = 1;
  const strip = waters[Math.floor(now / 220) % 4];
  for (let x = x0 + Math.floor((from - x0) / 32) * 32; x < to; x += 32) {
    const sw = Math.min(32, x1 - x);
    if (sw > 0) g.drawImage(strip, 0, 0, sw, 4, Math.round(x * S) - V.px, Math.round(y * S) - V.py, sw * S, 4 * S);
  }
}

export function drawWater(now, tide) {
  for (const w of L.water) surface(w.x * TILE, (w.x + w.w) * TILE, w.y * TILE, w.y + w.h < L.h ? (w.y + w.h) * TILE : 1e5, now);
  if (tide === null) return;
  const x0 = Math.min(0, Math.floor(V.camX / 32) * 32);
  surface(x0, Math.max(L.w * TILE, V.camX + V.w + 32), tide * TILE + Math.round(Math.sin(now / 420)), 1e5, now);
}
