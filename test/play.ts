import assert from "node:assert/strict";
import { createTestGame } from "@wordbombio/sdk/testing";
import def, { clockOf, levelOf, pathAt } from "../client/world.js";
import { CAUSES, DOG_H, DOG_W, level, LEVEL_COUNT, placeOf, standSpots, startOf, type Level } from "../client/levels.js";
import { LEVEL_PTS, Park, options, type ParkGame } from "../src/park.js";

export interface Saved {
  board: string;
  variant?: string;
  user: string;
  ms: number;
}

export interface Setup {
  lv?: number;
  lag?: number;
  jitter?: number;
  early?: number;
  saved?: Saved[];
}

const played: { errors: readonly Error[] }[] = [];

export function noErrors(): void {
  for (const t of played.splice(0)) assert.deepEqual(t.errors.map((e) => e.message), []);
}

export function park(players: number, { lv = 0, lag = 0, jitter = 0, early = 0, saved = [] }: Setup = {}) {
  let host: Park | undefined;
  const t = createTestGame(
    (game: ParkGame) => {
      host = new Park(game, {
        submit(board, player, ms, { variant } = {}) {
          saved.push({ board, variant, user: typeof player === "string" ? player : player.userId, ms });
          return Promise.resolve("saved");
        },
      });
    },
    { world: def, options: { defs: options, values: {} } as never, players: Array.from({ length: players }, (_, i) => ({ name: `P${i + 1}` })) },
  );
  played.push(t);
  t.start();
  if (early) t.advance((early * 1000) / 60);
  const first = lv - placeOf(lv).part;
  if (first) host?.["load"](first);
  for (const sid of sids(players)) t.game.state.pts[sid] = first * LEVEL_PTS;
  t.advance(300);
  while (t.game.state.lv < lv) {
    for (const d of t.game.world.all("dog")) t.game.world.set(d, { in: 1 });
    t.advance(5000);
  }
  if (lag) for (const sid of sids(players)) (t.client(sid).lag as (ms: number, jitter?: number) => void)(lag, jitter);
  t.advance(600 + lag * 2);
  return t;
}

export type Game = ReturnType<typeof park>;
export type Ent = ReturnType<Game["game"]["world"]["all"]>[number];

export const sids = (n: number) => Array.from({ length: n }, (_, i) => `s${i + 1}`);

export function dogOf(t: Game, sid: string): Ent {
  const d = t.game.world.all("dog").find((e) => e.owner === sid);
  assert.ok(d, `dog of ${sid}`);
  return d;
}

export function where(t: Game, e: { x: number; y: number; parent: number | null }) {
  const { world } = t.game;
  let { x, y, parent } = e;
  for (let i = 0; i < 12 && parent !== null; i++) {
    const q = world.get(parent);
    if (!q) break;
    const lift = q.kind === "lift" ? levelOf(world.data)?.movers[Number(q.i)] : null;
    const at = lift ? pathAt(lift, clockOf(world.data, world.tick), { x: 0, y: 0 }) : q;
    x += at.x;
    y += at.y;
    parent = q.parent;
  }
  return { x, y };
}

export type Moves = Generator<void, void, void>;

export class Bot {
  constructor(readonly pack: Pack, readonly sid: string, readonly i: number) {}

  private get input() {
    return this.pack.t.client(this.sid).world.input;
  }
  get e(): Ent {
    return dogOf(this.pack.t, this.sid);
  }
  get x(): number {
    return where(this.pack.t, this.e).x;
  }
  get y(): number {
    return where(this.pack.t, this.e).y;
  }
  get ground(): boolean {
    return Boolean(this.e.gr);
  }
  get home(): boolean {
    return Boolean(this.e.in);
  }
  move(dir: number): void {
    this.input.set("move", dir);
  }
  press(down: boolean): void {
    this.input.set("jump", down);
  }
  *wait(cond: () => boolean, ms = 20000, what = "something"): Moves {
    for (let left = ms; !cond(); left -= 16) {
      if (left <= 0) throw new Error(`${this.sid} waited ${ms} ms for ${what} at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      yield;
    }
  }
  *pause(ms: number): Moves {
    for (let left = ms; left > 0; left -= 16) yield;
  }
  *walk(x: number, ms = 15000, slop = 0.35): Moves {
    for (let left = ms; Math.abs(this.x - x) > slop; left -= 16) {
      if (left <= 0) throw new Error(`${this.sid} never walked to ${x}, stuck at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      this.move(this.x < x ? 1 : -1);
      yield;
    }
    this.move(0);
    yield* this.pause(120);
  }
  *face(dir: number): Moves {
    this.move(dir);
    yield* this.pause(32);
    this.move(0);
    yield* this.pause(32);
  }
  *jump(hold = 400): Moves {
    this.press(false);
    yield* this.pause(32);
    this.press(true);
    yield* this.pause(hold);
    this.press(false);
  }
  *hop(x: number, hold = 400, ms = 4000): Moves {
    this.press(false);
    yield* this.pause(32);
    this.press(true);
    let held = 0;
    let air = false;
    for (let left = ms; ; left -= 16) {
      if (left <= 0) throw new Error(`${this.sid} never landed near ${x}, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      if (!this.ground) air = true;
      if (air && this.ground) break;
      if (held >= hold) this.press(false);
      this.move(Math.abs(this.x - x) < 0.2 ? 0 : this.x < x ? 1 : -1);
      held += 16;
      yield;
    }
    this.press(false);
    this.move(0);
    yield;
  }
  *enter(): Moves {
    const door = this.pack.level.door;
    assert.ok(door);
    yield* this.walk(door.x + door.w / 2, 15000, 0.3);
    yield* this.wait(() => this.home, 4000, "the door to take it in");
  }
}

export class Pack {
  readonly bots: Bot[];
  deaths = 0;
  last = "";
  frames: (() => void)[] = [];

  constructor(readonly t: Game, readonly n: number) {
    this.bots = sids(n).map((sid, i) => new Bot(this, sid, i));
    t.game.world.on("cue", ({ name, sid, entity }) => {
      if (name !== "die") return;
      this.deaths++;
      this.last = `${sid} died of ${CAUSES[Number(entity.dd) - 1]} at ${Number(entity.x).toFixed(1)}, ${Number(entity.y).toFixed(1)}`;
    });
  }
  get level(): Level {
    const L = levelOf(this.t.game.world.data);
    assert.ok(L);
    return L;
  }
  all(kind: string): Ent[] {
    return this.t.game.world.all(kind);
  }
  frame(): void {
    this.t.advance(16);
    for (const f of this.frames) f();
  }
  play(...moves: Moves[]): void {
    let live = moves;
    while (live.length) {
      live = live.filter((m) => !m.next().done);
      this.frame();
      if (this.deaths) throw new Error(this.last);
    }
  }
  each(moves: (bot: Bot) => Moves): void {
    this.play(...this.bots.map(moves));
  }
  idle(ms: number): void {
    for (let left = ms; left > 0; left -= 16) this.frame();
  }
  tower(x: number, bots = this.bots, gap = 0.35): void {
    this.play(bots[0].walk(x, 15000, gap));
    for (const [k, b] of bots.slice(1).entries()) {
      const below = bots[k];
      const side = b.x < x ? -1 : 1;
      this.play(b.walk(below.x + side * (DOG_W + 0.6)));
      this.play(b.hop(below.x));
      this.play(b.wait(() => b.ground && Math.abs(b.y - (below.y - DOG_H)) < 0.2, 2000, "a seat on the stack"));
    }
  }
}

export type Solution = (p: Pack) => void;

export function clears(lv: number, n: number, solution: Solution, setup: Omit<Setup, "lv"> = {}): Pack {
  const t = park(n, { lv, ...setup });
  const p = new Pack(t, n);
  try {
    solution(p);
  } catch (e) {
    throw new Error(`${p.level.stage} ${p.level.name} with ${n}: ${(e as Error).message}`);
  }
  p.idle(400);
  assert.ok(t.game.state.lv > lv || t.game.state.phase === 1 || t.game.state.phase === 2, `${p.level.stage} ${p.level.name} with ${n} was not cleared`);
  assert.equal(p.deaths, 0, p.last);
  noErrors();
  return p;
}

export function flat(name = "flat", w = 60) {
  return level(name, w, 30).ground(0, w, 24).spawn(1, 24).key(w - 4, 24).door(w - 8, 24);
}

export function flatten(): void {
  for (let lv = 0; lv < LEVEL_COUNT; lv++) {
    for (let n = 1; n <= 8; n++) {
      const slot = levelOf({ lv, n });
      const L = flat(`flat ${lv}`).L;
      assert.ok(slot);
      Object.assign(slot, L, { players: n, spots: standSpots(L) });
    }
  }
}

const LAB = startOf("peaks");

export function lab(n: number, L: Level, setup: Omit<Setup, "lv"> = {}): Pack {
  const slot = levelOf({ lv: LAB, n });
  assert.ok(slot);
  Object.assign(slot, L, { index: LAB, chapter: placeOf(LAB).chapter, theme: 3, players: n, stage: "lab", spots: standSpots(L) });
  return new Pack(park(n, { ...setup, lv: LAB }), n);
}
