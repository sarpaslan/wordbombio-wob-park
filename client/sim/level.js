import { buildLevel } from "../levels.js";

const levels = new Map();

export function levelOf(data) {
  if (!data || typeof data.lv !== "number") return null;
  const key = data.lv * 16 + data.n;
  let L = levels.get(key);
  if (!L) {
    L = buildLevel(data.lv, data.n);
    levels.set(key, L);
  }
  return L;
}
