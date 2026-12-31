import { TILE, canvas, rect } from "./core.js";
import { SHOWS, THEMES } from "./themes.js";
import { loadShows } from "./shows.js";
import { cloudArt, farArt, levelLayer, midArt, skyArt, waterStrip } from "./scene.js";
import { decoArt } from "./scenery.js";
import { crateArt, doorArt } from "./art.js";
import { level } from "/game/levels/kit.js";
import { CHAPTERS, buildLevel, startOf } from "/game/levels.js";

const asked = new URLSearchParams(location.search);
const id = asked.get("id");
const Z = 3;
const WIDE = 480;
const t = Number(Object.keys(SHOWS).find((k) => SHOWS[k] === id) ?? THEMES.findIndex((T) => T && T.id === id));
const missing = await loadShows([t]);
const show = THEMES[t].show || {};
const more = (show.looks || []).map((_, i) => t + 10 * (i + 1));
await loadShows(more);
const chapter = CHAPTERS.find((c) => c.id === id);
const real = chapter ? buildLevel(startOf(id), 8) : null;

function scene(t) {
  const kit = level("sheet", WIDE / TILE, 26);
  const { L } = kit;
  Object.assign(L, { theme: t, players: 8, index: 0 });
  kit.ground(0, 22, 19).ground(24, 36, 20).ground(36, 60, 17).plank(4, 13, 7).block(14, 12, 5, 2).spikes(25, 20, 4);
  L.solids.push({ x: 33, y: 9, w: 1.5, h: 11, pillar: 1 });
  const c = canvas(WIDE, 26 * TILE);
  const g = c.getContext("2d");
  g.drawImage(skyArt(t, WIDE, c.height), 0, 0);
  [0, 1, 2, 3].forEach((i) => g.drawImage(cloudArt(t, i), 30 + i * 115, 6 + ((i * 23) % 40)));
  const far = farArt(t);
  const mid = midArt(t);
  for (const [img, y] of [[far, Math.round(c.height * 0.78)], [mid, Math.round(c.height * 0.9)]]) {
    const [red, green, blue] = img.getContext("2d").getImageData(1, img.height - 1, 1, 1).data;
    for (let x = 0; x < WIDE; x += img.width) g.drawImage(img, x, y - img.height);
    rect(g, `rgb(${red},${green},${blue})`, 0, y, WIDE, c.height);
  }
  g.globalAlpha = 0.86;
  rect(g, THEMES[t].water[0], 176, 167, 16, 41);
  g.globalAlpha = 1;
  g.drawImage(waterStrip(0, t), 0, 0, 16, 4, 176, 164, 16, 4);
  g.drawImage(levelLayer(L), 0, 0);
  g.drawImage(doorArt(t, 1), 440, 17 * TILE - 34);
  g.drawImage(crateArt(3, 3, t), 392, 14 * TILE);
  return c;
}

const cells = [];
for (const kind of Object.keys(show.scenery || {})) cells.push([kind, decoArt(kind, t)]);
const add = (key, make) => cells.push([key, make()]);
if (show.sprites) show.sprites({ L: real || level("sheet", 60, 26).L, add, frames: (key, n, make) => { for (let f = 0; f < n; f++) add(`${key}:${f}`, () => make(f)); } });

const spots = [];
let x = 4;
let y = 0;
let row = 0;
for (const [key, c] of cells) {
  const w = Math.max(c.width, Math.ceil(key.length * 2.1)) + 6;
  if (x + w > WIDE) {
    x = 4;
    y += row + 8;
    row = 0;
  }
  spots.push([key, c, x, y]);
  x += w;
  row = Math.max(row, c.height);
}
const looks = [t, ...more].map((n) => scene(n));
const pic = canvas(WIDE, looks.reduce((n, p) => n + p.height + 4, 0));
looks.reduce((at, p) => (pic.getContext("2d").drawImage(p, 0, at), at + p.height + 4), 0);
const c = canvas(WIDE * Z, (pic.height + y + row + 16) * Z);
const g = c.getContext("2d");
g.imageSmoothingEnabled = false;
rect(g, THEMES[t].sky[1], 0, 0, c.width, c.height);
g.drawImage(pic, 0, 0, pic.width * Z, pic.height * Z);
g.font = "11px Arial";
for (const [key, art, px, py] of spots) {
  const top = (pic.height + 6 + py) * Z;
  g.drawImage(art, px * Z, top, art.width * Z, art.height * Z);
  g.fillStyle = "#ffffff";
  g.fillRect(px * Z, top + art.height * Z + 3, key.length * 6.2, 13);
  g.fillStyle = "#111111";
  g.fillText(key, px * Z + 1, top + art.height * Z + 13);
}
if (missing.length) console.log(`no show "${id}" yet`);
window.sheet = c.toDataURL("image/png");
