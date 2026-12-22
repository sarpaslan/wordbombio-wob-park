import { standSpots } from "./levels/kit.js";
import meadow from "./levels/meadow.js";
import pier from "./levels/pier.js";
import night from "./levels/night.js";
import peaks from "./levels/peaks.js";
import works from "./levels/works.js";
import stars from "./levels/stars.js";

export * from "./levels/kit.js";
export { FOOTPRINT, STANDS } from "./levels/deco.js";

export const CHAPTERS = [meadow, pier, night, peaks, works, stars];
export const PER_CHAPTER = 5;
export const LEVEL_COUNT = CHAPTERS.length * PER_CHAPTER;

export function buildLevel(index, players) {
  const n = Math.max(1, Math.min(8, players | 0));
  const chapter = Math.floor(index / PER_CHAPTER);
  const L = CHAPTERS[chapter].levels[index % PER_CHAPTER](n);
  L.index = index;
  L.chapter = chapter;
  L.players = n;
  L.stage = `${chapter + 1}-${(index % PER_CHAPTER) + 1}`;
  L.spots = standSpots(L);
  return L;
}
