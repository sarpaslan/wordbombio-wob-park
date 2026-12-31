import { TILE } from "./art.js";

const MAX_PIXELS = 2_400_000;
const coarse = window.matchMedia("(pointer: coarse)").matches;

export const canvas = document.getElementById("park");
export const g = canvas.getContext("2d", { alpha: false });
export const V = { cw: 1, ch: 1, ratio: 1, S: 4, S0: 4, padPx: 0, w: 1, h: 1, pad: 0, camX: 0, camY: 0, px: 0, py: 0, cut: true, portrait: false, goal: 4 };

let roomySince = 0;
let focusX = 0;
let focusY = 0;
let quake = 0;

export function resize(pad) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = Math.max(1, window.innerWidth);
  const cssH = Math.max(1, window.innerHeight);
  const budget = coarse ? MAX_PIXELS : MAX_PIXELS * 3.5;
  let k = 1;
  while (k < 4 && cssW * cssH * (dpr / k) * (dpr / k) > budget) k++;
  V.ratio = dpr / k;
  V.cw = Math.round(cssW * V.ratio);
  V.ch = Math.round(cssH * V.ratio);
  canvas.width = V.cw;
  canvas.height = V.ch;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  V.portrait = cssH > cssW;
  const across = V.portrait ? 12 : 26;
  V.S0 = Math.max(2, Math.floor(Math.min(V.cw / (across * TILE), V.ch / (13 * TILE))));
  const shown = getComputedStyle(pad).display !== "none";
  V.padPx = shown ? (cssH - pad.getBoundingClientRect().top + 6) * V.ratio : 0;
  V.goal = V.S0;
  scale(V.S0);
  g.imageSmoothingEnabled = false;
  V.cut = true;
}

function scale(next) {
  V.S = next;
  V.w = V.cw / next;
  V.h = V.ch / next;
  V.pad = V.padPx / next;
}

export function fresh() {
  V.goal = V.S0;
  roomySince = 0;
  scale(V.S0);
  V.cut = true;
}

export function shake(ms) {
  quake = Math.max(quake, ms);
}

export const eye = { x0: 0, x1: 0, y0: 0, y1: 0, n: 0, mine: false, mx: 0, my: 0, tight: false, calm: false, tx: 0, ty: 0 };

function fits(s, mx, my, avail) {
  return (eye.x1 - eye.x0 + mx) * TILE * s <= V.cw && (eye.y1 - eye.y0 + my) * TILE * s <= avail;
}

export function follow(L, dt, now) {
  const avail = Math.max(40, V.ch - V.padPx);
  let tx = eye.tx;
  let ty = eye.ty;
  if (eye.n) {
    const least = Math.max(2, Math.ceil(V.S0 / 2));
    let fit = V.S0;
    while (fit > least && !fits(fit, 10, 7, avail)) fit--;
    if (fit < V.goal) {
      V.goal = fit;
      roomySince = 0;
    } else if (fit > V.goal && fits(V.goal + 1, 16, 10, avail)) {
      if (!roomySince) roomySince = now;
      else if (now - roomySince > 1000) {
        V.goal++;
        roomySince = 0;
      }
    } else roomySince = 0;
    tx = (eye.x0 + eye.x1) / 2;
    ty = (eye.y0 + eye.y1) / 2 + 0.75;
  }
  if (V.cut) scale(V.goal);
  else if (V.S !== V.goal) {
    const k = 1 - Math.exp(-dt / (V.goal < V.S ? 150 : 260));
    const next = V.S + (V.goal - V.S) * k;
    scale(Math.abs(V.goal - next) < 0.004 ? V.goal : next);
  }
  const usable = Math.max(40, V.h - V.pad);
  const LW = L.w * TILE;
  const LH = L.h * TILE;
  let gx = tx * TILE;
  let gy = (ty - 1.5) * TILE;
  if (eye.mine) {
    const mx = eye.mx * TILE;
    const my = eye.my * TILE;
    const side = Math.min(5 * TILE, V.w * 0.3);
    gx = Math.max(mx - V.w / 2 + side, Math.min(mx + V.w / 2 - side, gx));
    const top = Math.min(4 * TILE, usable * 0.25);
    const bottom = Math.min(2 * TILE, usable * 0.15);
    gy = Math.min(my - 1.5 * TILE + usable * 0.55 - top, Math.max(my - usable * 0.45 + bottom, gy));
  }
  gx = LW <= V.w ? LW / 2 : Math.max(V.w / 2, Math.min(LW - V.w / 2, gx));
  gy = Math.min(LH - usable * 0.45, gy);
  if (V.cut) {
    focusX = gx;
    focusY = gy;
    V.cut = false;
  } else {
    focusX += (gx - focusX) * (1 - Math.exp(-dt / (eye.tight ? 70 : eye.calm ? 380 : 110)));
    focusY += (gy - focusY) * (1 - Math.exp(-dt / (eye.tight ? 80 : eye.calm ? 380 : 160)));
  }
  V.camX = LW <= V.w ? (LW - V.w) / 2 : Math.max(0, Math.min(LW - V.w, focusX - V.w / 2));
  V.camY = Math.min(LH - usable, focusY - usable * 0.55);
  V.px = Math.round(V.camX * V.S);
  V.py = Math.round(V.camY * V.S);
  if (quake > 0) {
    quake -= dt;
    V.py += Math.round(Math.sin(now / 18) * Math.min(1, quake / 120) * V.S);
  }
}

const RUN_WIDE = 14;
const RUN_HIGH = 15;

export function ride(L, x, y, at, dt, now) {
  if (V.cut) V.goal = Math.max(2, Math.min(V.S0, Math.floor(Math.min(V.cw / (RUN_WIDE * TILE), (V.ch - V.padPx) / (RUN_HIGH * TILE)))));
  if (V.S !== V.goal) scale(V.goal);
  const S = V.S;
  const usable = Math.max(40, V.h - V.pad);
  const far = Math.max(0, Math.round((L.w * TILE - V.w) * S));
  V.px = Math.max(0, Math.min(far, Math.round(x * TILE * S) - Math.round(at * V.w * S)));
  V.camX = V.px / S;
  const goal = Math.min(L.h * TILE - usable, y * TILE - usable * (V.portrait ? 0.64 : 0.57));
  if (V.cut) focusY = goal;
  else focusY += (goal - focusY) * (1 - Math.exp(-dt / 260));
  V.cut = false;
  V.camY = focusY;
  V.py = Math.round(focusY * S);
  if (quake > 0) {
    quake -= dt;
    V.py += Math.round(Math.sin(now / 18) * Math.min(1, quake / 120) * S);
  }
}

export function blit(img, ax, ay) {
  const S = V.S;
  const x = Math.round(ax * S) - V.px;
  const y = Math.round(ay * S) - V.py;
  const w = img.width * S;
  const h = img.height * S;
  if (x > V.cw || y > V.ch || x + w < 0 || y + h < 0) return;
  g.drawImage(img, x, y, w, h);
}

export function part(img, sx, sy, sw, sh, ax, ay) {
  const S = V.S;
  const x = Math.round(ax * S) - V.px;
  const y = Math.round(ay * S) - V.py;
  const w = sw * S;
  const h = sh * S;
  if (x > V.cw || y > V.ch || x + w < 0 || y + h < 0) return;
  g.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export function flipped(img, ax, ay) {
  const S = V.S;
  const x = Math.round(ax * S) - V.px;
  const y = Math.round(ay * S) - V.py;
  const w = img.width * S;
  if (x > V.cw || y > V.ch || x + w < 0 || y + img.height * S < 0) return;
  g.setTransform(-1, 0, 0, 1, x * 2 + w, 0);
  g.drawImage(img, x, y, w, img.height * S);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

export function spun(img, sx, sy, sw, sh, ax, ay, quarter, mirror) {
  const S = V.S;
  const x = Math.round(ax * S) - V.px;
  const y = Math.round(ay * S) - V.py;
  const w = sw * S;
  const h = sh * S;
  const r = Math.max(w, h);
  if (x > V.cw + r || y > V.ch + r || x + r < 0 || y + r < 0) return;
  const c = quarter === 0 ? 1 : quarter === 2 ? -1 : 0;
  const s = quarter === 1 ? 1 : quarter === 3 ? -1 : 0;
  const m = mirror ? -1 : 1;
  g.setTransform(c, s, -s * m, c * m, x + w / 2, y + h / 2);
  g.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

export function facing(img, ax, ay, left) {
  if (left) flipped(img, ax, ay);
  else blit(img, ax, ay);
}

export function slanted(img, ax, ay, rise) {
  const w = img.width;
  const n = Math.max(2, Math.round(w / 4));
  for (let i = 0; i < n; i++) {
    const a = Math.round((i * w) / n);
    const b = Math.round(((i + 1) * w) / n);
    part(img, a, 0, b - a, img.height, ax + a, ay + Math.round(((i + 0.5) / n - 0.5) * rise));
  }
}

export function fill(color, ax, ay, w, h) {
  const S = V.S;
  const x = Math.round(ax * S) - V.px;
  const y = Math.round(ay * S) - V.py;
  g.fillStyle = color;
  g.fillRect(x, y, Math.round((ax + w) * S) - V.px - x, Math.round((ay + h) * S) - V.py - y);
}

export function near(x, y) {
  const cx = (V.camX + V.w / 2) / TILE - x;
  const cy = (V.camY + V.h / 2) / TILE - y;
  return Math.max(0, Math.min(1, 1.15 - Math.sqrt(cx * cx + cy * cy) / 22));
}

export function seen(x, y, m) {
  const ax = x * TILE;
  const ay = y * TILE;
  const k = m * TILE;
  return ax > V.camX - k && ax < V.camX + V.w + k && ay > V.camY - k && ay < V.camY + V.h - V.pad + k;
}
