import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { CAUSES, CHAPTERS, LEVEL_COUNT, startOf } from "../client/levels.js";
import { boards } from "../src/times.js";
import { DEATH_MS, LEVEL_PTS, options, Park, PHASE } from "../src/park.js";
import { dogOf, flatten, noErrors, Pack, park, type Game, type Saved } from "./play.js";

const FIVE = CHAPTERS[0].levels.length;
const timed = CHAPTERS.filter((c) => !c.bonus).length;

flatten();
afterEach(noErrors);

const DOOR = { x: 52, y: 24 };
const inside = (t: Game) => t.game.world.all("dog").forEach((d) => t.game.world.set(d, { in: 1 }));

function openDoor(t: Game) {
  t.game.world.set(t.game.world.all("door")[0], { op: 1 });
  for (const k of t.game.world.all("key")) t.game.world.remove(k);
}

function walkIn(t: Game, sid: string) {
  t.game.world.set(dogOf(t, sid), { parent: null, pp: 0, x: DOOR.x - 1.5, y: DOOR.y });
  t.advance(200);
  t.client(sid).world.input.set("move", 1);
  for (let i = 0; i < 60 && !dogOf(t, sid).in; i++) t.advance(16);
  t.client(sid).world.input.set("move", 0);
  t.advance(100);
}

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

  it("takes a restart vote back when the same player asks again", () => {
    const t = park(3);
    t.input("s1", "restart");
    t.advance(300);
    assert.deepEqual(t.game.state.redo, ["s1"]);
    t.input("s1", "restart");
    t.advance(300);
    assert.deepEqual(t.game.state.redo, []);
    assert.equal(t.game.state.phase, PHASE.play);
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

  it("puts every dog back at the start before anybody can move again, within 0.8 s", () => {
    for (const lag of [0, 120, 250]) {
      const t = park(3, { lag });
      for (const sid of ["s1", "s2", "s3"]) t.client(sid).world.input.set("move", 1);
      t.game.world.set(dogOf(t, "s2"), { x: 20, y: 40 });
      while (t.game.state.phase === PHASE.play) t.advance(16);
      const { data } = t.game.world;
      assert.ok(data);
      while (t.game.world.tick < data.at - 1) t.advance(16);
      const dogs = t.game.world.all("dog");
      assert.ok(dogs.every((d) => d.rs === data.run && !d.dd), `lag ${lag}: everybody is back`);
      const from = dogs.map((d) => d.x);
      const y = Math.max(...dogs.map((d) => d.y));
      assert.ok(dogs.every((d) => Math.abs(d.y - y) < 0.1));
      t.advance(1000);
      assert.equal(t.game.state.phase, PHASE.play);
      assert.ok(dogOf(t, "s3").x > from[2] + 1, `lag ${lag}: and can walk again`);
    }
    assert.ok(DEATH_MS <= 800);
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

  it("puts a late joiner next to a friend, and at the door when everyone is inside", () => {
    const t = park(2);
    const { world } = t.game;
    for (const [i, d] of world.all("dog").entries()) world.set(d, { parent: null, pp: 0, x: 40 + i * 2, y: 24 });
    t.advance(100);
    const late = t.join({ name: "Late" });
    t.advance(50);
    const near = dogOf(t, late.sid);
    assert.ok(Math.abs(near.x - 41) < 3, `joined at ${near.x.toFixed(1)}`);
    t.advance(1500);
    const xs = world.all("dog").map((d) => d.x).sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] > 1.4, xs.join(", "));
    assert.equal(t.game.state.deaths, 0);
  });

  it("carries on with the level and the points when the process comes back", () => {
    const t = park(2, { lv: 3 });
    const { game } = t;
    const { pts, deaths } = structuredClone(game.state);
    assert.ok(Object.values(pts).some((n) => n > 0));
    let start = () => {};
    const back = new Proxy(game, {
      get(g, key) {
        if (key === "resumed") return true;
        if (key === "on") return (name: "start", listener: () => void) => (name === "start" ? void (start = listener) : g.on(name, listener));
        const value = Reflect.get(g, key, g);
        return typeof value === "function" ? value.bind(g) : value;
      },
      set: (g, key, v) => Reflect.set(g, key, v, g),
    });
    new Park(back as typeof game, { submit: () => Promise.resolve("saved") });
    start();
    t.advance(300);
    const s = game.state;
    assert.deepEqual([s.lv, s.pts, s.deaths], [3, pts, deaths]);
    assert.equal(game.world.all("dog").length, 2);
    assert.equal(game.world.data?.lv, 3);
  });

  it("tries again when the result does not get through", async () => {
    const t = park(1, { lv: LEVEL_COUNT - 1 });
    const { game } = t;
    const end = game.end.bind(game);
    let calls = 0;
    game.end = (result) => (++calls === 1 ? Promise.reject(new Error("offline")) : end(result));
    for (const d of game.world.all("dog")) game.world.set(d, { in: 1 });
    t.advance(8000);
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(calls, 1);
    t.advance(4000);
    assert.equal(calls, 2);
  });

  it("fits the level to who is there after a death somebody left or joined in", () => {
    for (const [go, n] of [[(t: Game) => t.leave("s3"), 2], [(t: Game) => void t.join({ name: "Late" }), 4]] as const) {
      const t = park(3);
      t.game.world.set(dogOf(t, "s2"), { x: 20, y: 40 });
      t.advance(400);
      assert.equal(t.game.state.phase, PHASE.dead);
      go(t);
      t.advance(DEATH_MS + 400);
      assert.equal(t.game.state.phase, PHASE.play);
      assert.equal(t.game.world.all("dog").length, n);
      assert.equal(new Set(t.game.world.all("dog").map((d) => d.s)).size, n);
      assert.ok(Number(t.game.world.data?.n) <= n, "never built for more dogs than there are");
    }
  });

  it("clears for the pack inside when the last dog outside leaves or goes to watch", () => {
    for (const go of [(t: Game) => t.leave("s3"), (t: Game) => t.change("s3", { spectating: true })]) {
      const t = park(3);
      t.game.world.set(dogOf(t, "s1"), { in: 1 });
      t.game.world.set(dogOf(t, "s2"), { in: 1 });
      t.advance(300);
      assert.equal(t.game.state.phase, PHASE.play);
      go(t);
      t.advance(300);
      assert.equal(t.game.state.phase, PHASE.clear);
    }
  });
});

describe("the doghouse", () => {
  it("lets a dog step back out and in again while the others are on their way", () => {
    const t = park(2);
    openDoor(t);
    walkIn(t, "s1");
    assert.equal(dogOf(t, "s1").in, 1);
    t.client("s1").world.input.set("move", -1);
    t.advance(100);
    t.client("s1").world.input.set("move", 0);
    t.advance(200);
    assert.equal(dogOf(t, "s1").in, 0, "stepped back out");
    walkIn(t, "s1");
    assert.equal(dogOf(t, "s1").in, 1, "and back in");
  });

  it("keeps a dog inside while the key it walked in with is held", () => {
    const t = park(2);
    openDoor(t);
    t.game.world.set(dogOf(t, "s1"), { x: DOOR.x - 1.5, y: DOOR.y });
    t.client("s1").world.input.set("move", 1);
    t.advance(1000);
    assert.equal(dogOf(t, "s1").in, 1);
  });

  it("counts a late joiner before it clears", () => {
    const t = park(2);
    openDoor(t);
    walkIn(t, "s1");
    const late = t.join({ name: "Late" });
    t.advance(200);
    walkIn(t, "s2");
    assert.equal(t.game.state.phase, PHASE.play);
    walkIn(t, late.sid);
    assert.equal(t.game.state.phase, PHASE.clear);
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

  it("fit what Word Bomb allows", () => {
    assert.ok(boards.length <= 5);
    for (const b of boards) assert.ok((b.variants?.length ?? 0) <= 20 && b.name.length <= 32, b.name);
  });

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

  it("give every chapter its own time at every pack size", () => {
    for (let n = 1; n <= 8; n++) {
      const saved: Saved[] = [];
      const t = park(n, { saved });
      for (let lv = 0; lv < LEVEL_COUNT; lv++) {
        clear(t, 2000);
        if (lv < LEVEL_COUNT - 1) next(t);
      }
      assert.equal(saved.length, n * timed);
      const want = ["alone", "pair", "team", "team", "crowd", "crowd", "crowd", "crowd"][n - 1];
      for (const s of saved) assert.ok(s.board === want && boards.find((b) => b.id === s.board)?.variants?.some((v) => v.id === s.variant), `${s.board} ${s.variant}`);
      assert.equal(new Set(saved.map((s) => s.variant)).size, timed);
    }
  });

  it("have no place for a bonus chapter, which still gives points", () => {
    const saved: Saved[] = [];
    const lv = startOf("express");
    const t = park(2, { lv, saved });
    const pts = t.game.state.pts.s1;
    clear(t, 20_000);
    next(t);
    assert.deepEqual([t.game.state.lv, t.game.state.pts.s1], [startOf("peaks"), pts + LEVEL_PTS]);
    assert.equal(saved.length, 0);
    assert.ok(boards.every((b) => b.variants?.length === timed && !b.variants.some((v) => CHAPTERS.find((c) => c.id === v.id)?.bonus)));
  });

  it("save nothing for a chapter with a changed pack", () => {
    const changes = [(t: Game) => t.join({ name: "Late" }), (t: Game) => t.change("s2", { spectating: true })];
    for (const [k, change] of changes.entries()) {
      const saved: Saved[] = [];
      const t = park(2, { saved });
      clear(t, 3000);
      next(t);
      change(t);
      t.advance(300);
      for (let lv = 1; lv < FIVE; lv++) {
        if (t.game.state.phase !== PHASE.play) next(t);
        clear(t, 3000);
        if (lv < FIVE - 1) next(t);
      }
      assert.equal(saved.length, 0, `change ${k}`);
    }
  });

  it("start the chapter over for whoever is left when a player leaves on its first level", () => {
    const saved: Saved[] = [];
    const t = park(3, { saved });
    t.advance(20_000);
    t.leave("s3");
    for (let lv = 0; lv < FIVE; lv++) {
      clear(t, 3000);
      if (lv < FIVE - 1) next(t);
    }
    assert.deepEqual(saved.map((s) => [s.board, s.variant, s.user]), [["pair", "meadow", "u1"], ["pair", "meadow", "u2"]]);
    for (const s of saved) assert.ok(Math.abs(s.ms - FIVE * 3000) <= 1000, `${s.ms} ms counts from the fresh start`);
  });
});
