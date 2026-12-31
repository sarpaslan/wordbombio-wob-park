import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { lab, level, noErrors, type Bot, type Pack } from "./play.js";

afterEach(noErrors);

const cliff = (name: string, h = 60) => level(name, 70, h).ground(0, 20, 14).ground(30, 70, 14).spawn(12, 14).key(66, 14).door(60, 14).rope(6).L;
const place = (p: Pack, xs: number[], y = 14) => {
  p.bots.forEach((b, i) => p.t.game.world.set(b.e, { x: xs[i], y, parent: null, vx: 0, vy: 0 }));
  p.idle(500 + p.lag * 2);
};
const fixes = (p: Pack) => p.bots.map((b) => p.t.client(b.sid).world.stats.fixes);
const seen = (p: Pack, b: Bot, other: Bot) => {
  const e = p.t.client(b.sid).world.entities.find((d) => d.owner === other.sid);
  assert.ok(e);
  return e;
};

for (const lag of [0, 200, 300, 500]) {
  describe(`the rope at ${lag} ms`, () => {
    const setup = { lag, jitter: lag ? 40 : 0 };

    it("holds a dog that walks off a ledge, and a friend pulls it back up", () => {
      const p = lab(2, cliff("fall"), setup);
      const [a, b] = p.bots;
      place(p, [18.4, 19.95]);
      const before = fixes(p);
      b.move(1);
      p.idle(1200);
      b.move(0);
      p.idle(1600 + lag * 2);
      assert.ok(b.e.hg, "it hangs on the rope");
      assert.ok(b.y > 15.5 && b.y < 21, `it hangs at ${b.y}`);
      assert.ok(a.ground && a.y === 14, "the friend still stands on the ledge");
      assert.ok(Math.abs(seen(p, a, b).y - b.y) < 0.7, "the friend sees it where it hangs");
      a.move(-1);
      p.idle(3400 + lag * 2);
      a.move(0);
      p.idle(600 + lag * 2);
      assert.ok(b.ground && Math.abs(b.y - 14) < 0.1, `it is back on the ledge, not at ${b.x}, ${b.y}`);
      assert.deepEqual(fixes(p), before, "nobody was corrected");
      assert.equal(p.deaths, 0, p.last);
    });

    it("carries three dogs that hang on each other", () => {
      const p = lab(4, cliff("chain"), setup);
      const [a, b, c, d] = p.bots;
      place(p, [15, 16.55, 18.1, 19.65]);
      const before = fixes(p);
      for (const q of [d, c, b]) {
        p.play(q.walk(19.4, 6000, 0.5));
        const next = p.bots[q.i - 1];
        p.play(next.walk(q.x - 1.8, 6000, 0.5));
        q.move(1);
        q.press(q !== d);
        p.idle(700);
        q.press(false);
        q.move(0);
        p.idle(1200 + lag * 2);
      }
      p.idle(2500);
      assert.equal(p.deaths, 0, p.last);
      assert.ok(a.ground && a.y === 14, `the first dog still stands, at ${a.x}, ${a.y}`);
      for (const [low, high] of [[b, a], [c, b], [d, c]]) assert.ok(low.y > high.y + 0.5, `${low.sid} hangs below ${high.sid}: ${low.y} and ${high.y}`);
      const was = [b.y, c.y, d.y];
      p.idle(1500);
      [b, c, d].forEach((q, i) => assert.ok(Math.abs(q.y - was[i]) < 0.6, `${q.sid} hangs still`));
      assert.deepEqual(fixes(p), before, "nobody was corrected");
    });

    it("never lets go of a dog while the pack is pulled up", () => {
      const p = lab(4, cliff("haul"), setup);
      const [a, ...rest] = p.bots;
      place(p, [15, 16.55, 18.1, 19.65]);
      for (const b of rest.reverse()) {
        p.play(b.walk(19.4, 6000, 0.5));
        b.move(1);
        b.press(true);
        p.idle(700);
        b.move(0);
        b.press(false);
        p.idle(1200 + lag * 2);
      }
      const high = p.bots.map((b) => b.y);
      const sunk = { most: 0, who: "" };
      p.frames.push(() => p.bots.forEach((b, i) => {
        high[i] = Math.min(high[i], b.y);
        if (b.y < 15 || b.y - high[i] <= sunk.most) return;
        sunk.most = b.y - high[i];
        sunk.who = b.sid;
      }));
      a.move(-1);
      p.idle(7000);
      assert.equal(p.deaths, 0, p.last);
      assert.ok(sunk.most < 0.6, `${sunk.who} fell back ${sunk.most.toFixed(1)} tiles`);
    });

    it("never pulls a friend that stands still off its feet", () => {
      const p = lab(2, cliff("tug"), setup);
      const [a, b] = p.bots;
      place(p, [8, 12]);
      const before = fixes(p);
      b.move(1);
      p.idle(3000);
      b.move(0);
      p.idle(800);
      assert.ok(a.ground && b.ground, "both stand");
      assert.ok(b.x - a.x < 8.5, `the rope gave ${b.x - a.x}`);
      assert.ok(a.x > 9, "the friend was pulled along");
      assert.deepEqual(fixes(p), before, "nobody was corrected");
    });
  });
}

describe("a pack of eight on ropes", () => {
  for (const lag of [200, 500]) {
    it(`never tears one at ${lag} ms, however hard the ends pull`, () => {
      const p = lab(8, level("long", 140, 40).ground(0, 140, 24).spawn(20, 24).key(136, 24).door(130, 24).rope(6).L, { lag, jitter: 60 });
      place(p, p.bots.map((_, i) => 50 + i * 1.8), 24);
      const before = fixes(p);
      let most = 0;
      p.frames.push(() => p.bots.forEach((b, i) => {
        if (i) most = Math.max(most, Math.abs(Number(b.e.x) - Number(p.bots[i - 1].e.x)));
      }));
      p.bots[0].move(-1);
      p.bots[7].move(1);
      p.idle(12_000);
      assert.ok(most < 15, `a rope was ${most.toFixed(1)} tiles long`);
      assert.deepEqual(fixes(p), before, "nobody was corrected");
    });
  }
});

describe("a rope for one", () => {
  it("is tied to the post it touches and comes off when it runs out", () => {
    const L = level("post", 70, 60).ground(0, 20, 14).ground(30, 70, 14).spawn(10, 14).key(66, 14).door(60, 14).rope(6).post(18, 14).L;
    const p = lab(1, L);
    const [a] = p.bots;
    p.play(a.walk(17.6));
    a.move(1);
    p.idle(700);
    a.move(0);
    p.idle(1500);
    assert.ok(a.e.hg, "it hangs on the post");
    assert.ok(a.y > 15 && a.y < 20, `it hangs at ${a.y}`);
    a.press(true);
    a.move(-1);
    p.idle(400);
    a.press(false);
    p.idle(1200);
    a.move(0);
    assert.equal(p.deaths, 0, p.last);
  });

  it("comes off wherever a dog lands, so it can walk on", () => {
    for (const drop of [1, 1.5, 2, 2.5, 3.5, 5]) {
      const L = level("step", 60, 50).ground(0, 20, 14).ground(20, 60, 14 + drop).post(19, 14).rope(6).spawn(2, 14).key(56, 14 + drop).door(50, 14 + drop).L;
      const p = lab(1, L);
      const [a] = p.bots;
      p.play(a.walk(19));
      a.move(1);
      p.idle(4000);
      assert.ok(a.x > 30, `a floor ${drop} lower holds it at ${a.x.toFixed(2)}`);
    }
  });

  it("lets a dog walk away on the ground", () => {
    const L = level("post", 70, 60).ground(0, 70, 14).spawn(10, 14).key(66, 14).door(60, 14).rope(6).post(14, 14).L;
    const p = lab(1, L);
    const [a] = p.bots;
    a.move(1);
    p.idle(4000);
    assert.ok(a.x > 34, `it got to ${a.x}`);
    assert.equal(a.e.po, 0);
  });
});
