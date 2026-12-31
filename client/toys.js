import { TILE, frames, sprite } from "./art.js";
import { aimAt, beatLeft, bubbleAt, eyesAt, knotsOf, lastBubble, PASSES, pathAt, sideAt, TICK, VINE, vineAt, WAYS } from "./world.js";
import { P, waist } from "./picture.js";
import { blit, facing, fill, g, near, part, seen } from "./view.js";
import * as fx from "./fx.js";
import { hum, sfx } from "./sound.js";

const LEAVES = [0, 1, 0, 2, 0, 3];
const TAIL = 7;
const TURNS = [2, 3, 0, 1];
const HIGH = 4.6;
const COIL = 44;
const LEAD = 90;
const REST = 80;
const FLASH = 0.62;
const FLY_MS = 480;
const POP_MS = 150;
const SIDES = [3.4, -3.4, 4.4, -4.4, 5.6, -5.6, 7, -7, 9, -9];
const RUNG = [1, 1.122, 1.26, 1.498, 1.682, 2];
const RIM = 104;
const [EDGE, BAR, SHINE, BULB] = [0xff331f1d, 0xff75558f, 0xffa07fc2, 0xff79d8ff];
const A = {};
const p = { x: 0, y: 0 };
const v2 = { x: 0, y: 0 };
const puffs = [];
let L = null;

const floorish = (s) => s.team === undefined && s.flip === undefined && s.beat === undefined && !s.pillar && !s.pedestal;

function free(x, w, y, h, taken) {
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  let to = x0;
  for (const s of [...L.solids].sort((a, b) => a.x - b.x)) if (floorish(s) && Math.abs(s.y - y) < 0.01 && s.x <= to + 0.01) to = Math.max(to, s.x + s.w);
  if (to < x1 - 0.01) return false;
  const hits = (b) => x0 < b.x + b.w && x1 > b.x && y - h < b.y + b.h && y - 0.05 > b.y;
  const signs = L.signs.map((s) => ({ x: s.x - 2.5, y: s.y - 3, w: 5, h: 3 }));
  return ![L.solids, L.gates, L.plates, L.crates, L.walls, L.springs, L.traps, L.spikes, L.water, L.door ? [L.door] : [], signs, taken].some((list) => list.some(hits));
}

function beside(x, y, w, h, taken) {
  let at = x + SIDES[0];
  for (const d of SIDES) {
    if (!free(x + d, w, y, h, taken)) continue;
    at = x + d;
    break;
  }
  taken.push({ x: at - w / 2, y: y - h, w, h });
  return at;
}

function boardsOf(taken) {
  const list = [];
  L.gates.forEach((s, i) => {
    const bones = [];
    L.bones.forEach((b, k) => b.gate === i && bones.push(k));
    if (!bones.length) return;
    const y = s.y + s.h;
    const small = bones.length <= 4;
    list.push({ bones, x: beside(s.x + s.w / 2, y, 6, small ? 3 : 4, taken), y, img: sprite(small ? "boneboard:4" : "boneboard") });
  });
  return list;
}

const slotAt = (a, k, out) => {
  out.x = a.x * TILE - 23 + 3 + 11 * (k % 4) + 4;
  out.y = a.y * TILE - a.img.height + 4 + 7 * Math.floor(k / 4) + 2;
};

const turner = (x, dir, y) => (free(x + dir * 1.1, 1.6, y, 3.5, []) || !free(x - dir * 1.1, 1.6, y, 3.5, []) ? x + dir * 1.1 : x - dir * 1.1);

export function setToys(level) {
  L = level;
  puffs.length = 0;
  const taken = [];
  A.ink = sprite("vineink");
  A.leaves = frames("vinebit", 4);
  A.top = sprite("vinetop");
  A.grip = sprite("vineknot");
  A.small = frames("barrel", 8);
  A.big = frames("bigbarrel", 8);
  A.spark = frames("fusespark", 4);
  A.muzzle = frames("muzzle", 4);
  A.barrels = L.barrels.map(() => ({ at: -1e9, dir: 0, gulp: -1e9, lit: 0 }));
  A.idol = frames("idol", 4);
  A.rays = frames("idolray", 2);
  A.idols = L.idols.map(() => ({ was: 0, at: -1e9 }));
  A.beats = L.solids.filter((s) => s.beat !== undefined).map((s) => ({ s, looks: ["on", "soon", "off"].map((look) => sprite(`beat:${s.beat}:${s.w}:${s.h}:${look}`)) }));
  A.side = -1;
  A.tock = 0;
  A.clam = frames("vent", 2);
  A.clams = L.vents.map(() => 0);
  A.bubble = frames("bubble", 4);
  A.gull = frames("gull", 4);
  A.bone = sprite("bone");
  A.gold = frames("bonegold", 4);
  A.spots = frames("bonespot", 2);
  A.boards = boardsOf(taken);
  A.bones = L.bones.map(() => ({ known: false, on: false, at: -1e9 }));
  A.pad = [sprite("totempad"), sprite("totempad:1")];
  A.totems = L.totems.map((s) => ({ x: beside(s.x, s.y, 3.8, 5, taken), img: sprite(s.order.length === 4 ? "totemsign" : `totemsign:${s.order.length}`), right: 0 }));
  A.skipper = frames("skipper", 4);
  A.strand = frames("skipbit", 2);
  A.skips = L.skips.map((s) => ({ left: turner(s.x0, -1, s.y), right: turner(s.x1, 1, s.y), was: 0, x: new Float32Array(COIL), y: new Float32Array(COIL), back: new Uint8Array(COIL) }));
  A.snack = frames("snack", 2);
  A.wheels = L.wheels.map(rimOf);
  A.mills = L.curtains.map((c) => frames(`mill:${c.size}`, 4));
  A.gates = L.turns.map((s) => frames(`turngate:${s.up ? 1 : 0}`, 4));
  A.balloon = sprite("balloon");
  A.basket = sprite("balloonbasket");
  A.cord = sprite("balloonrope");
  A.burner = frames("burner", 4);
  A.rag = sprite("balloonrag");
}

function rimOf() {
  const c = document.createElement("canvas");
  c.width = RIM * 2;
  c.height = RIM * 2;
  const q = c.getContext("2d");
  const img = q.createImageData(RIM * 2, RIM * 2);
  return { c, q, img, px: new Uint32Array(img.data.buffer), x: NaN, y: NaN };
}

function bar(px, ax, ay, bx, by, wide, color) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
  const from = -(wide >> 1);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(ax + ((bx - ax) * i) / n) + from;
    const y = Math.round(ay + ((by - ay) * i) / n) + from;
    for (let k = 0; k < wide; k++) px.fill(color, (y + k) * RIM * 2 + x, (y + k) * RIM * 2 + x + wide);
  }
}

function wheels() {
  for (let i = 0; i < L.wheels.length; i++) {
    const s = L.wheels[i];
    const a = A.wheels[i];
    const first = P.lifts[s.from];
    if (!first || !seen(s.x, s.y, RIM / TILE)) continue;
    if (first.x !== a.x || first.y !== a.y) {
      a.x = first.x;
      a.y = first.y;
      a.px.fill(0);
      for (let pass = 0; pass < 2; pass++) {
        const wide = pass ? 2 : 4;
        for (let k = 0; k < s.n; k++) {
          const at = P.lifts[s.from + k];
          const to = P.lifts[s.from + ((k + 1) % s.n)];
          if (!at || !to) continue;
          const half = L.movers[s.from + k].w / 2;
          const ax = (at.x + half - s.x) * TILE + RIM;
          const ay = (at.y - s.y) * TILE + RIM + 3;
          bar(a.px, RIM, RIM, ax, ay, wide, pass ? BAR : EDGE);
          bar(a.px, ax, ay, (to.x + half - s.x) * TILE + RIM, (to.y - s.y) * TILE + RIM + 3, wide, pass ? SHINE : EDGE);
        }
      }
      for (let r = 9; r > 0; r--) for (let y = -r; y <= r; y++) {
        const wide = Math.round(Math.sqrt(r * r - y * y));
        a.px.fill(r > 8 ? EDGE : r > 5 ? SHINE : r > 4 ? EDGE : BULB, (RIM + y) * RIM * 2 + RIM - wide, (RIM + y) * RIM * 2 + RIM + wide);
      }
      a.q.putImageData(a.img, 0, 0);
    }
    blit(a.c, s.x * TILE - RIM, s.y * TILE - RIM);
  }
}

function vines() {
  for (const v of L.vines) {
    if (!seen(v.x, v.y + v.len / 2, v.len + 2)) continue;
    vineAt(v, P.clock, 1, p);
    const ux = p.x - v.x;
    const uy = p.y - v.y;
    vineAt(v, P.clock - TAIL, 1, v2);
    const tx = v2.x - v.x;
    const ty = v2.y - v.y;
    const x = v.x * TILE;
    const y = v.y * TILE;
    const end = v.len * TILE;
    const n = Math.floor(end / 4) + 2;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= n; i++) {
        const s = Math.min(end, i * 4);
        const more = Math.max(0, i * 4 - end);
        const px = Math.round(x + ux * s + tx * more);
        const py = Math.round(y + uy * s + ty * more);
        if (pass) blit(A.leaves[LEAVES[i % 6]], px - 6, py - 3);
        else blit(A.ink, px - 2, py - 2);
      }
    }
    blit(A.top, x - 12, y - 2);
    for (let k = 0; k < knotsOf(v); k++) {
      const s = end - k * VINE.KNOT * TILE;
      blit(A.grip, Math.round(x + ux * s) - 7, Math.round(y + uy * s) - 5);
    }
  }
}

function idols(now) {
  for (let i = 0; i < L.idols.length; i++) {
    const s = L.idols[i];
    const a = A.idols[i];
    const st = eyesAt(s, P.clock);
    if (st !== a.was) {
      const loud = Math.max(near(s.x, s.y), near((s.x0 + s.x1) / 2, s.y));
      if (st === 1) sfx("creak", loud, 0.7);
      else if (st === 2) sfx("stare", loud);
      a.was = st;
      a.at = now;
    }
    const since = now - a.at;
    if (st) {
      g.globalAlpha = st === 2 ? 0.75 + 0.25 * Math.sin(now / 90) : 0.12 + 0.12 * Math.sin(now / 45);
      const f = Math.floor(now / 160) % 2;
      const end = s.x1 * TILE;
      for (let x = s.x0 * TILE; x < end; x += 16) if (seen(x / TILE, s.y, 3)) part(A.rays[f], 0, 0, Math.min(16, end - x), 40, x, s.y * TILE - 40);
      g.globalAlpha = 1;
    }
    const f = st === 2 ? (since % 1500 > 1400 ? 3 : 2) : st === 1 || since < 110 ? 1 : 0;
    const jig = st === 1 ? Math.floor(now / 45) % 2 : 0;
    blit(A.idol[f], s.x * TILE - 26 + jig, s.y * TILE - 60);
  }
}

function beats(now) {
  if (!L.beat || !A.beats.length) return;
  const side = sideAt(L, P.clock);
  const left = beatLeft(L, P.clock);
  if (side !== A.side) {
    if (A.side >= 0) sfx("flip", loudest() * 0.8, 1, side);
    A.side = side;
    A.tock = 3;
  }
  const near3 = left < FLASH;
  if (near3 && A.tock > Math.ceil(left / 0.21)) {
    A.tock = Math.ceil(left / 0.21);
    if (A.tock < 3) sfx("tick", loudest() * 0.35, 1.5);
  }
  const blink = near3 && Math.floor(left / 0.105) % 2 === 0;
  for (const b of A.beats) {
    const on = b.s.beat === side;
    if (!on) g.globalAlpha = blink ? 1 : 0.7;
    blit(b.looks[on ? (blink ? 1 : 0) : 2], b.s.x * TILE, b.s.y * TILE);
    g.globalAlpha = 1;
  }
}

function loudest() {
  let best = 0;
  for (const b of A.beats) best = Math.max(best, near(b.s.x + b.s.w / 2, b.s.y));
  return best;
}

function clams() {
  for (let i = 0; i < L.vents.length; i++) {
    const s = L.vents[i];
    const t = P.clock / TICK / s.period + s.at;
    const k = Math.floor(t);
    const f = (t - k) * s.period;
    if (k !== A.clams[i]) {
      if (A.clams[i]) sfx("bubble", near(s.x, s.y) * 0.35, 1.25);
      A.clams[i] = k;
    }
    blit(A.clam[f < 0.35 || f > s.period - 0.35 ? 1 : 0], s.x * TILE - 12, s.y * TILE - 17);
  }
}

function floating(now) {
  const f = Math.floor(now / 220) % 2;
  for (let i = 0; i < L.vents.length; i++) {
    const s = L.vents[i];
    const r = P.vents[i];
    if (!r) continue;
    for (let k = lastBubble(s, P.clock); k > r.f.k && bubbleAt(s, k, P.clock, p); k--) blit(A.bubble[f], p.x * TILE - 14, p.y * TILE - 14);
  }
  for (const r of P.dogs) {
    if (!r || r.f.in || r.gone || r.dead) continue;
    const t = now - r.burstAt;
    if (r.f.bb || t < POP_MS) blit(A.bubble[r.f.bb ? f : t < POP_MS / 2 ? 2 : 3], (r.x + r.dx) * TILE - 14, (r.y + r.dy - 0.75) * TILE - 14);
  }
}

function gulls(now) {
  for (let i = 0; i < L.gulls.length; i++) {
    const s = L.gulls[i];
    pathAt(s, P.clock, p);
    pathAt(s, P.clock + 4, v2);
    const left = v2.x < p.x;
    facing(A.gull[Math.floor(now / 105 + i * 1.7) % 4], p.x * TILE - (left ? 12 : 10), p.y * TILE - 10, left);
  }
}

function totems(now) {
  for (let i = 0; i < L.totems.length; i++) {
    const s = L.totems[i];
    const a = A.totems[i];
    const ok = P.totems[i] && P.totems[i].f.ok;
    let right = 0;
    let below = null;
    for (const seat of s.order) {
      const r = seated(seat);
      if (!r || r.f.in || r.dead || (below ? r.parent !== below.id : Math.abs(r.x - s.x) > 2 || Math.abs(r.y - s.y) > 0.4)) break;
      below = r;
      right++;
    }
    if (ok) right = s.order.length;
    if (right > a.right) sfx("letter_ok", near(s.x, s.y), RUNG[Math.min(5, right - 1)]);
    a.right = right;
    blit(A.pad[right ? 1 : 0], s.x * TILE - 12, s.y * TILE - 4);
    const x = Math.round(a.x * TILE) - 14;
    const y = s.y * TILE - a.img.height;
    blit(a.img, x, y);
    for (let k = 0; k < s.order.length; k++) {
      const at = s.order.length - 1 - k;
      const r = seated(s.order[at]);
      const hop = ok ? Math.round(Math.max(0, Math.sin(now / 130 - k * 0.9))) : 0;
      if (at < right) fill("#ffd34d", x + 8, y + 9 + 11 * k, 13, 11);
      if (r) blit(sprite(`face:${r.f.c % 8}`), x + 9, y + 10 + 11 * k - hop);
    }
  }
}

function seated(s) {
  for (const r of P.dogs) if (r && r.f.s === s) return r;
  return null;
}

function bones(now) {
  for (const a of A.boards) {
    blit(a.img, Math.round(a.x * TILE) - 23, a.y * TILE - a.img.height);
    for (let k = 0; k < a.bones.length; k++) {
      const b = A.bones[a.bones[k]];
      slotAt(a, k, p);
      blit(A.spots[b.on && now - b.at > FLY_MS ? 1 : 0], p.x - 4, p.y - 2);
    }
  }
  for (let i = 0; i < L.bones.length; i++) {
    const s = L.bones[i];
    const r = P.bones[i];
    const a = A.bones[i];
    if (!r) continue;
    const on = !!r.f.on;
    if (on && !a.on && a.known) a.at = now;
    a.on = on;
    a.known = true;
    const gold = s.gate < 0;
    if (!on) {
      const t = Math.floor(now / 90 + i * 7) % 18;
      blit(gold ? A.gold[t < 3 ? 1 + t : 0] : A.bone, s.x * TILE - 6, s.y * TILE - 3 + Math.round(Math.sin(now / 300 + i * 1.7) * 1.5));
    }
  }
}

function flying(now) {
  for (let i = 0; i < L.bones.length; i++) {
    const a = A.bones[i];
    const t = (now - a.at) / FLY_MS;
    if (!a.on || t >= 1 || t < 0) continue;
    const s = L.bones[i];
    const board = A.boards.find((b) => b.bones.includes(i));
    if (board) slotAt(board, board.bones.indexOf(i), p);
    else {
      p.x = s.x * TILE;
      p.y = s.y * TILE - 34;
    }
    const k = t * t * (3 - 2 * t);
    const x = s.x * TILE + (p.x - s.x * TILE) * k;
    const y = s.y * TILE + (p.y - s.y * TILE) * k - Math.sin(Math.PI * t) * (board ? 26 : 4);
    if (!board) g.globalAlpha = 1 - t * t;
    blit(board ? A.bone : A.gold[1 + (Math.floor(now / 70) % 3)], x - 6, y - 3);
    g.globalAlpha = 1;
  }
}

function snack(now) {
  if (!L.snack || !P.snack || P.snack.f.on) return;
  blit(A.snack[Math.floor(now / 420) % 4 === 0 ? 1 : 0], L.snack.x * TILE - 10, L.snack.y * TILE - 17);
}

function turns(now) {
  for (let i = 0; i < L.turns.length; i++) {
    const s = L.turns[i];
    blit(A.gates[i][Math.floor(now / 120) % 4], (s.x + s.w / 2) * TILE - 8, (s.y + s.h / 2) * TILE - 18);
  }
}

function mills(now) {
  for (let i = 0; i < L.curtains.length; i++) {
    const c = L.curtains[i];
    blit(A.mills[i][Math.floor(now / 160 + i) % 4], c.x * TILE - 10, (c.y + c.h) * TILE - 40);
  }
}

function phase(s, t0, tick) {
  if (!t0) return 0;
  if (tick < t0) return Math.max(0, 1 - (t0 - tick) / LEAD);
  let k = 0;
  while (k < s.need - 1 && tick >= t0 + PASSES[k + 1]) k++;
  const since = tick - t0 - PASSES[k];
  if (k < s.need - 1) return since / (PASSES[k + 1] - PASSES[k]);
  const t = Math.min(1, since / REST);
  return 1 - (1 - t) * (1 - t);
}

function lateAt(x) {
  let sum = 0;
  let all = 0.03;
  for (const r of P.dogs) {
    if (!r || r.f.in || r.gone) continue;
    const d = x - r.x;
    const w = (r.mine ? 2 : 1) / (d * d + 0.35);
    all += w;
    sum += w * r.late;
  }
  return sum / all;
}

function turnRopes(now) {
  for (const r of P.dogs) if (r) r.late += ((r.mine || !P.mine ? 0 : Math.max(0, Math.min(45, P.tick - r.e.tick))) - r.late) * 0.1;
  for (let i = 0; i < L.skips.length; i++) {
    const s = L.skips[i];
    const a = A.skips[i];
    const r = P.skips[i];
    const t0 = r ? r.f.t0 : 0;
    const x0 = a.left + 1.2;
    const x1 = a.right - 1.2;
    for (let k = 0; k < COIL; k++) {
      const f = k / (COIL - 1);
      const x = x0 + (x1 - x0) * f;
      const u = phase(s, t0, P.tick - lateAt(x));
      const up = (1 - Math.cos(u * Math.PI * 2)) / 2;
      const hand = s.y - (5 + 21 * up) / TILE;
      const out = Math.abs(2 * f - 1);
      a.x[k] = x;
      a.y[k] = hand + (s.y - 0.12 - up * HIGH - hand) * (1 - out * out * out);
      a.back[k] = u < 0.5 ? 1 : 0;
    }
    const u = phase(s, t0, P.tick);
    a.turn = u;
    if (u < a.was - 0.5 || (a.was < 0.55 && u >= 0.55)) {
      const loud = near((x0 + x1) / 2, s.y);
      sfx("swish", loud, u < 0.5 ? 1 : 0.8);
      if (u < 0.5 && t0) for (let k = 1; k < 4; k++) fx.emit((x0 + ((x1 - x0) * k) / 4) * TILE, s.y * TILE, 2, fx.DUST);
    }
    a.was = u;
  }
}

function strand(front) {
  for (const a of A.skips) {
    let left = 0;
    let n = 0;
    for (let i = 0; i < COIL - 1; i++) {
      const dx = (a.x[i + 1] - a.x[i]) * TILE;
      const dy = (a.y[i + 1] - a.y[i]) * TILE;
      const d = Math.sqrt(dx * dx + dy * dy);
      for (; left < d; left += 3) {
        n++;
        if (a.back[i] === front) continue;
        blit(A.strand[(n >> 1) & 1], Math.round(a.x[i] * TILE + (dx * left) / d) - 1, Math.round(a.y[i] * TILE + (dy * left) / d) - 1);
      }
      left -= d;
    }
  }
}

function skippers(now) {
  for (let i = 0; i < L.skips.length; i++) {
    const s = L.skips[i];
    const a = A.skips[i];
    const r = P.skips[i];
    const n = r ? r.f.n : 0;
    const f = TURNS[Math.floor(a.turn * 4) % 4];
    const hop = n >= s.need ? Math.round(Math.abs(Math.sin(now / 150)) * 2) : 0;
    blit(A.skipper[f], a.left * TILE - 14, s.y * TILE - 35 - hop);
    facing(A.skipper[f], a.right * TILE - 14, s.y * TILE - 35 - hop, true);
    const w = s.need * 6 + 5;
    const x = Math.round(((a.left + a.right) / 2) * TILE - w / 2);
    const y = Math.round((s.y - 7.2) * TILE);
    fill("#1d1f33", x - 1, y - 1, w + 2, 11);
    fill("#fff4d8", x, y, w, 9);
    fill("#d3b88c", x, y + 8, w, 1);
    for (let k = 0; k < s.need; k++) {
      const lift = k < n && n >= s.need ? Math.max(0, Math.round(Math.sin(now / 130 - k * 0.9))) : 0;
      fill("#1d1f33", x + 3 + k * 6, y + 2 - lift, 5, 5);
      fill(k < n ? "#ffd34d" : "#b9a37c", x + 4 + k * 6, y + 3 - lift, 3, 3);
    }
  }
}

function rideBalloon(now) {
  const r = P.balloon;
  if (!L.balloon || !r) return;
  const mid = (r.x + L.balloon.w / 2) * TILE;
  const y = r.y * TILE;
  if (r.f.st) {
    const t = Math.max(0, now - r.stAt);
    const down = (t * t) / 9000;
    g.globalAlpha = Math.max(0, 1 - t / 1800);
    blit(A.basket, mid - 24, y + down * 1.6);
    blit(A.rag, mid - 25 + Math.sin(t / 160) * 6, y - 70 + down);
    g.globalAlpha = 1;
    return;
  }
  const lean = Math.max(-3, Math.min(3, -r.vx * 0.8));
  for (let k = -1; k < 2; k += 2) {
    cord(mid + k * 16 + lean, y - 38, mid + k * 23, y);
    cord(mid + k * 8 + lean, y - 38, mid + k * 13, y);
  }
  blit(A.balloon, mid - 37 + lean, y - 118);
  const hot = r.f.hot;
  blit(A.burner[hot ? 2 + (Math.floor(now / 70) % 2) : Math.floor(now / 260) % 2], mid - 8, y - 42);
  blit(A.basket, mid - 24, y);
  if (!hot || P.death) return;
  hum("burner", near(r.x, r.y));
  if (now - r.puffAt < 90) return;
  r.puffAt = now;
  fx.emit(mid, y - 34, 1, fx.EMBERS);
}

function cord(ax, ay, bx, by) {
  const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / 2);
  for (let i = 0; i <= n; i++) blit(A.cord, Math.round(ax + ((bx - ax) * i) / n) - 1, Math.round(ay + ((by - ay) * i) / n) - 1);
}

function barrels(now) {
  const dot = sprite("rail");
  for (let i = 0; i < L.barrels.length; i++) {
    const s = L.barrels[i];
    const a = A.barrels[i];
    p.x = s.x;
    p.y = s.y;
    if (s.lane) {
      for (let k = 0; k < s.lane.path.length - 1; k++) {
        const [ax, ay] = s.lane.path[k];
        const [bx, by] = s.lane.path[k + 1];
        const n = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let q = 0; q < n; q++) blit(dot, (s.x + ax + ((bx - ax) * q) / n) * TILE - 2, (s.y + ay + ((by - ay) * q) / n) * TILE - 2);
      }
      pathAt(s.lane, P.clock, p);
    }
    const big = s.need > 1;
    const shot = now - a.at;
    const dir = shot < 160 ? a.dir : aimAt(s, P.clock);
    const [ux, uy] = WAYS[dir];
    const kick = shot < 60 ? 3 : shot < 120 ? 1 : now - a.gulp < 70 ? 1 : 0;
    const x = p.x * TILE - ux * kick;
    const y = p.y * TILE - uy * kick;
    a.x = p.x;
    a.y = p.y;
    let n = 0;
    for (const r of P.dogs) {
      if (!r || r.f.br !== i + 1 || r.gone) continue;
      if (!big) blit(sprite(`face:${r.f.c % 8}`), Math.round(x + ux * 14) - 5, Math.round(y + uy * 14) - 4);
      n++;
    }
    const img = (big ? A.big : A.small)[dir];
    blit(img, x - img.width / 2, y - img.height / 2);
    if (!big) continue;
    const go = P.cannons[i] ? P.cannons[i].f.go : 0;
    if (go && P.tick < go) blit(A.spark[Math.floor(now / 60) % 4], x - ux * 20 - uy * 5 - 4, y - uy * 20 + ux * 5 - 4);
    let all = 0;
    for (const r of P.dogs) if (r && !r.f.in) all++;
    const need = Math.max(1, Math.min(s.need, all));
    const left = p.x * TILE - (need * 8 - 1) / 2;
    let k = 0;
    for (const r of P.dogs) if (r && r.f.br === i + 1 && k < need) blit(sprite(`pip:${r.f.c % 8}`), left + k++ * 8, p.y * TILE - 33);
    for (; k < need; k++) blit(sprite("pip:off"), left + k * 8, p.y * TILE - 33);
  }
}

function muzzles(now) {
  for (const m of puffs) {
    const f = Math.floor((now - m.at) / 50);
    if (f >= 0 && f < 4) blit(A.muzzle[f], m.x - 18, m.y - 18);
  }
}

function fired(r, i, dir, now) {
  const s = L.barrels[i];
  const a = A.barrels[i];
  if (!s || !a) return;
  a.at = now;
  a.dir = dir;
  const far = s.need > 1 ? 16 : 12;
  let m = puffs.find((q) => now - q.at > 220);
  if (!m) puffs.push((m = { x: 0, y: 0, at: 0 }));
  m.x = (a.x ?? s.x) * TILE + WAYS[dir][0] * far;
  m.y = (a.y ?? s.y) * TILE + WAYS[dir][1] * far;
  m.at = now;
  sfx("shoot", r.mine ? 1 : near(r.x, r.y) * 0.75);
}

export function stepToys(now) {
  for (const r of P.dogs) {
    if (!r) continue;
    const { br, fl } = r.f;
    const loud = r.mine ? 1 : near(r.x, r.y) * 0.75;
    if (br !== r.inside) {
      if (br && A.barrels[br - 1]) {
        A.barrels[br - 1].gulp = now;
        sfx("load", loud);
      } else if (r.inside && fl) fired(r, r.inside - 1, fl - 1, now);
      r.inside = br;
    }
    if (fl && now - r.trailAt > 34) {
      r.trailAt = now;
      fx.emit(r.x * TILE, waist(r) * TILE, 1, fx.POOF);
    }
    if (r.f.bb !== r.floats) {
      if (!r.f.bb) r.burstAt = now;
      r.floats = r.f.bb;
    }
    if (r.f.sz !== r.size) {
      if (r.f.rs === r.run && !P.end) {
        fx.emit(r.x * TILE, waist(r) * TILE, 16, fx.POOF);
        sfx(r.f.sz ? "grow" : "shrink", loud, r.f.sz === 2 ? 1.2 : 1);
        r.popAt = now;
      }
      r.size = r.f.sz;
    }
    const up = r.up ? 1 : 0;
    if (up !== r.over) {
      r.over = up;
      r.turnAt = now;
    }
  }
}

export function toysBack(now) {
  wheels();
  idols(now);
  turns(now);
  clams();
  totems(now);
  bones(now);
  beats(now);
  vines();
  snack(now);
}

export function toysMoving(now) {
  rideBalloon(now);
  if (!L.skips.length) return;
  turnRopes(now);
  strand(0);
  skippers(now);
}

export function toysFront(now) {
  barrels(now);
  muzzles(now);
  floating(now);
  gulls(now);
  mills(now);
  strand(1);
  flying(now);
}
