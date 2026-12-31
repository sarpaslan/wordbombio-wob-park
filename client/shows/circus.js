import { frames, sprite } from "../art.js";
import { V, blit, facing, fill, part, shake, spun } from "../view.js";
import { R, beatOf, bonk, lineY, passed, pathY } from "../runner.js";
import { rideY } from "../world.js";
import { rush } from "../scene.js";
import * as fx from "../fx.js";

const X = (b) => (10 + 3 * b) * 8;
const Y = (up) => (58 - up) * 8;
const UP = (y) => 58 - y;
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
const lerp = (a, b, k) => a + (b - a) * k;
const within = (a, b) => R.beat >= a && R.beat < b;

const BLACK = "#0d0b1c";
const BOX = "#101632";
const HOLES = [30, 46, 190];
const DOOR = [X(10) - 22, X(10) + 108];
const RIM = X(140.1667);
const HOOPS = [21.3, 29, 29.85, 41.3, 57.3, 65.3, 181.3, 189.3, 197.3, 205.3];
const SOCKETS = [144, 148, 151, 152, 156, 159];
const LIFTS = [[81, 0], [82.6, 14], [84, 22], [85.4, 30], [86.7, 0], [88.6, 0], [90, 14], [91.8, 28], [93.5, 36], [94.8, 0], [95.9, 0], [97.1, 13], [98.4, 13], [100.4, 0], [112.4, 0], [113.3, 24], [114.4, 40], [116, 0], [120.3, 0], [121.5, 14], [123.5, 0], [133.2, 0], [135, 16], [136.4, 0], [256.2, 0], [257.6, 34], [258.6, 30], [259.8, 0]];
const TRIES = [
  { from: 80, rise: 0.5, n: 12, top: 18, up: 84, fall: 85.5, hit: 87 },
  { from: 88, rise: 0.625, n: 12, top: 19.5, up: 92, fall: 93.5, hit: 95 },
];
const LOOKS = [
  [0, 0], [30, 5], [32, 0], [46, 5], [48, 0], [84, 2], [85.5, 3], [87, 4], [87.6, 1], [88, 0], [92, 2], [93.5, 3], [95, 4], [95.4, 3], [95.8, 2], [96, 0],
  [98, 2], [99, 4], [100.6, 5], [101, 2], [102, 0], [108, 4], [108.3, 0], [109, 4], [109.3, 0], [110, 4], [110.3, 2], [190, 5], [191, 3], [192, 0], [224, 2], [226.4, 0], [228, 2], [229, 3], [231, 4], [231.4, 0], [244, 5], [248, 0], [256, 2],
];
const SPOTS = [[168, 0, 0], [169.4, 74, -26], [170.5, 24, -34], [171.6, 96, -4], [172.4, 30, -30], [173, 0, 0]];
const SHY = X(174.8);

const A = {};
let L = null;
let seats = null;
let pileX = -1e9;

const still = (b) => {
  for (const h of HOLES) if (b >= h && b < h + 2) return h;
  return b;
};
const ran = (b) => HOLES.reduce((t, h) => t - Math.max(0, Math.min(2, b - h)), b);
const gait = (b) => {
  const q = ((b % 2) + 2) % 2;
  return q < 1 ? 0 : q < 1.5 ? 1 : 2;
};
const drift = (b0, p, dx = 0) => V.camX + V.w / 2 + (b0 - Math.min(R.beat, 260)) * 24 * p + dx;
const calm = (up) => Y(up) - Math.max(40, V.h - V.pad) * (V.portrait ? 0.64 : 0.57);
const deep = (y, up, p) => y + (V.camY - calm(up)) * (1 - p);
const seenX = (x, w) => x < V.camX + V.w && x + w > V.camX;

let shifted = 0;

function lift() {
  if (V.portrait || V.camY === shifted) return;
  let i = 0;
  while (i < LIFTS.length && R.beat >= LIFTS[i][0]) i++;
  if (!i || i === LIFTS.length) return;
  const [a, z] = [LIFTS[i - 1], LIFTS[i]];
  const k = lerp(a[1], z[1], ease((R.beat - a[0]) / (z[0] - a[0])));
  V.camY -= k;
  V.py -= Math.round(k * V.S);
  shifted = V.camY;
}

function lookNow() {
  let e = 0;
  for (const [b, d] of LOOKS) if (R.beat >= b) e = d;
  if (e === 0 && still(R.beat) === R.beat && Math.floor(R.beat / 4) % 3 === 1 && R.beat % 4 > 3.7) return 4;
  return e;
}

function ceiling() {
  if (!V.portrait || (R.beat > 113 && R.beat < 176)) return;
  const top = V.camY + Math.round(V.h * 0.78) - 114;
  const off = (((V.camX * 0.15 + rush.x * 0.12) % 64) + 64) % 64;
  for (let x = V.camX - off; x < V.camX + V.w; x += 64) blit(A.awning[R.beat < 176 ? 0 : 1], x, top - 92);
  const swing = Math.round(Math.sin(still(R.beat) * Math.PI * 0.5) * 2);
  const span = 82;
  const from = (((V.camX * 0.3) % span) + span) % span;
  for (let i = 0, x = V.camX - from; x < V.camX + V.w; x += span, i++) {
    const y = top - 34 - (i % 2) * 14;
    fill("#1d1f33", x + 10, V.camY, 2, y - V.camY + 2);
    blit(A.lamp, x + swing, y);
  }
}

function crowd(up) {
  ceiling();
  const e = A.eyes[lookNow()];
  const b = still(R.beat);
  const beat = gait(b);
  const cheer = within(245, 247.4) ? Math.floor(R.beat * 4) & 1 : 0;
  for (let row = 0; row < 2; row++) {
    const p = row ? 0.42 : 0.3;
    const y = Math.round(deep(Y(up) - (row ? 44 : 62), up, 0.5)) + ((beat === 0) === !row ? 0 : 1) - (cheer && row ? 2 : 0);
    const off = (V.camX * p + row * 56) % 128;
    for (let x = V.camX - off; x < V.camX + V.w; x += 128) {
      blit(A.crowd, x, y);
      blit(e, x, y);
    }
    if (row) fill("#2c0f28", V.camX, y + 26, V.w, 60);
  }
}

function band(x, y, b, who = seats, more = null) {
  if (!seenX(x - 10, 180)) return;
  blit(A.podium, x, y);
  const f = gait(b);
  for (const s of who) {
    const img = A[s.kind][f];
    const bob = (f + s.i) % 2;
    const top = y - img.height + 1 + bob;
    blit(img, x + s.dx, top);
    if (R.beat > 88 && s.kind === "tuba") blit(A.lid, x + s.dx + 3, top + 6);
    if (R.beat > 95.75 && s.kind === "reed") blit(A.pot, x + s.dx + 4, top - 7);
  }
  blit(A.stand, x + 26, y - 21);
  blit(A.stand, x + 78, y - 21);
  if (more) more();
}

function horses(from, to, up) {
  const b = still(R.beat);
  const t = ran(R.beat) - ran(from);
  const all = ran(to) - ran(from);
  if (R.beat < from || R.beat > to) return;
  const lead = V.camX + lerp(-40, V.w + 190, t / all) - (R.beat - b) * 14;
  const f = gait(b);
  for (let i = 0; i < 3; i++) {
    const y = deep(Y(up) - 54, up, 0.6) - [3, 0, 1][f] + (i % 2);
    blit(A.horse[f], lead - i * 58, y);
  }
}

function outside() {
  if (V.camX > DOOR[1] + 20) return;
  const b = R.beat;
  const open = ease((b - 8) / 1.5);
  const low = Y(12) - 60 * open;
  for (let x = DOOR[0]; x < DOOR[1]; x += 32) {
    const w = Math.min(32, DOOR[1] - x);
    for (let y = low - 64; y < low; y += 32) part(A.drape, 0, 0, w, 32, x, y);
    part(A.fringe, 0, 0, w, 14, x, low - 12);
  }
}

function porch() {
  if (V.camX > 300) return;
  const b = R.beat;
  const y = Y(12);
  band(98, y - 14, Math.max(0, b));
  if (b > 6) {
    const t = b - 6;
    const k = Math.min(1, t / 1.3);
    blit(A.slide, 226 + 34 * k, y - 34 - Math.sin(k * Math.PI) * 26 + 26 * k);
    if (passed(7.3)) fx.emit(276, y - 2, 6, fx.DUST);
  }
  const bow = (b > -1 && b < 1.6) || (b >= 4 && b < 6);
  blit(A.master[b >= 7 ? 3 : b >= 6 ? 2 : bow ? 1 : 0], 246, y - 57);
  if (b < 7) return;
  const k = clamp((b - 7) / 0.5);
  blit(A.tophat, 246 + 30 - 15 * k, y - 57 + 6 - Math.sin(k * Math.PI) * 24 - 15 * k);
}

function hoops(img) {
  for (const b of HOOPS) {
    const x = X(b) - 13;
    if (!seenX(x, 30)) continue;
    const y = Math.round(lineY(b) * 8) - 25;
    if (img === A.hoop[0]) fill("#c89a58", x + 12, V.camY, 1, y - V.camY + 1);
    blit(img, x, y);
  }
}

function sticks(x, y, h) {
  for (let k = 0; k < h; k += 4) {
    const lean = Math.round(Math.sin(R.beat * Math.PI) * 2 * (1 - k / h));
    const t = Math.min(4, h - k);
    fill("#1d1f33", x + lean - 1, y + k, 6, t);
    fill("#b8723e", x + lean, y + k, 4, t);
    fill("#eeb070", x + lean, y + k, 1, t);
  }
}

function sway(s) {
  const x = X(s.b);
  const n = Math.round(s.len * 4);
  sticks(x + 6, rideY(s, s.b + 0.3) * 8 + 4, Y(12) - rideY(s, s.b + 0.3) * 8 - 4);
  sticks(x + s.len * 24 - 12, rideY(s, s.b + s.len - 0.4) * 8 + 4, Y(12) - rideY(s, s.b + s.len - 0.4) * 8 - 4);
  for (let i = 0; i < n; i++) {
    const y = Math.round(rideY(s, s.b + (i + 0.5) / 4) * 8);
    fill("#1d1f33", x + i * 6 - 1, y - 1, 8, 7);
    fill("#ffe9b8", x + i * 6, y, 6, 2);
    fill(i % 2 ? "#fff0d2" : "#dc3340", x + i * 6, y + 2, 6, 3);
  }
}

function cannon(x, y, fire, front) {
  if (!seenX(x - 40, 70)) return;
  const f = within(fire - 0.4, fire) ? 1 : within(fire, fire + 0.35) ? 2 : 0;
  const top = [6, 13, 3][f] + 2;
  if (front) part(A.cannon[f], 0, top, 60, 66 - top, x - 37, y + top);
  else blit(A.cannon[f], x - 37, y);
}

function cannons(front) {
  const b = R.beat;
  if (b > 100 && b < 117) cannon(X(112), Y(12) - 65, 112, front);
  if (b > 117.2 && b < 126) {
    const x = X(120);
    const y = Y(29.6) - 7;
    if (b < 119.5) {
      const t = 119.5 - b;
      if (!front) spun(A.cannon[0], 0, 0, 60, 66, x - 37 - t * 34, y - 40 * t + 46 * t * t, (4 - (Math.ceil(t * 2.6) & 3)) & 3, false);
    } else cannon(x, y + 90 * Math.max(0, b - 122.4) ** 2, 120, front);
  }
  if (b > 246 && b < 262) cannon(X(256.45), Y(18) - 65, 256, front);
}

function airship() {
  const b = R.beat;
  if (!within(115.4, 128.5)) return;
  const x = drift(121.6, 0.6, -70);
  const y = V.camY + V.h * 0.5 + Math.sin(b * 0.9) * 4 + 130 * (1 - ease((b - 115.4) / 2.6)) - V.h * ease((b - 124.6) / 3.6);
  for (const dx of [-8, 40, 92]) blit(A.balloons, x + dx, y - 58);
  band(x, y, R.beat);
}

function town() {
  if (V.camX + V.w / 2 < X(114.9) || R.beat > 142) return;
  const y = V.camY + Math.round(V.h * 0.9) - 26;
  const off = (((V.camX * 0.55) % 192) + 192) % 192;
  for (let x = V.camX - off; x < V.camX + V.w; x += 192) blit(A.below, x, y);
}

function tentPatch() {
  if (!within(100, 116)) return;
  const px = X(112.55) - 6;
  const y = Math.round(Y(27.5 + 0.2 * ((X(113) - X(112.55)) / 8) + 0.02 * ((X(113) - X(112.55)) / 8) ** 2)) - 14;
  if (R.beat < 112.95) blit(A.patch, px, y);
  else {
    blit(A.flap[0], px - 15, y - 14);
    blit(A.flap[1], px + 23, y - 8);
  }
  if (!passed(112.95)) return;
  shake(160);
  for (let i = 0; i < 10; i++) fx.toss(A.chip[i % 4], px + 8 + i * 2, y, -90 + i * 26, -60 - (i % 3) * 40);
  fx.emit(px + 18, y, 24, fx.POOF);
}

const roofAt = (x) => {
  const d = (X(113) - x) / 8;
  return Y(27.5 + d * 0.2 + (d > 0 ? d * d * 0.02 : 0));
};

function skin() {
  if (!within(97, 126)) return;
  const x = V.camX + V.w / 2;
  const inside = x < X(114.9);
  const w = 8;
  const from = Math.floor(V.camX / w) * w;
  for (let q = from; q < V.camX + V.w; q += w) {
    if (q < X(101) - w || q >= X(122.6)) continue;
    const y = Math.round(roofAt(q + w / 2));
    if (inside) {
      if (y > V.camY) fill("#1f1f54", q, V.camY, w, y - V.camY);
    } else if (y < V.camY + V.h) fill(Math.floor((q - V.camX * 0.85) / 16) & 1 ? "#5e1736" : "#6c2a42", q, y, w, V.camY + V.h - y);
  }
}

function saws() {
  if (!within(120, 142)) return;
  const floor = Y(28);
  for (let i = 0; i < 4; i++) {
    const b = 128 + i * 2;
    const x = X(b) - 5;
    if (!seenX(x - 60, 160)) continue;
    const t = b - R.beat;
    const hit = t <= 0;
    blit(A.seesaw[hit ? 1 : 0], x, floor - 21);
    const mid = x + 40;
    const seat = floor - 6;
    const y = hit ? seat : seat - 9 - 70 * t * t;
    if (t < 1.8) {
      if (i === 0) blit(A.seal[hit ? 0 : 1], mid - 16, y - 32);
      if (i === 1) blit(A.strong[hit && t < -0.5 ? 0 : 1], mid - 20, y - (hit && t < -0.5 ? 35 : 40));
      if (i === 2) blit(A.barbell, mid - 28, y - 18);
      if (i === 3) blit(A.elephant[0], mid - 63, Math.min(floor - 71, y - 68));
    }
    if (!passed(b)) continue;
    shake([30, 70, 120, 260][i]);
    fx.emit(mid, floor, 8 + i * 8, fx.PUFF_L);
    fx.emit(mid, floor, 8 + i * 8, fx.PUFF_R);
  }
}

function socket(b) {
  const x = X(b) - 12;
  if (R.beat < 144 || !seenX(x, 24)) return;
  const t = R.beat - b;
  const y = Y(18) - 47;
  fill("#7c5a3c", x + 11, V.camY, 1, y - V.camY + 1);
  blit(A.hook[b % 4 !== 3 ? 0 : t > 0 && t < 0.35 ? 2 : 1], x, y);
}

const figure = () => R.x * 8 + (V.portrait ? 46 : 82);

function musicbox() {
  const b = R.beat;
  if (b < 131 || b >= 176) return;
  const edge = RIM + 6;
  if (b < 144 || b >= 168) fill(b < 144 ? BLACK : BOX, Math.max(edge, V.camX), V.camY - 8, Math.max(0, V.camX + V.w + 2 - Math.max(edge, V.camX)), V.h + 16);
  if (b < 144) return;
  const floor = Y(18);
  const cx = Math.round(R.x * 8 - 2);
  blit(A.cone, cx - 52, floor - 200);
  const top = floor - 54;
  const off = (V.camX * 0.8) % 64;
  for (let x = V.camX - off; x < V.camX + V.w; x += 64) blit(A.roller[0], x, top);
  const [a, z] = [cx - 43, cx + 43];
  part(A.roller[1], 0, 0, 43, 60, a, top);
  part(A.roller[1], 0, 0, z - cx, 60, cx, top);
  const turn = still(b) * 0.35;
  for (let i = 0; i < 14; i++) {
    const u = i * 23;
    const x = V.camX + ((((u - V.camX * 0.2) % 322) + 322) % 322) - 20;
    const s = (turn + ((i * 7) % 11) / 11) % 1;
    if (s < 0.5) blit(A.pin, x, top + 4 + s * 100);
  }
  if (b < 168) for (let x = Math.floor(V.camX / 74) * 74; x < V.camX + V.w; x += 74) blit(A.comb[Math.floor(x / 74) % 3 === 1 ? 1 : 0], x, floor - 13);
}

function dancer() {
  const b = R.beat;
  if (b < 144 || b >= 173) return;
  const x = figure();
  const y = Y(18) - 47;
  if (b < 160) {
    const f = Math.floor(b * 2) & 3;
    facing(A.ballerina[f === 3 ? 1 : f], x - 17, y, f === 3);
    return;
  }
  const q = b % 4;
  const jerk = q >= 2 && q < 3 ? Math.floor(b * 8) & 1 : 0;
  const f = q >= 3 ? 0 : jerk;
  blit(A.ballerina[f], x - 17 - (q >= 2 && q < 3 ? 3 : 0) + jerk, y);
}

function dark() {
  const b = R.beat;
  if (b < 168 || b >= 176) return;
  let i = 0;
  while (i + 1 < SPOTS.length && b >= SPOTS[i + 1][0]) i++;
  const [at, dx, dy] = SPOTS[i];
  const [, ox, oy] = SPOTS[Math.max(0, i - 1)];
  const k = i ? ease((b - at) / 0.4) : 1;
  const goal = i === SPOTS.length - 1 ? [SHY - R.x * 8, -28] : [dx * (V.portrait ? 0.5 : 1), dy - 14];
  const was = i ? [ox * (V.portrait ? 0.5 : 1), oy - 14] : [0, -14];
  const x = Math.round(R.x * 8 + lerp(was[0], goal[0], k)) - 56;
  const y = Math.round(Y(18) + lerp(was[1], goal[1], k)) - 56;
  const [x0, y0, x1, y1] = [V.camX - 4, V.camY - 4, V.camX + V.w + 4, V.camY + V.h + 4];
  if (y > y0) fill(BLACK, x0, y0, x1 - x0, y - y0);
  if (y + 112 < y1) fill(BLACK, x0, y + 112, x1 - x0, y1 - y - 112);
  if (x > x0) fill(BLACK, x0, y, x - x0, 112);
  if (x + 112 < x1) fill(BLACK, x + 112, y, x1 - x - 112, 112);
  blit(A.mask, x, y);
}

const put = (name, f, x, up, dy = 0) => blit(A.clown[name][f], x - 28, Y(up) - 61 + dy);

function climb(t, b, k, i) {
  const p = i + 0.2 + ease(k);
  const up = 12 + t.rise * Math.max(0, Math.min(t.n, Math.floor(p * 3) + 1));
  put(k < 1 ? "march" : "climb", 0, X(t.from + p), up, k < 1 ? -Math.sin(k * Math.PI) * 5 : 0);
}

function tried(t, b) {
  if (b < t.up - 0.3) {
    const q = b - t.from + 0.3;
    const i = Math.floor(q);
    return climb(t, b, (q - i) / 0.3, i);
  }
  const s = L.rides.find((r) => r.kind === "sway" && r.b === t.up);
  if (b < t.fall) {
    const x = t.up + lerp(0.95, 1.4, ease((b - t.up) / 1.2));
    return put("sway", Math.floor(b * 2) & 1, X(x) + Math.round(Math.sin(b * Math.PI * 2) * 2), UP(rideY(s, x)));
  }
  const d = L.rides.find((r) => r.kind === "slide" && r.b === t.fall);
  if (b < t.hit) {
    const x = b + lerp(0.5, 0.12, (b - t.fall) / 1.5);
    return put("slide", 0, X(x), x < d.b + d.len ? UP(rideY(d, x)) : 12, 6);
  }
  return put("heap", b < t.hit + 0.35 ? 0 : 1, X(t.hit) + 20, 12);
}

function clown() {
  const b = R.beat;
  if (b > 14 && b < 22) return put("ding", 0, X(21.3) - 27, 12);
  if (b >= 22 && b < 26) return put("run", Math.floor(b * 4) & 1, lerp(X(21.3), X(29), (b - 22) / 4) - 27, 12);
  if (b >= 26 && b < 33) return put("ding", 0, X(29) - 27, 12);
  if (b >= 41 && b < 52) return put(b < 48 ? "wait" : "sway", b < 48 ? 0 : Math.floor(b * 4) & 1, X(48.75), 12);
  if (b >= 70 && b < 79.7) return put("march", Math.floor(b) & 1, X(79.35), 12);
  if (b >= 79.7 && b < 87.65) return tried(TRIES[0], b);
  if (b >= 87.65 && b < 88.3) {
    const k = clamp((b - 87.65) / 0.45);
    return put("run", 0, lerp(X(87) + 20, X(89.2), k), lerp(12, 14.5, k), -Math.sin(k * Math.PI) * 14);
  }
  if (b >= 88.3 && b < 95.55) return tried(TRIES[1], b);
  if (b >= 95.55 && b < 96) {
    const k = clamp((b - 95.55) / 0.45);
    return put("run", 1, lerp(X(95) + 20, X(97.1), k), lerp(12, 15, k), -Math.sin(k * Math.PI) * 14);
  }
  if (b >= 96 && b < 98) {
    const q = (b - 96) * 2;
    const i = Math.floor(q);
    const k = clamp((q - i - 0.55) / 0.45);
    const x = 97.1 + (i + ease(k)) * 0.5;
    return put(k > 0 && k < 1 ? "march" : "climb", 0, X(x), 12 + 0.75 * Math.min(6, Math.floor((x - 96) * 3) + 1), -Math.sin(k * Math.PI) * 4);
  }
  if (b >= 98 && b < 100.7) {
    const x = lerp(99.1, 100.3, ease((b - 98) / 1.2));
    const f = b < 99.2 ? Math.floor(b * 4) & 1 : 0;
    const s = L.rides.find((r) => r.kind === "sway" && r.b === 98);
    return put("sway", f, X(x) + (b < 99.2 ? Math.round(Math.sin(b * Math.PI * 4) * 2) : 0), x < 100 ? UP(rideY(s, x)) : 16.5);
  }
  if (b >= 100.7 && b < 116) {
    const bell = within(101, 101.6) || within(103, 103.6);
    return put(b > 107.5 ? "sway" : bell ? "bell" : "wait", b > 107.5 ? Math.floor(b * 4) & 1 : 0, X(lerp(100.3, 102, ease((b - 100.7) / 0.3))), 16.5);
  }
  if (b >= 136 && b < 149) {
    const f = within(141.5, 143.7) ? Math.floor(b * 2) & 1 : 0;
    return put("wind", f, X(144.9), 18);
  }
  if (b >= 173 && b < 176) return put("shy", b < 174 ? 0 : b < 175 ? 1 : 2, SHY, 18, b >= 175 && b < 175.12 ? 1 : 0);
  if (b >= 176 && b < 183) {
    const x = SHY + (b - 176) * 27;
    if (x > pileX - 6) put("run", Math.floor(b * 4) & 1, x, 18);
    return;
  }
  if (b >= 222 && b < 230) {
    const k = clamp((b - 228) / 2);
    const x = lerp(X(228.7), X(230.9), k);
    if (b < 228) put("march", Math.floor(b) & 1, x, 18);
    else put("slip", 0, x, 18, -Math.sin(k * Math.PI) * 26);
    return;
  }
  if (b >= 230 && b < 235) return blit(A.clown.drum, X(230.9) - 28, Y(18) - 61 + (b < 230.15 ? 2 : 0));
}

function stage() {
  const b = R.beat;
  if (b < 234 || b > 253) return;
  const y = Y(18);
  const bow = within(244, 245) || within(246, 247);
  if (b < 248) {
    put(bow ? "bow" : "wait", 0, X(246.35), 18);
    blit(A.master[bow ? 1 : 0], X(247) - 20, y - 57);
    blit(A.strong[bow ? 1 : 0], X(245.4) - 20, y - (bow ? 41 : 35));
  } else {
    blit(A.master[2], X(247) - 20, y - 57);
    blit(A.strong[1], X(245.4) - 20, y - 41);
  }
  const t = b - 248;
  const go = t > 0 ? 16 * t + 24 * t * t : 0;
  const jack = b < 247 ? 0 : b < 247.12 ? 9 : 7;
  const x = X(248) + 6 + go;
  const lame = t > 1.5;
  blit(A.house, x, y - 34 - jack + (lame ? 3 : 0) - (t > 0 ? Math.floor(b * 8) & 1 : 0));
  if (jack) for (const dx of lame ? [16] : [2, 16]) blit(A.wheel[t > 0 ? Math.floor(b * 8) & 1 : 0], x + dx, y - 13);
  if (t > 0 && t < 3 && Math.random() < 0.5) fx.emit(x, y - 4, 2, fx.PUFF_L);
  if (passed(244)) for (const dx of [0, 40, 90]) fx.emit(X(244.6) + dx, y - 50, 16, fx.CONFETTI);
  if (passed(247)) fx.emit(x + 15, y - 2, 8, fx.DUST);
}

function finale() {
  const b = R.beat;
  if (b < 248) return;
  const tight = V.portrait || L.players > 5;
  const seat = X(260) + (tight ? -44 : 78);
  if (b < 255) return put("run", Math.floor(b * 4) & 1, X(246.35) + (b - 248) * 30, 18);
  if (b < 255.5) {
    const k = (b - 255) * 2;
    return put("slide", 0, lerp(X(246.35) + 210, X(256.2), k), 18 + 7 * k, -Math.sin(k * Math.PI) * 18);
  }
  if (b < 256) return part(A.clown.slide[0], 2, 12, 26, 28, X(256.45) - 15 + (Math.floor(b * 8) & 1) * 2, Y(18) - 84 + (b - 255.5) * 14);
  if (b < 256.2) return;
  if (b < 260.3) {
    const k = clamp((b - 256.2) / 4.1);
    return put(b < 258.4 ? "slip" : "slide", 0, lerp(X(256.7), seat, k ** (tight ? 1.2 : 0.9)), 26 - 8 * k + (V.portrait ? 62 : 46) * k * (1 - k));
  }
  put(b < 263 ? "heap" : "ding", b < 260.6 || b >= 263 ? 0 : 1, seat, 18);
  if (passed(260.3)) {
    fx.emit(seat, Y(18) - 4, 14, fx.POOF);
    for (let i = 0; i < 5; i++) fx.toss(A.bit[i & 3], seat, Y(18) - 10, -50 + i * 25, -80 - (i % 3) * 30);
  }
}

function last() {
  if (R.beat < 260.4) return;
  const k = clamp((R.beat - 260.4) / 2.2);
  const x = X(260) + 12 + (V.portrait || L.players > 5 ? 18 : 28) * k;
  const y = Y(18);
  if (k < 1) blit(A.plate[[0, 1, 2, 1][Math.floor(k * 9) & 3]], x, y - 14);
  else blit(A.lid, x, y - 5);
}

const rolling = (turn) => A.plate[[0, 1, 2, 1][Math.floor(turn * 6) & 3]];

function dropped(at, from, up) {
  const t = R.beat - from;
  if (t < 0 || t > 6) return;
  const y = Y(up);
  const x = X(at) - 7 + 20 * (1 - clamp(t / 0.45)) - 5 * clamp((t - 0.45) / 0.8);
  if (t < 0.45) blit(rolling(t), x, y - 14 - 46 * (1 - (t / 0.45) ** 2));
  else if (t < 1.25) blit(rolling(t * 0.7), x, y - 14 - Math.abs(Math.sin(((t - 0.45) / 0.4) * Math.PI)) * 7 * (1.25 - t));
  else blit(A.lid, x - 3, y - 5);
}

function strays() {
  const b = R.beat;
  if (within(75.8, 77.6)) {
    const t = b - 75.8;
    blit(rolling(b), lerp(X(79), X(77.1), t / 1.8) - 7, Y(12) - 14 - 40 * (1 - Math.min(1, t / 0.4) ** 2));
  }
  if (passed(77.6)) {
    for (let i = 0; i < 5; i++) fx.toss(A.bit[i & 3], X(77.1), Y(12) - 8, -50 + i * 22, -70 - (i % 3) * 30);
    fx.emit(X(77.1), Y(12) - 4, 8, fx.DUST);
  }
  for (const i of [0, 1, 2]) if (passed(137.6 + i * 0.5)) fx.emit(X(138 + i * 0.5), Y([24.5, 23.5, 23][i]) - 2, 10, fx.POOF);
  for (const at of [161.2, 165.2]) {
    const t = b - at + 2.4;
    if (t < 0 || t > 6 || b >= 168) continue;
    const y = Y(18) - 16;
    const hop = t < 0.8 ? (y - V.camY + 20) * (1 - (t / 0.8) ** 2) : Math.abs(Math.sin(((t - 0.8) / 0.5) * Math.PI)) * 12 * Math.max(0, 1 - (t - 0.8) / 1.5);
    blit(A.cog[t < 2.3 ? [0, 1, 2, 1][Math.floor(t * 5) & 3] : 0], X(at) - 8, y - hop);
    if (passed(at - 1.6)) fx.emit(X(at), Y(18) - 2, 8, fx.DUST);
  }
  if (within(192.2, 205)) {
    const u = clamp((b - 192.2) / 6);
    const x = lerp(X(193), X(199.25), 1 - (1 - u) ** 1.7);
    if (u < 1) blit(rolling((x / 60) % 4), x - 7, Y(18) - 14);
    else blit(A.lid, x - 10, Y(18) - 5);
  }
  if (within(230, 240)) {
    const away = Math.max(0, b - 235.4);
    const step = b % 1 < 0.2 ? 1 : 0;
    blit(A.tophat, X(235.25) - 11 + Math.round(Math.sin(Math.floor(b) * 2.4) * 2) - away * 14, Y(18) - 14 - step * 2 - (away ? Math.abs(Math.sin(b * Math.PI * 2)) * 4 : 0));
  }
  if (within(234.9, 246)) {
    const k = Math.min(1, (b - 234.9) / 1.1);
    blit(A.barbell, X(237.4) - 28, lerp(V.camY - 24, Y(18) - 19, k * k) - Math.abs(Math.sin(clamp(b - 236) * Math.PI)) * 5);
  }
  if (passed(236)) {
    shake(220);
    fx.emit(X(237.4) - 20, Y(18), 12, fx.PUFF_L);
    fx.emit(X(237.4) + 20, Y(18), 12, fx.PUFF_R);
  }
  if (within(249.5, 257)) {
    const t = b - 249.5;
    const x = X(251.5) - 8 * Math.min(1.5, t);
    blit(A.wheel[t < 1.5 ? Math.floor(b * 8) & 1 : 0], x - 6, Y(18) - 12 - Math.abs(Math.sin((t / 0.75) * Math.PI)) * 16 * Math.max(0, 1 - t / 1.5));
  }
}

function nose() {
  const b = R.beat;
  if (!within(174, 175.3)) return;
  const y = Y(18) - 38;
  if (b < 175 ? b % 0.5 < 0.24 : b < 175.14) {
    fill("#1d1f33", SHY - 6, y - 4, 12, 9);
    fill("#1d1f33", SHY - 4, y - 6, 8, 13);
    fill("#dc3340", SHY - 5, y - 3, 10, 7);
    fill("#dc3340", SHY - 3, y - 5, 6, 11);
    fill("#ff9a94", SHY - 3, y - 3, 2, 2);
  }
  if (passed(175)) fx.emit(SHY, y - 4, 16, fx.POOF);
}

function crash() {
  const b = R.beat;
  if (within(95, 100)) {
    const k = clamp((b - 95) / 0.5);
    if (k < 1) blit(A.plate[[0, 1, 2, 1][Math.floor(k * 6) & 3]], X(95.8) + 40 * k, Y(12) - 14);
    else blit(A.lid, X(95.8) + 40, Y(12) - 5);
  }
  if (within(94, 95.75)) {
    const x = drift(92, 0.35, -70);
    const y = deep(Y(12) - 26, 12, 0.5);
    const k = clamp((b - 95) / 0.75);
    if (k > 0) blit(A.pot, lerp(X(95.6), x + 60, k), lerp(Y(13), y - 45, k) - Math.sin(k * Math.PI) * 60);
  }
}

function ringside() {
  const b = R.beat;
  if (b < 7 || b > 113.4) return;
  crowd(12);
  if (b > 104) return;
  horses(15, 34, 12);
  horses(38, 53, 12);
  band(drift(37, 0.5, -70), deep(Y(12) - 26, 12, 0.5), still(b));
  if (b > 60) band(drift(92, 0.35, -70), deep(Y(12) - 26, 12, 0.5), b);
}

function encore() {
  const b = R.beat;
  if (b < 176) return;
  crowd(18);
  const y = deep(Y(18) - 26, 18, 0.5);
  if (b < 212) {
    const x = drift(194.5, 0.5, -70);
    horses(176, 189, 18);
    band(x, y, still(b));
    if (b >= 191 && b < 193) {
      const k = (b - 191) / 0.6;
      blit(A.slide, x + 136 + 10 * k, y - 20 + 26 * k * k);
    }
  }
  horses(232.5, 243, 18);
  if (b > 236) band(drift(256, 0.4, -70), y, b);
  if (within(202, 220)) for (const s of L.rides) if (s.kind === "trunk") {
    const x = X(s.b) - 36;
    if (seenX(x - 20, 60)) blit(A.jumbo[Math.floor(b) & 1], x - 21, y0(s) - 32);
  }
  if (within(216, 236)) {
    const x = V.camX + lerp(-100, V.w + 40, (b - 217) / 17);
    const f = Math.floor(b) & 1;
    for (let i = 0; i < 2; i++) blit(A.marcher[(f + i) & 1], x - i * 84, deep(Y(18) - 78, 18, 0.6) + (b % 1 < 0.14 ? 1 : 0));
  }
}

const HEAPS = { 3: 24, 4: 32, 6: 48 };

export default {
  side: [0.14, 0.2],
  up: 1,
  sounds: { paper: "burst", plates: "burst", stack: "burst", box: "crumble", tubs: "burst", ribbon: "pop", roof: "burst" },
  set(level) {
    L = level;
    for (const k of ["violin", "trombone", "tuba", "squeeze", "reed", "horse", "seal", "ballerina", "cannon", "plate", "key", "hook", "cog"]) A[k] = frames(`circus/${k}`, 3);
    for (const k of ["pitman", "fiddler", "piper", "trunk", "marcher", "jumbo", "awning", "strong", "hoop", "paper", "seesaw", "roller", "comb", "wheel", "rung", "stair", "tape", "flap"]) A[k] = frames(`circus/${k}`, 2);
    A.elephant = frames("circus/elephant", 1);
    for (const k of ["master", "puff", "bit", "scrap", "chip"]) A[k] = frames(`circus/${k}`, 4);
    for (const k of ["stand", "tophat", "barbell", "pot", "lid", "drape", "fringe", "pole", "patch", "crowd", "cone", "mask", "pin", "balloons", "podium", "drum", "banana", "slide", "board", "house", "below", "lamp"]) A[k] = sprite(`circus/${k}`);
    A.eyes = frames("circus/eyes", 6);
    A.pile = [0, 1, 2].map((i) => frames(`circus/pile${i}`, 3));
    A.tubs = { 4: sprite("circus/tubs:3"), 5: sprite("circus/tubs:4"), 6: sprite("circus/tubs:5") };
    A.stack = { 5.5: sprite("circus/stack:44"), 6.5: sprite("circus/stack:52"), 7.5: sprite("circus/stack:60") };
    A.heap = { 3: sprite("circus/heap:24"), 4: sprite("circus/heap:32"), 6: sprite("circus/heap:48") };
    A.clown = { drum: sprite("circus/clown-drum") };
    for (const [k, n] of [["march", 2], ["climb", 1], ["sway", 2], ["slide", 1], ["heap", 2], ["wait", 1], ["bell", 1], ["wind", 2], ["ding", 1], ["bow", 1], ["slip", 1], ["run", 2], ["shy", 3]]) A.clown[k] = frames(`circus/clown-${k}`, n);
    seats = ["tuba", "squeeze", "reed", "violin", "trombone"].map((kind, i) => ({ kind, i, dx: [2, 28, 56, 76, 100][i] }));
  },
  tone: (s) => 0.9 + 0.05 * (Math.floor(s.b) % 4),
  bits: (s) => (s.kind === "plates" || s.kind === "stack" ? A.bit : s.kind === "paper" ? A.scrap : A.chip),
  far() {
    lift();
    if (R.beat < 9.7) {
      ringside();
      outside();
    } else ringside();
    town();
    skin();
    airship();
    musicbox();
    encore();
  },
  back() {
    porch();
    hoops(A.hoop[0]);
    if (within(47, 53)) blit(A.paper[1], X(48) - 3, Y(12) - 53);
    tentPatch();
    saws();
    for (const b of SOCKETS) socket(b);
    if (within(136, 150)) blit(A.key[within(141.5, 143.7) ? Math.floor(R.beat * 4) % 3 : 0], X(144.9) + 2, Y(18) - 52);
    dancer();
    strays();
    dark();
    if (within(220, 236)) {
      if (R.beat < 230) blit(A.drum, X(230.9) - 20, Y(18) - 39);
      blit(A.banana, X(228.4) - 8, Y(18) - 7);
    }
    clown();
    nose();
    dropped(83.2, 81.9, 17);
    dropped(91.1, 89.8, 18.25);
    dropped(91.6, 90.1, 18.875);
    for (const t of TRIES) if (within(t.hit, t.hit + 6)) blit(A.heap[3], X(t.hit) - 2, Y(12) - 22);
    crash();
    stage();
    finale();
    last();
    if (within(244, 250)) blit(A.tape[1], X(244) - 3, Y(18) - 39);
    cannons(false);
  },
  drum(s, age, soon) {
    const x = Math.round((s.x + s.w / 2) * 8);
    if (s.len > 1) blit(A.seal[age < 0.35 ? 1 : soon ? 2 : 0], x - 16, s.y * 8 - 1);
    else blit(A.pitman[age < 0.35 ? 1 : 0], x - 13, s.y * 8 - 1 - (soon ? 1 : 0));
  },
  step(s, age) {
    const x = s.x * 8;
    const y = s.y * 8;
    const f = age < 0.4 ? 1 : 0;
    if (s.kind === "rung") blit(A.rung[age < 0.9 ? 1 : 0], x - 2, y - 1 + (age < 0.12 ? 1 : 0));
    else if (s.kind === "stair") blit(A.stair[age < 0.9 ? 1 : 0], x - 2, y - 1 + (age < 0.12 ? 1 : 0));
    else blit((s.kind === "fiddler" ? A.fiddler : A.piper)[f], x + 4 - 13, y - 2);
  },
  burst(s, wait) {
    const x = Math.round((s.x + s.w / 2) * 8);
    const y = Math.round((s.y + s.h) * 8);
    const shiver = wait < 1.5 ? (Math.floor(R.beat * 12) & 1) : 0;
    if (s.kind === "paper") blit(A.paper[0], x - 17, y - 53);
    else if (s.kind === "plates") blit(A.heap[s.h], x - 20, y - HEAPS[s.h] + 1);
    else if (s.kind === "stack") blit(A.stack[s.h], x - 10 + shiver, y - A.stack[s.h].height + 1);
    else if (s.kind === "tubs") blit(A.tubs[s.h], x - 13 + shiver, y - A.tubs[s.h].height + 1);
    else if (s.kind === "ribbon") blit(A.tape[0], x - 15, y - 39);
  },
  ride(s, k, x, y, n) {
    if (n) return;
    if (s.kind === "sway") sway(s);
    else if (s.kind === "spring") blit(A.board, X(s.b) - 4, y0(s) - 1);
    else if (s.kind === "trunk") {
      const f = k > -0.06 && k < 0.2 ? 1 : 0;
      const img = A.trunk[f];
      blit(img, X(s.b) - 36, y0(s) - (f ? 24 : 32));
    }
  },
  over(s, k, x, y) {
    if ((s.kind !== "shot" && s.kind !== "again" && s.kind !== "dive") || k < 0 || k > 0.16) return;
    blit(A.puff[Math.min(3, Math.floor(k * 25))], X(s.b) - 12, (s.kind === "shot" ? Y(12) - 65 : s.kind === "again" ? Y(29.6) - 7 : Y(18) - 65) - 14);
  },
  hunter(t, k) {
    const b0 = R.beat;
    const size = b0 >= 224 ? 2 : b0 >= 192 ? 1 : 0;
    const r = [20, 27, 34][size];
    const rest = b0 < 240 || b0 > 251 ? 0 : b0 < 248 ? ease((b0 - 240) / 3) : 1 - ease((b0 - 248) / 3);
    const base = V.portrait ? 2 : R.room * (0.5 + 0.2 * R.mood);
    const reach = lerp(base + ((V.portrait ? 40 : 58) - base) * R.peek, -90, rest);
    const b = beatOf(R.x - (R.room - reach) / 8);
    const hit = bonk(b);
    const back = hit < 1 ? Math.sin(hit * Math.PI) * 12 : 0;
    pileX = V.camX - 20 + (reach + 20) * k - back;
    const cx = pileX - r;
    const cy = pathY(b - 0.8) * 8 - r - (R.beat % 1 < 0.15 ? 2 : 0);
    const turn = Math.floor((cx / r) * (6 / Math.PI));
    const step = ((turn % 12) + 12) % 12;
    const img = A.pile[size][step % 3];
    spun(img, 0, 0, img.width, img.height, cx - img.width / 2, cy - img.height / 2, Math.floor(step / 3), false);
    if (!size) blit(A.seal[Math.floor(R.beat * 2) & 1 ? 1 : 0], cx - 16, cy - r - 29);
    if (Math.random() < 0.3) fx.emit(cx, cy + r, 1, fx.DUST);
    if (passed(L.hunter.from) || passed(192) || passed(224)) {
      shake(200);
      fx.emit(cx, cy, 26, fx.POOF);
      for (let i = 0; i < 8; i++) fx.toss(A.bit[i & 3], cx, cy, -40 + i * 26, -90 - (i % 3) * 40);
    }
  },
  front() {
    if (V.camX < 450) for (let y = Y(12) - 48; y > V.camY - 48; y -= 48) blit(A.pole, DOOR[1] + 4, y);
    hoops(A.hoop[1]);
    cannons(true);
    for (const b of [224, 225, 226]) if (passed(b)) shake(150);
    if (passed(176)) shake(220);
  },
};

const y0 = (s) => s.y0 * 8;
