declare module "*/client/levels.js" {
  export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
  }
  export interface Solid extends Rect {
    ground?: number;
  }
  export interface Crate extends Rect {
    weight: number;
    home?: number;
  }
  export interface Plate extends Rect {
    need: number;
    gate?: number;
    group?: number;
  }
  export interface Mover extends Rect {
    path: [number, number][];
    period: number;
  }
  export interface Spot {
    x: number;
    y: number;
  }
  export interface Sign extends Spot {
    kind: string;
  }
  export interface Trap extends Rect {
    kind: string;
  }
  export interface Nap {
    x: number;
    y: number;
    w: number;
    cat: number;
  }
  export interface Level {
    name: string;
    chapter: number;
    index: number;
    players: number;
    stage: string;
    w: number;
    h: number;
    solids: Solid[];
    spikes: Rect[];
    water: Rect[];
    crates: Crate[];
    plates: Plate[];
    gates: Rect[];
    movers: Mover[];
    springs: Rect[];
    traps: Trap[];
    naps: Nap[];
    ghosts: Spot[];
    deco: Sign[];
    signs: Sign[];
    key: Spot | null;
    door: Rect | null;
    spawn: Spot;
    spots: Spot[];
  }
  export const DOG_W: number;
  export const DOG_H: number;
  export const JUMP: number;
  export const PHYS: {
    TICK: number;
    SPEED: number;
    ACCEL: number;
    AIR_ACCEL: number;
    FRICTION: number;
    GRAVITY: number;
    FALL_GRAVITY: number;
    JUMP_SPEED: number;
    SPRING_SPEED: number;
    MAX_FALL: number;
    COYOTE: number;
    EPS: number;
  };
  export const SPRING: number;
  export const LEAP: number;
  export const PER_CHAPTER: number;
  export const LEVEL_COUNT: number;
  export const CHAPTERS: { id: string; name: string }[];
  export const CAUSES: string[];
  export const FOOTPRINT: Record<string, number>;
  export const STANDS: Record<string, number>;
  export function ghostsFor(n: number): number;
  export function ledge(helpers: number): number;
  export function helpers(n: number, cap: number): number;
  export function team(n: number, cap: number): number;
  export function buildLevel(index: number, players: number): Level;
}

declare module "*/client/world.js" {
  import type { WorldDef } from "@wordbombio/sdk/world";
  import type { Level, Spot } from "*/client/levels.js";
  export const TICK: number;
  export const PUSH_SPEED: number;
  export const ANIM: { idle: number; walk: number; jump: number; fall: number; push: number };
  export const PHYS: {
    SPEED: number;
    ACCEL: number;
    AIR_ACCEL: number;
    FRICTION: number;
    GRAVITY: number;
    FALL_GRAVITY: number;
    JUMP_SPEED: number;
    SPRING_SPEED: number;
    MAX_FALL: number;
    COYOTE: number;
    EPS: number;
  };
  export const GHOST: { speed: number; look: number; high: number; size: number };
  export function sees(L: Level, dx: number, dy: number, left: boolean | number, gx: number, gy: number): boolean;
  export function napAt(L: Level, x: number, y: number): boolean;
  export function inCycle(e: { id: number; parent: number | null }, get: (id: number) => { parent: number | null } | undefined | null): boolean;
  export function liftAt(m: Level["movers"][number], tick: number, out: { x: number; y: number }): { x: number; y: number };
  export function levelOf(data: unknown): Level | null;
  export function spawnSpot(L: Level, slot: number): Spot;
  const def: WorldDef<{ lv: number; n: number }>;
  export default def;
}
