export const TILE = 8;
export const INK = "#1d1f33";

let atlas = null;
const sheets = [];
const cut = new Map();
const levels = [];
let fontImg = null;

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
  for (const s of atlas.levels) levels.push(image(s));
}

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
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

export function levelImage(index, players) {
  const at = atlas ? atlas.layers[`${index}:${players}`] : undefined;
  return at === undefined ? null : levels[at];
}

export function font() {
  return { img: fontImg, ...atlas.font };
}

export const crateArt = (w, h, weight, theme) => sprite(`crate:${w}:${h}:${weight}:${theme}`);
export const keyArt = () => sprite("key");
export const treatArt = () => sprite("treat");
export const doorArt = (theme, open) => sprite(`door:${theme}:${open ? 1 : 0}`);
export const plateArt = (w, on) => sprite(`plate:${w}:${on ? 1 : 0}`);
export const needArt = (need, have) => sprite(`need:${need}:${have}`);
export const gateArt = (h, theme) => sprite(`gate:${h}:${theme}`);
export const liftArt = (w, theme) => sprite(`lift:${w}:${theme}`);
export const springArt = (squash) => sprite(`spring:${squash ? 1 : 0}`);
export const signArt = (kind, theme) => sprite(`sign:${kind}:${theme}`);
export const shadowArt = () => sprite("shadow");
export const buttonArt = (pressed) => sprite(`button:${pressed ? 1 : 0}`);
export const hiveArt = (frame) => sprite(`hive:${frame}`);
export const rottenArt = (w, theme) => sprite(`rotten:${w}:${theme}`);
export const bellArt = (ring) => sprite(`bell:${ring ? 1 : 0}`);
export const catArt = (awake, frame) => sprite(`cat:${awake ? 1 : 0}:${frame}`);
export const ghostArt = (shy, frame) => sprite(`ghost:${shy ? 1 : 0}:${frame}`);
export const causeArt = (kind) => sprite(`cause:${kind}`);
export const soulSheet = (slot) => sprite(`soul:${slot}`);
export const iconArt = (name) => sprite(`icon:${name}`);
