export const TILE = 8;
export const INK = "#1d1f33";

const KEEP = 4;

let atlas = null;
let fontImg = null;
const sheets = [];
const cut = new Map();
const layers = new Map();
const files = new Map();

function image(src) {
  const img = new Image();
  img.src = `art/${src}`;
  return img;
}

export async function loadArt() {
  const res = await fetch("art/atlas.json");
  atlas = await res.json();
  for (const s of atlas.sheets) sheets.push(image(s));
  fontImg = image(atlas.font.file);
  await Promise.all([...sheets, fontImg].map((img) => img.decode()));
}

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

export function has(key) {
  return !!(atlas && atlas.sprites[key]);
}

export function sprite(key) {
  let c = cut.get(key);
  if (c) return c;
  const r = atlas && atlas.sprites[key];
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
  c = canvas(src.width, src.height);
  const g = c.getContext("2d");
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  cut.set(name, c);
  return c;
}

function sheetOf(index) {
  let job = files.get(index);
  if (!job) {
    const img = image(atlas.levels[index].file);
    job = img.decode().then(() => img);
    files.set(index, job);
    job.catch(() => files.delete(index));
  }
  return job;
}

export function preload(index) {
  if (atlas && atlas.levels[index]) sheetOf(index).catch(() => {});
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
  sheetOf(index).then(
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
  for (const k of files.keys()) if (k < index - 1 || k > index + 2) files.delete(k);
  return layer;
}

export function font() {
  return { img: fontImg, ...atlas.font };
}

export const theme = (i) => atlas.themes[i];
export const partsOf = (index) => (atlas && atlas.levels[index]) || {};
export const marksOf = (w, h, need) => atlas.marks[`${w}:${h}:${need}`] || null;
