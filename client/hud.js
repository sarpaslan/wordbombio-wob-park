import { INK, TILE, canvas, sprite } from "./art.js";
import { CHAPTERS, golden } from "./levels.js";
import { COLORS } from "./sprites.js";
import { label } from "./font.js";
import { P, waist } from "./picture.js";
import { V, blit, g } from "./view.js";
import { nameSpot, tagFor } from "./tags.js";

const SHADE = "rgba(0,0,0,0.25)";
const PAPER = "#fff4d8";
const TINT = ["#7fd157", "#3fb5d9", "#c3a2ff", "#8fd0f0", "#ff9a3d", "#ff9ed2", "#ffd34d", "#7be4e0", "#7fd157", "#3fb5d9", "#a4d84a", "#ffc53d", "#ff8a5c", "#4fd0c0", "#e0b45a", "#ff6f91", "#d8a050", "#ffe07a"];
const hud = { level: null, stage: null, name: null, chapter: null, timer: null, secs: -1, votes: null, voteKey: -1, total: null, totalKey: -1 };
let L = null;
let count = -1;
let countAt = 0;
const numbers = [];
const gold = { list: [], on: 0, at: 0, img: null, off: null };

function shade(img) {
  const c = canvas(img.width, img.height);
  const q = c.getContext("2d");
  q.drawImage(img, 0, 0);
  const px = q.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < px.data.length; i += 4) {
    if (px.data[i] < 90) continue;
    px.data[i] = 96;
    px.data[i + 1] = 88;
    px.data[i + 2] = 116;
  }
  q.putImageData(px, 0, 0);
  return c;
}

export function setHud(level) {
  L = level;
  gold.list = golden(L);
  gold.on = -1;
  if (gold.img !== sprite("bonegold:0")) {
    gold.img = sprite("bonegold:0");
    gold.off = shade(gold.img);
  }
  hud.stage = label(L.stage, "#ffd34d", INK, SHADE);
  hud.name = label(L.name, "#ffffff", INK, SHADE);
  hud.chapter = label(CHAPTERS[L.chapter].name, "#ffe7b0", INK, SHADE);
  count = -1;
  hud.totalKey = -1;
  if (!numbers.length) for (let i = 0; i < 10; i++) numbers.push(label(String(i), "#ffffff", INK));
}

const digitsOf = (n) => (n > 99 ? 3 : n > 9 ? 2 : 1);

function digit(n, i, size) {
  for (let k = size - 1; k > i; k--) n = Math.floor(n / 10);
  return numbers[n % 10];
}

function wide(n) {
  const size = digitsOf(n);
  let w = 0;
  for (let i = 0; i < size; i++) w += digit(n, i, size).width - 1;
  return w;
}

export function tally(n, x, y, icon) {
  const size = digitsOf(n);
  let at = Math.round(x - (wide(n) + (icon ? 13 : 0)) / 2);
  if (icon) {
    blit(sprite("note:3:0"), at - 2, y - 4);
    at += 12;
  }
  for (let i = 0; i < size; i++) {
    const img = digit(n, i, size);
    blit(img, at, y);
    at += img.width - 1;
  }
}

function counter(m, k, n) {
  const now = performance.now();
  if (n !== count) {
    if (n > count && count >= 0) countAt = now;
    count = n;
  }
  const icon = sprite("note:3:0");
  const since = now - countAt;
  const up = since < 60 ? 2 : since < 120 ? 1 : 0;
  put(icon, m - 2 * k, m - 2 * k - up * k, k);
  const size = digitsOf(n);
  let x = m + 14 * k;
  for (let i = 0; i < size; i++) {
    const img = digit(n, i, size);
    put(img, x, m + 2 * k - (up ? k : 0), k);
    x += (img.width - 1) * k;
  }
}

function treasure(m, y, k) {
  let on = 0;
  for (const i of gold.list) if (P.bones[i] && P.bones[i].f.on) on++;
  const now = performance.now();
  if (on !== gold.on) {
    if (on > gold.on && gold.on >= 0) gold.at = now + 420;
    gold.on = on;
  }
  const since = now - gold.at;
  const shown = since < 0 ? on - 1 : on;
  for (let i = 0; i < gold.list.length; i++) {
    const hop = i === on - 1 && since >= 0 && since < 200 ? (since < 70 ? 2 : 1) : 0;
    put(i < shown ? gold.img : gold.off, m - k + i * (gold.img.width + 1) * k, y - hop * k, k);
  }
}

const scaleOf = () => Math.max(2, Math.round(V.S0 * 0.42));

function put(img, x, y, k) {
  g.drawImage(img, Math.round(x), Math.round(y), img.width * k, img.height * k);
}

function card(x, y, w, h, k) {
  g.fillStyle = INK;
  g.fillRect(x - k, y, w + 2 * k, h);
  g.fillRect(x, y - k, w, h + 2 * k);
  g.fillStyle = PAPER;
  g.fillRect(x, y, w, h);
}

export function drawHud(notes) {
  const wb = window.wb;
  const state = wb.state;
  const k = scaleOf();
  const m = 4 * k;
  const song = notes !== undefined;
  if (song) counter(m, k, notes);
  else {
    put(hud.stage, m, m, k);
    put(hud.name, m + (hud.stage.width + 3) * k, m, k);
    treasure(m, m + 11 * k, k);
  }
  if (!state) return;
  const since = typeof state.at === "number" ? wb.now() - state.at : 1e9;
  if (since < 1e9 && !song) {
    const secs = Math.max(0, Math.floor(since / 1000));
    if (secs !== hud.secs) {
      hud.secs = secs;
      hud.timer = label(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`, "#ffffff", INK);
    }
    put(hud.timer, V.cw - m - hud.timer.width * k, m, k);
  }
  votes(state, m, m + (!song && gold.list.length ? 21 : 12) * k, k);
  if (state.phase === 0 && since < 2800) titleCard(since, k);
  if (state.phase === 2) finishCard(state, k);
}

export function drawStale() {
  const k = Math.max(1, Math.min(4, Math.floor(V.cw / 140), Math.floor(V.ch / 80)));
  const lines = ["THE PARK WAS UPDATED", "REOPEN THE GAME TO PLAY"].map((t) => label(t, "#ffffff", INK));
  for (const [i, img] of lines.entries()) put(img, (V.cw - img.width * k) / 2, V.ch / 2 + (i - 1) * 12 * k, k);
}

function votes(state, x, y, k) {
  if (state.phase !== 0) return;
  const redo = Array.isArray(state.redo) ? state.redo.length : 0;
  if (!redo) return;
  const n = Math.max(1, P.dogs.filter(Boolean).length);
  const key = redo * 16 + n;
  if (hud.voteKey !== key) {
    hud.voteKey = key;
    const need = Math.max(1, Math.ceil((n + (n > 1 ? 1 : 0)) / 2));
    hud.votes = label(`RESTART ${redo}/${need}`, "#ffb0a8", INK);
  }
  put(hud.votes, x, y, k);
}

function titleCard(t, k) {
  const ease = t < 300 ? 1 - (1 - t / 300) ** 3 : t > 2400 ? Math.max(0, 1 - (t - 2400) / 400) : 1;
  if (ease <= 0) return;
  const first = L.part === 0 && CHAPTERS[L.chapter].name !== L.name;
  let big = k + 1;
  while (big > 1 && hud.stage.width * big + 6 * k + hud.name.width * big + 14 * k > V.cw) big--;
  const row = hud.stage.width * big + 6 * k + hud.name.width * big;
  const w = Math.max(row, first ? hud.chapter.width * k : 0, 44 * k) + 14 * k;
  const high = hud.stage.height * big;
  const h = ((first ? 19 : 8) + (L.parts > 1 ? 11 : 1)) * k + high;
  const x = Math.round((V.cw - w) / 2);
  const y = Math.round(V.ch * 0.2 - h / 2 - (1 - ease) * (V.ch * 0.3));
  card(x, y, w, h, k);
  g.fillStyle = TINT[L.theme % TINT.length];
  g.fillRect(x, y + h - 3 * k, w, 3 * k);
  let ty = y + 4 * k;
  if (first) {
    put(hud.chapter, x + (w - hud.chapter.width * k) / 2, ty, k);
    ty += 11 * k;
  }
  const rx = x + (w - row) / 2;
  put(hud.stage, rx, ty, big);
  put(hud.name, rx + hud.stage.width * big + 6 * k, ty, big);
  if (L.parts < 2) return;
  const step = 7 * k;
  const left = x + (w - step * L.parts + 3 * k) / 2;
  for (let i = 0; i < L.parts; i++) {
    const px = Math.round(left + i * step);
    const py = y + h - 10 * k;
    g.fillStyle = INK;
    g.fillRect(px, py, 4 * k, 4 * k);
    g.fillStyle = i < L.part ? TINT[L.theme % TINT.length] : i === L.part ? "#ffd34d" : "#d3b88c";
    g.fillRect(px + k, py + k, 2 * k, 2 * k);
  }
}

function sum(state) {
  const deaths = typeof state.deaths === "number" ? state.deaths : 0;
  if (hud.totalKey === deaths) return hud.total;
  hud.totalKey = deaths;
  const blame = state.blame && typeof state.blame === "object" ? state.blame : {};
  let worst = "";
  for (const sid of Object.keys(blame)) if (window.wb.player(sid) && (!worst || blame[sid] > blame[worst])) worst = sid;
  hud.total = {
    title: label("WOB PARK", "#ffd34d", INK, SHADE),
    oops: deaths ? label(`OOPS X${deaths}`, "#ffb0a8", INK) : null,
    gold: state.golds ? label(`${state.gold}/${state.golds}`, "#ffd34d", INK) : null,
    worst,
    worstN: worst ? label(`X${blame[worst]}`, "#ffb0a8", INK) : null,
    doors: CHAPTERS.map((c) => sprite(`door:${c.theme}:1`)),
  };
  return hud.total;
}

function finishCard(state, k) {
  const T = sum(state);
  let tag = null;
  if (T.worst) {
    let c = 0;
    for (const r of P.dogs) if (r && r.owner === T.worst) c = r.f.c;
    tag = tagFor(T.worst, c, window.wb.me && window.wb.me.sid === T.worst);
  }
  const tw = tag && tag.w ? tag.w + 3 * k + T.worstN.width * k : 0;
  const row = T.oops ? T.oops.width * k + (tw ? 6 * k + tw : 0) : 0;
  const stacked = row + 12 * k > V.cw;
  let small = Math.max(1, Math.floor(k / 2));
  while (small > 1 && T.doors.length * 17 * small + 20 * k > V.cw) small--;
  const rows = T.doors.length > 8 ? 2 : 1;
  const across = Math.ceil(T.doors.length / rows);
  const gap = 34 * small;
  const inner = Math.max(T.title.width * (k + 1), across * gap, stacked ? Math.max(T.oops.width * k, tw) : row, 60 * k);
  const w = Math.round(Math.min(V.cw - 6 * k, inner + 14 * k));
  const doorH = rows * 36 * small + 3 * k;
  const goldH = T.gold ? 11 * k : 0;
  const h = 18 * k + doorH + goldH + (T.oops ? (stacked ? 26 : 15) * k : 0);
  const x = Math.round((V.cw - w) / 2);
  const y = Math.round(Math.max(18 * k, V.ch * 0.24 - h / 2));
  card(x, y, w, h, k);
  put(T.title, x + (w - T.title.width * (k + 1)) / 2, y + 4 * k, k + 1);
  T.doors.forEach((d, i) => put(d, x + w / 2 + ((rows > 1 ? i >> 1 : i) - across / 2) * gap + 2 * small, y + 17 * k + (rows > 1 ? i % 2 : 0) * 36 * small, small));
  if (T.gold) {
    const gx = x + (w - (gold.img.width + 3 + T.gold.width) * k) / 2;
    put(gold.img, gx, y + 18 * k + doorH, k);
    put(T.gold, gx + (gold.img.width + 3) * k, y + 17 * k + doorH, k);
  }
  if (!T.oops) return;
  const ry = y + 17 * k + doorH + goldH;
  let rx = x + (w - (stacked ? T.oops.width * k : row)) / 2;
  put(T.oops, rx, ry + 2 * k, k);
  if (!tw) return;
  rx = stacked ? x + (w - tw) / 2 : rx + (T.oops.width + 6) * k;
  const ty = Math.round(ry + 6 * k - tag.h / 2) + (stacked ? 11 * k : 0);
  g.drawImage(tag.canvas, Math.round(rx), ty);
  nameSpot(T.worst, rx, ty, tag.w, tag.h);
  put(T.worstN, rx + tag.w + 3 * k, Math.round(ty + tag.h / 2 - 4.5 * k), k);
}

export function drawOffscreen() {
  const S = V.S;
  const low = V.ch - V.padPx;
  for (const r of P.dogs) {
    if (!r || r.f.in || r.mine || r.gone) continue;
    const sx = Math.round(r.x * TILE * S) - V.px;
    const sy = Math.round(waist(r) * TILE * S) - V.py;
    const m = 3 * S;
    if (sx > -m && sx < V.cw + m && sy > -m && sy < low + m) continue;
    const ax = Math.max(4 * S, Math.min(V.cw - 4 * S, sx));
    const ay = Math.max(4 * S, Math.min(low - 4 * S, sy));
    g.fillStyle = INK;
    g.fillRect(ax - 3 * S, ay - 3 * S, 6 * S, 6 * S);
    g.fillStyle = COLORS[r.f.c % COLORS.length];
    g.fillRect(ax - 2 * S, ay - 2 * S, 4 * S, 4 * S);
    g.fillStyle = "#ffffff";
    g.fillRect(ax - S, ay - S, S, S);
  }
}

export function drawIris(x, y, k, hole) {
  g.fillStyle = INK;
  if (k <= 0) {
    g.fillRect(0, 0, V.cw, V.ch);
    return;
  }
  const cell = V.S0 * 4;
  const cx = Math.max(0, Math.min(V.cw, x * TILE * V.S - V.px));
  const cy = Math.max(0, Math.min(V.ch, y * TILE * V.S - V.py));
  const far = Math.hypot(Math.max(cx, V.cw - cx), Math.max(cy, V.ch - cy)) + cell;
  const eye = hole * TILE * V.S;
  const r = k > 1 ? eye + (far - eye) * (k - 1) : eye * k;
  if (r >= far) return;
  for (let top = 0; top < V.ch; top += cell) {
    const d = top + cell / 2 - cy;
    const half = Math.abs(d) < r ? Math.round(Math.sqrt(r * r - d * d) / cell) * cell : 0;
    if (!half) {
      g.fillRect(0, top, V.cw, cell);
      continue;
    }
    const a = Math.round(cx - half);
    const b = Math.round(cx + half);
    if (a > 0) g.fillRect(0, top, a, cell);
    if (b < V.cw) g.fillRect(b, top, V.cw - b, cell);
  }
}
