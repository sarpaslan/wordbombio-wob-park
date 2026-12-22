import type { HostedGame, HostedPlayer, HostWorld } from "@wordbombio/sdk";
import { CHAPTERS, LEVEL_COUNT, PER_CHAPTER } from "../client/levels.js";
import { dress, levelOf, spawnSpot, TICK } from "../client/world.js";
import { saveTime, type Scores } from "./times.js";

export const options = {
  trip: {
    type: "choice",
    label: "Trip",
    choices: [
      { value: "all", label: "The whole park" },
      { value: "meadow", label: "Sunny Meadow" },
      { value: "pier", label: "Puddle Pier" },
      { value: "night", label: "Lantern Night" },
      { value: "peaks", label: "Windy Peaks" },
      { value: "works", label: "Boom Works" },
      { value: "stars", label: "Starlight" },
    ],
  },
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
  first: number;
  last: number;
  phase: number;
  skip: string[];
  redo: string[];
  pts: Record<string, number>;
  tries: number;
  who: string;
  why: number;
  deaths: number;
  blame: Record<string, number>;
}

export type ParkGame = HostedGame<ParkState, Record<string, never>, typeof options, ParkData>;

export const PHASE = { play: 0, clear: 1, finish: 2, dead: 3 };
export const DEATH_MS = 1150;
export const RESET_MS = 750;
export const CLEAR_MS = 2600;
export const CHAPTER_MS = 4200;
export const FINISH_MS = 5600;
export const LEVEL_PTS = 100;
const AGAIN_MS = 3000;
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
    game.on("join", ({ player }) => this.seat(player));
    game.on("change", ({ player }) => this.seat(player));
    game.on("leave", ({ player }) => this.unseat(player.sid));
    game.on("input", ({ player, name }) => {
      if (name === "skip") this.vote(player.sid, "skip");
      else if (name === "restart") this.vote(player.sid, "redo");
    });
    this.world.on("cue", ({ name, sid, entity }) => {
      if (name === "enter") this.check();
      else if (name === "die" && sid) this.die(sid, Number(entity.dd) - 1);
      else if (name === "lost" && sid && !this.late.has(sid)) this.wait(sid);
    });
  }

  private seated(): HostedPlayer[] {
    return [...this.game.players.values()].filter((p) => !p.spectating);
  }

  private begin(): void {
    this.slots.clear();
    this.moving = false;
    for (const p of this.seated()) if (this.slots.size < SEATS) this.slots.set(p.sid, this.slots.size);
    const chapter = CHAPTERS.findIndex((c) => c.id === this.game.options.trip);
    const first = chapter < 0 ? 0 : chapter * PER_CHAPTER;
    const last = chapter < 0 ? LEVEL_COUNT : first + PER_CHAPTER;
    const pts: Record<string, number> = {};
    for (const sid of this.slots.keys()) pts[sid] = 0;
    const now = this.game.now();
    this.game.state = { lv: first, n: 1, at: now, t0: now, first, last, phase: PHASE.play, skip: [], redo: [], pts, tries: 0, who: "", why: -1, deaths: 0, blame: {} };
    this.load(first);
    this.game.every(CHECK_MS, () => this.check());
  }

  private resume(): void {
    const s = this.game.state;
    if (!s || !levelOf({ lv: s.lv, n: 1 })) return this.begin();
    for (const p of this.seated()) if (this.slots.size < SEATS) this.slots.set(p.sid, this.slots.size);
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
    if (lv % PER_CHAPTER === 0) {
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
      if (this.slots.size < data.n) this.load(data.lv);
      else for (const [sid, slot] of this.slots) if (!this.dog(sid)) this.spawnDog(sid, slot, this.free());
      this.game.state.tries = tries;
    });
  }

  private fresh(): void {
    const s = this.game.state;
    s.phase = PHASE.play;
    s.skip = [];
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

  private seat(player: HostedPlayer): void {
    if (!this.game.started || !this.world.data) return;
    if (player.spectating) return this.unseat(player.sid);
    if (this.slots.has(player.sid) || this.slots.size >= SEATS) return;
    const taken = new Set(this.slots.values());
    let slot = 0;
    while (taken.has(slot)) slot++;
    this.slots.set(player.sid, slot);
    this.chapter.whole = false;
    this.game.state.pts[player.sid] ??= 0;
    if (this.game.state.phase === PHASE.play && !this.moving) this.wait(player.sid);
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

  private roomy(friend: { parent: number | null }, mine?: { id: number }): boolean {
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
    if (s.skip.includes(sid)) s.skip = s.skip.filter((v) => v !== sid);
    if (s.redo.includes(sid)) s.redo = s.redo.filter((v) => v !== sid);
    if (this.slots.size === 0) {
      if (this.game.started) void this.game.abort().catch(() => {});
      return;
    }
    if (this.moving || !this.world.data || s.phase !== PHASE.play) return;
    const dogs = this.world.all("dog");
    if (dogs.length > 0 && dogs.every((d) => d.in === 1)) this.advance(true);
    else this.load(this.world.data.lv);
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
    s.skip = [];
    s.redo = [];
    this.again();
  }

  private vote(sid: string, list: "skip" | "redo"): void {
    const s = this.game.state;
    if (!this.slots.has(sid) || s.phase !== PHASE.play || this.moving || !this.world.data) return;
    const votes = s[list];
    s[list] = votes.includes(sid) ? votes.filter((v) => v !== sid) : [...votes, sid];
    if (s[list].length * 2 < this.slots.size + (this.slots.size > 1 ? 1 : 0)) return;
    if (list === "skip") this.advance(false);
    else {
      s.phase = PHASE.dead;
      s.who = "";
      s.why = -1;
      s.skip = [];
      s.redo = [];
      this.again();
    }
  }

  private check(): void {
    if (!this.world.data) return;
    if (this.moving) return;
    this.settle();
    const dogs = this.world.all("dog");
    if (dogs.length > 0 && dogs.every((d) => d.in === 1)) this.advance(true);
  }

  private advance(won: boolean): void {
    if (this.moving || !this.world.data) return;
    this.moving = true;
    const s = this.game.state;
    const lv = this.world.data.lv;
    if (won) {
      for (const sid of this.slots.keys()) s.pts[sid] = (s.pts[sid] ?? 0) + LEVEL_PTS;
      this.chapter.ms += this.game.now() - s.at;
    } else this.chapter.whole = false;
    s.skip = [];
    s.redo = [];
    const next = lv + 1;
    const chapterEnd = next % PER_CHAPTER === 0;
    if (chapterEnd && this.chapter.whole) {
      const pack = this.seated().filter((p) => this.slots.has(p.sid));
      saveTime(this.scores, Math.floor(lv / PER_CHAPTER), pack, this.chapter.ms);
    }
    if (next >= s.last) {
      s.phase = PHASE.finish;
      this.game.after(FINISH_MS, () => this.finish());
      return;
    }
    s.phase = PHASE.clear;
    this.game.after(chapterEnd ? CHAPTER_MS : CLEAR_MS, () => this.load(next));
  }

  private finish(): void {
    const s = this.game.state;
    const ranking = [...this.slots.keys()].sort((a, b) => (s.pts[b] ?? 0) - (s.pts[a] ?? 0));
    const scores: Record<string, number> = {};
    for (const sid of ranking) scores[sid] = s.pts[sid] ?? 0;
    void this.game.end({ ranking, outcome: "win", scores }).catch(() => {
      if (this.game.started && s.phase === PHASE.finish) this.game.after(AGAIN_MS, () => this.finish());
    });
  }
}
