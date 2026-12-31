import { TILE, frames, sprite } from "./art.js";
import { ROPE, bend } from "./world.js";
import { P } from "./picture.js";
import { blit, near, seen } from "./view.js";
import { sfx } from "./sound.js";

const N = 15;
const FALL = 0.018;
const KEEP = 0.975;
const PASSES = 7;
const COLLAR = 0.55;
const POST = 1.1;
const BIT = 3;
const lines = Array.from({ length: 8 }, () => ({ on: false, ax: 0, ay: 0, bx: 0, by: 0, cx: 0, cy: 0, bent: false, path: 0, taut: 0, x: new Float32Array(N), y: new Float32Array(N), ox: new Float32Array(N), oy: new Float32Array(N) }));
const seats = new Array(8).fill(null);
const corner = { px: 0, py: 0, free: 0, side: 2 };
const spare = { x: 0, y: 0, air: false };
const boxes = [];
let boxCount = 0;
let L = null;
let art = null;
let floors = [];
let post = 0;
let run = -1;
let rest = 0;

export function setRopes(level) {
  L = level;
  post = 0;
  run = -1;
  for (const q of lines) q.on = false;
  if (!L.rope) return;
  art = { bits: frames("ropebit", 2), knot: sprite("ropeknot"), posts: frames("post", 2) };
  floors = L.solids.filter((s) => s.team === undefined && s.flip === undefined && s.beat === undefined && !s.pillar);
}

function span(q, len) {
  const ax = q.ax - q.bx;
  const ay = q.ay - q.by;
  q.path = q.bent ? Math.hypot(q.ax - q.cx, q.ay - q.cy) + Math.hypot(q.bx - q.cx, q.by - q.cy) : Math.sqrt(ax * ax + ay * ay);
  const was = q.taut;
  q.taut = Math.max(0, Math.min(1, (q.path - len + 0.7) / 0.7));
  if (was < 1 && q.taut === 1 && q.on) sfx("creak", near(q.bx, q.by) * 0.5, 1.25);
}

function along(q, k, out) {
  let s = k * q.path;
  let ax = q.ax;
  let ay = q.ay;
  let bx = q.bx;
  let by = q.by;
  let leg = q.path;
  if (q.bent) {
    const first = Math.hypot(q.ax - q.cx, q.ay - q.cy);
    if (s <= first) {
      bx = q.cx;
      by = q.cy;
      leg = first;
    } else {
      ax = q.cx;
      ay = q.cy;
      s -= first;
      leg = q.path - first;
    }
  }
  const f = leg > 0.001 ? s / leg : 0;
  out.x = ax + (bx - ax) * f;
  out.y = ay + (by - ay) * f;
}

const p = { x: 0, y: 0 };

function lay(q) {
  for (let i = 0; i < N; i++) {
    along(q, i / (N - 1), p);
    q.x[i] = q.ox[i] = p.x;
    q.y[i] = q.oy[i] = p.y;
  }
}

function box(x, y, w, h) {
  const b = boxes[boxCount] || (boxes[boxCount] = { x: 0, y: 0, w: 0, h: 0 });
  b.x = x;
  b.y = y;
  b.w = w;
  b.h = h;
  boxCount++;
}

function around(q, len) {
  boxCount = 0;
  const x0 = Math.min(q.ax, q.bx) - 1.5;
  const x1 = Math.max(q.ax, q.bx) + 1.5;
  const y0 = Math.min(q.ay, q.by) - 1;
  const y1 = Math.max(q.ay, q.by) + len / 2 + 1;
  const put = (x, y, w, h) => {
    if (x < x1 && x + w > x0 && y < y1 && y + h > y0) box(x, y, w, h);
  };
  for (const s of floors) put(s.x, s.y, s.w, s.h);
  for (const r of P.lifts) if (r) put(r.x, r.y, L.movers[r.f.i].w, 0.75);
  for (const r of P.crates) if (r) put(r.x, r.y - L.crates[r.f.i].h, L.crates[r.f.i].w, L.crates[r.f.i].h);
}

function rub(q) {
  for (let i = 1; i < N - 1; i++) {
    for (let k = 0; k < boxCount; k++) {
      const b = boxes[k];
      const up = q.y[i] - b.y + 0.12;
      const down = b.y + b.h - q.y[i];
      const left = q.x[i] - b.x + 0.06;
      const right = b.x + b.w + 0.06 - q.x[i];
      if (up <= 0 || down <= 0 || left <= 0 || right <= 0) continue;
      const least = Math.min(up, down, left, right);
      if (least === up) {
        q.y[i] -= up;
        q.ox[i] = q.x[i] - (q.x[i] - q.ox[i]) * 0.4;
      } else if (least === left) q.x[i] -= left;
      else if (least === right) q.x[i] += right;
      else q.y[i] += down;
    }
  }
}

function sway(q, len) {
  const unit = Math.max(len, q.path) / (N - 1);
  for (let i = 1; i < N - 1; i++) {
    const vx = (q.x[i] - q.ox[i]) * KEEP;
    const vy = (q.y[i] - q.oy[i]) * KEEP;
    q.ox[i] = q.x[i];
    q.oy[i] = q.y[i];
    q.x[i] += vx;
    q.y[i] += vy + FALL;
  }
  for (let pass = 0; pass < PASSES; pass++) {
    for (let i = 0; i < N - 1; i++) {
      const dx = q.x[i + 1] - q.x[i];
      const dy = q.y[i + 1] - q.y[i];
      const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
      const k = (d - unit) / d;
      const a = i === 0 ? 0 : i === N - 2 ? 1 : 0.5;
      const b = i === N - 2 ? 0 : i === 0 ? 1 : 0.5;
      q.x[i] += dx * k * a;
      q.y[i] += dy * k * a;
      q.x[i + 1] -= dx * k * b;
      q.y[i + 1] -= dy * k * b;
    }
    if (pass % 3 === 0) rub(q);
  }
}

function pullStraight(q) {
  if (!q.taut) return;
  const k = q.taut * q.taut;
  for (let i = 1; i < N - 1; i++) {
    along(q, i / (N - 1), p);
    q.x[i] += (p.x - q.x[i]) * k;
    q.y[i] += (p.y - q.y[i]) * k;
  }
}

function join(q, steps, ax, ay, bx, by, low) {
  const len = L.rope.len;
  const far = q.on && Math.abs(ax - q.ax) + Math.abs(ay - q.ay) + Math.abs(bx - q.bx) + Math.abs(by - q.by) > 5;
  q.ax = ax;
  q.ay = ay;
  q.bx = bx;
  q.by = by;
  q.bent = low;
  if (low) {
    q.cx = corner.px;
    q.cy = corner.py;
  }
  span(q, len);
  if (!q.on || far) {
    q.on = true;
    lay(q);
    return;
  }
  q.x[0] = ax;
  q.y[0] = ay;
  q.x[N - 1] = bx;
  q.y[N - 1] = by;
  around(q, len);
  for (let i = 0; i < steps; i++) sway(q, len);
  pullStraight(q);
}

const tied = (r) => r && !r.f.nw && !r.f.fz && !r.dead && !r.gone && !r.f.dd;
const neck = (r) => r.y + r.dy + (r.up ? COLLAR : -COLLAR);

function over(a, b) {
  const high = a.y <= b.y ? a : b;
  const low = high === a ? b : a;
  bend(L, high.x, high.y, high.air ? ROPE.BELOW : 0.1, low.x, low.y - ROPE.COLLAR, corner);
  return corner.side < 2;
}

function lone(steps) {
  let r = null;
  for (const d of P.dogs) if (d) r = d;
  if (!r || r.f.in || !tied(r)) {
    lines[0].on = false;
    if (r && !r.f.in) post = 0;
    return;
  }
  if (r.run !== run) {
    run = r.run;
    post = 0;
  }
  const was = post;
  for (let i = 0; i < L.posts.length; i++) if (Math.abs(L.posts[i].x - r.x) < 0.9 && Math.abs(L.posts[i].y - r.y) < 1.2) post = i + 1;
  if (!post) {
    lines[0].on = false;
    return;
  }
  const s = L.posts[post - 1];
  if (was !== post) {
    lines[0].on = false;
    sfx("latch", 1);
  }
  spare.x = s.x;
  spare.y = s.y;
  const low = over(spare, r);
  join(lines[0], steps, s.x, s.y - POST, r.x + r.dx, neck(r), low);
  if (!r.air && !r.f.hg && lines[0].path > L.rope.len + 1) {
    post = 0;
    lines[0].on = false;
  }
}

export function stepRopes(dt) {
  if (!L || !L.rope) return;
  rest += dt;
  const steps = Math.min(3, Math.floor(rest / 16.6));
  rest = Math.min(16.6, rest - steps * 16.6);
  if (L.players === 1) return lone(steps);
  seats.fill(null);
  for (const r of P.dogs) if (r && r.f.s < 8) seats[r.f.s] = r;
  for (let i = 0; i < 7; i++) {
    const a = seats[i];
    const b = seats[i + 1];
    if (!tied(a) || !tied(b) || a.run !== b.run) {
      lines[i].on = false;
      continue;
    }
    join(lines[i], steps, a.x + a.dx, neck(a), b.x + b.dx, neck(b), over(a, b));
  }
}

export function drawRopes() {
  if (!L || !L.rope) return;
  if (L.players === 1) for (let i = 0; i < L.posts.length; i++) blit(art.posts[post === i + 1 ? 1 : 0], L.posts[i].x * TILE - 7, L.posts[i].y * TILE - 23);
  for (const q of lines) {
    if (!q.on || (!seen(q.ax, q.ay, 7) && !seen(q.bx, q.by, 7))) continue;
    let left = 0;
    let n = 0;
    for (let i = 0; i < N - 1; i++) {
      const dx = (q.x[i + 1] - q.x[i]) * TILE;
      const dy = (q.y[i + 1] - q.y[i]) * TILE;
      const d = Math.sqrt(dx * dx + dy * dy);
      for (; left < d; left += BIT) {
        const k = left / d;
        blit(art.bits[n++ & 1], Math.round(q.x[i] * TILE + dx * k) - 1, Math.round(q.y[i] * TILE + dy * k) - 1);
      }
      left -= d;
    }
  }
}

export function drawKnots() {
  if (!L || !L.rope) return;
  for (const q of lines) {
    if (!q.on) continue;
    blit(art.knot, Math.round(q.bx * TILE) - 4, Math.round(q.by * TILE) - 3);
    if (L.players > 1) blit(art.knot, Math.round(q.ax * TILE) - 4, Math.round(q.ay * TILE) - 3);
  }
}
