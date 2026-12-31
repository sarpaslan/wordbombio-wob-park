import { INK, disc, hash, inked, line, mix, rect } from "../core.js";
import { DAY, coil, limb } from "./shanty-kraken.js";

const P = 8;

export const WOODS = [
  { edge: "#ffdf9e", deck: "#c88a50", hull: "#8c5038", seam: "#643630", lit: "#b06e46", deep: "#4a2a30", wale: ["#3f8f84", "#2a665f", "#7cc8b0"], trim: ["#d0784a", "#94472f", "#f4b07c"], pane: "#ffdc84", rail: ["#7a4838", "#56302e", "#a86c48"], sail: ["#d9c496", "#b49c74", "#f0e2b8"], slime: "#3f7a5c", ink: INK },
  { edge: "#c4e6f2", deck: "#5e7490", hull: "#36405c", seam: "#242b42", lit: "#4c5a7a", deep: "#191f33", wale: ["#2f5a6c", "#1f3e50", "#5a94a4"], trim: ["#7a4c50", "#4c3040", "#a87470"], pane: "#ffb84e", rail: ["#323a56", "#222840", "#50608a"], sail: ["#5a6684", "#424c6a", "#7c8cac"], slime: "#2c5a5c", ink: "#0a0f20" },
  { edge: "#d8f0d8", deck: "#6a8c90", hull: "#38566a", seam: "#263e54", lit: "#4e7484", deep: "#1a2e44", wale: ["#2f6a70", "#1f4c58", "#5aa49c"], trim: ["#94604e", "#643e40", "#c8947c"], pane: "#ffd070", rail: ["#345064", "#243a50", "#547c8c"], sail: ["#8aa4a0", "#68848a", "#b0c8b8"], slime: "#2c6a64", ink: "#0c1628" },
  { edge: "#fff0b4", deck: "#d89c5c", hull: "#a0603c", seam: "#743f32", lit: "#c88250", deep: "#553030", wale: ["#38a090", "#267468", "#84e0c0"], trim: ["#e8844c", "#a84f34", "#ffc48c"], pane: "#ffe89c", rail: ["#8c5640", "#643a34", "#bc7c50"], sail: ["#f0dcb0", "#ccb084", "#fff6d8"], slime: "#4a9470", ink: INK },
];

const hullBottom = (kind, left, right, sea) => {
  if (kind === "cargo") return sea + 40;
  const bow = 9 + (Math.max(0, right) / 30) ** 0.62 * 62;
  const stern = 12 + (Math.max(0, left) / 12) ** 0.8 * 50;
  return Math.min(bow, stern);
};

export function topsOf(L, W) {
  const tops = new Int32Array(W).fill(-1);
  for (const s of L.solids) {
    if (!s.ground) continue;
    for (let x = Math.round(s.x * P); x < Math.min(W, Math.round((s.x + s.w) * P)); x++) {
      const y = Math.round(s.y * P);
      if (tops[x] < 0 || y < tops[x]) tops[x] = y;
    }
  }
  return tops;
}

function plankSide(T, x, y, d, seed) {
  const row = Math.floor(y / 7);
  const a = y - row * 7;
  const joint = (x + row * 23 + seed * 11) % 46;
  if (a === 0) return T.seam;
  if (joint === 0) return T.seam;
  if (a === 1) return T.lit;
  if ((joint === 2 || joint === 44) && a === 3) return T.deep;
  return hash(row * 31 + seed) % 4 === 0 ? mix(T.hull, T.seam, 0.35) : T.hull;
}

function crateSide(T, x, y, seed) {
  const row = Math.floor(y / 20);
  const off = (hash(row + seed) % 3) * 8;
  const cell = Math.floor((x + off) / 24);
  const a = y - row * 20;
  const b = x + off - cell * 24;
  const s = hash(cell * 57 + row * 313);
  if (a === 0 || b === 0) return T.ink;
  if (s % 5 === 0) {
    const u = b - 12;
    const v = a - 10;
    if (Math.abs(u) > 9 - (v * v) / 40) return T.deep;
    if (a % 6 === 3) return T.trim[1];
    return u < -4 ? T.lit : u > 5 ? T.seam : T.hull;
  }
  if (a < 3 || a > 17 || b < 3 || b > 21) return a === 1 || b === 1 ? T.lit : T.hull;
  if (Math.abs(b - 3 - (a - 3) * 1.25) < 1.6) return T.hull;
  return a % 4 === 0 ? T.deep : T.seam;
}

function ship(g, s, i, tops, H, sea, lit) {
  const T = WOODS[s.look];
  const x0 = Math.round(s.x0 * P);
  const x1 = Math.round(s.x1 * P);
  const type = new Map();
  const bottom = (x) => Math.min(H, tops[x] + Math.max(10, hullBottom(s.kind, x - x0, x1 - 1 - x, sea - tops[x])));
  const wreck = s.kind === "wreck";
  for (let x = x0; x < x1; x++) {
    let low = bottom(x);
    if (wreck) low = Math.min(low, Math.max(tops[x] + 9, bottom(x) - (x - x0 < 16 ? hash((x >> 2) + i) % 12 : 0)));
    type.set(x, low);
  }
  const mainDeck = Math.max(...Array.from(type.keys(), (x) => tops[x]));
  for (let x = x0; x < x1; x++) {
    const top = tops[x];
    const low = type.get(x);
    for (let y = top; y < low; y++) {
      const d = y - top;
      const left = type.get(x - 1);
      const right = type.get(x + 1);
      const side = left === undefined || right === undefined || y >= left || y >= right || y < tops[x - 1] || y < tops[x + 1];
      let col;
      if (d === 0 || y === low - 1 || (side && d > 0)) col = T.ink;
      else if (d < 3) col = T.edge;
      else if (d < 5) col = (x + i * 5) % 12 === 0 ? T.seam : T.deck;
      else if (d === 5) col = T.ink;
      else if (s.kind === "cargo" && y < mainDeck - 6) col = crateSide(T, x, y, i);
      else {
        const q = y - mainDeck;
        const w = i % 2 ? T.trim : T.wale;
        if (q >= 6 && q < 11) col = q === 6 ? w[2] : q === 10 ? w[1] : (x + 3) % 16 < 2 ? T.trim[2] : w[0];
        else if (q === 11) col = T.deep;
        else if (y > sea - 4) col = (x + y) % 5 === 0 ? T.deep : T.slime;
        else col = plankSide(T, x, y, d, i);
        if (x1 - x < 10 && col === T.hull) col = T.seam;
      }
      rect(g, col, x, y, 1, 1);
    }
  }
  const gun = s.kind === "gunner";
  for (let x = x0 + 26; x < x1 - 30; x += gun ? 28 : 34) {
    const y = mainDeck + 15;
    if (gun) {
      rect(g, T.ink, x - 5, y - 1, 11, 9);
      rect(g, T.trim[0], x - 5, y - 4, 11, 3);
      rect(g, T.ink, x - 5, y - 5, 11, 1);
      disc(g, "#5a6884", x + 1, y + 4, 3);
      disc(g, T.ink, x + 1, y + 4, 1.6);
    } else if (wreck && hash(x) % 2) {
      for (let k = 0; k < 9; k++) rect(g, T.ink, x - 6 + (hash(k + x) % 4), y - 3 + k, 8 + (hash(k * 3 + x) % 5), 1);
    } else {
      disc(g, T.ink, x, y + 2, 5);
      disc(g, T.trim[0], x, y + 2, 4);
      disc(g, lit ? T.pane : T.deep, x, y + 2, 2.6);
      rect(g, T.edge, x - 1, y, 1, 1);
    }
  }
  if (s.kind === "galleon") {
    for (let x = x0 + 6; x < x1 - 8; x += 13) {
      const top = tops[x + 4];
      if (mainDeck - top < 18) continue;
      rect(g, T.ink, x, top + 10, 9, 11);
      rect(g, T.pane, x + 1, top + 11, 7, 9);
      rect(g, T.ink, x + 4, top + 11, 1, 9);
      rect(g, T.ink, x + 1, top + 15, 7, 1);
      rect(g, T.trim[0], x - 1, top + 21, 11, 2);
    }
  }
  if (["sloop", "brig", "galleon", "gunner"].includes(s.kind)) {
    const y = tops[x1 - 1];
    const art = inked(24, 14, (q) => {
      line(q, T.hull, 1, 9, 19, 3, 3);
      line(q, T.lit, 1, 9, 19, 3, 1);
      rect(q, T.trim[0], 19, 2, 3, 5);
    }, T.ink);
    g.drawImage(art, x1 - 4, y + 7);
    const a = inked(14, 16, (q) => {
      rect(q, "#8a94ac", 6, 1, 2, 12);
      rect(q, "#8a94ac", 3, 3, 8, 2);
      for (let k = 0; k < 5; k++) {
        rect(q, "#8a94ac", 2 + k, 9 + k, 2, 2);
        rect(q, "#8a94ac", 10 - k, 9 + k, 2, 2);
      }
    }, T.ink);
    g.drawImage(a, x1 - 26, y + 14);
  }
  if (s.kind === "saved") {
    for (let k = 0; k < 4; k++) {
      const x = x0 + 18 + k * Math.round((x1 - x0 - 40) / 4) + (hash(k + i) % 9);
      const y = mainDeck + 14 + (hash(k * 3) % 5);
      rect(g, T.ink, x, y, 17, 9);
      rect(g, "#f0c884", x + 1, y + 1, 15, 7);
      rect(g, "#c89858", x + 1, y + 4, 15, 1);
      for (const [a, b] of [[2, 2], [13, 2], [2, 6], [13, 6]]) rect(g, INK, x + a, y + b, 1, 1);
    }
  }
}

function jetty(g, s, tops, H, sea) {
  const T = WOODS[s.look];
  const x0 = Math.max(0, Math.round(s.x0 * P));
  const x1 = Math.round(s.x1 * P);
  for (let x = 12; x < x1 - 30; x += 40) {
    const top = tops[x];
    rect(g, T.ink, x - 1, top, 9, H - top);
    rect(g, T.hull, x, top, 7, H - top);
    rect(g, T.lit, x, top, 2, H - top);
    rect(g, T.seam, x + 5, top, 2, H - top);
    rect(g, T.slime, x, sea - 5, 7, 40);
    if (x + 40 < x1 - 30) {
      line(g, T.ink, x + 7, top + 22, x + 40, top + 8, 4);
      line(g, T.seam, x + 7, top + 23, x + 40, top + 9, 2);
    }
  }
  for (let x = x0; x < x1; x++) {
    const top = tops[x];
    for (let d = 0; d < 11; d++) rect(g, d === 0 || d === 10 ? T.ink : d < 3 ? T.edge : d < 5 ? T.deck : d === 5 ? T.ink : (x % 9 === 0 ? T.deep : d === 6 ? T.lit : T.hull), x, top + d, 1, 1);
  }
}

function quay(g, s, tops, H, sea) {
  const T = WOODS[s.look];
  const x0 = Math.round(s.x0 * P);
  const x1 = Math.round(s.x1 * P);
  for (let x = x0; x < x1; x++) {
    const top = tops[x];
    for (let y = top; y < H; y++) {
      const d = y - top;
      let col;
      if (d === 0 || x === x0) col = T.ink;
      else if (d < 3) col = T.edge;
      else if (d < 5) col = T.deck;
      else if (d === 5) col = T.ink;
      else {
        const row = Math.floor((d - 6) / 11);
        const a = (d - 6) % 11;
        const b = (x + row * 13) % 26;
        const k = hash(Math.floor((x + row * 13) / 26) * 7 + row * 31) % 4;
        col = a === 0 || b === 0 ? "#5c4a58" : a === 1 || b === 1 ? "#c8b09c" : k === 0 ? "#947c7c" : "#a89088";
        if (y > sea - 4) col = a === 0 || b === 0 ? "#2f5a54" : "#5a8c74";
      }
      rect(g, col, x, y, 1, 1);
    }
  }
}

function sail(g, T, x, y, w, h, color) {
  const art = inked(w + 2, h + 4, (q) => {
    for (let i = 0; i < w; i++) {
      const sag = Math.round(Math.sin(((i % (w / 3)) / (w / 3)) * Math.PI) * 3);
      const band = Math.floor((i / w) * 7);
      rect(q, band % 2 ? color[0] : T.sail[0], 1 + i, 1, 1, h - 3 + sag);
      rect(q, band % 2 ? color[1] : T.sail[1], 1 + i, h - 5 + sag, 1, 3);
      if (i < 3) rect(q, T.sail[2], 1 + i, 1, 1, h - 3);
    }
    rect(q, T.sail[1], 1, 1, w, 3);
  }, T.ink);
  g.drawImage(art, x, y);
}

function mast(g, m, sea) {
  const T = WOODS[m.look];
  const x = Math.round(m.x * P);
  const deck = sea - Math.round(m.up * P);
  const high = m.high || 150;
  const w = Math.round(m.sail * P);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) line(g, T.rail[1], x + s * (18 + k * 5), deck, x + s * 3, deck - 66, 1);
    for (let y = 8; y < 60; y += 7) {
      const a = 3 + ((66 - y) / 66) * 15;
      const b = 3 + ((66 - y) / 66) * 25;
      line(g, T.rail[1], x + s * a, deck - y, x + s * b, deck - y, 1);
    }
  }
  rect(g, T.ink, x - 4, deck - high, 8, high);
  rect(g, T.hull, x - 3, deck - high, 6, high);
  rect(g, T.lit, x - 3, deck - high, 2, high);
  rect(g, T.seam, x + 1, deck - high, 2, high);
  for (let y = 10; y < high; y += 22) rect(g, T.deep, x - 3, deck - y, 6, 2);
  const yard = (y, half) => {
    rect(g, T.ink, x - half - 2, deck - y - 1, half * 2 + 4, 6);
    rect(g, T.hull, x - half - 1, deck - y, half * 2 + 2, 4);
    rect(g, T.lit, x - half - 1, deck - y, half * 2 + 2, 1);
  };
  if (m.furled) {
    const half = w >> 1;
    yard(58, half);
    for (let i = -half + 3; i < half - 3; i += 9) {
      disc(g, T.ink, x + i + 4, deck - 52, 6.5, 5);
      disc(g, T.sail[1], x + i + 4, deck - 52, 5.5, 4);
      disc(g, T.sail[0], x + i + 3, deck - 53, 4.5, 3);
      rect(g, T.trim[1], x + i, deck - 56, 1, 8);
    }
    return;
  }
  const color = m.color ? T.trim : T.wale;
  sail(g, T, x - (w >> 1), deck - 104, w, 50, color);
  yard(106, (w >> 1) + 4);
  sail(g, T, x - Math.round(w * 0.36), deck - high + 8, Math.round(w * 0.72), 34, color);
  yard(high - 6, Math.round(w * 0.36) + 3);
}

function rail(g, c, sea) {
  const T = WOODS[c.look];
  const x0 = Math.round((c.x - c.n * 0.95 - 0.4) * P);
  const w = Math.round((c.n * 1.9 + 3.6) * P);
  const y = sea - Math.round(c.up * P);
  const h = Math.round((c.up - c.deck) * P);
  rect(g, T.ink, x0, y - 1, w, h + 1);
  rect(g, T.rail[1], x0 + 1, y + 3, w - 2, h - 3);
  for (let x = x0 + 4; x < x0 + w - 4; x += 9) {
    rect(g, T.rail[0], x, y + 4, 4, h - 5);
    rect(g, T.deep, x + 4, y + 4, 1, h - 5);
  }
  rect(g, T.rail[0], x0, y, w, 4);
  rect(g, T.rail[2], x0, y, w, 1);
  rect(g, T.ink, x0, y + 4, w, 1);
}

function thing(g, t, L, tops, sea) {
  const x0 = Math.round(t.x0 * P);
  const x1 = Math.round(t.x1 * P);
  const T = WOODS[t.look || 0];
  const y = sea - Math.round(t.up * P) + 7;
  const floor = (x) => tops[Math.max(x0, Math.min(x1 - 1, x))];
  if (t.kind === "cabin") {
    for (let x = x0 + 5; x < x1 - 5; x++) {
      const low = floor(x);
      for (let q = y; q < low; q++) rect(g, x === x0 + 5 || x === x1 - 6 ? T.ink : (x - x0) % 8 === 0 ? T.deep : (x - x0) % 8 === 1 ? T.rail[0] : T.rail[1], x, q, 1, 1);
    }
    for (let x = x0 + 14; x < x1 - 18; x += 23) {
      rect(g, T.ink, x, y + 5, 11, 9);
      rect(g, T.pane, x + 1, y + 6, 9, 7);
      rect(g, T.ink, x + 5, y + 6, 1, 7);
    }
    return;
  }
  const step = t.kind === "bridge" ? 40 : x1 - x0 - 14;
  for (let x = x0 + 4; x < x1 - 4; x += step) {
    const low = floor(x);
    rect(g, T.ink, x - 1, y, 7, low - y);
    rect(g, T.rail[0], x, y, 5, low - y);
    rect(g, T.rail[2], x, y, 1, low - y);
    if (t.kind === "bridge") for (const s of [-1, 1]) line(g, T.rail[1], x + 2 + s * 3, y + 10, x + 2 + s * 11, y + 1, 2);
  }
  if (t.kind === "bridge") return;
  const c = t.kind === "stall" ? T.trim : T.wale;
  for (let x = x0; x < x1; x++) {
    const u = Math.floor((x - x0) / 7);
    const len = 6 + ((x - x0) % 7 === 0 || (x - x0) % 7 === 6 ? 0 : 2);
    rect(g, u % 2 ? c[0] : T.sail[0], x, y, 1, len);
    rect(g, u % 2 ? c[1] : T.sail[1], x, y + len - 2, 1, 2);
    rect(g, T.ink, x, y + len, 1, 1);
  }
}

export const board = (T) => (x, y, d) => (d <= 2 ? T.edge : d === 3 ? T.deck : d === 6 ? T.ink : x % 14 === 0 ? T.seam : T.lit);

function limbs(g, L, tops, sea) {
  const R = 10;
  for (const a of L.arms) {
    const x0 = Math.round(a.x0 * P);
    const x1 = Math.round(a.x1 * P) - 1;
    const low = sea + 16;
    const path = [];
    const bend = (cx, cy, from) => {
      for (let k = 1; k < 16; k++) {
        const u = from + (k / 16) * (Math.PI / 2);
        path.push([cx + Math.cos(u) * R, cy + Math.sin(u) * R]);
      }
    };
    const start = a.from ? x0 : x0 + R;
    const stop = a.to ? x1 : x1 - R;
    if (!a.from) {
      for (let y = low; y > tops[start] + R; y--) path.push([x0, y]);
      bend(start, tops[start] + R, Math.PI);
    }
    for (let x = start; x <= stop; x++) {
      const w = Math.min(5, x - start, stop - x);
      let sum = 0;
      for (let q = -w; q <= w; q++) sum += tops[x + q];
      path.push([x, sum / (w * 2 + 1)]);
    }
    if (a.to) for (let q = 1; q < 34; q++) path.push([stop + q, tops[stop]]);
    if (!a.to) {
      bend(stop, tops[stop] + R, -Math.PI / 2);
      for (let y = tops[stop] + R; y < low; y++) path.push([x1, y]);
    }
    coil(g, path, 34, DAY, { grow: a.from && a.from !== "lift" ? 44 : 0, first: a.from === "lift" ? 14 : 0 });
  }
}

function hulk(g, k, H, sea) {
  const T = { ...WOODS[0], hull: "#5c4440", seam: "#46343a", lit: "#6c5248", deep: "#38283a", edge: "#a87c58", deck: "#7c5a48" };
  const x0 = Math.round(k.x0 * P);
  const x1 = Math.round(k.x1 * P);
  const top = sea - Math.round(k.up * P);
  for (let x = Math.max(0, x0); x < x1; x++) {
    const low = Math.min(H, top + Math.min(hullBottom("hulk", x - x0, x1 - 1 - x, 0), sea + 8 - top));
    for (let y = top; y < low; y++) {
      const d = y - top;
      const col = d === 0 || y === low - 1 || x === x1 - 1 ? T.ink : d < 3 ? T.edge : d < 5 ? T.deck : d === 5 ? T.ink : d >= 12 && d < 17 ? ["#35625e", "#4a7c74"][d === 12 ? 1 : 0] : plankSide(T, x, y, d, 3);
      rect(g, col, x, y, 1, 1);
    }
  }
  for (let x = Math.max(12, x0 + 20); x < x1 - 34; x += 30) {
    disc(g, T.ink, x, top + 27, 5);
    disc(g, T.trim[1], x, top + 27, 4);
    disc(g, T.pane, x, top + 27, 2.6);
  }
}

function post(g, t, sea) {
  const T = WOODS[t.look || 0];
  const x = Math.round(t.x * P);
  const y = sea - Math.round(t.up * P);
  rect(g, T.ink, x - 3, y - 40, 6, 40);
  rect(g, T.rail[0], x - 2, y - 40, 4, 40);
  rect(g, T.rail[2], x - 2, y - 40, 1, 40);
  rect(g, T.ink, x - 3, y - 42, 22, 5);
  rect(g, T.rail[0], x - 2, y - 41, 20, 3);
  rect(g, T.rail[2], x - 2, y - 41, 20, 1);
  line(g, T.rail[1], x + 2, y - 28, x + 11, y - 38, 2);
}

export function paintBehind(g, L, W, H) {
  const sea = L.zero * P;
  const tops = topsOf(L, W);
  for (const k of L.hulks) hulk(g, k, H, sea);
  for (const m of L.masts) mast(g, m, sea);
  for (const t of L.things) thing(g, t, L, tops, sea);
  for (const c of L.crew) rail(g, c, sea);
  for (const t of L.bells) post(g, t, sea);
}

function stands(g, L, tops) {
  for (const s of L.steps) {
    const x0 = Math.round(s.x * P);
    const x1 = Math.round((s.x + s.w) * P);
    const top = Math.round(s.y * P) + 9;
    const T = WOODS[0];
    if (s.kind === "tooth") continue;
    for (let x = x0; x < x1; x++) {
      const low = tops[x];
      for (let y = top; y < low; y++) {
        const col = s.kind === "stair" ? (y === top ? T.ink : (y - top) % 6 === 5 ? T.deep : x % 24 < 2 ? T.rail[0] : T.rail[1]) : (x % 8 === 0 || (y - top) % 7 === 5 ? T.rail[2] : null);
        if (col) rect(g, col, x, y, 1, 1);
      }
    }
  }
}

function jaw(g, L, tops, H) {
  const f = L.face;
  const teeth = L.steps.filter((s) => s.kind === "tooth");
  const first = teeth[0];
  const x0 = Math.round(f.x0 * P);
  const x1 = Math.round(f.x1 * P);
  const flat = Math.round(teeth[teeth.length - 1].y * P);
  const from = Math.round(first.x * P);
  for (let x = x0; x < x1; x++) {
    const k = Math.min(1, (x - from) / 48);
    const line = x < from ? tops[x] : Math.round(first.y * P + 5 + (flat - first.y * P - 5) * k);
    const top = Math.min(tops[x], Math.max(line, flat));
    for (let y = top; y < H; y++) {
      const d = y - top;
      const v = d < 1 ? DAY.ink : d < 3 ? "#ffc0b4" : d < 7 ? "#f08890" : d < 14 ? "#d8607c" : d < 16 ? DAY.dark : d < 19 ? DAY.light : ((x - x0 - 60) / 13) ** 2 + ((d - 32) / 4) ** 2 < 1 || ((x - x0 - 92) / 7) ** 2 + ((d - 25) / 3) ** 2 < 1 ? DAY.dark : DAY.base;
      rect(g, d > 6 && x === x1 - 1 ? DAY.ink : d > 7 && x > x1 - 5 ? DAY.dark : v, x, y, 1, 1);
    }
  }
}

function grips(g, L, tops, sea) {
  L.ships.forEach((s, i) => {
    if (s.kind !== "saved") return;
    const x0 = Math.round(s.x0 * P);
    const x1 = Math.round(s.x1 * P);
    [[0.24, 1], [0.7, -1]].forEach(([k, side], n) => {
      const x = Math.round(x0 + (x1 - x0) * k);
      const art = limb(64, 60, side > 0 ? [[8, 70], [12, 46], [24, 28], [40, 20], [52, 24], [54, 34]] : [[56, 70], [52, 46], [40, 28], [24, 20], [12, 24], [10, 34]], 11, 5, DAY, { side });
      g.drawImage(art, x - 32, Math.max(tops[x] + 4, sea - 44 + ((i + n) % 2) * 3));
    });
  });
}

const HOPS = {
  coil: () => inked(18, 12, (g) => {
    for (let k = 0; k < 3; k++) {
      const y = 9 - k * 3;
      disc(g, "#94744c", 9, y, 8 - k, 2.4);
      disc(g, "#d8b880", 8.6, y - 0.8, 7.4 - k, 1.4);
      for (let x = 3; x < 15; x += 3) rect(g, "#94744c", x + (k & 1), y - 1, 1, 2);
    }
    disc(g, "#5c4434", 9, 2.4, 3, 1);
  }),
  post: () => inked(16, 14, (g) => {
    rect(g, "#5a6684", 5, 4, 6, 10);
    rect(g, "#8494b0", 5, 4, 2, 10);
    rect(g, "#3c4662", 10, 4, 1, 10);
    rect(g, "#5a6684", 2, 1, 12, 4);
    rect(g, "#a8b8cc", 2, 1, 12, 1);
    rect(g, "#d8b880", 4, 8, 8, 2);
    rect(g, "#94744c", 4, 10, 8, 1);
    rect(g, "#3c4662", 3, 13, 10, 1);
  }),
  bucket: () => inked(15, 13, (g) => {
    for (let y = 0; y < 10; y++) {
      const w = 13 - Math.floor(y / 3) * 2;
      const x = 1 + Math.floor(y / 3);
      rect(g, "#d0784a", x, y + 2, w, 1);
      rect(g, "#f4b07c", x, y + 2, 3, 1);
      rect(g, "#94472f", x + w - 3, y + 2, 3, 1);
    }
    rect(g, "#f4b07c", 0, 1, 15, 2);
    rect(g, "#3c7f86", 2, 1, 11, 1);
    rect(g, "#7a3a2c", 3, 7, 9, 1);
  }),
  crab: () => inked(22, 14, (g) => {
    const c = ["#e8784a", "#b04c3c", "#ffb07c"];
    for (const s of [-1, 1]) {
      disc(g, c[1], 11 + s * 8, 11, 2.8, 2.4);
      disc(g, c[0], 11 + s * 8 - 0.4, 10.4, 2.3, 1.9);
    }
    disc(g, c[1], 11, 9, 7, 4.6);
    disc(g, c[0], 10.6, 8.4, 6.4, 4);
    disc(g, c[2], 9, 6.4, 3, 1.4);
    rect(g, INK, 7, 9, 3, 1);
    rect(g, INK, 12, 9, 3, 1);
  }),
  stave: () => inked(24, 15, (g) => {
    const T = WOODS[1];
    for (let x = 0; x < 16; x++) {
      const y = 6 + [0, 3, 1, 5, 2, 0, 4, 1][x >> 1] - Math.round(3 * Math.sin((x / 15) * Math.PI));
      rect(g, x % 4 === 3 ? T.seam : x < 9 ? "#8494b0" : T.deck, x + 1, y, 1, 14 - y);
      rect(g, T.edge, x + 1, y, 1, 2);
    }
    rect(g, T.trim[2], 1, 9, 16, 1);
    rect(g, T.trim[0], 1, 10, 16, 2);
    line(g, T.deck, 17, 13, 23, 9, 2);
    rect(g, T.edge, 2, 13, 6, 1);
  }),
};

function hops(g, L) {
  for (const h of L.hops) {
    const c = HOPS[h.kind]();
    g.drawImage(c, Math.round(h.x * P - c.width / 2), Math.round((L.zero - h.up) * P) - c.height + 1);
  }
}

export function paintOver(g, L, W, H) {
  const sea = L.zero * P;
  const tops = topsOf(L, W);
  stands(g, L, tops);
  limbs(g, L, tops, sea);
  jaw(g, L, tops, H);
  L.ships.forEach((s, i) => {
    if (s.kind === "jetty") jetty(g, s, tops, H, sea);
    else if (s.kind === "quay") quay(g, s, tops, H, sea);
    else ship(g, s, i, tops, H, sea, s.look !== 1 || i % 2);
  });
  grips(g, L, tops, sea);
  hops(g, L);
}
