import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { LEVEL_COUNT, placeOf } from "../client/levels.js";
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

describe("the things of the last try", () => {
  it("do not stand in the way of the next one at 300 ms", () => {
    const p = lab(3, flat("moved", 70).crate(30, 24, 3, 3, 1).L, { lag: 300, jitter: 60 });
    const { world } = p.t.game;
    for (const [i, x] of [40, 44, 48].entries()) world.set(p.bots[i].e, { x, y: 24 });
    world.set(p.all("crate")[0], { x: 4 });
    p.idle(1500);
    const own = (b: Bot) => p.t.client(b.sid).world;
    const before = p.bots.map((b) => own(b).stats.fixes);
    const starts = p.level.spots.slice(0, 3).map((s) => s.x);
    let off = 0;
    world.set(p.bots[2].e, { x: 48, y: 60 });
    p.frames.push(() => {
      for (const b of p.bots.slice(0, 2)) if (b.me.fields.rs === 1) off = Math.max(off, Math.min(...starts.map((x) => Math.abs(x - b.me.x))));
    });
    p.idle(4000);
    assert.equal(p.deaths, 1, p.last);
    assert.ok(off < 0.05, `the old crate pushed a dog ${off.toFixed(2)} tiles`);
    assert.deepEqual(p.bots.slice(0, 2).map((b, i) => own(b).stats.fixes - before[i]), [0, 0], "nobody was corrected");
  });

  it("cannot kill in the next one at 300 ms", () => {
    for (const left of [15, 30, 45, 60]) {
      const p = lab(2, flat("bomb", 70).bomb(30, 24, 4).L, { lag: 300, jitter: 60 });
      const { world } = p.t.game;
      const [a, b] = p.bots;
      world.set(a.e, { x: 30, y: 24 });
      world.set(b.e, { x: 45, y: 24 });
      p.play(a.wait(() => p.all("bomb")[0].st === 1, 4000, "the fuse"));
      const end = Number(p.all("bomb")[0].fu);
      p.play(a.wait(() => world.tick >= end - left, 6000, "the fuse to burn"));
      let dead = 0;
      p.frames.push(() => {
        if (a.me.fields.rs === 1 && a.me.fields.dd) dead++;
      });
      world.set(b.e, { x: 45, y: 60 });
      p.idle(4000);
      assert.equal(world.data?.run, 1, `${left} ticks before the blast`);
      assert.equal(dead, 0, `${left} ticks before the blast`);
    }
  });
});

describe("a bomb that is handed over in the last moment", () => {
  for (const lag of [300, 500]) {
    it(`goes off with whoever has it, never with the one who passed it, at ${lag} ms`, () => {
      let passed = 0;
      let kept = 0;
      for (let left = 28; left <= 84; left += 4) {
        const p = lab(2, flat("late", 70).bomb(20, 24, 4).L, { lag, jitter: 40 });
        const { world } = p.t.game;
        const [a, b] = p.bots;
        const bomb = p.all("bomb")[0];
        world.set(a.e, { x: 20, y: 24, parent: null });
        world.set(b.e, { x: 14, y: 24, parent: null });
        p.play(a.wait(() => bomb.st === 1, 4000, "the fuse"));
        p.play(a.wait(() => world.tick >= Number(bomb.fu) - left - Math.round(lag * 0.03), 6000, "the fuse to burn"));
        b.move(1);
        const end = Number(bomb.fu);
        p.idle(((left + 60) * 1000) / 60);
        if (Number(bomb.fu) > end) passed++;
        else kept++;
        assert.equal(p.deaths, Number(bomb.fu) > end ? 0 : 1, `${left} ticks before the blast: ${p.last}`);
      }
      assert.ok(passed > 2 && kept > 2, `${passed} passed and ${kept} kept`);
    });
  }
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

  it("is hardly corrected at 300 ms when dogs land on each other", () => {
    const most = LEVEL_COUNT / 2;
    const fixed: string[] = [];
    let total = 0;
    for (let lv = 0; lv < LEVEL_COUNT; lv++) {
      const p = new Pack(park(3, { lv, lag: 300, jitter: 60 }), 3);
      const before = p.bots.map((b) => p.t.client(b.sid).world.stats.fixes);
      const live = p.bots.map((b) => wild(b, 977 * (lv + 1) + 13 * b.i, 60));
      for (let ms = 0; ms < 15000; ms += 16) {
        for (const g of live) g.next();
        p.frame();
      }
      p.idle(1500);
      const fixes = p.bots.reduce((n, b, i) => n + p.t.client(b.sid).world.stats.fixes - before[i], 0);
      if (fixes) fixed.push(`level ${lv + 1}: ${fixes}`);
      total += fixes;
    }
    assert.ok(total <= most, `corrected ${total} times, at most ${most} are fine (${fixed.join(", ")})`);
  });
});
