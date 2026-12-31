import { TILE, frames, sprite, tinted } from "./art.js";
import { ANIM } from "./world.js";
import { DOG_H, DOG_W, GIANT, LIGHT, LONG } from "./levels.js";
import { BIG_CELL_H, BIG_CELL_W, CELL_H, CELL_W, FRAMES, LONG_CELL_W } from "./sprites.js";
import { P, recOf, waist } from "./picture.js";
import { V, blit, g, near, part, spun } from "./view.js";
import * as fx from "./fx.js";
import { sfx, wbSound } from "./sound.js";

const NF = FRAMES.length;
const F = Object.fromEntries(FRAMES.map((name, i) => [name, i]));
const SOUL_MS = 560;
const FLAT_MS = 100;
const FLAT = 2;
const PAWS = 4;
const CHIP_MS = 150;
const GRIP = 7;
const LEAP = 0.6;
const COLD_MS = 1200;
const EASE_MS = 90;
const TOUCH = 0.1;
const TURN_MS = 90;
const SPIN = 1.6;
const SHADES = [[-7], [-14, 0], [-18, -7, 4]];
const sheets = [];
const bigs = [];
const longs = [];
const souls = [];
const order = [];
let art = null;
let L = null;

export function setDogs(level) {
  L = level;
  const sized = L.curtains.length > 0 || L.snack !== null;
  for (let i = 0; i < 8; i++) {
    sheets[i] = sprite(`dog:${i}`);
    souls[i] = sprite(`soul:${i}`);
    bigs[i] = sized ? sprite(`bigdog:${i}`) : null;
    longs[i] = sized ? sprite(`longdog:${i}`) : null;
  }
  art = { shadow: sprite("shadow"), key: sprite("key"), cubes: frames("cube", 5), chunks: frames("cubebit", 4), lantern: frames("lantern", 2), lamp: sprite("lamp:0"), door: sprite(`door:${L.theme}:0`), stone: L.idols.length ? sprite("dog:stone") : null };
}

function dress(r) {
  const c = r.f.c % 8;
  const big = r.f.sz === GIANT && bigs[c];
  const long = r.f.sz === LONG && longs[c];
  r.sheet = big || long || (r.f.a === ANIM.stone && art.stone) || sheets[c];
  r.cw = big ? BIG_CELL_W : long ? LONG_CELL_W : CELL_W;
  r.ch = big ? BIG_CELL_H : CELL_H;
}

function frameOf(r, now) {
  const a = r.f.a;
  if (a === ANIM.stone) return r.pose || 0;
  if (a === ANIM.hang || (r.f.hg > 0 && r.air)) return F.hang;
  if (a === ANIM.stun) return F.stun;
  if (a === ANIM.jump || a === ANIM.roll) return F.jump;
  if (now - r.thudAt < 110) return F.land;
  if (a === ANIM.fall) return F.fall;
  if (a === ANIM.push && !r.f.ps) return Math.floor(now / 130 + r.id) % 2 ? F.push2 : F.push1;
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

function pose(r, frame, x, y, now) {
  const left = x * TILE - r.cw / 2;
  const top = r.up ? y * TILE - 1 : y * TILE - r.ch + 1;
  if (r.f.fl) spun(r.sheet, frame * r.cw, 0, r.cw, r.ch, left, top, Math.floor(r.dist / SPIN) & 3, false);
  else if (now - r.turnAt < TURN_MS) spun(r.sheet, frame * r.cw, 0, r.cw, r.ch, left, top, r.f.l ? 3 : 1, r.up);
  else if (r.up) spun(r.sheet, frame * r.cw, 0, r.cw, r.ch, left, top, 0, true);
  else part(r.sheet, frame * r.cw, 0, r.cw, r.ch, left, top);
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
  return Math.abs(a.x - b.x) < a.half + b.half - TOUCH && Math.abs(a.y - b.y) < DOG_H - TOUCH;
}

function under(r, o) {
  if (touching(r, o)) return ((o.front >> (r.f.c % 8)) & 1) === 1;
  return r.f.ps > 0 && o.f.ps === r.f.ps && (r.f.ps === 1 ? o.x < r.x : o.x > r.x);
}

function live(now) {
  order.length = 0;
  for (const r of P.dogs) if (r && !r.f.in && !r.f.br && !r.mine && !r.gone && !(r.dead && r.dead.hitAt)) order.push(r);
  if (P.mine && !P.mine.f.in && !P.mine.f.br && !P.mine.gone && !P.mine.dead) order.push(P.mine);
  for (const r of order) cling(r, now);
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
    dress(r);
    r.lift = 0;
    if (!r.air && !r.up && r.f.a !== ANIM.hang && r.f.a !== ANIM.roll && !r.f.bb) for (const dx of SHADES[r.f.sz] || SHADES[0]) blit(art.shadow, (r.x + r.dx) * TILE + dx, (r.y + r.dy) * TILE - 1);
  }
  for (const r of order) {
    icing(r, now);
    wetting(r);
    const cube = r.f.fz > 0;
    if (r.f.a === ANIM.stone && !r.stony) r.pose = r.frame % NF;
    r.stony = r.f.a === ANIM.stone;
    r.frame = (r.f.l ? NF : 0) + (cube ? r.pose || 0 : frameOf(r, now));
    if (r.f.nw && Math.floor(now / 110) % 2) g.globalAlpha = 0.45;
    const jig = cube && now - r.chipAt < CHIP_MS ? (Math.floor(now / 35) % 2) * 2 - 1 : 0;
    const left = (r.x + r.dx) * TILE - r.cw / 2 + jig;
    const top = (r.y + r.dy) * TILE - r.ch + 1;
    if (flat(r, now) && !r.up) {
      part(r.sheet, r.frame * r.cw, r.ch - PAWS, r.cw, PAWS, left, top + r.ch - PAWS);
      part(r.sheet, r.frame * r.cw, 0, r.cw, r.ch - PAWS, left, top + FLAT);
    } else pose(r, r.frame, r.x + r.dx + jig / TILE, r.y + r.dy, now);
    g.globalAlpha = 1;
    if (cube) blit(art.cubes[Math.max(0, 5 - r.f.fz)], left, top - 2);
    if (r.f.ps && P.still < 0) strain(r, now);
  }
}

function strain(r, now) {
  const crate = recOf(r.parent);
  if (!crate || Math.abs(crate.vx) > 0.25 || now - r.puffAt < 420) return;
  r.puffAt = now;
  fx.emit(r.x * TILE - (r.f.l ? -4 : 4), (r.y - 1.4) * TILE, 2, fx.SWEAT);
}

function cling(r, now) {
  const by = r.parent === null ? null : recOf(r.parent);
  const dog = !!by && by.kind === "dog";
  const icy = dog && by.f.fz > 0;
  if (icy || (dog && r.f.ps > 0)) r.coldAt = now;
  if (r.mine) return latch(r, now);
  const x = r.x;
  const y = r.y;
  if (r.bornRun === r.run && now - r.coldAt < COLD_MS) {
    const keep = Math.exp((r.clungAt - now) / EASE_MS);
    r.sx *= keep;
    r.sy *= keep;
    const held = r.f.ps > 0 && (!by || (dog && (!icy || by.air)));
    const dx = r.lx - x;
    const dy = r.ly - y;
    const far = dx * dx + dy * dy;
    if ((held || far > LEAP * LEAP) && far < GRIP * GRIP) {
      r.sx = held ? r.atX - x : r.sx + dx;
      r.sy = held ? r.atY - y : r.sy + dy;
    }
  } else r.sx = r.sy = 0;
  r.bornRun = r.run;
  r.clungAt = now;
  r.lx = x;
  r.ly = y;
  r.x = x + r.sx;
  r.y = y + r.sy;
  r.atX = r.x;
  r.atY = r.y;
}

function latch(r, now) {
  const hung = r.f.a === ANIM.hang;
  if (!hung || r.bornRun !== r.run) r.sx = r.sy = 0;
  else if (!r.hung) {
    const dx = r.atX - r.x;
    const dy = r.atY - r.y;
    const near = dx * dx + dy * dy < GRIP * GRIP;
    r.sx = near ? dx : 0;
    r.sy = near ? dy : 0;
  } else {
    const keep = Math.exp((r.clungAt - now) / EASE_MS);
    r.sx *= keep;
    r.sy *= keep;
  }
  r.hung = hung;
  r.bornRun = r.run;
  r.clungAt = now;
  r.x += r.sx;
  r.y += r.sy;
  r.atX = r.x;
  r.atY = r.y;
}

function chunks(r, n) {
  for (let i = 0; i < n; i++) fx.toss(art.chunks[i % art.chunks.length], (r.x + Math.random() - 0.5) * TILE, (r.y - 0.4 - Math.random()) * TILE, (Math.random() - 0.5) * 110, -50 - Math.random() * 60);
}

function icing(r, now) {
  const left = r.f.fz || 0;
  const was = r.ice;
  r.ice = left;
  if (was === left || was === undefined) return;
  const x = r.x * TILE;
  const y = waist(r) * TILE;
  const loud = r.mine ? 1 : near(r.x, r.y);
  if (left > was) {
    r.pose = r.frame % NF;
    r.chipAt = -1e9;
    fx.emit(x, y, 14, fx.FROST);
    sfx("freeze", loud);
  } else if (left) {
    r.chipAt = now;
    chunks(r, 1);
    fx.emit(x, y, 5, fx.SHARD);
    sfx("chip", loud, 1 + (5 - left) * 0.06);
  } else if (r.f.rs === r.run && !P.end) {
    chunks(r, 6);
    fx.emit(x, y, 18, fx.SHARD);
    sfx("thaw", loud);
  }
}

function wetting(r) {
  let wet = false;
  if (r.f.fz) for (const s of L.water) if (r.x > s.x && r.x < s.x + s.w && r.y > s.y + 0.1 && r.y < s.y + s.h + 0.1) wet = true;
  if (wet && !r.wet) fx.emit(r.x * TILE, r.y * TILE - 8, 12, fx.SPLASH);
  r.wet = wet;
}

export function drawLost(now) {
  for (const r of P.dogs) {
    if (!r || r.f.in) continue;
    if (r.gone) {
      const since = now - r.goneAt;
      if (since > SOUL_MS) continue;
      const p = since / SOUL_MS;
      g.globalAlpha = 0.75 * (1 - p);
      stamp(souls[r.f.c % 8], F.jump, r.f.l, r.x + Math.sin(since / 90) * 0.25, floorY(r.up ? r.y + r.tall : r.y) - p * 2.4);
      g.globalAlpha = 1;
    } else if (r.dead && r.dead.hitAt) {
      dress(r);
      pose(r, (r.f.l ? NF : 0) + F.fall, r.x + Math.round(Math.sin(now / 25)) / TILE, r.y, now);
    }
  }
}

export function drawCauses(now) {
  if (!P.death || P.still > 24) return;
  for (const r of P.death.victims) {
    if (!r.dead || !r.dead.hitAt) continue;
    const t = now - r.dead.hitAt;
    const cause = r.dead.cause === "ball" && L.chase && L.chase.kind === "bomb" ? "bomb" : r.dead.cause;
    blit(sprite(`cause:${cause}`), r.x * TILE - 6, (floorY(r.y) - (r.up ? 0 : r.tall)) * TILE - 26 - Math.round(Math.abs(Math.sin(t / 140)) * 2));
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
    if (!r || r.f.in || r.f.br || r.gone || !r.sheet) continue;
    q.drawImage(r.sheet, r.frame * r.cw, 0, r.cw, r.ch, Math.round(r.x * TILE - r.cw / 2) - x0, Math.round(r.y * TILE) - (r.up ? 1 : r.ch - 1) - y0, r.cw, r.ch);
  }
  const S = V.S;
  g.drawImage(night, 0, 0, w, h, Math.round(x0 * S) - V.px, Math.round(y0 * S) - V.py, w * S, h * S);
}

