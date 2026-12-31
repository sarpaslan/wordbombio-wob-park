import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { ANIM } from "../client/world.js";
import { DEATH_MS, GOLD_PTS, LEVEL_PTS } from "../src/park.js";
import { lab, level, noErrors, type Bot, type Moves, type Pack } from "./play.js";

afterEach(noErrors);

const field = (name: string, w = 70, h = 40, top = 24) => level(name, w, h).ground(0, w, top).spawn(2, top).key(w - 4, top).door(w - 8, top);
const fixes = (p: Pack) => p.bots.map((b) => p.t.client(b.sid).world.stats.fixes);
const put = (p: Pack, spots: [number, number][]) => {
  spots.forEach(([x, y], i) => p.t.game.world.set(p.bots[i].e, { x, y, parent: null, vx: 0, vy: 0 }));
  p.idle(500 + p.lag * 2);
  return fixes(p);
};
const calm = (p: Pack, before: number[]) => {
  assert.equal(p.deaths, 0, p.last);
  assert.deepEqual(fixes(p), before, "nobody was corrected");
};

for (const lag of [0, 300, 500]) {
  const setup = { lag, jitter: lag ? 40 : 0 };

  describe(`new things at ${lag} ms`, () => {
    it("two dogs swing over a pit on two vines", () => {
      const L = level("vines", 70, 40).ground(0, 16, 20).ground(34, 70, 20).vine(19, 6, 11, 0.8, 3.4).vine(30, 6, 11, 0.8, 3.4, 0.5).spawn(2, 20).key(66, 20).door(60, 20).L;
      const p = lab(2, L, setup);
      const before = fixes(p);
      p.each(function* (b: Bot): Moves {
        yield* b.walk(b.i ? 15 : 12.6);
        yield* b.grab(0, 1);
        yield* b.swing(1);
        yield* b.wait(() => b.vine === 1 || b.ground, 4000, "the second vine");
        if (b.vine === 1) yield* b.swing(1);
        yield* b.wait(() => b.ground, 4000, "the other side");
        yield* b.walk(b.i ? 41 : 38);
      });
      for (const b of p.bots) assert.ok(b.x > 34, `${b.sid} is over at ${b.x}`);
      calm(p, before);
    });

    it("barrels fire where they point, the big one once everybody is inside", () => {
      const L = field("barrels").barrel(10, 21, { dir: 1, turn: 2, period: 3 }).barrel(18, 13, { dir: 2, auto: 0.5 }).barrel(30, 13, { dir: 3 }).barrel(48, 21, { need: 2, dir: 1 }).L;
      const p = lab(2, L, setup);
      const before = fixes(p);
      p.each(function* (b: Bot): Moves {
        yield* b.walk(b.i ? 9 : 6.5);
        yield* b.pause(b.i ? 0 : 2500);
        yield* b.into(0, 1);
        yield* b.fire(1);
        yield* b.into(1);
        yield* b.into(2);
        yield* b.fire(3);
        yield* b.wait(() => b.ground, 4000, "the ground");
        yield* b.walk(b.i ? 46 : 43);
        yield* b.into(3, 1);
        yield* b.wait(() => !b.me.fields.br && b.ground, 9000, "the big shot");
      });
      for (const b of p.bots) assert.ok(b.x > 56, `${b.sid} flew to ${b.x}`);
      calm(p, before);
    });

    it("a jump on a moving lift comes down where it began, on a friend's head too", () => {
      const L = level("ferry", 70, 40).ground(0, 8, 24).ground(60, 70, 24).water(8, 60, 30).lift(10, 20, 6, [[0, 0], [30, 0], [0, 0]], 20).spawn(2, 24).key(66, 24).door(63, 24).L;
      const p = lab(2, L, setup);
      const { world } = p.t.game;
      const [a, b] = p.bots;
      const lift = p.all("lift")[0];
      const seat = { vx: 0, vy: 0, gr: 1 };
      world.set(a.e, { ...seat, parent: lift.id, x: 3, y: 0 });
      world.set(b.e, { ...seat, parent: a.e.id, x: 0, y: -1.5 });
      p.idle(500 + lag * 2);
      const before = fixes(p);
      for (const [who, on] of [[b, a.e.id], [a, lift.id], [b, a.e.id]] as const) {
        const x = Number(who.e.x);
        p.play(who.jump(300));
        p.idle(1100 + lag);
        assert.equal(who.e.parent, on, `${who.sid} is back on what it jumped from`);
        assert.ok(Math.abs(Number(who.e.x) - x) < 0.3, `${who.sid} came down ${(Number(who.e.x) - x).toFixed(2)} away`);
      }
      calm(p, before);
    });

    it("a barrel for two sends on who was left behind", () => {
      const L = level("behind", 70, 40).ground(0, 20, 24).ground(28, 70, 24).water(20, 28, 30).barrel(15, 21, { need: 2, dir: 1 }).spawn(2, 24).key(66, 24).door(60, 24).L;
      const p = lab(2, L, setup);
      put(p, [[12, 24], [6, 24]]);
      const [a, b] = p.bots;
      p.play(a.into(0, 1));
      p.idle(1500);
      assert.equal(a.e.br, 1, "it waits for its friend");
      p.play(b.into(0, 1), b.wait(() => b.x > 24, 9000, "the big shot"));
      p.t.game.world.set(a.e, { x: 12, y: 24, parent: null, br: 0, fl: 0, vx: 0, vy: 0 });
      p.idle(500 + lag * 2);
      p.play(a.into(0, 1), a.wait(() => a.x > 28 && a.ground, 9000, "a shot for itself"));
      assert.equal(p.deaths, 0, p.last);
    });

    it("a stone that falls into a barrel comes out of it", () => {
      const p = lab(1, field("deep").barrel(24, 19, { dir: 2 }).L, setup);
      const [a] = p.bots;
      p.t.game.world.set(a.e, { x: 24, y: 16, a: ANIM.stone, zp: p.t.game.world.tick + 400, parent: null, gr: 0 });
      p.play(a.wait(() => Number(a.e.br) === 1, 4000, "the barrel"));
      p.idle(1000 + lag);
      a.press(true);
      p.idle(300);
      a.press(false);
      a.move(1);
      p.idle(1500 + lag);
      assert.ok(!a.e.br && a.x > 26, `it is still at ${a.x}, ${a.y}`);
    });

    it("two who reach for one snack see the same dog grow", () => {
      const p = lab(2, field("race").snack(24, 24).L, setup);
      const before = put(p, [[14, 24], [34.5, 24]]);
      const [a, b] = p.bots;
      let both = 0;
      p.frames.push(() => {
        for (const q of p.bots) if (q.view.entities.filter((e) => e.kind === "dog" && e.fields.sz === 1).length > 1) both++;
      });
      a.move(1);
      b.move(-1);
      p.idle(1600);
      a.move(0);
      b.move(0);
      p.idle(2000);
      assert.deepEqual(p.bots.map((q) => Number(q.e.sz)).sort(), [0, 1]);
      assert.equal(both, 0, "nobody saw two giants");
      calm(p, before);
    });

    it("the snack comes back when the giant leaves the match", () => {
      const p = lab(1, field("gone").snack(24, 24).L, setup);
      const { t } = p;
      const [a] = p.bots;
      const late = t.join({ name: "Late" });
      t.advance(1500);
      const giant = t.game.world.all("dog").find((d) => d.owner === late.sid)!;
      t.game.world.set(giant, { x: 24, y: 24, nw: 0, parent: null });
      p.idle(600 + lag);
      assert.equal(giant.sz, 1);
      t.leave(late.sid);
      p.idle(500 + lag);
      t.game.world.set(a.e, { x: 18, y: 24, parent: null });
      p.idle(300 + lag);
      p.play(a.walk(24));
      p.idle(500 + lag);
      assert.equal(a.e.sz, 1);
    });

    it("the stone face catches who runs and lets who stands still", () => {
      const p = lab(2, field("face").idol(20, 24, 12, 40, 4, 1.6).L, setup);
      const [a, b] = p.bots;
      const before = put(p, [[6, 24], [10, 24]]);
      let careful = 0;
      let wild = 0;
      p.frames.push(() => {
        if (a.e.a === ANIM.stone) careful++;
        if (b.e.a === ANIM.stone) wild++;
      });
      p.play(a.sneak(48), (function* (): Moves {
        b.move(1);
        yield* b.pause(5000);
        yield* b.sneak(44);
      })());
      assert.equal(careful, 0, "the careful one was never caught");
      assert.ok(wild > 20, "the wild one was");
      calm(p, before);
    });

    it("a bubble carries a dog over the water", () => {
      const L = level("bubble", 60, 40).ground(0, 20, 30).ground(26, 60, 18).water(20, 26, 32).bubbles(17, 30, 12, 3).spawn(2, 30).key(56, 18).door(50, 18).L;
      const p = lab(2, L, setup);
      const before = fixes(p);
      p.each(function* (b: Bot): Moves {
        yield* b.pause(b.i ? 0 : 3000);
        yield* b.walk(17, 9000, 0.6);
        yield* b.float(b.i ? 32 : 29, 22);
      });
      for (const b of p.bots) assert.equal(b.y, 18, `${b.sid} is over at ${b.x}`);
      calm(p, before);
    });

    it("a gull pops a bubble", () => {
      const L = level("gull", 60, 40).ground(0, 60, 30).bubbles(17, 30, 12, 3).gull(17, 20, [[0, 0], [0, 0]], 4).spawn(2, 30).key(56, 30).door(50, 30).L;
      const p = lab(1, L, setup);
      const [a] = p.bots;
      p.play(a.walk(17, 9000, 0.6), a.wait(() => Number(a.me.fields.bb) > 0, 9000, "a bubble"));
      let top = 30;
      p.frames.push(() => (top = Math.min(top, a.y)));
      p.idle(5000 + lag);
      assert.ok(top > 20 && top < 24, `it was popped at ${top}`);
    });

    it("three dogs clear the skipping rope together", () => {
      const p = lab(3, field("skip").gate(40, 24, 5).skip(16, 34, 24, 6, 0).L, setup);
      const before = put(p, [[20, 24], [24, 24], [28, 24]]);
      p.each((b) => b.skip());
      p.play(p.bots[2].walk(46, 9000, 0.6));
      calm(p, before);
    });

    it("who stands under the skipping rope trips and it starts again", () => {
      const p = lab(2, field("trip").gate(40, 24, 5).skip(16, 34, 24, 4, 0).L, setup);
      put(p, [[20, 24], [26, 24]]);
      const [a, b] = p.bots;
      let stunned = 0;
      let most = 0;
      p.frames.push(() => {
        if (b.e.a === ANIM.stun) stunned++;
        most = Math.max(most, Number(p.all("skip")[0].n));
      });
      p.play(a.pause(6000));
      assert.ok(stunned > 20, "it lies on its back");
      assert.ok(most < 4, "and the rope does not count it");
      p.each((q) => q.skip());
      assert.equal(p.all("skip")[0].n, 4);
    });

    it("a curtain makes a giant that breaks walls and pushes for four", () => {
      const L = field("giant", 80).curtain(12, 24, 5, 1).wall(20, 24, 1.5, 6).crate(26, 24, 3, 3, 4).curtain(44, 24, 5, 0).L;
      const p = lab(2, L, setup);
      const before = put(p, [[1, 24], [9, 24]]);
      const [, b] = p.bots;
      b.move(1);
      p.idle(9000);
      b.move(0);
      p.idle(300);
      assert.equal(p.all("wall")[0].br, 1, "the wall is gone");
      assert.ok(p.all("crate")[0].x > 40, `the crate went to ${p.all("crate")[0].x}`);
      calm(p, before);
    });

    it("a gate turns a dog upside down and back", () => {
      const L = level("turn", 70, 30).ground(0, 70, 24).block(0, 0, 70, 6).turn(12, 6, 1.5, 18, 1).turn(40, 6, 1.5, 18, 0).block(24, 6, 2, 1.5).spawn(2, 24).key(66, 24).door(60, 24).L;
      const p = lab(2, L, setup);
      const before = put(p, [[1, 24], [6, 24]]);
      const [, b] = p.bots;
      let roof = 0;
      p.frames.push(() => {
        if (b.e.up && b.e.gr && Math.abs(Number(b.e.y) - 6) < 0.1) roof++;
      });
      b.move(1);
      for (let ms = 0; ms < 9000; ms += 16) {
        b.press(Math.abs(b.x - 22.4) < 0.6);
        p.frame();
      }
      b.move(0);
      p.idle(300);
      assert.ok(roof > 40, "it walked on the ceiling");
      assert.ok(b.x > 50 && b.y === 24 && !b.e.up, `it is back on the ground at ${b.x}, ${b.y}`);
      calm(p, before);
    });

    it("the balloon goes where the dogs stand", () => {
      const L = level("balloon", 90, 50).ground(0, 30, 40).ground(60, 90, 28).water(30, 60, 46).balloon(20, 39.25).spawn(4, 40).key(86, 28).door(80, 28).L;
      const p = lab(2, L, setup);
      const before = put(p, [[23, 39.2], [25.4, 39.2]]);
      const [a, b] = p.bots;
      const k = p.all("balloon")[0];
      p.play(b.wait(() => Number(k.y) < 26, 12000, "the balloon to rise"));
      a.move(1);
      p.play(b.wait(() => Number(k.x) > 40, 16000, "the balloon to drift"));
      a.move(0);
      assert.equal(k.st, 0);
      calm(p, before);
    });

    it("the balloon slides along a ceiling with the burner on", () => {
      const L = level("ceiling", 60, 50).ground(0, 60, 40).block(0, 10, 60, 2).balloon(20, 39.25).spawn(4, 40).key(56, 40).door(50, 40).L;
      const p = lab(2, L, setup);
      const before = put(p, [[23, 39.2], [25.4, 39.2]]);
      const [, b] = p.bots;
      const k = p.all("balloon")[0];
      p.play(b.wait(() => Number(k.y) < 26.1, 12000, "the balloon to reach the ceiling"));
      const x = Number(k.x);
      p.play(b.wait(() => Number(k.x) > x + 3, 6000, "the balloon to slide on"));
      calm(p, before);
    });

    it("hiccups lift a friend out of the honey", () => {
      const p = lab(2, field("hiccup").honey(20, 23, 8).block(28, 21, 6, 3).hiccup(3).L, setup);
      const before = put(p, [[26.8, 23], [10, 24]]);
      const [a, b] = p.bots;
      p.play(a.jump(200));
      p.idle(300);
      assert.ok(Math.abs(a.y - 23) < 0.01, "it cannot jump from the honey by itself");
      a.move(1);
      p.play(b.jump(300), a.wait(() => a.x > 29, 4000, "the way up"));
      a.move(0);
      p.idle(300 + lag * 2);
      assert.ok(Math.abs(a.y - 21) < 0.01, `the friend's jump took it up, it is at ${a.x}, ${a.y}`);
      calm(p, before);
    });

    it("a totem counts only in the right order", () => {
      const L = field("totem").block(26.5, 22.5, 3, 1.5).gate(40, 24, 5).totem(24, 24, [2, 0, 1], 0).L;
      const p = lab(3, L, setup);
      const before = put(p, [[20, 24], [32, 24], [24, 24]]);
      const [a, b, c] = p.bots;
      p.tower(24, [c, a]);
      p.idle(1200);
      assert.equal(p.all("totem")[0].ok, 0, "two are not enough");
      p.play((function* (): Moves {
        yield* b.walk(30.5);
        yield* b.hop(27.6);
        yield* b.hop(24);
      })());
      p.idle(1200);
      assert.equal(p.all("totem")[0].ok, 1);
      calm(p, before);
    });

    it("bones open a gate once all are found", () => {
      const L = field("bones").gate(40, 24, 5).bone(20, 24, 0).bone(12, 24, 0).bone(30, 24).L;
      const p = lab(2, L, setup);
      const before = put(p, [[9, 24], [22, 24]]);
      const [a, b] = p.bots;
      p.play(b.walk(20, 5000, 0.5));
      p.idle(400 + lag);
      assert.deepEqual(p.all("bone").map((e) => e.on), [1, 0, 0]);
      p.play(a.walk(12, 5000, 0.5));
      p.play(b.walk(44, 9000, 0.6));
      assert.deepEqual(p.all("bone").map((e) => e.on), [1, 1, 1]);
      calm(p, before);
    });
  });
}

describe("golden bones", () => {
  const hunt = () => {
    const p = lab(2, field("gold").gate(40, 24, 5).bone(12, 24, 0).bone(20, 24).bone(30, 20).L);
    put(p, [[9, 24], [6, 24]]);
    p.play(p.bots[0].walk(22, 5000, 0.5));
    assert.deepEqual(p.all("bone").map((e) => e.on), [1, 1, 0]);
    return p;
  };
  const through = (p: Pack) => {
    const { s1, s2 } = p.t.game.state.pts;
    for (const d of p.all("dog")) p.t.game.world.set(d, { in: 1 });
    p.idle(300);
    const { gold, golds, pts } = p.t.game.state;
    return [gold, golds, pts.s1 - s1, pts.s2 - s2];
  };

  it("pay everybody once the pack is through the door", () => {
    assert.deepEqual(through(hunt()), [1, 2, LEVEL_PTS + GOLD_PTS, LEVEL_PTS + GOLD_PTS]);
  });

  it("pay nothing when they were found in a lost try", () => {
    const p = hunt();
    p.t.game.world.set(p.bots[1].e, { x: 6, y: 60 });
    p.idle(DEATH_MS + 600);
    assert.deepEqual(p.all("bone").map((e) => e.on), [0, 0, 0]);
    assert.deepEqual(through(p), [0, 2, LEVEL_PTS, LEVEL_PTS]);
  });
});

describe("beat blocks", () => {
  it("come and go, and push out who stands in them", () => {
    const p = lab(1, field("beat").beat(14, 21, 4, 0).beat(20, 20, 4, 1).beat(8, 22.5, 3, 1, 1.5).L);
    put(p, [[9.5, 24]]);
    const [a] = p.bots;
    p.idle(6000);
    assert.equal(p.deaths, 0, p.last);
    assert.ok(a.x < 7.3 || a.x > 11.7 || a.y <= 22.5, `it stands beside or on the block, at ${a.x}, ${a.y}`);
  });
});
