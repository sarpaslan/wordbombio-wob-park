import { TILE, INK, BAYER, rect, hash, outlineBox, disc, inked, mix } from "./core.js";
import { PITCH, prism } from "./tune.js";
import { railOf } from "./train.js";

const RIM = 24;

function wallLamp(g, x, y) {
  g.drawImage(inked(12, 16, (q) => {
    rect(q, "#6a748b", 5, 1, 2, 3);
    rect(q, "#98a2b6", 2, 4, 8, 2);
    rect(q, "#ffd873", 3, 6, 6, 6);
    rect(q, "#fff6d0", 4, 6, 3, 4);
    rect(q, "#6a748b", 3, 12, 6, 2);
  }), x - 6, y - 4);
}

function masonry(x, y, T) {
  const row = Math.floor(y / 8);
  const bx = x + (row % 2) * 9;
  const cell = Math.floor(bx / 18);
  const s = hash(cell * 37 + row * 911);
  if (y % 8 === 0 || bx % 18 === 0) return T[0];
  if (y % 8 === 1) return s % 3 ? T[2] : T[3];
  return s % 5 === 0 ? T[2] : T[1];
}

function roughRock(x, y, T) {
  const yy = y + Math.round(Math.sin(x / 17) * 4 + Math.sin(x / 7 + 2) * 1.5);
  const row = Math.floor(yy / 15);
  const u = x + row * 11 + Math.round(Math.sin(y / 6) * 1.5);
  const cell = Math.floor(u / 23);
  const s = hash(cell * 57 + row * 313);
  const a = ((yy % 15) + 15) % 15;
  const b = ((u % 23) + 23) % 23;
  if ((a === 0 && s % 4) || (b === 0 && s % 3)) return T[0];
  if (a === 1 && s % 3 === 0) return T[3];
  return s % 5 === 0 ? T[2] : T[1];
}

const WALLS = {
  6: { tones: ["#141d35", "#1b2643", "#212e4f", "#2a3a60"], rib: ["#33456e", "#253356", "#4a5f8c"], face: ["#8f9ab8", "#66718f", "#c2cbe0"], warm: ["#4a3440", "#6b4a4a", "#7c5850", "#94705a"], paint: masonry },
  7: { tones: ["#181e26", "#202931", "#27323a", "#324048"], rib: ["#6b4a34", "#4a3226", "#8f6848"], face: ["#a08a7c", "#6e5c54", "#d0b8a4"], warm: ["#4a3634", "#6e5042", "#80604c", "#9c785a"], paint: roughRock },
};

function portal(g, x, H, F, side) {
  for (let y = -6, i = 0; y < H; y += 13, i++) {
    const w = i % 2 ? RIM - 5 : RIM;
    const x0 = side < 0 ? x : x - w;
    rect(g, INK, x0 - 1, y, w + 2, 14);
    rect(g, F[0], x0, y + 1, w, 12);
    rect(g, F[2], x0, y + 1, w, 2);
    rect(g, F[1], x0, y + 11, w, 2);
    rect(g, F[2], x0, y + 1, 2, 11);
    rect(g, F[1], x0 + w - 2, y + 2, 2, 11);
    const s = hash(i * 7 + x);
    rect(g, F[1], x0 + 5 + (s % 8), y + 5, 3, 1);
    rect(g, F[2], x0 + 7 + (s % 6), y + 8, 2, 1);
  }
}

export function drawTunnels(g, L, W, H) {
  const K = WALLS[L.theme];
  if (!(L.tunnels || []).length) return;
  const roof = ceilingLine(L, W);
  for (const t of L.tunnels || []) {
    const x0 = Math.round(t.x * TILE);
    const x1 = Math.round((t.x + t.w) * TILE);
    const floor = lineOf(L);
    const lampAt = (x) => Math.max(Math.round(floor(x / TILE) * TILE) - 54, Math.round(roof[Math.min(W - 1, x)]) + (L.theme === 6 ? 14 : 26));
    const every = 112;
    const lamps = [];
    for (let x = x0 + 76; x < x1 - 60; x += every) lamps.push([x, lampAt(x) + 5]);
    const glow = (x, y) => {
      const l = lamps[Math.max(0, Math.min(lamps.length - 1, Math.round((x - x0 - 76) / every)))];
      if (!l) return false;
      return (44 - Math.hypot(x - l[0], (y - l[1]) * 1.1)) / 16 > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
    };
    for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) rect(g, K.paint(x, y, glow(x, y) ? K.warm : K.tones), x, y, 1, 1);
    for (let x = x0 + 76; x < x1 - 60; x += every) {
      rect(g, INK, x - 6, 0, 12, H);
      rect(g, K.rib[0], x - 5, 0, 10, H);
      rect(g, K.rib[2], x - 5, 0, 2, H);
      rect(g, K.rib[1], x + 2, 0, 3, H);
      for (let y = 4; y < H; y += L.theme === 6 ? 10 : 34) rect(g, K.rib[1], x - 5, y, 10, 1);
      if (x + every < x1 - 60) {
        const y0 = lampAt(x) - 4;
        const y1 = lampAt(x + every) - 4;
        for (let k = 0; k <= every; k++) {
          const u = k / every;
          rect(g, "#0e1424", x + k, Math.round(y0 + (y1 - y0) * u + 28 * u * (1 - u)), 1, 2);
        }
      }
    }
    for (let x = x0 + 76; x < x1 - 60; x += every) wallLamp(g, x, lampAt(x));
  }
}

export function lineOf(L) {
  const n = Math.ceil(L.w) + 1;
  const low = L.h;
  const top = new Array(n).fill(low);
  const put = (x, w, y) => {
    for (let i = Math.max(0, Math.floor(x)); i < Math.min(n, Math.ceil(x + w)); i++) top[i] = Math.min(top[i], y);
  };
  for (const s of L.solids) if (!s.pillar && s.y > 4) put(s.x, s.w, s.y);
  let last = L.spawn ? L.spawn.y : low - 8;
  for (let i = 0; i < n; i++) {
    if (top[i] >= low) top[i] = last;
    else last = top[i];
  }
  return (x) => top[Math.max(0, Math.min(n - 1, Math.floor(x)))];
}

function ceilingLine(L, W) {
  const n = Math.ceil(L.w) + 1;
  const floor = lineOf(L);
  const need = Array.from({ length: n }, (_, i) => floor(i) - 7.5);
  const put = (x, w, y) => {
    for (let i = Math.max(0, Math.floor(x)); i < Math.min(n, Math.ceil(x + w)); i++) need[i] = Math.min(need[i], y);
  };
  for (const s of L.notes || []) put(s.x - 2, 4, s.y - 2.5);
  for (const s of L.tiles || []) put(s.x - 2, 6, s.y - 2.5);
  for (const s of L.steps || []) put(s.x - 2, s.w + 4, s.y - 7);
  for (const s of L.drums || []) put(s.x - 2, s.w + 12, s.y - (s.up || 4) - 3);
  for (const s of L.bursts || []) put(s.x - 2, s.w + 4, s.y - 2.5);
  for (const s of L.slams || []) put(s.x - 2, s.w + 4, s.y - 2);
  for (const s of L.pipes || []) put(s.x - 2, s.w + 6, s.y - (s.up || 0) - 7);
  const least = need.map((_, i) => {
    let v = Infinity;
    for (let k = -5; k <= 5; k++) v = Math.min(v, need[Math.max(0, Math.min(n - 1, i + k))]);
    return v;
  });
  const soft = least.map((_, i) => {
    let v = 0;
    for (let k = -5; k <= 5; k++) v += least[Math.max(0, Math.min(n - 1, i + k))];
    return v / 11;
  });
  return Array.from({ length: W }, (_, x) => {
    const u = x / TILE;
    const i = Math.min(n - 2, Math.floor(u));
    return (soft[i] + (soft[i + 1] - soft[i]) * (u - i)) * TILE;
  });
}

const ROOFS = { 6: ["#0f1629", "#18223c", "#22304f", "#3c5080"], 7: ["#1d2126", "#2c2f33", "#3d3e40", "#6d6660"] };

export function drawCeiling(g, L, W) {
  const spans = L.theme === 7 ? [[0, L.tunnels && L.tunnels.length ? L.tunnels[L.tunnels.length - 1].x + L.tunnels[L.tunnels.length - 1].w : L.w]] : (L.tunnels || []).map((t) => [t.x, t.x + t.w]);
  if (!spans.length) return;
  const base = ceilingLine(L, W);
  const T = ROOFS[L.theme];
  for (const [a, b] of spans) {
    const x0 = Math.round(a * TILE);
    const x1 = Math.min(W, Math.round(b * TILE));
    const edge = [];
    for (let x = x0; x < x1; x++) {
      if (L.theme === 6) {
        edge.push(Math.round(base[x]));
        continue;
      }
      let y = base[x] + Math.sin(x / 19) * 3 + Math.sin(x / 7 + 1) * 1.6;
      const cell = Math.floor(x / 26);
      for (const c of [cell - 1, cell, cell + 1]) {
        const s = hash(c * 71 + 5);
        if (s % 5 === 0) continue;
        const cx = c * 26 + 8 + (s % 12);
        const half = 4 + (s % 4);
        if ((L.slams || []).some((q) => cx + half > (q.x - 0.75) * TILE && cx - half < (q.x + q.w + 0.75) * TILE)) continue;
        const len = 9 + ((s >>> 4) % 15);
        const d = Math.abs(x - cx);
        if (d <= half) y = Math.max(y, base[x] + Math.sin(cx / 19) * 3 + len * (1 - d / (half + 0.6)) ** 0.8);
      }
      edge.push(Math.round(y));
    }
    edge.forEach((y, i) => {
      const x = x0 + i;
      const flat = Math.min(y, edge[Math.max(0, i - 1)], edge[Math.min(edge.length - 1, i + 1)]);
      rect(g, INK, x, 0, 1, y);
      rect(g, T[0], x, 0, 1, flat - 1);
      const rim = 5 + (hash(Math.floor(x / 5)) % 3);
      if (flat > rim) {
        rect(g, T[1], x, flat - rim - 5, 1, rim + 4);
        rect(g, T[2], x, flat - rim, 1, rim - 1);
      }
      const up = edge[Math.max(0, i - 2)];
      if (flat > 3 && up < y) rect(g, T[3], x, Math.max(0, up), 1, Math.max(0, flat - 1 - up));
    });
    if (L.theme === 6) edge.forEach((y, i) => {
      const x = x0 + i;
      const seam = x % 14 === 0;
      rect(g, INK, x, y - 12, 1, 12);
      if (seam) return;
      rect(g, "#4a5f8c", x, y - 11, 1, 10);
      rect(g, "#6b80b0", x, y - 11, 1, 2);
      rect(g, "#33456e", x, y - 3, 1, 2);
    });
    for (let y = 2; y < 200; y += 11) for (let x = x0 + 3; x < x1 - 10; x += 19) {
      const s = hash(x * 13 + y * 7);
      const q = x + (s % 9);
      if (s % 3 || q + 9 > x1 || y + 5 > base[Math.min(W - 1, q)] - 12) continue;
      rect(g, T[1], q, y, 5 + (s % 4), 2);
      rect(g, T[2], q, y, 3 + (s % 3), 1);
    }
  }
}

function bank(g, x, y0, side, tones) {
  for (let y = y0; y >= 0; y--) {
    const k = y0 - y;
    const slip = Math.round(k * 0.75 + Math.sin(k / 7) * 3 + (hash(Math.floor(k / 4)) % 3));
    const at = side < 0 ? x + slip : x - slip;
    if (side < 0) g.clearRect(x - 2, y, at - x + 2, 1);
    else g.clearRect(at, y, x - at + 2, 1);
    const put = (col, d, w) => rect(g, col, side < 0 ? at + d : at - d - w, y, w, 1);
    put(INK, 0, 2);
    put(tones[0], 2, 4 + (hash(y) % 2));
    put(tones[1], 6 + (hash(y) % 2), 4);
  }
}

function plinth(g, x, H, F, side, L) {
  const x0 = (side < 0 ? x : x - RIM) - 2;
  const w = RIM + 4;
  const rail = L.rail && Math.round(L.rail * TILE);
  const tops = [];
  for (let k = x0; k < x0 + w; k++) tops.push(rail || Math.min(H, ...L.solids.filter((s) => s.ground && k >= s.x * TILE && k < (s.x + s.w) * TILE).map((s) => Math.round(s.y * TILE))));
  const y0 = Math.min(...tops) - 9;
  const h = Math.max(...tops) - y0 + 1;
  rect(g, INK, x0, y0, w, h);
  rect(g, F[0], x0 + 1, y0 + 1, w - 2, h - 2);
  rect(g, F[2], x0 + 1, y0 + 1, w - 2, 2);
  rect(g, F[1], x0 + w - 3, y0 + 3, 2, h - 4);
}

export function drawPortals(g, L, W, H, themeAt) {
  if (!(L.tunnels || []).length) return;
  const K = WALLS[L.theme];
  const roof = ceilingLine(L, W);
  for (const t of L.tunnels) {
    const x0 = Math.round(t.x * TILE);
    const x1 = Math.round((t.x + t.w) * TILE);
    for (const [x, side] of [[x0, -1], [x1, 1]]) {
      const open = L.theme === 6 || side > 0;
      const top = Math.max(0, Math.round(roof[Math.max(0, Math.min(W - 1, x - side * 20))]) - 14);
      g.save();
      g.beginPath();
      g.rect(x - RIM - 4, open ? top : 0, RIM * 2 + 8, H);
      g.clip();
      portal(g, x, H, K.face, side);
      plinth(g, x, H, K.face, side, L);
      g.restore();
      if (!open) continue;
      const snow = themeAt(x / TILE + side * 0.5) === 8;
      const day = themeAt(x / TILE + side * 0.5) === 9;
      bank(g, x, top, side, snow ? ["#ffffff", "#bccbe8"] : day ? ["#f2bf62", "#c4834a"] : ["#4f6a9c", "#33456e"]);
      const cx = side < 0 ? x - 6 : x - RIM - 6;
      rect(g, INK, cx - 1, top - 1, RIM + 14, 12);
      rect(g, K.face[0], cx, top, RIM + 12, 10);
      rect(g, snow ? "#ffffff" : K.face[2], cx, top, RIM + 12, 3);
      rect(g, K.face[1], cx, top + 8, RIM + 12, 2);
    }
  }
}

function hangers(g, L, W) {
  const roof = ceilingLine(L, W);
  for (const s of L.slams) {
    const m = Math.round((s.x + s.w / 2) * TILE);
    const y1 = Math.round(s.y * TILE) - 14;
    for (const x of [m - 9, m + 6]) {
      const y0 = Math.max(0, Math.round(roof[Math.max(0, Math.min(W - 1, x))]) - 8);
      if (y1 - y0 < 3) continue;
      rect(g, INK, x - 1, y0, 5, y1 - y0);
      rect(g, "#6b7590", x, y0, 3, y1 - y0);
      rect(g, "#9aa4ba", x, y0, 1, y1 - y0);
      rect(g, INK, x - 3, y0 - 1, 9, 5);
      rect(g, "#454c60", x - 2, y0, 7, 3);
      rect(g, "#6b7590", x - 2, y0, 7, 1);
    }
  }
}

export function drawGantries(g, L, W) {
  if (L.theme === 7 && L.slams) hangers(g, L, W);
  if (L.theme !== 6 || !L.slams) return;
  const rail = Math.round(railOf(L) * TILE);
  const inTunnel = (x) => (L.tunnels || []).some((t) => x > t.x && x < t.x + t.w);
  const list = L.slams.filter((s) => !inTunnel(s.x + s.w / 2)).map((s) => ({ a: (s.x - 1.5) * TILE, b: (s.x + s.w + 1.5) * TILE, y: Math.round(s.y * TILE) - 22 })).sort((p, q) => p.a - q.a);
  for (let i = 1; i < list.length; i++) if (list[i].a - list[i - 1].b < 24) {
    const m = (list[i].a + list[i - 1].b) / 2;
    list[i].a = m;
    list[i - 1].b = m;
    list[i].tied = 1;
  }
  const post = (x, y) => {
    outlineBox(g, x - 4, y, 9, rail - y + 2, "#5a5c86", INK);
    rect(g, "#8e90bc", x - 3, y + 1, 2, rail - y);
    for (let k = y + 14; k < rail; k += 12) rect(g, INK, x - 3, k, 7, 1);
  };
  const spots = [];
  list.forEach((s, i) => {
    const a = Math.round(s.a);
    const b = Math.round(s.b);
    spots.push([a, s.tied ? Math.min(s.y, list[i - 1].y) : s.y]);
    if (!list[i + 1] || !list[i + 1].tied) spots.push([b, s.y]);
  });
  for (const [x, y] of spots) post(x, y + 6);
  for (const s of list) {
    const a = Math.round(s.a) - 5;
    const w = Math.round(s.b) + 5 - a;
    outlineBox(g, a, s.y, w, 11, "#6a6c98", INK);
    rect(g, "#a8aad4", a + 1, s.y + 1, w - 2, 2);
    rect(g, "#45476c", a + 1, s.y + 8, w - 2, 2);
    for (let x = a + 4; x < a + w - 8; x += 8) for (let i = 0; i < 5; i++) rect(g, "#45476c", x + i, s.y + 3 + i, 2, 1);
  }
  for (const [x, y] of spots) wallLamp(g, x, y + 16);
}

const GLOOM = "#171b2e";
const DIM = [["#3f8f98", "#2a6474", "#6fc4c0"], ["#8c4c84", "#643a6c", "#c47cb4"], ["#98743c", "#6e5238", "#d0a860"]];
const pitchOf = (midi) => [71, 74, 76, 79, 82].filter((t) => t <= midi).length;

function sinking(from, reach, most) {
  return (col, y) => mix(col, GLOOM, Math.max(0, Math.min(most, (Math.floor((y - from) / 6) * 6) / reach)));
}

function shard(g, x, y, w, H, t, flip, gloom) {
  if (y > H - 4) return;
  const h = H - y;
  g.drawImage(inked(w + 2, h + 1, (q) => prism(q, 1, 1, w, h, t, flip, (col, k) => gloom(col, k + y))), x - 1, y - 1);
}

export function drawPits(g, L, W, H, themeAt) {
  if (L.theme !== 7) return;
  const top = new Array(W).fill(H);
  for (const s of L.solids) if (s.ground) for (let x = Math.max(0, Math.round(s.x * TILE)); x < Math.min(W, Math.round((s.x + s.w) * TILE)); x++) top[x] = Math.min(top[x], Math.round(s.y * TILE));
  for (let x = 0; x < W; x++) {
    if (top[x] < H) continue;
    let end = x;
    while (end < W && top[end] >= H) end++;
    const left = x ? top[x - 1] : H;
    const right = end < W ? top[end] : H;
    pit(g, x, end, left, right, H, themeAt(x / TILE) === 9);
    x = end;
  }
}

function pit(g, x0, x1, left, right, H, day) {
  const w = x1 - x0;
  const lip = Math.min(left, right);
  const deep = lip + 8;
  if (!day) {
    for (let y = deep; y < H; y++) for (let x = x0; x < x1; x++) {
      const t = Math.min(1, (y - deep) / 44) * (0.55 + 0.3 * Math.sin(x / 17 + 1) + 0.15 * Math.sin(x / 7));
      const b = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      if ((y - deep) / 18 < b) continue;
      rect(g, t * 1.5 - 0.55 > b ? "#2c5a68" : t * 1.6 > b ? "#223c50" : GLOOM, x, y, 1, 1);
    }
    const wall = (rim) => (rim < H ? Math.min(w * 0.24, 8 + (H - rim) / 7) : 0);
    let from = Math.ceil(x0 + wall(left)) + 7;
    const to = Math.floor(x1 - wall(right)) - 12;
    const tight = from > to;
    if (tight) from = Math.round((x0 + x1) / 2) - 3;
    for (let x = from, i = 0; x <= Math.max(from, to); i++) {
      const s = hash(x * 7 + 3);
      const t = DIM[s % 3];
      const y = lip + 20 + (s % 15);
      const gl = sinking(y - 6, 70, 0.8);
      for (const [r, a] of [[17, 0.1], [11, 0.14]]) {
        g.globalAlpha = a;
        disc(g, t[2], x + 3, y + 8, r);
      }
      g.globalAlpha = 1;
      if (!tight) {
        shard(g, x - 5, y + 11 + ((s >>> 4) % 6), 4, H, t, 1, gl);
        shard(g, x + 6, y + 7 + ((s >>> 7) % 7), 5, H, t, 0, gl);
      }
      shard(g, x, y, 6, H, t, i % 2, gl);
      x += 24 + ((s >>> 10) % 20);
    }
  }
  const tones = day ? ["#7c4648", "#5e3444", "#a05c50"] : ["#4a3f48", "#332d3a", "#6a5a5e"];
  for (const [rim, side] of [[left, 1], [right, -1]]) {
    if (rim >= H) continue;
    for (let y = rim + 9; y < H; y++) {
      const k = y - rim - 9;
      const ledge = Math.floor(k / 11);
      const s = hash(ledge * 41 + x0 + side);
      const wide = Math.round(Math.min(w * 0.24, 3 + k / 7 + (s % 5) - ((k % 11) / 11) * 3));
      if (wide < 2) continue;
      const at = (d, n, col) => rect(g, col, side > 0 ? x0 + d : x1 - d - n, y, n, 1);
      at(0, wide, tones[1]);
      at(Math.max(0, wide - 4), Math.min(3, wide - 1), k % 11 < 2 ? tones[2] : tones[0]);
      at(wide - 1, 1, INK);
    }
  }
}

const spot = (s) => [Math.round(s.x * TILE), Math.round(s.y * TILE), Math.round(s.w * TILE)];

export function drawGems(g, L) {
  const gems = (L.steps || []).filter((s) => s.kind === "crystal").sort((a, b) => a.x - b.x);
  const land = L.solids.filter((q) => q.ground);
  const floorOf = (s) => {
    const on = (x) => Math.min(L.h, ...land.filter((q) => x >= q.x && x <= q.x + q.w && q.y > s.y).map((q) => q.y));
    return Math.round(Math.max(on(s.x), on(s.x + s.w)) * TILE);
  };
  for (const s of gems) {
    const [x, y, w] = spot(s);
    for (const [r, a] of [[20, 0.07], [13, 0.1]]) {
      g.globalAlpha = a;
      disc(g, PITCH[pitchOf(s.midi)][0], x + w / 2, y + 10, r);
    }
    g.globalAlpha = 1;
  }
  gems.forEach((s, i) => {
    const [x, y, w] = spot(s);
    const H = floorOf(s);
    const t = PITCH[pitchOf(s.midi)].map((c) => mix(c, GLOOM, 0.22));
    const gl = sinking(y + 14, 95, 0.8);
    const k = hash(i * 53 + x);
    shard(g, x - 4, y + 9 + (k % 13), 6, H, t, 1, gl);
    shard(g, x + w - 2, y + 15 + ((k >>> 4) % 17), 6, H, t, 0, gl);
  });
  gems.forEach((s) => {
    const [x, y, w] = spot(s);
    const H = floorOf(s);
    const c = pitchOf(s.midi);
    const n = Math.max(1, Math.round(w / 10));
    for (let i = 0; i < n; i++) {
      const a = Math.round((i * w) / n);
      const m = Math.round(((i + 1) * w) / n) - a;
      shard(g, x + a + 1, y + 1, m - 2, H, PITCH[c], (c + i) % 2, sinking(y + 18, 95, 0.8));
    }
    const k = hash(x * 11 + y);
    const t = PITCH[c].map((q) => mix(q, GLOOM, 0.1));
    shard(g, x + (k % 2 ? -3 : w - 3), y + 30 + ((k >>> 5) % 14), 6, H, t, k % 2, sinking(y + 18, 95, 0.8));
  });
}

export function drawWells(g, L, themeAt) {
  for (const d of L.drums || []) {
    const on = (x) => L.solids.some((s) => s.ground && Math.abs(s.y - d.y - 0.5) < 0.1 && s.x <= x && s.x + s.w >= x);
    if (!on(d.x + 0.1) || !on(d.x + d.w / 2) || !on(d.x + d.w - 0.1)) continue;
    if ((L.cars || []).length) continue;
    const day = themeAt(d.x) === 9;
    const x = Math.round(d.x * TILE) - 2;
    const y = Math.round(d.y * TILE) + 4;
    const w = Math.round(d.w * TILE) + 4;
    const h = Math.round(d.w * 5) + 3;
    rect(g, INK, x, y, w, h);
    rect(g, day ? "#5e3444" : "#332d3a", x + 1, y, w - 2, h - 1);
    rect(g, day ? "#7c4648" : "#4a3f48", x + 1, y + 6, w - 2, h - 7);
    rect(g, "#a8683c", x + 1, y + h - 3, w - 2, 2);
    rect(g, "#d8985c", x + 1, y + h - 3, w - 2, 1);
  }
}

export function drawKeyEnds(g, L) {
  for (const s of L.steps || []) {
    if (s.kind !== "key") continue;
    const [x, y, w] = spot(s);
    const land = L.solids.find((q) => q.ground && Math.abs(q.y - s.y) < 0.1 && q.x > s.x - 0.6 && q.x < s.x + s.w);
    if (!land) continue;
    const a = Math.round(land.x * TILE) - 1;
    const b = x + w + 3;
    rect(g, INK, a, y - 1, b - a + 1, 32);
    casing(g, a, b, y);
  }
}

function casing(g, a, b, y) {
  const wood = ["#a85c3c", "#74382e", "#d88c58"];
  rect(g, wood[0], a, y + 8, b - a, 22);
  rect(g, "#8c2f45", a, y + 9, b - a, 3);
  rect(g, wood[2], a, y + 13, b - a, 1);
  rect(g, wood[1], a, y + 24, b - a, 2);
  rect(g, "#ffc53d", a, y + 27, b - a, 2);
  rect(g, "#fff0a0", a, y + 27, b - a, 1);
}

export function drawKeys(g, L, H) {
  const steps = [...(L.steps || [])].sort((a, b) => a.x - b.x);
  const onCar = (s) => (L.cars || []).some((c) => s.x + s.w > c.x && s.x < c.x + c.w + 0.6 && c.y - s.y < 2);
  const keys = steps.filter((s) => s.kind === "key" && !onCar(s));
  for (let i = 0; i < keys.length; ) {
    let j = i + 1;
    while (j < keys.length && keys[j].x - keys[j - 1].x < 3) j++;
    pianoFrame(g, keys.slice(i, j).map(spot), H);
    i = j;
  }
}

function pianoFrame(g, keys, H) {
  const wood = ["#a85c3c", "#74382e", "#d88c58"];
  const cells = keys.map(([x, y, w], i) => {
    const a = i ? Math.round((keys[i - 1][0] + keys[i - 1][2] + x) / 2) : x - 3;
    const b = i + 1 < keys.length ? Math.round((x + w + keys[i + 1][0]) / 2) : x + w + 3;
    return [a, b, y];
  });
  const leg = ([a, b, y]) => {
    const m = Math.round((a + b) / 2);
    const gl = sinking(y + 40, 110, 0.45);
    for (let q = y + 24; q < H; q++) {
      const ring = (q - y) % 26 < 4;
      const r = ring ? 5 : 3;
      rect(g, INK, m - r, q, r * 2 + 1, 1);
      rect(g, gl(ring ? "#ffc53d" : wood[0], q), m - r + 1, q, r * 2 - 1, 1);
      rect(g, gl(ring ? "#fff0a0" : wood[2], q), m - r + 1, q, 1, 1);
      rect(g, gl(ring ? "#c4831f" : wood[1], q), m + r - 1, q, 1, 1);
    }
  };
  const legs = [cells[0], cells[Math.floor(cells.length / 2)], cells[cells.length - 1]];
  legs.forEach(leg);
  for (const [a, b, y] of cells) rect(g, INK, a - 1, y + 7, b - a + 2, 24);
  for (const [a, b, y] of cells) casing(g, a, b, y);
  for (let i = 0; i + 1 < keys.length; i++) {
    const a = keys[i][0] + keys[i][2];
    const b = keys[i + 1][0];
    const y = Math.max(keys[i][1], keys[i + 1][1]) + 1;
    if (i % 7 === 2) continue;
    rect(g, INK, a - 1, y, b - a + 2, 11);
    rect(g, "#4c547e", a, y + 1, 1, 7);
  }
}
