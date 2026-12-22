declare module "*/client/levels.js" {
  export interface Spot {
    x: number;
    y: number;
  }
  export interface Rect extends Spot {
    w: number;
    h: number;
  }
  export interface Solid extends Rect {
    ground?: number;
    plank?: number;
    pillar?: number;
    pedestal?: number;
    ice?: number;
    belt?: number;
    team?: number;
    flip?: number;
  }
  export interface Crate extends Rect {
    weight: number;
    home?: number;
  }
  export interface Plate extends Rect {
    need: number;
    gate: number;
    group: number;
  }
  export interface Mover extends Rect {
    path: [number, number][];
    period: number;
    at?: number;
  }
  export interface Sign extends Spot {
    kind: string;
  }
  export interface Trap extends Rect {
    kind: string;
    post?: number;
  }
  export interface Nap extends Spot {
    w: number;
    cat: number;
  }
  export interface Ghost extends Spot {
    g: number;
    lag?: number;
    hunt?: number;
    fast?: number;
    wait?: number;
  }
  export interface Scale {
    a: { x: number; w: number };
    b: { x: number; w: number };
    y: number;
    h: number;
    reach: number;
    bias: number;
  }
  export interface Raft extends Rect {
    hold: number;
    sink: number;
  }
  export interface Wind extends Rect {
    sink?: number;
    vx: number;
    vy: number;
    period: number;
    on: number;
    at: number;
  }
  export interface Stomp extends Rect {
    drop: number;
    period: number;
    at: number;
  }
  export interface Saw extends Spot {
    r: number;
    path: [number, number][];
    period: number;
    at: number;
  }
  export interface Letter extends Rect {
    ch: string;
  }
  export interface Word {
    text: string;
    gate: number;
    blocks: Letter[];
  }
  export interface Portal extends Rect {
    to: number;
  }
  export interface Chase {
    kind: string;
    r?: number;
    points: number[][];
  }
  export interface Level {
    name: string;
    chapter: number;
    index: number;
    players: number;
    stage: string;
    w: number;
    h: number;
    grav: number;
    leash: number;
    dark: number;
    chase: Chase | null;
    lantern: Spot | null;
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
    ghosts: Ghost[];
    scales: Scale[];
    rafts: Raft[];
    crumbs: Rect[];
    winds: Wind[];
    stomps: Stomp[];
    saws: Saw[];
    bombs: (Spot & { fuse: number })[];
    walls: Rect[];
    words: Word[];
    portals: Portal[];
    lamps: (Spot & { r: number })[];
    deco: Sign[];
    signs: Sign[];
    key: Spot | null;
    door: Rect | null;
    spawn: Spot;
    spots: Spot[];
  }
  export interface Chapter {
    id: string;
    name: string;
    levels: ((players: number) => Level)[];
  }
  export const DOG_W: number;
  export const DOG_H: number;
  export const JUMP: number;
  export const SPRING: number;
  export const LEAP: number;
  export const PHYS: Record<string, number>;
  export const PUSH: Record<string, number>;
  export const BOMB: Record<string, number>;
  export const LIGHT: number;
  export const PER_CHAPTER: number;
  export const LEVEL_COUNT: number;
  export const CHAPTERS: Chapter[];
  export const CAUSES: string[];
  export const FOOTPRINT: Record<string, number>;
  export const STANDS: Record<string, number>;
  export function jumpHeight(grav?: number): number;
  export function jumpReach(grav?: number, drop?: number): number;
  export function ledge(helpers: number): number;
  export function helpers(n: number, cap: number): number;
  export function team(n: number, cap: number): number;
  export function standSpots(L: Level): Spot[];
  export function level(name: string, w: number, h: number): any;
  export function buildLevel(index: number, players: number): Level;
}

declare module "*/client/world.js" {
  import type { WorldDef } from "@wordbombio/sdk/world";
  import type { Chase, Level, Mover, Rect, Saw, Spot, Stomp, Wind } from "*/client/levels.js";
  export const TICK: number;
  export const ANIM: { idle: number; walk: number; jump: number; fall: number; push: number };
  export const GHOST_SIZE: number[];
  export function sees(L: Level, dx: number, dy: number, left: boolean | number, gx: number, gy: number, far?: number, high?: number): boolean;
  export function napAt(L: Level, x: number, y: number): boolean;
  export function clockOf(data: unknown, tick: number): number;
  export function pathAt(m: Mover | Saw, clock: number, out: Spot): Spot;
  export function stompAt(s: Stomp, clock: number): number;
  export function gustAt(z: Wind, clock: number): number;
  export function chaseAt(c: Chase, clock: number, out: Spot): Spot;
  export function lettersDone(mask: number): number;
  export function gatesOpen(L: Level, bodies: Rect[], n: number, done: number[], out: number[]): number[];
  export function levelOf(data: unknown): Level | null;
  export function spawnSpot(L: Level, slot: number): Spot;
  export function dress(L: Level, spawn: (kind: string, init: Record<string, number>) => void): void;
  const def: WorldDef<{ lv: number; n: number; run: number; at: number; was: number }>;
  export default def;
}
