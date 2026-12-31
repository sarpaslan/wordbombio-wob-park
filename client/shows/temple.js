import { TILE, frames, sprite } from "../art.js";
import { V, blit, part, shake } from "../view.js";
import { R, beatOf, passed } from "../runner.js";
import { hum, sfx } from "../sound.js";
import * as fx from "../fx.js";

const RAD = 37;
const FINE = 8;
const ROPE = 62;
const TILT = 0.8;
const HAND = 13;
const STOMP = [0, 0.75, 1.5, 2.5, 3];
const SHOUTS = [71, 79, 87, 183, 191];
const LANDINGS = [72, 80, 88, 184, 192];
const LEAPS = [[95.2, 100.6, 60], [103.2, 108.4, 60], [207.2, 212.4, 56], [215.2, 220.4, 56]];
const DOORS = [168, 170, 172, 173, 174];
const SWING = 0.18;
const BLOWS = [228, 228.75, 229.5, 230, 230.5];
const DROP = 63;
const EDGE = 139.9;
const FALL = 141;
const SPLASH = 143;
const DEN = 178.2;
const HALT = 228.2;
const JUMP = 234.4;
const TOCK = 236.5;
const TWEET = 237.5;
const HOME = 232.33;

const A = {};
const ball = { on: false, at: 0, was: 0, x: 0, y: 0, f: 0, face: null };
let L = null;
let S = null;

const X = (b) => 80 + b * 24;
const Y = (up) => (L.h - up) * TILE;
const pick = (list, n) => list[((Math.floor(n) % list.length) + list.length) % list.length];
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function pave() {
  const tops = new Float32Array(L.w * 4).fill(9999);
  const lay = (s) => {
    const y = (s.y - (s.rise || 0)) * TILE;
    for (let i = Math.max(0, Math.ceil(s.x * 4)); i < Math.min(tops.length, (s.x + s.w) * 4); i++) tops[i] = Math.min(tops[i], y);
  };
  L.solids.filter((s) => !s.plank).forEach(lay);
  L.steps.forEach(lay);
  for (const s of L.pipes) lay({ ...s, rise: s.up });
  A.road = new Float32Array(Math.floor(beatOf(L.w)) * FINE);
  for (let q = 0; q < A.road.length; q++) {
    const mid = X(q / FINE);
    let y = 9999;
    for (let dx = -36; dx <= 36; dx += 2) {
      const i = Math.round((mid + dx) / 2);
      if (i >= 0 && i < tops.length) y = Math.min(y, tops[i] - Math.sqrt(RAD * RAD - dx * dx));
    }
    A.road[q] = y;
  }
  for (const [b0, b1, high] of LEAPS) {
    const from = A.road[Math.round(b0 * FINE)];
    const to = A.road[Math.round(b1 * FINE)];
    for (let q = Math.round(b0 * FINE); q <= b1 * FINE; q++) {
      const u = (q / FINE - b0) / (b1 - b0);
      A.road[q] = from + (to - from) * u - high * 4 * u * (1 - u);
    }
  }
}

function roadAt(b) {
  const q = Math.max(0, Math.min(A.road.length - 1.001, b * FINE));
  const i = Math.floor(q);
  return A.road[i] + (A.road[i + 1] - A.road[i]) * (q - i);
}

function chase() {
  const far = R.room - 50;
  const base = Math.min(far, Math.min(R.room, 64) * (0.26 + 0.34 * R.mood) - 18);
  return beatOf((V.camX + base + (Math.min(46, far) - base) * R.peek) / TILE);
}

function place() {
  const b = R.beat;
  ball.on = (b > DROP - 0.4 && b < SPLASH + 0.7) || b >= DOORS[4];
  if (!ball.on) return;
  let at = chase();
  let y = 0;
  let turn = (b - 3) * 4;
  ball.face = null;
  if (b < DROP + 1) y = -150 * (DROP + 1 - b) ** 2;
  if (b < 150) {
    if (b > 138) at += (EDGE - at) * clamp((b - 138) / (FALL - 138)) ** 2;
    if (b > 140.4) ball.face = A.oops;
    if (b > FALL) {
      at = EDGE + 0.7 * clamp(b - FALL);
      y = 32.8 * (Math.min(b, SPLASH) - FALL) ** 2 + Math.max(0, b - SPLASH) * 90;
    }
  }
  if (b > DOORS[4] - 0.3 && b < 190) {
    at = Math.max(DEN, at);
    if (b < 180) turn = 0;
    else if (at === DEN) turn = (b - 180) * (b - 180) * 14;
    if (at === DEN && b > 180) y -= Math.abs(Math.sin(b * 9)) * 2;
  }
  if (b > 230) {
    at = b > 231.2 ? HALT : Math.min(at, HALT);
    if (at === HALT) turn = 0;
  }
  const fixed = b >= FALL && b < 150;
  ball.was = ball.at;
  ball.at = at;
  ball.x = X(at);
  ball.y = (fixed ? Y(23) - RAD : roadAt(at)) + y;
  for (let i = 0; i < SHOUTS.length; i++) {
    const u = b - SHOUTS[i];
    if (u > 0 && u < 1) ball.y -= 104 * u * (1 - u);
  }
  if (!fixed) for (let i = 0; i < S.hurdles.length; i++) {
    const d = at - S.hurdles[i][1];
    if (d > -1 && d < 1 && S.hurdles[i][0] !== "frog") ball.y -= 13 * (1 - d * d);
  }
  if (b > JUMP) {
    const u = clamp((b - JUMP) / (TOCK - JUMP));
    ball.x += (X(HOME) - ball.x) * u;
    ball.y -= 1040 * u * (1 - u);
    turn = u < 1 ? -u * 32 : 0;
    if (b > TOCK) {
      ball.face = A.happy;
      const v = b - TOCK;
      if (v < 0.5) ball.y -= 40 * v * (0.5 - v);
      else if (b > TWEET + 0.5) ball.y -= Math.abs(Math.sin(b * Math.PI)) * 2;
    }
  } else if (b > JUMP - 0.6) ball.y += Math.floor(b * 12) & 1;
  ball.f = ((Math.floor(turn) % 16) + 16) % 16;
}

function stuck(img, angle, r) {
  const a = angle + (ball.f / 16) * Math.PI * 2;
  if (Math.cos(a) < -0.7) return;
  blit(img, ball.x + Math.sin(a) * r - img.width / 2, ball.y - Math.cos(a) * r - img.height / 2);
}

function drawBall() {
  const b = R.beat;
  const gap = b < 150 ? 1 : (b - DOORS[4]) / SWING;
  if (gap < 1) {
    const half = Math.round(36 * gap);
    if (half > 0) part(A.ball[ball.f], RAD + 1 - half, 0, half * 2, RAD * 2 + 2, ball.x - half, ball.y - RAD - 1);
    return;
  }
  blit(ball.face || A.ball[ball.f], ball.x - RAD - 1, ball.y - RAD - 1);
  if (ball.face) return;
  if (b < DEN - 10) {
    stuck(A.sprig[0], 0.5, RAD - 2);
    if (b > 74) stuck(A.sprig[1], 2.4, RAD - 1);
    if (b > 100) stuck(A.sprig[0], 4.2, RAD - 1);
  } else {
    stuck(A.lily, 0.35, RAD - 1);
    if (b > 184) stuck(A.sprig[1], 3.4, RAD - 1);
  }
  if (b > 200 && b < JUMP) blit(A.toucan[Math.floor(b * 2) & 1], ball.x - 12, ball.y - RAD - 15 - (Math.floor(b * 4) & 1));
}

function ballNoise() {
  const b = R.beat;
  const rolling = (b > 64 && b < 95) || (b > 109 && b < 140) || (b > 181 && b < 207) || (b > 221 && b < HALT + 2);
  if (rolling) hum("rumble", 0.12 + R.mood * 0.2 + R.peek * 0.1);
  if (rolling && Math.random() < 0.35) fx.emit(ball.x - 12, ball.y + RAD, 1, fx.DUST);
  if (passed(DROP + 1)) {
    shake(260);
    fx.emit(ball.x, ball.y + RAD, 26, fx.POOF);
    fx.emit(ball.x, ball.y, 30, fx.LEAF);
    for (let i = 0; i < 10; i++) fx.toss(A.sprig[i & 1], ball.x - 30 + i * 6, ball.y - 20, -60 + i * 16, -60 - (i % 3) * 40);
  }
  let thump = false;
  for (let i = 0; i < LANDINGS.length; i++) if (passed(LANDINGS[i])) thump = true;
  for (let i = 0; i < LEAPS.length; i++) if (ball.was < LEAPS[i][1] && ball.at >= LEAPS[i][1] && ball.at - ball.was < 1) thump = true;
  if (thump) {
    shake(120);
    fx.emit(ball.x - 14, ball.y + RAD, 9, fx.PUFF_L);
    fx.emit(ball.x + 14, ball.y + RAD, 9, fx.PUFF_R);
  }
  if (passed(SPLASH)) {
    shake(140);
    sfx("bubble", 0.8, 0.6);
    fx.emit(X(140.6), Y(6.6), 40, fx.SPLASH);
    fx.emit(X(140.6) + 24, Y(6.6), 20, fx.SPLASH);
  }
  if (b > 180 && b < DEN + 3.2 && ball.x === X(DEN)) fx.emit(ball.x - 10, ball.y + RAD, 1, fx.PUFF_L);
  if (passed(TOCK)) {
    shake(170);
    sfx("thud", 0.7, 0.9);
    fx.emit(ball.x - 20, ball.y + RAD, 10, fx.PUFF_L);
    fx.emit(ball.x + 20, ball.y + RAD, 10, fx.PUFF_R);
  }
}

function dawn() {
  const b = R.beat;
  const bar = ((b % 4) + 4) % 4;
  for (let i = 0; i < S.toucans.length; i++) {
    const [at, up, call] = S.toucans[i];
    const hop = bar - STOMP[i];
    const jump = b > -1 && hop > 0 && hop < 0.35 ? Math.sin((hop / 0.35) * Math.PI) * 4 : 0;
    const open = (b > call && b < call + 0.45) || jump > 1;
    blit(A.toucan[open ? 1 : 0], X(at) - 12, Y(up) - 17 - jump);
  }
  if (b > 30) return;
  const [at, up] = S.sleeper;
  const breath = Math.sin(((b % 2) / 2) * Math.PI);
  const x = X(at);
  const y = Y(up) - RAD + 2;
  blit(A.sleep, x - RAD - 1, y - RAD - 1);
  blit(A.cover, x - 43, y - RAD - 13 - Math.round(breath * 2));
  if (b > 9) blit(A.snore[Math.min(2, Math.floor(breath * 3))], x + 2, y + 2);
}

function flames() {
  for (let i = 0; i < S.torches.length; i++) blit(pick(A.flame, R.beat * 4 + i * 1.7), X(S.torches[i][0]) - 5, Y(S.torches[i][1]) - 15);
}

function faces() {
  for (let i = 0; i < S.faces.length; i++) {
    const [at, up, beat, mood] = S.faces[i];
    const t = R.beat - beat;
    const awake = t > 0 && t < (mood === "shout" ? 1 : 2.5);
    blit(awake ? A.face[mood] : A.face.sleep, X(at) - 25, Y(up) - 47 + (awake && t < 0.15 ? -2 : 0));
  }
}

function hurdles() {
  const b = R.beat;
  for (let i = 0; i < S.hurdles.length; i++) {
    const [kind, at, up] = S.hurdles[i];
    const t = b - at;
    if (t < -8 || t > 4) continue;
    const x = X(at);
    const y = Y(up);
    if (kind === "shard") {
      const since = t + 1.2;
      if (since < 0) continue;
      if (passed(at - 1.2)) fx.emit(x, y, 12, fx.GRIT);
      blit(A.shard[since < 0.1 ? 0 : 1], x - 19, y - 16 - (since > 0.1 && since < 0.25 ? 2 : 0));
    } else if (kind === "frog") {
      const hop = t - 0.95;
      const near = ball.on ? (ball.at - at) / 2 : 9;
      const lift = Math.round(near > -1 && near < 1 ? 100 * (1 - near * near) : hop > 0 && hop < 1 ? hop * (1 - hop) * 88 : 0);
      const breath = t < -1.15 && (((b % 2) + 2) % 2) < 1 ? 1 : 0;
      if (passed(at + 1.95)) fx.emit(x, y, 5, fx.PUFF_L);
      blit(t < -1.15 ? A.nap : A.frog[lift ? 1 : 0], x - 14, y - 22 + breath - lift);
    } else {
      if (passed(at)) fx.emit(x, y - 12, 4, kind === "root" ? fx.LEAF : fx.GRIT);
      const img = kind === "root" ? A.root : kind === "rock" ? A.boulder[1] : A.stump;
      blit(img, x - (img.width >> 1), y - img.height + 1 + (t > 0 && t < 0.12 ? 1 : 0));
    }
  }
}

function choir() {
  const b = R.beat;
  if (b < 174 || b > 190) return;
  for (let i = 0; i < S.choir.length; i++) {
    const [at, up] = S.choir[i];
    const t = b - at + 1.5 - (i & 1) * 0.2;
    if (t > 0) blit(A.toucan[2 + (Math.floor(b * 6 + i) & 1)], X(at) - 12 + t * (34 + i * 9), Y(up) - 17 - t * 22 - t * t * 16);
    else {
      const shout = b > 183 && b < 183.5;
      blit(A.toucan[shout ? 1 : 0], X(at) - 12, Y(up) - 17 - (shout && b < 183.15 ? 3 : 0));
    }
  }
}

function pressed() {
  const [at, up] = S.plate;
  const down = R.beat >= 60;
  blit(A.plate[down ? 1 : 0], X(at) - 25, Y(up) - 3);
  if (!passed(60)) return;
  shake(90);
  sfx("crack", 0.8, 0.8);
  fx.emit(X(at), Y(up), 14, fx.GRIT);
}

function ruin() {
  const b = R.beat;
  if (b > 126 && b < 142) for (let i = 0; i < 22; i++) {
    const t = b - 127.6 - i * 0.6;
    if (t < 0 || t > 1.5) continue;
    blit(A.boulder[(i * 7) % 3], X(128.4 + i * 0.6 + ((i * 13) % 7) * 0.55) - 12, Y(37) + 150 * t * t);
  }
  if (b > 130 && b < 144) for (let i = 0; i < 4; i++) {
    const t = b - 139.2 - i * 0.63;
    const wob = b > 136 && t < 0 && t > -1.2 ? Math.floor(b * 12 + i) & 1 : 0;
    if (t < 1.8) blit(A.brick[i & 1], X(135.75) + i * 23.5, Y(23) + wob + (t > 0 ? 70 * t * t : 0));
  }
  if (b > SPLASH && b < SPLASH + 2) blit(A.ring[Math.min(2, Math.floor((b - SPLASH) * 1.5))], X(140.6) - 14, Y(6.6) - 3);
}

function deep() {
  const b = R.beat;
  if (b < 138 || b > 172) return;
  for (let i = 0; i < S.shrooms.length; i++) {
    const [at, up, k, , beat] = S.shrooms[i];
    const t = b - beat;
    const top = Y(up) - 18 * k;
    if (t > -1 && t < 0) blit(A.drop, X(at) - 1, top - 6 - 110 * (1 - (t + 1) ** 2));
    if (t < 0) continue;
    const img = A.shroom[i];
    blit(img, X(at) - img.width / 2, Y(up) - img.height + (t < 0.12 ? 1 : 0));
    if (passed(beat)) fx.emit(X(at), top, 8, fx.SPLASH);
  }
  const t = b - 156.5;
  if (t > 0 && (t > 0.5 || !(Math.floor(t * 10) & 1))) blit(A.mural, X(S.mural[0]), Y(S.mural[1]));
}

function band() {
  const b = R.beat;
  if (b < 154 || b > 178) return;
  for (let i = 0; i < S.frogs.length; i++) {
    const [at, up, k] = S.frogs[i];
    const p = (((b + k) % 2) + 2) % 2;
    blit(A.frog[b > 159.9 && p < 0.4 ? 1 : 0], X(at) - 13, Y(up) - 21);
  }
}

function doors() {
  const b = R.beat;
  if (b < 160 || b > 184) return;
  for (let i = 0; i < S.doors.length; i++) {
    const [at, up, w] = S.doors[i];
    const u = clamp((b - DOORS[i]) / SWING);
    const top = Y(up) - 79;
    if (u < 1 && w === 4) part(A.door[i], 0, 80 * u, 36, 80 * (1 - u), X(at) - 18, top);
    else if (u < 1) {
      const wide = 36 * (1 - u);
      part(A.door[i], 36 - wide, 0, wide, 80, X(at) - 36, top);
      part(A.door[i], 0, 0, wide, 80, X(at) + 36 - wide, top);
    }
    if (!passed(DOORS[i])) continue;
    shake(70 + i * 20);
    fx.emit(X(at) - w * 4, Y(up), 6, fx.PUFF_L);
    fx.emit(X(at) + w * 4, Y(up), 6, fx.PUFF_R);
  }
}

function pebbles() {
  const b = R.beat;
  if (b < 61 || b > 64.6) return;
  for (let i = 0; i < 9; i++) {
    const x = X(60.6 + i * 0.75);
    const up = x < X(66) ? 35 : 34.5;
    const beat = (b - 61) * (b - 61) * 1.1 + i * 0.37 + 1;
    blit(A.chip[i % 4], x, Y(up) - 5 - Math.abs(Math.sin(beat * Math.PI)) * (1 + (b - 61) * 3));
  }
}

function flock() {
  const b = R.beat;
  if (b > 60 && b < 65) for (let i = 0; i < 7; i++) {
    const t = b - 60 - (i % 3) * 0.12;
    if (t > 0) blit(A.toucan[2 + (Math.floor(b * 5 + i) & 1)], X(58.6 + i * 1.1) + t * (30 + i * 5), Y(36.5 + (i % 3) * 1.5) - t * 20 - t * t * (14 + i * 3));
  }
  if (b > 207 && b < 226) for (let i = 0; i < 4; i++) {
    const t = b - 207;
    blit(A.toucan[2 + (Math.floor(b * 3 + i * 0.6) & 1)], V.camX + V.w * (0.95 - i * 0.17) + Math.sin(t * 0.7 + i) * 9 + Math.max(0, 1.5 - t) * 60 + Math.max(0, b - 223) ** 2 * 40, R.y * TILE - 74 + (i % 2) * 13 + Math.sin(t * 1.3 + i * 2) * 5);
  }
}

function guest() {
  const b = R.beat;
  if (b > TWEET - 1) {
    const u = clamp(b - TWEET + 1);
    const call = b > TWEET && (b * 2) % 4 < 1;
    blit(A.toucan[u < 1 ? 2 + (Math.floor(b * 6) & 1) : call ? 1 : 0], ball.x - 13 + 80 * (1 - u), ball.y - 13 - 66 * (1 - u) ** 2);
  }
}

function sunshine() {
  const b = R.beat;
  if (b < 111.8 || b > 117.5) return;
  const u = clamp((b - 111.8) * 5) * clamp((117.5 - b) * 2);
  for (let i = 0; i < 4; i++) blit(A.beam, V.camX + ((i * 61 - (b - 112) * 5 + 200) % (V.w + 120)) - 110, V.camY - 132 * (1 - u) - 4 + (i % 2) * 6);
}

function macaws() {
  const b = R.beat;
  if (b < 111.8 || b > 118) return;
  for (let i = 0; i < 4; i++) {
    const t = b - 111.8 - i * 0.55;
    if (t > 0) blit(A.macaw[i % 3][Math.floor(b * 4 + i) & 3], V.camX - 60 + t * 66, Y(25.5) - 69 + (i % 2) * 10);
  }
}

function vine(s, k, x, y, n) {
  const mid = X(s.b + s.len / 2);
  const wide = Math.asin(Math.min(0.7, (s.len * 12) / ROPE));
  let a = 0;
  let hx = x * TILE;
  let hy = y * TILE - HAND;
  if (k >= 0 && k <= 1) a = Math.asin(Math.max(-0.7, Math.min(0.7, (hx - mid) / ROPE)));
  else {
    if (k < 0 && R.beat < s.b - 9) return;
    const end = k < 0 ? s.y0 : s.y1;
    a = -wide * Math.cos(k * Math.PI) * (k < 0 ? 1 : Math.max(0.2, 1.3 - k * 0.3));
    hx = mid + Math.sin(a) * ROPE;
    hy = end * TILE - HAND + (Math.cos(a) - Math.cos(wide)) * ROPE;
  }
  const f = Math.round((a / TILT) * 8) + 8;
  const t = ((f - 8) / 8) * TILT;
  const img = A.vine[f];
  const left = t >= 0 ? 7 : img.width - 7;
  blit(img, hx - left - Math.sin(t) * ROPE, hy - 2 - Math.cos(t) * ROPE);
  if (!n) blit(A.clump, mid - 22, hy - Math.cos(a) * ROPE - 14);
}

function macaw(s, k, x, y, n) {
  let px = x * TILE;
  let py = y * TILE;
  const flap = Math.floor(R.beat * 4 + n) & 3;
  if (k < 0) {
    const t = s.b - R.beat;
    if (t > 4) return;
    px = X(s.b) + t * 12;
    py = s.y0 * TILE + t * t * 34;
  } else if (k > 1) {
    const t = R.beat - s.b - s.len;
    if (t > 5) return;
    px = X(s.b + s.len) + t * 34;
    py = s.y1 * TILE - t * t * 16 + Math.sin(Math.min(1, t) * Math.PI) * 14;
  } else if (n) py += k < 0.12 ? (0.12 - k) * 300 : k > 0.9 ? (k - 0.9) * 260 : 0;
  blit(A.macaw[n % 3][flap], px - 27, py - 19);
}

export default {
  side: [0.2, 0.16],
  up: 2.5,
  sounds: { "temple/wall": "crumble" },
  set(level) {
    L = level;
    S = L.scene;
    A.ball = frames("temple/ball", 16);
    for (const name of ["sleep", "happy", "oops", "cover", "paw", "arm", "shaft", "gate", "lily", "clump", "mural", "drop", "beam", "nap", "root", "stump"]) A[name] = sprite(`temple/${name}`);
    for (const [name, n] of [["wall", 2], ["chip", 4], ["pillar", 2], ["vine", 17], ["toucan", 4], ["door", 5], ["frog", 2], ["flame", 3], ["ring", 3], ["boulder", 3], ["plate", 2], ["snore", 3], ["brick", 2], ["sprig", 2], ["shard", 2]]) A[name] = frames(`temple/${name}`, n);
    A.macaw = [0, 1, 2].map((k) => frames(`temple/macaw:${k}`, 4));
    A.slab = [0, 1, 2].map((k) => frames(`temple/slab:${k}`, 2));
    A.drum = { 2: frames("temple/drum:2", 2), 3: frames("temple/drum:3", 2) };
    A.face = Object.fromEntries(["sleep", "wink", "shout", "stare"].map((mood) => [mood, sprite(`temple/face:${mood}`)]));
    A.shroom = S.shrooms.map((_, i) => sprite(`temple/shroom:${i}`));
    A.holes = new Map(L.slams.map((s) => [s, Y((S.front.find(([b0, b1]) => s.x * TILE > X(b0) && s.x * TILE < X(b1)) || [0, 0, 0, 46])[3]) + 4]));
    pave();
  },
  far: sunshine,
  back() {
    place();
    faces();
    dawn();
    flames();
    pressed();
    hurdles();
    choir();
    ruin();
    deep();
    band();
    doors();
    pebbles();
    flock();
    macaws();
  },
  front() {
    guest();
  },
  hunter() {
    if (!ball.on) return;
    drawBall();
    ballNoise();
  },
  step(s, age) {
    const k = (s.b * 2) % 3;
    blit(A.slab[k][age < 0.6 ? 1 : 0], s.x * TILE - 2, s.y * TILE + (age < 0.15 ? 3 : age < 4 ? 2 : 0));
  },
  drum(s, age, soon) {
    const y = age < 0.12 ? 2 : soon ? -1 : 0;
    blit(A.drum[s.w][age < 0.4 ? 1 : 0], s.x * TILE, s.y * TILE + y);
  },
  pipe(s, up) {
    const x = s.x * TILE - 1;
    const over = clamp((ball.at - beatOf(s.x + s.w) - 0.4) * 2);
    const high = R.beat > s.beats[0] + 0.5 && R.beat < 142 ? Math.max(up, s.up * (1 - over * over)) : up;
    const y = Math.round((s.y - high) * TILE);
    const end = V.camY + V.h;
    for (let k = y + 40; k < end; k += 16) blit(A.shaft, x, k);
    blit(A.pillar[high > 0.1 ? 1 : 0], x, y);
  },
  burst(s, wait) {
    const shiver = wait < 1 ? Math.floor(R.beat * 16) & 1 : 0;
    blit(A.wall[wait < 1.5 ? 1 : 0], s.x * TILE + shiver, s.y * TILE);
  },
  bits: () => A.chip,
  slam(s, down, soon, since) {
    const x = s.x * TILE;
    if (s.kind === "temple/gate") {
      let sink = 0;
      for (let i = 0; i < BLOWS.length; i++) {
        if (R.beat >= BLOWS[i]) sink += 4;
        if (passed(BLOWS[i])) fx.emit(x + 12, (s.y + s.h) * TILE + sink, 6, fx.GRIT);
      }
      blit(A.gate, x - 1, s.y * TILE - 1 + Math.max(down * TILE, sink));
      if (passed(s.beats[0])) shake(200);
      return;
    }
    const y = Math.round((s.y + s.h + down) * TILE);
    const jog = soon < 0.5 ? (Math.floor(R.beat * 14) & 1) * 2 - 1 : 0;
    const top = A.holes.get(s);
    for (let k = y - 34; k > top; k -= 8) blit(A.arm, x + 3 + jog, k);
    if (y - 27 > top) blit(A.arm, x + 3 + jog, top);
    blit(A.paw, x - 4 + jog, y - 27 + (since < 0.1 ? 1 : 0));
  },
  ride(s, k, x, y, n) {
    if (s.kind === "temple/vine") vine(s, k, x, y, n);
    else if (s.kind === "temple/macaw") macaw(s, k, x, y, n);
  },
};
