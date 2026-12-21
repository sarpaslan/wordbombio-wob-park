import def, { levelOf, plateCount, gatesOpen, sees, ANIM } from "./world.js";
import { DOG_W, DOG_H, PER_CHAPTER, CHAPTERS, CAUSES } from "./levels.js";
import { COLORS, CELL_W, CELL_H, FRAMES, dogSheet } from "./sprites.js";
import { TILE, INK, loadArt, sprite, crateArt, keyArt, doorArt, plateArt, needArt, gateArt, liftArt, springArt, signArt, shadowArt, buttonArt, hiveArt, rottenArt, bellArt, catArt, ghostArt, causeArt, soulSheet, iconArt, canvas as makeCanvas } from "./art.js";
import { levelLayer, waterStrip, waterColor, skyArt, cloudArt, farArt, midArt } from "./scene.js";
import { label, GLYPH_H } from "./font.js";
import * as fx from "./fx.js";
import { tagFor, setTagHeight, forget } from "./tags.js";
import { initSound, sfx, wbSound, playMusic, resumeMusic } from "./sound.js";

const wb = window.wb;
const view = document.getElementById("park");
const g = view.getContext("2d", { alpha: false });
const hint = document.getElementById("hint");
const pad = document.getElementById("pad");
const MAX_PIXELS = 2_400_000;
const coarse = window.matchMedia("(pointer: coarse)").matches;
const F = Object.fromEntries(FRAMES.map((name, i) => [name, i]));
const NF = FRAMES.length;

let world = null;
let cw = 0;
let ch = 0;
let ratio = 1;
let S = 4;
let S0 = 4;
let padPx = 0;
let zoomGoal = 4;
let roomySince = 0;
let focusX = 0;
let focusY = 0;
let viewW = 0;
let viewH = 0;
let padArt = 0;
let camX = 0;
let camY = 0;
let camPx = 0;
let camPy = 0;
let snapCam = true;
let tagsOn = true;
let lastNow = 0;

let L = null;
let data = null;
let theme = 0;
let layer = null;
let sky = null;
let skyKey = "";
let far = null;
let mid = null;
let clouds = [];
let waters = [];
let doorClosed = null;
let doorOpen = null;
let keyImg = null;
let shadowImg = null;
let springImgs = [];
let crates = [];
let plates = [];
let gates = [];
let lifts = [];
let signs = [];
let traps = [];
let rottens = [];
let levelKey = -1;
let springAt = [];
const needCache = new Map();
const sheets = [];
let ghosts = [];
let cats = [];
let buttons2 = [];
let hives = [];
let bells = [];
let causes = [];
const souls = [];

function initArt() {
  ghosts = [ghostArt(false, 0), ghostArt(false, 1), ghostArt(true, 0)];
  cats = [catArt(false, 0), catArt(false, 1), catArt(true, 0)];
  buttons2 = [buttonArt(false), buttonArt(true)];
  hives = [hiveArt(0), hiveArt(1)];
  bells = [bellArt(false), bellArt(true)];
  causes = CAUSES.map((c) => causeArt(c));
}
const open = [];
const vis = new Map();
const bodies = [];
let bodyCount = 0;
const pos = { x: 0, y: 0 };

const hud = { lv: -1, phase: -1, at: 0, stage: null, name: null, chapter: null, timer: null, secs: -1, skip: null, skipN: -1, total: null, totalN: -1 };
const pack = [];
const tagSlots = [];
for (let i = 0; i < 16; i++) tagSlots.push({ x: 0, y: 0, w: 0, h: 0, t: null, side: 0, mine: false });
const stackOrder = [];
const names = [];
let nameCount = 0;
const mouse = { x: 0, y: 0, on: false };

function sheet(slot) {
  const i = slot % COLORS.length;
  if (!sheets[i]) sheets[i] = dogSheet(COLORS[i]).canvas;
  return sheets[i];
}

function soul(slot) {
  const i = slot % COLORS.length;
  if (!souls[i]) souls[i] = soulSheet(i);
  return souls[i];
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const cssW = Math.max(1, window.innerWidth);
  const cssH = Math.max(1, window.innerHeight);
  const budget = coarse ? MAX_PIXELS : MAX_PIXELS * 3.5;
  let k = 1;
  while (k < 4 && cssW * cssH * (dpr / k) * (dpr / k) > budget) k++;
  ratio = dpr / k;
  cw = Math.round(cssW * ratio);
  ch = Math.round(cssH * ratio);
  view.width = cw;
  view.height = ch;
  view.style.width = `${cssW}px`;
  view.style.height = `${cssH}px`;
  const portrait = cssH > cssW;
  const across = portrait ? 12 : 26;
  S0 = Math.max(2, Math.floor(Math.min(cw / (across * TILE), ch / (13 * TILE))));
  const shown = getComputedStyle(pad).display !== "none";
  padPx = shown ? (cssH - pad.getBoundingClientRect().top + 6) * ratio : 0;
  zoomGoal = S0;
  setScale(S0);
  g.imageSmoothingEnabled = false;
  setTagHeight(Math.max(16 * ratio, Math.min(26 * ratio, 7 * S0)));
  snapCam = true;
}

function setScale(next) {
  S = next;
  viewW = cw / S;
  viewH = ch / S;
  padArt = padPx / S;
}

function touchPad() {
  const held = new Map();
  const apply = () => {
    let move = 0;
    let jump = false;
    for (const b of held.values()) {
      if (b === "left") move -= 1;
      else if (b === "right") move += 1;
      else if (b === "jump") jump = true;
    }
    world.input.set("move", Math.max(-1, Math.min(1, move)));
    world.input.set("jump", jump);
    for (const el of pad.querySelectorAll("[data-b]")) {
      let on = false;
      for (const b of held.values()) if (b === el.dataset.b) on = true;
      el.classList.toggle("on", on);
    }
  };
  const at = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const b = el && el.closest("[data-b]");
    return b ? b.dataset.b : null;
  };
  pad.addEventListener("pointerdown", (e) => {
    const b = at(e);
    if (!b) return;
    e.preventDefault();
    initSound();
    pad.setPointerCapture(e.pointerId);
    held.set(e.pointerId, b);
    apply();
  });
  pad.addEventListener("pointermove", (e) => {
    if (!held.has(e.pointerId)) return;
    const b = at(e);
    if (b && b !== held.get(e.pointerId) && held.get(e.pointerId) !== "jump" && b !== "jump") {
      held.set(e.pointerId, b);
      apply();
    }
  });
  const up = (e) => {
    if (!held.delete(e.pointerId)) return;
    apply();
  };
  pad.addEventListener("pointerup", up);
  pad.addEventListener("pointercancel", up);
  window.addEventListener("blur", () => {
    held.clear();
    apply();
  });
}

function buildLevel(next) {
  L = next;
  theme = L.chapter;
  layer = levelLayer(L);
  far = farArt(theme);
  mid = midArt(theme);
  clouds = [0, 1, 2, 3].map((i) => cloudArt(theme, i));
  waters = [waterStrip(0, theme), waterStrip(1, theme), waterStrip(2, theme), waterStrip(3, theme)];
  doorClosed = doorArt(theme, false);
  doorOpen = doorArt(theme, true);
  keyImg = keyArt();
  shadowImg = shadowArt();
  springImgs = [springArt(false), springArt(true)];
  crates = L.crates.map((c) => crateArt(c.w, c.h, c.weight, theme));
  plates = L.plates.map((p) => ({ off: plateArt(p.w, false), on: plateArt(p.w, true), lit: false, n: 0 }));
  gates = L.gates.map((gt) => ({ art: gateArt(gt.h, theme), open: 0, goal: 0 }));
  lifts = L.movers.map((m) => liftArt(m.w, theme));
  rottens = L.traps.map((t) => (t.kind === "rotten" ? rottenArt(t.w, theme) : null));
  traps = L.traps.map(() => ({ hit: -1e9 }));
  springAt = L.springs.map(() => -1e9);
  signs = L.signs.map((s) => signArt(s.kind, theme));
  needCache.clear();
  fx.clear();
  skyKey = "";
  snapCam = true;
}

function needImg(need, have) {
  const k = need * 16 + Math.min(need, have);
  let c = needCache.get(k);
  if (!c) {
    c = needArt(need, Math.min(need, have));
    needCache.set(k, c);
  }
  return c;
}

function ensureSky() {
  const key = `${theme}|${S0}|${cw}|${ch}`;
  if (key === skyKey) return;
  skyKey = key;
  sky = skyArt(theme, Math.ceil(cw / S0) + 1, Math.ceil(ch / S0) + 1);
}

function visOf(e) {
  let v = vis.get(e.id);
  if (!v) {
    v = { dist: 0, lx: e.x, ly: e.y, sx: e.x, sy: e.y, gy: e.y, air: false, landAt: -1e9, showY: e.y, vy: 0, falling: false, push: 0, lastPush: 0 };
    vis.set(e.id, v);
  }
  return v;
}

function unplaced(e) {
  return e.parent === null && e.x === 0 && e.y === 0;
}

function blit(img, ax, ay) {
  g.drawImage(img, Math.round(ax * S) - camPx, Math.round(ay * S) - camPy, img.width * S, img.height * S);
}

function follow(dt, now) {
  const me = world.mine;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  let n = 0;
  for (const e of world.entities) {
    if (e.kind !== "dog" || e.fields.in || e.fields.dd || unplaced(e)) continue;
    const v = vis.get(e.id);
    const x = v && !e.mine ? v.sx : e.x;
    const y = v ? v.gy : e.y;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y - DOG_H);
    y1 = Math.max(y1, y);
    n++;
  }
  const avail = Math.max(40, ch - padPx);
  let tx = L.spawn.x;
  let ty = L.spawn.y;
  if (death) {
    tx = death.cx;
    ty = death.cy;
  } else if (n) {
    const minS = Math.max(2, Math.ceil(S0 / 2));
    const room = (s, mx, my) => (x1 - x0 + mx) * TILE * s <= cw && (y1 - y0 + my) * TILE * s <= avail;
    let fit = S0;
    while (fit > minS && !room(fit, 10, 7)) fit--;
    if (fit < zoomGoal) {
      zoomGoal = fit;
      roomySince = 0;
    } else if (fit > zoomGoal && room(zoomGoal + 1, 16, 10)) {
      if (!roomySince) roomySince = now;
      else if (now - roomySince > 1000) {
        zoomGoal++;
        roomySince = 0;
      }
    } else roomySince = 0;
    tx = (x0 + x1) / 2;
    ty = (y0 + y1) / 2 + DOG_H / 2;
  } else if (L.door) {
    tx = L.door.x + 1;
    ty = L.door.y + L.door.h;
  }
  if (snapCam) setScale(zoomGoal);
  else if (S !== zoomGoal) {
    const k = 1 - Math.exp(-dt / (zoomGoal < S ? 150 : 260));
    const next = S + (zoomGoal - S) * k;
    setScale(Math.abs(zoomGoal - next) < 0.004 ? zoomGoal : next);
  }
  const usable = Math.max(40, viewH - padArt);
  const LW = L.w * TILE;
  const LH = L.h * TILE;
  let gx = tx * TILE;
  let gy = (ty - 1.5) * TILE;
  if (!death && me && !me.fields.in && !me.fields.dd && !unplaced(me)) {
    const mx = me.x * TILE;
    const my = me.y * TILE;
    const side = Math.min(5 * TILE, viewW * 0.3);
    gx = Math.max(mx - viewW / 2 + side, Math.min(mx + viewW / 2 - side, gx));
    const top = Math.min(4 * TILE, usable * 0.25);
    const bottom = Math.min(2 * TILE, usable * 0.15);
    gy = Math.min(my - DOG_H * TILE + usable * 0.55 - top, Math.max(my - usable * 0.45 + bottom, gy));
  }
  gx = LW <= viewW ? LW / 2 : Math.max(viewW / 2, Math.min(LW - viewW / 2, gx));
  gy = Math.min(LH - usable * 0.45, gy);
  if (snapCam) {
    focusX = gx;
    focusY = gy;
    snapCam = false;
  } else {
    focusX += (gx - focusX) * (1 - Math.exp(-dt / 110));
    focusY += (gy - focusY) * (1 - Math.exp(-dt / 160));
  }
  camX = LW <= viewW ? (LW - viewW) / 2 : Math.max(0, Math.min(LW - viewW, focusX - viewW / 2));
  camY = Math.min(LH - usable, focusY - usable * 0.55);
  camPx = Math.round(camX * S);
  camPy = Math.round(camY * S);
}

function drawBackdrop(now) {
  ensureSky();
  g.drawImage(sky, 0, 0, sky.width * S0, sky.height * S0);
  const ground = L.spawn.y * TILE;
  const base = ground - Math.min(L.h * TILE - viewH, Math.max(0, ground - viewH * 0.6));
  const lift = Math.max(-40, Math.min(60, base - camY - viewH * 0.6));
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const span = viewW + c.width * 2;
    const x = ((((i * 97 + now * 0.004 * (1 + i * 0.3) - camX * 0.05) % span) + span) % span) - c.width;
    const y = 6 + ((i * 23) % 40) + lift * 0.1;
    g.drawImage(c, Math.round(x * S), Math.round(y * S), c.width * S, c.height * S);
  }
  const fy = Math.round(viewH * 0.78 - far.height + lift * 0.25);
  strip(far, camX * 0.15, fy);
  const my = Math.round(viewH * 0.9 - mid.height + lift * 0.45);
  strip(mid, camX * 0.35, my);
}

const fillCache = new Map();
function layerFill(img) {
  let c = fillCache.get(img);
  if (!c) {
    const pick = img.getContext("2d").getImageData(1, img.height - 1, 1, 1).data;
    c = `rgb(${pick[0]},${pick[1]},${pick[2]})`;
    fillCache.set(img, c);
  }
  return c;
}

function strip(img, offset, y) {
  const w = img.width;
  let x = -(((offset % w) + w) % w);
  const top = Math.round(y * S);
  while (x < viewW) {
    g.drawImage(img, Math.round(x * S), top, w * S, img.height * S);
    x += w;
  }
  const bottom = top + img.height * S;
  if (bottom < ch) {
    g.fillStyle = layerFill(img);
    g.fillRect(0, bottom, cw, ch - bottom);
  }
}

function drawLayer() {
  if (!layer || !layer.complete || !layer.naturalWidth) return;
  const sx = Math.max(0, Math.floor(camX));
  const sy = Math.max(0, Math.floor(camY));
  const sw = Math.min(layer.width - sx, Math.ceil(viewW) + 2);
  const sh = Math.min(layer.height - sy, Math.ceil(viewH) + 2);
  if (sw > 0 && sh > 0) g.drawImage(layer, sx, sy, sw, sh, sx * S - camPx, sy * S - camPy, sw * S, sh * S);
}

function gatherBodies() {
  bodyCount = 0;
  for (const e of world.entities) {
    let x = 0;
    let y = 0;
    let w = 0;
    let h = 0;
    if (e.kind === "dog") {
      if (e.fields.in) continue;
      x = e.x - DOG_W / 2;
      y = e.y - DOG_H;
      w = DOG_W;
      h = DOG_H;
    } else if (e.kind === "crate") {
      const c = L.crates[e.fields.i];
      if (!c) continue;
      x = e.x;
      y = e.y - c.h;
      w = c.w;
      h = c.h;
    } else continue;
    let b = bodies[bodyCount];
    if (!b) {
      b = { x: 0, y: 0, w: 0, h: 0 };
      bodies[bodyCount] = b;
    }
    b.x = x;
    b.y = y;
    b.w = w;
    b.h = h;
    bodyCount++;
  }
}

function drawMechanics(dt, now) {
  gatherBodies();
  gatesOpen(L, bodies, bodyCount, open);
  for (let i = 0; i < gates.length; i++) {
    if (open[i] !== gates[i].goal) sfx("gate", near(L.gates[i].x, L.gates[i].y + L.gates[i].h) * 0.8);
    gates[i].goal = open[i];
  }
  for (let i = 0; i < L.plates.length; i++) {
    const p = L.plates[i];
    const st = plates[i];
    const n = plateCount(p, bodies, bodyCount);
    const lit = n >= p.need;
    if (lit !== st.lit) sfx(lit ? "plate_on" : "plate_off", near(p.x + p.w / 2, p.y));
    st.lit = lit;
    st.n = n;
  }
  for (let i = 0; i < L.gates.length; i++) {
    const gt = gates[i];
    const s = L.gates[i];
    gt.open += (gt.goal - gt.open) * (1 - Math.exp(-dt / 70));
    if (Math.abs(gt.goal - gt.open) < 0.01) gt.open = gt.goal;
    const showH = s.h * (1 - gt.open);
    if (showH <= 0.05) continue;
    const art = gt.art;
    const srcH = Math.max(1, Math.round(showH * TILE));
    g.drawImage(art, 0, art.height - srcH, art.width, srcH, Math.round((s.x * TILE - 2) * S) - camPx, Math.round(s.y * TILE * S) - camPy, art.width * S, srcH * S);
  }
  for (let i = 0; i < L.plates.length; i++) {
    const p = L.plates[i];
    const st = plates[i];
    blit(st.lit ? st.on : st.off, p.x * TILE, p.y * TILE - 2);
    if (p.need > 1 || L.players > 1) {
      const img = needImg(p.need, st.n);
      blit(img, (p.x + p.w / 2) * TILE - img.width / 2, p.y * TILE - 16);
    }
  }
  for (let i = 0; i < L.springs.length; i++) {
    const s = L.springs[i];
    const squash = now - springAt[i] < 140;
    blit(springImgs[squash ? 1 : 0], s.x * TILE, (s.y + s.h) * TILE - 8);
  }
  const hints = !(wb.options && wb.options.hints === false);
  for (let i = 0; i < L.signs.length; i++) {
    const s = L.signs[i];
    if (!hints && s.kind !== "dont") continue;
    const img = signs[i];
    blit(img, s.x * TILE - Math.floor(img.width / 2), s.y * TILE - img.height);
  }
  const blink = Math.floor(now / 700) % 2;
  for (let i = 0; i < L.traps.length; i++) {
    const t = L.traps[i];
    const hot = now - traps[i].hit < 1200;
    if (t.kind === "button") blit(buttons2[hot ? 1 : 0], (t.x - 0.2) * TILE - 1, (t.y + 1.2) * TILE - 10);
    else if (t.kind === "hive") blit(hives[blink], (t.x + t.w / 2) * TILE - 7, t.y * TILE - 4);
    else if (t.kind === "bell") blit(bells[hot && Math.floor(now / 90) % 2 ? 1 : 0], (t.x + t.w / 2) * TILE - 10, (t.post ?? t.y + 3.4) * TILE - 30);
    else if (t.kind === "rotten" && rottens[i]) blit(rottens[i], t.x * TILE, t.y * TILE - 1);
  }
  for (const z of L.naps) {
    const awake = death && CAUSES[death.why] === "cat";
    blit(cats[awake ? 2 : blink], z.cat * TILE - 11, z.y * TILE - 14);
  }
}

function near(x, y) {
  const cx = (camX + viewW / 2) / TILE;
  const cy = (camY + viewH / 2) / TILE;
  const d = Math.hypot(x - cx, y - cy);
  return Math.max(0, Math.min(1, 1.15 - d / 22));
}

function frameOf(e, v, now) {
  const a = e.fields.a;
  if (a === ANIM.jump) return F.jump;
  if (a === ANIM.fall) return F.fall;
  if (now - v.landAt < 110) return F.land;
  if (a === ANIM.push) return Math.floor(now / 200) % 2 ? F.push2 : F.push1;
  if (a === ANIM.walk) return Math.floor(v.dist / 0.55) % 2 ? F.walk2 : F.walk1;
  return (now + e.id * 977) % 3400 < 140 ? F.blink : F.idle;
}

function drawDog(e, frame, x, y) {
  const left = e.fields.l ? 1 : 0;
  const img = sheet(e.fields.c);
  const idx = (left ? NF : 0) + frame;
  const dx = Math.round(((x - DOG_W / 2) * TILE - 3) * S) - camPx;
  const dy = Math.round((y * TILE - CELL_H + 1) * S) - camPy;
  g.drawImage(img, idx * CELL_W, 0, CELL_W, CELL_H, dx, dy, CELL_W * S, CELL_H * S);
}

function depthOf(e) {
  let d = 0;
  let p = e.parent;
  for (let i = 0; i < 10 && p; i++) {
    const q = world.get(p);
    if (!q || q.kind !== "dog") break;
    d++;
    p = q.parent;
  }
  return d;
}

function drawEntities(now, dt) {
  const state = wb.state;
  const phase = state && typeof state.phase === "number" ? state.phase : 0;
  for (const e of world.entities) {
    if (e.kind === "lift") {
      const m = L.movers[e.fields.i];
      if (m) blit(lifts[e.fields.i], e.x * TILE, e.y * TILE);
    }
  }
  const door = findKind("door");
  if (L.door) {
    const img = door && door.fields.op ? doorOpen : doorClosed;
    blit(img, (L.door.x + 1) * TILE - 15, (L.door.y + L.door.h) * TILE - 34);
    if (door && door.fields.op && phase === 0) {
      pack.length = 0;
      for (const e of world.entities) if (e.kind === "dog") pack.push(e);
      if (pack.length > 1) {
        pack.sort((a, b) => a.fields.c - b.fields.c);
        const pw = 8;
        const left = (L.door.x + 1) * TILE - (pack.length * pw - 1) / 2;
        for (let i = 0; i < pack.length; i++) {
          const e = pack[i];
          const hop = e.fields.in ? Math.round(Math.abs(Math.sin(now / 220 + i)) * 1) : 0;
          blit(sprite(e.fields.in ? `pip:${e.fields.c % 8}` : "pip:off"), left + i * pw, L.door.y * TILE - 15 - hop);
        }
      }
    }
  }
  for (const e of world.entities) {
    if (e.kind !== "crate") continue;
    const c = L.crates[e.fields.i];
    if (!c) continue;
    const v = visOf(e);
    if (e.y > v.showY + 0.3) v.falling = true;
    if (v.falling) {
      v.vy += 70 * (dt / 1000);
      v.showY += v.vy * (dt / 1000);
      if (v.showY >= e.y) {
        v.showY = e.y;
        v.vy = 0;
        v.falling = false;
        sfx("thud", near(e.x, e.y));
        shake = Math.max(shake, 120);
        fx.emit((e.x + c.w / 2) * TILE, e.y * TILE, 14, fx.DUST);
      }
    } else v.showY = e.y;
    if (Math.abs(e.x - v.lx) > 0.001) {
      v.dist += Math.abs(e.x - v.lx);
      if (now - v.lastPush > 300) {
        v.lastPush = now;
        sfx("push", near(e.x, e.y));
        fx.emit((e.x + (e.x > v.lx ? 0 : c.w)) * TILE, e.y * TILE, 2, fx.DUST);
      }
    }
    v.lx = e.x;
    blit(crates[e.fields.i], e.x * TILE, (v.showY - c.h) * TILE);
  }
  const k = 1 - Math.exp(-dt / 70);
  for (const e of world.entities) {
    if (e.kind !== "dog" || e.fields.in || unplaced(e)) continue;
    const v = visOf(e);
    const air = e.fields.a === ANIM.jump || e.fields.a === ANIM.fall;
    if (v.air && !air) v.landAt = now;
    v.air = air;
    v.dist += Math.abs(e.x - v.lx);
    v.lx = e.x;
    if (e.mine || Math.hypot(e.x - v.sx, e.y - v.sy) < 0.02 || Math.hypot(e.x - v.sx, e.y - v.sy) > 8) {
      v.sx = e.x;
      v.sy = e.y;
    } else {
      v.sx += (e.x - v.sx) * k;
      v.sy += (e.y - v.sy) * k;
    }
    if (!air) v.gy = v.sy;
    if (!air && !death) blit(shadowImg, v.sx * TILE - 7, v.sy * TILE - 1);
  }
  if (death) drawDeath(now);
  else {
    stackOrder.length = 0;
    for (const e of world.entities) if (e.kind === "dog" && !e.fields.in && !e.mine && !unplaced(e)) stackOrder.push(e);
    for (const e of world.entities) if (e.kind === "dog" && !e.fields.in && e.mine && !unplaced(e)) stackOrder.push(e);
    for (let i = 0; i < stackOrder.length; i++) {
      const e = stackOrder[i];
      const v = visOf(e);
      let y = v.sy;
      const p = e.parent ? world.get(e.parent) : null;
      if (p && p.kind === "crate") {
        const pv = vis.get(p.id);
        if (pv) y += pv.showY - p.y;
      }
      drawDog(e, e.fields.dd ? F.fall : frameOf(e, v, now), v.sx, y);
    }
  }
  for (const e of world.entities) {
    if (e.kind !== "ghost" || unplaced(e)) continue;
    let shy = false;
    for (const d of world.entities) {
      if (d.kind !== "dog" || d.fields.in || d.fields.dd) continue;
      if (sees(L, d.x, d.y, d.fields.l, e.x, e.y)) {
        shy = true;
        break;
      }
    }
    const v = visOf(e);
    const wob = shy ? 0 : Math.round(Math.sin(now / 240 + e.id) * 1.2);
    g.globalAlpha = shy ? 1 : 0.88;
    blit(shy ? ghosts[2] : ghosts[Math.floor(now / 260) % 2], e.x * TILE - 9, e.y * TILE - 7 + wob);
    g.globalAlpha = 1;
    if (!shy && Math.abs(e.x - v.lx) > 0.0005) v.dist += 1;
    v.lx = e.x;
  }
  if (phase !== 0 && L.door) {
    let k = 0;
    for (const e of world.entities) {
      if (e.kind !== "dog" || !e.fields.in) continue;
      const hop = Math.abs(Math.sin(now / 180 + k * 1.3)) * 1.2;
      const x = L.door.x + 1 + (k % 2 ? 1 : -1) * (1.2 + Math.floor(k / 2) * 1.6);
      drawDog(e, hop > 0.6 ? F.cheer : F.idle, x, L.door.y + L.door.h - hop);
      k++;
    }
  }
  for (const e of world.entities) {
    if (e.kind !== "key" || unplaced(e)) continue;
    if (e.parent !== keyHolder) {
      if (e.parent && keyHolder !== -1) {
        const c = world.get(e.parent);
        sfx("key", c && c.mine ? 1 : 0.6);
        if (c) fx.emit(c.x * TILE, (c.y - DOG_H) * TILE, 6, fx.SPARK);
      }
      keyHolder = e.parent;
    }
    if (death) continue;
    if (e.parent) {
      const c = world.get(e.parent);
      if (!c) continue;
      const sway = Math.sin(now / 200) * 0.6;
      blit(keyImg, c.x * TILE + (c.fields.l ? 3 : -15) + sway, (c.y - DOG_H) * TILE - 3);
    } else {
      const bob = Math.round(Math.sin(now / 300) * 1.5);
      blit(keyImg, e.x * TILE - 1, e.y * TILE + 3 + bob);
    }
  }
}

let keyHolder = -1;
let death = null;

function startDeath(who, why) {
  if (death) return;
  const list = [];
  let cx = 0;
  let cy = 0;
  let found = false;
  for (const e of world.entities) {
    if (e.kind !== "dog" || e.fields.in || unplaced(e)) continue;
    const v = visOf(e);
    const x = e.mine ? e.x : v.sx;
    const y = e.mine ? e.y : v.sy;
    list.push({ x, y, c: e.fields.c, l: e.fields.l, owner: e.owner, mine: e.mine, pop: 0, d: 0 });
    if (e.owner === who) {
      cx = x;
      cy = y;
      found = true;
    }
  }
  if (!found && list.length) {
    cx = list[0].x;
    cy = list[0].y;
  }
  for (const d of list) {
    d.d = d.owner === who ? -1 : Math.hypot(d.x - cx, d.y - cy);
    if (d.owner !== who && who) d.l = cx < d.x ? 1 : 0;
  }
  list.sort((a, b) => a.d - b.d);
  list.forEach((d, i) => (d.pop = who ? 160 + i * 75 : 60 + i * 30));
  const cause = CAUSES[why] ?? "";
  death = { at: performance.now(), who, why, cause, list, cx, cy };
  shake = Math.max(shake, who ? 220 : 120);
  if (!who) return;
  sfx("oops");
  if (cause === "water") wbSound("study_slide_splash", 1.6);
  else if (cause === "button") wbSound("explosion", 0.8);
  else if (cause === "cat") wbSound("cat_meow", 1.2);
  else if (cause === "bell") wbSound("study_ship_bell", 1.4);
  else if (cause === "ghost") wbSound("ghost_talking", 1.6);
  else if (cause === "hive") wbSound("study_booth_squeak", 1.4);
  else sfx("thud", 0.7);
  if (cause === "water") fx.emit(cx * TILE, cy * TILE, 16, fx.SPLASH);
  else fx.emit(cx * TILE, (cy - 0.75) * TILE, 10, fx.SPARK);
  for (let i = 0; i < L.traps.length; i++) {
    const t = L.traps[i];
    if (t.kind === cause && Math.abs(t.x + t.w / 2 - cx) < 3) traps[i].hit = performance.now();
  }
}

function drawDeath(now) {
  const t = now - death.at;
  for (const d of death.list) {
    const since = t - d.pop;
    if (since < 0) {
      const jitter = d.owner === death.who ? Math.round(Math.sin(now / 25) * 1) / TILE : 0;
      drawFrozen(d, d.owner === death.who ? F.fall : F.land, d.x + jitter, d.y);
      continue;
    }
    if (!d.popped) {
      d.popped = true;
      fx.emit(d.x * TILE, (d.y - 0.75) * TILE, d.owner === death.who ? 14 : 8, fx.POOF);
      if (death.list.indexOf(d) < 3) wbSound("study_booth_pop", 0.6, 0.9 + Math.random() * 0.3);
    }
    if (since > 650) continue;
    const p = since / 650;
    g.globalAlpha = 0.75 * (1 - p);
    drawFrozen(d, F.jump, d.x + Math.sin(since / 90) * 0.25, d.y - p * 2.4, soul(d.c));
    g.globalAlpha = 1;
  }
  if (!death.who || t > 1300) return;
  const bob = Math.round(Math.abs(Math.sin(t / 140)) * 2);
  const img = causes[death.why];
  if (img) blit(img, death.cx * TILE - 6, (death.cy - DOG_H) * TILE - 26 - bob);
}

function drawFrozen(d, frame, x, y, img) {
  const src = img || sheet(d.c);
  const idx = (d.l ? NF : 0) + frame;
  const dx = Math.round(((x - DOG_W / 2) * TILE - 3) * S) - camPx;
  const dy = Math.round((y * TILE - CELL_H + 1) * S) - camPy;
  g.drawImage(src, idx * CELL_W, 0, CELL_W, CELL_H, dx, dy, CELL_W * S, CELL_H * S);
}

function findKind(kind) {
  for (const e of world.entities) if (e.kind === kind) return e;
  return null;
}

function drawWater(now) {
  if (!L.water.length) return;
  const frame = Math.floor(now / 220) % 4;
  const strip = waters[frame];
  g.globalAlpha = 0.86;
  g.fillStyle = waterColor(theme);
  for (const w of L.water) {
    const x = Math.round(w.x * TILE * S) - camPx;
    const y = Math.round((w.y * TILE + 3) * S) - camPy;
    const x2 = Math.round((w.x + w.w) * TILE * S) - camPx;
    g.fillRect(x, y, x2 - x, ch);
  }
  g.globalAlpha = 1;
  for (const w of L.water) {
    const x0 = w.x * TILE;
    const x1 = (w.x + w.w) * TILE;
    const y = w.y * TILE;
    for (let x = x0; x < x1; x += 32) {
      const sw = Math.min(32, x1 - x);
      g.drawImage(strip, 0, 0, sw, 4, Math.round(x * S) - camPx, Math.round(y * S) - camPy, sw * S, 4 * S);
    }
  }
}

function drawTags(now) {
  if (death) {
    if (!death.who || now - death.at > 1300) return;
    const d = death.list.find((q) => q.owner === death.who);
    if (!d) return;
    const t = tagFor(d.owner, d.c, d.mine);
    if (!t.w) return;
    const s = tagSlots[0];
    s.t = t;
    s.w = t.w;
    s.h = t.h;
    s.side = 0;
    s.x = Math.round(d.x * TILE * S) - camPx - Math.round(t.w / 2);
    s.y = Math.round((d.y - DOG_H) * TILE * S) - camPy - t.h - 3 * S;
    drawTag(s);
    return;
  }
  if (!tagsOn) return;
  let n = 0;
  for (const e of world.entities) {
    if (e.kind !== "dog" || e.fields.in || !e.owner || n >= tagSlots.length || unplaced(e)) continue;
    const t = tagFor(e.owner, e.fields.c, e.mine);
    if (!t.w) continue;
    let rider = false;
    for (const o of world.entities) if (o.kind === "dog" && o.parent === e.id && !o.fields.in) rider = true;
    const s = tagSlots[n++];
    s.t = t;
    s.mine = e.mine;
    s.w = t.w;
    s.h = t.h;
    const v = visOf(e);
    const headX = Math.round(v.sx * TILE * S) - camPx;
    const headY = Math.round((v.sy - DOG_H) * TILE * S) - camPy;
    if (rider) {
      const side = depthOf(e) % 2 === 0 ? -1 : 1;
      s.side = side;
      s.x = side < 0 ? headX - Math.round(DOG_W * TILE * 0.5 * S) - t.w - 4 * S : headX + Math.round(DOG_W * TILE * 0.5 * S) + 4 * S;
      s.y = headY + Math.round((DOG_H * TILE * S - t.h) / 2);
    } else {
      s.side = 0;
      s.x = headX - Math.round(t.w / 2);
      s.y = headY - t.h - Math.round(t.h * 0.3) - 3 * S;
    }
  }
  for (let i = 1; i < n; i++) {
    const a = tagSlots[i];
    if (a.side !== 0) continue;
    for (let j = 0; j < i; j++) {
      const b = tagSlots[j];
      if (b.side !== 0) continue;
      if (a.x < b.x + b.w + 2 && a.x + a.w > b.x - 2 && a.y < b.y + b.h && a.y + a.h > b.y) {
        a.y = b.y - a.h - Math.round(a.h * 0.35);
        j = -1;
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const s = tagSlots[i];
    if (s.mine) continue;
    drawTag(s);
  }
  for (let i = 0; i < n; i++) if (tagSlots[i].mine) drawTag(tagSlots[i]);
}

function nameSpot(sid, x, y, w, h) {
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

function nameAt(clientX, clientY) {
  if (typeof wb.profile !== "function" || !document.hasFocus()) return "";
  const x = clientX * ratio;
  const y = clientY * ratio;
  if (y > ch - padPx) return "";
  for (let i = nameCount - 1; i >= 0; i--) {
    const n = names[i];
    if (x < n.x || x > n.x + n.w || y < n.y || y > n.y + n.h) continue;
    return wb.me && wb.me.sid === n.sid ? "" : n.sid;
  }
  return "";
}

function nameClicks() {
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
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 12) wb.profile(p.sid);
  });
  view.addEventListener("pointercancel", () => (press = null));
  view.addEventListener("pointermove", (e) => {
    mouse.on = e.pointerType === "mouse";
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  view.addEventListener("pointerleave", () => (mouse.on = false));
}

function showCursor() {
  const next = mouse.on && nameAt(mouse.x, mouse.y) ? "pointer" : "";
  if (view.style.cursor !== next) view.style.cursor = next;
}

function drawTag(s) {
  const t = s.t;
  const x = Math.max(2, Math.min(cw - s.w - 2, s.x));
  const y = Math.max(2, s.y);
  nameSpot(t.sid, x, y, t.w, t.h);
  if (s.side === 0) g.drawImage(t.canvas, x, y);
  else g.drawImage(t.canvas, 0, 0, t.w, t.h, x, y, t.w, t.h);
}

function drawOffscreen() {
  if (death) return;
  for (const e of world.entities) {
    if (e.kind !== "dog" || e.fields.in || e.mine || unplaced(e)) continue;
    const sx = Math.round(e.x * TILE * S) - camPx;
    const sy = Math.round((e.y - 0.75) * TILE * S) - camPy;
    const m = 3 * S;
    if (sx > -m && sx < cw + m && sy > -m && sy < ch - padArt * S + m) continue;
    const ax = Math.max(4 * S, Math.min(cw - 4 * S, sx));
    const ay = Math.max(4 * S, Math.min(ch - padArt * S - 4 * S, sy));
    const col = COLORS[e.fields.c % COLORS.length];
    g.fillStyle = INK;
    g.fillRect(ax - 3 * S, ay - 3 * S, 6 * S, 6 * S);
    g.fillStyle = col;
    g.fillRect(ax - 2 * S, ay - 2 * S, 4 * S, 4 * S);
    g.fillStyle = "#ffffff";
    g.fillRect(ax - S, ay - S, S, S);
  }
}

let shake = 0;
const CHAPTER_TINT = ["#7fd157", "#3fb5d9", "#c3a2ff"];
const FIREWORKS = COLORS.map((c) => ({ ...fx.FIREWORK, colors: [c, "#ffffff"] }));

function hudScale() {
  return Math.max(2, Math.round(S0 * 0.42));
}

function blitHud(img, x, y, k) {
  g.drawImage(img, Math.round(x), Math.round(y), img.width * k, img.height * k);
}

function drawHud(now) {
  const state = wb.state || {};
  const k = hudScale();
  const lv = typeof state.lv === "number" ? state.lv : 0;
  if (hud.lv !== lv || !hud.stage) {
    hud.lv = lv;
    hud.stage = label(L.stage, "#ffd34d", INK, "rgba(0,0,0,0.25)");
    hud.name = label(L.name, "#ffffff", INK, "rgba(0,0,0,0.25)");
    hud.chapter = label(CHAPTERS[L.chapter].name, "#ffe7b0", INK, "rgba(0,0,0,0.25)");
  }
  const m = 4 * k;
  blitHud(hud.stage, m, m, k);
  blitHud(hud.name, m + (hud.stage.width + 3) * k, m, k);
  if (typeof state.at === "number") {
    const secs = Math.max(0, Math.floor((wb.now() - state.at) / 1000));
    if (secs !== hud.secs) {
      hud.secs = secs;
      hud.timer = label(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`, "#ffffff", INK);
    }
    blitHud(hud.timer, cw - m - hud.timer.width * k, m, k);
  }
  const skip = Array.isArray(state.skip) ? state.skip.length : 0;
  const redo = Array.isArray(state.redo) ? state.redo.length : 0;
  const votes = skip * 16 + redo;
  if (votes > 0 && state.phase === 0) {
    if (hud.skipN !== votes) {
      hud.skipN = votes;
      const need = Math.max(1, Math.ceil(((state.n || 1) + 1) / 2));
      hud.skip = label([skip ? `SKIP ${skip}/${need}` : "", redo ? `RESTART ${redo}/${need}` : ""].filter(Boolean).join("  "), "#ffb0a8", INK);
    }
    blitHud(hud.skip, m, m + 12 * k, k);
  }
  const since = (typeof state.at === "number" ? wb.now() - state.at : 1e9);
  if (state.phase === 0 && since < 2800) titleCard(since, k);
  if (state.phase === 2) finishCard(state, k);
}

function titleCard(t, k) {
  const big = k + 1;
  const ease = t < 300 ? 1 - (1 - t / 300) ** 3 : t > 2400 ? Math.max(0, 1 - (t - 2400) / 400) : 1;
  if (ease <= 0) return;
  const first = L.index % PER_CHAPTER === 0;
  const row = hud.stage.width * big + 6 * k + hud.name.width * big;
  const w = Math.max(row, first ? hud.chapter.width * k : 0) + 20 * k;
  const h = (first ? 31 : 20) * k;
  const x = Math.round((cw - w) / 2);
  const y = Math.round(ch * 0.2 - h / 2 - (1 - ease) * (ch * 0.3));
  g.fillStyle = INK;
  g.fillRect(x - k, y - k, w + 2 * k, h + 2 * k);
  g.fillStyle = "#fff4d8";
  g.fillRect(x, y, w, h);
  g.fillStyle = CHAPTER_TINT[L.chapter];
  g.fillRect(x, y + h - 3 * k, w, 3 * k);
  let ty = y + 4 * k;
  if (first) {
    blitHud(hud.chapter, x + (w - hud.chapter.width * k) / 2, ty, k);
    ty += 11 * k;
  }
  const rx = x + (w - row) / 2;
  blitHud(hud.stage, rx, ty, big);
  blitHud(hud.name, rx + hud.stage.width * big + 6 * k, ty, big);
}

function finishCard(state, k) {
  const deaths = typeof state.deaths === "number" ? state.deaths : 0;
  if (hud.totalN !== deaths || !hud.total) {
    hud.totalN = deaths;
    const trip = state.last - state.first > PER_CHAPTER ? "WOB PARK" : CHAPTERS[Math.floor(state.first / PER_CHAPTER)].name;
    const blame = state.blame && typeof state.blame === "object" ? state.blame : {};
    let worst = "";
    for (const sid of Object.keys(blame)) if (!worst || blame[sid] > blame[worst]) worst = sid;
    hud.total = {
      trip: label(trip, "#ffd34d", INK, "rgba(0,0,0,0.25)"),
      oops: deaths ? label(`OOPS X${deaths}`, "#ffb0a8", INK) : null,
      worst,
      worstN: worst ? label(`X${blame[worst]}`, "#ffb0a8", INK) : null,
    };
  }
  const big = k + 1;
  const w = Math.max(hud.total.trip.width * big, 70) * k + 12 * k;
  const h = (hud.total.oops ? 34 : 20) * k;
  const x = Math.round((cw - w) / 2);
  const y = Math.round(ch * 0.24 - h / 2);
  g.fillStyle = INK;
  g.fillRect(x - k, y - k, w + 2 * k, h + 2 * k);
  g.fillStyle = "#fff4d8";
  g.fillRect(x, y, w, h);
  blitHud(hud.total.trip, x + (w - hud.total.trip.width * big) / 2, y + 4 * k, big);
  if (!hud.total.oops) return;
  const cx = x + w / 2;
  const row = y + 20 * k;
  let tag = null;
  if (hud.total.worst) {
    let c = 0;
    for (const e of world.entities) if (e.kind === "dog" && e.owner === hud.total.worst) c = e.fields.c;
    tag = tagFor(hud.total.worst, c, wb.me && wb.me.sid === hud.total.worst);
  }
  const tw = tag && tag.w ? tag.w + 3 * k + hud.total.worstN.width * k : 0;
  const full = hud.total.oops.width * k + (tw ? 6 * k + tw : 0);
  let rx = cx - full / 2;
  blitHud(hud.total.oops, rx, row + 2 * k, k);
  rx += hud.total.oops.width * k + 6 * k;
  if (tw) {
    const ty = Math.round(row + 5 * k - tag.h / 2);
    g.drawImage(tag.canvas, Math.round(rx), ty);
    nameSpot(hud.total.worst, rx, ty, tag.w, tag.h);
    blitHud(hud.total.worstN, rx + tag.w + 3 * k, row + 2 * k, k);
  }
}

let lastPhase = -1;
let lastLv = -1;
let fireAt = 0;

function onState() {
  const s = wb.state;
  if (!s) return;
  if (s.lv !== lastLv) {
    lastLv = s.lv;
    sfx("tick");
    playMusic(true);
  }
  if (s.phase !== lastPhase) {
    const was = lastPhase;
    lastPhase = s.phase;
    if (was === 0 && s.phase === 1) {
      const chapterEnd = (s.lv + 1) % PER_CHAPTER === 0;
      sfx(chapterEnd ? "chapter" : "clear");
      if (L && L.door) fx.emit((L.door.x + 1) * TILE, L.door.y * TILE, 60, fx.CONFETTI);
    }
    if (s.phase === 2 && was !== 2) {
      sfx("finish");
      fireAt = performance.now();
    }
    if (s.phase === 3 && world && L) startDeath(s.who || "", typeof s.why === "number" ? s.why : -1);
  }
  if (Array.isArray(s.skip) && s.phase === 0) askVote(s.skip, "skip");
  if (Array.isArray(s.redo) && s.phase === 0) askVote(s.redo, "restart");
}

const asked = { skip: "", restart: "" };
function askVote(list, kind) {
  const me = wb.me && wb.me.sid;
  if (!me || list.length === 0 || list.includes(me)) {
    if (list.length === 0) asked[kind] = "";
    return;
  }
  const key = `${list[0]}:${wb.state.lv}:${wb.state.tries}`;
  if (asked[kind] === key) return;
  asked[kind] = key;
  sfx("vote");
  if (typeof wb.ask !== "function") return;
  const name = wb.player(list[0])?.name || "A friend";
  const text = kind === "skip" ? `${name} wants to skip this level` : `${name} wants to start this level over`;
  const accept = kind === "skip" ? "Skip" : "Restart";
  Promise.resolve(wb.ask({ text, from: list[0], accept, decline: "Keep playing", timeout: 15000 }))
    .then((yes) => {
      const field = kind === "skip" ? "skip" : "redo";
      if (yes && wb.state && wb.state.phase === 0 && !(wb.state[field] || []).includes(me)) wb.send(kind);
    })
    .catch(() => {});
}

function asking() {
  if (typeof wb.confirm !== "function") {
    wb.send("skip");
    return;
  }
  Promise.resolve(wb.confirm({ title: "Skip level", text: "Ask the pack to skip this level? A skipped level gives no points.", confirm: "Ask to skip" }))
    .then((yes) => {
      if (yes) wb.send("skip");
    })
    .catch(() => {});
}

let restartAt = 0;
function restarting() {
  const s = wb.state;
  if (!s || s.phase !== 0 || performance.now() - restartAt < 800) return;
  restartAt = performance.now();
  if ((s.n || 1) <= 1 || typeof wb.confirm !== "function") {
    wb.send("restart");
    return;
  }
  if ((s.redo || []).includes(wb.me && wb.me.sid)) return;
  Promise.resolve(wb.confirm({ title: "Restart level", text: "Ask the pack to start this level over?", confirm: "Ask to restart" }))
    .then((yes) => {
      if (yes) wb.send("restart");
    })
    .catch(() => {});
}

function iconUrl(name) {
  const big = makeCanvas(72, 72);
  const b = big.getContext("2d");
  b.imageSmoothingEnabled = false;
  b.drawImage(iconArt(name), 0, 0, 72, 72);
  return big.toDataURL("image/png");
}

function buttons() {
  if (typeof wb.setButtons !== "function") return;
  wb.setButtons([
    { id: "restart", label: "Restart level (R)", icon: iconUrl("restart"), onClick: restarting },
    { id: "names", label: "Name tags", icon: iconUrl("tag"), on: tagsOn, onClick: (on) => (tagsOn = on) },
    { id: "skip", label: "Skip this level", icon: iconUrl("skip"), onClick: asking },
  ]);
}

function focusHint() {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const show = () => hint.classList.toggle("on", fine && !document.hasFocus() && !!wb.started);
  window.addEventListener("focus", show);
  window.addEventListener("blur", show);
  window.addEventListener("pointerdown", () => {
    initSound();
    window.focus();
    show();
  });
  if (typeof wb.on === "function") {
    wb.on("start", show);
    wb.on("stop", show);
  }
  show();
  setInterval(show, 400);
}

function cue(c) {
  const e = c.entity;
  const mine = c.mine;
  const x = e.x;
  const y = e.y;
  const vol = mine ? 1 : near(x, y) * 0.75;
  switch (c.name) {
    case "jump":
      sfx("jump", vol, 0.95 + Math.random() * 0.1);
      fx.emit(x * TILE, y * TILE, 4, fx.DUST);
      break;
    case "land":
      sfx("land", vol);
      fx.emit(x * TILE, y * TILE, 5, fx.DUST);
      break;
    case "boop":
      sfx("boop", vol, 0.92 + Math.random() * 0.16);
      fx.emit(x * TILE, (y - DOG_H) * TILE, 5, fx.SPARK);
      break;
    case "back":
      if (mine) sfx("tick");
      fx.emit(x * TILE, (y - 0.75) * TILE, 6, fx.POOF);
      break;
    case "open":
      sfx("unlock", Math.max(vol, 0.6));
      if (L.door) fx.emit((L.door.x + 1) * TILE, (L.door.y + 1) * TILE, 10, fx.SPARK);
      break;
    case "enter":
      sfx("enter", Math.max(vol, 0.4));
      fx.emit(x * TILE, (y - 1) * TILE, 10, fx.POOF);
      break;
    default:
      if (c.name.startsWith("die_") && L && world) {
        const owner = e.owner || "";
        startDeath(owner, CAUSES.indexOf(c.name.slice(4)));
      }
      break;
    case "spring": {
      sfx("spring", vol);
      for (let i = 0; i < L.springs.length; i++) {
        const s = L.springs[i];
        if (Math.abs(s.x + s.w / 2 - x) < 2.5 && Math.abs(s.y - y) < 3) springAt[i] = performance.now();
      }
      fx.emit(x * TILE, y * TILE, 6, fx.DUST);
      break;
    }
    case "out":
      sfx("enter", Math.max(vol, 0.3), 0.82);
      fx.emit(x * TILE, (y - 1) * TILE, 6, fx.POOF);
      break;
  }
}

function frame(now) {
  const dt = lastNow ? Math.min(100, now - lastNow) : 16;
  lastNow = now;
  nameCount = 0;
  world.update(now);
  const d = world.data;
  if (d !== data) {
    data = d;
    const key = d && typeof d.lv === "number" ? d.lv * 16 + d.n : -1;
    if (key !== levelKey) {
      levelKey = key;
      const next = levelOf(d);
      if (next) buildLevel(next);
      else L = null;
      vis.clear();
      death = null;
      keyHolder = -1;
      zoomGoal = S0;
      roomySince = 0;
      setScale(S0);
    }
  }
  if (death) {
    const st = wb.state;
    const t = now - death.at;
    if ((st && st.phase !== 3 && t > 700) || t > 2600) {
      death = null;
      snapCam = true;
    }
  }
  if (!L) {
    g.fillStyle = "#8fd0f6";
    g.fillRect(0, 0, cw, ch);
    requestAnimationFrame(frame);
    return;
  }
  follow(dt, now);
  if (shake > 0) {
    shake -= dt;
    camPy += Math.round(Math.sin(now / 18) * Math.min(1, shake / 120) * S);
  }
  fx.step(dt);
  if (theme === 2 && Math.random() < dt / 300) fx.emit(camX + Math.random() * viewW, camY + viewH * (0.3 + Math.random() * 0.5), 1, fx.FIREFLY);
  const state = wb.state;
  if (state && state.phase === 2 && now - fireAt > 420) {
    fireAt = now;
    fx.emit(camX + viewW * (0.2 + Math.random() * 0.6), camY + viewH * (0.15 + Math.random() * 0.3), 36, FIREWORKS[Math.floor(Math.random() * FIREWORKS.length)]);
  }
  drawBackdrop(now);
  drawLayer();
  drawMechanics(dt, now);
  drawEntities(now, dt);
  fx.draw(g, S, camPx, camPy, cw, ch);
  drawWater(now);
  drawTags(now);
  drawOffscreen();
  drawHud(now);
  showCursor();
  requestAnimationFrame(frame);
}

async function main() {
  await loadArt();
  initArt();
  resize();
  window.addEventListener("resize", resize);
  world = await wb.world(def);
  world.input.bind(view, {
    keys: { move: ["ArrowLeft", "ArrowRight", "KeyA", "KeyD"], jump: ["Space", "ArrowUp", "KeyW"] },
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyR" && !e.repeat) restarting();
  });
  touchPad();
  nameClicks();
  focusHint();
  initSound();
  buttons();
  world.on("cue", cue);
  world.on("remove", (e) => vis.delete(e.id));
  if (typeof wb.on === "function") {
    wb.on("state", onState);
    wb.on("start", resumeMusic);
    wb.on("players", () => {
      const keep = new Set();
      for (const p of wb.players || []) keep.add(p.sid);
      for (const sid of keep) if (!wb.player(sid)) keep.delete(sid);
      forget(keep);
    });
  }
  requestAnimationFrame(frame);
}

main().catch((e) => console.error(e));
