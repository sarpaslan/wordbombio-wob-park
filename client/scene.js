import { TILE, canvas, sprite, levelImage } from "./art.js";

const SKY = [
  { bands: ["#6fc0f4", "#8fd0f6", "#b3e1f7", "#d6f0f6"], r: 13 },
  { bands: ["#f58d6b", "#f9a979", "#fcc78f", "#fde2b0"], r: 18 },
  { bands: ["#141a3d", "#1d2452", "#2a2f68", "#3b3c7c"], r: 13 },
];

export function levelLayer(L) {
  return levelImage(L.index, L.players);
}

export const waterStrip = (frame, theme) => sprite(`water:${theme}:${frame}`);
export const cloudArt = (theme, i) => sprite(`cloud:${theme}:${i}`);
export const farArt = (theme) => sprite(`far:${theme}`);
export const midArt = (theme) => sprite(`mid:${theme}`);

export function waterColor(theme) {
  return theme === 2 ? "#2c3f86" : "#2e86b5";
}

function hash(i) {
  let x = Math.imul((i | 0) + 977, 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

export function skyArt(theme, w, h) {
  const S = SKY[theme];
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const bands = S.bands;
  const step = Math.ceil(h / bands.length);
  const zone = Math.min(4, Math.floor(step / 2));
  for (let i = 0; i < bands.length; i++) {
    g.fillStyle = bands[i];
    g.fillRect(0, i * step, w, step + 1);
  }
  if (zone > 0) {
    for (let i = 1; i < bands.length; i++) {
      const tile = sprite(`blend:${theme}:${i}:${zone}`);
      for (let x = 0; x < w; x += 4) g.drawImage(tile, 0, 0, Math.min(4, w - x), zone * 2, x, i * step - zone, Math.min(4, w - x), zone * 2);
    }
  }
  const sx = Math.round(w * 0.78);
  const sy = Math.round(Math.min(h * 0.28, 60)) + (theme === 1 ? Math.round(h * 0.22) : 0);
  const R = S.r + 9;
  g.globalAlpha = 0.22;
  g.drawImage(sprite(`sun:${theme}:0`), sx - R, sy - R);
  g.globalAlpha = 0.35;
  g.drawImage(sprite(`sun:${theme}:1`), sx - R, sy - R);
  g.globalAlpha = 1;
  g.drawImage(sprite(`sun:${theme}:2`), sx - R, sy - R);
  if (theme === 2) {
    for (let i = 0; i < Math.floor((w * h) / 900); i++) {
      const x = hash(i * 3) % w;
      const y = hash(i * 3 + 1) % Math.round(h * 0.7);
      g.fillStyle = i % 5 ? "#c9d2ff" : "#ffffff";
      g.fillRect(x, y, 1, 1);
      if (i % 11 === 0) {
        g.fillStyle = "#ffffff";
        g.fillRect(x - 1, y, 3, 1);
        g.fillRect(x, y - 1, 1, 3);
      }
    }
  }
  return c;
}

export { TILE };
