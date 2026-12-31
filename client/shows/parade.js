import { INK, TILE, frames, sprite } from "../art.js";
import { V, blit, fill, flipped, part, shake } from "../view.js";
import { beatX, rideY } from "../world.js";
import { R, beatOf, bonk, passed } from "../runner.js";
import { P } from "../picture.js";
import { hum, sfx } from "../sound.js";
import * as fx from "../fx.js";

const ROAD = 192;
const STACK = 168;
const LATE = 0.6667;
const HUSH = 170;
const WAKE = 174;
const JAMB = 2772;
const GATE = 3504;
const RAIL = ROAD - 14;
const WIDE = [-50, -22, 26, 54, 82, 108, 134, 160];
const TALL = [-30, -8, 16, 40, 64, 88, 112, 136];
const BAND = [
  ["mouse", 2, 0, 79.5], ["pig", 3, 3.6, 4.6], ["pig", 3, 5, 79.5], ["duck", 4, 4, 5], ["duck", 4, 8, 10], ["duck", 4, 12, 47.6],
  ["goat", 1, 16, 79.5], ["cat", 0, 32, 79.5], ["rabbit", 5, 48, 79.5], ["sheep", 4, 48, 51.7], ["donkey", 4, 52, 55.7], ["sheep", 4, 56, 59.7],
  ["horse", 6, 60, 63.5], ["sheep", 4, 64, 67.7], ["donkey", 4, 68, 71.7], ["sheep", 4, 72, 79.5], ["chick", 6, 65.3, 72], ["cow", 7, 73, 79.5], ["chick", 6, 73.3, 75.8],
  ["rooster", 2, 112, 131.4], ["pig", 3, 112, 142.95], ["horse", 4, 112, 131.4], ["rabbit", 5, 112, 131.4], ["cow", 6, 112, 131.4], ["goat", 1, 112, 131.4], ["sheep", 0, 112, 131.4], ["cat", 7, 112, 131.4],
  ["rooster", 2, 136, 142.95], ["horse", 4, 136, 142.95], ["rabbit", 5, 136, 142.95], ["cow", 6, 136, 142.95], ["goat", 1, 136, 142.95], ["sheep", 0, 136, 142.95], ["cat", 7, 136, 142.95],
  ["rooster", 2, 176.4, 207], ["pig", 3, 176.4, 207], ["horse", 4, 176.4, 205.5], ["cow", 4, 206, 207.6], ["rabbit", 5, 176.4, 207], ["mouse", 6, 176.4, 207], ["duck", 7, 176.4, 207], ["goat", 1, 176.4, 207],
  ["pig", 3, 224, 229], ["rooster", 2, 224.3, 229], ["horse", 4, 224.6, 229], ["rabbit", 5, 226, 229], ["cow", 6, 226, 229], ["cat", 1, 227, 229],
].map(([who, slot, b0, b1]) => ({ who, slot, b0, b1, img: null }));
const BUMPS = [128, 129.3333, 130.6667];
const LEAPS = [8.4, 12.4, 16.4, 20.4, 24.4, 28.4];
const POOLS = [[21.4, "duckling"], [29.4, "hog"], [37.4, "frog"], [45.4, "duckling"], [65.4, "frog"], [77.4, "hog"]].map(([b, who]) => ({ x: beatX(b) * TILE - 11, b, who, img: null }));
const BELLS = [160, 162, 164, 166];
const EWES = [[81.67, 83.3], [84, 85.3], [89.67, 91.3], [92, 93.3], [97.67, 99.3], [100, 102]];
const ASSES = [[86, 86.7], [94, 94.7], [97.9, 99.3], [100.3, 102]];
const HOMES = [[700, 44, 44], [708, 54, 52], [717, 44, 40], [725, 52, 48], [734, 46, 42]];
const WINDOWS = HOMES.flatMap(([x, w, h]) => [13, w - 8].map((d) => [x * TILE - 7 + d, ROAD - h - 26 + 34]));
const SIZES = [3, 5, 7, 9, 12, 15, 18, 22];
const SLOW = [174.45, 174.75, 175.75, 176.1];
const HIGH = [220.4, 220.85, 222.4, 222.9];
const HAYFX = { angle: -Math.PI / 2, spread: 2.6, speed: 95, life: 900, gravity: 130, size: 2, jitter: 16, colors: ["#e2a93a", "#ffd873", "#ad7428"] };
const HEATFX = { angle: -Math.PI * 0.8, spread: 0.9, speed: 34, life: 460, gravity: -6, size: 2, jitter: 8, colors: ["#f0b070", "#d08850", "#ffd8a0"] };
const DRIP = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 46, life: 480, gravity: 90, size: 2, jitter: 12, colors: ["#dff4f4", "#8cc0cc", "#ffffff"] };
const A = {};
const kicked = { fence: -1, bucket: -1 };
const rung = [-9, -9, -9, -9];
let L = null;

const at = (b) => beatX(b) * TILE;
const clip = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const rise = (b, b0, b1, quick, slow) => Math.min(clip((b - b0 + quick) / quick), clip((b1 + slow - b) / slow));
const swing = (b) => {
  const q = b - Math.floor(b);
  return q < 0.17 || (q >= LATE && q < LATE + 0.15) ? 1 : 0;
};
const half = (b) => (b - Math.floor(b) < LATE ? 0 : 1);
const still = () => (R.beat < HUSH ? R.beat : R.beat < WAKE ? HUSH : R.beat);
const pinned = () => (Math.min(WAKE, Math.max(HUSH, R.beat)) - HUSH) * 3 * TILE;
const lively = () => (R.beat >= 191 && R.beat < 192 ? 191.05 : R.beat);
const on = (x0, x1) => x1 > V.camX && x0 < V.camX + V.w;

function rows(img, x, y, floor) {
  if (y < floor) part(img, 0, 0, img.width, Math.min(img.height, floor - y), x, y);
}

function hatAt(q, x, y, b) {
  if (b < 112 || (b > 142.95 && b < 224)) return;
  let lift = 0;
  if (b >= 128 && b < 131.4) for (let i = 0; i < BUMPS.length; i++) {
    const t = (b - BUMPS[i] - (q.slot & 1) * 0.12) / 0.75;
    if (t > 0 && t < 1) lift = 4 * t * (1 - t) * (14 + ((q.slot * 5) % 9));
  }
  const side = b > 136 && b < 143 ? ((q.slot * 3) % 5) - 2 : 0;
  blit(A.hat, x + 6 + side + (lift ? (q.slot & 1 ? 3 : -3) : 0), y - 11 - lift);
}

function stumble(slot, b) {
  let dx = 0;
  for (let i = 0; i < BUMPS.length; i++) {
    const t = b - BUMPS[i];
    if (t > 0 && t < 0.9) dx = Math.sin(clip(t / 0.9) * Math.PI) * ((slot + i) & 1 ? 9 : -9);
  }
  return dx;
}

function player(q, b, inside) {
  const up = rise(b, q.b0, q.b1, 0.3, q.b1 > 142 && q.b1 < 143 ? 0.12 : 0.4);
  if (up <= 0) return;
  const run = b > 176 && b < 208;
  const t = run ? lively() : b;
  const spots = V.portrait ? TALL : WIDE;
  let x = R.x * TILE + spots[q.slot] + Math.round(Math.sin(t * 0.19 + q.slot * 1.7) * 3);
  let floor = ROAD;
  if (inside) {
    x = Math.min(x, GATE - (7 - q.slot) * 23) + (b >= 128 && b < 131.4 ? stumble(q.slot, b) : 0);
    if (x < JAMB + 14) return;
    floor = RAIL;
  }
  const f = run ? Math.floor(t * 2 + q.slot * 0.5) & 1 : half(t) ^ (q.slot & 1);
  const hop = run ? Math.round(Math.abs(Math.sin((t + q.slot * 0.31) * Math.PI)) * 6) : swing(t + (q.slot & 1) * 0.5) * 2;
  const proud = q.who === "pig" && b > 14 && b < 16.2 ? ease((b - 14) / 1.2) * (1 - ease((b - 15.95) / 0.2)) * 12 : 0;
  const y = floor - Math.round(((inside ? 24 : 32) + (run ? 2 : 0)) * up + proud) - hop;
  if (!on(x - 16, x + 16)) return;
  rows(q.img[q.who === "pig" && b > 14.9 && b < 16 ? 1 : f], x - 14, y, floor);
  if (inside || b >= 224) hatAt(q, x - 14, y, b);
  if (run && R.beat === t && Math.random() < 0.06) fx.emit(x, ROAD - 8, 1, HEATFX);
}

function band(inside) {
  const b = R.beat;
  if (inside !== (b >= 112 && b < 144)) return;
  for (let i = 0; i < BAND.length; i++) if (b > BAND[i].b0 - 0.4 && b < BAND[i].b1 + 0.5) player(BAND[i], b, inside);
}

function lookout(x, y, wide, blink) {
  const s = wide ? 5 : 4;
  if (blink) {
    fill("#c9bfa8", x, y + 1, s, 1);
    fill("#c9bfa8", x + s + 2, y + 1, s, 1);
    return;
  }
  fill("#f6ecd4", x, y, s, s);
  fill("#f6ecd4", x + s + 2, y, s, s);
  fill("#1c1420", x + 1, y + 1, 2, 2);
  fill("#1c1420", x + s + 3, y + 1, 2, 2);
}

function darkBarn() {
  const b = R.beat;
  if (b < 100 || b >= 112) return;
  const x1 = V.camX + V.w;
  if (x1 < JAMB) return;
  fill("#23161f", JAMB - 2, V.camY - 2, x1 - JAMB + 4, ROAD - V.camY + 2);
  for (let i = 0; i < 7; i++) {
    const open = 110.4 + ((i * 3) % 7) * 0.17;
    if (b > open) lookout(JAMB + 24 + i * 23, RAIL - 18 - ((i * 5) % 9), b > 111.5, b < open + 0.1);
  }
}

function pot() {
  const b = R.beat;
  if (b < 130.7 || b > 132) return;
  const x = R.x * TILE + (V.portrait ? TALL : WIDE)[2] - 10;
  const y = RAIL - 34;
  const t = (b - 130.7) / 0.6333;
  if (t < 1) blit(A.pot, x, y - 60 + 60 * t * t);
  else rows(A.pot, x, y + (b > 131.5 ? (b - 131.5) * 60 : 0), RAIL);
  if (passed(131.3333)) fx.emit(x + 10, y + 4, 6, fx.DUST);
}

function hatsHang() {
  const b = R.beat;
  if (b < 142.95 || b > 144) return;
  const drop = b < 143.45 ? 0 : (b - 143.45) * (b - 143.45) * 260;
  for (let i = 0; i < 8; i++) {
    const x = GATE - (7 - i) * 23;
    const y = RAIL - 35 + drop;
    if (y < RAIL - 4) rows(A.hat, x - 8, y, RAIL);
  }
}

function snail() {
  const b = R.beat;
  if (b < 9) blit(A.snail[Math.floor(b) & 1], at(1.7) + b * 1.6, ROAD - 13);
  else if (b > 215) blit(A.snail[2], 704 * TILE, ROAD - 13);
}

function lamb() {
  const b = R.beat;
  if (b > 42) return;
  const own = Math.max(6.2, Math.min(32.6, b + (V.portrait ? 1.7 : 2.1)));
  const x = at(own);
  let y = ROAD;
  let f = own > 6.2 ? Math.floor(b * 3) & 1 : 0;
  if (own >= 32.6) {
    f = 3;
    y -= swing(b) * 2;
  }
  for (let i = 0; i < LEAPS.length; i++) {
    const t = own - LEAPS[i];
    if (t > 0 && t < 1.4) {
      y -= (9 * t - 6.4 * t * t) * TILE;
      f = 2;
    }
  }
  if (on(x - 14, x + 14)) blit(A.lamb[f], x - 12, y - 19);
}

function props() {
  const b = R.beat;
  if (b > 50) return;
  blit(A.puddle, at(17) - 17, ROAD - 2);
  const low = R.y > 23.4;
  if (passed(17) && low) {
    fx.emit(at(17), ROAD - 2, 22, fx.SPLASH);
    sfx("bubble", 0.4, 1.3);
  }
  if (passed(25)) {
    kicked.bucket = low ? b : -1;
    if (low) {
      fx.toss(A.bucket, at(25), ROAD - 8, 120, -110);
      sfx("latch", 0.7, 0.8);
    }
  }
  if (passed(41)) {
    kicked.fence = low ? b : -1;
    if (low) {
      sfx("crack", 0.4, 1.3);
      fx.emit(at(41), ROAD - 4, 8, fx.DUST);
    }
  }
  if (!(kicked.bucket > 0 && b >= kicked.bucket)) blit(A.bucket, at(25) - 7, ROAD - 13);
  blit(A.fence[kicked.fence > 0 && b >= kicked.fence ? 1 : 0], at(41) - 14, ROAD - 17);
}

function pools() {
  const b = R.beat;
  if (b > 80) return;
  for (let i = 0; i < POOLS.length; i++) {
    const q = POOLS[i];
    if (!on(q.x, q.x + 22)) continue;
    const t = b - q.b;
    const duck = t > -0.45 && t < 1 ? 5 : 0;
    const y = ROAD + 1 + swing(b + (i & 1) * 0.5) + duck;
    part(q.img[t > -1.4 && t < 1.6 ? 1 : 0], 0, 0, 22, ROAD + 13 - y, q.x, y);
  }
}

const TOPS = [];

function chicks() {
  const b = R.beat;
  if (b < 62 || b > 76) return;
  for (let i = 0; i < 8; i++) {
    const goal = 68 + (i >> 1) + (i & 1) * LATE;
    const lead = i === 7 ? 16 : 34 + i * 9;
    const x = Math.min(at(goal), R.x * TILE + lead + 4);
    const out = i === 7 ? 64.9 : 63.6 + i * 0.13;
    if (b < out) continue;
    const there = x >= at(goal);
    let y = ROAD;
    for (let k = 0; k < 8; k++) if (x > TOPS[k][0]) y = TOPS[k][1];
    const t = b - goal;
    if (there) y -= t > 0 && t < 0.8 ? Math.sin((t / 0.8) * Math.PI) * 18 : 0;
    else y -= Math.abs(Math.sin((b + i * 0.21) * Math.PI * 1.5)) * 6 * (b - out < 0.3 ? 2 : 1);
    if (x > at(64.9) - 4 && x < at(65.9) + 4) y -= 8;
    if (there && (t < 0 || t > 0.8)) continue;
    blit(A.peep[t > 0 ? 2 : Math.floor(b * 4 + i) & 1], x - 6, y - 12);
  }
}

function washing() {
  const b = R.beat;
  if (b < 72 || b > 102) return;
  line(at(81.2) + 5, "long", "sock", b, 81.2);
  line(at(97) + 6, "dots", "sock", b, 97);
  const x = at(89) + 6;
  if (!on(x, x + 40)) return;
  const up = rise(b, 87, 88.1, 0.12, 0.9);
  const f = b >= 87 && b < 87.6 ? 1 : b < 88.1 ? 0 : 2;
  if (up > 0) rows(A.neck[f], x - 4, STACK + 6 - 34 * up, STACK + 8);
  blit(A.wash.shirt[flap(b, 89)], x, STACK + 1);
}

function flap(b, b0) {
  if (b > b0 - 0.2 && b < b0 + 3) return Math.floor(b * 6) % 3;
  const q = Math.floor(b + 0.2) & 3;
  return q === 3 ? 1 : q;
}

function line(x, one, two, b, b0) {
  if (!on(x, x + 44)) return;
  blit(A.wash[one][flap(b, b0)], x - 2, STACK + 1);
  part(A.wash[two][flap(b + 1, b0)], 0, 0, 13, 34, x + 23, STACK + 1);
}

function chat(spans, b) {
  for (let i = 0; i < spans.length; i++) if (b >= spans[i][0] && b < spans[i][1]) return Math.floor(b * 3) & 1;
  return -1;
}

function gossip() {
  const b = R.beat;
  if (b < 78 || b > 105) return;
  const ewe = chat(EWES, b);
  const ass = chat(ASSES, b);
  for (let i = 0; i < 3; i++) {
    const last = i === 2;
    const from = last ? 97.2 : 81.2 + i * 8;
    const x0 = last ? at(102.1) : at(86.1 + i * 8);
    const x1 = last ? at(103.5) : at(88.1 + i * 8) - 8;
    const gone = last ? 103 : 87 + i * 8;
    const up = rise(b, from, gone, 0.4, 0.14);
    const other = rise(b, from + 0.6, gone, 0.4, 0.1);
    const near = last && b > 98 ? 4 : 0;
    const laugh = last && b > 100.4;
    if (up > 0) blit(A.ewe[laugh && ewe > 0 ? 2 : ewe > 0 ? 1 : 0], x0 - 17 + near, STACK + 8 - 38 * up - (ewe > 0 ? 1 : 0));
    if (other > 0) blit(A.ass[laugh && ass > 0 ? 2 : ass > 0 ? 1 : 0], x1 - 17 - near, STACK + 8 - 40 * other - (ass > 0 ? 1 : 0));
  }
}

function tube(x, y0, y1) {
  if (y1 <= y0) return;
  fill(INK, x - 15, y0, 30, y1 - y0);
  fill("#efe9e0", x - 14, y0, 28, y1 - y0);
  fill("#ffffff", x - 14, y0, 4, y1 - y0);
  fill("#c4bccb", x + 6, y0, 8, y1 - y0);
}

function closeUps() {
  const b = R.beat;
  if (b < 94 || b > 107) return;
  const y = R.y * TILE;
  const base = Math.min(y, STACK);
  if (b < 98) {
    const k = rise(b, 95, 95.8, 0.14, 1.1);
    if (k <= 0) return;
    const x = R.x * TILE + (V.portrait ? 18 : 38);
    const low = V.camY + V.h;
    const top = low + (STACK - 66 - low) * k;
    tube(x + 51, top + 46, low + 4);
    part(A.honk[b >= 95 && b < 95.8 ? 1 : 0], 0, 0, 71, 56, x, top);
    return;
  }
  const cy = base - 62;
  const right = b < LATE + 103 ? rise(b, 103, 104, 0.12, 0.1) : 0;
  if (right > 0) blit(A.honk[b >= 103 ? 1 : 0], V.camX + V.w - 92 * right, cy);
  const left = b >= 103.6 ? rise(b, 103.6667, 104.3, 0.05, 1.4) : 0;
  if (left > 0) flipped(A.honk[b < 104.3 ? 1 : 0], V.camX - 96 + Math.min(88, R.room - 9) * left, cy + 6);
}

function henhouse(s) {
  const t = R.beat - s.b;
  const big = s.b === 54;
  const mid = (s.x + s.w / 2) * TILE;
  let f = s.b === 52 ? 0 : R.beat >= 53 ? 2 : R.beat >= 52 ? 1 : 0;
  let y = ROAD - 13 - (t < 0 && t > -8 ? swing(R.beat) : 0);
  const sit = t < 0.45 ? 0 : 1;
  if (t >= 0 && t < (big ? 0.95 : 0.45)) f = 3;
  else if (t > 0) {
    f = big && t < 2.4 ? 4 : 2;
    y -= big ? 17 : 6;
  }
  if (big && t > 0.95) blit(A.eggbig, mid - 13, ROAD + 12 - 29);
  else if (!big && sit) blit(A.egg, mid - 5, ROAD + 12 - 15);
  blit(A.hen[f], mid - 15, y);
  blit(big ? A.nestbig : A.nest, mid - (big ? 15 : 11), ROAD + 3);
  if (passed(s.b)) fx.emit(mid, ROAD, big ? 14 : 8, HENFX);
  if (big && passed(55)) fx.emit(mid, ROAD - 10, 16, HENFX);
}

const HENFX = { angle: -Math.PI / 2, spread: 2.8, speed: 56, life: 900, gravity: 40, size: 2, jitter: 8, colors: ["#e88c56", "#c9603a", "#fff6e4"] };
const WOOL = { ...HENFX, colors: ["#fffaf0", "#efe0cc", "#c4a894"] };

function drum(s) {
  const t = R.beat - s.b;
  const hit = t >= 0 && t < 0.3;
  const x = (s.x + s.w / 2) * TILE;
  if (s.kind === "hen") henhouse(s);
  else if (s.kind === "tuba") {
    part(A.tubadrum[hit ? 1 : 0], 0, 0, 30, 18, x - 15, ROAD - 6);
    if (passed(s.b)) fx.emit(x, ROAD - 2, 12, fx.PUFF_R);
  } else if (s.kind === "sheep") {
    const last = s.b === 199;
    const f = hit ? 1 : last && t >= 0.3 ? 2 : 0;
    flipped(A.woolly[f], x - 15, ROAD - 8 + (f === 2 ? -2 : 0) - (t < 0 ? swing(R.beat + (s.b & 1) * 0.5) : 0) - 5);
    if (passed(s.b)) fx.emit(x, ROAD - 2, last ? 18 : 7, WOOL);
  } else blit(A.boom[hit ? 1 : 0], x - 12, ROAD - 3);
}

function crew(s) {
  let lag = 0.35;
  let n = -1;
  for (let i = 0; i < P.dogs.length; i++) if (P.dogs[i]) n++;
  if (n > 0) {
    const free = (V.w / TILE) * 0.3 - 1;
    const step = n > 1 ? Math.max(0.75, Math.min(2, free / n)) : 2;
    lag += (Math.max(1.4, step) + (n - 1) * step) / 3;
  }
  return s.b + 3 * ease((R.beat - s.b - lag) / 2.4);
}

function cow(s) {
  const b = R.beat;
  const head = Math.max(s.b, Math.min(s.b + 3, b));
  const tail = b < s.b ? s.b : Math.min(head, crew(s));
  const x1 = at(head);
  const x0 = at(tail);
  if (!on(x0 - 40, x1 + 48)) return;
  const y1 = rideY(s, head) * TILE;
  const y0 = rideY(s, tail) * TILE;
  const walk = b > s.b && b < s.b + 3;
  const trot = tail > s.b && tail < s.b + 2.98;
  for (let i = 0; i < 2; i++) {
    const long = ROAD - y1 - 11;
    const dx = walk ? ((Math.floor(b * 3) + i) & 1 ? 3 : -2) : 0;
    if (long > 2) part(A.leg, 0, 40 - long, 7, long, x1 - 3 + i * 9 + dx, ROAD - long);
  }
  rows(A.rear[trot ? Math.floor(b * 5) & 1 : 0], x0 - 36, y0 - 7, ROAD);
  const from = x0 - 14;
  const to = x1 + 2;
  for (let x = from; x < to; x += 4) {
    const y = rideY(s, Math.max(s.b, Math.min(s.b + 3, beatOf(x / TILE)))) * TILE;
    part(A.mid, (((x - from) % 60) + 60) % 60 & 63, 0, Math.min(4, to - x), 16, x, y - 1);
  }
  const ring = b >= s.b + 3 && b < s.b + 4.2 ? (Math.floor((b - s.b) * 6) & 1 ? 1 : -1) : 0;
  rows(A.cow[b > s.b - 0.1 && b < s.b + 3 ? 1 : 0], x1 - 5 + ring, y1 - 16 - (b < s.b ? swing(b) : 0), ROAD);
}

function leavesUp() {
  const b = R.beat;
  if (b < 126 || b > 175.9) return;
  const off = (still() * 11) % 128;
  const d = V.camX - R.x * TILE;
  const x0 = V.camX - (d - Math.round(d));
  for (let x = -off; x < V.w + 8; x += 128) blit(A.leaves, x0 + x, V.camY - (V.portrait ? 0 : 6));
}

const ASLEEP = [at(145), at(153), at(149), 461 * TILE + 2, at(157), 494 * TILE + 6];

function busy(x) {
  for (let i = 0; i < ASLEEP.length; i++) if (Math.abs(x - ASLEEP[i]) < (i < 2 ? 20 : 13)) return true;
  return false;
}

function peepers() {
  const b = still();
  if (b < 145 || b > 166.5) return;
  for (let i = 0; i < 4; i++) {
    const x = R.x * TILE + (V.portrait ? TALL : WIDE)[i + 1] + 2;
    if (x < 3600 || x > 500 * TILE - 12 || busy(x + 5)) continue;
    const up = Math.min(clip((b - 145.5 - i * 0.6) / 0.3), clip((166 - i * 0.2 - b) / 0.2));
    if (up < 0.5) continue;
    const scared = b > 159 && b < 161.6;
    lookout(x, ROAD - 9 - (scared ? 0 : swing(b + i * 0.25) * 2), scared, !scared && Math.floor(b * 2 + i * 3) % 9 === 0);
  }
}

function snore(b) {
  if (b < 158.95) return 1.5 - 1.5 * Math.cos((b - 144) * Math.PI * 0.5);
  if (b < 161) return 1.5 + 5.6 * ease((b - 158.95) / 2);
  if (b < 162) return 7.1 - 5.6 * (b - 161);
  if (b < 166) return 1.5 + 1.5 * Math.sin((b - 162) * Math.PI * 0.5);
  return 1.5 + 3.4 * ease((b - 166) / 4);
}

const bullX = () => R.x * TILE + (V.portrait ? -14 : 8) + 5.8 * Math.max(0, HUSH - R.beat);

function sleeper(cut) {
  const b = R.beat;
  const x = bullX();
  if (b < 144 || x > V.camX + V.w) return;
  const s = snore(Math.min(HUSH, b));
  const heave = Math.round(s * 0.7);
  const up = b >= WAKE ? ease((b - WAKE) / 0.35) * 16 : 0;
  chunk(A.body, x + 62, ROAD - 86 - heave, cut);
  const y = ROAD - 70 - (heave >> 1) - up;
  if (up > 1) {
    fill(INK, x + 25, ROAD - 30, 70, 30);
    fill("#443354", x + 26, ROAD - 30, 68, 30);
    fill(INK, x + 54, ROAD - 14, 12, 14);
  }
  chunk(A.face, x, y, cut);
  if (b >= 173) blit(A.eye[b < 173.86 ? 0 : 1], x + 24, y + 24);
  if (b >= 173.6667) blit(A.eye[b < 173.86 ? 0 : 1], x + 70, y + 24);
  if (b < 173) {
    const i = Math.max(0, Math.min(7, Math.round(s)));
    const r = SIZES[i];
    blit(A.snot[i], x + 44 - r * 1.5 - 2, y + 58 - r * 1.35 - 2);
  } else if (passed(173)) fx.emit(x + 32, y + 48, 16, DRIP);
}

function chunk(img, x, y, cut) {
  const sx = Math.max(0, Math.ceil(cut - x));
  if (sx >= img.width || y >= ROAD) return;
  part(img, sx, 0, img.width - sx, Math.min(img.height, Math.round(ROAD - y)), x + sx, y);
}

function hideNotes() {
  const b = R.beat;
  if (b < 167 || b >= WAKE) return;
  const x = b < 169.25 ? R.x * TILE + 62 : R.x * TILE + 12;
  sleeper(b < 169.25 ? x : -1e9);
  strips(x, V.camX + V.w + 2, COOL);
}

const COOL = ["#9cc9cc", "#5f97aa", "#3d6c88", "#243c5c", "#1f3452"];
const HOT = ["#ffe2a0", "#f3a856", "#c56e3c", "#7c3834", "#68292d"];
const DIM = ["#dcdcae", "#98ac86", "#5f7e78", "#443c62", "#383254"];

function nightGround() {
  const b = R.beat;
  if (b < 158 || b > 175.3) return;
  strips(505 * TILE, V.camX + V.w + 2, COOL);
}

function strips(x, x1, look) {
  const w = x1 - x;
  if (w <= 0) return;
  fill(look[3], x, ROAD + 7, w, 5);
  fill(look[4], x, ROAD + 12, w, Math.max(0, V.camY + V.h - ROAD - 12));
  fill(INK, x, ROAD, w, 1);
  for (let i = 0; i < 3; i++) fill(look[i], x, ROAD + 1 + i * 2, w, 2);
}

function lateGround() {
  const b = R.beat;
  if (b < 212 || b > 229) return;
  const seam = 680 * TILE;
  if (b < 221.4) strips(seam, Math.min(686 * TILE, V.camX + V.w + 2), HOT);
  else strips(V.camX - 2, seam, DIM);
}

const dusted = (x) => R.beat >= SLOW[0] && V.camX + edge(R.beat, SLOW) < x;

function heap() {
  const b = R.beat;
  if (b < 160 || b > 174.9) return;
  const x = at(HUSH) + pinned() + (V.portrait ? 4 : 8);
  if (dusted(x)) return;
  const y = ROAD - 15;
  const up = b < 169.95 ? 0 : b < 173.4 ? 1 : 1 - ease((b - 173.4) / 0.45);
  if (up > 0) rows(A.neck[b < 173.3 ? 1 : 2], x + 4, y + 8 - 32 * up, ROAD);
  else if (b < HUSH) blit(A.feather, x + 14, y - 9);
  blit(A.heap, x, y);
}

function hayPile(x, y) {
  const b = still();
  if (R.beat >= WAKE) return;
  const f = b >= HUSH ? 0 : half(b) ^ 1;
  blit(A.haypile[f], x - 16, y - 20 - (b < HUSH && b - Math.floor(b) < 0.3 ? 2 : 0));
}

function chimes() {
  const b = R.beat;
  if (b < 150 || b > 170) return;
  for (let i = 0; i < 4; i++) {
    const x = at(BELLS[i]);
    if (passed(BELLS[i])) rung[i] = R.y < 23.3 ? b : -9;
    if (!on(x - 16, x + 16)) continue;
    const t = b - rung[i];
    const f = t >= 0 && t < 1.6 ? [1, 0, 2, 0][Math.floor(t * 5) & 3] : 0;
    fill("#8c3034", x - 1, V.camY - 2, 2, 142 - V.camY);
    blit(A.bell[f], x - 14, 139 - (t >= 0 && t < 0.2 ? 3 : 0));
  }
}

function edge(b, times) {
  return b < times[1] ? (V.w + 60) * (1 - ease((b - times[0]) / (times[1] - times[0]))) - 60 : -60;
}

function across(img, core, dark, times) {
  const b = R.beat;
  if (b < times[0] || b > times[3]) return;
  const x0 = edge(b, times);
  const x1 = b < times[2] ? V.w + 60 : (V.w + 120) * (1 - ease((b - times[2]) / (times[3] - times[2]))) - 60;
  const from = V.camX + x0;
  const to = V.camX + x1;
  if (to <= from) return;
  const soft = b < times[1] ? 26 : 0;
  fill(core, from + soft, V.camY - 2, to - from - 26 - soft, V.h + 4);
  for (let i = 0; i < 3; i++) fill(dark, from + 40 + ((i * 71 - b * 60) % 60), V.camY + V.h * (0.2 + i * 0.28), Math.max(0, Math.min(90, to - from - 130)), 3);
  for (let y = -10, i = 0; y < V.h; y += 30, i++) {
    blit(img[i % 3], from - 4 + (i & 1) * 8, V.camY + y);
    if (b >= times[2]) blit(img[(i + 1) % 3], to - 52 + (i & 1) * 8, V.camY + y);
  }
}

function above(img, core, dark, times) {
  const b = R.beat;
  if (b < times[0] || b > times[3]) return;
  const y1 = b < times[1] ? (V.h + 40) * ease((b - times[0]) / (times[1] - times[0])) - 20 : V.h + 20;
  const y0 = b < times[2] ? -20 : (V.h + 40) * ease((b - times[2]) / (times[3] - times[2])) - 20;
  const top = V.camY + y0;
  const low = V.camY + y1;
  if (low <= top) return;
  const soft = b < times[2] ? 0 : 22;
  fill(core, V.camX - 2, top + soft, V.w + 4, low - top - 22 - soft);
  for (let i = 0; i < 5; i++) {
    const y = ((((i * 53 + b * 130) % 150) + 150) % 150) * (V.h / 130) - 10;
    if (y > y0 + 26 && y < y1 - 30) fill(dark, V.camX + ((i * 67) % V.w) - 20, V.camY + y, 40, 3);
  }
  for (let x = -14, i = 0; x < V.w; x += 38, i++) {
    blit(img[i % 3], V.camX + x, low - 44 + (i & 1) * 5);
    if (b >= times[2]) blit(img[(i + 1) % 3], V.camX + x, top - 4 + (i & 1) * 5);
  }
}

const HOPS = [180.9, 188.9];

function bull(t, k) {
  const b = R.beat;
  if (b < SLOW[1] + 0.1) return;
  const done = b >= 220;
  const time = lively();
  const calm = V.portrait ? 16 : R.room * 0.8;
  const near = calm + (R.room + 4 - calm) * (V.portrait ? 0.75 : 0.6) * R.peek + R.mood * 5;
  const lunge = ease((b - 218.9) / 1.1);
  let nose = V.camX - 14 + (near + 14 + (R.room + 14 - near) * lunge) * clip(t < 2 ? k : 1);
  if (done) nose = at(220) + 14;
  const mine = beatOf((nose - 30) / TILE);
  const hit = bonk(mine);
  const trip = hit < 1 && !done ? Math.sin(hit * Math.PI) * 12 : 0;
  nose -= trip;
  let y = ROAD - 61 - Math.round(Math.abs(Math.sin(time * Math.PI)) * 4);
  for (let i = 0; i < HOPS.length; i++) {
    const q = (mine - HOPS[i] + 0.3) / 1.6;
    if (q > 0 && q < 1) y -= 4 * q * (1 - q) * 16;
  }
  if (done) y = ROAD - 61;
  const nod = done ? (b < 220.4 ? -14 : -8) : lunge > 0.4 ? 10 : Math.round(Math.sin(time * Math.PI * 2 + 1) * 2);
  if (nose < V.camX - 20) return;
  if (b < 220 && Math.random() < 0.5 && R.beat === time) fx.emit(nose - 60, ROAD - 3, 1, HEATFX);
  blit(A.run[done ? 3 : Math.floor(time * 3) & 3], nose - 100, y);
  const hx = nose - 56;
  const hy = y - 6 + nod;
  A.hatX = hx + 36;
  A.hatY = hy - 6;
  if (b > 193.1 && b < 220.3) flipped(A.neck[hit < 0.5 ? 1 : 0], A.hatX, A.hatY);
  blit(A.garland[half(time)], hx - 4, hy + 12);
  blit(A.bull[hit < 0.8 || (done && b < 220.5) ? 2 : (b >= 190.9 && b < 192.3) || Math.floor(b / 4) % 3 === 1 ? 1 : 0], hx, hy);
  if (!done && (b - 176) % 4 > 2.6) blit(A.sweat, hx + 58, hy + 22 + ((b - 176) % 4 - 2.6) * 8);
  if (b < 219) hum("rumble", 0.12 + R.mood * 0.15);
}

function fenceGoose() {
  const b = R.beat;
  if (b < 190.4 || b > 193.1) return;
  const x = at(192) - 14;
  const y = 168 - 36;
  if (b < 192) {
    const up = ease((b - 190.5) / 0.5);
    rows(A.goose[b >= 191.3333 && b < 191.75 ? 1 : b < 191.3333 ? 0 : 2], x, y + 38 * (1 - up), 168);
    return;
  }
  const t = clip((b - 192) / 1.1);
  const px = x + (A.hatX - x) * t;
  const py = y + (A.hatY - y) * t - Math.sin(t * Math.PI) * 34;
  blit(A.fly[Math.floor(b * 5) & 1], px, py);
}

function flight() {
  const b = R.beat;
  const roof = L.door.x * TILE + 8 - 20;
  const top = ROAD - 32 - 37;
  if (b > 220.3 && b < 226.6) {
    const t = clip((b - 220.3) / 6.3);
    const x0 = at(220) - 6;
    const x = x0 + (roof - x0) * t;
    const y = 100 - Math.sin(clip(t * 1.25) * Math.PI) * 74 + (top - 100) * ease((t - 0.5) * 2);
    flipped(A.fly[Math.floor(b * 4) & 1], x - 6, y + 8);
    return;
  }
  if (b < 226.6) return;
  let f = 0;
  if (b >= 230 && b < 230.42) f = 1;
  else if (b >= 230.42 && b < 231) f = 2;
  else if (b >= 231 && b < 231.7) f = 1;
  else if (b >= 231.7) f = 2;
  blit(A.goose[f], roof, top);
}

function village() {
  const b = R.beat;
  if (b < 214) return;
  for (let i = 0; i < WINDOWS.length; i++) {
    const x = WINDOWS[i][0];
    const y = WINDOWS[i][1];
    if (!on(x, x + 10) || b < 228.3 + ((i * 5) % 12) * 0.11) continue;
    const awake = b >= 231.05 || (b >= 230.08 && i === 1);
    if (!awake) {
      fill("#2a2444", x, y, 9, 10);
      continue;
    }
    fill("#ffd48a", x, y, 9, 10);
    fill("#43376a", x + 2, y + 3, 5, 7);
    fill("#ffffff", x + 2, y + 5, 2, 2);
    fill("#ffffff", x + 5, y + 5, 2, 2);
  }
}

function farmer() {
  const b = R.beat;
  if (b < 206 || b > 222) return;
  const f = b < 216.7 ? 0 : b < 218.6 ? 1 : 2;
  blit(A.farmer[f], 5284, ROAD - 43);
}

export default {
  sounds: { gate: "burst", cans: "latch", barn: "stomp", front: "burst", stove: "latch", back: "burst", picket: "burst", get drum() { return R.beat > 220 ? "drum" : "boop"; } },
  set(level) {
    L = level;
    const own = (key) => sprite(`parade/${key}`);
    const some = (key, n) => frames(`parade/${key}`, n);
    for (const q of BAND) q.img = some(q.who, 2);
    for (const q of POOLS) q.img = some(`bath/${q.who}`, 2);
    for (const k of ["hat", "pot", "feather", "nest", "nestbig", "egg", "eggbig", "bucket", "puddle", "heap", "haybig", "leaves", "sweat", "bale", "gate", "cans", "picket", "barndoor", "slab", "table", "wall"]) A[k] = own(k);
    A.ewe = some("ewe", 3);
    A.ass = some("ass", 3);
    A.goose = some("goose", 3);
    A.fly = some("fly", 2);
    A.neck = some("neck", 3);
    A.honk = some("honk", 2);
    A.hen = some("hen", 5);
    A.peep = some("peep", 3);
    A.snail = some("snail", 3);
    A.lamb = some("lamb", 4);
    A.fence = some("fence", 2);
    A.cow = some("cow/front", 2);
    A.rear = some("cow/rear", 2);
    A.mid = own("cow/mid");
    A.leg = own("cow/leg");
    A.pumpkin = some("pumpkin", 2);
    A.wash = {};
    for (const k of ["shirt", "long", "sock", "dots"]) A.wash[k] = some(`wash/${k}`, 3);
    A.bits = { gate: some("bit/wood", 4), picket: some("bit/wood", 4), cans: some("bit/tin", 4), barn: some("bit/red", 4), front: some("bit/brick", 4), stove: some("bit/brick", 4), back: some("bit/brick", 4) };
    A.tubadrum = some("tubadrum", 2);
    A.woolly = some("woolly", 3);
    A.boom = some("boom", 2);
    A.haypile = some("haypile", 2);
    A.bell = some("bell", 3);
    A.farmer = some("farmer", 3);
    A.dust = some("dust", 3);
    A.mist = some("mist", 3);
    A.face = own("bull/face");
    A.body = own("bull/body");
    A.eye = some("bull/eye", 2);
    A.snot = some("bull/snot", 8);
    A.run = some("bull/run", 4);
    A.bull = some("bull/head", 3);
    A.garland = some("bull/wash", 2);
    A.hatX = 0;
    A.hatY = 0;
    TOPS.length = 0;
    const bales = L.steps.filter((s) => s.kind === "bale").sort((a, b) => a.b - b.b);
    for (const s of bales) TOPS.push([s.x * TILE - 6, s.y * TILE]);
  },
  far() {
    leavesUp();
    band(false);
    gossip();
    if (R.beat < 167) sleeper(-1e9);
  },
  back() {
    nightGround();
    lateGround();
    village();
    darkBarn();
    band(true);
    pot();
    hatsHang();
    peepers();
    chimes();
    pools();
    props();
    lamb();
    snail();
    chicks();
    washing();
    farmer();
  },
  step(s, age) {
    const f = age < 0.9 ? 1 : 0;
    if (s.kind === "bale") rows(A.bale, s.x * TILE - 4, s.y * TILE - 1 + (age < 0.2 ? 2 : f), ROAD);
    else rows(A.pumpkin[f], s.x * TILE - 5, s.y * TILE - 2, ROAD);
  },
  drum,
  burst(s, wait) {
    const x = s.x * TILE;
    const y = s.y * TILE;
    const k = s.kind;
    const late = wait < 0.5 ? Math.floor(R.beat * 16) & 1 : 0;
    if (k === "barn") blit(A.barndoor, x - 1 + (wait < 1.5 ? (Math.floor(R.beat * 12) & 1) * (wait < 0.7 ? 2 : 1) : 0), ROAD - 73);
    else if (k === "cans") blit(A.cans, x - 2 + late, y - 2);
    else if (k === "stove") blit(A.table, x - 5, ROAD - 21);
    else if (k === "picket") blit(A.picket, x - 1 + late, y - 1);
    else if (k === "gate") blit(A.gate, x - 1 + late, y - 1);
    else blit(A.wall, x - 1 + late, y - 1);
  },
  bits: (s) => A.bits[s.kind],
  slam(s, down, soon) {
    const y = (s.y + s.h + down) * TILE - 39;
    blit(A.slab, s.x * TILE - 1 + (soon < 0.5 ? Math.floor(R.beat * 14) & 1 : 0), y);
  },
  hunter: bull,
  ride(s, k, x, y, n) {
    if (n) return;
    if (s.kind === "cow") cow(s);
    else if (s.kind === "hay") {
      if (R.beat >= 167 && R.beat < WAKE) sleeper(-1e9);
    } else if (s.kind === "snort") {
      if (R.beat >= WAKE && R.beat < SLOW[1] + 0.1) sleeper(-1e9);
      if (passed(WAKE)) {
        fx.emit(R.x * TILE, ROAD - 10, 40, HAYFX);
        fx.emit(R.x * TILE - 24, ROAD - 10, 30, HAYFX);
        shake(260);
      }
      across(A.dust, "#f0b070", "#e09a5c", SLOW);
    } else above(A.mist, "#c9b4d4", "#b49cc6", HIGH);
  },
  over(s, k, x, y, n) {
    if (s.kind !== "hay") return;
    const px = at(167) - 20 + pinned();
    if (!n && R.beat > 158 && !dusted(px)) blit(A.haybig, px, ROAD - 29);
    if (k >= 0 && k <= 1) hayPile(x * TILE, y * TILE);
  },
  front() {
    hideNotes();
    heap();
    closeUps();
    fenceGoose();
    flight();
  },
};
