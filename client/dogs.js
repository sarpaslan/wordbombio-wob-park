import { TILE, frames, sprite, tinted } from "./art.js";
import { ANIM } from "./world.js";
import { DOG_H, DOG_W, LIGHT } from "./levels.js";
import { CELL_H, CELL_W, FRAMES } from "./sprites.js";
import { P, recOf } from "./picture.js";
import { V, blit, g, near, part } from "./view.js";
import * as fx from "./fx.js";
import { sfx, wbSound } from "./sound.js";

const NF = FRAMES.length;
const F = Object.fromEntries(FRAMES.map((name, i) => [name, i]));
const SOUL_MS = 560;
const FLAT_MS = 100;
const FLAT = 2;
const PAWS = 4;
const TOUCH = 0.1;
const sheets = [];
const souls = [];
const order = [];
let art = null;
let L = null;

export function setDogs(level) {
  L = level;
  for (let i = 0; i < 8; i++) {
    sheets[i] = sprite(`dog:${i}`);
    souls[i] = sprite(`soul:${i}`);
  }
  art = { shadow: sprite("shadow"), key: sprite("key"), leash: frames("leash", 3), clip: sprite("leash:clip"), lantern: frames("lantern", 2), lamp: sprite("lamp:0"), door: sprite(`door:${L.chapter}:0`) };
}

function frameOf(r, now) {
  const a = r.f.a;
  if (a === ANIM.jump) return F.jump;
  if (now - r.thudAt < 110) return F.land;
  if (a === ANIM.fall) return F.fall;
  if (r.f.ps) {
    const crate = recOf(r.parent);
    const rolling = crate && Math.abs(crate.vx) > 0.25;
    return Math.floor(rolling ? crate.dist / 0.5 : now / 110 + r.id) % 2 ? F.push2 : F.push1;
  }
  if (now - r.landAt < 110 || now - r.popAt < 90) return F.land;
  if (a === ANIM.walk) return Math.floor(r.dist / 0.55) % 2 ? F.walk2 : F.walk1;
  return (now + r.id * 977) % 3400 < 140 ? F.blink : F.idle;
}

function stamp(sheet, frame, left, x, y) {
  part(sheet, ((left ? NF : 0) + frame) * CELL_W, 0, CELL_W, CELL_H, (x - DOG_W / 2) * TILE - 3, y * TILE - CELL_H + 1);
}

const flat = (r, now) => now - r.flatAt < FLAT_MS;

function wobble(r, now) {
  let q = r;
  let px = 0;
  let py = 0;
  let sunk = 0;
  for (let i = 0; i < 9 && q; i++) {
    const p = recOf(q.parent);
    if (!p) break;
    if (p.kind === "crate") {
      if (!q.f.ps) {
        const c = L.crates[p.f.i];
        px = p.dx;
        py = p.dy + (p.tilt && c ? Math.round(((q.x - p.x) / c.w - 0.5) * p.tilt) : 0);
      }
      break;
    }
    if (p.kind === "dog" && flat(p, now)) sunk += FLAT;
    q = p;
  }
  r.dx = px / TILE;
  r.dy = (py + sunk) / TILE;
}

function touching(a, b) {
  return Math.abs(a.x - b.x) < DOG_W - TOUCH && Math.abs(a.y - b.y) < DOG_H - TOUCH;
}

function under(r, o) {
  if (touching(r, o)) return ((o.front >> (r.f.c % 8)) & 1) === 1;
  return r.f.ps > 0 && o.f.ps === r.f.ps && (r.f.ps === 1 ? o.x < r.x : o.x > r.x);
}

function live(now) {
  order.length = 0;
  for (const r of P.dogs) if (r && !r.f.in && !r.mine && !r.gone && !(r.dead && r.dead.hitAt)) order.push(r);
  if (P.mine && !P.mine.f.in && !P.mine.gone && !P.mine.dead) order.push(P.mine);
  for (let i = 1; i < order.length; i++) {
    const r = order[i];
    let k = i;
    for (let j = i - 1; j >= 0; j--) {
      if (under(r, order[j])) k = j;
      else if (touching(r, order[j])) break;
    }
    if (k === i) continue;
    order.copyWithin(k + 1, k, i);
    order[k] = r;
  }
  let seen = 0;
  for (const r of order) {
    r.front = seen;
    seen |= 1 << r.f.c % 8;
    wobble(r, now);
    r.lift = 0;
    if (!r.air) blit(art.shadow, (r.x + r.dx) * TILE - 7, (r.y + r.dy) * TILE - 1);
  }
  if (L.leash) leashes(now);
  for (const r of order) {
    r.frame = (r.f.l ? NF : 0) + frameOf(r, now);
    if (r.f.nw && Math.floor(now / 110) % 2) g.globalAlpha = 0.45;
    const left = (r.x + r.dx - DOG_W / 2) * TILE - 3;
    const top = (r.y + r.dy) * TILE - CELL_H + 1;
    if (flat(r, now)) {
      part(sheets[r.f.c % 8], r.frame * CELL_W, CELL_H - PAWS, CELL_W, PAWS, left, top + CELL_H - PAWS);
      part(sheets[r.f.c % 8], r.frame * CELL_W, 0, CELL_W, CELL_H - PAWS, left, top + FLAT);
    } else part(sheets[r.f.c % 8], r.frame * CELL_W, 0, CELL_W, CELL_H, left, top);
    g.globalAlpha = 1;
    if (r.f.ps && P.still < 0) strain(r, now);
    if (L.leash) blit(art.clip, r.x * TILE - 3.5, (r.y + r.dy) * TILE - 6);
  }
}

function strain(r, now) {
  const crate = recOf(r.parent);
  if (!crate || Math.abs(crate.vx) > 0.25 || now - r.puffAt < 420) return;
  r.puffAt = now;
  fx.emit(r.x * TILE - (r.f.l ? -4 : 4), (r.y - 1.4) * TILE, 2, fx.SWEAT);
}

function leashes(now) {
  let count = 0;
  for (const r of P.dogs) if (r && !r.f.in && !r.f.dd && !r.gone) count++;
  if (count < 2) return;
  let from = null;
  for (let k = 0; k < count; k++) {
    let to = null;
    for (const r of P.dogs) {
      if (!r || r.f.in || r.f.dd || r.gone || (from && r.f.s <= from.f.s)) continue;
      if (!to || r.f.s < to.f.s) to = r;
    }
    if (!to) return;
    if (from) rope(from, to, now);
    from = to;
  }
}

function rope(a, b, now) {
  const ax = a.x * TILE;
  const ay = (a.y - 0.35) * TILE;
  const bx = b.x * TILE;
  const by = (b.y - 0.35) * TILE;
  const len = L.leash * TILE;
  const d = Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2);
  const taut = d > len * 0.94;
  const sag = taut ? 0 : Math.sqrt(Math.max(0, len * len - d * d)) * 0.45;
  const most = Math.max(a.y, b.y) * TILE - 2;
  const n = Math.max(2, Math.round(Math.max(d, len * 0.8) / 3.6));
  const buzz = taut ? (Math.floor(now / 40) % 2) * 0.6 : 0;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t + sag * 4 * t * (1 - t);
    const img = art.leash[taut ? 2 : i % 2];
    blit(img, x - 2, Math.min(y, Math.max(most, ay + (by - ay) * t)) - 2 + (i % 2 ? buzz : -buzz));
  }
  if (taut && !a.taut && !P.death) sfx("leash", near(a.x, a.y) * 0.7);
  a.taut = taut;
}

export function drawLost(now) {
  for (const r of P.dogs) {
    if (!r || r.f.in) continue;
    if (r.gone) {
      const since = now - r.goneAt;
      if (since > SOUL_MS) continue;
      const p = since / SOUL_MS;
      g.globalAlpha = 0.75 * (1 - p);
      stamp(souls[r.f.c % 8], F.jump, r.f.l, r.x + Math.sin(since / 90) * 0.25, floorY(r.y) - p * 2.4);
      g.globalAlpha = 1;
    } else if (r.dead && r.dead.hitAt) stamp(sheets[r.f.c % 8], F.fall, r.f.l, r.x + Math.round(Math.sin(now / 25)) / TILE, r.y);
  }
}

export function drawCauses(now) {
  if (!P.death || P.still > 24) return;
  for (const r of P.death.victims) {
    if (!r.dead || !r.dead.hitAt) continue;
    const t = now - r.dead.hitAt;
    const cause = r.dead.cause === "ball" && L.chase && L.chase.kind === "bomb" ? "bomb" : r.dead.cause;
    blit(sprite(`cause:${cause}`), r.x * TILE - 6, (floorY(r.y) - DOG_H) * TILE - 26 - Math.round(Math.abs(Math.sin(t / 140)) * 2));
  }
}

export function floorY(y) {
  return Math.min(y, (V.camY + V.h - V.pad) / TILE - 0.4);
}

export function drawDogs(now) {
  live(now);
}

export function drawCheer(now) {
  if (!L.door) return;
  let k = 0;
  for (const r of P.dogs) {
    if (!r || !r.f.in) continue;
    const hop = Math.abs(Math.sin(now / 180 + k * 1.3)) * 1.2;
    stamp(sheets[r.f.c % 8], hop > 0.6 ? F.cheer : F.idle, 0, L.door.x + 1 + (k % 2 ? 1 : -1) * (1.2 + Math.floor(k / 2) * 1.6), L.door.y + L.door.h - hop);
    k++;
  }
}

function gone(r) {
  const c = r.parent !== null ? recOf(r.parent) : null;
  return c !== null && c.gone;
}

export function drawCarried(now) {
  const k = P.key;
  if (k && !gone(k)) {
    const held = k.parent !== null;
    if (!held || recOf(k.parent)) blit(art.key, k.x * TILE - 1 + (held ? Math.sin(now / 200) * 0.6 : 0), k.y * TILE + 3 + (held ? 0 : Math.round(Math.sin(now / 300) * 1.5)));
  }
  const l = P.lantern;
  if (!l || gone(l)) return;
  const img = art.lantern[Math.floor(now / 170) % 2];
  const by = l.parent !== null ? recOf(l.parent) : null;
  if (by) by.lift = 19;
  const bob = l.parent === null ? Math.round(Math.sin(now / 300)) : 0;
  blit(img, l.x * TILE - 7, l.y * TILE - 17 + bob);
}

const night = document.createElement("canvas");
const q = night.getContext("2d");

function light(r, x, y, k) {
  const img = sprite(`light:${r}`);
  q.globalAlpha = k;
  if (img.width > 1) q.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
}

function glow(r, x, y) {
  const img = tinted(`light:${r}`, "#ffb84d");
  if (img.width > 1) blit(img, x - img.width / 2, y - img.height / 2);
}

function mask(img, x, y, k) {
  q.globalAlpha = k;
  q.drawImage(img, Math.round(x), Math.round(y));
}

export function drawDark(now) {
  if (!L.dark) return;
  const w = Math.ceil(V.w) + 2;
  const h = Math.ceil(V.h) + 2;
  if (night.width < w || night.height < h) {
    night.width = w;
    night.height = h;
  }
  const x0 = Math.floor(V.camX);
  const y0 = Math.floor(V.camY);
  const beat = Math.floor(now / 260) % 2;
  g.globalAlpha = 0.1;
  const l = P.lantern;
  const ly = l ? l.y * TILE : 0;
  if (l) glow(LIGHT, l.x * TILE, ly);
  for (let i = 0; i < L.lamps.length; i++) if (P.lamps[i] && P.lamps[i].f.on) glow(L.lamps[i].r, L.lamps[i].x * TILE, (L.lamps[i].y - 2.5) * TILE);
  g.globalAlpha = 1;
  q.globalCompositeOperation = "source-over";
  q.globalAlpha = 1;
  q.clearRect(0, 0, w, h);
  q.fillStyle = "rgba(9,10,32,0.86)";
  q.fillRect(0, 0, w, h);
  q.globalCompositeOperation = "destination-out";
  if (l) light(LIGHT, l.x * TILE - x0, ly - y0 + (beat ? 0 : 1), 1);
  for (let i = 0; i < L.lamps.length; i++) if (P.lamps[i] && P.lamps[i].f.on) light(L.lamps[i].r, L.lamps[i].x * TILE - x0, (L.lamps[i].y - 2.5) * TILE - y0, 1);
  for (let i = 0; i < L.lamps.length; i++) if (!P.lamps[i] || !P.lamps[i].f.on) mask(art.lamp, L.lamps[i].x * TILE - x0 - 10, L.lamps[i].y * TILE - y0 - 42, 0.45);
  if (L.door) mask(art.door, (L.door.x + 1) * TILE - x0 - 15, (L.door.y + L.door.h) * TILE - y0 - 34, 0.35);
  q.globalAlpha = 0.45;
  for (const s of L.spikes) q.fillRect(Math.round(s.x * TILE) - x0, Math.round(s.y * TILE) - y0, s.w * TILE, s.h * TILE);
  q.globalAlpha = 0.6;
  for (const r of P.dogs) {
    if (!r || r.f.in || r.gone) continue;
    q.drawImage(sheets[r.f.c % 8], r.frame * CELL_W, 0, CELL_W, CELL_H, Math.round((r.x - DOG_W / 2) * TILE) - 3 - x0, Math.round(r.y * TILE) - CELL_H + 1 - y0, CELL_W, CELL_H);
  }
  const S = V.S;
  g.drawImage(night, 0, 0, w, h, Math.round(x0 * S) - V.px, Math.round(y0 * S) - V.py, w * S, h * S);
}

