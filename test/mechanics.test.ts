import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { CAUSES, DOG_H, level, type Level } from "../client/levels.js";
import { flat, lab, noErrors, Pack, where, type Bot, type Moves } from "./play.js";

afterEach(noErrors);

const TOP = 24;

function cause(p: Pack): string {
  const d = p.all("dog").find((e) => e.dd);
  return d ? CAUSES[Number(d.dd) - 1] : "";
}

const ride = (p: Pack, i: number, on: Bot) => p.t.game.world.set(p.bots[i].e, { parent: on.e.id, pp: on.e.id + 1, x: 0, y: -DOG_H, gr: 1 });

const put = (p: Pack, i: number, x: number, y = TOP) => p.t.game.world.set(p.bots[i].e, { parent: null, pp: 0, x, y, vx: 0, vy: 0 });

describe("scales, rafts and crumbs", () => {
  it("a scale sinks under the heavier side and lifts the other", () => {
    const p = lab(3, level("scale", 60, 30).ground(0, 60, TOP + 4).scale(10, 20, 20, 5, 3).spawn(1, TOP + 4).key(50, TOP + 4).door(54, TOP + 4).L);
    put(p, 0, 12, 20);
    put(p, 1, 13.6, 20);
    put(p, 2, 22, 20);
    p.idle(2500);
    assert.ok(Math.abs(p.bots[0].y - 23) < 0.05 && Math.abs(p.bots[2].y - 17) < 0.05, `pans at ${p.bots[0].y}, ${p.bots[2].y}`);
    put(p, 1, 23.8, 17);
    p.idle(4000);
    assert.ok(Math.abs(p.bots[0].y - 17) < 0.05 && Math.abs(p.bots[2].y - 23) < 0.05, `pans at ${p.bots[0].y}, ${p.bots[2].y}`);
  });

  it("a raft holds its number of dogs and sinks under one more", () => {
    const L: Level = level("raft", 60, 30).ground(0, 10, TOP).water(10, 40, TOP + 1).ground(40, 60, TOP).raft(12, TOP, 6, 2).spawn(1, TOP).key(50, TOP).door(54, TOP).L;
    const p = lab(3, L);
    put(p, 0, 13, TOP);
    put(p, 1, 15, TOP);
    p.idle(1500);
    assert.ok(p.bots[0].y < TOP + 0.4 && !p.deaths);
    put(p, 2, 17, TOP + 0.2);
    p.idle(3000);
    assert.equal(cause(p) || p.last.split(" ")[3], "water");
  });

  it("a crumbling block falls away under a dog and comes back", () => {
    const p = lab(1, level("crumb", 60, 30).ground(0, 60, TOP).crumb(10, 20, 4).spawn(1, TOP).key(50, TOP).door(54, TOP).L);
    put(p, 0, 12, 20);
    p.idle(300);
    assert.ok(Math.abs(p.bots[0].y - 20) < 0.05);
    p.idle(700);
    assert.equal(p.bots[0].y, TOP);
    p.play(p.bots[0].walk(20));
    p.idle(3000);
    assert.equal(p.all("crumb")[0].st, 0);
  });
});

describe("wind, ice and belts", () => {
  it("wind pushes a lone dog, spares one behind a crate, and barely moves a stack", () => {
    const p = lab(3, flat("wind").crate(30, TOP, 3, 3, 3).wind(0, 10, 60, 15, -4, 0).L);
    put(p, 0, 20);
    put(p, 1, 28.5);
    p.idle(500);
    assert.ok(p.bots[0].x < 18.5, `blown to ${p.bots[0].x}`);
    assert.equal(p.bots[1].x, 28.5, "the crate shelters the one behind it");
    put(p, 1, 40);
    ride(p, 2, p.bots[1]);
    p.idle(500);
    assert.ok(p.bots[1].x < 39.2 && p.bots[1].x > 38.8, `the stack drifted to ${p.bots[1].x}`);
  });

  it("an updraft carries a dog up and lets it down again", () => {
    const p = lab(1, flat("draft").wind(20, 8, 4, 16, 0, -9).L);
    put(p, 0, 22);
    p.idle(1400);
    assert.ok(p.bots[0].y < 14, `floated to ${p.bots[0].y}`);
    p.play(p.bots[0].walk(30));
    p.idle(900);
    assert.equal(p.bots[0].y, TOP);
  });

  it("ice slides, a belt carries", () => {
    const L: Level = level("ice", 80, 30).ground(0, 20, TOP).ground(20, 50, TOP, { ice: 1 }).ground(50, 80, TOP + 1).belt(50, TOP, 20, 3).ground(70, 80, TOP).spawn(1, TOP).key(75, TOP).door(77, TOP).L;
    const p = lab(1, L);
    put(p, 0, 22);
    const [a] = p.bots;
    a.move(1);
    p.idle(900);
    a.move(0);
    const x = a.x;
    p.idle(500);
    assert.ok(a.x > x + 1.5, "it slides on");
    put(p, 0, 55);
    p.idle(1000);
    assert.ok(Math.abs(a.x - 58) < 0.3, `the belt carried it to ${a.x}`);
  });

});

const field = (name: string, x0 = 20, x1 = 60) => level(name, 100, 34).ground(0, x0, TOP).ground(x0, x1, TOP, { ice: 1 }).ground(x1, 100, TOP).spawn(1, TOP).key(90, TOP).door(96, TOP);

const ice = (p: Pack, i: number, vx = 0) => p.t.game.world.set(p.bots[i].e, { fz: 5, vx });

const fz = (b: Bot) => Number(b.e.fz);

function* taps(b: Bot, n = 5): Moves {
  for (let i = 0; i < n; i++) {
    b.press(true);
    yield* b.pause(48);
    b.press(false);
    yield* b.pause(48);
  }
}

describe("frost jets and ice cubes", () => {
  it("a jet freezes only while it blows, and a low one can be jumped", () => {
    const p = lab(2, field("jets").frost(10, TOP, 2, 6, 3, 1).frost(40, TOP, 2, 1.25).L);
    const [a, b] = p.bots;
    p.play(a.wait(() => ((p.t.game.world.tick - Number(p.t.game.world.data!.at)) / 60) % 3 > 1.1, 5000, "the lull"));
    put(p, 0, 11);
    p.idle(1000);
    assert.equal(fz(a), 0);
    p.idle(1500);
    assert.equal(fz(a), 5);
    put(p, 1, 34);
    b.move(1);
    p.play(b.wait(() => b.x > 38.4, 3000, "the jet"), b.wait(() => b.x > 38.2, 3000, "the jet"));
    b.press(true);
    p.play(b.wait(() => b.x > 43, 3000, "the far side"));
    assert.equal(fz(b), 0);
  });

  it("five taps free it, holding the button does not, and it has a moment before the next chill", () => {
    const p = lab(1, field("taps").frost(10, TOP, 2, 6).L);
    const [a] = p.bots;
    put(p, 0, 11);
    p.idle(200);
    assert.equal(fz(a), 5);
    a.press(true);
    p.idle(2000);
    assert.equal(fz(a), 4);
    a.press(false);
    p.idle(50);
    p.play(taps(a, 3));
    assert.equal(fz(a), 1);
    let top = a.y;
    p.frames.push(() => { top = Math.min(top, a.y); });
    p.play(taps(a, 1));
    assert.equal(fz(a), 0);
    p.idle(400);
    assert.ok(top < TOP - 2.4, `it burst up to ${top}`);
    assert.equal(fz(a), 0);
    p.idle(800);
    assert.equal(fz(a), 5);
  });

  it("spikes spare the cube, a thaw over them jumps clear, and a bed that is too wide wins", () => {
    for (const [w, dies] of [[4, false], [14, true]] as const) {
      const p = lab(1, field("bed").spikes(30, TOP, w).L);
      const [a] = p.bots;
      put(p, 0, 30 + w / 2);
      ice(p, 0);
      p.idle(2000);
      assert.equal(p.deaths, 0);
      a.move(1);
      p.play(taps(a));
      assert.equal(p.deaths, 0, "the thaw itself never kills");
      p.idle(1500);
      assert.equal(p.deaths > 0, dies, p.last);
    }
  });

  it("floats, carries a friend across and leaves the water with a jump", () => {
    const L: Level = level("pond", 60, 34).ground(0, 20, TOP).water(20, 28, TOP + 1).ground(28, 60, TOP).spawn(1, TOP).key(50, TOP).door(54, TOP).L;
    const p = lab(2, L);
    const [a, b] = p.bots;
    put(p, 0, 18);
    ice(p, 0, 7);
    p.idle(1200);
    ride(p, 1, a);
    p.idle(200);
    assert.ok(a.y > TOP + 1 && a.y < TOP + 2.5, `it floats at ${a.y}`);
    p.play(a.wait(() => a.x > 27, 20000, "the far bank"));
    assert.ok(Math.abs(b.x - a.x) < 0.1 && Math.abs(b.y - a.y + DOG_H) < 0.05, "the friend rides along");
    p.play(function* (): Moves { yield* b.hop(30.5); }());
    a.move(1);
    p.play(taps(a));
    p.play(a.wait(() => a.x > 28.5 && a.ground, 3000, "the bank"));
    assert.equal(p.deaths, 0, p.last);
  });

  it("one friend pushes it, more push faster, and two sides cancel out", () => {
    const pace: number[] = [];
    for (const n of [2, 4]) {
      const p = lab(n, field("push").L);
      put(p, 0, 70);
      ice(p, 0);
      for (let i = 1; i < n; i++) put(p, i, 70 - i * 1.6);
      for (const b of p.bots.slice(1)) b.move(1);
      p.idle(1500);
      const x = p.bots[0].x;
      p.idle(1000);
      pace.push(p.bots[0].x - x);
      assert.equal(fz(p.bots[0]), 5);
    }
    assert.ok(pace[0] > 3 && pace[1] > pace[0] + 0.5, `${pace}`);
    const p = lab(3, field("tug").L);
    put(p, 0, 70);
    ice(p, 0);
    put(p, 1, 68);
    put(p, 2, 72);
    p.bots[1].move(1);
    p.bots[2].move(-1);
    p.idle(1500);
    assert.ok(Math.abs(p.bots[0].x - 70) < 0.3, `${p.bots[0].x}`);
  });
});

describe("factory", () => {
  it("a stomper kills whoever stands under it", () => {
    const p = lab(1, flat("stomp").stomp(20, 14, 3, 5, 5, 3).L);
    put(p, 0, 21.5);
    p.idle(3200);
    assert.ok(p.last.includes("stomp"), p.last);
  });

  it("a saw kills on touch", () => {
    const p = lab(1, flat("saw").saw(20, TOP, 1.5, [[0, 0], [8, 0], [0, 0]], 3).L);
    put(p, 0, 28);
    p.idle(2500);
    assert.ok(p.last.includes("saw"), p.last);
  });

  it("a bomb is picked up, passed for a fresh fuse, planted and blows the wall", () => {
    const p = lab(2, flat("bomb").bomb(10, TOP, 3).wall(40, TOP, 2, 12).L);
    const [a, b] = p.bots;
    put(p, 0, 8);
    put(p, 1, 22);
    p.play(a.walk(10.5));
    const bomb = p.all("bomb")[0];
    assert.equal(bomb.st, 1);
    assert.equal(bomb.parent, a.e.id);
    const fuse = Number(bomb.fu);
    p.play(a.walk(20.6));
    assert.equal(bomb.parent, b.e.id, "touching hands it over");
    assert.ok(Number(bomb.fu) > fuse, "with a fresh fuse");
    p.play(b.walk(39, 15000, 0.4));
    assert.equal(bomb.st, 2, "planted on the wall");
    p.play(b.walk(30));
    p.idle(1800);
    assert.equal(p.all("wall")[0].br, 1);
    assert.equal(p.deaths, 0, p.last);
  });

  it("letters bumped in order open the gate, a wrong one starts over", () => {
    const L: Level = level("word", 60, 30).ground(0, 60, TOP).gate(45, TOP, 5).word("BO", 0, [[20, 18.5], [26, 18.5]]).spawn(1, TOP).key(50, TOP).door(54, TOP).L;
    const p = lab(1, L);
    const [a] = p.bots;
    const spell = p.all("spell")[0];
    p.play(a.walk(27), a.pause(0));
    p.play(a.jump());
    p.idle(900);
    assert.equal(spell.m, 0, "O first is wrong");
    p.play(a.walk(21));
    p.play(a.jump());
    p.idle(900);
    assert.equal(spell.m, 1);
    p.play(a.walk(27));
    p.play(a.jump());
    p.idle(900);
    assert.equal(spell.m, 3);
    p.play(a.walk(50));
    assert.ok(a.x > 48, "through the gate");
  });
});

describe("starlight", () => {
  it("jumps higher in low gravity", () => {
    const p = lab(1, flat("moon").set({ grav: 0.45 }).L);
    let top = TOP;
    p.frames.push(() => (top = Math.min(top, p.bots[0].y)));
    p.play(p.bots[0].jump(1500));
    assert.ok(TOP - top > 5.5, `rose ${TOP - top}`);
  });

  it("flips blocks with every jump and paints others for one team", () => {
    const L: Level = level("flip", 60, 30).ground(0, 60, TOP).flip(20, 20, 4, 0).flip(26, 20, 4, 1).paint(32, 20, 4, 0).paint(38, 20, 4, 1).spawn(1, TOP).key(50, TOP).door(54, TOP).L;
    const p = lab(2, L);
    put(p, 0, 22, 20);
    put(p, 1, 40, 20);
    p.idle(500);
    assert.equal(p.bots[0].y, 20, "on the block that is there");
    assert.equal(p.bots[1].y, 20, "the second dog stands on its colour");
    p.play(p.bots[1].jump());
    p.idle(900);
    assert.equal(p.bots[0].y, TOP, "the jump flipped it away");
    put(p, 0, 40, 19.5);
    p.idle(800);
    assert.equal(p.bots[0].y, TOP, "the first dog falls through the other colour");
  });

  it("goes in one portal and out of the other", () => {
    const p = lab(1, flat("portal", 90).portals(20, TOP, 70, TOP).L);
    p.play(p.bots[0].walk(24, 4000, 60));
    p.bots[0].move(1);
    p.idle(2900);
    p.bots[0].move(0);
    assert.ok(p.bots[0].x > 70, `came out at ${p.bots[0].x}`);
  });

  it("a rising tide catches who stays down", () => {
    const p = lab(1, flat("tide").tide([[0, 32], [2, 32], [5, 20]]).L);
    p.idle(1500);
    assert.equal(p.deaths, 0);
    p.idle(3500);
    assert.ok(p.last.includes("water"), p.last);
  });
});

describe("ghosts", () => {
  it("a shy one stops while watched and catches who looks away", () => {
    const p = lab(1, flat("shy").ghost(20, 22).L);
    put(p, 0, 12);
    p.play(p.bots[0].face(1));
    p.idle(2500);
    const g = p.all("ghost")[0];
    assert.ok(Math.abs(g.x - 20) < 3 && !p.deaths, `watched at ${g.x}`);
    p.play(p.bots[0].face(-1));
    p.idle(5000);
    assert.ok(p.last.includes("ghost"), p.last);
  });

  it("a shy one goes for who looks away, not for who is closer", () => {
    const p = lab(2, flat("turned", 90).ghost(40, 23).L);
    p.play(p.bots[0].face(1), p.bots[1].face(1));
    const from = Number(p.all("ghost")[0].x);
    put(p, 0, from - 12.5);
    put(p, 1, from + 14);
    p.idle(1500);
    assert.ok(p.all("ghost")[0].x > from + 1, `from ${from} to ${p.all("ghost")[0].x}`);
    p.t.advance(5000);
    assert.match(p.last, /^s2 died of ghost/);
  });

  it("a grumpy one goes for who looks at it, not for who is closer", () => {
    const p = lab(2, flat("staring", 90).ghost(40, 23, 1).L);
    p.play(p.bots[0].face(-1), p.bots[1].face(-1));
    put(p, 0, 37);
    put(p, 1, 48);
    p.t.advance(3000);
    assert.match(p.last, /^s2 died of ghost/);
  });

  it("an echo stays with its own dog when that dog is slow to come back", () => {
    const p = lab(3, flat("own", 60).ghost(2, 20, 3, { lag: 1.5, hunt: 1 }).ghost(3, 20, 3, { lag: 1.5, hunt: 1 }).spikes(50, TOP, 2).L);
    (p.t.client("s2").lag as (ms: number) => void)(1200);
    p.idle(2500);
    put(p, 1, 51);
    p.idle(3000);
    assert.match(p.last, /^s2 died of/);
    for (let ms = 0; ms < 5000; ms += 16) {
      p.idle(16);
      for (const g of p.all("ghost")) assert.equal(g.st, 0, `echo ${g.i} runs at ${g.x} while its dog stands still`);
    }
  });

  it("moths stay out of the light and go for the dog outside it", () => {
    const p = lab(2, flat("moth").lantern(10, TOP).ghost(24, 20, 2).L);
    put(p, 1, 2);
    p.play(p.bots[0].walk(10));
    assert.equal(p.all("lantern")[0].parent, p.bots[0].e.id);
    put(p, 1, 12);
    p.idle(4000);
    assert.equal(p.deaths, 0, p.last);
    p.play(p.bots[1].walk(17));
    p.t.advance(5000);
    assert.ok(p.last.includes("s2") && p.last.includes("ghost"), p.last);
  });

  it("the big one crawls while enough dogs stare", () => {
    const run = (dir: number) => {
      const p = lab(2, flat("big", 90).ghost(-6, 20, 4, { wait: 0.5 }).L);
      put(p, 0, 40);
      put(p, 1, 42);
      p.each((b) => b.face(dir));
      p.idle(4000);
      return Number(p.all("ghost")[0].x) + 6;
    };
    const calm = run(-1);
    const wild = run(1);
    assert.ok(calm < 4 && wild > 13, `watched ${calm}, unwatched ${wild}`);
  });
});

describe("the key", () => {
  for (const lag of [0, 300]) {
    it(`stays with whoever got it first, at ${lag} ms`, () => {
      for (const gap of [0.1, 0.4, 0.8, 1.2]) {
        const p = lab(2, level("key", 60, 30).ground(0, 60, TOP).spawn(1, TOP).key(24, TOP).door(55, TOP).L, { lag, jitter: lag / 7 });
        put(p, 0, 14);
        put(p, 1, 34 + gap);
        p.idle(300 + lag);
        p.bots[0].move(1);
        p.bots[1].move(-1);
        const holders = new Set<number>();
        for (let ms = 0; ms < 2500; ms += 16) {
          p.frame();
          const by = p.all("key")[0].parent;
          if (by !== null) holders.add(by);
        }
        assert.equal(holders.size, 1, `with the friend ${gap} later`);
        for (const b of p.bots) assert.equal(p.t.client(b.sid).world.entities.find((e) => e.kind === "key")?.parent, [...holders][0]);
      }
    });
  }
});

describe("someone who joins during a level", () => {
  const joins = (p: Pack) => {
    const late = p.t.join({ name: "Late" });
    return () => p.t.game.world.all("dog").find((d) => d.owner === late.sid);
  };

  it("waits until a friend stands on the ground", () => {
    const p = lab(1, flat("air").L);
    put(p, 0, 20, 12);
    p.idle(100);
    const dog = joins(p);
    p.idle(100);
    assert.equal(dog(), undefined);
    p.idle(1500);
    assert.ok(Math.abs(Number(dog()?.y) - TOP) < 0.01);
  });

  it("lands beside a friend who rides a lift, where the lift is now", () => {
    const p = lab(1, flat("ferry").lift(20, TOP - 6, 6, [[0, 0], [12, 0], [12, 0], [12, 0], [12, 0]], 8).L);
    const lift = p.all("lift")[0];
    p.t.game.world.set(p.bots[0].e, { parent: lift.id, pp: lift.id + 1, x: 3, y: 0, vx: 0, vy: 0, gr: 1 });
    p.idle(2500);
    assert.equal(p.bots[0].e.parent, lift.id);
    const dog = joins(p);
    p.idle(300);
    const mine = dog();
    assert.ok(mine);
    const spot = where(p.t, mine);
    const friend = where(p.t, p.bots[0].e);
    assert.ok(friend.x > 30 && Math.hypot(spot.x - friend.x, spot.y - friend.y) < 2, `${JSON.stringify(spot)} by ${JSON.stringify(friend)}`);
  });
});

describe("someone who joins behind a curtain or on a ceiling", () => {
  it("is as big as the friends and stands on the same side", () => {
    for (const [sz, up] of [[1, 0], [2, 0], [0, 1]]) {
      const p = lab(1, flat("late").block(10, TOP - 12, 40, 2).L);
      const y = up ? TOP - 10 : TOP;
      p.t.game.world.set(p.bots[0].e, { x: 24, y, sz, up, vx: 0, vy: 0, gr: 1 });
      p.idle(300);
      const late = p.t.join({ name: "Late" });
      p.idle(600);
      const mine = p.t.game.world.all("dog").find((d) => d.owner === late.sid);
      assert.ok(mine);
      assert.deepEqual([mine.sz, mine.up, Math.abs(Number(mine.y) - y) < 0.05], [sz, up, true]);
    }
  });
});

describe("found by the level authors", () => {
  it("a tower goes through a portal in one piece", () => {
    const p = lab(3, flat("tower portal", 90).portals(20, TOP, 60, TOP).L);
    put(p, 0, 14);
    ride(p, 1, p.bots[0]);
    ride(p, 2, p.bots[1]);
    p.idle(300);
    p.bots[0].move(1);
    p.idle(1500);
    p.bots[0].move(0);
    p.idle(500);
    for (const b of p.bots) assert.ok(b.x > 60, `${b.sid} is at ${b.x}`);
    assert.equal(p.bots[2].y, TOP - 2 * DOG_H, "still a tower");
  });

  for (const lag of [0, 300]) {
    it(`lets dogs into the doghouse from both sides at once, at ${lag} ms`, () => {
      for (const skew of [0, 0.2, 0.4, 0.7]) {
        const L = flat("door", 60).L;
        L.door!.x = 24;
        const p = lab(2, L, { lag, jitter: lag / 7 });
        const [a, b] = p.bots;
        p.t.game.world.set(p.all("door")[0], { op: 1 });
        p.t.game.world.set(a.e, { parent: null, pp: 0, x: 20, y: 24, vx: 0, vy: 0 });
        p.t.game.world.set(b.e, { parent: null, pp: 0, x: 30 + skew, y: 24, vx: 0, vy: 0 });
        p.idle(600 + lag * 2);
        a.move(1);
        b.move(-1);
        p.idle(3000);
        assert.notEqual(p.t.game.state.phase, 0, `${skew} apart: stuck at ${a.x.toFixed(2)} and ${b.x.toFixed(2)}`);
      }
    });
  }
});
