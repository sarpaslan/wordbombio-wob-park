import { sprite } from "./art.js";

export const COLORS = ["#7EB6FF", "#FFE07A", "#96E6A1", "#FF8C8C", "#C3A2FF", "#FFB27A", "#FF9ED2", "#EDEDED"];

export const CELL_W = 18;
export const CELL_H = 14;
export const BIG_CELL_W = 36;
export const BIG_CELL_H = 28;
export const LONG_CELL_W = 42;
export const FRAMES = ["idle", "blink", "walk1", "walk2", "jump", "fall", "land", "push1", "push2", "cheer", "hang", "stun"];

export function dogSheet(color) {
  const slot = Math.max(0, COLORS.indexOf(color));
  return { canvas: sprite(`dog:${slot}`) };
}
