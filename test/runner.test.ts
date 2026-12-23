import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildLevel, CHAPTERS, DOG_H, DOG_W, FOOTPRINT, placeOf, STANDS, startOf, type Level, type Rect } from "../client/levels.js";
import { SONGS } from "../client/levels/songs.js";
import { beatAt, beatX, clockOf, itemsOf, levelOf, pipeAt, RUN, runX, shoveAt, slamAt, TICK } from "../client/world.js";
import { LEVEL_PTS, Park, PHASE } from "../src/park.js";
import { decoProblems } from "./deco.js";
import { dogOf, noErrors, park, sids, type Game } from "./play.js";

afterEach(noErrors);

const IDS = ["express", "drill"];
const SETTLED = 6;
const ARRIVED = 2;
const SHIFTS = [-0.4, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4];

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
const fixes = (t: Game, list: string[]) => list.map((sid) => t.client(sid).world.stats.fixes);

for (const id of IDS) {
  describe(id, () => {
    for (const lag of [0, 150, 300]) {
      for (const n of [1, 4, 8]) {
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
          assert.equal(t.game.state.phase, PHASE.clear);
          assert.equal(t.game.state.pts.s1, pts + LEVEL_PTS);
          assert.equal(t.game.state.deaths, 0);
          t.advance(5000);
          assert.equal(t.game.state.lv, lv + 1, "the next level follows");
        });
      }
    }

    it("forgives a press 0.4 beats early or late", () => {
      const { t, L, band } = start(id, 8);
      for (const [i, sid] of sids(8).entries()) band.plays(sid, way(L, SHIFTS[i]));
      band.toEnd();
      assert.deepEqual([...band.bubbles], []);
      for (const sid of sids(8)) assert.ok(band.got(sid) >= itemsOf(L).length * 0.9, `${sid} got ${band.got(sid)}`);
      assert.ok(t.game.world.all("dog").every((d) => d.in));
    });

    it("is music for somebody who never presses, taps once a bar, holds or mashes", () => {
      const { t, L, band } = start(id, 8, 150);
      const before = fixes(t, sids(8));
      const all = itemsOf(L).length;
      const styles = [never, oneTap(L), held, ...[11, 222, 3333, 44444, 555555].map(masher)];
      for (const [i, sid] of sids(8).entries()) band.plays(sid, styles[i]);
      band.toEnd();
      assert.ok(t.game.world.all("dog").every((d) => d.in), "everybody is in the doghouse");
      assert.ok(band.got("s1") >= all * 0.5 && band.got("s1") <= all * 0.55, `never pressing got ${band.got("s1")} of ${all}`);
      assert.ok(band.got("s2") >= all * 0.85, `one tap a bar got ${band.got("s2")} of ${all}`);
      assert.ok(band.got("s1") < band.got("s2"), "tapping is worth it");
      assert.equal(band.bubbles.get("s2"), undefined, "one tap a bar never needs a bubble");
      for (const [sid, list] of band.bubbles) {
        for (const [i, b] of list.entries()) {
          const pop = band.pops.get(sid)?.[i];
          assert.ok(pop !== undefined && pop - b <= 2.1, `${sid} was carried from ${b} to ${pop}`);
          assert.ok(Math.abs(pop - Math.round(pop)) < 0.06, `${sid} popped off the beat at ${pop}`);
        }
      }
      const needed = band.bubbles.get("s1") ?? [];
      for (const [i, b] of needed.entries()) assert.ok(i === 0 || b - needed[i - 1] >= 7.9, `two things to jump over at ${needed[i - 1]} and ${b}`);
      assert.deepEqual(fixes(t, sids(8)), before, "nobody was corrected");
    });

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
      assert.equal(t.game.state.phase, PHASE.clear);
    });

    it("lets somebody drop in at any beat, the last ones too", () => {
      for (const beat of [2, 85, 118, 141, 153, levelOf({ lv: startOf(id), n: 1 })!.out - 1]) {
        const { t, band } = start(id, 1);
        band.toBeat(beat);
        t.join({ name: "Late" });
        band.toEnd();
        assert.equal(t.game.world.all("dog").length, 2);
      }
    });

    it("clears for the rest when the last one outside leaves", () => {
      const { t, L, band } = start(id, 2);
      band.toBeat(L.out - 2);
      t.leave("s2");
      band.toEnd();
      assert.equal(t.game.state.phase, PHASE.clear);
    });

    it("starts the song over by vote, without a correction", () => {
      const { t, L, band } = start(id, 3, 150);
      for (const sid of sids(3)) band.plays(sid, way(L));
      band.toBeat(50);
      const before = fixes(t, sids(3));
      t.input("s1", "restart");
      band.toBeat(51);
      assert.equal(t.game.world.data?.run, 0, "one of three is not enough");
      t.input("s2", "restart");
      band.until(() => t.game.world.data?.run === 1 && t.game.state.phase === PHASE.play);
      band.until(() => beatOf(t) > 0.1 && beatOf(t) < 1);
      assert.ok(t.game.world.all("dog").every((d) => d.nc === 0 && d.rs === 1));
      assert.equal(t.game.world.all("door").length, 1);
      band.toEnd();
      for (const sid of sids(3)) assert.equal(band.got(sid), itemsOf(L).length);
      assert.deepEqual(fixes(t, sids(3)), before);
      assert.ok(band.worst < 0.05, `${band.worst}`);
    });

    it("counts the votes again when somebody leaves", () => {
      const { t, band } = start(id, 4);
      band.toBeat(20);
      t.input("s1", "restart");
      t.input("s2", "restart");
      band.toBeat(21);
      assert.equal(t.game.world.data?.run, 0, "two of four is not enough");
      t.leave("s4");
      t.advance(50);
      assert.equal(t.game.state.phase, PHASE.dead, "two of three is enough");
      band.until(() => t.game.world.data?.run === 1 && t.game.state.phase === PHASE.play);
      assert.deepEqual(t.game.state.redo, []);
    });

    it("goes on in the middle when the process comes back", () => {
      const { t, L, band } = start(id, 2);
      for (const sid of sids(2)) band.plays(sid, way(L));
      band.toBeat(70);
      const { game } = t;
      const { at } = game.world.data ?? { at: 0 };
      let begin = () => {};
      const back = new Proxy(game, {
        get(g, key) {
          if (key === "resumed") return true;
          if (key === "on") return (name: "start", listener: () => void) => (name === "start" ? void (begin = listener) : g.on(name, listener));
          const value = Reflect.get(g, key, g);
          return typeof value === "function" ? value.bind(g) : value;
        },
        set: (g, key, v) => Reflect.set(g, key, v, g),
      });
      new Park(back as typeof game, { submit: () => Promise.resolve("saved") });
      begin();
      assert.equal(game.world.data?.at, at);
      band.toEnd();
      for (const sid of sids(2)) assert.equal(band.got(sid), itemsOf(L).length);
      assert.equal(game.world.all("dog").length, 2);
    });
  });
}

describe("a music level", () => {
  const every = (check: (L: Level, id: string) => void) => {
    for (const id of IDS) check(buildLevel(startOf(id), 1), id);
  };
  const cross = (a: Rect, b: Rect) => a.x < b.x + b.w - 0.02 && a.x + a.w > b.x + 0.02 && a.y < b.y + b.h - 0.02 && a.y + a.h > b.y + 0.02;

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

  it("does everything on something you hear", () => {
    every((L, id) => {
      const { lead, hits } = SONGS[id];
      const heard = [...lead.map((n) => n[0]), ...hits.map((h) => h[0])];
      const near = (b: number, by: number) => heard.some((h) => Math.abs(h - b) <= by);
      for (const [b] of L.way) assert.ok(near(b, 0.51), `${id} press at ${b}`);
      for (const d of L.drums) assert.ok(near(d.b, 0), `${id} drum at ${d.b}`);
      for (const s of L.bursts) assert.ok(near(s.b, 0), `${id} burst at ${s.b}`);
      for (const s of L.slams) for (const b of s.beats) assert.ok(near(b, 0), `${id} slam at ${b}`);
      const loud = hits.filter(([, kind]) => kind === "crash").map(([b]) => b);
      const silent = loud.filter((b) => ![...L.bursts, ...L.drums, ...L.steps, ...L.notes].some((s) => s.b === b));
      assert.deepEqual(silent, [], `${id} leaves a crash alone`);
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

  it("has ground that touches or leaves a real gap", () => {
    every((L, id) => {
      const land = L.solids.filter((s) => s.ground).sort((a, b) => a.x - b.x);
      for (let i = 1; i < land.length; i++) {
        const gap = land[i].x - land[i - 1].x - land[i - 1].w;
        assert.ok(Math.abs(gap) < 1e-9 || gap >= 1, `${id} has a slit of ${gap} at ${land[i].x}`);
      }
    });
  });

  it("lets nothing hang in the air: walls, cars and scenery stand on something from the start", () => {
    every((L, id) => {
      const stands = (x: number, w: number, y: number) => {
        let to = x;
        for (const s of L.solids.filter((q) => Math.abs(q.y - y) < 0.01).sort((a, b) => a.x - b.x)) if (s.x <= to + 0.01) to = Math.max(to, s.x + s.w);
        return to >= x + w - 0.01;
      };
      for (const b of L.bursts) assert.ok(stands(b.x, b.w, b.y + b.h), `${id} wall at beat ${b.b}`);
      for (const c of L.cars) assert.ok(stands(c.x, c.w, c.y), `${id} car at ${c.x}`);
      const cars = [...L.cars].sort((a, b) => a.x - b.x);
      for (const [i, c] of cars.entries()) assert.ok(i === 0 || c.x - cars[i - 1].x - cars[i - 1].w >= 1 - 1e-9, `${id} cars touch at ${c.x}`);
      if (L.cars.length) for (const s of L.steps) if (s.kind === "xylo") assert.ok(L.cars.some((c) => s.x + s.w / 2 >= c.x && s.x + s.w / 2 <= c.x + c.w && c.y > s.y), `${id} step at beat ${s.b} has no roof for its legs`);
      assert.deepEqual(decoProblems(L), [], id);
    });
  });

  it("keeps scenery away from notes, letters and everything that moves", () => {
    every((L, id) => {
      const busy: Rect[] = [
        ...L.notes.map((n) => ({ x: n.x - 0.5, y: n.y - 0.5, w: 1, h: 1 })),
        ...L.tiles.map((q) => ({ x: q.x, y: q.y, w: 2, h: 2 })),
        ...L.bursts,
        ...L.slams.map((s) => ({ ...s, h: s.h + s.drop })),
        ...L.drums.map((d) => ({ x: d.x, y: d.y, w: d.w, h: 1 })),
        ...L.steps.map((s) => ({ x: s.x, y: s.y, w: s.w, h: 1 })),
        ...L.shoves.map((s) => ({ ...s, w: s.w + RUN.V * (s.b1 - s.b0) })),
      ];
      assert.ok(L.deco.length >= 25);
      for (const d of L.deco) {
        const w = FOOTPRINT[d.kind];
        const box = { x: d.x - w / 2, y: d.y - STANDS[d.kind], w, h: STANDS[d.kind] };
        assert.ok(!busy.some((b) => cross(box, b)), `${id} ${d.kind} at ${d.x}`);
      }
    });
  });

  it("never lets a stomper touch a dog, however it plays", () => {
    for (const id of IDS) {
      const { t, L, band } = start(id, 8);
      const styles = [never, held, way(L), way(L, -0.4), way(L, 0.4), oneTap(L), masher(77), masher(8888)];
      for (const [i, sid] of sids(8).entries()) band.plays(sid, styles[i]);
      const hits: string[] = [];
      band.until(() => {
        const b = beatOf(t);
        for (const d of t.game.world.all("dog")) {
          if (d.in) continue;
          const body = { x: d.x - DOG_W / 2 + 0.1, y: d.y - DOG_H + 0.1, w: DOG_W - 0.2, h: DOG_H - 0.3 };
          for (const s of L.slams) if (cross(body, { ...s, y: s.y + slamAt(s, b) })) hits.push(`${d.owner} at ${b.toFixed(2)}`);
        }
        return t.game.state.phase !== PHASE.play;
      });
      assert.deepEqual(hits, [], id);
    }
  });

  it("moves its stompers, pipes and crates with the beat", () => {
    every((L) => {
      for (const s of L.slams) {
        assert.equal(slamAt(s, s.beats[0]), s.drop);
        assert.ok(slamAt(s, s.beats[0] - 0.4) <= 0);
      }
      for (const p of L.pipes) assert.equal(pipeAt(p, p.beats[0] + 0.5), p.up);
      for (const s of L.shoves) {
        for (let b = s.b0; b < s.b1; b += 0.25) assert.ok(Math.abs(shoveAt(s, b).x - DOG_W / 2 - beatX(b)) < 1e-9, "the crate stays at the paws");
        assert.equal(shoveAt(s, s.b1 + 1).y, s.y + s.h);
      }
      assert.ok(Math.abs(runX(L, 1e6) - beatX(L.out)) < 1e-9);
      assert.ok(TICK === 60 && RUN.V === 3);
    });
  });
});
