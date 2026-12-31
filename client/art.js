export const TILE = 8;
export const INK = "#1d1f33";

const KEEP = 3;

let atlas = null;
let fontImg = null;
let blank = null;
const sheets = [];
const shows = new Map();
const cut = new Map();
const layers = new Map();

async function image(src) {
  const img = new Image();
  img.fetchPriority = "high";
  img.src = `art/${src}`;
  await img.decode();
  return img;
}

async function sure(get) {
  for (let i = 0; ; i++) {
    try {
      return await get();
    } catch {
      await new Promise((ok) => setTimeout(ok, Math.min(5000, 300 * 2 ** i)));
    }
  }
}

export async function loadArt() {
  const read = () => fetch("art/atlas.json").then((r) => r.json());
  atlas = await (window.atlas || read()).catch(() => sure(read));
  const later = new Set(Object.values(atlas.shows || {}).flat());
  blank = canvas(1, 1);
  const letters = sure(() => image(atlas.font.file));
  await Promise.all(atlas.sheets.map(async (s, i) => (sheets[i] = later.has(i) ? null : await sure(() => image(s)))));
  fontImg = await letters;
}

export function showArt(id) {
  let s = shows.get(id);
  if (s) return s;
  s = { ready: false, done: null };
  shows.set(id, s);
  s.done = Promise.all(
    sheetsOf(id).map(async (i) => {
      const img = await image(atlas.sheets[i]);
      if (shows.get(id) === s) sheets[i] = img;
    }),
  ).then(
    () => (s.ready = true),
    () => {
      if (shows.get(id) === s) shows.delete(id);
      return false;
    },
  );
  return s;
}

const sheetsOf = (id) => (atlas.shows && atlas.shows[id]) || [];

export function dropArt(...keep) {
  const held = new Set(keep.flatMap(sheetsOf));
  for (const id of shows.keys()) {
    if (keep.includes(id)) continue;
    shows.delete(id);
    const mine = sheetsOf(id).filter((i) => !held.has(i));
    for (const i of mine) sheets[i] = null;
    for (const key of cut.keys()) {
      const r = atlas.sprites[key.split("|")[0]];
      if (r && mine.includes(r[0])) cut.delete(key);
    }
  }
}

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  c.getContext("2d", { willReadFrequently: true });
  return c;
}

export function has(key) {
  return !!(atlas && atlas.sprites[key]);
}

export function sprite(key) {
  let c = cut.get(key);
  if (c) return c;
  const r = atlas && atlas.sprites[key];
  if (r && !sheets[r[0]]) return blank;
  if (!r) {
    c = canvas(1, 1);
  } else {
    c = canvas(r[3], r[4]);
    c.getContext("2d").drawImage(sheets[r[0]], r[1], r[2], r[3], r[4], 0, 0, r[3], r[4]);
  }
  cut.set(key, c);
  return c;
}

export function frames(key, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(sprite(`${key}:${i}`));
  return out;
}

export function tinted(key, color) {
  const name = `${key}|${color}`;
  let c = cut.get(name);
  if (c) return c;
  const src = sprite(key);
  if (src === blank) return src;
  c = canvas(src.width, src.height);
  const g = c.getContext("2d");
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  cut.set(name, c);
  return c;
}

export const CUT = 2048;

export function levelImage(index, players) {
  const spec = atlas && atlas.levels[index];
  if (!spec) return null;
  const at = spec.players[players - 1];
  const key = index * 16 + at;
  let layer = layers.get(key);
  if (layer) return layer;
  layer = { img: null, failed: false };
  layers.set(key, layer);
  const [y, w, h] = spec.at[at];
  image(spec.file).then(
    (img) => {
      const cuts = [];
      for (let x = 0; x < w; x += CUT) {
        const c = canvas(Math.min(CUT, w - x), h);
        c.getContext("2d").drawImage(img, x, y, c.width, h, 0, 0, c.width, h);
        cuts.push(c);
      }
      layer.img = { width: w, height: h, cuts };
    },
    () => {
      layer.failed = true;
      layers.delete(key);
    },
  );
  for (const k of layers.keys()) {
    if (layers.size <= KEEP) break;
    if (k !== key) layers.delete(k);
  }
  return layer;
}

export function font() {
  return { img: fontImg, ...atlas.font };
}

export const theme = (i) => atlas.themes[i];
export const partsOf = (index) => (atlas && atlas.levels[index]) || {};
export const marksOf = (w, h, need) => atlas.marks[`${w}:${h}:${need}`] || null;
