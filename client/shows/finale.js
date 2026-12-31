import { TILE, canvas, frames, has, sprite, tinted } from "../art.js";
import { P } from "../picture.js";
import { V, blit, fill, g, part, shake, spun } from "../view.js";
import { R, passed } from "../runner.js";
import { TICK, beatX } from "../world.js";
import * as fx from "../fx.js";

const DARK = "#2a2038";
const STRING = "#fff0d2";
const FLAT = 320;
const SETS = [
  { b: 32, e: 48, up: 10, id: "meadow", pop: "sun", at: 40, wall: "curtain", see: "#96d6f6" },
  { b: 48, e: 64, up: 10, id: "pier", pop: "whale", at: 56, wall: "sea", see: "#f8ab7c" },
  { b: 64, e: 80, up: 11.5, id: "vine", pop: "mask", at: 66, wall: "jungle", see: "#c4e09a" },
  { b: 80, e: 96, up: 12, id: "night", wall: "moon", see: "#384080" },
  { b: 96, e: 112, up: 10.5, id: "peaks", pop: "snowman", at: 104, wall: "snow", see: "#ccc0f0" },
  { b: 112, e: 128, up: 10.5, id: "fair", pop: "wheel", at: 120, wall: "hoop", see: "#f8cc80" },
  { b: 128, e: 144, up: 11, id: "works", pop: "boiler", at: 136, wall: "steel", see: "#6e3a58" },
];
const HANGING = [[167, 170.4, "meadow", 150, "goose"], [170.4, 173.2, "vine", 178, "perch", 171.02, "lamb"], [173.2, 176.5, "night", 160, "spook"], [176.5, 180.6, "peaks", 100, "seal", 179.02, "slide"], [180.6, 184.5, "fair", 206, "elephant"], [184.5, 189, "works", 186, "wheel"]];
const HEYS = [43, 71, 227, 231];
const BRASS = [40, 56, 72, 92, 104, 120, 136, 168, 192, 200, 208, 224, 232];
const TIMPS = [68, 69, 70, 71, 140, 141, 142, 216, 218, 220, 221, 222];
const SEATS = ["violin", "bass", "brass", "violin"];
const DOG = [[4, 30], [10, 21], [14, 24], [24, 23], [34, 22], [42, 20], [46, 10], [44, 2], [51, 6], [58, 6], [64, 2], [64, 11], [71, 14], [70, 20], [60, 22], [56, 28], [57, 40], [50, 40], [48, 31], [34, 32], [24, 32], [22, 41], [15, 41], [15, 30]];
const DAWNS = ["#ff8a9c", "#ffffff", "#ffb84c"];
const BLOOMS = ["#ffd65a", "#ff8aa8", "#7ae0ec", "#b8f08a", "#ffb07a"];
const CALLS = [[224, "meadow", 160, 100, "sun"], [228, "vine", 170, 110, "mask"], [232, "peaks", 96, 90, "snowman"], [236, "works", 186, 96, "boiler"]];
const CAST = {
  goose: ["parade/goose", [0, 1], 1],
  hen: ["parade/hen", [0, 1], 1],
  snail: ["parade/snail", [0, 1]],
  bull: ["parade/bull/run", [0, 1, 2, 3]],
  bullhead: ["parade/bull/head", [0, 2]],
  arm: ["shanty/wavearm", [0, 1, 2, 1]],
  walrus: ["shanty/walrus", [0, 1]],
  ball: ["temple/ball", [0, 2, 4, 6, 8, 10, 12, 14]],
  toucan: ["temple/toucan", [2, 3]],
  perch: ["temple/toucan", [0, 1]],
  clown: ["circus/clown-run", [0, 1]],
  shy: ["circus/clown-shy", [0, 1, 2]],
  ding: ["circus/clown-ding", [0]],
  horse: ["circus/horse", [0, 1, 2, 1]],
  elephant: ["circus/elephant", [0]],
  seal: ["circus/seal", [0, 1]],
  ballerina: ["circus/ballerina", [0, 1, 2, 1]],
  wheel: ["clock/s16", [0, 1, 2, 3, 4, 5]],
  cuckoo: ["clock/cuckoo", [0, 1]],
  ghost: ["ghost:0", [0, 1]],
  tsohg: ["ghost:0", [0, 1], 1],
  spook: ["big:creep", [0, 1, 2, 3]],
  cat: ["cat:1", [1, 2], 1],
  gull: ["gull", [0, 1, 2, 3]],
  kitten: ["finale/kitten", [0, 1, 2, 3]],
  lamb: ["parade/lamb", [0, 1]],
  frog: ["temple/frog", [0, 1]],
  banana: ["circus/banana", [""]],
  slide: ["finale/slide", [0, 1]],
  roses: ["finale/roses", [""]],
  sandbag: ["finale/sandbag", [""]],
};
const STREAM = [["goose", 0, 0], ["hen", 32, 0], ["hen", 58, 0], ["bull", 122, 0], ["toucan", 190, 46], ["arm", 214, -34], ["ball", 288, 0], ["ghost", 342, 22], ["tsohg", 362, 30], ["clown", 402, 0], ["horse", 466, 0], ["wheel", 526, 0], ["cat", 572, 0], ["spook", 626, 6]];
const GUESTS = [["arm", 196, -10], ["spook", 292, 8], ["elephant", 236, 4], ["bull", 66, 6], ["clown", 34, 5], ["ball", 164, 5], ["horse", 344, 4], ["ballerina", 142, 4], ["walrus", 118, 2], ["seal", 208, 2], ["wheel", 268, 2], ["goose", -40, 0], ["hen", -20, 0]];
const HOPS = [[4.65, "snail"], [8.76, "lamb"], [12.76, "frog"], [102.65, "slide"], [108.78, "slide"], [110.78, "slide"], [116.66, "banana"], [148.88, "cat"], [156.88, "lamb"], [199.72, "roses", 198], [207.72, "roses", 206], [239.02, "roses", 237.4], [252.84, "sandbag"]];
const TRAPS = [86.72, 89.72];
const SHUT = {
  32: ["#d8465a", "#b83049", "#942241", "#721838"],
  48: ["#4a98be", "#3a7ea6", "#2e688e", "#245476"],
  64: ["#5fae54", "#4a9450", "#3a7a48", "#2c6040"],
  80: ["#6a5cb8", "#5448a0", "#423884", "#32296a"],
  96: ["#9cc8ee", "#82b0e0", "#6a98cc", "#5480b4"],
  112: ["#ffc95a", "#eeac40", "#d49032", "#b0722a"],
  128: ["#b8625a", "#9a4c50", "#7e3c48", "#622e40"],
};
const LIFT = { sun: 22, mask: 12 };
const BITS = { curtain: "red", sea: "card", jungle: "card", moon: "card", snow: "snow", hoop: "card", steel: "card" };

const A = {};
const lamps = [];
let L = null;

const X = (b) => beatX(b) * TILE;
const Y = (up) => (L.h - up) * TILE;
const seam = (b) => X(b) + 14;
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => v * v * (3 - 2 * v);
const spring = (t) => (t <= 0 ? 0 : t > 1.4 ? 1 : 1 - Math.exp(-5 * t) * Math.cos(t * 9));
const tap = () => (R.beat - Math.floor(R.beat) < 0.2 ? 1 : 0);

function near(list, wide) {
  for (let i = 0; i < list.length; i++) if (R.beat >= list[i] && R.beat < list[i] + wide) return true;
  return false;
}

function within(x0, x1, y1, draw, a) {
  const S = V.S;
  const from = Math.max(x0, V.camX - 1);
  const to = Math.min(x1, V.camX + V.w + 1);
  if (to <= from) return;
  const x = Math.round(from * S) - V.px;
  g.save();
  g.beginPath();
  g.rect(x, 0, Math.round(to * S) - V.px - x, y1 === null ? V.ch : Math.round(y1 * S) - V.py);
  g.clip();
  draw(a);
  g.restore();
}

function row(img, x, y) {
  const w = img.width;
  for (let k = x - Math.ceil((x - V.camX) / w) * w; k < V.camX + V.w; k += w) blit(img, k, y);
}

function sheet(img, x0, x1, y0, y1) {
  const { width: w, height: h } = img;
  for (let y = y0; y < y1; y += h) for (let x = x0; x < x1; x += w) if (x + w > V.camX && x < V.camX + V.w) part(img, 0, 0, Math.min(w, x1 - x), Math.min(h, y1 - y), x, y);
}

function drop(k, x, y) {
  const img = A.drops[k];
  if (y > V.camY) fill(A.tops[k], V.camX, V.camY, V.w + 1, y - V.camY + 1);
  row(img, x, y);
}

function pop(name, at, floor, wide, drift) {
  const t = R.beat - at;
  if (t <= 0) return;
  const img = A.pops[name];
  const x = X(at) + wide * V.w + (R.x * TILE - X(at)) * drift - img.width / 2;
  const lift = LIFT[name] || 0;
  if (lift) fill("#7a5238", x + img.width / 2 - 1, floor - lift * spring(t), 3, lift + 8);
  blit(img, x, floor + 6 - (img.height + lift) * spring(t) - (t > 1 && Math.floor(R.beat) % 2 === 0 ? tap() : 0));
}

function actor(who, x, y, i, time) {
  const set = A.crew[who];
  if (!set.length) return;
  const beat = Math.floor(time);
  const odd = (beat + i) & 1;
  if (who === "ball") {
    const f = Math.floor(x / 30);
    blit(set[((f % 8) + 8) % 8], x - 38, y - 75);
    return blit(A.bow, x - 15, y - 88 + tap());
  }
  if (who === "wheel") {
    const f = Math.floor(x / 3);
    blit(set[((f % 6) + 6) % 6], x - 24, y - 47);
    return actor("cuckoo", x, y - 45, i, time);
  }
  if (who === "bull") {
    const up = Math.round(Math.abs(Math.sin(time * Math.PI)) * 4);
    blit(set[Math.floor(time * 3) & 3], x - 50, y - 61 - up);
    const head = A.crew.bullhead;
    return head.length && blit(head[beat % 4 === 3 ? 1 : 0], x - 6, y - 67 - up + (time % 1 < 0.5 ? 0 : 2));
  }
  const fast = who === "ghost" || who === "tsohg" || who === "toucan" || who === "gull" || who === "horse" || who === "cat" || who === "arm" || who === "spook";
  const f = Math.floor(Math.max(0, time) * (fast ? 4 : 2) + i);
  const img = set[f % set.length];
  const hop = fast ? Math.round(Math.sin((time + i * 0.3) * Math.PI) * 2) : odd && time % 1 < 0.45 ? 3 : 0;
  blit(img, x - img.width / 2, y - img.height + 1 - hop);
}

function string(x, y) {
  fill(STRING, x, V.camY, 1, Math.max(0, y - V.camY));
}

function hosts(s, floor) {
  const b = R.beat;
  if (s.id === "meadow") {
    for (let i = 0; i < 3; i++) actor(i ? "hen" : "goose", X(38) + (b - 38) * 11 - i * 27 + (i ? -4 : 0), floor - 12, i, b);
  } else if (s.id === "night") {
    for (let i = 0; i < 4; i++) {
      const x = X(80) + 96 + i * 64 + (R.x * TILE - X(80)) * 0.42;
      const a = ((b - 80 + i) / 3) * Math.PI * 2;
      const y = floor - 24 - (i % 2) * 10;
      actor("ghost", x + Math.cos(a) * 13, y + Math.sin(a) * 4, i, b);
      actor("tsohg", x - Math.cos(a) * 13, y - Math.sin(a) * 4, i, b);
    }
  }
}

function players(s, floor) {
  const b = R.beat;
  if (s.id === "meadow") actor("snail", X(47) + (b - 47) * 2, Y(11.5), 0, b);
  else if (s.id === "pier") {
    for (let i = 0; i < 3; i++) {
      const x = V.camX - 24 + (b - 52.4 - i * 0.9) * 46;
      const y = floor - 34 - (i & 1) * 9;
      if (b < 52 || x > V.camX + V.w + 20) continue;
      string(x, y - 10);
      actor("gull", x, y, i, b);
    }
    const up = spring(b - 57.5);
    if (up > 0) actor("arm", X(57.5) + V.w * 0.52 + (R.x * TILE - X(57.5)) * 0.55, floor + 144 - 100 * up, 0, b);
  } else if (s.id === "vine") {
    for (let i = 0; i < 2; i++) {
      const x = V.camX - 14 + (b - 65.4 - i * 0.7) * 38;
      if (b < 65 || x > V.camX + V.w + 20) continue;
      string(x, floor - 58 + i * 8);
      actor("toucan", x, floor - 42 + i * 8, i, b);
    }
    if (b > 71.4) actor("ball", V.camX - 60 + (b - 71.4) * 45, floor + 6, 0, b);
  } else if (s.id === "peaks") {
    actor("seal", X(106.1), Y(10.6), 0, b);
    actor("walrus", X(109.78), Y(10.7), 1, b);
  } else if (s.id === "fair") {
    if (b > 119.8) actor("horse", V.camX - 40 + (b - 119.8) * 58, floor + 1, 0, b);
    if (b > 123.4) actor("clown", V.camX - 40 + (b - 123.4) * 62, floor + 1, 0, b);
  } else if (s.id === "works" && b > 132.6) actor("wheel", V.camX - 30 + (b - 132.6) * 40, floor + 1, 0, b);
}

function guests() {
  const b = R.beat;
  if (b < 255.9) return;
  const mid = (L.door.x + 1.875) * TILE;
  const y = Y(32) + 1;
  A.crew = A.haze;
  for (let i = 0; i < GUESTS.length; i++) {
    const [who, dx, up] = GUESTS[i];
    const x = mid + dx;
    if (dx < 0) A.crew = A.cast;
    if (x < V.camX - 60 || x > V.camX + V.w + 60) continue;
    if (who === "ball") blit(A.happy, x - 38, y - up - 75 - (Math.floor(b) & 1 ? tap() * 2 : 0));
    else if (who === "bull" && A.crew.bull.length) {
      blit(A.crew.bull[3], x - 50, y - up - 61);
      if (A.crew.bullhead.length) blit(A.crew.bullhead[Math.floor(b) % 4 === 3 ? 1 : 0], x - 6, y - up - 67 + tap());
    } else actor(who, x, y - up, i, b);
  }
  A.crew = A.cast;
  if (b > 260) actor("snail", mid - 130 + Math.min(1, (b - 260) / 9) * 32, y, 0, b);
}

function kitten() {
  const b = R.beat;
  if (b < 248 || !A.cast.kitten.length) return;
  const f = b < 252 ? 1 : b < 252.6 ? 0 : b < 253 ? 1 : b < 253.6 ? 0 : b < 254 ? 3 : b < 254.9 ? 2 : b < 258 || b > 262 ? 1 : 0;
  const duck = Math.round(Math.max(0, 1 - Math.abs(b - 255.7) / 0.6) * 9);
  part(A.cast.kitten[duck ? 3 : f], 0, 0, 34, 30 - duck, X(255.62) - 17, Y(32) - 29 + duck - (b >= 254 && b < 254.3 ? 4 : 0));
}

function scene(s) {
  const floor = Y(s.up);
  const p = V.camX + V.w * 0.3 - X(s.b);
  drop(s.id, X(s.b) - 24 + p * 0.88, floor + 6 - 144);
  if (s.id === "night") lanterns(floor);
  if (s.id === "peaks") flakes(floor);
  if (s.id === "pier") for (let k = 0; k < 2; k++) row(A.waves[k], X(s.b) + p * 0.6 + Math.sin((R.beat + k) * Math.PI * 0.5) * (k ? -7 : 7), floor - 22 + k * 9);
  if (s.pop) pop(s.pop, s.at, floor, 0.34, 0.62);
  hosts(s, floor);
  if (s.id === "pier") blit(A.flats.pier, X(s.b) + 20 + p * 0.55, floor - 58 + Math.round(Math.sin(R.beat * Math.PI * 0.5)));
  else row(A.flats[s.id], X(s.b) + p * 0.55 + 20, floor + 4 - 64 - tap());
  players(s, floor);
  if (s.id === "pier") row(A.waves[2], X(s.b) + p * 0.3 - Math.sin(R.beat * Math.PI * 0.5) * 8, floor - 2);
  fill(s.id === "pier" ? "#2a6488" : DARK, V.camX, floor + (s.id === "pier" ? 36 : 6), V.w + 1, V.h);
}

function under(s) {
  fill(DARK, V.camX, Y(s.up) + 6, V.w + 1, V.h);
}

function swing(t) {
  return Math.sin((t / 3) * Math.PI * 2);
}

function lanterns(floor) {
  for (let i = 0; i < 7; i++) {
    const x = X(80) + 60 + i * 58 + (R.x * TILE - X(80)) * 0.3;
    if (x < V.camX - 30 || x > V.camX + V.w + 30) continue;
    const y = floor - 58 + (i % 3) * 7;
    const lean = Math.round(swing(R.beat - 80 + i) * 5);
    const n = Math.ceil((y - V.camY) / 12);
    for (let k = 0; k < n; k++) fill(STRING, x + Math.round((lean * k) / n), V.camY + k * 12, 1, 12);
    blit(A.lanterns[i % 3], x - 10 + lean, y);
  }
}

function flakes(floor) {
  for (let i = 0; i < 8; i++) {
    const x = X(96) + 40 + i * 62 + (R.x * TILE - X(96)) * 0.25;
    if (x < V.camX - 30 || x > V.camX + V.w + 30) continue;
    const y = floor - 56 + ((i * 29) % 26) + Math.round(Math.sin((R.beat * 0.5 + i) * Math.PI) * 2);
    fill(STRING, x, V.camY, 1, Math.max(0, y - V.camY));
    blit(A.flake, x - 10, y);
  }
}

function stars() {
  if (R.beat > 32) return;
  const back = Math.max(0, R.beat - 16);
  const x0 = V.camX + V.w * (V.portrait ? 0.03 : 0.36) - back * back * 1.1;
  const y0 = V.camY + (V.portrait ? V.h * 0.16 : 8);
  constellation(x0, y0, A.night, R.beat, "#8f9ce0", "#fff6c8");
}

function constellation(x0, y0, beats, now, wire, glow) {
  const full = now - beats[beats.length - 1];
  for (let i = 0; i < DOG.length; i++) {
    const [x, y] = DOG[i];
    if (full > 0) {
      const [u, v] = DOG[(i + 1) % DOG.length];
      if (full * 24 > i) {
        const n = Math.max(Math.abs(u - x), Math.abs(v - y));
        for (let k = 2; k < n - 1; k += 2) fill(wire, x0 + Math.round(x + ((u - x) * k) / n), y0 + Math.round(y + ((v - y) * k) / n), 1, 1);
      }
    }
    const age = now - beats[i];
    if (age < 0) continue;
    const big = age < 0.35 ? 2 : 1;
    fill(glow, x0 + x - big, y0 + y, big * 2 + 1, 1);
    fill(glow, x0 + x, y0 + y - big, 1, big * 2 + 1);
    if (age < 0.35) fill("#ffffff", x0 + x - 1, y0 + y - 1, 3, 3);
  }
  if (full > 1.2) fill(glow, x0 + 55, y0 + 10, 2, Math.floor(now) % 4 === 3 && now % 1 < 0.3 ? 1 : 2);
}

function space(turned) {
  const y = V.camY + (V.h - 144) * 0.42;
  const x = X(144) + (V.camX - X(144)) * 0.92;
  fill(A.tops.space, V.camX, V.camY, V.w + 1, Math.max(0, y - V.camY + 1));
  fill("#3a3084", V.camX, y + 143, V.w + 1, Math.max(0, V.camY + V.h - y - 143));
  if (!turned) return row(A.drops.space, x, y);
  const img = A.drops.space;
  for (let k = x - Math.ceil((x - V.camX) / 288) * 288; k < V.camX + V.w; k += 288) spun(img, 0, 0, 288, 144, k, y, 0, true);
}

function deck(b) {
  const x = beatX(b);
  let y = L.h;
  for (const s of L.solids) if (s.ground && s.x <= x && s.x + s.w > x) y = Math.min(y, s.y);
  return y * TILE;
}

function litter() {
  const b = R.beat;
  for (let i = 0; i < A.hops.length; i++) {
    const { x, y, who, from } = A.hops[i];
    if (x < V.camX - 40 || x > V.camX + V.w + 160) continue;
    if (!from) actor(who, x, y, i, who === "banana" || who === "sandbag" ? 0.9 : b);
    else if (b > from) {
      const t = Math.min(1, (b - from) / 0.9);
      actor(who, x + (1 - t) * 70, y - Math.round(Math.sin(t * Math.PI) * 52 - (1 - t) * 60), 0, 0.9);
    }
  }
  for (let i = 0; i < A.traps.length; i++) {
    const q = A.traps[i];
    if (q.x < V.camX - 30 || q.x > V.camX + V.w + 30 || b < q.b - 4) continue;
    fill("#120c28", q.x - 12, q.y, 24, 2);
    const up = spring((b - q.b + 2.6) / 0.8) - ease(clamp((b - q.b - 0.9) / 0.4));
    const img = A.cast.ghost[Math.floor(b * 4) & 1];
    const h = Math.round(Math.min(1, up) * img.height);
    if (up > 0) part(img, 0, 0, img.width, h, q.x - 9, q.y - Math.round(up * 17));
    fill("#8a78c0", q.x - 14, q.y - 5, 2, 6);
    fill("#8a78c0", q.x + 12, q.y - 5, 2, 6);
  }
}

function hung([b0, b1, id, sx, who, at, pal]) {
  const x0 = X(b0);
  const x1 = X(b1);
  if (x1 < V.camX || x0 > V.camX + V.w) return;
  const top = A.roof;
  const w = x1 - x0;
  const img = A.drops[id];
  spun(img, sx % 180, 0, w, 144, x0, top - 6, 0, true);
  const s = Math.min(sx, FLAT - w);
  spun(A.flats[id], s, 0, w, 64, x0, top - 4 + tap(), 0, true);
  const crew = A.cast[who];
  if (crew.length) {
    const c = crew[(tap() + (who === "wheel" ? Math.floor(R.beat * 6) : 0)) % crew.length];
    spun(c, 0, 0, c.width, c.height, x1 - Math.min(14, (w - c.width) / 2) - c.width, top - 1 + tap() * 2, 0, true);
  }
  const more = pal && A.cast[pal];
  if (more && more.length) {
    const c = more[Math.floor(R.beat) % more.length];
    spun(c, 0, 0, c.width, c.height, X(at) - Math.floor(c.width / 2), top - 1 + tap() * 2, 0, true);
  }
  fill("#fff0d2", x0, top, 2, 138);
  fill("#a87448", x0 + 2, top, 1, 138);
  fill("#fff0d2", x0, top + 137, w, 1);
}

function blast(at, x, y, draw) {
  const t = (R.beat - at) / 1.3;
  if (t < 0) return;
  if (t >= 1) return draw();
  const S = V.S;
  const r = (16 + t * t * (V.w + V.h) * 1.3 + t * 40) * S;
  const cx = Math.round(x * S) - V.px;
  const cy = Math.round(y * S) - V.py;
  for (let ring = 0; ring < 3; ring++) {
    const far = r * (1 - ring * 0.09) + (2 - ring) * 6 * S;
    g.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + 0.1;
      const d = i % 2 ? far * 0.8 : far;
      g.lineTo(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d));
    }
    g.closePath();
    if (ring < 2) {
      g.fillStyle = ring ? "#ffe07a" : "#ff7a4c";
      g.fill();
      continue;
    }
    g.save();
    g.clip();
    draw();
    g.restore();
  }
}

function beams(a, b, floor) {
  fill(a, V.camX, V.camY, V.w + 1, V.h + 1);
  row(tinted("finale/rays", b), V.camX + V.w / 2 - 144, floor - 158);
}

function glory() {
  const late = R.beat >= 208;
  const flip = Math.floor(R.beat) % 2 === 0;
  const floor = Y(16.5);
  const [a, b] = late ? ["#5a3a7c", "#64428a"] : ["#8c2f5c", "#9e3a68"];
  beams(flip && !late ? b : a, flip && !late ? a : b, floor);
  const b0 = R.beat;
  const sun = A.pops.sun;
  const up = spring((b0 - 192.1) / 1.4) * (1 - ease(clamp((b0 - 207.2) / 1.2)));
  if (up > 0) blit(sun, V.camX + V.w * 0.5 - sun.width / 2, floor + 4 - (sun.height + 14) * up - tap());
  const foot = Y(17.4) - ease(clamp((b0 - 203) / 3)) * 6;
  if (b0 < 212) {
    for (let i = 0; i < STREAM.length; i++) {
      const [who, back, lift] = STREAM[i];
      const x = V.camX - 40 + (b0 - 192.4) * 48 - back;
      if (x > V.camX - 60 && x < V.camX + V.w + 60) actor(who, x, foot - lift, i, b0);
    }
  }
  if (late && b0 < 217) {
    const x = V.camX - 14 + ((b0 - 207.6) * (V.w + 28)) / 8.4;
    string(x, foot - 12);
    actor("snail", x, foot, 0, b0);
  }
  if (b0 < 209) row(A.crest, V.camX * 0.4, Y(17.4) - 3 + ease(clamp((b0 - 207.6) / 1.4)) * 60);
  if (late) clouds(R.beat - 208);
}

function clouds(t) {
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1;
    const k = ease(clamp((t - i * 0.35) / 4)) * (1 - ease(clamp((t - 14 + (i % 4) * 0.4) / 2)));
    if (k <= 0) continue;
    const img = A.clouds[i % 3 ? 0 : 1];
    const x = V.camX + V.w / 2 + side * (V.w * 0.62 - k * V.w * (0.2 + ((i * 7) % 5) * 0.09)) - img.width / 2 - 6;
    const y = V.camY + (V.portrait ? V.h * 0.22 : 6) + ((i * 37) % 48) + Math.round(Math.sin((R.beat * 0.5 + i) * Math.PI));
    fill(STRING, x + img.width / 2 - 8, V.camY, 1, y - V.camY + 4);
    fill(STRING, x + img.width / 2 + 8, V.camY, 1, y - V.camY + 4);
    blit(img, x, y);
  }
}

function calls() {
  const floor = Y(21);
  if (R.beat >= 235 && R.beat < 236) {
    fill("#1a1230", V.camX, V.camY, V.w + 1, V.h + 1);
    const x = V.camX + V.w * 0.68;
    blit(A.lime, x - 44, floor - 74);
    const t = R.beat - 235;
    const [who, f] = t < 0.4 ? ["ding", 0] : t < 0.7 ? ["shy", 1] : ["shy", 2];
    const img = A.cast[who][f];
    if (img) blit(img, x - img.width / 2, floor - img.height + 3 - (t < 0.12 ? 3 : 0));
    return;
  }
  const flip = Math.floor(R.beat / 2) % 2 === 0;
  beams(flip ? "#2c7c94" : "#358aa2", flip ? "#358aa2" : "#2c7c94", floor);
  fill("#1f4a62", V.camX, floor + 10, V.w + 1, V.h);
  for (const [at, id, sx, sw, name] of CALLS) {
    const t = R.beat - at;
    if (t <= 0) continue;
    const x = X(at) + V.w * 0.36 + (R.x * TILE - X(at)) * 0.72;
    if (x < V.camX - 130) continue;
    const up = spring(t);
    const img = A.pops[name];
    blit(img, x + sw / 2 - img.width / 2, floor + 2 - (img.height + 22) * up);
    part(A.flats[id], sx, 0, sw, 64, x, floor + 6 - 64 * up - tap());
  }
}

function late() {
  if (R.beat < 256.9) return;
  for (let i = 0; i < 6; i++) {
    const t = (R.beat - 257.8 - i * 0.55) / 1.7;
    if (t < 0 || t >= 1) continue;
    blit(tinted(`finale/bloom:${Math.min(2, Math.floor(t * 3.4))}`, DAWNS[i % 3]), V.camX + V.w * (0.3 + ((i * 37) % 70) / 100) - 48, V.camY + V.h * 0.12 - 50 + ((i * 17) % 30) + t * 8);
  }
  const mid = (L.door.x + 1.875) * TILE;
  constellation(V.portrait ? V.camX + V.w / 2 - 36 : mid - 98, V.camY + (V.portrait ? V.h * 0.16 : 3), A.dawn, R.beat, "#ffffff", "#ffffff");
}

function heights() {
  fill("#171040", V.camX, V.camY, V.w + 1, V.h + 1);
  for (let i = 0; i < 9; i++) {
    const at = 240 + i * 0.8;
    const t = (R.beat - at) / 1.6;
    if (t < 0 || t >= 1) continue;
    const x = V.camX + V.w * (0.12 + ((i * 41) % 80) / 100);
    const y = V.camY + V.h * (0.06 + ((i * 23) % 40) / 100);
    blit(tinted(`finale/bloom:${Math.min(2, Math.floor(t * 3.4))}`, BLOOMS[i % 5]), x - 48, y - 30 + t * 10);
  }
}

function backstage() {
  const x0 = X(246.9);
  const floor = Y(32);
  const gone = R.beat - 256.2;
  if (gone < 1) {
    const sink = gone > 0 ? gone * gone * 170 : 0;
    within(x0, 1e6, floor + 8, () => {
      drop("back", x0, floor + 6 - 144 + sink);
      if (sink) return;
      blit(tinted("finale/spot", "#4c4468"), X(252.3) - 22, floor - 74);
      row(A.flats.back, X(249.4), floor + 4 - 64);
    });
  }
  const t = R.beat - 248.05;
  if (t < 0.9) {
    const fall = t > 0 ? t * t * 220 : 0;
    within(x0, 1e6, floor + 6, () => {
      const y = floor + 6 - 144 + fall;
      if (!fall) fill(A.tops.morning, V.camX, V.camY, V.w + 1, Math.max(0, y - V.camY + 1));
      row(A.drops.morning, x0, y);
      for (let k = 0; k < 3; k++) blit(A.bunting, X(248) - 78 + k * 94, y + 62);
    });
    if (!fall) sheet(A.drape, x0 - 20, x0 + 12, V.camY, floor + 30);
  }
}

function closed(s) {
  const t = R.beat - s.b;
  if (t > 0.9) return;
  const up = t > 0 ? ease(t / 0.9) * (V.h + 30) : 0;
  const x0 = seam(s.b);
  const x1 = s.b === 128 ? X(144) + 54 : seam(s.e);
  const base = Y(s.up) + 8 - up;
  within(x0, x1, base, (img) => {
    for (let y = base - 48 * Math.ceil((base - V.camY) / 48); y < base; y += 48) row(img, x0, y);
    row(A.hems[2], x0, base - 22);
  }, A.shut[s.b]);
}

function theatre() {
  for (const s of SETS) {
    const end = s.b === 128 ? X(144) + 54 : seam(s.e);
    if (R.beat < s.b - 8 || V.camX > end || V.camX + V.w < seam(s.b)) continue;
    if (R.beat > s.b) within(seam(s.b), end, null, scene, s);
    else within(seam(s.b), end, null, under, s);
    closed(s);
  }
  for (const s of SETS) {
    const x = seam(s.b) - 32;
    if (x > V.camX + V.w || x + 64 < V.camX) continue;
    sheet(A.drape, x, x + 64, V.camY - (V.camY % 32), Y(s.b === 48 || s.b === 80 ? 10 : s.up) + 8);
  }
}

function ropes() {
  for (const s of L.slams) {
    const x = (s.x + s.w / 2) * TILE;
    if (x < V.camX - 20 || x > V.camX + V.w + 20) continue;
    const y = (s.y - 1.875) * TILE;
    for (const d of [-10, 9]) fill("#c89a68", x + d, V.camY, 1, Math.max(0, y - V.camY));
  }
}

const doorOf = (s) => (s.x + s.w / 2) * TILE;
const footOf = (s) => (s.y + s.h) * TILE;

function broken() {
  for (const s of L.bursts) {
    if (R.beat < s.b || s.b > 200) continue;
    const x = doorOf(s);
    if (x < V.camX - 60 || x > V.camX + V.w + 60) continue;
    const w = A.walls[s.b];
    if (!w) continue;
    blit(w.img, x - w.img.width / 2, footOf(s) - w.img.height + 1);
    blit(w.see, x - 19, footOf(s) - 35);
    blit(A.hole, x - 19, footOf(s) - 35);
  }
}

function wreck() {
  if (R.beat < 248 || R.beat > 257) return;
  const s = L.bursts.find((q) => q.kind === "house");
  blit(A.house, doorOf(s) - 29, footOf(s) - 61);
  blit(A.inside, doorOf(s) - 19, footOf(s) - 35);
  blit(A.hole, doorOf(s) - 19, footOf(s) - 35);
}

function boats() {
  for (let k = 0; k < 3; k++) {
    const b = A.boats[k];
    if (b.x + 100 < V.camX || b.x > V.camX + V.w) continue;
    const dip = Math.round(Math.sin((R.beat / 2 + k * 0.5) * Math.PI) * 1.2);
    blit(b.img, b.x - 1, Y(10) - 1 + Math.max(0, dip));
  }
  if (V.camX > seam(64) || V.camX + V.w < seam(48)) return;
  within(seam(48), X(63.25), null, () => {
    row(A.waves[0], X(48) + Math.sin(R.beat * Math.PI * 0.5) * 9, Y(10) + 20);
    row(A.waves[1], X(48) + 17 - Math.sin(R.beat * Math.PI * 0.5) * 9, Y(10) + 32);
    fill("#36789f", V.camX, Y(10) + 70, V.w + 1, V.h);
  });
}

function lights() {
  const n = Math.floor(R.beat);
  for (let i = 0; i < lamps.length; i++) {
    const s = lamps[i];
    if (s.x < V.camX - 12 || s.x > V.camX + V.w + 12) continue;
    blit(A.lamp[(n + i) & 1], s.x - 5, s.y + 3);
  }
  const x0 = X(26.9);
  if (V.camX > X(33) || V.camX + V.w < x0) return;
  const y = Y(6) - 57;
  const step = Math.floor(R.beat * 2);
  for (let x = x0, i = 0; x < X(32.5); x += 6, i++) {
    blit(A.bulb[(i + 300 - step) % 3 ? 0 : 1], x, y);
    if (i % 2 === 0) blit(A.bulb[(i / 2 + step) % 2], x, y - 6);
  }
}

function singers() {
  for (let k = 0; k < 2; k++) {
    const [b0, b1, up] = [[147.75, 153, 14], [155.75, 161, 17]][k];
    const x = (X(b0) + X(b1)) / 2;
    if (x < V.camX - 80 || x > V.camX + V.w + 80 || R.beat < 144) continue;
    let open = 0;
    for (const n of L.notes) if (n.b >= b0 && n.b < b1 && R.beat >= n.b && R.beat < n.b + 0.9) open = 1;
    blit(A.singers[k][open], x - 22, Y(up) + 16 + (open ? 1 : 0));
  }
}

function valance() {
  const inside = R.beat < 146 ? V.camX + V.w > seam(32) : R.beat > 189.9 && R.beat < 240.8;
  if (!inside || (R.beat > 144 && R.beat < 146)) return;
  const deep = V.portrait ? Math.max(0, V.h * 0.1) : 0;
  const x0 = R.beat < 146 ? Math.max(V.camX, seam(32) + 24) : V.camX;
  const x1 = R.beat < 146 ? Math.min(V.camX + V.w, X(144) + 54) : V.camX + V.w;
  if (deep) within(x0, x1, null, () => sheet(A.drape, V.camX, V.camX + V.w, V.camY, V.camY + deep));
  within(x0, x1, null, () => row(A.valance, V.camX, V.camY + deep));
}

function pit() {
  const on = R.beat < 150 ? clamp((R.beat - 32.2) / 0.8) * (1 - clamp((R.beat - 143.9) / 0.3)) : R.beat < 189 ? clamp((R.beat - 167.4) / 0.8) * (1 - clamp((R.beat - 187.8) / 0.2)) : clamp((R.beat - 192.4) / 0.8) * (1 - clamp((R.beat - 239.9) / 0.4));
  if (on <= 0) return;
  const turned = R.beat > 160 && R.beat < 189;
  const hey = near(HEYS, 0.8);
  const loud = near(BRASS, 2.2);
  const roll = near(TIMPS, 0.4);
  const still = R.beat >= 235 && R.beat < 236;
  const wide = 34;
  const n = Math.ceil(V.w / wide) + 1;
  const mid = Math.floor(n / 2);
  const half = Math.floor(R.beat * 2);
  const base = turned ? V.camY - 36 + 27 * on : V.camY + V.h - V.pad * 0.55 - 27 * on;
  for (let i = 0; i < n; i++) {
    const kind = i === mid ? "boss" : i === mid + 2 ? "timp" : SEATS[i % 4];
    const set = A.band[kind];
    let f = 0;
    if (kind === "boss") f = hey ? 3 : still ? 0 : Math.floor(R.beat) & 3;
    else if (kind === "timp") f = hey ? 2 : roll ? Math.floor(R.beat * 4) & 1 : 0;
    else if (kind === "brass") f = hey ? 2 : loud ? 1 : 0;
    else if (kind === "violin") f = hey ? 3 : still ? 0 : [0, 1, 2, 1][(half + i) & 3];
    else f = hey || still ? 0 : [0, 1, 0, 2][half & 3];
    const lift = (hey ? 4 : 0) + (kind === "boss" ? 5 : 0) + (!still && (Math.floor(R.beat) + i) % 2 === 0 ? tap() : 0);
    const x = V.camX + (V.w - n * wide) / 2 + i * wide;
    const img = set[f];
    if (turned) spun(img, 0, 0, img.width, img.height, x, base + lift, 0, true);
    else blit(img, x, base - lift);
  }
  if (!turned && V.pad) fill("#170f2a", V.camX, base + 34, V.w + 1, V.h);
}

function noses() {
  for (const t of L.tiles) {
    const x = (t.x + 1) * TILE;
    if (x < V.camX - 30 || x > V.camX + V.w + 30) continue;
    const age = R.beat - t.b;
    blit(A.nose[age >= 0 && age < 0.45 ? 1 : 0], x - 14, (t.y + 1) * TILE - 13);
  }
}

function blackout() {
  const b = R.beat;
  if (b < 188 || b > 193.2) return;
  const floor = Y(18);
  if (b < 190) fill("#0e0920", V.camX, V.camY - 4, V.w + 1, V.h + 8);
  else {
    const up = b < 192 ? (b >= 191 ? 3 : 0) : 3 + ease(clamp((b - 192) / 1.1)) * (V.h + 60);
    const tone = b < 191 ? 0 : b < 192 ? 1 : 2;
    const x1 = V.camX + V.w;
    const edge = X(192.58);
    const top = V.camY - (V.camY % 48) - 48;
    const S = V.S;
    g.save();
    g.beginPath();
    const cut = Math.max(0, Math.min(V.cw, Math.round(edge * S) - V.px));
    g.rect(0, 0, cut, Math.round((floor - up) * S) - V.py);
    g.rect(cut, 0, V.cw - cut, Math.round((floor + (b < 192 ? V.h : 0) - up) * S) - V.py);
    g.clip();
    for (let y = top; y < V.camY + V.h; y += 48) for (let x = V.camX - (V.camX % 48); x < x1; x += 48) blit(A.giant[tone], x, y);
    for (let x = V.camX - (V.camX % 48); x < x1; x += 48) blit(A.hems[tone], x, floor - 22 - up);
    g.restore();
    if (b < 192) {
      if (up) fill("#fff4c0", V.camX, floor - up, edge - V.camX, up);
      fill("#0e0920", V.camX, floor, Math.max(0, X(189) - V.camX), V.h);
      if (b < 191) fill("#0e0920", V.camX, V.camY - 4, V.w + 1, 0);
    }
  }
  if (b >= 192) return;
  for (const r of P.dogs) {
    if (!r) continue;
    if (b < 190) blit(A.spot, r.x * TILE - 22, (r.y + (r.up ? 0.75 : -0.75)) * TILE - 22);
    else blit(A.pool, r.x * TILE - 32, floor - 1);
  }
}

function bang() {
  for (let i = 0; i < 4; i++) {
    const t = (R.beat - 144 - i * 0.35) / 1.5;
    if (t < 0 || t >= 1) continue;
    blit(tinted(`finale/bloom:${Math.min(2, Math.floor(t * 3.2))}`, BLOOMS[i]), X(144) + [30, 74, -8, 44][i] - 48, Y([15, 18, 19, 22][i]) - 48 + t * 8);
  }
}

function rawAt(x) {
  sheet(A.raw, x, V.camX + V.w + 96, V.camY - (V.camY % 96) - 96, V.camY + V.h + 96);
}

function brickwork() {
  if (R.beat >= 144 || V.camX + V.w < X(144) + 54) return;
  rawAt(X(144) + 54);
  fill("#d8b48c", X(144) + 54, V.camY, 2, V.h);
}

function lastWall() {
  const x0 = X(256) + 14;
  const t = R.beat - 256;
  if (V.camX + V.w < x0 || t > 1) return;
  const down = t > 0 ? t * t * (V.h + 40) : 0;
  const top = V.camY - 8 + down;
  within(x0, 1e6, null, () => {
    sheet(A.raw, x0, V.camX + V.w + 96, top, V.camY + V.h + 96);
    if (down) fill("#eccb9c", V.camX, top, V.w + 1, 3);
  });
}

function moments() {
  if (passed(144)) {
    shake(420);
    for (let k = 0; k < 4; k++) fx.emit(X(144) + 30, Y(14), 30, k % 2 ? fx.EMBER : fx.CONFETTI);
    for (let k = 0; k < 12; k++) fx.toss(A.bits.card[k % 4], X(144) + 40, Y(12 + k), -90 + Math.random() * 240, -120 - Math.random() * 120);
  }
  if (passed(188)) shake(160);
  if (passed(192)) for (let k = 0; k < 5; k++) fx.emit(V.camX + (V.w * (k + 0.5)) / 5, V.camY + 4, 8, { ...fx.CONFETTI, angle: Math.PI / 2, speed: 40, gravity: 26, life: 3200 });
  if (passed(240) || passed(244)) for (const r of P.dogs) if (r) fx.emit(r.x * TILE, r.y * TILE + 16, 14, fx.EMBER);
  if (passed(248)) for (let k = 0; k < 6; k++) fx.emit(V.camX + V.w * (0.2 + k * 0.13), Y(39), 14, fx.CONFETTI);
  if (passed(256.9)) {
    shake(220);
    for (let k = 0; k < 8; k++) fx.emit(X(256.6) + k * 24, Y(32), 5, k % 2 ? fx.PUFF_L : fx.PUFF_R);
  }
}

function dim(img, color) {
  const c = canvas(img.width, img.height);
  const q = c.getContext("2d");
  q.drawImage(img, 0, 0);
  q.globalCompositeOperation = "multiply";
  q.fillStyle = color;
  q.fillRect(0, 0, c.width, c.height);
  return c;
}

function hazed(img) {
  const c = canvas(img.width, img.height);
  const q = c.getContext("2d");
  q.drawImage(img, 0, 0);
  q.globalCompositeOperation = "source-atop";
  q.globalAlpha = 0.28;
  q.fillStyle = "#b4dcf0";
  q.fillRect(0, 0, c.width, c.height);
  return c;
}

function mirrored(img) {
  const c = canvas(img.width, img.height);
  const q = c.getContext("2d");
  q.translate(img.width, 0);
  q.scale(-1, 1);
  q.drawImage(img, 0, 0);
  return c;
}

function dyed(img, tones) {
  const c = canvas(img.width, img.height);
  const q = c.getContext("2d");
  const from = img.getContext("2d").getImageData(0, 0, img.width, 1).data;
  const seen = [];
  for (let x = 0; x < img.width; x++) if (!seen.includes(from[x * 4])) seen.push(from[x * 4]);
  seen.sort((a, b) => b - a);
  for (let x = 0; x < img.width; x++) {
    q.fillStyle = tones[seen.indexOf(from[x * 4])];
    q.fillRect(x, 0, 1, img.height);
  }
  return c;
}

function pace() {
  const secs = Math.max(0.5, R.clock / TICK);
  const t = Math.max(0, Math.min(18, R.beat - 16));
  return (t * t * 3.2) / secs;
}

const show = {
  rush: 0,
  sounds: { wall: "burst", boo: "ghost_big", boom: "blast", hem: "swish", cloud: "pop", house: "burst", back: "crumble", fall: "" },
  set(level) {
    L = level;
    A.drops = {};
    A.tops = {};
    A.flats = {};
    A.pops = {};
    for (const id of ["meadow", "pier", "vine", "night", "peaks", "fair", "works", "space", "back", "morning"]) {
      const img = sprite(`finale/drop:${id}`);
      A.drops[id] = img;
      const [r, q, b] = img.getContext("2d").getImageData(0, 0, 1, 1).data;
      A.tops[id] = `rgb(${r},${q},${b})`;
    }
    for (const id of ["meadow", "pier", "vine", "night", "peaks", "fair", "works", "back"]) A.flats[id] = sprite(`finale/flats:${id}`);
    for (const id of ["sun", "whale", "mask", "snowman", "wheel", "boiler"]) A.pops[id] = sprite(`finale/pop:${id}`);
    for (const id of ["drape", "valance", "hole", "house", "bunting", "ghostlight", "flake", "boo"]) A[id] = sprite(`finale/${id}`);
    A.raw = sprite("finale/rawwall");
    A.bow = sprite("finale/bow");
    A.crest = sprite("finale/crest");
    A.lime = tinted("finale/limelight", "#fff0c0");
    A.happy = has("temple/happy") ? hazed(sprite("temple/happy")) : A.bow;
    A.cast = {};
    for (const who of Object.keys(CAST)) {
      const [key, list, turn] = CAST[who];
      A.cast[who] = list.map((f) => (f === "" ? key : `${key}:${f}`)).filter(has).map((k) => (turn ? mirrored(sprite(k)) : sprite(k)));
    }
    A.waves = frames("finale/wave", 3);
    A.surf = frames("finale/surf", 2);
    A.lanterns = frames("finale/lantern", 3);
    A.clouds = frames("finale/cloud", 2);
    A.drums = { 2: frames("finale/drum", 2), 3: frames("finale/timpani", 2) };
    A.nose = frames("finale/nose", 2);
    A.comet = frames("finale/comet", 2);
    A.singers = [0, 1].map((k) => frames(`finale/singer:${k}`, 2));
    A.rocket = frames("finale/rocket", 2);
    A.bone = frames("finale/bone", 2);
    A.lamp = frames("finale/lamp", 2);
    A.bulb = frames("finale/bulb", 2);
    A.caps = {};
    for (const kind of ["stair", "hay", "slab", "podium", "spark"]) A.caps[kind] = frames(`finale/cap:${kind}`, 2);
    A.bits = {};
    for (const kind of ["card", "red", "snow", "gold", "cloud", "ghost"]) A.bits[kind] = frames(`finale/bit:${kind}`, 4);
    A.band = {};
    for (const [kind, n] of [["violin", 4], ["brass", 3], ["bass", 3], ["timp", 3], ["boss", 4]]) A.band[kind] = frames(`finale/pit:${kind}`, n);
    const giant = sprite("finale/giant");
    const hem = sprite("finale/hem");
    A.giant = [dim(giant, "#4a3a78"), dim(giant, "#9a80b0"), giant];
    A.hems = [dim(hem, "#4a3a78"), dim(hem, "#c0a0b0"), hem];
    A.shut = {};
    for (const id of Object.keys(SHUT)) A.shut[id] = dyed(giant, SHUT[id]);
    A.spot = tinted("finale/spot", "#5a4c86");
    A.pool = tinted("finale/pool", "#6c5c9c");
    A.bomb = frames("bigbomb:3", 12);
    A.inside = tinted("finale/through", "#2c2844");
    A.boats = [[48.9, 0], [52.9, 1], [56.5, 2]].map(([b, k]) => ({ x: X(b), img: sprite(`finale/boat:${k}`) }));
    A.night = L.notes.filter((n) => n.b < 16).map((n) => n.b).slice(0, DOG.length);
    while (A.night.length < DOG.length) A.night.push(A.night[A.night.length - 1] + 0.12);
    A.crew = A.cast;
    A.hops = HOPS.map(([b, who, from]) => ({ x: X(b), y: deck(b), who, from }));
    A.traps = TRAPS.map((b) => ({ b, x: X(b), y: deck(b) }));
    A.haze = {};
    for (const [who, dx] of GUESTS) if (dx > 0) A.haze[who] = A.cast[who].map(hazed);
    A.haze.bullhead = A.cast.bullhead.map(hazed);
    A.haze.cuckoo = A.cast.cuckoo.map(hazed);
    A.dawn = DOG.map((_, i) => 259.6 + i * 0.1);
    A.roof = 2 * L.mirrors[0].y * TILE - Y(18);
    A.walls = {};
    for (const s of SETS) A.walls[s.b] = { img: sprite(`finale/wall:${s.wall}`), see: tinted("finale/through", s.see), bits: A.bits[BITS[s.wall]] };
    A.walls[92] = { img: A.boo, see: tinted("finale/through", "#384080"), bits: A.bits.ghost };
    lamps.length = 0;
    for (const s of L.solids) {
      if (!s.ground || s.w < 3) continue;
      const b = ((s.x + s.w / 2) * TILE - X(0)) / (3 * TILE);
      if (b < 32 || (b > 48.6 && b < 63) || (b > 144 && b < 192) || b > 248) continue;
      const n = Math.max(1, Math.round(s.w / 4));
      for (let i = 0; i < n; i++) lamps.push({ x: (s.x + ((i + 0.5) * s.w) / n) * TILE, y: s.y * TILE });
    }
  },
  far() {
    show.rush = pace();
    const b = R.beat;
    if (b < 33) stars();
    if (b < 146 && V.camX + V.w > seam(32) - 40) theatre();
    if (b >= 144 && b < 189) {
      if (b < 145.4) rawAt(X(144) + 54);
      blast(144, X(144) + 30, Y(14), () => space(b >= 167));
      for (const h of HANGING) hung(h);
      strings();
    }
    if (b >= 189.5 && b < 240.9) (b < 223.5 ? glory : calls)();
    if (b >= 240 && b < 248.4) blast(240, V.camX + V.w * 0.3, V.camY + V.h * 0.6, heights);
    else if (b >= 248.4 && b < 256.9) within(V.camX - 2, X(247.5) + 1, null, heights);
    if (b >= 256.2) late();
    if (b >= 240) backstage();
    guests();
    if (b < 146) ropes();
  },
  back() {
    broken();
    wreck();
    boats();
    singers();
    lights();
    brickwork();
    bang();
    if (R.beat > 246 && R.beat < 256.2) blit(A.ghostlight, X(252.3) - 11, Y(32) - 59);
    if (R.beat > 248) blit(A.bone[R.beat >= 254 && R.beat < 254.6 ? 1 : 0], X(254) - 15, Y(32) - 15);
    kitten();
    litter();
    blackout();
    moments();
  },
  step(s, age) {
    const img = A.caps[s.kind];
    if (!img) return false;
    const lit = age < 0.9 ? 1 : 0;
    const push = age < 0.12 ? 1 : 0;
    if (s.kind === "spark") blit(img[lit], s.x * TILE - 6, s.y * TILE - 5 + push);
    else blit(img[lit], s.x * TILE - 2, s.y * TILE - 1 + push);
    return true;
  },
  drum(s, age, soon) {
    const img = A.drums[s.w][age < 0.3 ? 1 : 0];
    blit(img, (s.x + s.w / 2) * TILE - img.width / 2, s.y * TILE - 1 - (soon ? 1 : 0));
    return true;
  },
  shove(s, x, y, busy) {
    if (R.beat >= 144) return true;
    const size = A.bomb[0].width / 2;
    const cx = (x + s.w / 2) * TILE;
    const f = busy ? Math.floor(((cx - X(140)) / (Math.PI * 48)) * 12) : 0;
    blit(A.bomb[((f % 12) + 12) % 12], cx - size, (y + s.h) * TILE - 24 - size);
    return true;
  },
  burst(s, wait) {
    const x = doorOf(s);
    const y = footOf(s);
    const near = wait < 0.5 ? Math.floor(R.beat * 16) % 2 : 0;
    if (s.kind === "wall") blit(A.walls[s.b].img, x - A.walls[s.b].img.width / 2 + near, y - 65);
    else if (s.kind === "boo") {
      const up = spring((1.1 - wait) / 0.7);
      if (up > 0) within(x - 60, x + 60, y, () => blit(A.boo, x - 33 + near, y - 61 * Math.min(1.08, up)));
    } else if (s.kind === "cloud") blit(A.clouds[0], x - 33 + near, y - 34);
    else if (s.kind === "house") blit(A.house, x - 29 + near, y - 61);
    return true;
  },
  bits(s) {
    const w = A.walls[s.b];
    return w ? w.bits : A.bits[s.kind === "cloud" ? "cloud" : s.kind === "hem" ? "gold" : "card"];
  },
  ride(s, k, x, y, n) {
    if (s.kind === "rocket" && s.b === 244 && !n) lastWall();
    if (k < 0 || k > 1) return;
    const ax = x * TILE;
    const ay = y * TILE;
    const f = Math.floor(R.beat * 6 + n) & 1;
    if (s.kind === "surf") blit(A.surf[f], ax - 17, ay - 2);
    else if (s.kind === "star") blit(A.comet[f], ax - 32, ay - 5);
    else if (s.kind === "rocket") {
      blit(A.rocket[f], ax - 14, ay - 3);
      if (Math.random() < 0.5) fx.emit(ax, ay + 50, 1, fx.EMBERS);
    }
  },
  front() {
    noses();
    valance();
    pit();
  },
};

function strings() {
  for (const [b0, b1, up] of [[147.75, 153, 14], [155.75, 161, 17]]) for (const b of [b0 + 1.2, b1 - 1.2]) if (X(b) > V.camX && X(b) < V.camX + V.w) fill("#8c7ce0", X(b), V.camY, 1, Math.max(0, Y(up) - V.camY));
}

export default show;
