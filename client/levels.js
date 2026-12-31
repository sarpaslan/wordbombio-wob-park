import { standSpots } from "./levels/kit.js";
import meadow from "./levels/meadow.js";
import parade from "./levels/parade.js";
import pier from "./levels/pier.js";
import shanty from "./levels/shanty.js";
import vines from "./levels/vines.js";
import temple from "./levels/temple.js";
import night from "./levels/night.js";
import express from "./levels/express.js";
import peaks from "./levels/peaks.js";
import drill from "./levels/drill.js";
import fair from "./levels/fair.js";
import circus from "./levels/circus.js";
import works from "./levels/works.js";
import clock from "./levels/clock.js";
import stars from "./levels/stars.js";
import finale from "./levels/finale.js";

export * from "./levels/kit.js";
export { FOOTPRINT, HANGS, STANDS } from "./levels/deco.js";

export const CHAPTERS = [meadow, parade, pier, shanty, vines, temple, night, express, peaks, drill, fair, circus, works, clock, stars, finale].filter(Boolean);

const places = CHAPTERS.flatMap((c, chapter) => c.levels.map((build, part) => ({ chapter, part, parts: c.levels.length, build })));
const numbers = CHAPTERS.map((c, i) => CHAPTERS.slice(0, i + 1).filter((q) => !q.bonus).length);

export const LEVEL_COUNT = places.length;
export const startOf = (id) => places.findIndex((p) => CHAPTERS[p.chapter].id === id);
export const placeOf = (index) => places[index];
export const lastPart = (index) => places[index].part === places[index].parts - 1;

export function buildLevel(index, players) {
  const n = Math.max(1, Math.min(8, players | 0));
  const { chapter, part, parts, build } = places[index];
  const { theme, bonus } = CHAPTERS[chapter];
  const L = build(n);
  Object.assign(L, { index, chapter, part, parts, theme, players: n, stage: bonus ? "BONUS" : `${numbers[chapter]}-${part + 1}` });
  L.spots = L.song ? Array.from({ length: 8 }, () => ({ ...L.spawn })) : standSpots(L);
  return L;
}
