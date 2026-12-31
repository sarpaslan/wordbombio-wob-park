import { TILE, frames, sprite } from "../art.js";
import { rideY } from "../world.js";
import { V, blit, facing, fill, g, part } from "../view.js";
import { R, passed } from "../runner.js";
import { sfx } from "../sound.js";
import * as fx from "../fx.js";

const DEEP = ["#24606c", "#0e1a32", "#0f3048", "#1b7886"];
const DEEPER = ["#1f5462", "#0b152a", "#0c293f", "#17697a"];
const FOAM = ["#eef4d0", "#d4f2fa", "#c8ecdc", "#fffce4"];
const GLINT = ["#64b0a4", "#3f7898", "#3f8496", "#74d8c8"];
const DUSK = "#0b1226";
const FLASH = "#cfeef8";
const GOLD = "#ffe6a0";
const SLAMS = [120, 124, 128, 132, 136, 140];
const BOLTS = [116, 118.5, 120, 124, 128, 130, 132, 136, 140, 144, 145, 146, 149];
const SQUAWKS = [0.5, 2.5, 115, 161];
const PLINKS = [159, 159.667, 165, 165.667, 166, 166.667, 167, 167.667];
const HEAD_W = 208;
const EYES = 34;
const LOOK_X = 9;
const LOOK_Y = 8;
const SPRAY = { angle: -Math.PI / 2, spread: 1.4, speed: 120, life: 900, gravity: 210, size: 2, jitter: 14, colors: ["#d4f2fa", "#8fd0e8", "#ffffff"] };
const FIRE = [["#f0583c", "#ffd98a"], ["#1f9c8c", "#fffce4"], ["#e88a1c", "#fff6d0"]];

const A = {};
const T = [0, 0, 0];
const arches = [];
let L = null;
let sea = 0;
let look = 0;
let rock = 0;
let bolt = 9;
let boltAt = 0;

const xOf = (b) => (10 + 3 * b) * TILE;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v) => v * v * (3 - 2 * v);
const smooth = (v) => ease(clamp(v));

function since(list) {
  let best = 99;
  for (let i = 0; i < list.length; i++) if (R.beat >= list[i]) best = Math.min(best, R.beat - list[i]);
  return best;
}

function until(list) {
  let best = 99;
  for (let i = 0; i < list.length; i++) if (list[i] > R.beat) best = Math.min(best, list[i] - R.beat);
  return best;
}

function clock() {
  const mid = V.camX + V.w / 2;
  look = 0;
  for (let i = 0; i < 3; i++) {
    T[i] = R.beat + (L.backs[i].x * TILE - mid) / (3 * TILE);
    if (mid >= L.backs[i].x * TILE) look = i + 1;
  }
  const s = Math.cos(R.beat * Math.PI);
  rock = Math.round(Math.sign(s) * Math.abs(s) ** 0.6 * 2);
  bolt = Math.min(since(BOLTS), look ? 99 : 9);
  boltAt = 0;
  for (let i = 0; i < BOLTS.length; i++) if (R.beat >= BOLTS[i]) boltAt = i;
}

const shade = () => clamp((R.beat - 106) / (T[0] - 106)) * 0.82;

function wash(color, alpha) {
  if (alpha <= 0) return;
  g.globalAlpha = Math.min(1, alpha);
  g.fillStyle = color;
  g.fillRect(0, 0, V.cw, V.ch);
  g.globalAlpha = 1;
}

function eyes(cx, cy, lid, brow, dx, dy, lift = 0, set = A.eye) {
  const shut = (R.beat + 3) % 7 < 0.18 ? 2 : lid;
  for (let s = -1; s <= 1; s += 2) {
    const x = cx + s * EYES;
    facing(set[shut], x - 21, cy - 21, s > 0);
    if (shut < 2) {
      const p = A.pupil[lid === 1 ? 0 : 1];
      blit(p, x - 9 + Math.round(dx - s * 2), cy - (lid === 1 ? 2 : 10) + Math.round(lid === 1 ? Math.max(0, dy * 0.6) : dy));
    }
    if (brow >= 0) facing(A.brow[brow], x - (s < 0 ? 23 : 21), cy - 34 - lift + (brow ? -2 : 2), s > 0);
  }
}

function gaze(cx, cy) {
  const f = R.front;
  const y = f ? f.y : R.y;
  A.dx = clamp((R.x * TILE - cx) / 9, -LOOK_X, LOOK_X);
  A.dy = clamp((y * TILE - 6 - cy) / 6, -LOOK_Y, LOOK_Y);
}

function deckLine() {
  return V.camY + (V.h - V.pad) * (V.portrait ? 0.64 : 0.57);
}

function body(img, color, x, top) {
  blit(img, x - HEAD_W / 2, top);
  fill(color, x - HEAD_W / 2 + 1, top + 136, HEAD_W - 2, 90);
}

function hunt() {
  if (look !== 1 || R.beat > 150) return;
  const up = smooth((R.beat - T[0] - 0.3) / 2.4) * smooth((149.6 - R.beat) / 1.2);
  if (up <= 0) return;
  const wait = until(SLAMS);
  const hit = since(SLAMS);
  const heave = wait < 1 ? -5 * smooth(1 - wait) : hit < 0.5 ? 6 * (1 - hit * 2) : 0;
  const cx = Math.round(V.camX + V.w * (V.portrait ? 0.66 : 0.68)) + rock;
  const top = Math.round(deckLine() - (V.portrait ? 138 : 66) * up + (1 - up) * 90 + heave);
  const lit = bolt < 0.4;
  const kind = R.beat > 140.4;
  body(lit ? A.head : A.night, lit ? "#cc4460" : "#3d1d46", cx, top);
  const cy = top + 38;
  gaze(cx, cy);
  eyes(cx, cy, kind || hit < 0.5 ? 0 : 1, kind ? 1 : 0, A.dx, A.dy, kind ? 2 : wait < 1 ? 3 : 0);
  if (V.portrait) blit(A.mouth[0], cx - 46, top + 80);
}

function party() {
  const up = smooth((R.beat - 208.4) / 1.8) * smooth((228.8 - R.beat) / 1.4);
  if (up <= 0) return;
  const sway = Math.round(Math.cos(R.beat * Math.PI) * 3);
  const cx = Math.round(V.camX + V.w * (V.portrait ? 0.6 : 0.66)) + sway;
  const top = Math.round(deckLine() - (V.portrait ? 134 : 64) * up + (1 - up) * 90) + (R.beat % 1 < 0.2 ? 2 : 0);
  body(A.haze, "#dc8688", cx, top);
  const cy = top + 38;
  gaze(cx, cy);
  const q = R.beat % 16;
  eyes(cx, cy, q > 6.5 && q < 12 ? 0 : 2, -1, A.dx, A.dy, 0, A.eyehaze);
}

function friend() {
  const up = smooth((R.beat - 234.4) / 1.5);
  if (up <= 0) return;
  const cx = Math.round(V.camX + V.w * (V.portrait ? 0.62 : 0.68)) + rock;
  const top = Math.round(deckLine() - (V.portrait ? 138 : 80) * up + (1 - up) * 90) + (R.beat > 240 && R.beat % 1 < 0.2 ? 2 : 0);
  body(A.head, "#cc4460", cx, top);
  const cy = top + 32;
  gaze(cx, cy);
  const burp = R.beat >= 237.667 && R.beat < 238.7;
  const puff = R.beat >= 237 && R.beat < 237.667;
  const cheer = R.beat >= 240;
  eyes(cx, cy, burp || puff || (cheer && R.beat < 241) ? 2 : 0, 1, A.dx, A.dy, burp ? 4 : 0);
  if (burp) blit(A.mouth[2], cx - 19, top + 54 - (R.beat % 0.334 < 0.1 ? 1 : 0));
  else blit(A.mouth[cheer ? 1 : 0], cx - 46, top + (cheer ? 54 : 60));
}

const rise = () => smooth((R.beat - 174) / 1.7);

function headX() {
  const x = L.head.x * TILE;
  const under = V.camX + V.w * (V.portrait ? 0.5 : 0.55);
  return Math.round(under + (x - under) * smooth((R.beat - 173.4) / 2.2));
}

function island() {
  if (R.beat < 173.9 || R.beat > 187) return;
  const up = rise();
  const y = (L.zero - L.head.up) * TILE;
  blit(A.head, headX() - HEAD_W / 2, Math.round(sea + 8 + (y - sea - 8) * up));
}

function islandEyes() {
  if (R.beat < 171.96 || R.beat > 187) return;
  const x = headX();
  const y = Math.round(sea + 30 + ((L.zero - L.head.up) * TILE + 32 - sea - 30) * rise());
  gaze(x, y);
  eyes(x, y, R.beat < 172.2 ? 2 : R.beat < 172.5 ? 1 : 0, R.beat > 175 ? 1 : -1, A.dx, A.dy, 0);
}

function giant() {
  if (R.beat < 186 || R.beat > 213) return;
  const f = L.face;
  const x = Math.round(f.x * TILE);
  const top = (L.zero - f.up) * TILE - (V.portrait ? 128 : 100) + (rock > 0 ? 1 : 0);
  body(A.head, "#cc4460", x, top);
  const m = top + (V.portrait ? 72 : 57);
  blit(A.maw, x - 67, m);
  fill("#4a1233", x - 56, m + 74, 112, 60);
  const cy = top + (V.portrait ? 42 : 32);
  gaze(x, cy);
  eyes(x, cy, 0, 1, A.dx, Math.max(2, A.dy), 0);
}

function curtain() {
  const up = R.beat < 150.2 ? ease(clamp((R.beat - 148.9) / 0.9)) : 1 - ease(clamp((R.beat - T[1] - 0.25) / 1.5));
  if (up <= 0 || R.beat < 148.9 || R.beat > T[1] + 1.8) return;
  const y = sea + 6 - up * (sea - V.camY + 22);
  const c = look > 1 ? 2 : 1;
  swell(y, c, 3);
  fill(DEEP[c], V.camX - 2, y + 11, V.w + 4, V.h);
  for (let k = 0; k < (up > 0.6 ? 7 : 0); k++) {
    const x = V.camX + ((k * 53 + 17) % V.w);
    const s = ((R.beat * 46 + k * 37) % 90);
    fill(GLINT[c], x, y + 18 + s, 1, 14 + (k % 3) * 6);
  }
  if (Math.random() < 0.6) fx.emit(V.camX + Math.random() * V.w, y, 2, SPRAY);
}

function swell(y, c, speed) {
  const off = (R.beat * 8 * speed) % 64;
  for (let x = Math.floor((V.camX + off) / 64) * 64 - off; x < V.camX + V.w; x += 64) blit(A.crest[c], x, y);
}

function water() {
  const bob = Math.round(Math.sin(R.beat * Math.PI * 0.5) * (look === 1 ? 2 : 1));
  const y = sea + (look === 2 ? 0 : bob) - 3;
  if (y > V.camY + V.h) return;
  if (look === 2) {
    fill(DEEP[2], V.camX - 1, y + 3, V.w + 2, V.h);
    fill(FOAM[2], V.camX - 1, y + 3, V.w + 2, 1);
  } else {
    fill(DEEP[look], V.camX - 1, y + 11, V.w + 2, V.h);
    swell(y, look, look === 1 ? 2 : 1);
  }
  fill(DEEPER[look], V.camX - 1, y + 30, V.w + 2, V.h);
  for (let k = 0; k < 7; k++) {
    const w = 10 + ((k * 7) % 12);
    const span = V.w + 60;
    const x = V.camX + ((((k * 71 - V.camX * 0.9 + (k % 2 ? 1 : -1) * R.beat * 2) % span) + span) % span) - 30;
    fill(k % 3 ? DEEP[look] : GLINT[look], x, y + 17 + k * 9, w, 1);
  }
  const dusk = look ? 0 : shade();
  if (!dusk) return;
  g.globalAlpha = dusk;
  fill(DUSK, V.camX - 1, y, V.w + 2, V.h);
  g.globalAlpha = 1;
}

function moonlight() {
  if (look !== 2 && !(R.beat > T[1] && R.beat < T[2])) return;
  const x = V.camX + V.w * 0.78;
  const y = sea + 1;
  for (let k = 0; k < 16; k++) {
    const w = Math.max(3, 30 - k * 1.2 - ((k * 5) % 7) * 2 + Math.round(Math.sin(R.beat * 1.6 + k * 1.9) * 4));
    const dx = Math.round(Math.sin(R.beat * 0.8 + k * 1.3) * 3);
    fill(k < 3 ? "#fbf6d8" : k < 8 ? "#cfe4c8" : "#7fb4b0", x - w / 2 + dx, y + k * 4, w, k < 8 ? 2 : 1);
  }
}

function pass(from, len, deep, f) {
  const u = (R.beat - from) / len;
  if (u < 0 || u > 1) return;
  const x = V.camX - 175 + (V.w + 180) * u;
  blit(A.shade[f + (Math.floor(R.beat) & 1)], x, sea + deep + Math.round(Math.sin(R.beat * 0.8) * 2));
}

function shadow() {
  if (look === 0) {
    pass(50, 10, 32, 0);
    pass(83, 13, 15, 0);
  } else if (look === 2) pass(155.5, 15.5, 16, 2);
}

function rings() {
  if (look !== 2 || R.beat > 172) return;
  for (let i = 0; i < L.notes.length; i++) {
    const n = L.notes[i];
    if (n.b < 152) continue;
    if (n.b > R.beat) break;
    const t = R.beat - n.b;
    if (t > 2.4) continue;
    const x = n.x * TILE;
    const w = 6 + t * 26;
    const c = t < 1 ? "#c8ecdc" : "#3f8496";
    fill(c, x - w, sea + 10, w * 0.6, 1);
    fill(c, x + w * 0.4, sea + 10, w * 0.6, 1);
    fill(c, x - w * 0.4, sea + 10 + 2 + t * 2, w * 0.8, 1);
    fill(c, x - w * 0.4, sea + 9 - t, w * 0.8, 1);
  }
}

function raftY(b) {
  let y = L.zero - L.raft.up;
  for (let i = 0; i < L.rides.length; i++) {
    const s = L.rides[i];
    if (s.kind === "raft" && b >= s.b) y = rideY(s, Math.min(b, s.b + s.len));
  }
  return y * TILE;
}

function raft() {
  const { from, to } = L.raft;
  if (R.beat < from - 0.45 || R.beat > to + 2) return;
  const on = R.beat <= to;
  const x = on ? R.x * TILE - 78 : xOf(to) - 78 - (R.beat - to) * 14;
  const lead = Math.min(R.beat, to);
  const sink = (1 - smooth((R.beat - from + 0.45) / 0.9)) * 30 + (on ? 0 : (R.beat - to) ** 2 * 26);
  if (R.beat >= 171.9) {
    for (let q = 0; q < 98; q += 2) {
      const y = Math.round(raftY(Math.min(lead, (x + q + 1 - 80) / 24)) + sink);
      if (q === 26) blit(A.raftmast[Math.floor(R.beat) & 1], x + 22, y - 56);
      part(A.raft, q, 0, 2, 22, x + q, y - 1);
    }
    return;
  }
  const y = Math.round(raftY(lead) + sink) + (Math.floor(R.beat) & 1);
  for (let k = 0; k < 5; k++) fill(k % 2 ? "#16384c" : "#1c4456", x + 6 + k * 3 + (k % 2) * 4, y + 24 + k * 4, 86 - k * 8, 2);
  for (let k = 0; k < 6; k++) {
    const w = 6 - k + Math.round(Math.sin(R.beat * 2 + k * 2));
    if (w > 0) fill("#d8a860", x + 27 - w / 2, y + 25 + k * 5, w, 2);
  }
  blit(A.raftmast[Math.floor(R.beat) & 1], x + 22, y - 56);
  blit(A.raft, x, y - 1);
  fill(DEEP[look], x, y + 16, 98, 6);
  fill(FOAM[look], x - 2, y + 15, 102, 1);
  blit(A.gull[since(SQUAWKS) < 0.6 ? 2 : 0], x + 24, y - 72);
}

function calm() {
  if (R.beat < 150 || R.beat > 173) return;
  const b = xOf(156.2);
  const ring = R.beat >= 154 && R.beat < 155.2 ? 1 : R.beat >= 165 && R.beat < 166 ? 1 : Math.floor(R.beat / 2) & 1;
  blit(A.buoy[ring], b, sea - 34 + (Math.floor(R.beat) & 1));
  const play = until(PLINKS) < 0.12 || since(PLINKS) < 0.25;
  const x = R.x * TILE + (V.portrait ? 32 : 62) + (1 - smooth((R.beat - 155) / 3.4)) * V.w;
  if (R.beat < 172) {
    const y = sea - 38 + (Math.floor(R.beat * 0.75) & 1);
    blit(A.potboat[play ? 1 : 0], x + smooth((R.beat - 169) / 3) * 90, y);
  }
}

function surge() {
  for (let i = 0; i < L.rides.length; i++) {
    const s = L.rides[i];
    if (s.kind !== "wave" && s.kind !== "arm" && s.kind !== "lift") continue;
    const early = s.kind === "wave" ? 2.6 : s.kind === "lift" ? 12 : 2.4;
    const x0 = xOf(s.b);
    const x1 = xOf(s.b + s.len);
    if (R.beat < s.b - early - 0.2 || x1 + 40 < V.camX || x0 - 40 > V.camX + V.w) continue;
    const k = s.kind === "lift" ? 1 : Math.min(smooth((R.beat - s.b + early) / (early - 0.5)), 1 - smooth((R.beat - s.b - s.len - 2.7) / 1.3));
    if (k <= 0) continue;
    if (s.kind === "wave") wave(s, x0, x1, k);
    else limb(s, x0, x1, k);
  }
}

function wave(s, x0, x1, k) {
  const c = look;
  const run = Math.floor(R.beat * 10);
  for (let x = x0 - 12; x < x1 + 12; x += 2) {
    const b = (x + 1 - 80) / 24;
    const edge = clamp((x - x0 + 12) / 12) * clamp((x1 + 12 - x) / 12);
    const top = rideY(s, b) * TILE;
    const y = Math.round(sea + (top - sea) * k * (0.35 + 0.65 * edge) + Math.sin(x * 0.16 + R.beat * 3) * 0.8);
    const h = sea + 12 - y;
    if (h <= 0) continue;
    const lump = Math.abs(((x - run + 640) % 19) - 9);
    const foam = lump < 4 ? 5 - (lump >> 1) : 2;
    fill(DEEP[c], x, y, 2, h);
    fill(GLINT[c], x, y, 2, foam + 3);
    fill(FOAM[c], x, y - (lump < 3 ? 1 : 0), 2, foam);
    for (let q = 0; q < 3; q++) {
      const d = 13 + q * 12;
      if (d + 2 < h && (x + q * 17 - run * 2 + 900) % 37 < 21 - q * 4) fill(GLINT[c], x, y + d, 2, 1);
    }
  }
}

function limb(s, x0, x1, k) {
  const img = A.arch[arches.indexOf(s)];
  if (img) blit(img, x0 - 1, Math.round(sea + 12 - img.height * k));
}

function crew() {
  for (let i = 0; i < L.crew.length; i++) {
    const c = L.crew[i];
    const x = c.x * TILE;
    if (x < V.camX - 60 || x > V.camX + V.w + 60) continue;
    const t = since(c.beats);
    const w = until(c.beats);
    const rail = sea - c.up * TILE - 1;
    const shout = t < 0.62;
    const party = R.beat > 236 && c.x > 700;
    const h = shout ? 24 : w < 0.5 || t < 1.1 || party ? 15 : 10;
    for (let n = 0; n < c.n; n++) {
      const img = A.walrus[(shout ? 1 : 0) + ((n + i) & 1 ? 2 : 0)];
      const hop = !shout && (Math.floor(R.beat) + n) & 1 ? 1 : 0;
      part(img, 0, 0, 30, h + hop, x + (n - (c.n - 1) / 2) * 15.2 - 15, rail - h - hop);
    }
    const gx = x + c.n * 7.6 + 5;
    const bird = since(SQUAWKS) < 0.5 ? 2 : shout || w < 0.06 ? 1 : 0;
    if (i % 3 !== 2) blit(A.gull[bird], gx, rail - 19);
    else blit(A.crab[(R.beat + 3) % 2 < 0.35 ? 1 : 0], gx, rail - 15);
  }
}

function props() {
  for (let i = 0; i < L.bells.length; i++) {
    const b = L.bells[i];
    const x = b.x * TILE;
    if (x < V.camX - 40 || x > V.camX + V.w) continue;
    const t = i ? R.beat - 240 : R.beat;
    const f = t >= 0 && t < 1.5 ? [0, 1, 2, 1][Math.floor(t * 6) & 3] : 1;
    blit(A.bell[f], x + 5, sea - b.up * TILE - 38);
  }
  for (let i = 0; i < L.cooks.length; i++) {
    const c = L.cooks[i];
    const x = c.x * TILE;
    if (x < V.camX - 50 || x > V.camX + V.w + 20) continue;
    const t = since(c.beats);
    const y = sea - c.up * TILE - 41;
    blit(A.cook[t < 0.9 ? 2 : Math.floor(R.beat * 1.5) & 1], x, y);
    for (let q = 0; q < c.beats.length; q++) if (passed(c.beats[q])) fx.emit(x + 26, y + 26, 16, A.soup);
  }
}

function waves() {
  for (let i = 0; i < L.waves.length; i++) {
    const w = L.waves[i];
    const x = Math.round(xOf(w.b));
    if (x < V.camX - 70 || x > V.camX + V.w + 20) continue;
    const near = until(w.beats);
    const t = since(w.beats);
    const up = Math.max(smooth(1 - near / 0.5), t < 1 ? 1 : 1 - smooth((t - 1) / 0.8));
    if (up > 0) blit(A.wavearm[t < 0.3 ? 2 : t < 0.7 ? 0 : 1], x, Math.round(sea + 6 - 98 * up));
  }
}

function wreckage() {
  if (R.beat < 112 || R.beat > 146) return;
  const m = xOf(124.6);
  const t = R.beat - 124;
  const deck = sea - 3.5 * TILE;
  if (t < 2.2 && m > V.camX - 160 && m < V.camX + V.w + 60) {
    const f = t < 0.15 ? 0 : t < 0.55 ? 1 : t < 0.85 ? 2 : 3;
    const down = t < 1 ? 0 : Math.round((t - 1) ** 2 * 60);
    if (down < 60) part(A.mast[f], 0, 0, 150, 118 - down, m - 30, deck - 117 + down);
  }
  for (let q = 0; q < 2; q++) {
    const b = 120 + q * 8;
    const t = R.beat - b;
    if (t < 0 || t > 0.7) continue;
    for (let k = 0; k < 7; k++) {
      const h = Math.sin(clamp(t / 0.6 - k * 0.03) * Math.PI) * (13 - k * 1.4);
      if (h > 0.5) blit(A.plank, xOf(b) + 58 + k * 19, sea - 3.5 * TILE - h);
    }
  }
  if (R.beat < 137.4) {
    const t = Math.max(0, R.beat - 136);
    const x = xOf(137);
    const y = sea - 4 * TILE + (t > 0 ? 3 + t * t * 60 : 0);
    if (y < sea + 8) blit(A.chunk, x - 1, y - 1);
  }
  if (passed(124)) sfx("creak", 0.7, 0.8);
  if (passed(128)) for (let k = 0; k < 4; k++) fx.toss(A.ball, xOf(129.6) + k * 14, sea - 40, 50 + k * 34, -120 - k * 18);
  if (passed(132)) fx.toss(A.wheel, xOf(133) + 40, sea - 56, 60, -190);
  if (passed(136)) {
    fx.emit(xOf(137) + 12, sea, 22, SPRAY);
    sfx("crumble", 0.8, 1.1);
  }
  if (passed(140)) fx.emit(xOf(141) + 12, sea, 22, SPRAY);
}

function lurk() {
  if (R.beat < 113.2 || R.beat > 118.6) return;
  const up = smooth((R.beat - 113.2) / 0.8) * smooth((118.6 - R.beat) / 0.8);
  const y = sea + 3 + Math.round(Math.sin(R.beat * 2)) + (1 - up) * 24;
  part(A.lurk[(R.beat > 114.6 && R.beat < 114.8) || R.beat < 113.8 ? 1 : 0], 0, 0, 56, 22, xOf(117) - 10 + (R.beat - 113) * 3, y);
}

function skyline() {
  if (R.beat < 226 || R.beat > 236.5) return;
  const k = smooth((R.beat - 226) / 2);
  const line = V.camY + (V.h - V.pad) * 0.78 - 12;
  for (let i = 0; i < 6; i++) {
    const x = V.camX + ((i * 41 + 12 - (R.beat - 224) * 3 + 400) % (V.w + 40)) - 34;
    blit(A.fleet[i % 3], x, Math.round(line - 28 + (i % 3) * 5 + (1 - k) * 30) + ((Math.floor(R.beat) + i) & 1));
  }
}

function bloom() {
  for (let q = 0; q < 6; q++) {
    const b = 224 + (q >> 1) + (q & 1) * 0.333;
    const t = R.beat - b;
    if (t < 0 || t > 1.5) continue;
    const x = V.camX + V.w * (0.2 + ((q * 0.37) % 0.72));
    const y = V.camY + V.h * (0.12 + ((q * 5) % 3) * 0.07);
    const r = 34 * (1 - (1 - Math.min(1, t / 0.9)) ** 3);
    const c = FIRE[q % 3];
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const s = t > 1.1 ? 1 : 2;
      fill(c[0], x + dx * r, y + dy * r + t * t * 6, s, s);
      if (t < 1) fill(c[1], x + dx * r * 0.72, y + dy * r * 0.72 + t * t * 5, s, s);
      if (t < 0.5) fill(c[1], x + dx * r * 0.4, y + dy * r * 0.4, 1, 1);
    }
  }
}

function rain() {
  if (look !== 1) return;
  g.globalAlpha = 0.45;
  for (let k = 0; k < 22; k++) {
    const y = (k * 47 + R.beat * (170 + (k % 4) * 22)) % (V.h + 20);
    const x = ((((k * 61 - R.beat * 40 - y * 0.35) % (V.w + 20)) + V.w + 20) % (V.w + 20)) - 8;
    fill("#a8d4e8", V.camX + x, V.camY + y - 10, 1, 4);
    fill("#a8d4e8", V.camX + x - 1, V.camY + y - 6, 1, 4);
  }
  g.globalAlpha = 1;
}

function belch() {
  for (let q = 0; q < 2; q++) if (passed(q ? 238 : 237.667)) fx.emit(V.camX + V.w * 0.68, V.camY + V.h * 0.44, 14, A.air);
  const t = (R.beat - 237.8) / 1.2;
  if (t < 0 || t > 1.12) return;
  const x0 = V.camX + V.w * 0.68;
  const y0 = V.camY + V.h * 0.42;
  const x1 = R.x * TILE;
  const y1 = R.y * TILE - 8;
  const k = smooth(t);
  const x = x0 + (x1 - x0) * k;
  const y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 18;
  blit(A.bubble[t > 1.04 ? 3 : t > 0.98 ? 2 : Math.floor(R.beat * 4) & 1], x - 14, y - 14);
  if (passed(239)) {
    sfx("pop", 0.9);
    fx.emit(x1, y1, 16, fx.BUBBLE);
  }
}

export default {
  rush: 9,
  sounds: { drum: "drum", slam: "stomp", shove: "shove", fall: "blast", oranges: "burst", mast: "crumble", hull: "crumble", rockets: "blast" },
  set(level) {
    L = level;
    sea = L.zero * TILE;
    A.head = sprite("shanty/head");
    A.night = sprite("shanty/headnight");
    A.maw = sprite("shanty/maw");
    A.haze = sprite("shanty/headhaze");
    A.raft = sprite("shanty/raft");
    arches.length = 0;
    for (const s of L.rides) if (s.kind === "arm" || s.kind === "lift") arches.push(s);
    A.arch = frames("shanty/arch", arches.length);
    for (const [name, n] of [["eye", 3], ["pupil", 2], ["brow", 2], ["mouth", 3], ["slam", 4], ["wavearm", 3], ["sucker", 3], ["crest", 4], ["walrus", 4], ["cook", 3], ["potboat", 2], ["crab", 2], ["gull", 3], ["cask", 2], ["stair", 4], ["rung", 4], ["tooth", 4], ["orange", 4], ["splinter", 4], ["rocket", 4], ["cannon", 2], ["eyehaze", 3], ["lurk", 2], ["shade", 4], ["mast", 4], ["raftmast", 2], ["bell", 3], ["buoy", 2], ["bolt", 2], ["fleet", 3], ["curl", 2]]) A[name] = frames(`shanty/${name}`, n);
    for (const name of ["bridge", "crate", "bigcrate", "spar", "wall", "rockets", "net", "hatch", "wheel", "ball", "chunk", "plank"]) A[name] = sprite(`shanty/${name}`);
    A.bubble = frames("bubble", 4);
    A.soup = { ...fx.SPLASH, speed: 80, size: 2, colors: ["#e8a040", "#ffd070", "#c86428"] };
    A.air = { ...fx.POOF, angle: Math.PI, spread: 1, speed: 70, colors: ["#d8f0c0", "#a8d8a0"] };
  },
  far() {
    clock();
    if (look === 0) wash(DUSK, shade());
    if (look === 1) {
      if (bolt < 0.32) {
        const x = V.camX + V.w * (0.14 + ((boltAt * 0.37) % 0.72));
        wash("#24406a", 0.7);
        blit(A.bolt[boltAt & 1], x - 20, V.camY - 18);
      } else wash("#24406a", 0.5 - bolt);
    }
    skyline();
    hunt();
    party();
    bloom();
    friend();
    island();
    giant();
    waves();
  },
  back() {
    wreckage();
    props();
    crew();
    surge();
    water();
    shadow();
    if (look === 2) {
      moonlight();
      rings();
    }
    lurk();
    curtain();
    calm();
    if (R.beat > 173.8 && R.beat < T[2] + 1.6) wash(GOLD, look < 3 ? smooth((R.beat - 173.8) / (T[2] - 173.8)) : 1 - smooth((R.beat - T[2]) / 1.4));
    if (look && R.beat < T[0] + 0.12) wash(FLASH, 0.9);
    islandEyes();
    raft();
    events();
  },
  slam(s, _, soon, since) {
    const mid = (s.x + s.w / 2) * TILE;
    const floor = (s.y + s.h + s.drop) * TILE;
    if (s.kind === "bridge") {
      const top = (s.y + s.drop) * TILE;
      if (R.beat < s.beats[0] - 0.08) return hang(mid - 4, top, soon, 99, false);
      const y = Math.round(top - 5 + (since < 0.12 ? 1 : 0));
      part(A.bridge, 0, 0, 74, sea + 1 - y, mid - 29, y);
      const lap = Math.floor(R.beat * 2) & 1;
      fill(FOAM[1], mid + 5 - lap, sea - 1, 9, 2);
      fill(FOAM[1], mid + 16 + lap, sea - 2, 13, 2);
      fill(FOAM[1], mid + 32 - lap, sea - 1, 10, 2);
      return true;
    }
    return hang(mid, floor, soon, since, s.beats[0] === 124 || s.beats[0] === 132);
  },
  step(s, age) {
    const img = A[s.kind][(s.w > 1 ? 2 : 0) + (age < 0.9 ? 1 : 0)];
    blit(img, s.x * TILE - 1, s.y * TILE - 1 + (age < 0.12 ? 1 : 0));
    return true;
  },
  drum(s, age, soon) {
    const x = (s.x + s.w / 2) * TILE;
    const y = s.y * TILE;
    if (s.kind === "sucker") blit(A.sucker[age < 0.3 ? 1 : soon ? 2 : 0], x - 12, y - 1);
    else {
      const bob = age < 0.4 ? 2 : soon ? -1 : 0;
      part(A.cask[age < 0.3 ? 1 : 0], 0, 0, 22, Math.min(62, sea + 1 - y - bob), x - 11, y - 1 + bob);
      fill(FOAM[look], x - 11 - (bob > 0 ? 3 : 0), sea - 1, 22 + (bob > 0 ? 6 : 0), 1);
      if (age < 0.05) fx.emit(x, sea, 8, fx.SPLASH);
    }
    return true;
  },
  shove(s, x, y, busy) {
    const f = busy ? Math.floor(R.beat * 4) & 1 : 0;
    blit(A.cannon[f], x * TILE - 7, y * TILE - 5);
    return true;
  },
  burst(s, wait) {
    const x = s.x * TILE + (wait < 0.5 ? Math.floor(R.beat * 16) % 2 : 0);
    const y = s.y * TILE;
    if (s.kind === "oranges") blit(s.w > 2 ? A.bigcrate : A.crate, x - 1, y - 5);
    else if (s.kind === "mast") blit(A.spar, x - 4, y - 7);
    else if (s.kind === "hull") blit(A.wall, x - 2, y - 3);
    else blit(A.rockets, x - 2, y - 9);
    return true;
  },
  bits: (s) => (s.kind === "oranges" ? A.orange : s.kind === "rockets" ? A.rocket : A.splinter),
  ride(s, k, x, y, n) {
    if (k < 0 || k > 1) return;
    if (s.kind === "wave") {
      if (!n && k < 0.72) blit(A.curl[Math.floor(R.beat * 4) & 1], x * TILE + 9, y * TILE - 15);
      blit(A.hatch, x * TILE - 12, y * TILE - 2);
      if (!n && Math.random() < 0.5) fx.emit(x * TILE - 8, y * TILE, 1, fx.SPLASH);
    } else if (s.kind === "crane") {
      const top = y * TILE - 27;
      fill("#1d1f33", x * TILE - 1, V.camY - 2, 3, top - V.camY + 4);
      fill("#a08458", x * TILE, V.camY - 2, 1, top - V.camY + 4);
      blit(A.net, x * TILE - 15, top);
    }
  },
  front() {
    rain();
    belch();
  },
};

function hang(mid, floor, soon, since, left) {
  let f = 0;
  let sink = 0;
  if (since < 0.52) f = 3;
  else if (soon < 0.22) f = 2;
  else if (soon < 1.15) f = 1;
  else if (since < 1.6) sink = smooth((since - 0.7) / 0.9);
  else sink = 1 - smooth((3 - soon) / 1.4);
  if (sink >= 1) return true;
  const shake = f === 1 && soon < 0.6 ? Math.floor(R.beat * 14) % 2 : 0;
  const h = Math.round(84 * (1 - sink));
  const y = floor - h;
  const x = Math.round(left ? mid - 79 : mid - 17) + shake;
  if (left) {
    const S = V.S;
    const px = Math.round(x * S) - V.px;
    g.setTransform(-1, 0, 0, 1, px * 2 + 96 * S, 0);
    g.drawImage(A.slam[f], 0, 0, 96, h, px, Math.round(y * S) - V.py, 96 * S, h * S);
    g.setTransform(1, 0, 0, 1, 0, 0);
  } else part(A.slam[f], 0, 0, 96, h, x, y);
  return true;
}

function events() {
  if (passed(116)) {
    fx.emit(xOf(116.9), sea - 20, 20, fx.EMBER);
    fx.emit(xOf(116.9), sea - 20, 16, fx.POOF);
  }
  if (passed(236)) {
    for (let k = 0; k < 4; k++) fx.emit(V.camX + V.w * (0.2 + 0.2 * k), V.camY + V.h * 0.3, 24, fx.CONFETTI);
    fx.emit(R.x * TILE, R.y * TILE, 14, fx.SPLASH);
  }
  if (passed(149)) fx.emit(xOf(149.8), sea - 30, 40, SPRAY);
}
