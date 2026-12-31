import { canvas, disc, edge, rect, silhouette } from "../core.js";

export const STICK = ["#b98a5e", "#7a5238", "#e2b98a"];
export const RIM = "#fff0d2";

export function paper(w, h, draw, rim = RIM, shade = null, off = 2) {
  const a = canvas(w, h);
  draw(a.getContext("2d"));
  if (rim) edge(a, rim);
  if (!shade) return a;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  g.drawImage(silhouette(a, shade), off, off);
  g.drawImage(a, 0, 0);
  return c;
}

export function paste(g, w, h, rim, shade, draw) {
  g.drawImage(paper(w, h, draw, rim, shade), 0, 0);
}

export function rays(g, W, H, cx, cy, n, a, b, turn = 0) {
  rect(g, a, 0, 0, W, H);
  g.fillStyle = b;
  for (let y = 0; y < H; y++) {
    let from = -1;
    for (let x = 0; x <= W; x++) {
      const v = ((Math.atan2(y + 0.5 - cy, x + 0.5 - cx) / (Math.PI * 2) + 1) * n + turn) % 1;
      const on = x < W && v < 0.5;
      if (on && from < 0) from = x;
      if (!on && from >= 0) {
        g.fillRect(from, y, x - from, 1);
        from = -1;
      }
    }
  }
}

export function bumpy(g, color, W, H, base, parts) {
  g.fillStyle = color;
  for (let x = 0; x < W; x++) {
    let y = base;
    for (const [n, amp, at] of parts) y += Math.sin((x / W) * Math.PI * 2 * n + at) * amp;
    g.fillRect(x, Math.round(y), 1, H);
  }
}

export function scallops(g, color, x0, x1, y, r, H) {
  rect(g, color, x0, y, x1 - x0, H - y);
  for (let x = x0 + r; x < x1 + r; x += r * 2) disc(g, color, x, y, r, r * 0.7);
}

export function smile(g, ink, x, y, w = 3) {
  rect(g, ink, x - w, y, 1, 1);
  rect(g, ink, x - w + 1, y + 1, w * 2 - 1, 1);
  rect(g, ink, x + w, y, 1, 1);
}

export function peep(g, ink, x, y, w = 2, h = 3) {
  rect(g, ink, x, y, w, h);
  rect(g, "#ffffff", x, y, 1, 1);
}
