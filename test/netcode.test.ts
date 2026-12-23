import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { LEVEL_COUNT, placeOf } from "../client/levels.js";
import def, {  } from "../client/world.js";
import { flat, lab, noErrors, Pack, park, type Bot } from "./play.js";

afterEach(noErrors);


describe("deaths on other screens", () => {
  for (const [lag, jitter] of [[300, 40]] as const) {
    it(`a dog that runs into spikes dies on them on every screen at ${lag} ms`, () => {
      const p = lab(2, flat("spikes").spikes(30, 24, 3).L, { lag, jitter });
      const [a, b] = p.bots;
      p.t.game.world.set(a.e, { x: 20, y: 24 });
      p.idle(400 + lag);
      let x = NaN;
      p.t.client(b.sid).world.on("cue", ({ name, entity }) => {
        if (name === "die" && entity.owner === a.sid) x = entity.x;
      });
      a.move(1);
      p.idle(2200 + lag * 2);
      assert.equal(p.deaths, 1, p.last);
      assert.ok(x > 28.8 && x < 31, `the other screen heard it at ${x}`);
    });
  }

  it("everyone is back at the start together, corrected by nothing", () => {
    const p = lab(3, flat("spikes").spikes(30, 24, 3).L, { lag: 300, jitter: 40 });
    p.t.game.world.set(p.bots[1].e, { x: 26, y: 24 });
    p.idle(1000);
    const before = p.bots.map((b) => p.t.client(b.sid).world.stats.fixes);
    p.bots[1].move(1);
    p.idle(500);
    p.bots[1].move(0);
    p.idle(3500);
    assert.equal(p.deaths, 1);
    for (const [i, b] of p.bots.entries()) {
      assert.equal(p.t.client(b.sid).world.stats.fixes - before[i], 0, `${b.sid} was corrected`);
      for (const e of p.t.client(b.sid).world.entities) if (e.kind === "dog") assert.equal(e.fields.rs, 1);
    }
  });
});

describe("a new level", () => {
  for (const [lag, jitter] of [[200, 40]] as const) {
    it(`starts with everyone alive right after the last one restarted at ${lag} ms`, () => {
      const died: string[] = [];
      for (let lv = 1; lv < LEVEL_COUNT; lv++) {
        if (placeOf(lv).part === 0) continue;
        const t = park(2, { lv: lv - 1, lag, jitter });
        const p = new Pack(t, 2);
        const { state } = t.game;
        let seen = 0;
        p.frames.push(() => {
          if (state.lv !== lv) return;
          for (const b of p.bots) for (const e of t.client(b.sid).world.entities) if (e.kind === "dog" && e.fields.dd) seen++;
        });
        let deaths = 0;
        for (let ms = 0; ms < 6000 && state.lv !== lv; ms += 16) {
          for (const e of p.all("dog")) if (!e.in) t.game.world.set(e, { dd: 0, in: 1 });
          const { data } = t.game.world;
          if (data && ms % 160 === 0) t.game.world.data = { ...data };
          for (const b of p.bots) b.move(ms % 96 < 48 ? 1 : -1);
          deaths = state.deaths;
          p.frame();
        }
        assert.equal(state.lv, lv);
        for (const b of p.bots) b.move(0);
        p.idle(500 + lag);
        if (state.deaths > deaths || seen) died.push(`${p.level.stage} (${p.last || "only on a screen"})`);
      }
      assert.deepEqual(died, []);
    });
  }
});

describe("random play", () => {
  const wild = function* (b: Bot, seed: number, steps: number) {
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < steps; k++) {
      const r = rnd();
      b.move(r < 0.25 ? -1 : r < 0.75 ? 1 : 0);
      b.press(rnd() < 0.35);
      yield* b.pause(120 + rnd() * 200);
    }
    b.move(0);
    b.press(false);
  };

  for (let lv = 0; lv < LEVEL_COUNT; lv++) {
    it(`is only corrected on level ${lv + 1} at 300 ms when two dogs land on each other`, (t) => {
      let refused = 0;
      const { dog } = def.kinds;
      const { step } = dog;
      t.after(() => { dog.step = step; });
      dog.step = function (me, input, w) {
        if (w.app && me.parent === null && Number(me.pp) > 0) refused++;
        step?.call(this, me, input, w);
      };
      const p = new Pack(park(3, { lv, lag: 300, jitter: 60 }), 3);
      const before = p.bots.map((b) => p.t.client(b.sid).world.stats.fixes);
      const live = p.bots.map((b) => wild(b, 977 * (lv + 1) + 13 * b.i, 60));
      for (let ms = 0; ms < 15000; ms += 16) {
        for (const g of live) g.next();
        p.frame();
      }
      p.idle(1500);
      const fixes = p.bots.map((b, i) => p.t.client(b.sid).world.stats.fixes - before[i]);
      assert.ok(fixes[0] + fixes[1] + fixes[2] <= refused, `corrected ${fixes.join(", ")} times, ${refused} rides refused`);
    });
  }
});
