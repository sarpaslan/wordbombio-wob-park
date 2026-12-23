import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, JUMP, startOf, type Rect, type Stomp } from "../client/levels.js";
import { chaseAt, clockOf, pathAt, stompAt } from "../client/world.js";
import { clears, noErrors, Pack, park, type Bot, type Moves, type Solution, where } from "./play.js";

afterEach(noErrors);

const HALF = DOG_W / 2;
const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];

interface Way {
  tol?: number;
  hold?: number;
  calm?: boolean;
  until?: () => boolean;
}

const spot = { x: 0, y: 0 };

class Pup {
  held = -64;
  constructor(readonly p: Pack, readonly bot: Bot) {}

  get world() {
    return this.p.t.client(this.bot.sid).world;
  }
  get me() {
    const m = this.world.mine;
    assert.ok(m);
    return m;
  }
  get x(): number {
    return this.me.x;
  }
  get y(): number {
    return this.me.y;
  }
  get ground(): boolean {
    return this.me.fields.a !== 2 && this.me.fields.a !== 3;
  }
  get free(): boolean {
    return this.held <= -48;
  }
  get home(): boolean {
    return Boolean(this.me.fields.in);
  }
  get L() {
    return this.p.level;
  }
  kind(name: string) {
    return this.world.entities.filter((e) => e.kind === name);
  }
  others() {
    return this.kind("dog").filter((d) => !d.mine && !d.fields.in);
  }
  boxes(): Rect[] {
    const L = this.L;
    const out: Rect[] = [...L.solids];
    for (const c of this.kind("crate")) {
      const s = L.crates[c.fields.i];
      out.push({ x: c.x, y: c.y - s.h, w: s.w, h: s.h });
    }
    for (const l of this.kind("lift")) out.push({ x: l.x, y: l.y, w: L.movers[l.fields.i].w, h: 0.1 });
    return out;
  }
  belt(): number {
    const { x, y } = this;
    const s = this.L.solids.find((q) => q.belt && Math.abs(q.y - y) < 0.05 && x > q.x && x < q.x + q.w);
    return s?.belt ?? 0;
  }
  move(dir: number): void {
    this.bot.move(dir);
  }
  jump(hold = 400): void {
    this.bot.press(true);
    this.held = hold;
  }
  tick(): void {
    if (this.free) return;
    this.held -= 16;
    if (this.held <= 0) this.bot.press(false);
  }
  *hold(x: number): Moves {
    this.keep(x);
    this.tick();
    yield;
  }
  swept(dir: number): boolean {
    return this.others().some((d) => Math.abs(d.y - this.y) < 1 && Math.abs(d.x - this.x) < 1.6 && dir * (d.x - this.x) > 0 && dir * d.fields.mv < -1);
  }
  keep(x: number, line = 0): void {
    let goal = x;
    if (line) {
      for (const d of this.others()) {
        const ahead = line * (d.x - this.x);
        if (Math.abs(d.y - this.y) < 1 && ahead > 0 && line * (goal - d.x + line * 1.75) > 0) goal = d.x - line * 1.75;
      }
    }
    const v = this.belt();
    const off = goal - this.x;
    if (v <= -6.9) return this.move(off < -0.4 ? 0 : 1);
    if (Math.abs(v) < 0.1 && Math.abs(off) < 3 && this.swept(Math.sign(off))) return this.move(0);
    const drift = off * v > 0 ? 0.35 : 0.1;
    this.move(Math.abs(off) < (Math.abs(v) < 0.1 ? 0.3 : drift) ? 0 : Math.sign(off));
  }
  *stay(x: number, until: () => boolean, ms = 40000, what = "a turn"): Moves {
    for (let left = ms; !until(); left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} waited for ${what} at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      yield* this.hold(x);
    }
    this.move(0);
  }
  *pause(ms: number): Moves {
    for (let left = ms; left > 0; left -= 16) {
      this.tick();
      yield;
    }
  }
  floor(x: number, y: number): number {
    let best = Infinity;
    for (const b of this.boxes()) if (x > b.x && x < b.x + b.w && b.y >= y - 0.1) best = Math.min(best, b.y);
    for (const b of this.L.spikes) if (x > b.x - 0.3 && x < b.x + b.w + 0.3 && b.y >= y - 0.1 && b.y < best) return Infinity;
    return best;
  }
  squashed(dir: number, speed: number, goal: number, tall = 1.7): Rect | null {
    const clock = clockOf(this.world.data, this.world.tick);
    const { x, y } = this;
    for (const s of this.L.stomps) {
      if (s.y > y || s.y + s.h + s.drop < y - 1.4) continue;
      const near = dir > 0 ? s.x - 0.6 - x : x - (s.x + s.w + 0.6);
      if (near < -0.4 || near > 2) continue;
      for (let t = 0; t < 200; t++) {
        const at = x + (dir * speed * t) / 60;
        if (at + 0.6 <= s.x || at - 0.6 >= s.x + s.w) {
          if (t > 0 && dir * (at - s.x - s.w / 2) > 0) break;
          continue;
        }
        if (s.y + s.h + stompAt(s, clock + t + 5) > y - tall || s.y + s.h + stompAt(s, clock + t - 5) > y - tall) return s;
      }
      if (!this.crowd(s, dir, goal)) return s;
    }
    return null;
  }
  sawn(dir: number, speed: number): Rect | null {
    const clock = clockOf(this.world.data, this.world.tick);
    const { x, y } = this;
    for (const s of this.L.saws) {
      const near = dir > 0 ? s.x - s.r - 0.6 - x : x - (s.x + s.r + 0.6);
      if (near < -0.4 || near > 2 || Math.abs(s.y - y) > 8) continue;
      for (let t = 0; t < 120; t++) {
        const at = x + (dir * speed * t) / 60;
        for (const k of [-5, 5]) {
          const c = pathAt(s, clock + t + k, spot);
          if (Math.max(Math.abs(c.x - at) - 0.5, 0) ** 2 + Math.max(Math.abs(c.y - y + 0.75) - 0.55, 0) ** 2 < s.r * s.r) return { x: s.x - s.r, y: s.y, w: s.r * 2, h: 1 };
        }
        if (dir * (at - s.x) > s.r + 0.6) break;
      }
    }
    return null;
  }
  breezy(s: Stomp, dir: number): boolean {
    const clock = clockOf(this.world.data, this.world.tick);
    const enter = Math.max(0, dir > 0 ? s.x - 1.6 - this.x : this.x - s.x - s.w - 1.6) / 7;
    for (let t = Math.floor(enter * 60); t < (enter + (s.w + 3.2) / 7) * 60 + 8; t++) if (s.y + s.h + stompAt(s, clock + t) > this.y - 1.7) return false;
    return !this.belt();
  }
  crowd(s: Rect, dir: number, goal: number): boolean {
    let stop = goal;
    const jam = this.others().some((d) => Math.abs(d.y - this.y) < 1 && dir * (d.x - this.x) > 0 && dir * (d.x - this.x) < 14 && d.fields.a !== 1);
    for (const q of this.L.stomps) {
      const edge = dir > 0 ? q.x - 1.8 : q.x + q.w + 1.8;
      if (dir * (edge - s.x) > 0 && dir * (stop - edge) > 0 && Math.abs(q.y - s.y) < 4 && (jam || !this.breezy(q, dir))) stop = edge;
    }
    if (this.others().some((d) => Math.abs(d.y - this.y) < 1 && dir * (d.x - this.x) > 0 && dir * (d.x - this.x) < 2.3)) return false;
    const queue = this.others().filter((d) => Math.abs(d.y - this.y) < 1 && dir * (d.x - this.x) > 0 && dir * (stop + dir * 0.5 - d.x) > 0).length;
    const exit = dir > 0 ? s.x + s.w + 0.9 : s.x - 0.9;
    return dir * (stop - exit) >= queue * 1.8 + (queue ? 1 : 0);
  }
  *to(goal: number | (() => number), { tol = 0.3, hold = 400, calm = false, until }: Way = {}): Moves {
    let left = 60000;
    let still = 0;
    let shy = 0;
    let last = this.x;
    for (;;) {
      if (until?.()) break;
      const x = typeof goal === "number" ? goal : goal();
      const off = x - this.x;
      if (Math.abs(off) < tol && this.ground) break;
      left -= 16;
      if (left <= 0) throw new Error(`${this.bot.sid} never got to ${(typeof goal === "number" ? goal : goal()).toFixed(1)}, stuck at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      const dir = Math.sign(off);
      const { y, ground } = this;
      const v = this.belt();
      const danger = ground ? (this.squashed(dir, v * dir <= -6.9 ? 6 : 7 + dir * v, x, v * dir <= -6.9 ? 4.2 : 1.7) ?? this.sawn(dir, 7 + dir * v)) : null;
      if (danger) {
        this.keep(dir > 0 ? danger.x - 1.8 : danger.x + danger.w + 1.8, dir);
        this.tick();
        yield;
        continue;
      }
      this.move(ground && this.swept(dir) ? 0 : dir);
      still = Math.abs(this.x - last) < 0.02 ? still + 16 : 0;
      last = this.x;
      if (ground && this.free) {
        const block = !calm && still > 500 && ![1, 2, 3, 4].some((k) => this.floor(this.x + dir * k, y) === Infinity) && !this.L.words.some((q) => q.blocks.some((m) => Math.abs(m.x + 1 - this.x) < 5 && m.y < y)) && !this.L.stomps.some((q) => q.y < y && dir * (q.x + q.w / 2 - this.x) > 0 && dir * (q.x + q.w / 2 - this.x) < 10) && this.others().some((d) => Math.abs(d.y - y) < 0.3 && dir * (d.x - this.x) > 0 && Math.abs(d.x - this.x) < 1.7);
        const pit = this.floor(this.x + dir * 1.2, y) === Infinity;
        if (!pit) shy = 0;
        if (pit && this.others().some((d) => Math.abs(d.y - y) < 3 && dir * (d.x - this.x) > (Math.abs(d.y - y) >= 1 ? 0.8 : shy < 600 && d.fields.a !== 0 ? -1.2 : 0.05) && dir * (d.x - this.x) < 3.4)) {
          shy += 16;
          this.move(v * dir > 0 ? -dir : 0);
          this.tick();
          yield;
          continue;
        }
        const f = pit && this.mounted() ? Infinity : Math.min(this.floor(this.x - dir * 0.15, y), this.floor(this.x + dir * 0.7, y));
        const wall = this.boxes().find((b) => b.y < y - 0.1 && b.y + b.h > y - DOG_H && (dir > 0 ? b.x - this.x : this.x - b.x - b.w) > 0.5 && (dir > 0 ? b.x - this.x : this.x - b.x - b.w) < 1.5);
        const hop = wall !== undefined && y - wall.y <= 2.5 && wall.y > 0;
        if (f === Infinity || hop || block || v * dir <= -6.9) this.jump(hold);
      }
      this.tick();
      yield;
    }
    this.move(0);
    yield;
  }
  *queue(x: number, line: Pup[], gap = 1.7): Moves {
    yield* this.to(() => x - line.length * gap, { tol: 0.4 });
    line.push(this);
  }
  *tread(goal: number, until: () => boolean, ms = 40000): Moves {
    for (let left = ms; !until(); left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} ran on the spot for too long at ${this.x.toFixed(2)}`);
      let x = goal;
      for (const d of this.others()) if (d.x > this.x && Math.abs(d.y - this.y) < 1) x = Math.min(x, d.x - 1.55);
      const off = x - this.x;
      const danger = this.ground && off > 0.6 ? this.squashed(1, off > 5 ? 6 : 4, x, off > 5 ? 4.2 : 2.6) : null;
      if (danger && this.belt() === 0) this.keep(danger.x - 1.8, 1);
      else this.move(this.mounted() ? -1 : off < -0.4 ? 0 : 1);
      const early = this.belt() === 0 && this.L.stomps.some((q) => q.x - this.x > 1.4 && q.x - this.x < 8);
      if (off > 0.6 && this.ground && this.free && !danger && !early) this.jump(off > 5 ? 400 : 60);
      this.tick();
      yield;
    }
  }
  *brace(goal: number, until: () => boolean, ms = 40000): Moves {
    for (let left = ms; !until(); left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} braced for too long at ${this.x.toFixed(2)}`);
      let x = goal;
      for (const d of this.others()) if (d.x > this.x && Math.abs(d.y - this.y) < 1) x = Math.min(x, d.x - 1.6);
      this.keep(x);
      this.tick();
      yield;
    }
  }
  mounted(): boolean {
    const base = this.me.parent;
    return base !== null && this.world.get(base)?.kind === "dog";
  }
  on(d: Pup): boolean {
    return this.ground && Math.abs(this.y - (d.y - DOG_H)) < 0.25 && Math.abs(this.x - d.x) < DOG_W;
  }
  *fetch(i: number): Moves {
    yield* this.to(this.L.bombs[i].x - 2.65, { tol: 0.12 });
    for (let left = 3000; lit(this.p, i).parent !== this.me.id; left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} never got the bomb`);
      const { x, y } = this.L.bombs[i];
      const off = x - 2.65 - this.x;
      if (this.ground && this.y > y) this.move(Math.abs(off) < 0.12 ? 0 : Math.sign(off));
      else this.move(this.y <= y + 0.05 ? 1 : 0);
      if (this.ground && this.free && this.y > y && Math.abs(off) < 0.12) this.jump();
      this.tick();
      yield;
    }
  }
  *climb(stack: Pup[], lean = 0.35): Moves {
    const top = stack[stack.length - 1];
    const base = stack[0];
    let sat = 0;
    for (let left = 20000; sat < 400; left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} never climbed ${top.bot.sid}, at ${this.x.toFixed(2)}, ${this.y.toFixed(2)}`);
      this.tick();
      yield;
      if (this.on(top)) {
        sat += 16;
        const over = top.x + lean - this.x;
        this.move(Math.abs(over) < 0.12 ? 0 : Math.sign(over));
        continue;
      }
      sat = 0;
      if (this.ground && this.y < top.y - DOG_H - 0.3) break;
      if (!this.ground) {
        const over = this.y < top.y - DOG_H ? top.x + lean - this.x : 1;
        this.move(Math.abs(over) < 0.12 ? 0 : Math.sign(over));
        continue;
      }
      if (this.y < base.y - 0.5) {
        this.move(1);
        if (this.free) this.jump();
        continue;
      }
      const far = base.x - this.x;
      const run = this.belt() <= -6.9;
      const reach = run ? 3.4 : this.L.words.length ? 2.15 : 2.9;
      const danger = this.squashed(1, 6 + Math.max(-3, this.belt()), base.x + 4, far < reach ? 4.2 : run ? 2.6 : 1.7);
      if (danger) {
        this.keep(danger.x - 1.8);
        continue;
      }
      this.move(far < 1.75 && far > -1.75 ? -1 : Math.sign(far));
      if (!this.free) continue;
      if (far > 1.6 && far < reach) this.jump();
      else if (far >= reach && run) this.jump(60);
    }
    this.move(0);
  }
  *shove(until: () => boolean): Moves {
    for (let left = 30000; !until(); left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} pushed for too long at ${this.x.toFixed(2)}`);
      this.move(this.squashed(1, 2.2, this.x + 20) ? 0 : 1);
      yield;
    }
  }
  *perch(on: Pup, until: () => boolean, lean = 0.35): Moves {
    for (let left = 40000; !until(); left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} sat for too long`);
      const over = on.x + lean - this.x;
      this.move(Math.abs(over) < 0.12 ? 0 : Math.sign(over));
      this.tick();
      yield;
    }
    this.move(0);
  }
  *leap(x: number, hold = 400): Moves {
    while (!this.free) {
      this.move(0);
      this.tick();
      yield;
    }
    this.jump(hold);
    let air = false;
    for (let left = 3000; !(air && this.ground); left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} never landed near ${x}`);
      if (!this.ground) air = true;
      this.move(Math.abs(this.x - x) < 0.2 ? 0 : Math.sign(x - this.x));
      this.tick();
      yield;
    }
    this.move(0);
    yield;
  }
  *off(): Moves {
    for (let left = 4000; this.mounted() || !this.ground; left -= 16) {
      if (left <= 0) throw new Error(`${this.bot.sid} never got off`);
      this.move(-1);
      this.tick();
      yield;
    }
    this.move(0);
  }
  *enter(): Moves {
    const door = this.L.door;
    assert.ok(door);
    const x = door.x + door.w / 2;
    while (!this.home) yield* this.to(x, { until: () => this.home, tol: 0.25 });
  }
}

const pups = (p: Pack) => p.bots.map((b) => new Pup(p, b)).sort((a, b) => b.x - a.x);
const seen = (p: Pack, kind: string, sid = "s1") =>
  p.t
    .client(sid)
    .world.entities.filter((e) => e.kind === kind)
    .map((e) => ({ ...e.fields, i: e.fields.i, st: e.fields.st, br: e.fields.br, m: e.fields.m, x: e.x, y: e.y, parent: e.parent }));

const crateX = (p: Pack, i: number) => {
  const c = seen(p, "crate").find((e) => e.i === i);
  assert.ok(c);
  return c.x;
};

function leave(p: Pack, w: Pup[], gap = 1000): void {
  const key = seen(p, "key")[0];
  const holds = (b: Pup) => (key && key.parent === b.me.id ? 1 : 0);
  const line = [...w].sort((a, b) => holds(b) - holds(a) || b.x - a.x);
  p.play(
    ...line.map(function* (b, i) {
      const spot = b.x;
      let go = Infinity;
      yield* b.stay(spot, () => {
        if (go === Infinity && (i === 0 || line[0].home || line[0].x > b.x + 1)) go = secs(p) + (i * gap) / 1000;
        return secs(p) >= go;
      });
      yield* b.enter();
    }),
  );
}

function assembly(p: Pack): void {
  const w = pups(p);
  const { L } = w[0];
  const n = w.length;
  const gx = L.gates[0].x;
  const key = L.key;
  assert.ok(key);
  const shelf = L.solids.find((s) => Math.abs(s.y - key.y - 1.5) < 0.01 && s.w === 4);
  assert.ok(shelf);
  if (n === 1) {
    const [a] = w;
    p.play(a.to(64.8));
    p.play(a.shove(() => crateX(p, 0) > gx - 2.1));
    p.play(a.to(gx + 4), a.to(L.crates[1].x - 1.9));
    a.move(1);
    p.play(a.bot.wait(() => crateX(p, 1) > shelf.x - 8.5, 12000, "the box on the belt"));
    p.play(a.stay(shelf.x - 11, () => crateX(p, 1) > shelf.x - 2.2));
    p.play(a.to(shelf.x - 1));
    p.play(a.to(key.x + 0.5));
    p.play(a.enter());
    return;
  }
  const plate = L.plates[0];
  const tread = L.solids.find((s) => s.belt === -5);
  assert.ok(tread);
  const ready = () => w.every((b) => b.ground && Math.abs(b.y - 24) < 0.1 && b.x + HALF > plate.x + 0.2);
  const first: Pup[] = [];
  p.play(...w.map((b) => b.queue(tread.x - 1, first)));
  p.play(...w.map((b) => b.brace(gx - 1.4, ready)));
  w.sort((a, b) => b.x - a.x);
  let open = false;
  const second: Pup[] = [];
  const wait = shelf.x - 9.5;
  p.play(
    (function* () {
      const [a] = w;
      yield* a.to(L.crates[0].x + 3.2);
      a.move(-1);
      yield* a.bot.wait(() => crateX(p, 0) < gx + 9.5, 12000, "the box on the belt");
      yield* a.stay(gx + 13, () => crateX(p, 0) < L.plates[1].x + 1.5);
      open = true;
      yield* a.queue(wait, second);
    })(),
    ...w.slice(1).map(function* (b, i) {
      yield* b.brace(gx - 2.4, () => open && (i === 0 || w[i].x > gx + 6));
      yield* b.queue(wait, second);
    }),
  );
  const H = 24 - shelf.y;
  const k = Math.ceil((H - 2.1) / DOG_H);
  const crew = second.slice(0, k + 1);
  let got = false;
  let up = 0;
  const spot = shelf.x - 1;
  const base = crew[0];
  p.play(
    base.tread(spot, () => got, 60000),
    (function* () {
      yield* base.bot.wait(() => base.ground && Math.abs(base.x - spot) < 0.7, 15000, "the base");
      for (let i = 1; i <= k; i++) {
        yield* crew[i].climb(crew.slice(0, i));
        up = i;
      }
      yield* crew[k].to(key.x + 0.5);
      got = true;
    })(),
    ...crew.slice(1, k).map(function* (b, i) {
      yield* b.bot.wait(() => up > i, 60000, "its place in the tower");
      yield* b.perch(crew[i], () => got);
    }),
  );
  leave(p, w);
}

const WORKS = startOf("works");
const PLANT = 3.4;

function blast(p: Pack, b: Pup, wall: number, back: number): Moves {
  const m = p.level.walls[wall];
  return (function* () {
    yield* b.to(m.x - 0.9, { until: () => seen(p, "bomb").some((e) => e.st === 2) });
    yield* b.to(Math.min(back, m.x - PLANT - 1.2));
    yield* b.stay(b.x, () => Boolean(seen(p, "wall").find((e) => e.i === wall)?.br));
    yield* b.pause(400);
  })();
}

const lit = (p: Pack, i: number) => {
  const b = seen(p, "bomb").find((e) => e.i === i);
  assert.ok(b);
  return b;
};
const carrier = (p: Pack, w: Pup[], i: number) => w.find((b) => lit(p, i).parent === b.me.id);

function potato(p: Pack): void {
  const w = pups(p);
  const { L } = w[0];
  const n = w.length;
  const c = L.walls[1].x - 17;
  const pads = [37];
  for (const s of L.solids) if (s.ground && s.w === 5 && s.y === 24 && s.x < c - 6) pads.push(s.x + 1);
  p.play(w[0].fetch(0));
  p.play(blast(p, w[0], 0, 24), ...w.slice(1).map((b) => b.stay(b.x, () => Boolean(seen(p, "wall")[0].br))));
  const foot = c + (n > 4 ? 6.8 : 7.1);
  if (n === 1) {
    const [a] = w;
    p.play(a.to(L.crates[0].x - 1.9));
    a.move(1);
    p.play(a.bot.wait(() => crateX(p, 0) > c + 5.9, 12000, "the box at the ledge"));
    p.play(a.fetch(1));
    p.play(blast(p, a, 1, c + 12));
  } else {
    const k = n > 4 ? 2 : 1;
    const up = w.slice(0, k + 1);
    const runners = w.slice(k + 1).reverse();
    const last = up[k];
    const carry = n > 4 ? runners : [...runners, up[0]];
    let ready = 0;
    p.play(
      ...w.map((b, i) =>
        (function* () {
          yield* b.stay(b.x, () => i === 0 || w[i - 1].x > b.x + 5 || w[i - 1].x > 47);
          const r = carry.indexOf(b);
          if (i > k) return yield* b.to(r ? pads[r] : 34, { calm: true });
          yield* b.to(foot - i * 2.5);
          ready++;
          if (i === 0) {
            yield* b.stay(foot, () => last.ground && last.y < L.walls[1].y + 4.1);
            if (r > 0) yield* b.to(pads[r]);
            return;
          }
          yield* b.stay(b.x, () => ready > k && (i === 1 || up[i - 1].on(up[i - 2])));
          yield* b.climb(up.slice(0, i));
          if (b !== last) return yield* b.perch(up[i - 1], () => last.ground && last.y < L.walls[1].y + 4.1);
          yield* b.to(c + 10);
          yield* b.to(c + 8.2, { tol: 0.15 });
        })(),
      ),
    );
    const chain = [...carry, ...up.filter((b) => !carry.includes(b))];
    p.play(
      ...chain.map((b, i) =>
        (function* () {
          if (i === 0) {
            yield* b.fetch(1);
          } else yield* b.stay(b.x, () => lit(p, 1).parent === b.me.id);
          const next = chain[i + 1];
          if (!next) {
            yield* blast(p, b, 1, c + 12);
            return;
          }
          const had = () => lit(p, 1).parent !== b.me.id;
          if (next.y > 23 || Math.abs(b.y - next.y) < 0.5) yield* b.to(() => next.x, { until: had });
          else if (b.me.parent === null) yield* b.to(foot, { until: had });
          if (had()) {
            const pad = pads.find((q) => q > b.x - 1 && q > 40);
            if (b.y > 23 && pad && i < carry.length) yield* b.to(pad);
            return;
          }
          for (let left = 6000; !had(); left -= 16) {
            if (left <= 0) throw new Error("nobody took the bomb");
            b.move(b.me.parent === null && b.x < foot - 0.2 ? 1 : 0);
            if (b.ground && b.free && !next.on(b)) b.jump();
            b.tick();
            yield;
          }
        })(),
      ),
    );
  }
  p.play([...w].sort((a, b) => a.y - b.y)[0].to(L.key!.x + 0.5));
  leave(p, w);
}

const spelled = (p: Pack, word: number, sid: string) => {
  const s = seen(p, "spell", sid).find((e) => e.i === word);
  assert.ok(s);
  return s;
};
const done = (p: Pack, word: number, k: number, b: Pup) => ((Number(spelled(p, word, b.bot.sid).m) >> k) & 1) === 1;

function* all(...moves: Moves[]): Moves {
  let live = moves;
  while (live.length) {
    live = live.filter((m) => !m.next().done);
    if (live.length) yield;
  }
}

function* gather(spots: [Pup, number][], way: Way = {}): Moves {
  let there = 0;
  yield* all(
    ...spots.map(function* ([b, x]) {
      yield* b.to(x, way);
      there++;
      yield* b.stay(x, () => there === spots.length);
    }),
  );
}

function* bump(p: Pack, crew: Pup[], word: number, k: number): Moves {
  const m = crew[0].L.words[word].blocks[k];
  const x = m.x + 1;
  const top = crew[crew.length - 1];
  for (let left = 12000; !done(p, word, k, crew[crew.length - 1]); left -= 16) {
    if (left <= 0) throw new Error(`${m.ch} was never bumped, ${crew.map((b) => `${b.bot.sid} ${b.x.toFixed(1)},${b.y.toFixed(1)}`).join(" ")} for ${x}`);
    for (const b of crew) {
      if (b === crew[0]) b.keep(x);
      else b.move(Math.abs(crew[crew.indexOf(b) - 1].x + 0.2 - b.x) < 0.15 ? 0 : Math.sign(crew[crew.indexOf(b) - 1].x + 0.2 - b.x));
      b.tick();
    }
    if (Math.abs(top.x - x) < 0.9 && top.ground && top.free && Math.abs(top.y - m.y - 5.5) < 0.2) top.jump(200);
    yield;
  }
  for (const b of crew) b.move(0);
}

function* ledgeUp(b: Pup, s = 50): Moves {
  while (b.y > 21.2) {
    yield* b.to(s - 12.1);
    yield* b.leap(s - 10);
    if (b.y < 23) yield* b.leap(s - 5.7);
  }
}

function hoist(p: Pack, w: Pup[], count: number, lifts: number, s: number): Pup[] {
  const at = s - 2.4;
  const pool = [...w];
  for (let u = 0; u < count; u++) {
    const crew = pool.slice(0, lifts + 1);
    const top = crew[crew.length - 1];
    let up = false;
    p.play(
      ...crew.map((b, i) =>
        (function* () {
          if (lifts === 1 && b.y > 21.2) {
            if (i) yield* b.stay(b.x, () => crew[i - 1].y < 21.2 && crew[i - 1].x > at - 1);
            yield* ledgeUp(b, s);
          }
          yield* b.to(i ? at - 1 - i * 2 : at, { tol: 0.2 });
          if (i === 0) return yield* b.stay(at, () => up);
          yield* b.stay(b.x, () => (i === 1 ? Math.abs(crew[0].x - at) < 0.3 && crew[0].ground : crew[i - 1].on(crew[i - 2])));
          yield* b.climb(crew.slice(0, i));
          if (b !== top) {
            yield* b.perch(crew[i - 1], () => up);
            return yield* b.off();
          }
          yield* b.to(s + 1.5 + (count - 1 - u) * 1.8);
          up = true;
        })(),
      ),
    );
    pool.splice(pool.indexOf(top), 1);
  }
  return pool;
}

const hung = (p: Pack, word: number, picks: number[], dogs: Pup[]): Moves[] => {
  const { blocks } = p.level.words[word];
  const order = [...picks].sort((i, j) => blocks[j].x - blocks[i].x);
  const line = [...dogs].sort((a, b) => b.x - a.x);
  return line.map(function* (b, r) {
    for (const i of picks) {
      if ((line.length >= picks.length ? order[r] !== i : Math.floor((order.indexOf(i) * line.length) / picks.length) !== r)) continue;
      const x = blocks[i].x + 1;
      yield* b.to(x);
      yield* b.stay(x, () => i === 0 || done(p, word, i - 1, b));
      yield* bump(p, [b], word, i);
    }
  });
};

function fuse(p: Pack): void {
  const w = pups(p);
  const { L } = w[0];
  const n = w.length;
  const s = 60;
  const plates = L.plates;
  const hold = plates[0].need;
  const gates = L.gates.slice(1);
  const wall = L.walls[0];
  p.play(...hung(p, 0, [0, 1, 2, 3], w.slice(0, 4)));
  if (n === 1) {
    const [a] = w;
    p.play(ledgeUp(a, s));
    p.play(a.to(54.25, { tol: 0.12 }));
    a.move(1);
    p.play(a.bot.wait(() => crateX(p, 0) > s - 2.9, 9000, "the box by the slab"));
    for (const [i, g] of plates.entries()) {
      p.play(a.to(g.x + 10));
      a.move(-1);
      p.play(a.bot.wait(() => crateX(p, i + 1) < g.x + 1.4, 9000, "the box on the plate"));
    }
    p.play(a.to(wall.x - 4));
    p.play(a.to(L.bombs[0].x - 3.5));
    p.play(a.fetch(0));
    p.play(a.to(wall.x - 0.9, { until: () => lit(p, 0).st === 2 }));
    p.play(blast(p, a, 0, wall.x - 6));
    p.play(a.to(L.key!.x + 0.5));
    p.play(a.enter());
    return;
  }
  const up = [0, 1, 2, 2, 3, 3, 3, 3][n - 1];
  const lower = hoist(p, w, hold, up, s).sort((a, b) => b.x - a.x);
  const upper = w.filter((b) => !lower.includes(b)).sort((a, b) => b.x - a.x);
  const seat = (i: number, k: number) => plates[i].x + plates[i].w - 1 - k * 1.6;
  const count = Math.min(gates.length, lower.length);
  const carry = [...lower].reverse();
  let phase = 0;
  const open = (i: number) => phase === i && upper.every((b, k) => Math.abs(b.x - seat(i, k)) < 0.7 && b.ground);
  const past = (i: number) => lower.every((b) => b.x > gates[i].x + 2.6 || (i > 0 && carry.indexOf(b) < i));
  p.play(
    ...upper.map((b, k) =>
      (function* () {
        for (let i = 0; i < count; i++) {
          yield* b.to(seat(i, k), { tol: 0.4 });
          yield* b.stay(seat(i, k), () => past(i));
          if (k === 0) phase = i + 1;
        }
      })(),
    ),
    ...lower.map((b) =>
      (function* () {
        const post = Math.min(count - 1, carry.indexOf(b));
        for (let i = 0; i <= post; i++) {
          yield* b.to(gates[i].x - 1.6 - Math.max(0, lower.indexOf(b)) * 1.7, { until: () => open(i) });
          yield* b.stay(b.x, () => open(i));
          yield* b.to(gates[i].x + (i === post ? (i ? 4.6 : 2.7) : 4));
        }
        if (carry.indexOf(b) > post) yield* b.to(wall.x - 9.5);
      })(),
    ),
  );
  phase = 1;
  p.play(
    ...upper.map((b, k) =>
      (function* () {
        for (let i = 1; i < gates.length; i++) {
          yield* b.to(seat(i, k), { tol: 0.4 });
          yield* b.stay(seat(i, k), () => {
            const c = carrier(p, w, 0);
            return Boolean(c && c.x > gates[i].x + 2.6) && !lower.some((b) => b.x > gates[i].x - 1 && b.x < gates[i].x + 2.5);
          });
          phase = i + 1;
        }
        const rest = wall.x - 13.2 - k * 1.7;
        yield* b.to(rest);
        yield* b.stay(rest, () => Boolean(seen(p, "wall")[0].br));
      })(),
    ),
    ...carry.map((b, i) =>
      (function* () {
        if (i === 0) {
          yield* b.stay(b.x, () => open(1));
          yield* b.fetch(0);
        } else yield* b.stay(b.x, () => lit(p, 0).parent === b.me.id);
        const next = carry[i + 1];
        const had = () => lit(p, 0).parent !== b.me.id;
        for (let g = i + 1; g < gates.length && !had(); g++) {
          if (next && g > i + 1) break;
          yield* b.to(gates[g].x - 1.8, { until: () => open(g) || had() });
          yield* b.stay(gates[g].x - 1.8, () => open(g) || had());
          yield* b.to(next ? () => next.x : gates[g].x + 3, { until: had });
        }
        if (next && !had()) yield* b.to(() => next.x, { until: had });
        if (next) {
          return;
        }
        yield* blast(p, b, 0, wall.x - 5);
      })(),
    ),
  );
  const far = [...w].sort((a, b) => b.x - a.x);
  const [first, second] = far;
  const near = (b: Pup) => b.x > gates[gates.length - 1].x + 3;
  p.play(
    first.to(L.key!.x + 0.5),
    (function* () {
      yield* second.stay(second.x, () => first.x > second.x + 3);
      yield* second.to(wall.x + 5.5);
      yield* second.stay(wall.x + 5.5, () => far.every((b) => b === second || near(b)));
    })(),
    ...far.slice(2).map((b, i) =>
      (function* () {
        yield* b.stay(b.x, () => second.x > wall.x + 4.5);
        yield* b.to(wall.x + (i < 4 ? 12 - i * 1.7 : 3.7 - (i - 4) * 1.7), { tol: 0.6 });
      })(),
    ),
  );
  leave(p, w, 300);
}

function big(p: Pack): void {
  const w = pups(p);
  const { L } = w[0];
  const n = w.length;
  const [run, bye] = L.words;
  const plate = L.plates[0];
  const wall = L.walls[0];
  const pit = L.spikes[L.spikes.length - 1];
  const cliff = L.solids.find((q) => q.x > 95 && q.h === 1 && !q.belt)!;
  const lifts = n === 1 ? 0 : Math.round((24 - cliff.y - 2) / DOG_H);
  const hold = plate?.need ?? 0;
  const tops = n === 1 ? [] : w.slice(lifts, lifts + hold);
  const floor = w.filter((b) => !tops.includes(b));
  const foot = cliff.x - (lifts > 1 ? 1.25 : 0.9);
  let claimed = 0;
  let parked = 0;
  const seated = (b: Pup) => b.ground && b.y < cliff.y + 0.1 && b.x > plate.x - 0.5;
  const broken = () => Boolean(seen(p, "wall")[0].br);
  const through = (b: Pup) => b.x > cliff.x + 3;
  p.play(
    ...w.map((b, i) =>
      (function* () {
        if (i === 0) for (const k of [0, 1, 2]) {
          yield* b.to(run.blocks[k].x + 1, { tol: 0.6 });
          yield* bump(p, [b], 0, k);
        } else {
          yield* b.to(L.gates[0].x - 1.5 - i * 1.6, { until: () => done(p, 0, 2, b) });
          yield* b.stay(b.x, () => done(p, 0, 2, b));
        }
        if (n === 1) {
          yield* b.to(L.crates[0].x - 1.9);
          b.move(1);
          yield* b.bot.wait(() => crateX(p, 0) > cliff.x - 2.2, 9000, "the box by the cliff");
          yield* b.to(cliff.x + 1);
        } else {
          yield* b.to(i ? foot - 0.6 - i * 1.9 : foot, { tol: 0.2 });
          if (i === 0) yield* b.stay(foot, () => tops.every(seated));
          else if (i < lifts) {
            yield* b.stay(b.x, () => w[0].ground && Math.abs(w[0].x - foot) < 0.35);
            yield* b.climb(w.slice(0, i));
            yield* b.perch(w[i - 1], () => tops.every(seated));
          } else if (tops.includes(b)) {
            const t = tops.indexOf(b);
            yield* b.stay(b.x, () => (t ? seated(tops[t - 1]) : lifts > 1 ? w[lifts - 1].on(w[lifts - 2]) : w[0].ground && Math.abs(w[0].x - foot) < 0.35));
            yield* b.climb(w.slice(0, lifts));
            yield* b.to(plate.x + plate.w - 1.2 - t * 1.6);
            yield* b.stay(b.x, () => floor.every(through));
          } else yield* b.stay(b.x, () => tops.every(seated));
        }
        let place = -1;
        while (!broken()) {
          const mine = lit(p, 0).parent === b.me.id;
          if (mine) yield* b.to(wall.x - 0.9, { until: () => lit(p, 0).parent !== b.me.id });
          if (place === 0 && lit(p, 0).st === 0) yield* b.to(L.bombs[0].x, { until: () => lit(p, 0).st > 1 || (lit(p, 0).st === 1 && lit(p, 0).parent !== null) });
          if (lit(p, 0).parent === b.me.id) continue;
          const bold = lit(p, 0).st === 2 && b.x > wall.x - 5;
          if (!bold && place < 0 && b.x > wall.x - 13 - parked * 1.6) place = parked++;
          const back = bold ? wall.x - 4.3 : wall.x - 5.9 - (place > 0 ? 1.4 + place * 1.6 : 0);
          yield* b.to(back, { until: () => broken() || lit(p, 0).parent === b.me.id || (place < 0 && b.x > wall.x - 13 - parked * 1.6) });
          if (!broken()) yield* b.hold(back);
        }
        yield* b.pause(400);
        yield* b.to(wall.x + 5, { until: () => b.x > wall.x + 2.8 });
        const r = claimed++;
        const mine = (n === 1 ? [[0, 1, 2]] : n === 2 ? [[0, 2], [1]] : [[2], [0], [1]])[r] ?? [];
        for (const k of mine) {
          const x = bye.blocks[k].x + 1;
          yield* b.to(x, { tol: 0.6 });
          yield* b.stay(x, () => k === 0 || done(p, 1, k - 1, b));
          yield* bump(p, [b], 1, k);
        }
        if (!mine.length) {
          yield* b.to(wall.x + 4 - (r - 3) * 1.65, { until: () => done(p, 1, 2, b) });
          yield* b.stay(b.x, () => done(p, 1, 2, b));
        }
        yield* b.to(pit.x + pit.w + 2);
        yield* b.enter();
      })(),
    ),
  );
}

function chased(p: Pack) {
  const run: [number, number][] = [];
  const goal = p.level.spikes[p.level.spikes.length - 1].x;
  p.frames.push(() => {
    const x = Math.min(goal, ...p.t.game.world.all("dog").map((d) => (d.in ? goal : where(p.t, d).x)));
    if (!run.length || x > run[run.length - 1][1]) run.push([secs(p), x]);
  });
  return {
    slack() {
      const chase = p.level.chase;
      assert.ok(chase && chase.r);
      const reach = chase.r + 0.3 + HALF;
      const ball = { x: 0, y: 0 };
      let i = 0;
      let least = Infinity;
      for (let k = 0; k < 200 * 60; k++) {
        chaseAt(chase, k, ball);
        for (; i < run.length && run[i][1] - reach <= ball.x; i++) if (run[i][1] < goal) least = Math.min(least, k / 60 - (run[i + 1] ?? run[i])[0]);
      }
      return least;
    },
  };
}

function spell(p: Pack): void {
  const w = pups(p);
  const { L } = w[0];
  const n = w.length;
  const first = L.words[0].blocks;
  const near = [...w];
  p.play(
    ...near.slice(0, 3).map(function* (b, i) {
      const k = [0, 2, 1][i];
      if (n < 3 && i >= n) return;
      yield* b.to(first[k].x + 1);
      yield* b.stay(first[k].x + 1, () => k === 0 || done(p, 0, k - 1, b));
      yield* bump(p, [b], 0, k);
      if (n < 3) return;
    }).slice(0, n < 3 ? 1 : 3),
  );
  if (n < 3) for (const k of [1, 2]) p.play(w[0].to(first[k].x + 1), bump(p, [w[0]], 0, k));
  const s = 50;
  const hall = L.words[1];
  const U = L.solids.find((q) => q.x === s && q.w > 10)!.y;
  const lifts = Math.round((24 - U - 0 - (24 - (L.solids.find((q) => q.x + q.w === s && q.x < s && q.y >= 20 && q.y < 24)?.y ?? 24)) - 2) / DOG_H);
  let upper: Pup[] = [];
  if (n === 1) {
    const [a] = w;
    for (const k of [3, 1]) p.play(a.to(hall.blocks[k].x + 1), bump(p, [a], 1, k));
    p.play(a.to(37.9));
    p.play(ledgeUp(a));
    p.play(a.to(44.25, { tol: 0.12 }));
    a.move(1);
    p.play(a.bot.wait(() => crateX(p, 0) > 47, 9000, "the box by the slab"));
    p.play(a.to(52));
    for (const k of [2, 0]) p.play(a.to(hall.blocks[k].x + 1), bump(p, [a], 1, k));
  } else {
    const high = n > 6 ? 2 : n > 3 ? 1 : 0;
    const pool = hoist(p, w, high + 1, lifts, s);
    upper = w.filter((b) => !pool.includes(b)).sort((a, b) => b.x - a.x);
    const lower = pool;
    const letters = [...hall.text].map((_, i) => i);
    const floor = letters.filter((q) => q % 2).sort((i, j) => hall.blocks[j].x - hall.blocks[i].x);
    const each = lower.length >= floor.length;
    lower.sort((a, b) => b.x - a.x);
    const turn = (i: number, b: Pup) => () => i === 0 || done(p, 1, i - 1, b);
    p.play(
      ...lower.map((b, r) =>
        (function* () {
          for (const i of letters.filter((q) => q % 2 && (each ? floor[r] === q : Math.floor((floor.indexOf(q) * lower.length) / floor.length) === r))) {
            const x = hall.blocks[i].x + 1;
            yield* b.to(x);
            yield* b.stay(x, turn(i, b));
            yield* bump(p, [b], 1, i);
          }
        })(),
      ),
      (function* () {
        const x = hall.blocks[0].x + 1;
        yield* gather(upper.map((b, k) => [b, x - k * 2.4]));
        for (let k = 1; k <= high; k++) yield* upper[k].climb(upper.slice(0, k));
        yield* bump(p, upper, 1, 0);
        yield* all(...upper.slice(1).map((b) => b.off()));
        for (const i of letters.filter((q) => q > 0 && q % 2 === 0)) {
          const x = hall.blocks[i].x + 1;
          const line = [...upper].sort((a, b) => a.x - b.x);
          const b = x < hall.blocks[0].x ? line[0] : line[line.length - 1];
          yield* b.to(x);
          yield* b.stay(x, turn(i, b));
          yield* bump(p, [b], 1, i);
        }
      })(),
    );
  }
  const last = { ...L.words[2], x0: L.spikes[0].x + 3, x1: L.gates[2].x };
  const pit = L.spikes[0].x;
  const wait: Pup[] = [];
  p.play(...w.map((b) => b.queue(pit - 2, wait)));
  for (let i = 0; i < last.text.length; i++) {
    const m = last.blocks[i];
    const h = Math.round((24 - 5.5 - m.y) / DOG_H);
    const x = m.x + 1;
    const line = [...w].sort((a, b) => b.x - a.x);
    const plans = Array.from({ length: n - h }, (_, j) => {
      const goals = line.map((b, r) => {
        if (r < j) return Math.max(b.x, x + 2.4 + (j - 1 - r) * 1.7);
        return r <= j + h ? x - (r - j) * 2.4 : Math.min(b.x, x - h * 2.4 - 2.4 - (r - j - h - 1) * 1.7);
      });
      const bad = goals.some((q, r) => q > last.x1 - 0.8 || (line[r].x > last.x0 && q < last.x0 + 0.8));
      return { j, goals, cost: bad ? Infinity : Math.max(...goals.map((q, r) => Math.abs(q - line[r].x))) };
    });
    const plan = plans.sort((a, b) => a.cost - b.cost)[0];
    const crew = line.slice(plan.j, plan.j + h + 1);
    let over = false;
    p.play(
      ...line
        .filter((b) => !crew.includes(b))
        .map(function* (b) {
          const q = plan.goals[line.indexOf(b)];
          yield* b.to(q, { calm: true, until: () => over });
          yield* b.stay(q, () => over);
        }),
      (function* () {
        yield* gather(crew.map((b, k) => [b, x - k * 2.4]), { calm: true });
        for (let k = 1; k <= h; k++) {
          const sat = () => crew[k].on(crew[k - 1]);
          yield* all(...crew.map((b, j) => (j === k ? b.climb(crew.slice(0, k)) : j && j < k ? b.perch(crew[j - 1], sat) : b.stay(j ? b.x : x, sat))));
        }
        yield* bump(p, crew, 2, i);
        yield* all(
          ...crew.map(function* (b, k) {
            const free = () => crew.slice(k + 1).every((q) => q.y > 23);
            if (k) yield* b.perch(crew[k - 1], free);
            else yield* b.stay(x, free);
            yield* b.off();
          }),
        );
        over = true;
      })(),
    );
  }
  const key = L.key;
  assert.ok(key);
  w.sort((a, b) => b.x - a.x);
  p.play(w[0].to(key.x + 0.5), ...w.slice(1).map((b) => b.to(key.x + 0.5, { until: () => w[0].x > key.x - 0.5 })));
  leave(p, w, 300);
}

const secs = (p: Pack) => clockOf(p.t.game.world.data, p.t.game.world.tick) / 60;

const PACKS = COUNTS.slice(1);

function put(p: Pack, b: Pup, x: number, y: number): void {
  p.t.game.world.set(b.bot.e, { parent: null, pp: 0, x, y });
}

function shut(p: Pack, gate: number, dogs: Pup[]): void {
  const g = p.level.gates[gate];
  for (let left = 3000; left > 0; left -= 16) {
    p.frame();
    assert.equal(p.deaths, 0, p.last);
    for (const { bot } of dogs) assert.ok(bot.x < g.x, `${bot.sid} got past gate ${gate} with ${p.n}`);
  }
}

function grounded(n: number, lv: number, s: number): void {
  const p = new Pack(park(n, { lv }), n);
  const [b] = pups(p);
  const slab = p.level.solids.find((q) => q.x === s && q.y < 20);
  assert.ok(slab);
  const step = p.level.solids.find((q) => q.x + q.w === s && q.y > slab.y && q.y < 24);
  put(p, b, s - 4, step?.y ?? 24);
  p.idle(300);
  let best = 24;
  p.frames.push(() => (best = Math.min(best, b.bot.y)));
  p.play(b.to(s - 3));
  for (let i = 0; i < 4; i++) {
    b.move(1);
    p.play(b.bot.jump());
    p.idle(500);
  }
  assert.ok(best > slab.y + 0.3 && best < (step?.y ?? 24) - 2, `one of ${n} got to ${best} for ${slab.y}`);
}

function swaps(n: number, lv: number, x: number): void {
  const p = new Pack(park(n, { lv }), n);
  const [a, b] = pups(p);
  put(p, a, x, 24);
  put(p, b, x + 2.3, 24);
  p.idle(300);
  for (let left = 3000; a.bot.x < b.bot.x + DOG_W - 0.1; left -= 16) {
    assert.ok(left > 0, `${n} dogs keep their order at ${x} in ${p.level.name}`);
    a.move(1);
    if (a.ground && a.free && b.x - a.x < 2.2) a.jump();
    a.tick();
    p.frame();
    assert.equal(p.deaths, 0, p.last);
  }
}

function alone(L: Pack["level"]): number {
  const lane = L.gates.slice(1);
  const drift = L.solids.find((q) => q.belt && q.y < 20)?.belt ?? 0;
  let t = (lane[1].x - L.bombs[0].x) / 7;
  for (let i = 2; i < lane.length; i++) t += (lane[i].x - lane[i - 1].x) / (7 + drift);
  return t + (L.walls[0].x - lane[lane.length - 1].x) / 7;
}

describe("boom works", () => {
  const ways: [string, Solution][] = [
    ["Assembly Line", assembly],
    ["Hot Potato", potato],
    ["Spell It", spell],
    ["Short Fuse", fuse],
  ];
  for (const [i, [name, way]] of ways.entries()) for (const n of COUNTS) it(`${name} clears with ${n}`, () => void clears(WORKS + i, n, way));

  for (const n of COUNTS) for (const lag of [0, 300]) {
    it(`The Big Bomb clears with ${n} at ${lag} ms with seconds to spare`, () => {
      let race: ReturnType<typeof chased> | null = null;
      clears(WORKS + 4, n, (p) => {
        race = chased(p);
        big(p);
      }, { lag });
      const left = race!.slack();
      assert.ok(left > 2.5 && left < 8, `${left.toFixed(1)} s ahead of the bomb`);
    });
  }

  it("Assembly Line lets nobody through while one dog is missing", () => {
    for (const n of PACKS) {
      const p = new Pack(park(n, { lv: WORKS }), n);
      const g = p.level.gates[0];
      const w = pups(p).slice(1);
      for (const [i, b] of w.entries()) {
        put(p, b, g.x - 0.8 - i * 1.6, 24);
        b.move(1);
      }
      for (let left = 4000; left > 0 && !p.deaths; left -= 16) {
        p.frame();
        for (const b of w) assert.ok(b.bot.x < g.x + g.w, `${b.bot.sid} got through with ${n}`);
      }
      assert.match(p.last, /gate/, `with ${n}`);
    }
  });

  it("Assembly Line keeps the key too high for a smaller tower", () => {
    for (const n of PACKS) {
      const p = new Pack(park(n, { lv: WORKS }), n);
      const H = 24 - p.level.key!.y - 1.5;
      const k = Math.ceil((H - 2.1) / DOG_H);
      assert.ok(k >= 1 && k <= n - 1);
      assert.ok(H > JUMP + (k - 1) * DOG_H, `${H} with ${n}`);
    }
  });

  it("Hot Potato blows up on a dog that keeps the bomb", () => {
    for (const n of PACKS) {
      const p = new Pack(park(n, { lv: WORKS + 1 }), n);
      const [b] = pups(p);
      const wall = p.level.walls[1];
      p.play(b.fetch(0));
      p.play(blast(p, b, 0, 24));
      p.play(b.fetch(1));
      const run = b.to(wall.x);
      while (!p.deaths && !run.next().done) p.frame();
      assert.match(p.last, /bomb/, `with ${n}`);
      assert.ok(!p.all("wall").find((q) => q.i === 1)?.br, `the wall stands with ${n}`);
    }
  });

  it("Spell It takes no word out of order", () => {
    for (const n of COUNTS) {
      const p = new Pack(park(n, { lv: WORKS + 2 }), n);
      const [b] = pups(p);
      const { blocks } = p.level.words[0];
      for (const k of [2, 0, 2, 1]) {
        p.play(b.to(blocks[k].x + 1));
        b.jump(200);
        p.play(b.pause(900));
        assert.equal(spelled(p, 0, b.bot.sid).m, k === 0 ? 1 : 0, `after ${blocks[k].ch}`);
      }
      b.move(1);
      shut(p, 0, [b]);
    }
  });

  it("Spell It and Short Fuse need a lift to get upstairs", () => {
    for (const n of PACKS) {
      grounded(n, WORKS + 2, 50);
      grounded(n, WORKS + 3, 60);
    }
  });

  it("Short Fuse keeps the lane shut without the whole crew upstairs", () => {
    for (const n of PACKS) {
      const p = new Pack(park(n, { lv: WORKS + 3 }), n);
      const [first] = p.level.plates;
      const [runner, ...rest] = pups(p);
      put(p, runner, p.level.gates[1].x - 1.5, 24);
      runner.move(1);
      const crew = rest.slice(0, first.need - 1);
      for (const [i, b] of crew.entries()) put(p, b, first.x + 1 + i * 1.6, first.y + first.h);
      p.frames.push(() => {
        for (const [i, b] of crew.entries()) b.keep(first.x + 1 + i * 1.6);
      });
      shut(p, 1, [runner]);
    }
  });

  it("Short Fuse burns too fast for one runner", () => {
    for (const n of COUNTS.slice(2)) {
      const { level } = new Pack(park(n, { lv: WORKS + 3 }), n);
      assert.ok(alone(level) > level.bombs[0].fuse, `${alone(level)} with ${n}`);
    }
  });

  it("dogs can swap places under every roof they wait below", () => {
    for (const n of PACKS) {
      swaps(n, WORKS + 2, 60.4);
      swaps(n, WORKS + 3, 60.4);
      if (n > 3) swaps(n, WORKS + 4, new Pack(park(n, { lv: WORKS + 4 }), n).level.gates[1].x + 3);
    }
  });

  it("The Big Bomb rolls over a pack that stands still", () => {
    for (const n of COUNTS) {
      const p = new Pack(park(n, { lv: WORKS + 4 }), n);
      for (let left = 20000; left > 0 && !p.deaths; left -= 16) p.frame();
      assert.match(p.last, /ball/, `with ${n}`);
    }
  });

  it("The Big Bomb keeps the tunnel shut until the dogs on top hold it", () => {
    for (const n of PACKS) {
      const p = new Pack(park(n, { lv: WORKS + 4 }), n);
      const [plate] = p.level.plates;
      const [runner, ...rest] = pups(p);
      put(p, runner, p.level.gates[1].x - 1.5, 24);
      runner.move(1);
      for (const [i, b] of rest.slice(0, plate.need - 1).entries()) put(p, b, plate.x + 1 + i * 1.6, plate.y + plate.h);
      shut(p, 1, [runner]);
    }
  });
});
