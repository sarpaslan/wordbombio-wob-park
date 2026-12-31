import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildLevel, CHAPTERS, DOG_H, DOG_W, LEVEL_COUNT, placeOf, startOf, type Level, type Rect } from "../client/levels.js";
import { SONGS } from "../client/levels/songs.js";
import { beatAt, beatX, clockOf, itemsOf, levelOf, rideOn, rideY, runX, slamAt, stepRunner, type Runner } from "../client/world.js";
import { LEVEL_PTS, PHASE } from "../src/park.js";
import { dogOf, noErrors, park, sids, type Game } from "./play.js";

afterEach(noErrors);

const IDS = CHAPTERS.filter((c) => c.bonus).map((c) => c.id);
const SETTLED = 6;
const ARRIVED = 2;

type Style = (beat: number) => boolean;

const way = (L: Level, shift = 0): Style => (b) => L.way.some(([at, hold]) => b >= at + shift && b < at + hold + shift);
const never: Style = () => false;
const held: Style = () => true;

function oneTap(L: Level): Style {
  const first = new Map<number, number>();
  for (const [at] of L.way) {
    const bar = Math.floor((at + 0.3) / 4);
    if (!first.has(bar)) first.set(bar, at);
  }
  const taps = [...first.values()];
  return (b) => taps.some((at) => b >= at && b < at + 0.2);
}

function masher(seed: number): Style {
  let s = seed;
  let down = false;
  let left = 0;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return () => {
    if (--left <= 0) {
      down = !down;
      left = 2 + rnd() * 25;
    }
    return down;
  };
}

const levelIn = (t: Game): Level => {
  const L = levelOf(t.game.world.data);
  assert.ok(L);
  return L;
};
const beatOf = (t: Game) => beatAt(levelIn(t), clockOf(t.game.world.data, t.game.world.tick));

function solo(L: Level, style: Style, watch?: (me: Runner, beat: number) => void) {
  const bubbles: number[] = [];
  const w = {
    data: { run: 0, at: 0, was: 0 },
    tick: 0,
    cue(name: string) {
      if (name === "bubble") bubbles.push(beatAt(L, w.tick));
    },
  };
  const me: Runner = { x: L.spawn.x, y: L.spawn.y, vx: 0, vy: 0, gr: 1, co: 0, bu: 0, bo: 0, bg: 0, bb: 0, nc: 0, ni: 0, nm: 0, rs: 0, jc: 0, jh: 0, in: 0, a: 0 };
  for (; !me.in; w.tick++) {
    const beat = beatAt(L, w.tick);
    stepRunner(me, { jump: style(beat) }, w, L);
    if (watch && beat > 0) watch(me, beat);
  }
  return { got: me.nc / itemsOf(L).length, bubbles };
}

class Band {
  bubbles = new Map<string, number[]>();
  pops = new Map<string, number[]>();
  worst = 0;
  private readonly styles = new Map<string, Style>();
  private readonly seen = new Map<string, number>();

  constructor(readonly t: Game) {
    t.game.world.on("cue", ({ name, sid, tick }) => {
      if (!sid || (name !== "bubble" && name !== "pop")) return;
      const list = name === "bubble" ? this.bubbles : this.pops;
      list.set(sid, [...(list.get(sid) ?? []), beatAt(levelIn(t), clockOf(t.game.world.data, tick))]);
    });
  }

  plays(sid: string, style: Style): this {
    this.styles.set(sid, style);
    return this;
  }

  stops(...list: string[]): void {
    for (const sid of list) this.styles.delete(sid);
  }

  frame(): void {
    const L = levelIn(this.t);
    for (const [sid, style] of this.styles) {
      const { world } = this.t.client(sid);
      if (world.data) world.input.set("jump", style(beatAt(L, clockOf(world.data, world.tick))));
    }
    this.t.advance(16);
    for (const sid of this.styles.keys()) {
      const { world } = this.t.client(sid);
      if (!world.data || Number(world.data.lv) !== L.index) continue;
      for (const e of world.entities) {
        if (e.kind !== "dog" || e.fields.in || e.fields.rs !== world.data.run) continue;
        const clock = e.tick - world.data.at;
        const beat = beatAt(L, clock);
        const key = `${sid} ${e.id} ${world.data.run}`;
        const since = this.seen.get(key) ?? beatOf(this.t);
        this.seen.set(key, since);
        if (beat > SETTLED && beat > since + ARRIVED && beat < L.out - 0.1) this.worst = Math.max(this.worst, Math.abs(e.x - runX(L, clock)));
      }
    }
  }

  until(done: () => boolean, ms = 110_000): void {
    for (let left = ms; !done(); left -= 16) {
      assert.ok(left > 0, `still waiting at beat ${beatOf(this.t).toFixed(1)}`);
      this.frame();
    }
  }

  toBeat(beat: number): void {
    this.until(() => beatOf(this.t) >= beat);
  }

  toEnd(): void {
    this.until(() => this.t.game.state.phase !== PHASE.play);
  }

  got(sid: string): number {
    return Number(dogOf(this.t, sid).nc);
  }
}

const start = (id: string, n: number, lag = 0) => {
  const t = park(n, { lv: startOf(id), lag, jitter: lag / 6 });
  return { t, L: levelIn(t), band: new Band(t) };
};
const cleared = (t: Game) => t.game.state.phase === (t.game.state.lv + 1 < LEVEL_COUNT ? PHASE.clear : PHASE.finish);
const fixes = (t: Game, list: string[]) => list.map((sid) => t.client(sid).world.stats.fixes);

for (const id of IDS) {
  describe(id, () => {
    for (const [n, lag] of [[1, 0], [8, 150]]) {
      it(`one way of playing collects everything at ${lag} ms with ${n}, and every screen is in time`, () => {
        const { t, L, band } = start(id, n, lag);
        const { lv } = t.game.state;
        const pts = t.game.state.pts.s1;
        const before = fixes(t, sids(n));
        for (const sid of sids(n)) band.plays(sid, way(L));
        band.toEnd();
        for (const sid of sids(n)) assert.equal(band.got(sid), itemsOf(L).length, `${sid} missed something`);
        assert.equal(band.bubbles.size, 0);
        assert.deepEqual(fixes(t, sids(n)), before, "nobody was corrected");
        assert.ok(band.worst < 0.05, `a dog was ${band.worst.toFixed(3)} tiles off the song`);
        assert.ok(cleared(t));
        assert.equal(t.game.state.pts.s1, pts + LEVEL_PTS);
        assert.equal(t.game.state.deaths, 0);
        t.advance(5000);
        assert.equal(t.game.state.lv, Math.min(lv + 1, LEVEL_COUNT - 1), "the next level follows");
      });
    }

    it("lets somebody drop in, leave and watch while the song goes on", () => {
      const { t, L, band } = start(id, 3, 100);
      for (const sid of sids(3)) band.plays(sid, way(L));
      band.toBeat(30);
      const { at } = t.game.world.data ?? { at: 0 };
      const { sid } = t.join({ name: "Late" });
      const seen = dogOf(t, sid);
      assert.ok(Number(seen.bb) > t.game.world.tick, "in a bubble");
      assert.ok(Math.abs(seen.x - runX(L, clockOf(t.game.world.data, t.game.world.tick))) < 0.5, "where the others are");
      band.toBeat(34);
      assert.equal(dogOf(t, sid).bb, 0);
      band.plays(sid, way(L));
      band.toBeat(60);
      t.leave("s2");
      t.change("s3", { spectating: true });
      band.stops("s2", "s3");
      band.toBeat(61);
      band.worst = 0;
      band.toBeat(100);
      assert.equal(t.game.world.all("dog").length, 2);
      assert.equal(t.game.world.data?.at, at, "the song never started over");
      t.change("s3", { spectating: false });
      band.toEnd();
      assert.equal(t.game.world.all("dog").length, 3);
      assert.equal(band.got("s1"), itemsOf(L).length);
      assert.ok(band.got(sid) >= itemsOf(L).filter((n) => n.b > 36).length, "the late one plays the rest");
      assert.ok(band.worst < 0.05, `${band.worst}`);
      assert.ok(cleared(t));
    });

    it("goes on in the middle when the process comes back", () => {
      const first = start(id, 2);
      const { L } = first;
      for (const sid of sids(2)) first.band.plays(sid, way(L));
      first.band.toBeat(70);
      const { at } = first.t.game.world.data ?? { at: 0 };
      const t = first.t.restart();
      const band = new Band(t);
      for (const sid of sids(2)) band.plays(sid, way(L));
      assert.equal(t.game.world.data?.at, at);
      band.toEnd();
      for (const sid of sids(2)) assert.equal(band.got(sid), itemsOf(L).length);
      assert.equal(t.game.world.all("dog").length, 2);
      assert.deepEqual(t.errors, []);
    });
  });
}

describe("a music level", () => {
  const every = (check: (L: Level, id: string) => void) => {
    for (const id of IDS) check(buildLevel(startOf(id), 1), id);
  };
  const cross = (a: Rect, b: Rect) => a.x < b.x + b.w - 0.02 && a.x + a.w > b.x + 0.02 && a.y < b.y + b.h - 0.02 && a.y + a.h > b.y + 0.02;

  it("ends for the pack when somebody's page never loads", () => {
    const { t, L, band } = start(IDS[0], 1);
    const { sid } = t.join({ name: "Late" });
    (t.client(sid).lag as (ms: number) => void)(4_000_000);
    band.plays("s1", way(L));
    band.toEnd();
    assert.equal(dogOf(t, sid).in, 0);
    assert.equal(t.game.state.phase, PHASE.clear);
  });

  it("is a bonus chapter of its own and the same for every number of players", () => {
    for (const id of IDS) {
      const lv = startOf(id);
      assert.equal(CHAPTERS[placeOf(lv).chapter].bonus, 1);
      const one = JSON.stringify({ ...buildLevel(lv, 1), players: 0 });
      for (let n = 2; n <= 8; n++) assert.equal(JSON.stringify({ ...buildLevel(lv, n), players: 0 }), one);
    }
  });

  it("turns every note of the lead into one thing to collect, exactly on its beat", () => {
    every((L, id) => {
      const { lead } = SONGS[id];
      const items = itemsOf(L);
      assert.deepEqual(items.map((n) => [n.b, n.len, n.midi]), lead.map((n) => n.slice(0, 3)));
      for (const [i, n] of items.entries()) {
        assert.equal(n.i, i);
        assert.ok(Math.abs(n.x + ("ch" in n ? 1 : 0) - beatX(n.b)) < 1e-9, `${id} item at beat ${n.b}`);
      }
      for (const n of [...L.steps, ...L.drums]) assert.ok(Math.abs(n.x + n.w / 2 - beatX(n.b)) < 1e-9, `${id} step or drum at beat ${n.b}`);
      for (const s of L.bursts) assert.ok(Math.abs(s.x - DOG_W / 2 - beatX(s.b)) < 1e-9);
    });
  });

  it("has nothing in the way of anything else", () => {
    every((L, id) => {
      const walls = [...L.solids, ...L.tiles.map((q) => ({ x: q.x, y: q.y, w: 2, h: 2 })), ...L.bursts, ...L.slams.filter((s) => s.hold < 1).map((s) => ({ ...s, y: s.y + s.drop }))];
      for (let i = 0; i < walls.length; i++) for (let j = 0; j < i; j++) assert.ok(!cross(walls[i], walls[j]), `${id} ${JSON.stringify(walls[i])} is in ${JSON.stringify(walls[j])}`);
      const notes = L.notes.map((n) => ({ x: n.x - 0.5, y: n.y - 0.5, w: 1, h: 1, b: n.b }));
      const hard = [...L.solids, ...L.tiles.map((q) => ({ x: q.x, y: q.y, w: 2, h: 2 }))];
      for (const [i, n] of notes.entries()) {
        assert.ok(!hard.some((s) => cross(n, s)), `${id} note at ${n.b} is inside something`);
        assert.ok(i === 0 || !cross(n, notes[i - 1]), `${id} notes at ${n.b} overlap`);
        assert.ok(n.y > 1 && n.y < L.h - 3);
      }
    });
  });

  const body = (me: Runner): Rect => ({ x: me.x - DOG_W / 2 + 0.1, y: me.y - DOG_H + 0.1, w: DOG_W - 0.2, h: DOG_H - 0.3 });

  it("never lets a stomper touch a dog, however it plays", () => {
    every((L, id) => {
      const hits: string[] = [];
      for (const [name, style] of Object.entries({ never, held, way: way(L), early: way(L, -0.4), late: way(L, 0.4), tap: oneTap(L), mash: masher(77), mash2: masher(8888) })) {
        solo(L, style, (me, b) => {
          for (const s of L.slams) if (cross(body(me), { ...s, y: s.y + slamAt(s, b) })) hits.push(`${name} at ${b.toFixed(2)}`);
        });
      }
      assert.deepEqual(hits, [], id);
    });
  });

  it("is easy on everybody: late, lazy and helpless players hear most of it", () => {
    every((L, id) => {
      const least = (name: string, style: Style, got: number, slips: number) => {
        const r = solo(L, style);
        assert.ok(r.got >= got, `${id} ${name} collects ${(r.got * 100).toFixed(0)} %`);
        assert.ok(r.bubbles.length <= slips, `${id} ${name} needs a bubble at ${r.bubbles.map((b) => b.toFixed(1)).join(", ")}`);
        return r.bubbles;
      };
      least("the right way", way(L), 1, 0);
      least("0.35 beats early", way(L, -0.35), 0.93, 0);
      least("0.35 beats late", way(L, 0.35), 0.93, 0);
      least("one tap a bar", oneTap(L), 0.8, 0);
      least("always held", held, 0.35, 3);
      const slips = least("never pressed", never, 0.45, 14);
      for (let i = 1; i < slips.length; i++) assert.ok(slips[i] - slips[i - 1] >= 6, `${id} asks for jumps at ${slips[i - 1].toFixed(1)} and ${slips[i].toFixed(1)}`);
    });
  });

  it("carries everybody on a ride, whatever they press, and never through a wall", () => {
    every((L, id) => {
      for (const [i, s] of L.rides.entries()) {
        assert.ok(s.len >= 1.5 && s.len <= 8, `${id} ride at ${s.b} is ${s.len} beats long`);
        assert.ok(i === 0 || L.rides[i - 1].b + L.rides[i - 1].len <= s.b, `${id} rides at ${s.b} overlap`);
        for (let b = s.b; b <= s.b + s.len; b += 0.05) {
          const box = body({ x: beatX(b), y: rideY(s, b) } as Runner);
          for (const q of [...L.solids.filter((o) => !o.plank), ...L.tiles.map((o) => ({ x: o.x, y: o.y, w: 2, h: 2 }))]) assert.ok(!cross(box, q), `${id} ride at ${b.toFixed(2)} goes through ${JSON.stringify(q)}`);
        }
      }
      for (const [name, style] of Object.entries({ never, held, way: way(L), mash: masher(4711) })) {
        solo(L, style, (me, b) => {
          const s = rideOn(L, b);
          if (s && !me.bb && b > s.b + 1) assert.ok(Math.abs(me.y - rideY(s, b)) < 0.3, `${id} ${name} is off the ride at ${b.toFixed(2)}`);
        });
      }
    });
  });

  it("turns the pack over in the middle of a ride, and only runs and collects up there", () => {
    every((L, id) => {
      for (const m of L.mirrors) {
        for (const b of [m.b0, m.b1]) {
          const s = rideOn(L, b);
          assert.ok(s, `${id} turns over at ${b} without a ride`);
          assert.ok(Math.abs(rideY(s, b) - DOG_H / 2 - m.y) < 0.3, `${id} turns over ${(rideY(s, b) - DOG_H / 2 - m.y).toFixed(2)} off the line at ${b}`);
        }
        const inside = (x: number) => x > m.x0 && x < m.x1;
        for (const s of [...L.drums, ...L.slams, ...L.pipes, ...L.shoves, ...L.tiles]) assert.ok(!inside(s.x), `${id} has a machine on the ceiling at ${s.x}`);
        for (const s of [...L.solids, ...L.steps]) if (inside(s.x)) assert.ok(s.y > m.y + 2, `${id} ground at ${s.x} is too close to the line`);
      }
    });
  });
});
