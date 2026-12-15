import { canvas, font } from "./art.js";

export const GLYPH_H = 7;

export function textWidth(str) {
  const f = font();
  let w = 0;
  for (const ch of String(str).toUpperCase()) {
    const gl = f.glyphs[ch];
    w += gl ? gl[1] + 1 : 3;
  }
  return Math.max(0, w - 1);
}

function drawText(g, str, x, y, color) {
  const f = font();
  const row = Math.max(0, f.colors.indexOf(color === "rgba(0,0,0,0.25)" ? "#000000" : color));
  let cx = Math.round(x);
  const cy = Math.round(y);
  for (const ch of String(str).toUpperCase()) {
    const gl = f.glyphs[ch];
    if (!gl) {
      cx += 3;
      continue;
    }
    g.drawImage(f.img, gl[0], row * 8, gl[1], GLYPH_H, cx, cy, gl[1], GLYPH_H);
    cx += gl[1] + 1;
  }
}

const cache = new Map();

export function label(str, fill, edge, shadow) {
  const key = `${str}|${fill}|${edge}|${shadow || ""}`;
  let c = cache.get(key);
  if (c) return c;
  const w = textWidth(str);
  c = canvas(w + 2, GLYPH_H + 2 + (shadow ? 1 : 0));
  const g = c.getContext("2d");
  if (shadow) {
    g.globalAlpha = 0.25;
    for (let dy = 0; dy <= 2; dy++) for (let dx = 0; dx <= 2; dx++) drawText(g, str, dx, dy + 1, "#000000");
    g.globalAlpha = 1;
  }
  for (let dy = 0; dy <= 2; dy++) for (let dx = 0; dx <= 2; dx++) if (dx !== 1 || dy !== 1) drawText(g, str, dx, dy, edge);
  drawText(g, str, 1, 1, fill);
  if (cache.size > 200) cache.clear();
  cache.set(key, c);
  return c;
}
