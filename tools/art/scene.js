import { TILE, INK, BAYER, canvas, rect, blob, hash, hex, disc, wedge, line, inked, shard, gear } from "./core.js";
import { THEMES, lookOf, showOf } from "./themes.js";
import { GLOWING, HANGING, decoArt, ownScenery } from "./scenery.js";
import { beltArt } from "./mechanics.js";
import { drawBed, drawCars, drawStands, insideCar } from "./train.js";
import { drawCeiling, drawGantries, drawGems, drawKeyEnds, drawKeys, drawPits, drawPortals, drawTunnels, drawWells } from "./cave.js";
import { valleyFar, valleyMid } from "./valley.js";
import { fairFar, fairMid } from "./fair.js";
import { expressFar, expressMid, drillFar, drillMid, dawnFar, dawnMid, sunriseFar, sunriseMid, glowworms } from "./worlds.js";

const EMPTY = 0;
const EARTH = 1;
const PLANK = 2;
const STONE = 3;
const ICE = 4;
const IRON = 5;

const ICES = ["#ffffff", "#c9eefc", "#93d2f2", "#5fa8dc"];

function kindOf(s) {
  if (s.belt) return IRON;
  if (s.ice) return ICE;
  return s.plank ? PLANK : s.pillar ? STONE : EARTH;
}

export const moving = (s) => s.team !== undefined || s.flip !== undefined || s.beat !== undefined || s.wall !== undefined;

export function groundTheme(L) {
  const spots = (L.backs || []).map((b) => {
    const t = (L.tunnels || []).find((q) => b.x > q.x && b.x < q.x + q.w);
    return { x: t ? t.x + t.w : b.x, theme: b.theme };
  }).sort((a, b) => a.x - b.x);
  return (x) => spots.reduce((t, b) => (x >= b.x ? b.theme : t), L.theme);
}

const cutOut = (list, x0, x1, keep) => list.flatMap((s) => {
  const parts = keep ? [[Math.max(s.x, x0), Math.min(s.x + s.w, x1)]] : [[s.x, Math.min(s.x + s.w, x0)], [Math.max(s.x, x1), s.x + s.w]];
  return parts.filter(([a, b]) => b - a > 0.01).map(([a, b]) => ({ ...s, x: a, w: b - a }));
});

export function levelLayer(L) {
  const turned = L.mirrors || [];
  if (!turned.length) return paintLevel(L);
  let solids = L.solids;
  let spikes = L.spikes;
  let deco = L.deco;
  for (const m of turned) {
    solids = cutOut(solids, m.x0, m.x1, false);
    spikes = cutOut(spikes, m.x0, m.x1, false);
    deco = deco.filter((d) => d.x < m.x0 || d.x >= m.x1);
  }
  const c = paintLevel({ ...L, solids, spikes, deco });
  const g = c.getContext("2d");
  for (const m of turned) {
    const h = Math.max(L.h, Math.ceil(m.y * 2));
    const own = cutOut(L.solids, m.x0, m.x1, true).map((s) => (s.y + s.h >= L.h - 0.01 ? { ...s, h: h - s.y } : s));
    const part = paintLevel({ ...L, h, solids: own, spikes: cutOut(L.spikes, m.x0, m.x1, true), deco: L.deco.filter((d) => d.x >= m.x0 && d.x < m.x1) }, true);
    const x = Math.round(m.x0 * TILE);
    const w = Math.round(m.x1 * TILE) - x;
    g.save();
    g.translate(0, Math.round(m.y * 2 * TILE));
    g.scale(1, -1);
    g.drawImage(part, x, 0, w, part.height, x, 0, w, part.height);
    g.restore();
  }
  return c;
}

function paintLevel(L, upsideDown = false) {
  const theme = L.theme;
  const show = showOf(theme) || {};
  const picture = upsideDown ? {} : show;
  const T = THEMES[theme];
  const W = Math.ceil(L.w * TILE);
  const H = Math.ceil(L.h * TILE);
  const type = new Uint8Array(W * H);
  const fill = (s, kind) => {
    const x0 = Math.max(0, Math.round(s.x * TILE));
    const x1 = Math.min(W, Math.round((s.x + s.w) * TILE));
    const y0 = Math.max(0, Math.round(s.y * TILE));
    const y1 = Math.min(H, Math.round((s.y + s.h) * TILE));
    for (let y = y0; y < y1; y++) type.fill(kind, y * W + x0, y * W + x1);
  };
  const sunk = (s) => L.water.some((w) => s.x >= w.x && s.x + s.w <= w.x + w.w && s.y > w.y + 1);
  const solids = L.solids.filter((s) => !moving(s) && !sunk(s) && !insideCar(L, s) && !(picture.hides && picture.hides(L, s)));
  const themeAt = groundTheme(L);
  for (const s of solids) fill(s, kindOf(s));
  const c = canvas(W, H);
  const g = c.getContext("2d");
  const floor = new Int32Array(W).fill(H);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (type[y * W + x] === EARTH) {
    floor[x] = y;
    break;
  }
  const kit = { W, H, themeAt, floorAt: (x) => floor[Math.max(0, Math.min(W - 1, Math.round(x)))], solidAt: (x, y) => x >= 0 && y >= 0 && x < W && y < H && type[Math.floor(y) * W + Math.floor(x)] !== EMPTY };
  if (theme > 5 && theme < 12) {
    drawTunnels(g, L, W, H);
    drawPits(g, L, W, H, themeAt);
    drawCeiling(g, L, W);
    drawPortals(g, L, W, H, themeAt);
    drawGantries(g, L, W);
  }
  if (theme > 5 && L.cars && L.cars.length) drawBed(g, L, W, H, themeAt);
  if (picture.behind) picture.behind(g, L, kit);
  for (const d of L.deco) {
    const up = ownScenery(d.kind, theme)?.glow ?? GLOWING[d.kind];
    if (!up || (d.kind === "lamp" && theme === 0) || themeAt(d.x) === 9) continue;
    const gx = Math.round(d.x * TILE);
    const gy = Math.round(d.y * TILE) - up;
    for (const [r, a] of [[26, 0.07], [18, 0.08], [11, 0.1]]) {
      g.globalAlpha = a;
      blob(g, T.glow, gx, gy, r, r);
    }
    g.globalAlpha = 1;
  }
  for (const d of L.deco) {
    const own = ownScenery(d.kind, theme);
    const art = decoArt(d.kind, own ? theme : themeAt(d.x));
    if (!art) continue;
    g.drawImage(art, Math.round(d.x * TILE - art.width / 2), Math.round(d.y * TILE - ((own ? own.hangs : HANGING[d.kind]) ? 1 : art.height)));
  }
  if (theme > 5) drawKeys(g, L, H);
  if (L.cars && L.cars.length) {
    drawStands(g, L);
    drawCars(g, L, themeAt);
  }
  if (picture.under) picture.under(g, L, kit);
  const img = g.getImageData(0, 0, W, H);
  const px = img.data;
  const ink = hex(INK);
  const paint = painter(theme);
  const backs = L.backs || [];
  const paints = new Map(backs.map((b) => [b.theme, painter(b.theme)]));
  const paintAt = Array.from({ length: W }, (_, x) => paints.get(themeAt(x / TILE)) || paint);
  const depth = new Uint16Array(W * H);
  for (let x = 0; x < W; x++) {
    let d = 0;
    for (let y = 0; y < H; y++) {
      const i = y * W + x;
      d = type[i] === EMPTY ? 0 : type[i] === (y > 0 ? type[i - W] : EMPTY) ? d + 1 : 1;
      depth[i] = d;
    }
  }
  const at = (x, y) => (x < 0 || x >= W ? type[y * W + Math.max(0, Math.min(W - 1, x))] : y < 0 ? EMPTY : y >= H ? type[(H - 1) * W + x] : type[y * W + x]);
  const put = (i, col) => {
    px[i * 4] = col[0];
    px[i * 4 + 1] = col[1];
    px[i * 4 + 2] = col[2];
    px[i * 4 + 3] = 255;
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const k = type[i];
      if (k === EMPTY) continue;
      const edge = at(x - 1, y) !== k || at(x + 1, y) !== k || at(x, y - 1) !== k || (y + 1 < H && at(x, y + 1) !== k);
      if (edge) {
        put(i, ink);
        continue;
      }
      const near = at(x - 2, y) !== k || at(x + 2, y) !== k;
      const own = theme === 7 && k === EARTH && depth[i] > 9 ? Math.max(0, Math.min(W - 1, brickAt(x, y))) : x;
      put(i, paintAt[own](k, x, y, depth[i], near));
    }
  }
  g.putImageData(img, 0, 0);
  if (theme === 7) drawNuggets(g, L, type, W, H, themeAt);
  if (theme > 5) drawGems(g, L);
  trim(g, theme, type, W, H, themeAt);
  if (theme > 5) drawWells(g, L, themeAt);
  if (theme > 5) drawKeyEnds(g, L);
  if (picture.over) picture.over(g, L, kit);
  for (const s of solids) {
    if (!s.belt) continue;
    const x0 = Math.round(s.x * TILE);
    const y0 = Math.round(s.y * TILE);
    const n = Math.round(s.w);
    for (let k = 0; k < n; k++) g.drawImage(beltArt(s.belt < 0 ? 1 : 0, k === 0 ? "l" : k === n - 1 ? "r" : "m", 0), x0 + k * TILE, y0);
  }
  for (const s of solids) if (s.honey) g.drawImage(honeyArt(s), Math.round(s.x * TILE) - 1, Math.round(s.y * TILE) - 2);
  for (const s of L.spikes) {
    const x0 = Math.round(s.x * TILE);
    const y0 = Math.round(s.y * TILE);
    const w = Math.round(s.w * TILE);
    if (hangs(L, s)) {
      for (let i = 0; i + 4 <= w; i += 4) {
        rect(g, INK, x0 + i + 1, y0 + 4, 2, 1);
        rect(g, INK, x0 + i, y0, 4, 4);
        rect(g, T.spike[0], x0 + i + 1, y0, 2, 4);
        rect(g, T.spike[1], x0 + i + 1, y0 + 2, 1, 2);
        rect(g, T.spike[2], x0 + i + 2, y0, 1, 3);
      }
      continue;
    }
    for (let i = 0; i + 4 <= w; i += 4) {
      rect(g, INK, x0 + i + 1, y0 - 1, 2, 1);
      rect(g, INK, x0 + i, y0, 4, 4);
      rect(g, T.spike[0], x0 + i + 1, y0, 2, 4);
      rect(g, T.spike[1], x0 + i + 1, y0, 1, 2);
      rect(g, T.spike[2], x0 + i + 2, y0 + 1, 1, 3);
    }
  }
  return c;
}

function hangs(L, s) {
  const x = s.x + s.w / 2;
  const meets = (y, edge) => L.solids.some((q) => x > q.x && x < q.x + q.w && Math.abs(q.y + edge * q.h - y) < 0.01);
  return meets(s.y, 1) && !meets(s.y + s.h, 0);
}

function honeyArt(s) {
  const w = Math.round(s.w * TILE);
  return inked(w + 2, 18, (g) => {
    rect(g, "#ffb52e", 1, 2, w, 4);
    rect(g, "#e0861c", 1, 5, w, 1);
    for (let x = 2, i = Math.round(s.x) * 3; x < w - 4; i++) {
      const wide = 3 + (hash(i) % 3);
      const len = 3 + (hash(i * 7 + 1) % 7);
      rect(g, "#ffb52e", x, 5, wide, len);
      rect(g, "#ffb52e", x + 1, 5 + len, wide - 2, 1);
      rect(g, "#e0861c", x + wide - 1, 6, 1, len - 1);
      rect(g, "#fff0a0", x, 6, 1, Math.max(1, len - 3));
      x += wide + 3 + (hash(i * 5 + 2) % 6);
    }
    rect(g, "#ffd45a", 1, 2, w, 1);
    for (let x = 4; x < w - 6; x += 13) rect(g, "#fff6c8", x + (hash(x + s.x) % 4), 3, 4, 1);
  });
}

function earth(theme, x, y, d, side, h) {
  const own = showOf(theme);
  if (own && own.ground) return own.ground(x, y, d, side, h);
  const look = lookOf(theme);
  const T = THEMES[theme];
  const { top, soil, stone } = T;
  const fringe = 5 + (hash(x * 31) % 3);
  if (look === 7) {
    if (d === 1) return "#e8ecf4";
    if (d === 2) return "#98a2b6";
    if (d === 3) return INK;
    if (d < 7) return x % 12 < 7 ? (d === 4 ? "#c89058" : d === 5 ? "#a06c40" : "#6e4830") : d === 4 ? top[2] : top[3];
    if (d === 7) return INK;
    return boulder(theme, x, y);
  }
  if (look === 10) {
    const lip = 6 + Math.round(Math.sin(x / 4) * 1.1 + Math.sin(x / 9 + 1) * 1.7) + (hash((x >> 1) * 31) % 2);
    if (d <= 3) return top[0];
    if (d < lip - 1) return top[1];
    if (d < lip + 1) return top[2];
    if (d === lip + 1) return x % 3 === 0 ? top[2] : top[3];
    return slabs(theme, x, y);
  }
  if (look === 11) {
    if (d <= 2) return top[0];
    if (d === 3) return top[1];
    if (d === 4) return INK;
    const u = ((x % 14) + 14) % 14;
    const edge = u % 7 === 0 || u % 7 === 6;
    if (d < (edge ? 9 : 11)) return d === 5 ? (u < 7 ? "#b02c48" : "#e2c9a4") : u < 7 ? "#e8485c" : "#fff0d4";
    if (d === (edge ? 9 : 11)) return INK;
    if (d < 14) return soil[2];
    return crumbs(theme, x, y, side, h);
  }
  if (look === 9) {
    if (d <= 2) return top[0];
    if (d <= 4) return top[1];
    if (d < fringe) return top[2];
    if (d === fringe) return x % 3 === 0 ? top[3] : soil[2];
    return boulder(theme, x, y);
  }
  if (look === 3 || look === 8) {
    const lip = 6 + Math.round(Math.sin(x / 5) + Math.sin(x / 11 + 2)) + (hash(Math.floor(x / 2) * 31) % 2);
    if (d < lip - 2) return top[0];
    if (d < lip) return top[1];
    if (d === lip) return top[2];
    if (d === lip + 1) return x % 3 === 0 ? top[2] : soil[0];
    const band = (y + Math.round(Math.sin(x / 9) * 2) + (hash(Math.floor(x / 13) + Math.floor(y / 9) * 7) % 3)) % 9;
    if (band === 0 && hash(Math.floor(x / 7) * 13 + Math.floor(y / 9)) % 3) return soil[2];
  } else if (look === 4) {
    if (d === 1) return top[0];
    if (d <= 4) return d === 3 && x % 8 === 4 ? top[0] : top[1];
    if (d === 5) return top[2];
    if (d === 6) return INK;
    if (side) return soil[2];
    const row = Math.floor(y / 5);
    const bx = x + (row % 2) * 5;
    if (y % 5 === 0 || bx % 10 === 0) return soil[2];
    const b = hash(Math.floor(bx / 10) * 131 + row * 977);
    if (b % 11 === 0) return soil[2];
    if (y % 5 === 1) return b % 4 === 0 ? soil[3] : soil[0];
    return b % 4 === 0 ? soil[0] : soil[1];
  } else {
    if (d <= 2) return top[0];
    if (d <= 4) return top[1];
    if (d < fringe) return top[2];
    if (d === fringe) return x % 3 === 0 ? top[3] : soil[0];
  }
  const sx = Math.floor(x / 11);
  const sy = Math.floor(y / 9);
  const sh = hash(sx * 131 + sy * 977);
  if (sh % 5 === 0 && d > fringe + 4) {
    const cx = sx * 11 + 3 + (sh % 5);
    const cy = sy * 9 + 3 + ((sh >> 3) % 3);
    if (look === 5 || look === 7) {
      const dx = Math.abs(x - cx - 1);
      const dy = Math.abs(y - cy - 1);
      if (dx + dy < 2) return x <= cx && y <= cy + 1 ? "#ffffff" : x > cx + 1 ? stone[1] : stone[0];
    } else if (x >= cx && x < cx + 3 && y >= cy && y < cy + 2) return y === cy ? stone[0] : stone[1];
  }
  if (side) return soil[2];
  if (h % 23 === 0) return soil[3];
  if (h % 7 === 0) return soil[2];
  return d < fringe + 3 ? soil[0] : soil[1];
}

const NUGGETS = [["#ddfff8", "#6fe8dc", "#2f9ca4"], ["#ffe0f4", "#f58ad0", "#a8488e"], ["#fff6c8", "#ffc85a", "#c07a30"]];
const NUGGET = ["..k..", ".kak.", "kabck", "kabck", "kabck", ".kbk.", "..k.."];

function brickAt(x, y) {
  const yy = y + Math.round(Math.sin(x / 13) * 2.4 + Math.sin(x / 5 + 1));
  const row = Math.floor(yy / 13);
  const u = x + row * 9 + Math.round(Math.sin(y / 5 + row) * 1.3);
  return x - (((u % 21) + 21) % 21) + 10;
}

function drawNuggets(g, L, type, W, H, themeAt) {
  const gems = (L.steps || []).filter((s) => s.kind === "crystal");
  const wells = L.drums || [];
  for (let row = 0; row * 13 < H + 13; row++) for (let cell = -2; cell * 21 < W + row * 9 + 21; cell++) {
    const s = hash(cell * 57 + row * 313);
    if (s % 6) continue;
    const x = cell * 21 + 8 - row * 9;
    const y = row * 13 + 3 - Math.round(Math.sin((x + 2) / 13) * 2.4 + Math.sin((x + 2) / 5 + 1));
    if (x < 3 || x > W - 9 || y < 12 || y > H - 9 || themeAt((x - 3) / TILE) !== 7 || themeAt((x + 8) / TILE) !== 7) continue;
    let whole = true;
    for (let v = y - 10; v < y + 9 && whole; v++) for (let u = x - 3; u < x + 8; u++) if (type[v * W + u] !== EARTH) whole = false;
    if (!whole || gems.some((q) => x + 6 > q.x * TILE - 6 && x < (q.x + q.w) * TILE + 6 && y > q.y * TILE)) continue;
    if (wells.some((q) => x + 6 > q.x * TILE - 3 && x < (q.x + q.w) * TILE + 3 && Math.abs(y - q.y * TILE) < 26)) continue;
    const tones = NUGGETS[(s >>> 5) % 3];
    NUGGET.forEach((line, v) => [...line].forEach((ch, u) => ch !== "." && rect(g, ch === "k" ? INK : tones["abc".indexOf(ch)], x + u, y + v, 1, 1)));
  }
}

function boulder(theme, x, y) {
  const { soil } = THEMES[theme];
  const yy = y + Math.round(Math.sin(x / 13) * 2.4 + Math.sin(x / 5 + 1));
  const row = Math.floor(yy / 13);
  const u = x + row * 9 + Math.round(Math.sin(y / 5 + row) * 1.3);
  const cell = Math.floor(u / 21);
  const s = hash(cell * 57 + row * 313);
  const a = ((yy % 13) + 13) % 13;
  const b = ((u % 21) + 21) % 21;
  const round = (a < 2 || a > 11) && (b < 2 || b > 19);
  if (a === 0 || b === 0 || round) return soil[2];
  if (a === 1 || (a === 2 && b < 9)) return soil[3];
  if (a === 12 || b === 20) return soil[2];
  if (a > 9 || b > 17) return soil[1];
  return s % 4 === 0 ? soil[1] : soil[0];
}

const CARVED = [
  ["..###..", ".#...#.", "#..##.#", "#.#..#.", "#.####.", ".#....#", "..####."],
  [".#...#.", "#.#.#.#", ".......", ".#####.", "#######", "#######", ".##.##."],
  ["#######", "#.....#", "#.#.#.#", "#.....#", "#.###.#", "#.....#", "#######"],
  ["..#....", ".#.#..#", "#...##.", ".......", "..#....", ".#.#..#", "#...##."],
];

function slabs(theme, x, y) {
  const { soil, top } = THEMES[theme];
  const row = Math.floor(y / 13);
  const u = x + (row % 2) * 11 + (hash(row) % 5);
  const cell = Math.floor(u / 22);
  const s = hash(cell * 57 + row * 313);
  const a = y - row * 13;
  const b = u - cell * 22;
  if (a === 0 || b === 0) return s % 8 === 1 && a === 0 && b > 2 && b < 15 ? top[3] : soil[2];
  if (s % 8 === 1 && b > 3 && b < 14 && a < 3 + (hash(u) % 3)) return a < 2 ? top[2] : top[3];
  if (a === 1 || b === 1) return soil[3];
  if (a === 12 || b === 21) return soil[1];
  if (s % 11 === 0 && a > 2 && a < 10 && b > 7 && b < 15 && CARVED[(s >>> 4) % 4][a - 3][b - 8] === "#") return soil[2];
  if (s % 13 === 2 && (a === 5 && b > 13 || a === 6 && b === 13 || a === 7 && b > 9 && b < 13)) return soil[2];
  return s % 3 === 0 ? soil[1] : soil[0];
}

const BITS = [["#ffd980", "#d99440"], ["#ff8a90", "#c84860"], ["#8fe0e0", "#3f9cae"]];

function crumbs(theme, x, y, side, h) {
  const { soil } = THEMES[theme];
  const sx = Math.floor(x / 17);
  const sy = Math.floor(y / 11);
  const s = hash(sx * 131 + sy * 977);
  if (s % 4 === 0) {
    const dx = x - sx * 17 - 3 - (s % 7);
    const dy = y - sy * 11 - 3 - ((s >>> 3) % 4);
    const col = BITS[(s >>> 5) % 3];
    if (s % 8 === 0 ? dx >= 0 && dx < 4 && dy >= 0 && dy < 2 : dx >= 0 && dx < 2 && dy >= 0 && dy < 3) return dy ? col[1] : col[0];
  }
  if (side) return soil[2];
  if (h % 41 === 0) return soil[0];
  if (h % 19 === 0) return soil[2];
  return soil[1];
}

function board(theme, x, y, d) {
  const own = showOf(theme);
  if (own && own.plank) return own.plank(x, y, d);
  const look = lookOf(theme);
  const p = THEMES[theme].plank;
  if (look === 10) {
    const k = x % 18;
    if (x % 36 > 30) return d <= 2 ? "#f0c07c" : x % 2 ? "#a06434" : "#cf9450";
    if (d === 5) return p[2];
    if (k === 0) return p[2];
    if (k === 1) return p[0];
    return d <= 2 || d === 6 ? p[0] : p[1];
  }
  if (look === 11) {
    if (d <= 2) return p[0];
    if (d === 3) return "#d99440";
    if (d === 5 && x % 8 > 2 && x % 8 < 5) return "#fff2a8";
    if (d === 6 && x % 8 > 2 && x % 8 < 5) return "#ffc85a";
    return d >= 7 ? p[2] : p[1];
  }
  if (look === 3) {
    if (d <= 1 || (d === 2 && hash(x >> 1) % 3)) return d === 1 ? "#ffffff" : "#e3f0fb";
    return d >= 6 ? p[2] : d === 4 ? p[1] : x % 12 === 0 ? p[2] : p[0];
  }
  if (look === 4) {
    if (d === 1) return p[0];
    if (d >= 6) return p[2];
    const k = x % 10;
    if (d === 2 || k === d + 1 || k === 9 - d || k === 0) return p[1];
    return p[2];
  }
  return d <= 1 ? p[0] : x % 12 === 0 ? p[2] : d >= 6 ? p[2] : p[1];
}

function column(theme, x, y, side) {
  const own = showOf(theme);
  if (own && own.pillar) return own.pillar(x, y, side);
  const look = lookOf(theme);
  const { stone, soil } = THEMES[theme];
  if (look === 4) {
    if (y % 16 < 2) return y % 16 ? "#454d62" : "#cfd6e2";
    if (y % 16 === 9 && x % 4 === 1) return "#cfd6e2";
    return side ? "#454d62" : stone[1];
  }
  if (look === 10) {
    const a = y % 18;
    if (a === 0) return soil[2];
    if (a === 1) return "#dcd6b0";
    if (a < 5) return a === 4 ? soil[2] : side ? stone[1] : stone[0];
    if (hash((x >> 2) * 7 + Math.floor(y / 18) * 31) % 5 === 0 && a < 8 + (hash(x) % 4)) return a < 7 ? "#62a83a" : "#3a7a38";
    return side || x % 4 === 0 ? stone[1] : stone[0];
  }
  if (look === 11) {
    const red = (((x + y) % 12) + 12) % 12 < 6;
    return red ? (side ? "#b02c48" : "#e8485c") : side ? "#d8b890" : "#fff0d4";
  }
  const row = Math.floor(y / 4);
  const brick = (x + (row % 2) * 4) % 8 === 0 || y % 4 === 0;
  if (look === 5) return brick || side ? soil[2] : hash(row * 7 + Math.floor((x + (row % 2) * 4) / 8)) % 6 ? soil[3] : stone[0];
  return brick || side ? stone[1] : stone[0];
}

function ice(theme, x, y, d, side, h) {
  if (d > 9) return earth(theme, x, y, d, side, h);
  if (d === 9) return ICES[3];
  if (d === 1) return ICES[0];
  const k = (((x + d) % 22) + 22) % 22;
  if (d < 7 && (k < 3 || k === 5)) return ICES[0];
  return d <= 3 ? ICES[1] : d <= 6 ? ICES[2] : (x + d) % 3 ? ICES[2] : ICES[3];
}

function painter(theme) {
  const cache = new Map();
  const rgb = (c) => {
    let v = cache.get(c);
    if (!v) {
      v = hex(c);
      cache.set(c, v);
    }
    return v;
  };
  return (k, x, y, d, side) => {
    const h = hash((x & 127) * 7919 + (y & 63) * 104729);
    if (k === PLANK) return rgb(board(theme, x, y, d));
    if (k === STONE) return rgb(column(theme, x, y, side));
    if (k === ICE) return rgb(ice(theme, x, y, d, side, h));
    if (k === IRON) {
      if (d > 20) return rgb(earth(theme, x, y, d, side, h));
      if (d === 20) return rgb(INK);
      if (d === 19 || d === 9 || side) return rgb("#6a748b");
      return rgb((x + d) % 10 === 4 || (x - d + 1200) % 10 === 4 ? "#6a748b" : "#3a4056");
    }
    return rgb(earth(theme, x, y, d, side, h));
  };
}

function trim(g, own, type, W, H, themeAt) {
  for (let x = 1; x < W - 1; x++) {
    const theme = themeAt(x / TILE);
    const T = THEMES[theme];
    const look = lookOf(theme);
    const grass = showOf(theme)?.grass;
    for (let y = 1; y < H; y++) {
      const i = y * W + x;
      const k = type[i];
      if (k === EMPTY) continue;
      const hsh = hash(x * 4513 + y);
      if (type[i - W] === EMPTY && k === EARTH && grass !== undefined) {
        if (grass) grass(g, x, y, hsh);
      } else if (type[i - W] === EMPTY && k === EARTH) {
        if (look === 3 || look === 8) {
          if (hsh % 9 === 0) rect(g, "#ffffff", x, y - 1, 2 + (hsh % 3), 1);
        } else if (look !== 4 && look !== 6 && look !== 7 && look !== 11) {
          if (hsh % 3 === 0) {
            const hgt = 1 + (hsh % 3);
            rect(g, look === 1 ? T.top[2] : T.top[1], x, y - hgt, 1, hgt);
          }
        }
      }
      if (y + 1 >= H || type[i + W] !== EMPTY) continue;
      if (k === ICE || (look === 3 && k !== STONE)) {
        if (x % 4 !== 1 || type[i + W + 1] !== EMPTY || type[i + 1] === EMPTY) continue;
        const spot = hash((x >> 2) * 7 + y);
        if (spot % 7 > 1) continue;
        const len = 2 + (spot % 7) + (hsh % 2);
        rect(g, INK, x - 1, y + 1, 4, len - 1);
        rect(g, INK, x, y + len, 2, 2);
        rect(g, ICES[1], x, y + 1, 2, len - 1);
        rect(g, ICES[0], x, y + 1, 1, len);
      } else if (look === 10 && k !== STONE && type[i + 1] === k && type[i - 1] === k) {
        const spot = hash((x >> 1) * 13 + y);
        if (spot % 5 > 1) continue;
        const len = 2 + (spot % 6);
        rect(g, x % 2 ? T.top[3] : T.top[2], x, y + 1, 1, len - (x % 2));
      } else if (look === 5 && k === EARTH && type[i + 1] !== EMPTY && type[i - 1] !== EMPTY) {
        const wave = Math.max(0, Math.round(Math.sin(x / 3.2) * 2 + Math.sin(x / 7 + 1) * 2 + 1));
        rect(g, T.soil[2], x, y, 1, wave + 1);
        rect(g, INK, x, y + wave + 1, 1, 1);
      }
    }
  }
}

export function waterStrip(frame, theme) {
  const [deep, light, foam] = THEMES[theme].water;
  const c = canvas(32, 4);
  const g = c.getContext("2d");
  rect(g, deep, 0, 1, 32, 3);
  for (let x = 0; x < 32; x++) {
    const y = Math.round(1 + Math.sin(((x + frame * 4) / 32) * Math.PI * 2) * 1);
    rect(g, light, x, y, 1, 1);
    if ((x + frame * 4) % 16 < 3) rect(g, foam, x, y, 1, 1);
  }
  return c;
}

export function sunParts(theme) {
  const own = showOf(theme);
  if (own && own.sun) return own.sun();
  const look = lookOf(theme);
  const T = THEMES[theme];
  const r = T.sunR;
  const R = r + 9 + (T.ring ? 8 : 0);
  const part = (fn) => {
    const c = canvas(R * 2 + 1, R * 2 + 1);
    if (look === 7) return c;
    fn(c.getContext("2d"), R);
    return c;
  };
  return [
    part((g, o) => blob(g, T.sun, o, o, r + 8, r + 8)),
    part((g, o) => blob(g, T.sun, o, o, r + 4, r + 4)),
    part((g, o) => {
      const ring = (front) => {
        for (let y = -10; y <= 10; y++) {
          for (let x = -R; x <= R; x++) {
            const v = y + x * 0.22;
            const d = Math.hypot(x / (r + 11), v / 5.4);
            if (d > 1 || d < 0.7 || (front ? v < 0 : v >= 0)) continue;
            rect(g, d > 0.9 ? "#7ff0dc" : d > 0.83 ? "#5a49a8" : "#e6c4ff", o + x, o + y, 1, 1);
          }
        }
      };
      if (T.ring) ring(false);
      blob(g, T.sunEdge, o, o, r, r);
      blob(g, T.sun, o - 1, o - 1, r - 2, r - 2);
      if (look === 6) {
        for (const [x, y, k] of [[8, -7, 5], [-9, 9, 4], [10, 10, 3], [-12, -8, 2], [0, 15, 2]]) blob(g, T.sunEdge, o + x, o + y, k, k);
        blob(g, "#fffdf0", o - 6, o - 11, 5, 3);
      }
      if (look === 2) {
        blob(g, T.sunEdge, o + 4, o - 3, 3, 3);
        blob(g, T.sunEdge, o - 5, o + 4, 2, 2);
      }
      if (T.ring) {
        for (const [y, w, x] of [[-8, 11, -6], [-7, 14, -9], [-2, 16, -3], [5, 13, -11], [9, 8, -4]]) rect(g, T.sunEdge, o + x, o + y, w, 1);
        rect(g, "#fff0d0", o - 8, o - 5, 4, 1);
        rect(g, "#fff0d0", o - 9, o - 4, 2, 3);
        ring(true);
      }
      if (look === 4) for (const [y, x, w] of [[5, -14, 24], [9, -10, 24], [13, -9, 14]]) rect(g, T.sunEdge, o + x, o + y, w, 1);
    }),
  ];
}

export function blendArt(theme, i, zone) {
  const bands = THEMES[theme].sky;
  const h = zone * 2;
  const c = canvas(4, h);
  const g = c.getContext("2d");
  rect(g, bands[i - 1], 0, 0, 4, h);
  g.fillStyle = bands[i];
  for (let y = 0; y < h; y++) for (let x = 0; x < 4; x++) if (BAYER[(y % 4) * 4 + x] < ((y + 0.5) / h) * 16) g.fillRect(x, y, 1, 1);
  return c;
}

export function planetArt(i) {
  if (i === 0) return inked(15, 15, (g) => {
    disc(g, "#40adac", 7.5, 7.5, 6);
    disc(g, "#7ff0dc", 6.5, 6.5, 4.6);
    rect(g, "#40adac", 5, 7, 3, 2);
    rect(g, "#e0fff6", 4, 4, 2, 1);
  }, "#241858");
  return inked(10, 10, (g) => {
    disc(g, "#c866a6", 5, 5, 3.6);
    disc(g, "#ff9ed2", 4.4, 4.4, 2.6);
  }, "#241858");
}

export function skyArt(theme, w, h) {
  const T = THEMES[theme];
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const step = Math.ceil(h / T.sky.length);
  const zone = Math.min(4, Math.floor(step / 2));
  T.sky.forEach((col, i) => rect(g, col, 0, i * step, w, step + 1));
  for (let i = 1; i < T.sky.length; i++) {
    const tile = blendArt(theme, i, zone);
    for (let x = 0; x < w; x += 4) g.drawImage(tile, x, i * step - zone);
  }
  if (T.stars) {
    for (let i = 0; i < Math.floor((w * h) / 900); i++) {
      const x = hash(i * 3) % w;
      const y = hash(i * 3 + 1) % Math.round(h * 0.7);
      rect(g, i % 5 ? "#c9d2ff" : "#ffffff", x, y, 1, 1);
      if (i % 11 === 0) {
        rect(g, "#ffffff", x - 1, y, 3, 1);
        rect(g, "#ffffff", x, y - 1, 1, 3);
      }
    }
  }
  const sx = Math.round(w * 0.78);
  const sy = Math.round(Math.min(h * 0.28, 60)) + Math.round(h * T.sunDrop);
  sunParts(theme).forEach((p, i) => {
    g.globalAlpha = [0.22, 0.35, 1][i];
    g.drawImage(p, sx - (p.width >> 1), sy - (p.height >> 1));
  });
  g.globalAlpha = 1;
  if (theme === 5) {
    g.drawImage(planetArt(0), Math.round(w * 0.14), Math.round(h * 0.12));
    g.drawImage(planetArt(1), Math.round(w * 0.47), Math.round(h * 0.07));
  }
  return c;
}

const CLOUDS = [
  [[10, 12, 8, 5], [21, 9, 10, 8], [35, 11, 10, 6], [47, 13, 7, 4]],
  [[9, 13, 7, 4], [20, 11, 9, 6], [33, 9, 11, 8], [45, 12, 9, 5]],
  [[14, 13, 9, 4], [27, 9.5, 12, 7.5], [41, 13, 9, 4]],
  [[10, 13, 8, 4], [19, 10, 8, 7], [31, 11, 8, 6], [40, 8.5, 9, 8.5], [48, 13, 6, 4]],
];

export function ridge(W, lobes, floor, round) {
  const top = new Array(W).fill(floor);
  for (const [cx, cy, rx, ry] of lobes) {
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const y = cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
      const i = ((x % W) + W) % W;
      top[i] = Math.min(top[i], y);
    }
  }
  const arc = (k) => Math.sqrt(round * round - k * k);
  const sweep = (from, sign, pick) => from.map((_, x) => {
    let v = sign < 0 ? Infinity : -Infinity;
    for (let k = -round; k <= round; k++) v = pick(v, from[(((x + k) % W) + W) % W] + sign * arc(k));
    return v;
  });
  return sweep(sweep(top, -1, Math.min), 1, Math.max).map((y) => Math.round(y));
}

export function fillRidge(g, color, tops, H) {
  tops.forEach((y, x) => rect(g, color, x, y, 1, H - y));
}

function windmill(g, cx, cy) {
  wedge(g, "#86bab4", cx, cy, 8, 15, 46);
  wedge(g, "#c6e2dc", cx - 1, cy, 5, 9, 46);
  wedge(g, "#6fa5a4", cx, cy - 6, 2, 12, 6);
  rect(g, "#6fa5a4", cx - 1, cy + 14, 2, 4);
  for (let y = -17; y <= 17; y++) {
    for (let x = -17; x <= 17; x++) {
      for (let k = 0; k < 4; k++) {
        const a = 0.6 + (k * Math.PI) / 2;
        const u = x * Math.cos(a) + y * Math.sin(a);
        const v = -x * Math.sin(a) + y * Math.cos(a);
        if (u >= 0 && u < 17 && Math.abs(v) < 0.8) rect(g, "#6fa5a4", cx + x, cy + y, 1, 1);
        else if (u > 4 && u < 17 && v > 0 && v < 4) rect(g, "#e4f3ef", cx + x, cy + y, 1, 1);
      }
    }
  }
  rect(g, "#5a9294", cx - 1, cy - 1, 2, 2);
}

export function cloudArt(theme, i) {
  const own = showOf(theme);
  if (own && own.cloud) return own.cloud(i);
  const look = lookOf(theme);
  const T = THEMES[theme];
  if (look === 4 && i === 3) return blimp();
  if (look === 7) return glowworms(i);
  const c = canvas(56, 20);
  const g = c.getContext("2d");
  const parts = CLOUDS[i % CLOUDS.length];
  const first = parts[0][0];
  const last = parts[parts.length - 1][0];
  for (const [x, y, rx, ry] of parts) disc(g, T.cloud, x, y + 1, rx, ry);
  rect(g, T.cloud, first, 13, last - first, 5);
  g.globalCompositeOperation = "source-atop";
  rect(g, T.cloudShade, 0, 16, 56, 4);
  return c;
}

function blimp() {
  return inked(56, 24, (g) => {
    disc(g, "#3b2a4b", 27, 9.5, 23, 8);
    disc(g, "#55406a", 26, 8, 20, 5.6);
    disc(g, "#7a6090", 20, 5.5, 9, 2);
    for (const [y, h] of [[2, 5], [12, 5]]) rect(g, "#b34f58", 45, y, 8, h);
    rect(g, "#b34f58", 48, 8, 6, 3);
    rect(g, "#fff4e2", 23, 6, 7, 5);
    rect(g, "#fff4e2", 24, 11, 5, 2);
    rect(g, INK, 24, 8, 2, 2);
    rect(g, INK, 27, 8, 2, 2);
    rect(g, "#7c4058", 18, 18, 17, 4);
    for (const x of [20, 24, 28, 32]) rect(g, "#ffd98a", x, 19, 2, 2);
  });
}

export function wrap(g, W, draw) {
  for (const dx of [0, -W, W]) {
    g.save();
    g.translate(dx, 0);
    draw(g);
    g.restore();
  }
}

export function hills(g, W, T, extra, between) {
  for (let layer = 0; layer < 2; layer++) {
    if (layer && between) between();
    const base = (layer ? 52 : 40) + extra;
    const lobes = [];
    for (let x = -60; x < W + 60; x += 64) {
      const r = 34 + (hash(x * 3 + layer) % 22);
      lobes.push([x + layer * 30, base + 30, r + 10, r - 6]);
    }
    fillRidge(g, layer ? T.far : T.farShade, ridge(W, lobes, base + 20, 26), 200);
  }
}

function meadowFar(g, W) {
  const T = THEMES[0];
  hills(g, W, T, 14, () => wrap(g, W, () => windmill(g, 332, 24)));
  wrap(g, W, () => {
    for (const [x, y, r] of [[40, 63, 4], [48, 65, 3], [150, 66, 4], [226, 62, 3], [233, 64, 4], [420, 62, 4], [428, 65, 3], [486, 66, 3]]) {
      rect(g, "#7fb3ab", x, y, 1, 7);
      blob(g, "#86bdb2", x, y, r, r);
      blob(g, "#98cabf", x - 1, y - 1, r - 2, r - 2);
    }
  });
}

function pierFar(g, W, H) {
  const T = THEMES[1];
  rect(g, T.far, 0, 54, W, H - 54);
  for (let i = 0; i < 90; i++) {
    const x = hash(i * 5) % W;
    rect(g, i % 3 ? "#7fc4e0" : "#b8ecff", x, 56 + (hash(i * 5 + 1) % 46), Math.min(W - x, 4 + (hash(i) % 10)), 1);
  }
  rect(g, "#9fd8ee", 0, 54, W, 1);
  const lx = 420;
  blob(g, "#b98f7a", lx + 4, 54, 24, 5);
  rect(g, T.far, lx - 30, 55, 70, 6);
  rect(g, "#e8dccb", lx, 26, 8, 25);
  rect(g, "#d9534f", lx, 32, 8, 4);
  rect(g, "#d9534f", lx, 42, 8, 4);
  rect(g, "#3a3a52", lx - 1, 21, 10, 5);
  rect(g, "#fff3b0", lx + 2, 22, 4, 3);
  rect(g, "#3a3a52", lx + 2, 19, 4, 2);
  for (const bx of [70, 330]) {
    rect(g, "#fff8ee", bx, 44, 1, 10);
    for (let k = 0; k < 8; k++) rect(g, "#fff8ee", bx - k, 45 + k, k, 1);
    rect(g, "#7a4b32", bx - 7, 54, 12, 2);
  }
  const wood = "#a8695a";
  rect(g, wood, 150, 49, 104, 3);
  rect(g, "#d98f74", 150, 49, 104, 1);
  for (let x = 154; x < 254; x += 9) rect(g, "#86505a", x, 52, 2, 6);
  const cx = 200;
  const cy = 25;
  const cars = ["#d9534f", "#fff8ee", "#ffd86b", "#3f8fb4"];
  line(g, wood, cx, cy, cx - 11, 49, 2);
  line(g, wood, cx, cy, cx + 10, 49, 2);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    rect(g, "#fff0dc", Math.round(cx + Math.cos(a) * 19), Math.round(cy + Math.sin(a) * 19), 2, 2);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(g, "#d9a48c", Math.round(cx - Math.cos(a) * 18), Math.round(cy - Math.sin(a) * 18), Math.round(cx + Math.cos(a) * 18), Math.round(cy + Math.sin(a) * 18), 1);
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    rect(g, cars[i % 4], Math.round(cx + Math.cos(a) * 19) - 1, Math.round(cy + Math.sin(a) * 19), 5, 4);
  }
  for (const [x, c] of [[159, 0], [173, 2], [228, 3], [242, 0]]) {
    rect(g, "#fff8ee", x, 42, 9, 7);
    wedge(g, cars[c], x + 4.5, 37, 1, 11, 5);
  }
}

function nightFar(g, W) {
  const T = THEMES[2];
  hills(g, W, T, 14, () => wrap(g, W, () => {
    const c = "#11153a";
    for (const [x, y] of [[96, 58], [470, 58]]) {
      rect(g, c, x, y - 16, 3, 30);
      line(g, c, x, y - 15, x - 2, y - 24, 2);
      line(g, c, x + 1, y - 12, x + 8, y - 20, 2);
      line(g, c, x + 1, y - 6, x - 7, y - 13, 2);
    }
    g.translate(0, -7);
    rect(g, c, 336, 36, 26, 50);
    wedge(g, c, 349, 26, 2, 32, 10);
    rect(g, c, 356, 20, 9, 60);
    wedge(g, c, 360.5, 10, 1, 13, 10);
    rect(g, c, 339, 24, 4, 8);
    rect(g, c, 326, 44, 12, 40);
    wedge(g, c, 332, 38, 2, 16, 6);
    for (const [x, y] of [[341, 42], [351, 42], [359, 25], [330, 49]]) {
      rect(g, "#ffcf6b", x, y, 4, 5);
      rect(g, c, x + 1, y, 1, 5);
    }
  }));
  for (let i = 0; i < 14; i++) rect(g, "#ffd98a", hash(i * 17) % W, 78 + (hash(i) % 20), 1, 1);
}

export function peak(g, cx, top, base, slope, tones, seed) {
  const h = base - top;
  let l = 0;
  let r = 0;
  let ridgeX = 0;
  for (let i = 0; i < h; i++) {
    l += slope * (0.6 + (hash(seed + Math.floor(i / 5)) % 9) / 10);
    r += slope * (0.6 + (hash(seed * 3 + Math.floor(i / 6)) % 9) / 10);
    ridgeX += [-1, 0, 1, 1, 0, -1, 0][hash(seed + Math.floor(i / 3) * 7) % 7] * 0.7;
    const y = top + i;
    const x0 = Math.round(cx - l);
    const x1 = Math.round(cx + r);
    const m = Math.max(x0, Math.min(x1, Math.round(cx + ridgeX)));
    rect(g, tones[1], x0, y, m - x0, 1);
    rect(g, tones[0], m, y, x1 - m, 1);
    for (let x = x0; x < x1; x++) {
      const cell = Math.floor((x - cx) / 8);
      const across = (x - cx) / 8 - cell;
      const tongue = (3 + (hash(seed + cell) % 6)) * (1 - Math.abs(across * 2 - 1));
      if (i < h * 0.42 + tongue) rect(g, x < m ? tones[3] : tones[2], x, y, 1, 1);
    }
  }
}

function peaksFar(g, W, H) {
  wrap(g, W, () => {
    for (const [x, t, s, k] of [[60, 28, 0.95, 3], [176, 18, 0.9, 8], [292, 32, 1, 12], [402, 22, 0.95, 17], [486, 40, 1, 23]]) peak(g, x, t, H, s, ["#b8bfea", "#a3aadd", "#f6e4f0", "#cdc9ec"], k);
  });
  wrap(g, W, () => {
    for (const [x, t, s, k] of [[114, 36, 0.8, 31], [240, 50, 1.05, 37], [350, 34, 0.85, 41], [452, 54, 1, 47], [16, 56, 1.1, 53]]) peak(g, x, t, H, s, ["#98a6dc", "#7f8dca", "#fff3f2", "#c2c9ef"], k);
  });
  for (let x = 0; x < W; x++) {
    const y = H - 20 + Math.round(Math.sin((x / W) * Math.PI * 8) * 3 + Math.sin((x / W) * Math.PI * 14 + 1) * 2);
    rect(g, "#b3bfe9", x, y, 1, H - y);
  }
}

export function firs(g, x, y, h, tones) {
  const n = 3;
  rect(g, tones[1], x - 1, y - 3, 2, 5);
  for (let i = 0; i < n; i++) {
    const t = y - h + Math.round((h * i * 0.27));
    const hh = Math.round(h * 0.42);
    const w = Math.round(h * (0.26 + i * 0.13));
    wedge(g, tones[0], x, t, 2, w, hh);
    for (let k = 0; k < hh; k++) {
      const ww = Math.round(2 + ((w - 2) * k) / (hh - 1));
      rect(g, tones[1], Math.round(x + ww / 2) - Math.max(1, Math.round(ww * 0.3)), t + k, Math.max(1, Math.round(ww * 0.3)), 1);
      if (k < hh * 0.55) rect(g, tones[2], Math.round(x - ww / 2), t + k, Math.max(1, Math.round(ww * 0.5)), 1);
    }
  }
}

function peaksMid(g, W, H) {
  const back = ["#8badd4", "#7c9dc8", "#d5e4f6"];
  const front = ["#5f88b2", "#50759e", "#eaf3fd"];
  wrap(g, W, () => {
    for (let x = 0; x < W; x += 24) {
      const k = hash(x * 5);
      firs(g, x + (k % 9), H - 22, 24 + (k % 12), back);
    }
  });
  for (let x = 0; x < W; x++) {
    const y = H - 24 + Math.round(Math.sin((x / W) * Math.PI * 6) * 3);
    rect(g, "#a9c3e4", x, y, 1, H - y);
  }
  wrap(g, W, () => {
    for (let x = 8; x < W; x += 32) {
      const k = hash(x * 11 + 3);
      if (k % 5 === 0) continue;
      firs(g, x + (k % 13), H - 9, 32 + (k % 17), front);
    }
  });
  for (let x = 0; x < W; x++) {
    const y = H - 11 + Math.round(Math.sin((x / W) * Math.PI * 8 + 1) * 2);
    rect(g, "#c4d6ee", x, y, 1, 2);
    rect(g, "#93b1d6", x, y + 2, 1, H - y);
  }
}

function worksFar(g, W, H) {
  const a = "#8a4a60";
  const b = "#5f3554";
  const smoke = ["#9c5a68", "#ad6a70"];
  const plume = (x, y, s) => {
    for (let i = 0; i < 6; i++) {
      blob(g, smoke[0], x + i * 6 + 2, y - i * 3 + (hash(s + i) % 3) + 1, 4 + i, 3 + (i >> 1));
      blob(g, smoke[1], x + i * 6, y - i * 3 + (hash(s + i) % 3) - 1, 3 + i, 2 + (i >> 1));
    }
  };
  wrap(g, W, () => {
    for (const [x, y, s] of [[96, 28, 3], [302, 22, 9], [470, 32, 5]]) plume(x, y, s);
    for (const [x, y, w] of [[0, 62, 40], [44, 54, 34], [128, 60, 44], [214, 50, 34], [262, 64, 36], [330, 56, 48], [420, 60, 34], [486, 54, 26]]) rect(g, a, x, y, w, H - y);
    for (const [x, y] of [[94, 30], [300, 24], [468, 34]]) {
      wedge(g, a, x, y, 8, 13, H - y);
      rect(g, "#a5566a", x - 4, y, 8, 3);
    }
    for (const x of [130, 141, 152]) for (let i = 0; i < 11; i++) rect(g, a, x + i, 60 - i, 1, i);
  });
  wrap(g, W, () => {
    gear(g, [b, b, "#6f4060"], 184, 70, 22, 12, 0, 4, 0.3);
    gear(g, [b, b, "#6f4060"], 392, 74, 17, 10, 0.3, 4, 0.3);
    for (const [x, y, w] of [[10, 74, 58], [76, 68, 38], [122, 78, 56], [196, 72, 50], [252, 80, 56], [316, 70, 40], [364, 80, 60], [432, 72, 56], [494, 80, 26]]) {
      rect(g, b, x, y, w, H - y);
      for (let k = x + 4; k < x + w - 4; k += 7) for (let q = y + 5; q < H - 14; q += 8) if (hash(k * 7 + q) % 3 === 0) rect(g, hash(k + q) % 4 ? "#e0894e" : "#ffd98a", k, q, 3, 4);
    }
    for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) rect(g, b, 254 + k * 13 + i, 80 - Math.round(i * 0.8), 1, 12);
    rect(g, b, 332, 48, 3, 24);
    disc(g, b, 333, 44, 11, 8);
    rect(g, "#6f4060", 324, 40, 12, 1);
    for (const x of [325, 341]) rect(g, b, x, 48, 2, 24);
  });
  rect(g, b, 0, H - 14, W, 14);
}

function worksMid(g, W, H) {
  const wall = "#33253f";
  const lit = "#43304c";
  const hi = "#54405c";
  wrap(g, W, () => {
    for (const [x, y, w] of [[0, 34, 62], [94, 26, 70], [196, 38, 60], [288, 28, 66]]) {
      rect(g, wall, x, y, w, H - y);
      rect(g, hi, x - 2, y, w + 4, 2);
      rect(g, lit, x - 2, y + 2, w + 4, 2);
      for (let q = y + 8; q < H; q += 6) for (let k = x + ((q / 6) % 2 ? 2 : 7); k < x + w - 5; k += 14) if (hash(k * 3 + q) % 3 === 0) rect(g, lit, k, q, 5, 2);
      for (let k = x + 8; k < x + w - 12; k += 18) {
        rect(g, "#241a30", k - 1, y + 11, 11, 15);
        rect(g, hash(k) % 3 ? "#c9713f" : "#5a3a4c", k, y + 12, 9, 13);
        rect(g, hash(k) % 3 ? "#f0a050" : "#6a4658", k, y + 12, 9, 5);
        rect(g, "#241a30", k + 4, y + 12, 1, 13);
        rect(g, "#241a30", k, y + 17, 9, 1);
      }
    }
    rect(g, lit, 62, 52, 32, 7);
    rect(g, hi, 62, 53, 32, 2);
    rect(g, lit, 164, 58, 32, 7);
    rect(g, hi, 164, 59, 32, 2);
    rect(g, lit, 354, 50, 30, 7);
    rect(g, hi, 354, 51, 30, 2);
    for (const [x, y] of [[70, 50], [172, 56], [364, 48]]) rect(g, hi, x, y, 4, 11);
    rect(g, wall, 262, 10, 4, H);
    rect(g, wall, 236, 10, 50, 4);
    rect(g, hi, 236, 10, 50, 1);
    line(g, wall, 264, 24, 278, 12, 2);
    rect(g, wall, 243, 14, 1, 10);
    disc(g, "#241a30", 243.5, 30, 6);
    rect(g, "#241a30", 241, 22, 5, 4);
    rect(g, "#6a5474", 240, 27, 2, 2);
    rect(g, wall, 120, 6, 9, 20);
    rect(g, hi, 118, 6, 13, 2);
    rect(g, wall, 318, 10, 8, 18);
    rect(g, hi, 316, 10, 12, 2);
  });
  rect(g, wall, 0, H - 16, W, 16);
  rect(g, hi, 0, H - 17, W, 1);
}

function isle(g, x, y, w, tones, seed, hump = 0.1) {
  for (let i = 0; i < w; i++) {
    const k = (i + 0.5) / w;
    const rim = Math.min(i, w - 1 - i);
    const d = Math.min(1 + rim, Math.round(Math.sin(k * Math.PI) ** 0.8 * w * 0.34 + (hash(seed + (i >> 1)) % 4) - 1));
    const up = Math.round(Math.sin(k * Math.PI) * w * hump + Math.sin(k * 9 + seed) * 1.4);
    rect(g, i > w * 0.62 ? tones[2] : tones[1], x + i, y + 1 - up, 1, Math.max(1, d) + up);
    rect(g, tones[0], x + i, y - up, 1, Math.min(1 + rim, 3 + (hash(seed + i) % 2)));
  }
}

function puffs(g, W, y, col, seed, r0) {
  const lobes = [];
  for (let x = 0; x < W; x += 20) {
    const r = r0 + (hash(seed + x) % 7);
    lobes.push([x, y + (hash(seed + x * 3) % 4), r + 6, r]);
  }
  fillRidge(g, col, ridge(W, lobes, y, 12), y + 200);
}

function starsFar(g, W, H) {
  const t = ["#5b48aa", "#453789", "#392d7a"];
  puffs(g, W, H - 26, "#3b2f86", 5, 12);
  wrap(g, W, () => {
    for (const [x, y] of [[53, 42], [77, 41], [186, 24], [286, 50], [322, 50], [416, 32]]) {
      rect(g, t[2], x, y - 13, 2, 14);
      blob(g, t[1], x + 1, y - 15, 7, 4);
      blob(g, t[0], x, y - 16, 5, 2);
    }
    rect(g, t[2], 432, 18, 10, 15);
    disc(g, t[2], 437, 18, 7);
    rect(g, "#ffd86b", 436, 14, 6, 2);
    rect(g, "#ffd86b", 435, 23, 3, 5);
    isle(g, 40, 44, 58, t, 3);
    isle(g, 170, 26, 40, t, 9);
    isle(g, 268, 52, 74, t, 15);
    isle(g, 404, 34, 50, t, 21);
    isle(g, 126, 62, 22, t, 27);
    isle(g, 470, 62, 26, t, 33);
  });
  puffs(g, W, H - 14, "#46399a", 11, 9);
}

function starsMid(g, W, H) {
  const t = ["#2f7692", "#2a6b88", "#235f7c"];
  puffs(g, W, H - 24, "#2d6f92", 7, 13);
  wrap(g, W, () => {
    for (const [x, y, s] of [[50, 32, 1], [76, 32, 0], [196, 44, 1], [292, 26, 0], [318, 26, 1]]) {
      rect(g, t[2], x, y - 18, 3, 20);
      for (const [dx, dy, rx, ry] of s ? [[0, -21, 13, 5]] : [[-5, -17, 8, 3], [6, -22, 9, 4]]) {
        blob(g, "#236382", x + 1 + dx, y + dy, rx, ry);
        blob(g, "#317c96", x + dx, y + dy - 1, rx - 2, ry - 2);
      }
    }
    shard(g, ["#a8fff0", "#4fb8b4", "#2a6f8a"], 211, 45, 6, 17, 0);
    shard(g, ["#a8fff0", "#4fb8b4", "#2a6f8a"], 204, 45, 5, 12, 0);
    isle(g, 30, 34, 66, t, 5, 0.17);
    isle(g, 176, 46, 44, t, 13, 0.17);
    isle(g, 270, 28, 72, t, 19, 0.17);
  });
  puffs(g, W, H - 10, "#245f80", 17, 9);
  for (let i = 0; i < 16; i++) rect(g, i % 3 ? "#7ff0dc" : "#ffd86b", hash(i * 7) % W, H - 40 + (hash(i * 7 + 1) % 34), 1, 1);
}

function meadowMid(g, W, H) {
  const T = THEMES[0];
  treeline(g, W, H, T, "#74b57b");
}

function treeline(g, W, H, T, light) {
  const crowns = [];
  for (let x = -40; x < W + 40; x += 30) crowns.push([x, H - 22 - (hash(x) % 10), 12 + (hash(x * 7) % 9)]);
  fillRidge(g, T.midShade, ridge(W, crowns.map(([x, y, r]) => [x, y, r + 1, r + 4]), H - 16, 7), H);
  for (const [x, y, r] of crowns) {
    if (x < 20 || x >= W + 20) continue;
    for (const dx of [0, -W]) {
      blob(g, light, x + dx - Math.round(r * 0.3), y - Math.round(r * 0.75), Math.round(r * 0.5), 2);
      rect(g, light, x + dx + Math.round(r * 0.3), y - Math.round(r * 0.3), 4, 1);
      rect(g, light, x + dx - Math.round(r * 0.7), y - Math.round(r * 0.05), 3, 1);
    }
  }
  const step = W / 16;
  fillRidge(g, T.mid, ridge(W, Array.from({ length: 16 }, (_, i) => [Math.round(i * step), H - 10, 15, 8 + (hash(i * 5) % 4)]), H - 12, 12), H);
}

function nightMid(g, W, H) {
  const T = THEMES[2];
  treeline(g, W, H, T, "#1a374f");
  for (const [x0, n] of [[40, 5], [236, 6]]) {
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 9;
      rect(g, "#244560", x, H - 27, 3, 12);
      rect(g, "#244560", x + 1, H - 29, 1, 2);
    }
    rect(g, "#244560", x0 - 2, H - 24, n * 9, 2);
  }
  for (let i = 0; i < 8; i++) {
    const x = 20 + i * 48 + (hash(i) % 16);
    rect(g, "#ffcf6b", x, H - 34 + (hash(i * 3) % 18), 2, 2);
  }
}

function pierMid(g, W, H) {
  const T = THEMES[1];
  const dunes = [];
  for (let x = -40; x < W + 40; x += 48) {
    const r = 24 + (hash(x) % 12);
    dunes.push([x, H - 14, r + 8, r - 10]);
  }
  fillRidge(g, T.midShade, ridge(W, dunes, H - 16, 26), H);
  wrap(g, W, () => {
    for (const [x, lean] of [[60, 5], [214, -4], [330, 6]]) {
      line(g, "#8a5a48", x, H - 8, x + lean, H - 44, 3);
      for (const [dx, dy, len] of [[-1, 0, 13], [1, 0, 13], [-1, -5, 10], [1, -5, 10]]) {
        for (let k = 0; k < len; k++) {
          const y = H - 46 + dy + Math.round((k * k) / 18);
          rect(g, k % 3 === 2 ? T.leaf[0] : T.leaf[1], x + lean + 1 + dx * k, y, 1, 4 - Math.floor(k / 5));
        }
      }
    }
  });
  const step = W / 8;
  fillRidge(g, T.mid, ridge(W, Array.from({ length: 8 }, (_, i) => [Math.round(i * step), H - 8, 32, 9 + (hash(i * 3) % 4)]), H - 12, 26), H);
  wrap(g, W, () => {
    for (const [x, c] of [[102, "#e07a68"], [130, "#58b0c8"], [158, "#e8b85c"]]) {
      rect(g, "#fbe8c8", x, H - 34, 18, 20);
      for (let k = x; k < x + 18; k += 4) rect(g, c, k, H - 34, 2, 20);
      wedge(g, c, x + 9, H - 42, 2, 22, 8);
      rect(g, "#8a5a48", x + 6, H - 25, 6, 11);
    }
  });
}

const FAR = [meadowFar, pierFar, nightFar, peaksFar, worksFar, starsFar, expressFar, drillFar, dawnFar, sunriseFar, valleyFar, fairFar];
const MID = [meadowMid, pierMid, nightMid, peaksMid, worksMid, starsMid, expressMid, drillMid, dawnMid, sunriseMid, valleyMid, fairMid];

export function farArt(theme) {
  const c = canvas(512, 104);
  (showOf(theme)?.far || FAR[lookOf(theme)])(c.getContext("2d"), 512, 104);
  return c;
}

export function midArt(theme) {
  const c = canvas(384, 84);
  (showOf(theme)?.mid || MID[lookOf(theme)])(c.getContext("2d"), 384, 84);
  return c;
}
