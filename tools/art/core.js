export const TILE = 8;
export const INK = "#1d1f33";
export const CREAM = "#fff4d8";
export const DOG_COLORS = ["#7EB6FF", "#FFE07A", "#96E6A1", "#FF8C8C", "#C3A2FF", "#FFB27A", "#FF9ED2", "#EDEDED"];
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

export function rect(g, color, x, y, w, h) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

export function blob(g, color, x, y, rx, ry) {
  g.fillStyle = color;
  for (let i = -ry; i <= ry; i++) {
    const r = Math.round(rx * Math.sqrt(Math.max(0, 1 - (i * i) / ((ry + 0.4) * (ry + 0.4)))));
    g.fillRect(x - r, y + i, r * 2 + 1, 1);
  }
}

export function hash(i) {
  let x = Math.imul((i | 0) + 977, 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

export function outlineBox(g, x, y, w, h, fill, edge) {
  rect(g, edge, x + 1, y, w - 2, h);
  rect(g, edge, x, y + 1, w, h - 2);
  rect(g, fill, x + 1, y + 1, w - 2, h - 2);
}

export function disc(g, color, cx, cy, r, ry = r) {
  g.fillStyle = color;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const dy = (y + 0.5 - cy) / ry;
    if (dy * dy > 1) continue;
    const half = r * Math.sqrt(1 - dy * dy);
    const x0 = Math.round(cx - half);
    const x1 = Math.round(cx + half);
    if (x1 > x0) g.fillRect(x0, y, x1 - x0, 1);
  }
}

export function wedge(g, color, cx, y, w0, w1, h) {
  g.fillStyle = color;
  for (let i = 0; i < h; i++) {
    const w = Math.max(1, Math.round(w0 + ((w1 - w0) * i) / Math.max(1, h - 1)));
    g.fillRect(Math.round(cx - w / 2), y + i, w, 1);
  }
}

export function line(g, color, x0, y0, x1, y1, t = 1) {
  g.fillStyle = color;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t);
}

export function stamp(g, rows, pal, x, y, flip = false) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const col = pal[row[flip ? row.length - 1 - c : c]];
      if (col) rect(g, col, x + c, y + r, 1, 1);
    }
  }
}

export function edge(c, color = INK) {
  const g = c.getContext("2d");
  const w = c.width;
  const h = c.height;
  const d = g.getImageData(0, 0, w, h).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  g.fillStyle = color;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
  return c;
}

export function inked(w, h, draw, color = INK) {
  const c = canvas(w, h);
  draw(c.getContext("2d"));
  return edge(c, color);
}

export function plain(w, h, draw) {
  const c = canvas(w, h);
  draw(c.getContext("2d"));
  return c;
}

const PAW = [".#.#.", "#...#", ".###.", "#####", ".###."];

export function paw(g, x, y, color) {
  g.fillStyle = color;
  for (let r = 0; r < PAW.length; r++) for (let c = 0; c < 5; c++) if (PAW[r][c] === "#") g.fillRect(x + c, y - 1 + r, 1, 1);
}

export function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(a, b, t) {
  const p = hex(a);
  const q = hex(b);
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

export function silhouette(sheet, color = "#ffffff") {
  const c = canvas(sheet.width, sheet.height);
  const g = c.getContext("2d");
  g.drawImage(sheet, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

export function gear(g, tones, cx, cy, r, teeth, turn, depth = 2.4, hub = 0.3) {
  const R = Math.ceil(r);
  for (let y = -R; y < R; y++) {
    for (let x = -R; x < R; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const d = Math.hypot(px, py);
      const a = Math.atan2(py, px) / (Math.PI * 2) + 1 + turn / teeth;
      const lim = (a * teeth) % 1 < 0.5 ? r : r - depth;
      if (d > lim) continue;
      let col = tones[0];
      if (d > r - depth - 1.6) col = px + py < 0 ? tones[2] : tones[1];
      if (d < r * hub + 1.2) col = tones[1];
      if (d < r * hub) col = INK;
      rect(g, col, Math.round(cx + x), Math.round(cy + y), 1, 1);
    }
  }
}

export function shard(g, tones, cx, base, w, h, lean = 0) {
  const tip = Math.max(2, Math.round(w * 0.9));
  for (let i = 0; i < h; i++) {
    const k = Math.min(1, (i + 1) / tip);
    const ww = Math.max(1, Math.round(w * k));
    const x = Math.round(cx + (lean * (h - i)) / h - ww / 2);
    const y = base - h + i;
    const a = Math.max(1, Math.round(ww * 0.36));
    rect(g, tones[1], x, y, ww, 1);
    rect(g, tones[0], x, y, a, 1);
    if (ww > 3) rect(g, tones[2], x + ww - Math.round(ww * 0.28), y, Math.round(ww * 0.28), 1);
  }
}
