import { TILE, frames, sprite } from "./art.js";
import { sees, TICK } from "./world.js";
import { BIG, DOG_H, ECHO, GRUMPY, MOTH, SHY } from "./levels.js";
import { CELL_H, CELL_W, FRAMES } from "./sprites.js";
import { P } from "./picture.js";
import { V, blit, facing, fill, g, near, part, seen, shake } from "./view.js";
import * as fx from "./fx.js";
import { hum, sfx } from "./sound.js";

const NF = FRAMES.length;
const FLAP = [0, 1, 2, 1];
const F = Object.fromEntries(FRAMES.map((name, i) => [name, i]));
const eyes = [];
let art = null;
let L = null;
let ball = null;
let turn = 0;
let lastX = null;
let puffAt = 0;

export function setGhosts(level) {
  L = level;
  art = {
    shy: frames("ghost:0", 2), seen: sprite("ghost:1:0"), skid: sprite("ghost:skid"),
    sleep: frames("grumpy:sleep", 2), wake: sprite("grumpy:wake:0"), charge: frames("grumpy:charge", 2),
    moth: frames("moth", 3), echo: sprite("echo"), creep: frames("big:creep", 4), hide: frames("big:shy", 2), lunge: frames("big:lunge", 2),
  };
  const c = L.chase;
  ball = c && c.kind !== "tide" ? (c.kind === "bomb" ? frames(`bigbomb:${c.r}`, 12) : frames(`snowball:${c.r}`, 8)) : null;
  turn = 0;
  lastX = null;
}

function watched(r) {
  for (const d of P.dogs) if (d && !d.f.in && !d.f.dd && sees(L, d.x, d.y, d.f.l, r.x, r.y)) return true;
  return false;
}

function kills(r) {
  if (P.death) for (const v of P.death.victims) if (v.dead && v.dead.killer === r) return v;
  return null;
}

function shy(r, now) {
  const held = kills(r);
  const frozen = !held && (r.f.st === 1 || watched(r));
  if (frozen !== r.shut) {
    r.shut = frozen;
    r.shutAt = now;
    r.slid = frozen && Math.abs(r.vx) + Math.abs(r.vy) > 1.1;
    if (r.slid) sfx("ghost_shy", near(r.x, r.y) * 0.7);
  }
  if (Math.abs(r.vx) + Math.abs(r.vy) > 1.6) r.fledAt = now;
  const x = r.x * TILE;
  const y = r.y * TILE;
  if (frozen) {
    if ((r.slid && now - r.shutAt < 260) || (now - r.shutAt >= 260 && now - r.fledAt < 160)) facing(art.skid, x - 13, y - 8, r.f.l);
    else facing(art.seen, x - 9, y - 7, r.f.l);
    return;
  }
  g.globalAlpha = 0.9;
  facing(art.shy[Math.floor(now / 260) % 2], x - 9, y - 7 + Math.round(Math.sin(now / 240 + r.id) * 1.2), r.f.l);
  g.globalAlpha = 1;
}

function grumpy(r, now) {
  const x = r.x * TILE;
  const y = r.y * TILE;
  if (r.f.st !== 2) {
    const home = Math.abs(r.vx) + Math.abs(r.vy) < 0.4;
    facing(home ? art.sleep[Math.floor(now / 600) % 2] : art.wake, x - 14, y - 16 + (home ? 0 : Math.round(Math.sin(now / 90))), r.f.l);
    return;
  }
  if (now - r.stAt < 260) {
    blit(art.wake, x - 14, y - 16 - Math.round(Math.sin(((now - r.stAt) / 260) * Math.PI) * 5));
    return;
  }
  const img = art.charge[Math.floor(now / 90) % 2];
  if (r.f.l) facing(img, x - (img.width - 18), y - 14, 1);
  else blit(img, x - 18, y - 14);
  if (now - r.puffAt > 90 && !P.death) {
    r.puffAt = now;
    fx.emit(x + (r.f.l ? 10 : -10), y + 4, 1, fx.POOF);
  }
}

function moth(r, now) {
  const hunting = r.f.st === 2;
  blit(art.moth[FLAP[Math.floor(now / (hunting ? 45 : 80) + r.id) % 4]], r.x * TILE - 9, r.y * TILE - 5 + Math.round(Math.sin(now / 130 + r.id * 2) * 1.5));
  if (!hunting) return;
  const x = Math.round(r.x * TILE);
  const y = Math.round(r.y * TILE);
  g.globalAlpha = 0.5 + 0.5 * Math.sin(now / 90);
  fill("#ff5a7a", x - 2, y - 9, 1, 2);
  fill("#ff5a7a", x + 1, y - 9, 1, 2);
  g.globalAlpha = 1;
}

function echo(r, now) {
  const ready = r.f.st !== 0 || kills(r);
  const home = L.ghosts[r.f.i];
  if (!ready && Math.abs(r.x - home.x) + Math.abs(r.y - home.y) < 0.2) return;
  const feet = (r.y + DOG_H / 2 - 0.3) * TILE;
  const frame = r.vy < -2 ? F.jump : r.vy > 2 ? F.fall : Math.abs(r.vx) > 0.5 ? (Math.floor(r.dist / 0.55) % 2 ? F.walk2 : F.walk1) : F.idle;
  if (!ready) g.globalAlpha = 0.3 + 0.12 * Math.sin(now / 160);
  part(art.echo, ((r.f.l ? NF : 0) + frame) * CELL_W, 0, CELL_W, CELL_H, r.x * TILE - 9, feet - CELL_H + 1);
  g.globalAlpha = 1;
  if (now - r.puffAt > 120 && !P.death) {
    r.puffAt = now;
    fx.emit(r.x * TILE, r.y * TILE, 1, fx.WISP);
  }
}

function big(r, now) {
  eyes.length = 0;
  let n = 0;
  for (const d of P.dogs) {
    if (!d) continue;
    n++;
    if (d.f.in || d.f.dd) continue;
    if (d.f.l ? d.x > r.x : d.x < r.x) eyes.push(d.f.c % 8);
  }
  const need = Math.max(1, Math.ceil((P.data.n || n) / 2));
  const st = r.f.st;
  const x = r.x * TILE;
  const y = r.y * TILE;
  const set = st === 1 ? art.hide : st === 2 ? art.lunge : art.creep;
  const beat = st === 1 ? 420 : st === 2 ? 130 : 190;
  blit(set[Math.floor(now / beat) % set.length], x - 38, y - 36 + Math.round(Math.sin(now / (st === 2 ? 110 : 300)) * 1.5));
  const wide = need * 8 - 1;
  const left = Math.max(V.camX + 3, Math.min(V.camX + V.w - wide - 3, x - wide / 2));
  if (seen(r.x, r.y, 9)) for (let k = 0; k < need; k++) blit(sprite(k < eyes.length ? `pip:${eyes[k]}` : "pip:off"), left + k * 8, y - 47);
  if (st === 2 && now - r.puffAt > 700 && !P.death) {
    r.puffAt = now;
    sfx("ghost_big", near(r.x, r.y));
  }
}

export function drawGhosts(now, late) {
  for (const r of P.ghosts) {
    if (!r) continue;
    if ((r.f.g === MOTH) !== late) continue;
    if (r.f.g === SHY) shy(r, now);
    else if (r.f.g === GRUMPY) grumpy(r, now);
    else if (r.f.g === MOTH) moth(r, now);
    else if (r.f.g === ECHO) echo(r, now);
    else if (r.f.g === BIG) big(r, now);
  }
}

export function drawBall(now) {
  if (!ball || !P.ball) return;
  const c = L.chase;
  const { x, y } = P.ball;
  if (lastX !== null && Math.abs(x - lastX) < 3) turn += (x - lastX) / c.r;
  const moving = lastX !== null && Math.abs(x - lastX) > 0.001;
  lastX = x;
  const n = ball.length;
  const f = ((Math.round((turn / (Math.PI * 2)) * n) % n) + n) % n;
  const img = ball[f];
  const wait = !moving && P.clock < 3 * TICK ? (Math.floor(now / 50) % 2) : 0;
  part(img, 0, 0, img.width, img.height / 2 + c.r * TILE + 2, x * TILE - img.width / 2 + wait, y * TILE - img.height / 2);
  if (!moving || P.death) return;
  const loud = near(x, y);
  if (now - puffAt > 70) {
    puffAt = now;
    if (seen(x, y, c.r)) fx.emit((x - 0.5) * TILE, (y + c.r) * TILE, 2, c.kind === "bomb" ? fx.EMBERS : fx.SNOW);
    if (loud > 0.45) shake(60 * loud);
  }
  hum("rumble", loud);
}

export function drawBallMark(now) {
  if (!ball || !P.ball || P.death) return;
  const { x, y } = P.ball;
  const r = L.chase.r;
  const ax = x * TILE;
  if (seen(x, y, r - 0.5)) return;
  const img = sprite(L.chase.kind === "bomb" ? "cause:bomb" : "cause:ball");
  const S = V.S;
  const sx = Math.max(3 * S, Math.min(V.cw - (img.width + 3) * S, ax * S - V.px));
  const sy = Math.max(16 * S, Math.min(V.ch - V.padPx - (img.height + 3) * S, y * TILE * S - V.py - 8 * S));
  g.drawImage(img, Math.round(sx), Math.round(sy) - (Math.floor(now / 160) % 2) * S, img.width * S, img.height * S);
}
