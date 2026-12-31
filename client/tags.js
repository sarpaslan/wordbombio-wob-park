import { COLORS, dogSheet } from "./sprites.js";
import { INK, TILE } from "./art.js";
import { BIG } from "./levels.js";
import { P, recOf } from "./picture.js";
import { V, canvas as view, g } from "./view.js";
import { floorY } from "./dogs.js";

const tags = new Map();
let height = 0;
let redone = false;

const SLOTS = [];
for (let i = 0; i < 16; i++) SLOTS.push({ x: 0, y: 0, w: 0, h: 0, t: null, side: 0, mine: false });
const names = [];
let nameCount = 0;
const mouse = { x: 0, y: 0, on: false };

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
const FACE = [3, 1, 12, 12];
const LONG = 18;
const RIGHT = /^\P{L}*[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/u;
const marks = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("en", { granularity: "grapheme" }) : null;

function short(name) {
  const all = marks ? Array.from(marks.segment(name), (m) => m.segment) : [...name];
  return all.length > LONG ? `${all.slice(0, LONG - 1).join("")}...` : name;
}

function notched(g, x, y, w, h, u) {
  g.fillRect(x + u, y, w - u * 2, h);
  g.fillRect(x, y + u, w, h - u * 2);
}

function render(t) {
  const u = Math.max(2, Math.round(height / 8));
  const H = u * 8;
  const av = u * 6;
  const font = Math.round(u * 4.4);
  const c = t.canvas;
  const g = c.getContext("2d");
  g.font = `700 ${font}px ${FONT}`;
  const name = short(t.name);
  const tw = Math.ceil(g.measureText(name).width);
  const w = u + av + u * 2 + tw + u * 3;
  c.width = w;
  c.height = H + u * 2;
  const col = COLORS[t.slot % COLORS.length];
  const plate = t.mine ? col : INK;
  g.fillStyle = t.mine ? INK : col;
  notched(g, 0, 0, w, H, u);
  const mid = Math.round(w / 2 / u) * u;
  g.fillRect(mid - u * 2, H, u * 4, u);
  g.fillRect(mid - u, H + u, u * 2, u);
  g.fillStyle = plate;
  notched(g, u, u, w - u * 2, H - u * 2, u);
  g.fillRect(mid - u, H - u, u * 2, u);
  g.fillRect(mid - u, H, u * 2, u);
  const ax = u;
  const ay = u;
  g.fillStyle = col;
  g.fillRect(ax, ay, av, av);
  if (t.img && t.img.complete && t.img.naturalWidth > 0) {
    const s = Math.max(av / t.img.naturalWidth, av / t.img.naturalHeight);
    const iw = t.img.naturalWidth * s;
    const ih = t.img.naturalHeight * s;
    g.save();
    g.beginPath();
    g.rect(ax, ay, av, av);
    g.clip();
    g.imageSmoothingEnabled = true;
    g.drawImage(t.img, ax + (av - iw) / 2, ay + (av - ih) / 2, iw, ih);
    g.restore();
  } else {
    const k = Math.max(1, Math.floor(av / FACE[2]));
    const fw = FACE[2] * k;
    const fh = FACE[3] * k;
    g.imageSmoothingEnabled = false;
    g.drawImage(dogSheet(col).canvas, FACE[0], FACE[1], FACE[2], FACE[3], ax + Math.round((av - fw) / 2), ay + Math.round((av - fh) / 2), fw, fh);
  }
  g.fillStyle = plate;
  g.fillRect(ax, ay, u, u);
  g.fillRect(ax + av - u, ay, u, u);
  g.fillRect(ax, ay + av - u, u, u);
  g.fillRect(ax + av - u, ay + av - u, u, u);
  g.font = `700 ${font}px ${FONT}`;
  g.textBaseline = "middle";
  g.textAlign = "left";
  g.direction = RIGHT.test(name) ? "rtl" : "ltr";
  g.fillStyle = t.mine ? INK : "#ffffff";
  g.fillText(name, ax + av + u * 2, H / 2 + Math.round(u / 3));
  t.w = w;
  t.h = H;
  t.dirty = false;
}

export function setTagHeight(h) {
  const next = Math.max(14, Math.round(h));
  if (next === height) return;
  height = next;
  for (const t of tags.values()) t.dirty = true;
}

export function redoTags() {
  for (const t of tags.values()) {
    t.canvas = document.createElement("canvas");
    t.dirty = true;
  }
}

export function tagFor(sid, slot, mine) {
  let t = tags.get(sid);
  if (!t) {
    t = { sid, name: "", slot, mine, img: null, asked: -1e9, canvas: document.createElement("canvas"), w: 0, h: 0, dirty: true };
    tags.set(sid, t);
  }
  const wb = window.wb;
  const name = (wb.player && wb.player(sid)?.name) || "Pup";
  if (name !== t.name || slot !== t.slot || mine !== t.mine) {
    t.name = name;
    t.slot = slot;
    t.mine = mine;
    t.dirty = true;
  }
  const now = performance.now();
  if (!t.img && now - t.asked > 6000 && typeof wb.avatar === "function") {
    t.asked = now;
    Promise.resolve(wb.avatar(sid))
      .then((url) => {
        if (!url) return;
        const img = new Image();
        img.onload = () => {
          t.img = img;
          t.dirty = true;
        };
        img.src = url;
      })
      .catch(() => {});
  }
  if (t.dirty && height > 0 && !(t.w && redone)) {
    render(t);
    redone = true;
  }
  return t;
}

export function forget(keep) {
  for (const sid of tags.keys()) if (!keep.has(sid)) tags.delete(sid);
}

export function clearNames() {
  nameCount = 0;
}

export function nameSpot(sid, x, y, w, h) {
  let n = names[nameCount];
  if (!n) {
    n = { sid: "", x: 0, y: 0, w: 0, h: 0 };
    names[nameCount] = n;
  }
  n.sid = sid;
  n.x = x;
  n.y = y;
  n.w = w;
  n.h = h;
  nameCount++;
}

function overGhost(x, y, w, h) {
  const u = TILE * V.S;
  for (const r of P.ghosts) {
    if (!r || r.f.g === BIG) continue;
    const gx = r.x * u - V.px;
    const gy = r.y * u - V.py;
    if (gx > x - u && gx < x + w + u && gy > y - u && gy < y + h + u) return true;
  }
  return false;
}

function thin(n) {
  let edge = Infinity;
  let last = Infinity;
  for (let k = 0; k < n; k++) {
    let s = null;
    for (let i = 0; i < n; i++) {
      const mid = SLOTS[i].x + SLOTS[i].t.w / 2;
      if (mid < last && (!s || mid > s.x + s.t.w / 2)) s = SLOTS[i];
    }
    if (!s) return;
    last = s.x + s.t.w / 2;
    if (s.x + s.w < edge && s.x > 0) edge = s.x - 2;
    else if (!s.mine) s.w = 0;
  }
}

function drawTag(s) {
  const t = s.t;
  const x = Math.max(2, Math.min(V.cw - s.w - 2, s.x));
  const y = Math.max(2, s.y);
  nameSpot(t.sid, x, y, t.w, t.h);
  g.globalAlpha = overGhost(x, y, t.w, t.h) ? 0.3 : 1;
  if (s.side === 0) g.drawImage(t.canvas, x, y);
  else g.drawImage(t.canvas, 0, 0, t.w, t.h, x, y, t.w, t.h);
  g.globalAlpha = 1;
}

function depthOf(r) {
  let d = 0;
  let p = recOf(r.parent);
  while (p && p.kind === "dog" && d < 10) {
    d++;
    p = recOf(p.parent);
  }
  return d;
}

export function drawTags(on, running, tight) {
  redone = false;
  const S = V.S;
  let n = 0;
  for (const r of P.dogs) {
    if (!r || (r.gone && !r.dead) || (!on && !r.dead) || r.f.in || !r.owner || n >= SLOTS.length) continue;
    const t = tagFor(r.owner, r.f.c, r.mine);
    if (!t.w || (running && Math.abs((r.x * TILE - V.camX) / V.w - 0.5) > 0.5)) continue;
    const still = r.dead;
    let rider = false;
    if (!still) for (const o of P.dogs) if (o && o.parent === r.id && !o.f.in) rider = true;
    const s = SLOTS[n++];
    s.t = t;
    s.mine = r.mine;
    s.w = t.w;
    s.h = t.h;
    const headX = Math.round(r.x * TILE * S) - V.px;
    const headY = Math.round(((still ? floorY(r.y) : r.y) - (r.up ? 0 : r.tall)) * TILE * S) - V.py;
    if (rider) {
      const side = depthOf(r) % 2 === 0 ? -1 : 1;
      s.side = side;
      s.x = side < 0 ? headX - Math.round(r.half * TILE * S) - t.w - 4 * S : headX + Math.round(r.half * TILE * S) + 4 * S;
      s.y = headY + Math.round((r.tall * TILE * S - t.h) / 2);
    } else {
      s.side = 0;
      s.x = headX - Math.round(t.w / 2);
      s.y = headY - t.h - Math.round(t.h * 0.3) - 3 * S - (still ? 0 : (r.lift + (r.f.br ? 8 : 0)) * S);
    }
  }
  if (tight) thin(n);
  for (let i = 1; i < n && !tight; i++) {
    const a = SLOTS[i];
    if (a.side !== 0) continue;
    for (let j = 0; j < i; j++) {
      const b = SLOTS[j];
      if (b.side !== 0) continue;
      if (a.x < b.x + b.w + 2 && a.x + a.w > b.x - 2 && a.y < b.y + b.h && a.y + a.h > b.y) {
        a.y = b.y - a.h - Math.round(a.h * 0.35);
        j = -1;
      }
    }
  }
  for (let i = 0; i < n; i++) if (!SLOTS[i].mine && SLOTS[i].w) drawTag(SLOTS[i]);
  for (let i = 0; i < n; i++) if (SLOTS[i].mine) drawTag(SLOTS[i]);
}

export function bubbleSpot(sid, on) {
  const r = P.dogs.find((o) => o && o.owner === sid && (!o.gone || o.dead));
  if (!r) return null;
  const tag = on && !r.f.in ? tags.get(sid) : null;
  const ridden = P.dogs.some((o) => o && o.parent === r.id && !o.f.in);
  const top = ((r.dead ? floorY(r.y) : r.y) - (r.up ? 0 : r.tall)) * TILE * V.S - V.py - r.lift * V.S;
  const gap = tag && !ridden ? tag.h * 1.3 + 3 * V.S : V.S;
  return { x: (r.x * TILE * V.S - V.px) / V.ratio, y: (top - gap) / V.ratio };
}

function nameAt(clientX, clientY) {
  const wb = window.wb;
  if (typeof wb.profile !== "function" || !document.hasFocus()) return "";
  const x = clientX * V.ratio;
  const y = clientY * V.ratio;
  if (y > V.ch - V.padPx) return "";
  for (let i = nameCount - 1; i >= 0; i--) {
    const n = names[i];
    if (x < n.x || x > n.x + n.w || y < n.y || y > n.y + n.h) continue;
    return wb.me && wb.me.sid === n.sid ? "" : n.sid;
  }
  return "";
}

export function nameClicks() {
  let press = null;
  window.addEventListener(
    "pointerdown",
    (e) => {
      const sid = e.target === view && e.button === 0 ? nameAt(e.clientX, e.clientY) : "";
      press = sid ? { sid, id: e.pointerId, x: e.clientX, y: e.clientY } : null;
    },
    true,
  );
  view.addEventListener("pointerup", (e) => {
    const p = press;
    if (!p || p.id !== e.pointerId) return;
    press = null;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 12) window.wb.profile(p.sid);
  });
  view.addEventListener("pointercancel", () => (press = null));
  view.addEventListener("pointermove", (e) => {
    mouse.on = e.pointerType === "mouse";
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  view.addEventListener("pointerleave", () => (mouse.on = false));
}

export function showCursor() {
  const next = mouse.on && nameAt(mouse.x, mouse.y) ? "pointer" : "";
  if (view.style.cursor !== next) view.style.cursor = next;
}
