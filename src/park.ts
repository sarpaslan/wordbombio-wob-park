import type { HostedGame, HostedPlayer, HostWorld } from "@wordbombio/sdk";
import { lastPart, LEVEL_COUNT, placeOf } from "../client/levels.js";
import { clockOf, dress, dropIn, levelOf, runX, spawnSpot, TICK } from "../client/world.js";
import { saveTime, type Scores } from "./times.js";

export const options = {
  hints: { type: "toggle", label: "Hint signs", default: true },
} as const;

export interface ParkData {
  lv: number;
  n: number;
  run: number;
  at: number;
  was: number;
}

export interface ParkState {
  lv: number;
  n: number;
  at: number;
  t0: number;
  phase: number;
  redo: string[];
  pts: Record<string, number>;
  tries: number;
  who: string;
  why: number;
  deaths: number;
  blame: Record<string, number>;
  ids: Record<string, string>;
}

export type ParkGame = HostedGame<ParkState, Record<string, never>, typeof options, ParkData>;

export const PHASE = { play: 0, clear: 1, finish: 2, dead: 3 };
export const DEATH_MS = 750;
export const RESET_MS = 550;
export const CLEAR_MS = 2600;
export const CHAPTER_MS = 4200;
export const FINISH_MS = 5600;
export const LEVEL_PTS = 100;
const CHECK_MS = 200;
const WAIT_MS = 3000;
const BOARD_MS = 30000;
const SEATS = 8;

export class Park {
  private readonly world: HostWorld<ParkData>;
  private readonly slots = new Map<string, number>();
  private readonly late = new Map<string, number>();
  private moving = false;
  private readonly chapter = { ms: 0, whole: false };

  constructor(private readonly game: ParkGame, private readonly scores: Scores) {
    this.world = game.world;
    let back = game.started && game.resumed;
    game.on("start", () => {
      if (back) this.resume();
      else this.begin();
      back = false;
    });
    game.on("stop", () => this.clear());
    game.on("join", ({ player }) => {
      if (!back) this.seat(player);
    });
    game.on("change", ({ player }) => this.seat(player));
    game.on("leave", ({ player }) => this.unseat(player.sid));
    game.on("input", ({ player, name }) => {
      if (name === "restart") this.vote(player.sid);
    });
    this.world.on("cue", ({ name, sid, entity }) => {
      if (name === "enter") this.check();
      else if (name === "die" && sid) this.die(sid, Number(entity.dd) - 1);
      else if (name === "lost" && sid && !this.late.has(sid)) this.wait(sid);
    });
  }

  private begin(): void {
    this.slots.clear();
    this.moving = false;
    const now = this.game.now();
    this.game.state = { lv: 0, n: 1, at: now, t0: now, phase: PHASE.play, redo: [], pts: {}, tries: 0, who: "", why: -1, deaths: 0, blame: {}, ids: {} };
    for (const p of this.game.seated) if (this.claim(p.sid) !== null) this.carry(p);
    this.load(0);
    this.game.every(CHECK_MS, () => this.check());
  }

  private resume(): void {
    const s = this.game.state;
    if (!s || !levelOf({ lv: s.lv, n: 1 })) return this.begin();
    const here = this.game.seated;
    s.ids ??= {};
    for (const p of here) this.carry(p);
    for (const d of this.world.all("dog")) if (d.owner && here.some((p) => p.sid === d.owner)) this.slots.set(d.owner, Number(d.c));
    if (this.playing(s)) return this.pickUp(s);
    for (const p of here) this.claim(p.sid);
    this.game.every(CHECK_MS, () => this.check());
    if (s.phase === PHASE.finish) {
      this.moving = true;
      this.game.after(FINISH_MS, () => this.finish());
      return;
    }
    const { tries } = s;
    this.load(s.phase === PHASE.clear ? s.lv + 1 : s.lv);
    if (s.phase !== PHASE.clear) s.tries = tries;
    this.chapter.whole = false;
  }

  private playing(s: ParkState): boolean {
    const { data } = this.world;
    return s.phase === PHASE.play && data?.lv === s.lv && Boolean(levelOf(data)?.song) && this.world.all("door").length > 0;
  }

  private pickUp(s: ParkState): void {
    for (const d of this.world.all("dog")) if (!d.owner || !this.slots.has(d.owner)) this.world.remove(d);
    s.redo = [];
    this.chapter.whole = false;
    this.game.every(CHECK_MS, () => this.check());
    for (const p of this.game.seated) this.seat(p);
  }

  private clear(): void {
    for (const e of this.world.all()) this.world.remove(e);
    this.world.data = undefined;
    this.moving = false;
  }

  private load(lv: number): void {
    for (const e of this.world.all()) this.world.remove(e);
    this.late.clear();
    const n = Math.max(1, Math.min(SEATS, this.slots.size));
    const data: ParkData = { lv, n, run: 0, at: this.world.tick, was: this.world.tick };
    this.world.data = data;
    this.props();
    const order = [...this.slots].sort((a, b) => a[1] - b[1]);
    for (const [seat, [sid, slot]] of order.entries()) this.spawnDog(sid, slot, seat);
    const s = this.game.state;
    s.lv = lv;
    s.n = n;
    s.at = this.game.now();
    s.tries = 0;
    const { stage, name } = levelOf(data)!;
    this.game.details = [{ label: "Level reached", value: `${stage} ${name}` }];
    if (placeOf(lv).part === 0) {
      this.chapter.ms = 0;
      this.chapter.whole = true;
    }
    this.fresh();
  }

  private props(): void {
    const L = levelOf(this.world.data);
    if (!L) return;
    for (const e of this.world.all()) if (e.kind !== "dog") this.world.remove(e);
    dress(L, (kind, init) => this.world.spawn(kind, init));
  }

  private again(): void {
    const data = this.world.data;
    if (!data) return;
    this.moving = true;
    this.world.data = { ...data, run: (data.run + 1) & 255, at: this.world.tick + Math.ceil((DEATH_MS * TICK) / 1000), was: data.at };
    this.game.after(RESET_MS, () => this.props());
    this.game.after(DEATH_MS, () => {
      const tries = this.game.state.tries + 1;
      this.fresh();
      if (this.slots.size < data.n && !levelOf(data)?.song) this.load(data.lv);
      else for (const [sid, slot] of this.slots) if (!this.dog(sid)) this.spawnDog(sid, slot, this.free());
      this.game.state.tries = tries;
    });
  }

  private fresh(): void {
    const s = this.game.state;
    s.phase = PHASE.play;
    s.redo = [];
    s.who = "";
    s.why = -1;
    this.moving = false;
  }

  private spawnDog(sid: string, slot: number, seat: number, at?: { x: number; y: number }): void {
    const L = levelOf(this.world.data);
    if (!L) return;
    const { x, y } = at ?? spawnSpot(L, seat);
    this.world.spawn("dog", { owner: sid, c: slot, s: seat, x, y, rs: this.world.data?.run ?? 0, nw: at ? 1 : 0 });
  }

  private join(sid: string, slot: number): void {
    const { data, tick } = this.world;
    const L = levelOf(data);
    if (!data || !L || this.dog(sid)) return;
    const clock = Math.max(0, clockOf(data, tick));
    const drop = dropIn(L, clock, { y: 0, ticks: 0 });
    this.world.spawn("dog", { owner: sid, c: slot, s: this.free(), x: runX(L, clock), y: drop.y, rs: data.run, bb: tick + drop.ticks });
  }

  private claim(sid: string): number | null {
    if (this.slots.has(sid) || this.slots.size >= SEATS) return null;
    const taken = new Set(this.slots.values());
    let slot = 0;
    while (taken.has(slot)) slot++;
    this.slots.set(sid, slot);
    return slot;
  }

  private seat(player: HostedPlayer): void {
    if (!this.game.started || !this.world.data) return;
    if (player.spectating) return this.unseat(player.sid);
    const slot = this.claim(player.sid);
    if (slot === null) return;
    this.chapter.whole = false;
    this.carry(player);
    if (this.game.state.phase !== PHASE.play || this.moving) return;
    if (levelOf(this.world.data)?.song) this.join(player.sid, slot);
    else this.wait(player.sid);
  }

  private carry({ sid, userId }: HostedPlayer): void {
    const { pts, blame, ids } = this.game.state;
    const was = userId && ids[userId];
    if (was && was !== sid) {
      for (const list of [pts, blame]) {
        if (was in list) list[sid] = list[was];
        delete list[was];
      }
    }
    if (userId) ids[userId] = sid;
    pts[sid] ??= 0;
  }

  private dog(sid: string) {
    return this.world.all("dog").find((d) => d.owner === sid);
  }

  private free(): number {
    const seats = new Set(this.world.all("dog").map((d) => d.s));
    let seat = 0;
    while (seats.has(seat)) seat++;
    return seat;
  }

  private roomy(friend: Record<string, unknown> & { parent: number | null }, mine?: { id: number }): boolean {
    if (friend["fz"]) return false;
    let { parent } = friend;
    for (let i = 0; i < SEATS && parent !== null; i++) {
      const under = this.world.get(parent);
      if (!under) break;
      if (under.id === mine?.id || under.kind === "raft" || under.kind === "pan") return false;
      parent = under.parent;
    }
    return true;
  }

  private wait(sid: string): void {
    this.late.set(sid, this.game.now());
    this.settle();
  }

  private settle(): void {
    const L = levelOf(this.world.data);
    if (!L || this.moving || this.game.state.phase !== PHASE.play) return;
    for (const [sid, since] of this.late) {
      const slot = this.slots.get(sid);
      if (slot === undefined) {
        this.late.delete(sid);
        continue;
      }
      const dogs = this.world.all("dog");
      const mine = this.dog(sid);
      const seat = Number(mine?.s ?? this.free());
      const waited = this.game.now() - since;
      const others = dogs.filter((d) => d !== mine && !d.dd);
      const near = (d: (typeof dogs)[number]) => (d.in ? 200 : 0) + (d.nw ? 100 : 0) + Math.abs(Number(d.s) - seat);
      const friend = others.filter((d) => (d.gr || d.in || waited > WAIT_MS) && this.roomy(d, mine)).sort((a, b) => near(a) - near(b))[0];
      if (!friend && waited <= (others.length > 0 ? BOARD_MS : WAIT_MS)) continue;
      this.late.delete(sid);
      const at = (friend && this.world.position(friend)) ?? spawnSpot(L, seat);
      if (mine) this.world.set(mine, { parent: null, pp: 0, x: at.x, y: at.y, vx: 0, vy: 0, nw: 1 });
      else this.spawnDog(sid, slot, seat, at);
    }
  }

  private unseat(sid: string): void {
    if (!this.slots.delete(sid)) return;
    this.chapter.whole = false;
    this.world.drop(sid);
    const s = this.game.state;
    if (s.redo.includes(sid)) s.redo = s.redo.filter((v) => v !== sid);
    if (this.slots.size === 0) {
      if (this.game.started) void this.game.abort().catch(() => {});
      return;
    }
    if (this.moving || !this.world.data || s.phase !== PHASE.play) return;
    const dogs = this.world.all("dog");
    if (dogs.length > 0 && dogs.every((d) => d.in === 1)) this.advance();
    else if (!levelOf(this.world.data)?.song) this.load(this.world.data.lv);
    else this.count();
  }

  private die(sid: string, why: number): void {
    const s = this.game.state;
    if (s.phase !== PHASE.play || this.moving || !this.world.data) return;
    this.moving = true;
    s.phase = PHASE.dead;
    s.who = sid;
    s.why = why;
    s.deaths += 1;
    s.blame[sid] = (s.blame[sid] ?? 0) + 1;
    s.redo = [];
    this.again();
  }

  private vote(sid: string): void {
    const s = this.game.state;
    if (!this.slots.has(sid) || s.phase !== PHASE.play || this.moving || !this.world.data) return;
    s.redo = s.redo.includes(sid) ? s.redo.filter((v) => v !== sid) : [...s.redo, sid];
    this.count();
  }

  private count(): void {
    const s = this.game.state;
    if (s.redo.length * 2 < this.slots.size + (this.slots.size > 1 ? 1 : 0)) return;
    s.phase = PHASE.dead;
    s.who = "";
    s.why = -1;
    s.redo = [];
    this.again();
  }

  private check(): void {
    if (!this.world.data) return;
    if (this.moving) return;
    this.settle();
    const dogs = this.world.all("dog");
    if (dogs.length > 0 && dogs.every((d) => d.in === 1)) this.advance();
  }

  private advance(): void {
    if (this.moving || !this.world.data) return;
    this.moving = true;
    const s = this.game.state;
    const lv = this.world.data.lv;
    for (const sid of this.slots.keys()) s.pts[sid] = (s.pts[sid] ?? 0) + LEVEL_PTS;
    this.chapter.ms += this.game.now() - s.at;
    s.redo = [];
    const next = lv + 1;
    const chapterEnd = lastPart(lv);
    if (chapterEnd && this.chapter.whole) {
      const pack = this.game.seated.filter((p) => this.slots.has(p.sid));
      saveTime(this.scores, placeOf(lv).chapter, pack, this.chapter.ms);
    }
    if (next >= LEVEL_COUNT) {
      s.phase = PHASE.finish;
      this.game.after(FINISH_MS, () => this.finish());
      return;
    }
    s.phase = PHASE.clear;
    this.game.after(chapterEnd ? CHAPTER_MS : CLEAR_MS, () => this.load(next));
  }

  private finish(): Promise<void> {
    const s = this.game.state;
    const ranking = [...this.slots.keys()].sort((a, b) => (s.pts[b] ?? 0) - (s.pts[a] ?? 0));
    const scores: Record<string, number> = {};
    for (const sid of ranking) scores[sid] = s.pts[sid] ?? 0;
    return this.game.end({ ranking, outcome: "win", scores });
  }
}
