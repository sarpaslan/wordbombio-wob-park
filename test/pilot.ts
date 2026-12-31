import assert from "node:assert/strict";
import def, { chaseAt, clockOf } from "../client/world.js";
import { DOG_H, DOG_W } from "../client/levels.js";
import type { Bot, Moves, Pack } from "./play.js";

interface Thing {
  id: number;
  kind: string;
  owner: string | null;
  parent: number | null;
  x: number;
  y: number;
  [field: string]: number | string | null;
}
interface Look {
  x: number;
  y: number;
  vx: number;
  ground: boolean;
  t: number;
}
interface Act {
  move: number;
  jump?: boolean;
  done?: boolean;
}
type Policy = (s: Look) => Act;
interface Leg {
  y?: number;
  from?: number;
  hold?: number;
  tol?: number;
  ms?: number;
  stay?: number;
  wait?: number;
  drift?: number;
  sure?: number;
  ride?: boolean;
  loose?: boolean;
  pass?: boolean;
  when?: () => boolean;
  until?: () => boolean;
}

const OWN = Object.keys(def.kinds.dog.own ?? {});
type Stepper = (me: Thing, input: { move: number; jump: boolean }, w: Dream) => void;
type Placer = (me: Thing, tick: number, w: Dream) => void;
const stepDog = def.kinds.dog.step as unknown as Stepper;
const PLACED: Record<string, Placer> = { lift: def.kinds.lift.at as unknown as Placer, knot: def.kinds.knot.at as unknown as Placer };

class Dream {
  tick: number;
  readonly data: unknown;
  readonly things = new Map<number, Thing>();
  readonly lists = new Map<string, Thing[]>();
  readonly me: Thing;
  constructor(pup: Pup, shift: number, readonly hope: number) {
    const { view } = pup.bot;
    this.data = view.data;
    this.tick = Math.floor(pup.me.tick) + shift;
    for (const e of view.entities) {
      if (e.kind === "bomb") continue;
      const own: Thing = { id: e.id, kind: e.kind, owner: e.owner, parent: e.parent, x: e.x, y: e.y };
      for (const [k, v] of Object.entries(e.fields)) own[k] = Number(v);
      this.things.set(e.id, own);
      const list = this.lists.get(e.kind);
      if (list) list.push(own);
      else this.lists.set(e.kind, [own]);
    }
    for (const e of view.entities) {
      const up = e.parent === null || e.parent === undefined ? null : view.get(e.parent);
      const own = this.things.get(e.id);
      if (!own || !up) continue;
      own.x = e.x - up.x;
      own.y = e.y - up.y;
    }
    const me = this.things.get(pup.me.id);
    assert.ok(me);
    for (const k of OWN) me[k] = 0;
    me.gr = pup.ground ? 1 : 0;
    me.co = 6;
    me.vx = pup.ground ? Math.max(-7, Math.min(7, pup.vx - pup.belt())) : pup.vx;
    me.pp = me.parent === null ? 0 : me.parent + 1;
    me.wx = pup.x;
    me.wy = pup.y;
    me.nw = 0;
    this.me = me;
  }
  all(kind: string): Thing[] {
    return this.lists.get(kind) ?? [];
  }
  get(id: number): Thing | null {
    return this.things.get(id) ?? null;
  }
  cue(): void {}
  remove(): void {}
  tickOf(): number {
    return this.tick;
  }
  place(e: Thing): { x: number; y: number } {
    let { x, y } = e;
    for (let p = e.parent === null ? null : this.get(e.parent); p; p = p.parent === null ? null : this.get(p.parent)) {
      x += p.x;
      y += p.y;
    }
    return { x, y };
  }
  step(act: Act, t: number): void {
    for (const kind of ["lift", "knot"]) for (const e of this.all(kind)) PLACED[kind](e, this.tick, this);
    for (const d of this.all("dog")) if (d !== this.me && d.parent === null && Math.abs(Number(d.mv)) > 1 && t < ((d.x - this.me.x) * Number(d.mv) < 0 ? 24 : this.hope)) d.x += Number(d.mv) / 60;
    stepDog(this.me, { move: act.move, jump: act.jump === true }, this);
    this.tick++;
  }
}

const sign = (v: number, near: number) => (Math.abs(v) < near ? 0 : Math.sign(v));

function walking(to: number, tol: number): Policy {
  return (s) => {
    const off = to - s.x;
    return { move: sign(off - s.vx * 0.04, 0.12), done: s.ground && Math.abs(off) < tol };
  };
}

export function leaping(to: number, from: number | undefined, hold: number, drift?: number): Policy {
  let t0 = -1;
  let flew = false;
  return (s) => {
    if (t0 < 0) {
      if (from !== undefined && Math.sign(to - from) * (from - s.x) > 0) return { move: Math.sign(to - from), jump: false };
      t0 = s.t;
    }
    const age = s.t - t0;
    if (!s.ground) flew = true;
    const off = to - s.x - s.vx * Math.abs(s.vx) * 0.008;
    const move = drift !== undefined && age < drift ? 0 : sign(off, 0.15);
    return { move, jump: age < hold, done: age > 5 && flew && s.ground };
  };
}

export class Pup {
  vx = 0;
  side = -1;
  quiet = false;
  says = () => "";
  private was = { x: 0, t: -1 };
  constructor(readonly crew: Crew, readonly bot: Bot) {}
  get p(): Pack {
    return this.bot.pack;
  }
  get me() {
    return this.bot.me;
  }
  get L() {
    return this.p.level;
  }
  get x(): number {
    return this.me.x;
  }
  get y(): number {
    return this.me.y;
  }
  get up(): boolean {
    return Boolean(this.me.fields.up);
  }
  get ground(): boolean {
    const a = Number(this.me.fields.a);
    return a < 2 || a === 4;
  }
  get home(): boolean {
    return Boolean(this.me.fields.in);
  }
  get clock(): number {
    return clockOf(this.bot.view.data, this.me.tick);
  }
  kind(name: string) {
    return this.bot.view.entities.filter((e) => e.kind === name);
  }
  friends() {
    return this.kind("dog").filter((d) => !d.mine && !d.fields.in);
  }
  belt(): number {
    const { x, y } = this;
    const s = this.L.solids.find((q) => q.belt && Math.abs((this.up ? q.y + q.h : q.y) - y) < 0.05 && x > q.x && x < q.x + q.w);
    return s?.belt ?? 0;
  }
  track(): void {
    const { x, tick } = this.me;
    if (this.was.t >= 0 && tick > this.was.t && tick - this.was.t < 6) this.vx = ((x - this.was.x) * 60) / (tick - this.was.t);
    this.was = { x, t: tick };
  }
  look(t: number): Look {
    return { x: this.x, y: this.y, vx: this.vx, ground: this.ground, t };
  }
  dream(policy: Policy, shift: number, limit: number, stay: number, hope = 0) {
    const w = new Dream(this, shift, hope);
    const { me } = w;
    let left = stay;
    let done = false;
    let t = 0;
    let at = w.place(me);
    for (; t < limit && left > 0; t++) {
      const air = Number(me.a) === 2 || Number(me.a) === 3 || me.gr !== 1;
      const act = done ? { move: 0 } : policy({ x: at.x, y: at.y, vx: Number(me.vx), ground: !air, t });
      if (!done && act.done) {
        done = true;
        at = w.place(me);
        continue;
      }
      if (done) left--;
      w.step(act, t);
      if (me.dd) return { alive: false, done, x: at.x, y: at.y, t, end: at.y };
      if (!done) at = w.place(me);
    }
    return { alive: true, done, x: at.x, y: at.y, t, end: w.place(me).y };
  }
  safe(make: () => Policy, to: number | null, { y, tol = 0.6, stay = 20, sure = 3, loose }: Leg, limit = 200): boolean {
    for (const shift of sure && (this.L.beat || this.L.movers.length || this.near(this.x, to ?? this.x, 9)) ? [-sure, sure] : [0]) {
      const r = this.dream(make(), shift, limit, stay);
      if (!r.alive) return false;
      if (to !== null && (!r.done || Math.abs(r.x - to) > tol || (y !== undefined && (Math.abs(r.y - y) > 0.3 || (loose !== true && Math.abs(r.end - y) > 0.3))))) return false;
    }
    return true;
  }
  near(x0: number, x1: number, high = 5): boolean {
    const { L, y } = this;
    const lo = Math.min(x0, x1) - 1.5;
    const hi = Math.max(x0, x1) + 1.5;
    for (const z of L.stomps) if (z.x < hi && z.x + z.w > lo && z.y < y && z.y + z.h + z.drop > y - high) return true;
    for (const z of L.saws) for (const [dx, dy] of z.path) if (z.x + dx + z.r > lo && z.x + dx - z.r < hi && Math.abs(z.y + dy - y) < high + z.r) return true;
    if (!L.chase) return false;
    const ball = chaseAt(L.chase, this.clock, { x: 0, y: 0 });
    return Math.abs(ball.y - y) < 9 && ball.x > lo - 11 && ball.x < hi + 11;
  }
  calm(to: number): boolean {
    const dir = Math.sign(to - this.x);
    const end = this.x + dir * Math.min(9, Math.abs(to - this.x));
    if (this.near(this.x, end)) return false;
    let at = this.x;
    for (let k = 0; k < 9 && (end - at) * dir > 0; k++) {
      const s = this.L.solids.find((q) => q.beat === undefined && q.flip === undefined && q.team === undefined && Math.abs((this.up ? q.y + q.h : q.y) - this.y) < 0.02 && at >= q.x - 0.01 && at <= q.x + q.w + 0.01 && (dir > 0 ? q.x + q.w > at + 0.01 : q.x < at - 0.01));
      if (!s) return false;
      at = dir > 0 ? s.x + s.w : s.x;
    }
    return true;
  }
  brave(to: number, tol: number, stay: number, sure: number, hope: number, turn = -1): boolean {
    let walk = Infinity;
    let rest = Infinity;
    const at = this.x;
    const shifts = sure ? [-sure, sure] : [0];
    for (const shift of shifts) {
      const r = this.dream(walking(to, tol), shift, 190, stay, hope);
      if (!r.alive) walk = Math.min(walk, r.t);
      if (!r.alive && turn < 0) return false;
    }
    if (walk === Infinity) return true;
    for (const shift of sure ? [-sure, sure] : [0]) {
      const r = this.dream((s) => ({ move: sign(at - s.x, this.belt() ? 0.12 : 0.3) }), shift, 190, stay);
      if (!r.alive) rest = Math.min(rest, r.t);
    }
    return walk > rest;
  }
  refuge(first: number): number {
    const v = this.belt();
    for (const at of [first, this.x, this.x - 0.8, this.x + 0.8, this.x - 1.6, this.x + 1.6, this.x - 2.4, this.x + 2.4, this.x - 3.4, this.x + 3.4]) {
      if ([-0.5, 0.5].every((d) => this.dream((s) => ({ move: sign(at + d - s.x, v ? 0.12 : 0.3) }), 0, 180, 9).alive)) return at;
    }
    return first;
  }
  why(to: number, y: number, { from, hold = 24, drift, sure = 3, stay = 20 }: Leg): string {
    const said = [this.crew.free(this, to, y) ? "" : "taken"];
    for (const shift of [-sure, 0, sure]) {
      const r = this.dream(leaping(to, from, hold, drift), shift, 200, stay);
      said.push(`${r.alive ? "" : "dead "}${r.done ? "" : "flying "}${r.x.toFixed(2)},${r.y.toFixed(2)}`);
    }
    return said.join(" ");
  }
  keep(x: number): void {
    this.bot.press(false);
    const off = x - this.x;
    const v = this.belt();
    this.bot.move(Math.abs(off) < (v ? 0.12 : 0.3) ? 0 : Math.sign(off));
  }
  *follow(policy: Policy, ms = 6000): Moves {
    let stuck = 0;
    for (let t = 0; ; t += 0.96) {
      stuck = this.ground && Math.abs(this.vx) < 0.5 ? stuck + 1 : 0;
      if (stuck > 40 || Number(this.me.fields.br) || (t > 170 && this.L.springs.length > 0)) break;
      if (t * 16 > ms) throw new Error(`${this.crew} ${this.bot.sid} never finished a move, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      const act = policy(this.look(t));
      if (act.done) break;
      this.bot.move(act.move);
      this.bot.press(act.jump === true);
      yield;
    }
    this.bot.press(false);
    this.bot.move(0);
    yield;
    yield;
  }
  *wait(cond: () => boolean, what = "something", x?: number, ms = 60000): Moves {
    for (let left = ms; !cond(); left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} waited too long for ${what} at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      this.keep(x ?? this.x);
      yield;
    }
    this.bot.move(0);
  }
  get rides(): boolean {
    const { parent } = this.me;
    return parent !== null && parent !== undefined && this.bot.view.get(parent)?.kind === "dog";
  }
  deck(x: number, y: number): boolean {
    const on = this.L.solids.filter((s) => Math.abs(s.y - y) < 0.1);
    return on.length === 0 || on.some((s) => x > s.x - 0.3 && x < s.x + s.w + 0.3);
  }
  *off(dir = this.side): Moves {
    for (const calm of [true, false]) {
      for (const d of [1.9 * dir, 2.6 * dir, 3.4 * dir, 4.6 * dir, -1.9 * dir, -2.6 * dir, -3.2 * dir]) {
        const to = this.x + d;
        if ((calm && this.near(to, to)) || this.L.springs.some((z) => Math.abs(z.x + 1 - to) < 2.4) || this.L.barrels.some((z) => Math.abs(z.x - to) < 3.4 && Math.abs(z.y - this.y) < 7)) continue;
        const make = () => leaping(to, undefined, 5);
        const stay = this.near(this.x - 6, this.x + 6) ? 215 : 20;
        if (![0, 5].every((shift) => {
          const r = this.dream(make(), shift, 330, stay);
          return r.alive && r.done && Math.abs(r.y - this.y) >= 0.5 && this.deck(r.x, r.y);
        })) continue;
        yield* this.follow(make());
        return;
      }
    }
    if (!this.near(this.x - 6, this.x + 6) && this.me.tick % 40 < 2) {
      const make = () => leaping(this.x - 3 * dir, undefined, 12);
      const r = this.dream(make(), 0, 200, 20);
      if (r.alive && r.done) yield* this.follow(make());
    }
    yield;
  }
  *go(to: number, { tol = 0.35, ms = 40000, stay = 12, sure = 3, ride = false, pass = true, until, when }: Leg = {}): Moves {
    let moving = false;
    let stuck = 0;
    let anchor = this.x;
    for (let left = ms, k = this.bot.i; ; left -= 16, k++) {
      if (until?.()) break;
      const off = to - this.x;
      if (this.ground && Math.abs(off) < tol) break;
      if (this.ground && this.rides && !ride && !this.quiet) yield* this.off(Math.sign(off));
      if (left <= 0) throw new Error(`${this.crew} ${this.bot.sid} never walked to ${to.toFixed(1)}, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      if (k % (moving ? 4 : 8) === 0) {
        const was = moving;
        moving = (!when || when()) && (this.calm(to) || this.brave(to, tol, stay, sure, moving ? 45 : 0, moving ? 1 : -1));
        if (!moving && (was || k % 32 === 0)) anchor = this.refuge(anchor);
      }
      if (moving) {
        this.bot.press(false);
        this.bot.move(sign(off - this.vx * 0.04, 0.12));
        anchor = this.x;
        const dir = Math.sign(off);
        const jam = !this.quiet && (pass || Math.abs(off) > 4) && !this.L.springs.some((z) => Math.abs(z.x + 1 - this.x) < 6 && Math.abs(z.y - this.y) < 2) && this.ground && Math.abs(this.vx) < 0.6 && Math.abs(off) > 1.4 && this.friends().some((d) => (d.x - this.x) * dir > 0 && Math.abs(d.x - this.x) < 1.75 && Math.abs(d.y - this.y) < 0.6 && Math.abs(Number(d.fields.mv)) < 1) && !this.near(this.x - 5, this.x + 5);
        stuck = jam ? stuck + 1 : 0;
        if (stuck > 30) {
          stuck = 0;
          const over = this.x + dir * 3.6;
          const r = this.dream(leaping(over, undefined, 24), 0, 140, 40);
          if (r.alive) yield* this.follow(leaping(over, undefined, 24));
        }
      } else this.keep(anchor);
      yield;
    }
    this.bot.move(0);
    yield;
  }
  *leap(to: number, leg: Leg = {}): Moves {
    const { hold = 24, tol = 1.5, ms = 40000, wait = this.x, drift, until, when } = leg;
    const y = leg.y ?? this.y;
    let from = leg.from;
    this.says = () => this.why(to, y, { ...leg, from });
    for (let left = ms, k = this.bot.i; ; left -= 16, k++) {
      if (until?.()) return;
      if (this.ground && this.rides && !leg.ride) yield* this.off();
      if (this.ground && !leg.ride && Math.abs(this.y - y) < 2 && leg.from !== undefined && (this.x - to) * Math.sign(to - leg.from) > 0) return;
      if (left <= 0) throw new Error(`${this.crew} ${this.bot.sid} never leapt to ${to.toFixed(1)}, ${y.toFixed(1)} from ${this.x.toFixed(2)}, ${this.y.toFixed(2)}, ${this.why(to, y, leg)}`);
      if (k % 3 === 0 && this.ground && (!when || when()) && this.crew.free(this, to, y) && this.safe(() => leaping(to, from, hold, drift), to, { ...leg, y, tol })) {
        this.crew.claims.set(this, { x: to, y });
        yield* this.follow(leaping(to, from, hold, drift));
        this.crew.claims.delete(this);
        if (Math.abs(this.y - y) < 0.4 && Math.abs(this.x - to) < tol + 0.6) return;
        if (leg.from !== undefined) from = (leg.from - this.x) * Math.sign(to - leg.from) > -0.8 && Math.abs(this.y - y) < 3 ? leg.from : undefined;
      }
      const tired = from !== undefined && ms - left > 2600 && Math.floor((ms - left) / 1700) % 2 === 1;
      this.keep(tired && from !== undefined ? from - Math.sign(to - from) * 1.9 : from === undefined && leg.from !== undefined ? this.x : wait);
      yield;
    }
  }
  *climb(stops: [number, number, Leg?][], ms = 60000): Moves {
    const last = stops.length - 1;
    for (const t0 = this.me.tick; ; ) {
      if ((this.me.tick - t0) * 16 > ms) throw new Error(`${this.crew} ${this.bot.sid} never climbed, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      if (!this.ground) {
        yield;
        continue;
      }
      let i = -1;
      stops.forEach(([x, y], k) => {
        if (Math.abs(y - this.y) < 0.35 && Math.abs(x - this.x) < 6) i = k;
      });
      if (i === last) return;
      if (i < 0) {
        if (this.rides) yield* this.off();
        else {
          const gap = ([x, y]: [number, number, Leg?]) => Math.abs(x - this.x) + Math.abs(y - this.y);
          const near = stops.filter(([, y]) => y > this.y - 0.4).sort((a, b) => gap(a) - gap(b))[0] ?? stops[0];
          let some = 90;
          yield* this.go(near[0], { until: () => some-- < 0 });
        }
        yield;
        continue;
      }
      let [x, y, leg] = stops[i + 1];
      let left = 160;
      if (y === stops[i][1]) {
        yield* this.go(x, { until: () => left-- < 0 });
        if (Math.abs(this.x - x) < 0.6 && i + 1 === last) return;
        if (Math.abs(this.x - x) >= 0.6) continue;
        i++;
        [x, y, leg] = stops[i + 1];
        left = 160;
      }
      if (Math.abs(this.x - stops[i][0]) > 1 && leg?.from === undefined) yield* this.go(stops[i][0], { until: () => left-- < 0 });
      left = 160;
      if (leg?.from !== undefined && (this.x - leg.from) * Math.sign(x - leg.from) > 0.3) yield* this.go(leg.from - Math.sign(x - leg.from) * 0.9, { until: () => left-- < 0 });
      left = 160;
      yield* this.leap(x, { tol: 2.2, ...leg, y, until: () => left-- < 0 });
    }
  }
  *dash(stops: [number, number?][], y: number, leg: Leg = {}): Moves {
    const { ms = 40000, wait = this.x, when, hold = 24 } = leg;
    const last = stops[stops.length - 1][0];
    const make = (): Policy => {
      const legs = stops.map(([to, from]) => leaping(to, from, hold));
      let i = 0;
      let t0 = 0;
      return (s) => {
        const act = legs[i]({ ...s, t: s.t - t0 });
        if (!act.done || i === legs.length - 1) return act;
        i++;
        t0 = s.t + 1;
        return { move: Math.sign(stops[i][0] - s.x), jump: false };
      };
    };
    this.says = () => `dash ${JSON.stringify(this.dream(make(), 0, 500, 12))}`;
    for (let left = ms, k = this.bot.i; ; left -= 16, k++) {
      if (left <= 0) throw new Error(`${this.crew} ${this.bot.sid} never dashed to ${last}, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      if (k % 3 === 0 && this.ground && (!when || when()) && this.crew.free(this, last, y) && this.safe(make, last, { tol: 1.5, stay: 12, ...leg, y }, 500)) {
        this.crew.claims.set(this, { x: last, y });
        yield* this.follow(make(), 9000);
        this.crew.claims.delete(this);
        if (Math.abs(this.x - last) < 2.2 && Math.abs(this.y - y) < 0.4) return;
      }
      this.keep(wait);
      yield;
    }
  }
  *step(to: number, leg: Leg = {}): Moves {
    const { tol = 0.35, ms = 40000, wait = this.x, when, until } = leg;
    const y = leg.y ?? this.y;
    this.says = () => {
      const r = this.dream(walking(to, tol), 0, 200, 20);
      return `step to ${to}, ${y}: ${r.alive} ${r.done} ${r.x.toFixed(2)},${r.y.toFixed(2)} end ${r.end.toFixed(2)}`;
    };
    for (let left = ms, k = this.bot.i; ; left -= 16, k++) {
      if (until?.()) return;
      if (left <= 0) throw new Error(`${this.crew} ${this.bot.sid} never stepped to ${to.toFixed(1)}, ${y.toFixed(1)}, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      if (k % 3 === 0 && this.ground && (!when || when()) && (leg.ride || this.crew.free(this, to, y)) && this.safe(() => walking(to, tol), to, { ...leg, y, tol })) {
        this.crew.claims.set(this, { x: to, y });
        yield* this.follow(walking(to, tol));
        this.crew.claims.delete(this);
        if (Math.abs(this.x - to) < tol + 0.3) return;
      }
      this.keep(wait);
      yield;
    }
  }
  *drop(dir: number, lip: number, to: number, y: number): Moves {
    const make = (): Policy => {
      const y0 = this.y;
      let flew = false;
      return (s) => {
        if (s.y > y0 + 0.15) flew = true;
        return { move: flew ? sign(to - s.x - s.vx * 0.07, 0.12) : (lip - s.x) * dir < 0.4 && s.vx * dir > 3.5 ? 0 : dir, done: flew && s.ground };
      };
    };
    for (let left = 1800; Math.abs(this.y - y) > 0.3; left--) {
      if (left <= 0) throw new Error(`${this.crew} ${this.bot.sid} never dropped to ${to}, ${y} (${this.crew.free(this, to, y)} ${JSON.stringify(this.dream(make(), 0, 200, 20))}), at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      if (this.ground && left % 3 === 0 && this.crew.free(this, to, y) && this.safe(make, to, { y, tol: 1.2 })) {
        this.crew.claims.set(this, { x: to, y });
        yield* this.follow(make());
        this.crew.claims.delete(this);
      }
      yield;
    }
  }
  *board(i: number, stop: number, slots: number[], off: number, y: number): Moves {
    const seats = this.crew.seats(i, slots.length);
    const side = Math.sign(this.L.movers[i].x - this.x);
    const edge = this.L.movers[i].x + (side > 0 ? -0.9 : this.L.movers[i].w + 0.9);
    let near = 0;
    yield* this.go(edge, { pass: false, until: () => (Math.abs(this.vx) < 0.4 && Math.abs(edge - this.x) < 14 ? ++near : (near = 0)) > 12 });
    let mine = -1;
    yield* this.wait(() => {
      if (this.friends().some((d) => (d.x - this.x) * side > 0 && (edge - d.x) * side > -0.6 && Math.abs(d.y - this.y) < 0.4)) return false;
      mine = seats.indexOf(null);
      if (mine >= 0) seats[mine] = this;
      return mine >= 0;
    }, "a seat on the lift", Math.abs(this.x - edge) < 2 ? edge : this.x);
    const lift = this.L.movers[i];
    yield* this.step(lift.x + slots[mine], { y: stop, tol: 0.5, stay: 3, ride: true });
    yield* this.wait(() => this.ground && Math.abs(this.y - y) < 0.12, "the lift to arrive", lift.x + slots[mine]);
    yield* this.go(off, { until: () => Math.abs(this.x - lift.x - lift.w / 2) > lift.w / 2 + 0.8 });
    seats[mine] = null;
  }
  *line(x: number, leg: Leg = {}): Moves {
    let still = 0;
    yield* this.go(x, {
      tol: 0.4,
      pass: false,
      ...leg,
      until: () => {
        const dir = Math.sign(x - this.x);
        still = this.ground && Math.abs(this.x - x) < 14 && Math.abs(this.vx) < 0.5 && this.friends().some((d) => (d.x - this.x) * dir > 0 && Math.abs(d.x - this.x) < 1.9 && Math.abs(d.y - this.y) < 0.4) ? still + 1 : 0;
        return still > 12;
      },
    });
  }
  *mount(on: Pup): Moves {
    const side = this.x < on.x ? -1 : 1;
    yield* this.go(on.x + side * 2.2, { tol: 0.4 });
    yield* this.leap(on.x, { y: on.y - DOG_H, tol: 0.7, hold: 24 });
  }
  bomb(i: number) {
    const b = this.bot.view.entities.find((e) => e.kind === "bomb" && Number(e.fields.i) === i);
    assert.ok(b);
    return b;
  }
  holds(i: number): boolean {
    return this.bomb(i).parent === this.me.id;
  }
  broken(i: number): boolean {
    return this.bot.view.entities.some((e) => e.kind === "wall" && Number(e.fields.i) === i && Boolean(e.fields.br));
  }
  *take(i: number, stand?: number): Moves {
    const { x, y } = this.L.bombs[i];
    const side = this.x < x ? -1 : 1;
    for (let tries = 0; tries < 8 && !this.holds(i); tries++) {
      yield* this.go(stand ?? x + side * 3.4, { tol: stand === undefined ? 0.5 : 0.15 });
      yield* this.leap(x + side * 0.6, { y, tol: 1.9, until: () => this.holds(i) });
      if (Math.abs(this.y - y) < 0.3) yield* this.go(x + side * 0.9, { until: () => this.holds(i) });
      yield* this.bot.pause(100);
    }
    assert.ok(this.holds(i), `${this.bot.sid} never got the bomb`);
  }
  *plant(i: number, wall: number, back: number): Moves {
    const w = this.L.walls[wall];
    const side = this.x < w.x ? -1 : 1;
    yield* this.go(side < 0 ? w.x - 0.95 : w.x + w.w + 0.95, { tol: 0.1, until: () => this.bomb(i).fields.st !== 1 });
    assert.ok(Number(this.bomb(i).fields.st) === 2, `${this.bot.sid} planted no bomb at ${this.x}, ${this.y}`);
    yield* this.go(back);
    yield* this.wait(() => this.broken(wall), "the wall to break", back);
  }
  *hand(i: number, to: Pup, x: number): Moves {
    yield* this.go(x, { tol: 0.2 });
    for (let tries = 0; tries < 12 && !to.holds(i); tries++) {
      this.bot.press(false);
      yield* this.wait(() => this.ground, "the ground", x);
      yield* this.go(x, { tol: 0.2 });
      yield* this.bot.pause(40);
      this.bot.press(true);
      for (let t = 0; t < 30 && !to.holds(i); t++) yield;
    }
    this.bot.press(false);
    assert.ok(to.holds(i), `${this.bot.sid} never handed the bomb over`);
  }
  lit(word: number, k: number): boolean {
    return this.bot.view.entities.some((e) => e.kind === "spell" && Number(e.fields.i) === word && ((Number(e.fields.m) >> k) & 1) === 1);
  }
  read(word: number): number {
    const m = Number(this.bot.view.entities.find((e) => e.kind === "spell" && Number(e.fields.i) === word)?.fields.m ?? 0);
    return m.toString(2).split("1").length - 1;
  }
  *knock(word: number, k: number): Moves {
    const b = this.L.words[word].blocks[k];
    const x = b.x + b.w / 2;
    for (let tries = 0; tries < 10 && !this.lit(word, k); tries++) {
      yield* this.go(x, { tol: 0.45, ride: true });
      this.bot.press(true);
      for (let t = 0; t < 26 && !this.lit(word, k); t++) {
        this.bot.move(sign(x - this.x, 0.2));
        yield;
      }
      this.bot.press(false);
      yield* this.wait(() => this.ground, "the ground", x);
    }
    assert.ok(this.lit(word, k), `${this.bot.sid} never knocked at letter ${k} of ${word}, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
  }
  alone(x0: number, x1: number): boolean {
    const mine = this.x > x0 && this.x < x1;
    return mine || !this.friends().some((d) => d.x > x0 && d.x < x1 && Math.abs(d.y - this.y) < 4);
  }
  *enter(when?: () => boolean): Moves {
    const { door } = this.L;
    assert.ok(door);
    yield* this.go(door.x + door.w / 2, { tol: 0.2, when, until: () => this.home });
    yield* this.bot.wait(() => this.home, 4000, "the door to take it in");
  }
}

export class Crew {
  readonly pups: Pup[];
  readonly claims = new Map<Pup, { x: number; y: number }>();
  constructor(readonly p: Pack) {
    this.pups = p.bots.map((b) => new Pup(this, b)).sort((a, b) => b.x - a.x);
    p.frames.push(() => this.pups.forEach((q) => q.track()));
  }
  private readonly rides = new Map<number, (Pup | null)[]>();
  seats(i: number, n: number): (Pup | null)[] {
    const seats = this.rides.get(i * 10 + n) ?? Array.from({ length: n }, () => null);
    this.rides.set(i * 10 + n, seats);
    return seats;
  }
  free(me: Pup, x: number, y: number): boolean {
    for (const [q, c] of this.claims) if (q !== me && Math.abs(c.x - x) < DOG_W + 0.3 && Math.abs(c.y - y) < 1.4) return false;
    return true;
  }
  *tower(x: number, team: Pup[], side = 1): Moves {
    for (const q of [...team].sort((a, b) => a.y - b.y)) for (let k = 0; k < 6 && q.rides; k++) yield* q.off(-side);
    const far = (q: Pup) => ((q.x - x) * side > 0.4 ? -100 : 0) + Math.abs(q.x - x);
    team.sort((a, b) => far(a) - far(b));
    if ((team[0].x - x) * side > 0.4 && team.slice(1).some((q) => (q.x - x) * side < 0.4 && (q.x - x) * side > -1.6)) for (let k = team.length - 1; k > 0; k--) yield* team[k].go(x - (2 + 1.55 * k) * side, { tol: 0.5, pass: false });
    yield* team[0].go(x, { tol: 0.2, pass: false });
    for (let k = 1; k < team.length; k++) {
      const q = team[k];
      const seat = () => team[k - 1].x + 0.45 * side;
      const t0 = q.me.tick;
      while (!(q.ground && Math.abs(q.y - team[k - 1].y + DOG_H) < 0.2 && Math.abs(q.x - seat()) < 0.3)) {
        if (q.me.tick - t0 > 1500) throw new Error(`${this} ${q.bot.sid} never got on the tower`);
        let j = -1;
        team.slice(0, k).forEach((d, i) => {
          if (q.ground && Math.abs(q.y - d.y + DOG_H) < 0.2 && Math.abs(q.x - d.x) < DOG_W) j = i;
        });
        if (j === k - 1) {
          for (let left = 26; left > 0 && Math.abs(q.x - seat()) > 0.2; left--) {
            q.bot.move(Math.sign(seat() - q.x));
            yield;
          }
          break;
        }
        const next = team[j + 1];
        const to = j + 1 === k - 1 ? seat() : next.x - 1.22 * side;
        const far = (x - q.x) * side;
        let left = 90;
        if (j < 0 && (far > 3.2 || far < 1.8 || Math.abs(q.y - team[0].y) > 0.2)) yield* q.go(x - 2.4 * side, { tol: 0.4, pass: false, until: () => left-- < 0 });
        left = 120;
        yield* q.leap(to, { y: next.y - DOG_H, tol: j + 1 === k - 1 ? 1.25 : 0.27, ride: true, until: () => left-- < 0 });
      }
      q.bot.move(0);
    }
  }
  leave(first?: Pup, gap = 2.6, zone?: [number, number]): void {
    const { door } = this.L;
    assert.ok(door);
    const mid = door.x + 1;
    for (const q of [...this.pups].sort((a, b) => a.y - b.y)) for (let k = 0; k < 5 && q.rides; k++) this.p.play(q.off(-1));
    const order = [...this.pups].sort((a, b) => (a === first ? -1 : b === first ? 1 : Math.abs(a.x - mid) - Math.abs(b.x - mid)));
    this.p.play(
      ...order.map(function* (q, i): Moves {
        const behind = (space: number) => i === 0 || order[i - 1].home || (order[i - 1].x - q.x) * Math.sign(mid - q.x) > space;
        yield* q.wait(() => behind(gap), "its turn");
        yield* q.enter(() => (Math.abs(mid - q.x) > 5 || behind(1.6)) && (!zone || q.alone(...zone)));
      }),
    );
  }
  each(moves: (q: Pup, i: number) => Moves): void {
    this.p.play(...this.pups.map(moves));
  }
  get L() {
    return this.p.level;
  }
  toString(): string {
    return this.pups.map((q) => `${q.bot.sid}:${q.home ? "in" : `${q.x.toFixed(1)},${q.y.toFixed(1)}`} ${q.says()}`).join(" ");
  }
}

export function* all(...moves: Moves[]): Moves {
  let live = moves;
  while (live.length) {
    live = live.filter((m) => !m.next().done);
    if (live.length) yield;
  }
}

export const secs = (p: Pack) => clockOf(p.t.game.world.data, p.t.game.world.tick) / 60;
