import { dropArt, showArt } from "./art.js";

const FILES = {
  parade: () => import("./shows/parade.js"),
  shanty: () => import("./shows/shanty.js"),
  temple: () => import("./shows/temple.js"),
  express: () => import("./shows/express.js"),
  drill: () => import("./shows/drill.js"),
  circus: () => import("./shows/circus.js"),
  clock: () => import("./shows/clock.js"),
  finale: () => import("./shows/finale.js"),
};
const AGAIN = 2500;
const PLAIN = {};
const kept = new Map();
let tries = 0;
let fails = 0;

const read = (id) => (tries ? import(`./shows/${id}.js?${tries}`) : FILES[id]()).then((m) => m.default || PLAIN);

export function fetchShow(id) {
  let s = kept.get(id);
  if (s) return s;
  s = { ready: false, it: PLAIN, done: null, lostAt: 0 };
  kept.set(id, s);
  const code = FILES[id] ? read(id).catch(() => null) : PLAIN;
  s.done = Promise.all([code, showArt(id).done]).then(([it, art]) => {
    s.it = it || PLAIN;
    s.ready = true;
    if (!it) tries++;
    fails = it && art ? 0 : fails + 1;
    if (fails) s.lostAt = performance.now();
  });
  return s;
}

export function lostShow(id, now) {
  const s = kept.get(id);
  if (!s || !s.lostAt || now - s.lostAt < AGAIN * fails * fails) return false;
  kept.delete(id);
  return true;
}

export const showOf = (id) => (kept.has(id) ? kept.get(id).it : PLAIN);
export const showReady = (id) => !id || !kept.has(id) || kept.get(id).ready;

export function dropShows(...keep) {
  for (const id of kept.keys()) if (!keep.includes(id)) kept.delete(id);
  dropArt(...keep);
}
