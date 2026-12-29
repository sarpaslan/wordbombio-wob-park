import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { CAUSES, LEVEL_COUNT, startOf } from "../client/levels.js";
import { levelOf } from "../client/world.js";
import { DEATH_MS, LEVEL_PTS, options, PHASE } from "../src/park.js";
import { dogOf, flatten, noErrors, Pack, park, type Game, type Saved } from "./play.js";

flatten();
afterEach(noErrors);
const inside = (t: Game) => t.game.world.all("dog").forEach((d) => t.game.world.set(d, { in: 1 }));

describe("a match", () => {
  it("starts at the first level every time and has no way past one but the door", () => {
    assert.deepEqual(Object.keys(options), ["hints"]);
    const t = park(2);
    assert.equal(t.game.state.lv, 0);
    for (const sid of ["s1", "s2"]) t.input(sid, "skip");
    t.advance(6000);
    assert.deepEqual([t.game.state.lv, t.game.state.phase], [0, PHASE.play]);
  });

  it("clears when the key opens the door and everyone is inside", () => {
    const t = park(2);
    const p = new Pack(t, 2);
    const [a, b] = p.bots;
    p.play(b.walk(44, 20000));
    p.play(b.walk(56));
    assert.equal(t.game.world.all("key")[0].parent, b.e.id);
    p.play(b.enter());
    assert.equal(t.game.world.all("door")[0].op, 1);
    assert.equal(t.game.state.phase, PHASE.play, "one of two is not enough");
    p.play(a.enter());
    p.idle(300);
    assert.equal(t.game.state.phase, PHASE.clear);
    t.advance(4000);
    assert.equal(t.game.state.lv, 1);
    assert.equal(t.game.state.pts.s1, LEVEL_PTS);
  });

  it("ends after the last level with everyone winning", async () => {
    const t = park(2);
    for (let lv = 0; lv < LEVEL_COUNT; lv++) {
      assert.equal(t.game.state.lv, lv);
      const { stage, name } = levelOf(t.game.world.data)!;
      assert.deepEqual(t.game.details, [{ label: "Level reached", value: `${stage} ${name}` }]);
      inside(t);
      t.advance(7000);
    }
    await t.settle();
    const result = t.result;
    assert.ok(result && result !== "aborted");
    assert.equal(result.outcome, "win");
    assert.deepEqual([...result.ranking].sort(), ["s1", "s2"]);
    assert.equal(result.scores?.s1, LEVEL_COUNT * LEVEL_PTS);
  });

  it("restarts by majority, at once for a solo player, and blames nobody", () => {
    for (const [n, voters] of [[1, ["s1"]], [3, ["s1", "s3"]]] as const) {
      const t = park(n);
      t.game.world.set(dogOf(t, "s1"), { x: 30, y: 24 });
      t.advance(200);
      for (const sid of voters) {
        assert.equal(t.game.state.phase, PHASE.play);
        t.input(sid, "restart");
        t.advance(100);
      }
      assert.equal(t.game.state.phase, PHASE.dead);
      assert.equal(t.game.state.who, "");
      t.advance(DEATH_MS + 400);
      assert.equal(t.game.state.phase, PHASE.play);
      assert.equal(t.game.state.tries, 1);
      assert.equal(t.game.state.deaths, 0);
      assert.ok(Math.abs(dogOf(t, "s1").x - 4) < 1, "back at the start");
    }
  });

  it("starts over for everyone when one dog dies, once, and says who and why", () => {
    const t = park(3);
    const at = t.game.state.at;
    t.game.world.set(dogOf(t, "s2"), { x: 20, y: 40 });
    t.advance(300);
    assert.equal(t.game.state.phase, PHASE.dead);
    assert.equal(t.game.state.who, "s2");
    assert.equal(CAUSES[t.game.state.why], "fall");
    t.advance(DEATH_MS + 400);
    assert.equal(t.game.state.phase, PHASE.play);
    assert.equal(t.game.state.tries, 1);
    assert.equal(t.game.state.deaths, 1);
    assert.equal(t.game.state.blame.s2, 1);
    assert.equal(t.game.state.at, at, "the level clock keeps running");
    assert.ok(t.game.world.all("dog").every((d) => !d.dd && d.rs === 1));
  });

  it("gives a late joiner a dog and rebuilds the level for fewer players when one leaves", () => {
    const t = park(3);
    const late = t.join({ name: "Late" });
    t.advance(200);
    assert.ok(t.game.world.all("dog").some((d) => d.owner === late.sid));
    t.leave("s2");
    t.leave("s3");
    t.advance(300);
    assert.equal(t.game.state.n, 2);
    assert.equal(t.game.world.all("dog").length, 2);
  });

  it("carries on with the level, the points and everyone's colour when the process comes back", () => {
    const t = park(3, { lv: 3 });
    t.leave("s1");
    t.advance(500);
    const late = t.join({ name: "Late" });
    t.advance(1000);
    const { pts, deaths } = structuredClone(t.game.state);
    assert.ok(Object.values(pts).some((n) => n > 0));
    const colours = ({ game }: Game) => Object.fromEntries(game.world.all("dog").map((d) => [d.owner, d.c]));
    const before = colours(t);
    assert.deepEqual(before, { s2: 1, s3: 2, [late.sid]: 0 });
    const back = t.restart();
    back.advance(300);
    const s = back.game.state;
    assert.deepEqual([s.lv, s.pts, s.deaths], [3, pts, deaths]);
    assert.deepEqual(colours(back), before);
    assert.equal(back.game.world.data?.lv, 3);
    assert.deepEqual(back.errors, []);
  });

  it("gives somebody who comes back during the match their points, also when the process restarts meanwhile", () => {
    const t = park(3, { lv: 3 });
    const { s1 } = t.game.state.pts;
    t.game.world.set(dogOf(t, "s1"), { x: 20, y: 40 });
    t.advance(DEATH_MS + 1000);
    t.leave("s1");
    t.advance(500);
    const once = t.join({ name: "P1", userId: "u1", spectating: true });
    t.change(once.sid, { spectating: false });
    t.advance(500);
    assert.equal(t.game.state.pts[once.sid], s1);
    assert.deepEqual(t.game.state.blame, { [once.sid]: 1 });
    t.leave(once.sid);
    const back = t.restart();
    back.advance(300);
    const twice = back.join({ name: "P1", userId: "u1" });
    back.advance(500);
    assert.ok(s1 > 0);
    assert.deepEqual(back.game.state.pts, { s2: s1, s3: s1, [twice.sid]: s1 });
    assert.deepEqual(back.errors, []);
  });
});

describe("the leaderboards", () => {
  function clear(t: Game, ms: number) {
    t.advance(t.game.state.at + ms - t.game.now() - 100);
    inside(t);
    t.advance(300);
    assert.notEqual(t.game.state.phase, PHASE.play, "the level cleared");
  }

  function next(t: Game) {
    for (let ms = 0; ms < 6000 && t.game.state.phase !== PHASE.play; ms += 100) t.advance(100);
    assert.equal(t.game.state.phase, PHASE.play, "the next level started");
  }

  it("save one time per player for a whole chapter, deaths included and pauses left out", () => {
    const saved: Saved[] = [];
    const t = park(3, { lv: startOf("pier"), saved });
    clear(t, 20_000);
    next(t);
    t.input("s1", "restart");
    t.input("s2", "restart");
    clear(t, 30_000);
    for (const ms of [10_000, 5_000]) {
      next(t);
      clear(t, ms);
    }
    next(t);
    assert.equal(saved.length, 0, "nothing before the chapter is done");
    clear(t, 15_000);
    assert.deepEqual(saved.map((s) => [s.board, s.variant, s.user]), [["team", "pier", "u1"], ["team", "pier", "u2"], ["team", "pier", "u3"]]);
    for (const s of saved) assert.ok(Math.abs(s.ms - 80_000) <= 1000, `${s.ms} ms is what the level clocks add up to`);
    t.advance(10_000);
    assert.equal(saved.length, 3);
  });
});
