import { TILE, canvas, levelImage, sprite, theme as themeOf } from "./art.js";
import { V, g } from "./view.js";

let L = null;
const DEEP = 16;
let theme = 0;
let T = null;
let layer = null;
let sky = null;
let skyKey = "";
let far = null;
let mid = null;
let farFill = "#000000";
let midFill = "#000000";
let clouds = [];
let waters = [];

export const motes = { colors: ["#ffffff"], glow: "#ffffff" };

function hash(i) {
  let x = Math.imul((i | 0) + 977, 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

function footing(img) {
  const p = img.getContext("2d").getImageData(1, img.height - 1, 1, 1).data;
  return `rgb(${p[0]},${p[1]},${p[2]})`;
}

export function setScene(level) {
  L = level;
  layer = levelImage(L.index, L.players);
  if (T && theme === L.chapter) return;
  theme = L.chapter;
  T = themeOf(theme);
  motes.colors = T.mote;
  motes.glow = T.glow;
  far = sprite(`far:${theme}`);
  mid = sprite(`mid:${theme}`);
  farFill = footing(far);
  midFill = footing(mid);
  clouds = [0, 1, 2, 3].map((i) => sprite(`cloud:${theme}:${i}`));
  waters = [0, 1, 2, 3].map((i) => sprite(`water:${theme}:${i}`));
  skyKey = "";
}

export const loaded = () => !!layer && (!!layer.img || layer.failed);

function skyArt(w, h) {
  const c = canvas(w, h);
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
  const sy = Math.round(Math.min(h * 0.28, 60) + h * T.sunDrop);
  const R = Math.floor(sprite(`sun:${theme}:2`).width / 2);
  q.globalAlpha = 0.22;
  q.drawImage(sprite(`sun:${theme}:0`), sx - R, sy - R);
  q.globalAlpha = 0.35;
  q.drawImage(sprite(`sun:${theme}:1`), sx - R, sy - R);
  q.globalAlpha = 1;
  q.drawImage(sprite(`sun:${theme}:2`), sx - R, sy - R);
  return c;
}

function ensureSky() {
  const key = `${theme}|${V.S0}|${V.cw}|${V.ch}`;
  if (key === skyKey) return;
  skyKey = key;
  sky = skyArt(Math.ceil(V.cw / V.S0) + 1, Math.ceil(V.ch / V.S0) + 1);
}

function strip(img, offset, y, color) {
  const w = img.width;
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

export function drawBackdrop(now) {
  if (V.S0 * sky?.width < V.cw || skyKey === "" || !sky) skyKey = "";
  ensureSky();
  const S = V.S;
  g.drawImage(sky, 0, 0, sky.width * V.S0, sky.height * V.S0);
  const ground = L.spawn.y * TILE;
  const base = ground - Math.min(L.h * TILE - V.h, Math.max(0, ground - V.h * 0.6));
  const lift = Math.max(-40, Math.min(60, base - V.camY - V.h * 0.6));
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const span = V.w + c.width * 2;
    const x = ((((i * 97 + now * 0.004 * (1 + i * 0.3) - V.camX * 0.05) % span) + span) % span) - c.width;
    const y = 6 + ((i * 23) % 40) + lift * 0.1;
    g.drawImage(c, Math.round(x * S), Math.round(y * S), c.width * S, c.height * S);
  }
  strip(far, V.camX * 0.15, Math.round(V.h * 0.78 - far.height + lift * 0.25), farFill);
  strip(mid, V.camX * 0.35, Math.round(V.h * 0.9 - mid.height + lift * 0.45), midFill);
}

export function drawLayer() {
  const S = V.S;
  const img = layer && layer.img;
  if (!img) {
    if (!layer || !layer.failed) return;
    g.fillStyle = "#6f7891";
    for (const s of L.solids) if (s.team === undefined && s.flip === undefined) g.fillRect(Math.round(s.x * TILE * S) - V.px, Math.round(s.y * TILE * S) - V.py, s.w * TILE * S, s.h * TILE * S);
    return;
  }
  const sx = Math.max(0, Math.floor(V.camX));
  const sy = Math.max(0, Math.floor(V.camY));
  const sw = Math.min(img.width - sx, Math.ceil(V.w) + 2);
  const sh = Math.min(img.height - sy, Math.ceil(V.h) + 2);
  if (sw > 0 && sh > 0) g.drawImage(img, sx, sy, sw, sh, Math.round(sx * S) - V.px, Math.round(sy * S) - V.py, sw * S, sh * S);
  if (sw <= 0) return;
  const deep = Math.min(DEEP, img.height);
  for (let y = img.height; y < V.camY + V.h; y += deep) g.drawImage(img, sx, img.height - deep, sw, deep, Math.round(sx * S) - V.px, Math.round(y * S) - V.py, sw * S, Math.ceil(deep * S));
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
  g.fillStyle = T.water[0];
  if (end > top) g.fillRect(left, top, Math.round(to * S) - V.px - left, end - top);
  g.globalAlpha = 1;
  const strip = waters[Math.floor(now / 220) % 4];
  for (let x = x0 + Math.floor((from - x0) / 32) * 32; x < to; x += 32) {
    const sw = Math.min(32, x1 - x);
    if (sw > 0) g.drawImage(strip, 0, 0, sw, 4, Math.round(x * S) - V.px, Math.round(y * S) - V.py, sw * S, 4 * S);
  }
}

export function drawWater(now, tide) {
  for (const w of L.water) surface(w.x * TILE, (w.x + w.w) * TILE, w.y * TILE, 1e5, now);
  if (tide === null) return;
  const x0 = Math.min(0, Math.floor(V.camX / 32) * 32);
  surface(x0, Math.max(L.w * TILE, V.camX + V.w + 32), tide * TILE + Math.round(Math.sin(now / 420)), 1e5, now);
}
