import { TILE, canvas, frames, marksOf, sprite } from "./art.js";
import { POUNCE, frostAt, gustAt, lettersDone, pathAt, stompAt, stompPhase, TICK } from "./world.js";
import { BOMB, FROST } from "./levels.js";
import { P, clockFor, onLift, recOf } from "./picture.js";
import { blit, facing, fill, g, near, part, seen, shake, slanted } from "./view.js";
import * as fx from "./fx.js";
import { hum, sfx } from "./sound.js";
import { label } from "./font.js";

const SCALE = [1, 1.122, 1.26, 1.498, 1.682, 2];
let L = null;
let t = 0;
const A = {};
const p = { x: 0, y: 0 };
const crew = [];
const slots = [];
let hints = true;

const roundTo = (v, n) => ((Math.floor(v) % n) + n) % n;

function strip(s) {
  const d = s.belt < 0 ? 1 : 0;
  const n = Math.max(1, Math.round(s.w));
  return [0, 1, 2, 3].map((f) => {
    const c = canvas(n * TILE, TILE);
    const q = c.getContext("2d");
    for (let k = 0; k < n; k++) q.drawImage(sprite(`belt:${d}:${k === 0 ? "l" : k === n - 1 ? "r" : "m"}:${f}`), k * TILE, 0);
    return c;
  });
}

function ceilingOver(s) {
  let top = 0;
  for (const b of L.solids) if (b.x < s.x + s.w / 2 && b.x + b.w > s.x + s.w / 2 && b.y + b.h <= s.y + 0.01) top = Math.max(top, b.y + b.h);
  return top;
}

function rail(s) {
  const dots = [];
  for (let i = 0; i < s.path.length - 1; i++) {
    const [ax, ay] = s.path[i];
    const [bx, by] = s.path[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay)));
    for (let k = i ? 1 : 0; k <= n; k++) dots.push((s.x + ax + ((bx - ax) * k) / n) * TILE - 2, (s.y + ay + ((by - ay) * k) / n) * TILE - 2);
  }
  return dots;
}

function ring(r) {
  const s = Math.ceil(r * TILE) * 2 + 4;
  const c = canvas(s, s);
  const q = c.getContext("2d");
  const n = Math.round(r * 9);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    q.fillStyle = i % 2 ? "#ffd34d" : "#ff5a4a";
    q.fillRect(Math.round(s / 2 + Math.cos(a) * r * TILE) - 1, Math.round(s / 2 + Math.sin(a) * r * TILE) - 1, 2, 2);
  }
  return c;
}

export function setProps(level) {
  L = level;
  t = L.theme;
  A.crates = L.crates.map((c) => ({ img: sprite(`crate:${c.w}:${c.h}:${t}`), marks: marksOf(c.w, c.h, c.weight) }));
  A.plates = L.plates.map((q) => ({ off: sprite(`plate:${q.w}:0`), on: sprite(`plate:${q.w}:1`), lit: false }));
  A.gates = L.gates.map((q) => ({ img: sprite(`gate:${q.h}:${t}`), open: 0, goal: 0 }));
  A.lifts = L.movers.map((m) => sprite(`lift:${m.w}:${t}`));
  A.doors = [sprite(`door:${t}:0`), sprite(`door:${t}:1`)];
  A.springs = frames("spring", 2);
  A.springAt = L.springs.map(() => -1e9);
  A.signs = L.signs.map((s) => ["", ":1", ":2"].map((f) => sprite(`sign:${s.kind}:${t}${f}`)).filter((img, i) => !i || img.width > 1));
  A.traps = L.traps.map((q) => ({ hit: -1e9, img: q.kind === "rotten" ? sprite(`rotten:${q.w}:${t}`) : null }));
  A.button = frames("button", 2);
  A.hive = frames("hive", 2);
  A.bell = frames("bell", 2);
  A.cats = [sprite("cat:0:0"), sprite("cat:0:1"), sprite("cat:1:0"), sprite("cat:1:1"), sprite("cat:1:2")];
  A.emotes = [sprite("emote:wake"), sprite("emote:angry")];
  A.naps = L.naps.map((z, i) => ({ i, r: null, at: 0, x: 0, y: 0, dir: 1 }));
  A.belts = L.solids.filter((s) => s.belt).map((s) => ({ s, strips: strip(s) }));
  A.flips = L.solids.filter((s) => s.flip !== undefined).map((s) => ({ s, on: sprite(`flip:${s.flip}:${s.w}:${s.h}:1`), off: sprite(`flip:${s.flip}:${s.w}:${s.h}:0`) }));
  A.teams = L.solids.filter((s) => s.team !== undefined).map((s) => ({ s, on: sprite(`team:${s.team}:${s.w}:${s.h}:1`), off: sprite(`team:${s.team}:${s.w}:${s.h}:0`) }));
  A.scales = L.scales.map((s) => ({
    pans: [sprite(`pan:${s.a.w}:${t}`), sprite(`pan:${s.b.w}:${t}`)],
    yokes: [sprite(`yoke:${s.a.w}`), sprite(`yoke:${s.b.w}`)],
    top: (s.y - s.reach) * TILE - 46,
  }));
  A.wheel = frames("wheel", 4);
  A.rafts = L.rafts.map((r) => sprite(`raft:${r.w}:${r.h}:${t}`));
  A.crumbs = L.crumbs.map((c) => frames(`crumb:${c.w}:${c.h}:${t}`, 3));
  A.bits = L.crumbs.length || L.walls.length ? frames(`bit:${t}`, 4) : [];
  A.stomps = L.stomps.map((s) => ({ img: sprite(`stomp:${s.w}:${s.h}`), socket: sprite(`socket:${s.w + 1}`), top: ceilingOver(s) * TILE, down: 0, was: 0 }));
  A.saws = L.saws.map((s) => ({ imgs: frames(`saw:${s.r}`, 3), rail: rail(s) }));
  A.walls = L.walls.map((w) => ({ img: sprite(`wall:${w.w}:${w.h}:${t}`), rubble: sprite(`rubble:${w.w}:${t}`) }));
  A.portals = L.portals.map((q, i) => frames(`portal:${i % 4}:${q.w}:${q.h}`, 4));
  A.vents = L.winds.map((z) => (z.vy ? frames(`vent:${z.w}`, 3) : null));
  A.gusts = L.winds.length ? frames("wind", 3) : null;
  A.rises = L.winds.length ? frames("up", 3) : null;
  A.blow = L.winds.map(() => ({ x: 0, was: true, snow: 0 }));
  A.jets = L.frosts.map((z) => ({ imgs: frames(`frost:${z.w}`, 3), was: true, power: 0, puff: 0 }));
  A.mist = L.frosts.length ? frames("mist", 4) : null;
  A.letters = L.words.map((s) => s.blocks.map((b) => frames(`letter:${b.ch}`, 4)));
  A.boards = L.words.map((s) => boardOf(s));
  A.bombs = { off: sprite("bomb:off"), lit: frames("bomb:lit", 4), hot: frames("bomb:hot", 4), stand: sprite("bomb:stand"), boom: frames("boom", 5), ring: L.bombs.length ? ring(BOMB.BLAST) : null };
  A.lamps = [sprite("lamp:0"), sprite("lamp:1:0"), sprite("lamp:1:1")];
}

function boardOf(s) {
  let x0 = Infinity;
  let x1 = -Infinity;
  let top = Infinity;
  for (const b of s.blocks) {
    x0 = Math.min(x0, b.x);
    x1 = Math.max(x1, b.x + b.w);
    top = Math.min(top, b.y);
  }
  const w = s.text.length * 8 + 7;
  return { x: Math.round(((x0 + x1) / 2) * TILE - w / 2), y: top * TILE - 21, w, bt: null };
}

export function useHints(on) {
  hints = on;
}

function gates(dt) {
  for (let i = 0; i < L.gates.length; i++) {
    const a = A.gates[i];
    const s = L.gates[i];
    if (P.open[i] !== a.goal) sfx("gate", near(s.x, s.y + s.h) * 0.8);
    a.goal = P.open[i];
    a.open += (a.goal - a.open) * (1 - Math.exp(-dt / (a.goal ? 70 : 40)));
    if (Math.abs(a.goal - a.open) < 0.01) a.open = a.goal;
    const h = Math.round(s.h * (1 - a.open) * TILE);
    if (h > 0) part(a.img, 0, a.img.height - h, a.img.width, h, s.x * TILE, s.y * TILE);
  }
}

function plates() {
  for (let i = 0; i < L.plates.length; i++) {
    const s = L.plates[i];
    const a = A.plates[i];
    const n = P.plates[i];
    const lit = n >= s.need;
    if (lit !== a.lit) sfx(lit ? "plate_on" : "plate_off", near(s.x + s.w / 2, s.y));
    a.lit = lit;
    blit(lit ? a.on : a.off, s.x * TILE, s.y * TILE - 2);
    if (s.need > 1 || L.players > 1) {
      const img = sprite(`need:${s.need}:${Math.min(s.need, n)}`);
      blit(img, (s.x + s.w / 2) * TILE - img.width / 2, s.y * TILE - 16);
    }
  }
}

function belts() {
  for (const b of A.belts) blit(b.strips[roundTo((P.clock / TICK) * Math.abs(b.s.belt) * 4, 4)], b.s.x * TILE, b.s.y * TILE);
}

function heldUp(s, now) {
  if (now - P.flipAt > 330) return false;
  for (const r of P.dogs) if (r && !r.f.in && Math.abs(r.y - s.y) < 0.08 && r.x + 0.75 > s.x && r.x - 0.75 < s.x + s.w) return true;
  return false;
}

function blocks(now) {
  const since = now - P.flipAt;
  for (const b of A.flips) {
    const s = b.s;
    const on = s.flip === P.parity;
    const x = s.x * TILE;
    const y = s.y * TILE;
    if (on) {
      blit(b.on, x, y);
      if (since < 110) {
        g.globalAlpha = 0.6 * (1 - since / 110);
        fill("#ffffff", x, y, s.w * TILE, s.h * TILE);
        g.globalAlpha = 1;
      }
    } else if (heldUp(s, now)) blit(Math.floor(since / 55) % 2 ? b.off : b.on, x, y);
    else {
      g.globalAlpha = 0.72 + 0.28 * Math.sin(now / 260);
      blit(b.off, x, y);
      g.globalAlpha = 1;
    }
  }
  for (const b of A.teams) {
    const s = b.s;
    const own = P.seat < 0 || s.team === P.seat;
    blit(own ? b.on : b.off, s.x * TILE, s.y * TILE);
    let n = 0;
    for (const r of P.dogs) if (r && (r.f.s & 1) === s.team) n++;
    if (!n) continue;
    const room = Math.min(n, Math.max(1, Math.floor((s.w * TILE - 4) / 8)));
    let k = 0;
    const left = (s.x + s.w / 2) * TILE - (room * 8 - 1) / 2;
    for (const r of P.dogs) {
      if (!r || (r.f.s & 1) !== s.team || k >= room) continue;
      const hop = r.mine && Math.floor(now / 300) % 4 === 0 ? 1 : 0;
      blit(sprite(`pip:${r.f.c % 8}`), left + k * 8, s.y * TILE + (s.h > 1 ? 4 : 0.5) - hop);
      k++;
    }
  }
}

function crumbs(now) {
  for (let i = 0; i < L.crumbs.length; i++) {
    const r = P.crumbs[i];
    const c = L.crumbs[i];
    if (!r || r.f.st === 2) continue;
    const shaky = r.f.st === 1;
    const f = shaky ? 1 + (Math.floor(now / 60) % 2) : 0;
    blit(A.crumbs[i][f], c.x * TILE + (shaky ? (Math.floor(now / 45) % 2) * 1 : 0), c.y * TILE);
    if (shaky && now - r.puffAt > 110) {
      r.puffAt = now;
      fx.emit((c.x + Math.random() * c.w) * TILE, (c.y + c.h) * TILE, 1, fx.GRIT);
    }
  }
}

function walls() {
  for (let i = 0; i < L.walls.length; i++) {
    const r = P.walls[i];
    const w = L.walls[i];
    const a = A.walls[i];
    const broken = !!(r && r.f.br);
    if (broken && !a.broken && a.known) {
      toss(w.x * TILE, w.y * TILE, w.w * TILE, w.h * TILE, 16);
      fx.emit((w.x + w.w / 2) * TILE, (w.y + w.h / 2) * TILE, 20, fx.POOF);
    }
    a.broken = broken;
    a.known = !!r;
    if (!broken) blit(a.img, w.x * TILE, w.y * TILE);
    else blit(a.rubble, (w.x + w.w / 2) * TILE - a.rubble.width / 2, (w.y + w.h) * TILE - 14);
  }
}

function signs(now) {
  const f = Math.floor(now / 800);
  for (let i = 0; i < L.signs.length; i++) {
    const s = L.signs[i];
    if (!hints && s.kind !== "dont") continue;
    const img = A.signs[i][f % A.signs[i].length];
    blit(img, s.x * TILE - Math.floor(img.width / 2), s.y * TILE - img.height);
  }
}

const SHOCK = 170;
const STARE = 430;
const LEAP = (POUNCE * 1000) / TICK - STARE;

function killed(cause, x, y) {
  if (P.death) for (const r of P.death.victims) if (r.dead && r.dead.cause === cause && (x === undefined || Math.abs(x - r.dead.kx) + Math.abs(y - r.dead.ky) < 2)) return true;
  return false;
}

function traps(now) {
  const blink = Math.floor(now / 700) % 2;
  for (let i = 0; i < L.traps.length; i++) {
    const s = L.traps[i];
    const a = A.traps[i];
    const hot = now - a.hit < 1200;
    if (s.kind === "button") blit(A.button[hot ? 1 : 0], (s.x - 0.2) * TILE - 1, (s.y + 1.2) * TILE - 10);
    else if (s.kind === "hive") blit(A.hive[blink], (s.x + s.w / 2) * TILE - 7, s.y * TILE - 4);
    else if (s.kind === "bell") blit(A.bell[hot && Math.floor(now / 90) % 2 ? 1 : 0], (s.x + s.w / 2) * TILE - 10, (s.post ?? s.y + 3.4) * TILE - 30);
    else if (a.img) blit(a.img, s.x * TILE, s.y * TILE - 1);
  }
  for (let i = 0; i < L.naps.length; i++) {
    const z = L.naps[i];
    if (!A.naps[i].r) blit(A.cats[blink], z.cat * TILE - 11, z.y * TILE - 14);
  }
}

function rouse(r, now) {
  let best = 0;
  let far = Infinity;
  for (let i = 0; i < L.naps.length; i++) {
    const z = L.naps[i];
    const d = Math.max(z.x - r.x, 0, r.x - z.x - z.w) + Math.max(z.y - 8 - r.y, 0, r.y - z.y - 0.5);
    if (d >= far) continue;
    far = d;
    best = i;
  }
  const a = A.naps[best];
  if (a.r) {
    if (r.f.wk < a.r.f.wk) a.r = r;
    return;
  }
  const z = L.naps[best];
  a.r = r;
  a.at = now;
  a.x = z.cat;
  a.y = z.y;
  a.dir = r.x > a.x ? 1 : -1;
}

function tail(a, r, now) {
  const t = now - a.at;
  const bold = t > SHOCK;
  if (t < STARE || (!r.dead && r.f.in)) {
    const img = A.cats[bold ? 3 : 2];
    facing(img, a.x * TILE - 12 + (bold ? Math.floor(now / 45) % 2 : 0), a.y * TILE - img.height, a.dir > 0);
    const since = bold ? t - SHOCK : t;
    blit(A.emotes[bold ? 1 : 0], a.x * TILE - 7 - a.dir * 2, a.y * TILE - 33 + Math.max(0, Math.round((1 - since / 80) * 4)));
    return;
  }
  if (!r.dead) {
    const z = L.naps[a.i];
    const k = Math.min(1, (t - STARE) / LEAP);
    if (Math.abs(r.x - z.cat) > 0.5) a.dir = r.x > z.cat ? 1 : -1;
    a.x = z.cat + (r.x - a.dir * 1.5 - z.cat) * k;
    a.y = z.y + (r.y - z.y) * k - Math.sin(Math.PI * k) * 2.5;
    facing(A.cats[4], a.x * TILE - 14, a.y * TILE - 13, a.dir > 0);
    return;
  }
  const z = L.naps[a.i];
  const down = Math.max(a.y, z.y);
  const fall = Math.min(down, a.y + Math.max(0, now - r.dead.at - 90) * 0.014);
  const img = A.cats[fall < down ? 4 : 3];
  facing(img, a.x * TILE - 12, fall * TILE - img.height, a.dir > 0);
}

function cats(now) {
  for (const r of P.dogs) if (r && r.f.wk && !A.naps.some((a) => a.r === r)) rouse(r, now);
  for (const a of A.naps) {
    if (a.r && (!a.r.f.wk || recOf(a.r.id) !== a.r)) a.r = null;
    if (a.r) tail(a, a.r, now);
  }
}

export function stirred() {
  for (const a of A.naps) if (a.r) return a;
  return null;
}

export function trapHit(cause, x, now) {
  for (let i = 0; i < L.traps.length; i++) if (L.traps[i].kind === cause && Math.abs(L.traps[i].x + L.traps[i].w / 2 - x) < 3) A.traps[i].hit = now;
}

export function springHit(x, y, now) {
  for (let i = 0; i < L.springs.length; i++) {
    const s = L.springs[i];
    if (Math.abs(s.x + s.w / 2 - x) < 2.5 && Math.abs(s.y - y) < 3) A.springAt[i] = now;
  }
}

function door(now) {
  if (!L.door) return;
  const open = P.door && P.door.f.op;
  const mid = (L.door.x + 1) * TILE;
  blit(A.doors[open ? 1 : 0], mid - 15, (L.door.y + L.door.h) * TILE - 34);
  if (!open) return;
  let n = 0;
  for (const r of P.dogs) if (r) n++;
  if (n < 2) return;
  const left = mid - (n * 8 - 1) / 2;
  let k = 0;
  for (const r of P.dogs) {
    if (!r) continue;
    const hop = r.f.in ? Math.round(Math.abs(Math.sin(now / 220 + k))) : 0;
    blit(sprite(r.f.in ? `pip:${r.f.c % 8}` : "pip:off"), left + k * 8, L.door.y * TILE - 15 - hop);
    k++;
  }
}

function portals(now) {
  const f = Math.floor(now / 90) % 4;
  for (let i = 0; i < L.portals.length; i++) {
    const s = L.portals[i];
    const img = A.portals[i][f];
    blit(img, (s.x + s.w / 2) * TILE - img.width / 2, (s.y + s.h / 2) * TILE - img.height / 2);
    if (seen(s.x, s.y, 2) && Math.random() < 0.06) fx.emit((s.x + s.w / 2) * TILE, (s.y + s.h / 2) * TILE, 1, fx.SWIRL[i % 4]);
  }
}

function ropes(img, x, y0, y1) {
  for (let y = y0; y < y1; y += 8) part(img, 0, 0, 4, Math.min(8, y1 - y), x - 2, y);
}

function scales(dt) {
  const v = sprite("rope:v");
  const h = sprite("rope:h");
  for (let i = 0; i < L.scales.length; i++) {
    const s = L.scales[i];
    const a = P.pans[i * 2];
    const b = P.pans[i * 2 + 1];
    if (!a || !b) continue;
    const art = A.scales[i];
    const ax = (s.a.x + s.a.w / 2) * TILE;
    const bx = (s.b.x + s.b.w / 2) * TILE;
    const wy = art.top;
    for (let x = ax; x < bx; x += 8) part(h, 0, 0, Math.min(8, bx - x), 4, x, wy - 11);
    ropes(v, ax, wy, a.y * TILE - 24);
    ropes(v, bx, wy, b.y * TILE - 24);
    const f = roundTo(((a.y - s.y) * TILE) / 3, 4);
    const post = sprite("wheel:post");
    blit(post, ax - 6, wy - 22);
    blit(post, bx - 6, wy - 22);
    blit(A.wheel[f], ax - 10, wy - 10);
    blit(A.wheel[f], bx - 10, wy - 10);
    for (let k = 0; k < 2; k++) {
      const r = k ? b : a;
      const spec = k ? s.b : s.a;
      blit(art.yokes[k], spec.x * TILE, r.y * TILE - 25);
      blit(art.pans[k], spec.x * TILE, r.y * TILE);
    }
    const w = sprite("weight");
    for (let k = 0; k < s.bias; k++) blit(w, ax - (s.bias * 12) / 2 + k * 12, a.y * TILE + 9);
    const fast = Math.abs(a.vy);
    if (fast > 0.8 && dt > 0 && Math.random() < dt / 500) sfx("creak", near(s.a.x, s.y) * 0.6);
  }
}

function loadOf(r) {
  slots.length = 0;
  for (const d of P.dogs) if (d && !d.f.in && !d.f.dd && onLift(d) === r) slots.push(d.f.c % 8);
  return slots.length;
}

function rafts(now) {
  for (let i = 0; i < L.rafts.length; i++) {
    const r = P.rafts[i];
    if (!r) continue;
    const s = L.rafts[i];
    const n = loadOf(r);
    const over = n > s.hold;
    blit(A.rafts[i], r.x * TILE + (over ? Math.floor(now / 70) % 2 : 0), r.y * TILE);
    if (over && now - r.puffAt > 90) {
      r.puffAt = now;
      fx.emit((r.x + Math.random() * s.w) * TILE, (r.y + s.h) * TILE, 2, fx.BUBBLE);
    }
  }
}

export function drawLoads(now) {
  for (let i = 0; i < L.rafts.length; i++) {
    const r = P.rafts[i];
    if (!r) continue;
    const s = L.rafts[i];
    const n = loadOf(r);
    const over = n > s.hold;
    const total = Math.max(s.hold, n);
    const left = (r.x + s.w / 2) * TILE - (total * 8 - 1) / 2;
    for (let k = 0; k < total; k++) {
      const extra = k >= s.hold;
      if (extra && Math.floor(now / 120) % 2) continue;
      blit(sprite(k < n ? `pip:${slots[k]}` : "pip:off"), left + k * 8, r.y * TILE + (over ? 0 : 0.5));
    }
  }
}

function lifts() {
  for (let i = 0; i < L.movers.length; i++) {
    const r = P.lifts[i];
    if (r) blit(A.lifts[i], r.x * TILE, r.y * TILE);
  }
}

function pusher(d, r) {
  for (let i = 0; i < 8 && d && !d.f.ps; i++) d = recOf(d.parent);
  return d && d.f.ps && d.parent === r.id ? d : null;
}

function gang(r) {
  crew.length = 0;
  let right = 0;
  let left = 0;
  for (const d of P.dogs) {
    if (!d) continue;
    const by = d.dead || d.gone || d.f.in ? null : pusher(d, r);
    d.helps = by ? by.f.ps : 0;
    d.since = by ? by.f.lt : 0;
    if (d.helps === 1) right++;
    else if (d.helps === 2) left++;
  }
  const side = right >= left ? 1 : 2;
  for (const d of P.dogs) {
    if (!d || d.helps !== side) continue;
    let k = crew.length;
    crew.push(d);
    for (; k > 0 && crew[k - 1].since > d.since; k--) crew[k] = crew[k - 1];
    crew[k] = d;
  }
  r.side = right + left ? (side === 1 ? 1 : -1) : 0;
  r.crew = Math.max(right, left);
  return Math.abs(right - left);
}

function crates(dt, now) {
  for (let i = 0; i < L.crates.length; i++) {
    const r = P.crates[i];
    const c = L.crates[i];
    if (!r) continue;
    const net = gang(r);
    const frozen = P.still > 0;
    const moving = Math.abs(r.vx) > 0.25 && !frozen;
    const dir = r.f.st === 2 ? -1 : 1;
    const x = r.x * TILE;
    const y = r.y * TILE;
    r.dx = 0;
    r.dy = 0;
    r.tilt = 0;
    if (r.f.st === 3) {
      if (Math.abs(r.vy) < 1) r.tilt = Math.sin((now - r.stAt) / 38) * 3;
    } else if (r.f.st && !moving && !frozen) {
      const k = Math.min(1, (now - r.stAt) / 230);
      r.dy = k > 0.3 && k < 0.95 ? -1 : 0;
      r.tilt = dir * Math.round(k * 3);
      if (now - r.puffAt > 60) {
        r.puffAt = now;
        fx.emit(x + (dir > 0 ? 1 : c.w * TILE - 1), y, 2, fx.DUST);
      }
    } else if (moving) {
      const beat = (r.dist * 1.6) % 1;
      r.dy = beat < 0.22 ? -1 : 0;
      if (now - r.puffAt > 140) {
        r.puffAt = now;
        sfx("push", near(r.x, r.y));
        fx.emit(x + (r.vx > 0 ? 2 : c.w * TILE - 2), y, 3, fx.DUST);
      }
    } else if (r.crew && !frozen) {
      const beat = Math.floor(now / 50) % 12;
      if (beat < 7) r.dx = beat % 2 ? r.side : 0;
      if (now - r.puffAt > 260) {
        r.puffAt = now;
        sfx("strain", near(r.x, r.y) * 0.8);
        fx.emit(x + (r.side > 0 ? 0 : c.w * TILE), y, 2, fx.DUST);
        fx.emit(x + (r.side > 0 ? c.w * TILE : 0), y, 1, fx.DUST);
      }
    }
    const since = now - r.bumpAt;
    if (since < 170) {
      r.dy += since < 60 ? 1 : since < 120 ? -1 : 0;
      r.tilt = since < 110 ? 0 : 1;
    }
    const top = y - c.h * TILE + r.dy;
    const a = A.crates[i];
    if (r.tilt) slanted(a.img, x + r.dx, top, r.tilt);
    else blit(a.img, x + r.dx, top);
    if (!a.marks) continue;
    const w = c.w * TILE;
    for (let k = 0; k < a.marks.at.length; k++) {
      const at = a.marks.at[k];
      const lit = k < net ? crew[k].f.c % 8 : -1;
      const lean = r.tilt ? Math.round(((at[0] + 4) / w - 0.5) * r.tilt) : 0;
      const press = lit >= 0 && now - crew[k].latchAt < 130 ? 1 : 0;
      blit(sprite(`${a.marks.small ? "pip" : "mark"}:${lit < 0 ? "off" : lit}`), x + r.dx + at[0], top + at[1] + lean - press);
    }
  }
}

export function crateLands(r, now) {
  const c = L.crates[r.f.i];
  if (!c) return;
  r.bumpAt = now;
  sfx("thud", near(r.x, r.y));
  if (seen(r.x, r.y, 4)) shake(150);
  fx.emit(r.x * TILE, r.y * TILE, 7, fx.PUFF_L);
  fx.emit((r.x + c.w) * TILE, r.y * TILE, 7, fx.PUFF_R);
}

function springs(now) {
  for (let i = 0; i < L.springs.length; i++) {
    const s = L.springs[i];
    blit(A.springs[now - A.springAt[i] < 140 ? 1 : 0], s.x * TILE, (s.y + s.h) * TILE - 8);
  }
}

function vents(now) {
  for (let i = 0; i < L.winds.length; i++) {
    const z = L.winds[i];
    if (A.vents[i]) blit(A.vents[i][Math.floor(now / 130) % 3], z.x * TILE, (z.y + z.h) * TILE);
  }
}

function jets(now) {
  for (let i = 0; i < L.frosts.length; i++) {
    const z = L.frosts[i];
    const a = A.jets[i];
    const on = frostAt(z, P.clock);
    const soon = !on && frostAt(z, P.clock + FROST.WARN * TICK);
    const shiver = soon ? (Math.floor(now / 40) % 2) * 2 - 1 : 0;
    blit(a.imgs[on ? 2 : soon ? 1 : 0], z.x * TILE + shiver * 0.5, (z.y + z.h) * TILE - 8);
    if (soon && now - a.puff > 70) {
      a.puff = now;
      fx.emit((z.x + z.w / 2) * TILE, (z.y + z.h) * TILE - 6, 2, fx.FROST);
    }
    if (soon && !a.was) sfx("gust", near(z.x + z.w / 2, z.y + z.h) * 0.7, 1.5);
    a.was = soon;
  }
}

function breath(dt, now) {
  for (let i = 0; i < L.frosts.length; i++) {
    const z = L.frosts[i];
    const a = A.jets[i];
    const goal = frostAt(z, P.clock) ? 1 : 0;
    a.power += (goal - a.power) * (1 - Math.exp(-dt / (goal ? 45 : 60)));
    if (a.power < 0.03 || !seen(z.x + z.w / 2, z.y + z.h / 2, z.h)) continue;
    const top = z.h * TILE;
    const n = Math.max(3, Math.round(z.h * 1.6));
    const beat = 420 + z.h * 30;
    for (let k = 0; k < n; k++) {
      const t = (now / beat + k * 0.618) % 1;
      const img = A.mist[Math.min(3, Math.floor(t * 4))];
      const sway = Math.sin(k * 2.4 + now / 210) * 2.5;
      g.globalAlpha = a.power * Math.min(1, t * 8, (1 - t) * 4) * 0.9;
      blit(img, (z.x + z.w / 2) * TILE + sway - img.width / 2, (z.y + z.h) * TILE - 5 - t * Math.max(4, top - 8) * a.power - img.height / 2);
    }
    g.globalAlpha = 1;
  }
}

function lamps(now) {
  for (let i = 0; i < L.lamps.length; i++) {
    const r = P.lamps[i];
    const s = L.lamps[i];
    blit(A.lamps[r && r.f.on ? 1 + (Math.floor(now / 180 + i) % 2) : 0], s.x * TILE - 10, s.y * TILE - 42);
  }
}

function letters(now) {
  for (let i = 0; i < L.words.length; i++) {
    const r = P.spells[i];
    const s = L.words[i];
    if (!r) continue;
    const m = r.f.m;
    const k = lettersDone(m);
    const all = k >= s.text.length;
    const a = A.boards[i];
    if (r.f.bt !== a.bt) {
      if (a.bt !== null && r.f.bt) {
        const loud = Math.max(0.4, near(s.blocks[0].x, s.blocks[0].y));
        sfx(all ? "word" : m ? "letter_ok" : "letter_bad", loud, all || !m ? 1 : SCALE[Math.min(k, SCALE.length) - 1]);
        const q = s.blocks[Math.max(0, r.f.lb - 1)];
        if (m) fx.emit((q.x + 1) * TILE, q.y * TILE, all ? 24 : 8, all ? fx.CONFETTI : fx.SPARK);
      }
      a.bt = r.f.bt;
    }
    const ago = ((r.e.tick - r.f.bt) / TICK) * 1000;
    const wrong = r.f.lb > 0 && m === 0 && ago < 520;
    for (let b = 0; b < s.blocks.length; b++) {
      const q = s.blocks[b];
      const hitNow = r.f.lb === b + 1 && ago < 150;
      const state = wrong ? 3 : (m >> b) & 1 ? 2 : hitNow ? 1 : 0;
      const lift = hitNow ? 2 : all ? Math.max(0, Math.round(Math.sin(now / 130 - b * 0.9) * 2)) : 0;
      blit(A.letters[i][b][state], q.x * TILE + (wrong ? (Math.floor(now / 40) % 2) * 2 - 1 : 0), q.y * TILE - lift);
    }
    if (s.text.length < 2) continue;
    const at = A.boards[i];
    fill("#1d1f33", at.x - 1, at.y - 1, at.w + 2, 15);
    fill("#fff4d8", at.x, at.y, at.w, 13);
    fill("#d3b88c", at.x, at.y + 11, at.w, 2);
    for (let c = 0; c < s.text.length; c++) {
      const ok = c < k;
      const next = c === k && !wrong;
      const img = label(s.text[c], ok ? "#7be495" : next ? "#ffd34d" : "#ffffff", "#1d1f33");
      const hop = next && Math.floor(now / 280) % 2 ? 1 : 0;
      blit(img, at.x + 4 + c * 8, at.y + 1 - hop);
    }
  }
}

function stomps(now) {
  const shaft = sprite("shaft");
  for (let i = 0; i < L.stomps.length; i++) {
    const s = L.stomps[i];
    const a = A.stomps[i];
    const clock = clockFor(s, now);
    const q = stompPhase(s, clock);
    const down = stompAt(s, clock);
    const x = s.x * TILE;
    let y = (s.y + down) * TILE;
    const warn = q >= 0.42 && q < 0.6;
    const mid = x + (s.w * TILE) / 2;
    const floor = (s.y + s.h + s.drop) * TILE;
    if (warn) {
      const k = (q - 0.42) / 0.18;
      const w = Math.round(s.w * TILE * (0.4 + 0.6 * k));
      g.globalAlpha = 0.2 + 0.3 * k;
      fill("#1d1f33", mid - w / 2, floor - 1, w, 2);
      g.globalAlpha = 1;
      if (!P.death && now - a.down > 80 && seen(s.x, s.y, 5)) {
        a.down = now;
        fx.emit(mid + (Math.random() - 0.5) * s.w * TILE, a.top + 8, 1, fx.GRIT);
      }
    }
    const jig = warn ? (Math.floor(now / 40) % 2) * 2 - 1 : 0;
    y += warn ? 1 : 0;
    for (let k = y - 8; k > a.top - 8; k -= 8) blit(shaft, mid - 5, k);
    blit(a.socket, mid - a.socket.width / 2, a.top);
    blit(a.img, x + jig, y);
    if (a.was > 0.3 && a.was < 0.65 && q >= 0.65 && q < 0.9) {
      const loud = near(s.x + s.w / 2, floor / TILE);
      sfx("stomp", loud);
      if (seen(s.x, s.y + s.drop, 1)) shake(110 * loud);
      fx.emit(x, floor, 6, fx.PUFF_L);
      fx.emit(x + s.w * TILE, floor, 6, fx.PUFF_R);
    }
    a.was = q;
  }
}

function saws(now) {
  const dot = sprite("rail");
  for (let i = 0; i < L.saws.length; i++) {
    const s = L.saws[i];
    const a = A.saws[i];
    for (let k = 0; k < a.rail.length; k += 2) blit(dot, a.rail[k], a.rail[k + 1]);
    pathAt(s, clockFor(s, now), p);
    const img = a.imgs[Math.floor(now / 45) % 3];
    blit(img, p.x * TILE - img.width / 2, p.y * TILE - img.height / 2);
  }
}

function stands() {
  for (const b of L.bombs) blit(A.bombs.stand, b.x * TILE - 10, b.y * TILE - 8);
}

function fuse(x, y, left, hot) {
  const w = 22;
  const n = Math.max(0, Math.min(w, Math.round(w * left)));
  fill("#1d1f33", x - w / 2 - 1, y - 1, w + 2, 4);
  fill("#4a4f6e", x - w / 2, y, w, 2);
  fill(hot ? "#ff5a4a" : "#e6c78c", x - w / 2, y, n, 2);
  if (n > 0) {
    fill("#ff7a3d", x - w / 2 + n - 1, y - 1, 3, 4);
    fill("#fff0a0", x - w / 2 + n, y, 1, 2);
  }
}

const leftOf = (r) => (r.f.st === 1 ? r.f.fu - BOMB.LATE - P.tick : r.f.fu - r.e.tick) / TICK;

function bombs(now) {
  const f = Math.floor(now / 90) % 4;
  for (let i = 0; i < L.bombs.length; i++) {
    const r = P.bombs[i];
    if (!r) continue;
    const st = r.f.st;
    if (st === 3 || st === 4 || killed("bomb", r.x, r.y)) continue;
    const left = leftOf(r);
    const hot = st === 2 || (st === 1 && left < 2);
    const late = st === 1 && left <= 0;
    const pulse = left < 1 ? 45 : 110;
    const img = st === 0 ? A.bombs.off : hot ? A.bombs.hot[Math.floor(now / pulse) % 4] : A.bombs.lit[f];
    const x = r.x * TILE + (late ? (Math.floor(now / 40) % 2) * 2 - 1 : 0);
    const y = r.y * TILE - (st === 0 ? 6 : 0);
    if (hot) {
      const q = A.bombs.ring;
      g.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(now / 120));
      blit(q, x - q.width / 2, r.y * TILE - 6 - q.height / 2);
      g.globalAlpha = 1;
    }
    blit(img, x - 8, y - 22 + (st === 0 ? 0 : Math.floor(now / 140) % 2));
    const holder = st && r.parent !== null ? recOf(r.parent) : null;
    if (holder) holder.lift = 35;
    if (st === 1 && !late) for (const d of P.dogs) if (d && d.id !== r.parent) d.lift = 14;
  }
}

export function drawFuses(now) {
  for (let i = 0; i < L.bombs.length; i++) {
    const r = P.bombs[i];
    if (!r || r.f.st < 1 || r.f.st > 2 || killed("bomb", r.x, r.y)) continue;
    const st = r.f.st;
    const left = leftOf(r);
    const hot = st === 2 || left < 2;
    const x = r.x * TILE;
    const y = r.y * TILE;
    fuse(x, y - 29, left / (st === 2 ? BOMB.PLANT : L.bombs[i].fuse), hot);
    const whole = Math.ceil(left);
    if (whole !== r.near && left > 0 && !P.death) {
      r.near = whole;
      sfx("tock", near(r.x, r.y) * (hot ? 1 : 0.6), hot ? 1.15 : 1);
    }
    if (!P.death) hum("fuse", near(r.x, r.y));
    if (st !== 1 || left <= 0) continue;
    for (const d of P.dogs) {
      if (!d || d.f.in || d.f.dd || d.id === r.parent) continue;
      const used = (r.f.hm >> (d.f.c & 7)) & 1;
      const bob = used ? 0 : Math.round(Math.abs(Math.sin(now / 160 + d.id)) * 2);
      blit(sprite(used ? "mark:off" : `mark:${d.f.c % 8}`), d.x * TILE - 4, (d.y - (d.up ? 0 : d.tall)) * TILE - 11 - bob);
    }
  }
}

const booms = [];
export function boom(x, y, now) {
  for (const b of booms) if (now - b.at < 700 && Math.abs(b.x - x) + Math.abs(b.y - y) < 3) return;
  let b = booms.find((q) => now - q.at > 700);
  if (!b) booms.push((b = { x: 0, y: 0, at: 0 }));
  b.x = x;
  b.y = y;
  b.at = now;
  shake(320);
  sfx("blast", Math.max(0.35, near(x, y)));
  fx.emit(x * TILE, y * TILE, 26, fx.EMBER);
}

export function drawBooms(now) {
  for (const b of booms) {
    const f = Math.floor((now - b.at) / 65);
    if (f < 0 || f > 4) continue;
    blit(A.bombs.boom[f], b.x * TILE - 32, b.y * TILE - 38);
  }
}

export function toss(x, y, w, h, n) {
  for (let i = 0; i < n; i++) fx.toss(A.bits[i % A.bits.length], x + Math.random() * w, y + Math.random() * h, (Math.random() - 0.5) * 90, -40 - Math.random() * 70);
}

export function drawWinds(dt, now) {
  breath(dt, now);
  for (let i = 0; i < L.winds.length; i++) {
    const z = L.winds[i];
    const a = A.blow[i];
    const now1 = gustAt(z, P.clock);
    const soon = z.period ? gustAt(z, P.clock + 0.75 * TICK) : 1;
    const up = !!z.vy;
    const speed = up ? Math.abs(z.vy) : Math.abs(z.vx);
    const rising = z.period && gustAt(z, P.clock + 0.15 * TICK) > 0;
    if (rising && !a.was) sfx("gust", near(z.x + z.w / 2, z.y + z.h / 2));
    a.was = rising;
    const force = Math.max(now1, soon * 0.3);
    if (force <= 0) continue;
    a.x += ((dt * (6 + speed * 2.2)) / 1000) * (0.35 + 0.65 * now1) * TILE;
    const w = z.w * TILE;
    const h = z.h * TILE;
    const along = up ? h : w;
    const across = up ? w : h;
    const n = Math.max(6, Math.min(26, Math.round((z.w * z.h) / (up ? 8 : 9))));
    const left = z.vx < 0;
    const thick = now1 > 0.4 ? 0.95 : now1 > 0 ? 0.7 : 0.45;
    for (let k = 0; k < n; k++) {
      if (now1 <= 0 && k % 3) continue;
      const img = (up ? A.rises : A.gusts)[now1 > 0.4 ? k % 3 : 2];
      const len = up ? img.height : img.width;
      const span = along + len;
      const lane = Math.floor(((k * 0.618) % 1) * (across - 6));
      const run = (a.x * (0.8 + (k % 4) * 0.13) + k * 0.382 * span) % span;
      g.globalAlpha = Math.max(0, Math.min(1, run / 14, (span - run) / 14)) * thick;
      if (up) blit(img, z.x * TILE + lane, z.y * TILE + h - run);
      else facing(img, z.x * TILE + (left ? along - run : run - len), z.y * TILE + lane, left);
    }
    if (now1 > 0.4 && !up && L.theme === 3) {
      a.snow += (dt * z.w * z.h) / 9000;
      for (; a.snow > 1; a.snow--) fx.emit((z.x + Math.random() * z.w) * TILE, (z.y + Math.random() * z.h) * TILE, 1, left ? fx.DRIFT_L : fx.DRIFT_R);
    }
    g.globalAlpha = 1;
  }
}

export function drawBack(dt, now) {
  vents(now);
  jets(now);
  portals(now);
  lamps(now);
  signs(now);
  door(now);
  scales(dt);
  walls();
  blocks(now);
  crumbs(now);
  belts();
  gates(dt);
  plates();
  springs(now);
  traps(now);
  stands();
}

export function drawMoving(dt, now) {
  lifts();
  rafts(now);
  crates(dt, now);
}

export function drawFront(now) {
  letters(now);
  saws(now);
  stomps(now);
  bombs(now);
  cats(now);
}
