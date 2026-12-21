import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createTestGame } from "@wordbombio/sdk/testing";
import def, { levelOf, GHOST } from "../client/world.js";
import { buildLevel, LEVEL_COUNT, PER_CHAPTER, CHAPTERS, CAUSES, DOG_H, DOG_W, JUMP, ledge } from "../client/levels.js";
import { decoProblems } from "./deco.js";
import { boards } from "../src/times.js";
import { Park, options, PHASE, LEVEL_PTS, DEATH_MS, type ParkGame } from "../src/park.js";

type Trip = "all" | "meadow" | "pier" | "night";

interface Saved {
  board: string;
  variant?: string;
  user: string;
  ms: number;
}

const played: { errors: readonly Error[] }[] = [];

afterEach(() => {
  for (const t of played.splice(0)) assert.deepEqual(t.errors.map((e) => e.message), []);
});

function park(players: number, trip: Trip = "all", saved: Saved[] = []) {
  const t = createTestGame(
    (game: ParkGame) => {
      new Park(game, {
        submit(board, player, ms, { variant } = {}) {
          saved.push({ board, variant, user: typeof player === "string" ? player : player.userId, ms });
          return Promise.resolve("saved");
        },
      });
    },
    { world: def, options: { defs: options, values: { trip } }, players: Array.from({ length: players }, (_, i) => ({ name: `P${i + 1}` })) },
  );
  played.push(t);
  t.start();
  t.advance(300);
  return t;
}

type Game = ReturnType<typeof park>;
type Lagging = { lag(ms: number): void };

function lagged(c: Lagging, ms: number, jitter: number) {
  const lag = c.lag as (ms: number, jitter?: number) => void;
  lag.call(c, ms, jitter);
}

function skipTo(t: Game, lv: number) {
  while (t.game.state.lv < lv) {
    for (const d of t.game.world.all("dog")) t.game.world.set(d, { in: 1 });
    t.advance(5000);
  }
  t.advance(500);
}

function dogOf(t: Game, sid: string) {
  const d = t.game.world.all("dog").find((e) => e.owner === sid);
  assert.ok(d, `dog of ${sid}`);
  return d;
}

function oopsCount(t: Game) {
  const seen = { n: 0, last: "" };
  t.game.world.on("cue", ({ name }) => {
    if (name.startsWith("die_")) {
      seen.n++;
      seen.last = name;
    }
  });
  return seen;
}

function watch(t: Game, sids: string[]) {
  const last = new Map<string, { x: number; y: number }>();
  const out = { own: 0, other: 0 };
  return {
    out,
    frame() {
      for (const sid of sids) {
        for (const e of t.client(sid).world.entities) {
          if (e.kind !== "dog") continue;
          const key = `${sid}:${e.id}`;
          const l = last.get(key);
          if (l) {
            const d = Math.hypot(e.x - l.x, e.y - l.y);
            if (e.mine) out.own = Math.max(out.own, d);
            else out.other = Math.max(out.other, d);
          }
          last.set(key, { x: e.x, y: e.y });
        }
      }
    },
  };
}

function run(t: Game, ms: number, w?: { frame(): void }) {
  for (let left = ms; left > 0; left -= 16) {
    t.advance(Math.min(16, left));
    w?.frame();
  }
}

describe("levels", () => {
  it("has three chapters of four levels", () => {
    assert.equal(CHAPTERS.length, 3);
    assert.equal(LEVEL_COUNT, CHAPTERS.length * PER_CHAPTER);
    for (let lv = 0; lv < LEVEL_COUNT; lv++) assert.equal(buildLevel(lv, 1).chapter, Math.floor(lv / PER_CHAPTER));
  });

  it("fits every level to every player count from 1 to 8", () => {
    for (let lv = 0; lv < LEVEL_COUNT; lv++) {
      for (let n = 1; n <= 8; n++) {
        const L = buildLevel(lv, n);
        const at = `${L.stage} ${L.name} for ${n}`;
        assert.ok(L.spawn && L.key && L.door, `${at} has a spawn, a key and a door`);
        assert.ok(L.door.x >= 0 && L.door.x + L.door.w <= L.w && L.key.x >= 0 && L.key.x + 1 <= L.w, `${at} keeps the key and door inside`);
        for (const c of L.crates) assert.ok(c.weight >= 1 && c.weight <= n, `${at} crate weight ${c.weight}`);
        const runners = Math.max(0, n - 1);
        let held = 0;
        for (const p of L.plates) {
          assert.ok(p.gate !== undefined && L.gates[p.gate], `${at} plate opens a gate`);
          if (!p.group) held += p.need;
        }
        const crates = L.crates.filter((c) => c.weight === 1).length;
        if (L.plates.length) assert.ok(held <= runners + crates + (n === 1 ? 0 : 1) || L.plates.some((p) => p.need === 1), `${at} has bodies for its plates`);
        for (const g of L.gates) assert.ok(L.plates.some((p) => L.gates[p.gate ?? -1] === g), `${at} gate has a plate`);
      }
    }
  });

  it("puts each tower ledge between one stack height and the next", () => {
    for (let k = 1; k <= 4; k++) {
      assert.ok(ledge(k) > JUMP + (k - 1) * DOG_H, `ledge ${k} out of reach with ${k - 1} helpers`);
      assert.ok(ledge(k) <= JUMP + k * DOG_H, `ledge ${k} in reach with ${k} helpers`);
    }
  });

  it("gives a solo player a crate wherever a tower or a plate needs friends", () => {
    for (let lv = 0; lv < LEVEL_COUNT; lv++) {
      const L = buildLevel(lv, 1);
      if (L.plates.length) assert.ok(L.crates.filter((c) => c.weight === 1).length >= L.plates.filter((p) => !p.group).length, `${L.name} solo has crates for its plates`);
    }
    for (const lv of [1, 9, 10]) assert.ok(buildLevel(lv, 1).crates.some((c) => c.weight === 1), `level ${lv} solo has a step crate`);
  });

  it("asks for a bigger team as more players join", () => {
    assert.ok(buildLevel(2, 4).crates[0].weight === 4 && buildLevel(2, 8).crates.length === 2);
    assert.ok(buildLevel(10, 8).solids.some((s) => s.h === ledge(4)));
    assert.equal(buildLevel(3, 8).plates[0].need, 7);
    const two = buildLevel(7, 8).plates;
    assert.equal(two[0].need + two[1].need, 7, "two switches split the pack");
    assert.ok(buildLevel(9, 8).ghosts.length > buildLevel(9, 2).ghosts.length, "more dogs, more ghosts");
  });

  it("sits every tree, bush, fence, lamp and sign on solid ground at every player count", () => {
    for (let lv = 0; lv < LEVEL_COUNT; lv++) {
      for (let n = 1; n <= 8; n++) {
        const L = buildLevel(lv, n);
        assert.deepEqual(decoProblems(L), [], `${L.stage} ${L.name} for ${n}`);
      }
    }
  });

  it("has no collectibles: the goal is the key and the door", () => {
    for (let lv = 0; lv < LEVEL_COUNT; lv++) assert.ok(!("treats" in buildLevel(lv, 3)));
    assert.ok(!("treat" in def.kinds));
  });

  it("has no checkpoints, and traps, cat naps and ghosts across the chapters", () => {
    const all = Array.from({ length: LEVEL_COUNT }, (_, lv) => buildLevel(lv, 4));
    assert.ok(all.every((L) => !("flags" in L)));
    const kinds = new Set(all.flatMap((L) => L.traps.map((t) => t.kind)));
    for (const k of ["button", "hive", "rotten", "bell"]) assert.ok(kinds.has(k), `a ${k} somewhere`);
    assert.ok(all.some((L) => L.naps.length) && all.slice(8).every((L) => L.ghosts.length), "cat naps, and ghosts all through Lantern Night");
  });
});

describe("netcode", () => {
  for (const [lag, jitter] of [[100, 30], [300, 40], [500, 80]] as const) {
    it(`a solo push into the pit is never corrected and never respawns at ${lag} ms, ${jitter} ms jitter`, () => {
      const t = park(1);
      skipTo(t, 2);
      const c = t.client("s1");
      lagged(c, lag, jitter);
      const oops = oopsCount(t);
      run(t, 1500);
      const w = watch(t, ["s1"]);
      const fixes = c.world.stats.fixes;
      const corrections = c.world.stats.corrections;
      c.world.input.set("move", 1);
      run(t, 6500, w);
      c.world.input.set("move", 0);
      run(t, 1500 + lag, w);
      const crate = t.game.world.all("crate")[0];
      assert.ok(crate && crate.x === 26 && crate.y === 27, `the crate fills the pit: ${crate?.x}, ${crate?.y}`);
      const seen = c.world.entities.find((e) => e.kind === "crate");
      assert.ok(seen && Math.abs(seen.x - 26) < 0.01 && Math.abs(seen.y - 27) < 0.01, "and the pusher sees it there");
      assert.equal(c.world.stats.fixes - fixes, 0);
      assert.equal(c.world.stats.corrections - corrections, 0);
      assert.equal(oops.n, 0);
      assert.ok(w.out.own < 0.25, `the dog moved ${w.out.own} in one frame`);
      assert.ok(dogOf(t, "s1").x > 26, "and walked over its bridge");
    });
  }

  for (const [lag, jitter] of [[100, 30], [300, 40], [500, 80]] as const) {
    it(`two dogs push the team crate together with no corrections at ${lag} ms, ${jitter} ms jitter`, () => {
      const t = park(2);
      skipTo(t, 2);
      const a = t.client("s1");
      const b = t.client("s2");
      lagged(a, lag, jitter);
      lagged(b, lag, jitter);
      const oops = oopsCount(t);
      run(t, 1500);
      const w = watch(t, ["s1", "s2"]);
      const fa = a.world.stats.fixes;
      const fb = b.world.stats.fixes;
      a.world.input.set("move", 1);
      b.world.input.set("move", 1);
      run(t, 10000, w);
      a.world.input.set("move", 0);
      b.world.input.set("move", 0);
      run(t, 1500 + lag, w);
      const crate = t.game.world.all("crate")[0];
      assert.ok(crate && crate.x === 26 && crate.y === 27, `the crate fills the pit: ${crate?.x}, ${crate?.y}`);
      assert.equal(a.world.stats.fixes - fa, 0);
      assert.equal(b.world.stats.fixes - fb, 0);
      assert.equal(oops.n, 0);
      assert.ok(w.out.other < 0.6, `a teammate moved ${w.out.other} in one frame`);
    });
  }

  for (const [lag, jitter] of [[100, 30], [300, 40], [500, 80]] as const) {
    it(`a dog riding a pushed crate is never corrected and only glides at ${lag} ms, ${jitter} ms jitter`, () => {
      const t = park(2, "pier");
      skipTo(t, 7);
      const a = t.client("s1");
      const b = t.client("s2");
      const crate = t.game.world.all("crate")[0];
      assert.ok(crate, "a crate for the second plate");
      t.game.world.set(dogOf(t, "s1"), { parent: crate.id, x: 1, y: -DOG_H, gr: 1 });
      t.game.world.set(dogOf(t, "s2"), { x: crate.x - 2, y: 24 });
      lagged(a, lag, jitter);
      lagged(b, lag, jitter);
      const oops = oopsCount(t);
      run(t, 1500 + lag);
      const w = watch(t, ["s1", "s2"]);
      const fa = a.world.stats.fixes;
      const fb = b.world.stats.fixes;
      const x0 = crate.x;
      b.world.input.set("move", 1);
      run(t, 1200, w);
      b.world.input.set("move", 0);
      run(t, 1500 + lag, w);
      assert.ok(crate.x > x0 + 1, `the crate moved from ${x0} to ${crate.x}`);
      assert.equal(dogOf(t, "s1").parent, crate.id, "the rider stays on");
      assert.equal(a.world.stats.fixes - fa, 0);
      assert.equal(b.world.stats.fixes - fb, 0);
      assert.equal(oops.n, 0);
      assert.ok(w.out.own < 0.25 && w.out.other < 0.6, `moves in one frame: own ${w.out.own}, other ${w.out.other}`);
    });

    it(`jumping onto a crate while it is pushed glides and never teleports at ${lag} ms, ${jitter} ms jitter`, () => {
      const t = park(2, "pier");
      skipTo(t, 7);
      const a = t.client("s1");
      const b = t.client("s2");
      const crate = t.game.world.all("crate")[0];
      t.game.world.set(dogOf(t, "s2"), { x: crate.x - 1, y: 24 });
      t.game.world.set(dogOf(t, "s1"), { x: crate.x - 2.8, y: 24 });
      lagged(a, lag, jitter);
      lagged(b, lag, jitter);
      const oops = oopsCount(t);
      run(t, 1500 + lag);
      const w = watch(t, ["s1", "s2"]);
      const fa = a.world.stats.fixes;
      const fb = b.world.stats.fixes;
      const rider = dogOf(t, "s1");
      let rode = 0;
      const both = {
        frame: () => {
          w.frame();
          if (a.world.mine?.parent) a.world.input.set("move", 0);
          if (rider.parent !== null) rode++;
        },
      };
      b.world.input.set("move", 1);
      run(t, 400, both);
      a.world.input.set("move", 1);
      a.world.input.set("jump", true);
      run(t, 350, both);
      a.world.input.set("jump", false);
      run(t, 1100, both);
      a.world.input.set("move", 0);
      b.world.input.set("move", 0);
      run(t, 1500 + lag, both);
      assert.ok(rode > 30, "the jumper landed on the crate or the pusher and rode it");
      assert.equal(a.world.stats.fixes - fa, 0);
      assert.equal(b.world.stats.fixes - fb, 0);
      assert.equal(oops.n, 0);
      assert.ok(w.out.other < 0.8 + (3.2 * lag) / 1000, `a teammate moved ${w.out.other} in one frame`);
    });
  }

  it("a fall into the water restarts everyone once, with no corrections at 300 ms", () => {
    const t = park(3);
    const clients = ["s1", "s2", "s3"].map((sid) => t.client(sid));
    for (const c of clients) lagged(c, 300, 40);
    const deaths = oopsCount(t);
    run(t, 1500);
    const at = t.game.state.at;
    t.game.world.set(dogOf(t, "s2"), { x: 26.5, y: 22 });
    run(t, 800);
    const before = clients.map((c) => [c.world.stats.fixes, c.world.stats.corrections]);
    clients[1].world.input.set("move", 1);
    clients[0].world.input.set("move", 1);
    run(t, 500);
    clients[1].world.input.set("move", 0);
    clients[0].world.input.set("move", 0);
    run(t, 1000);
    assert.equal(t.game.state.phase, PHASE.dead);
    assert.equal(t.game.state.who, "s2");
    assert.equal(CAUSES[t.game.state.why], "water");
    run(t, DEATH_MS + 2000);
    assert.equal(deaths.n, 1, "one death");
    assert.equal(t.game.state.phase, PHASE.play);
    assert.equal(t.game.state.tries, 1);
    assert.equal(t.game.state.deaths, 1);
    assert.equal(t.game.state.blame.s2, 1);
    assert.equal(t.game.state.at, at, "the level clock keeps running");
    const L = levelOf(t.game.world.data);
    assert.ok(L);
    for (const sid of ["s1", "s2", "s3"]) {
      const d = dogOf(t, sid);
      assert.ok(L.spots.some((s) => Math.abs(s.x - d.x) < 0.01 && Math.abs(s.y - d.y) < 0.01), `${sid} is back on a start spot`);
    }
    clients.forEach((c, i) => {
      assert.equal(c.world.stats.fixes - before[i][0], 0, `s${i + 1} fixes`);
      assert.equal(c.world.stats.corrections - before[i][1], 0, `s${i + 1} corrections`);
      const mine = c.world.mine;
      assert.ok(mine && Math.abs(mine.x - dogOf(t, `s${i + 1}`).x) < 0.01, `s${i + 1} sees its own dog at the start`);
    });
  });

  for (const [lv, n, trip] of [[4, 1, "pier"], [5, 1, "pier"], [6, 2, "pier"], [2, 1, "meadow"], [10, 2, "night"]] as const) {
    for (const [lag, jitter] of [[100, 30], [300, 60], [500, 100]] as const) {
      it(`random play on level ${lv + 1} is never corrected at ${lag} ms, ${jitter} ms jitter`, () => {
        const t = park(n, trip);
        skipTo(t, lv);
        const cs = Array.from({ length: n }, (_, i) => t.client(`s${i + 1}`));
        for (const c of cs) lagged(c, lag, jitter);
        if (n > 1) t.game.world.set(dogOf(t, "s2"), { x: dogOf(t, "s1").x + 12 });
        run(t, 1500);
        const before = cs.map((c) => c.world.stats.fixes);
        let seed = lv * 977 + lag;
        const rnd = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647;
        };
        for (let step = 0; step < 50; step++) {
          for (const c of cs) {
            const r = rnd();
            c.world.input.set("move", r < 0.25 ? -1 : r < 0.75 ? 1 : 0);
            c.world.input.set("jump", rnd() < 0.35);
          }
          run(t, 120 + Math.floor(rnd() * 200));
        }
        for (const c of cs) {
          c.world.input.set("move", 0);
          c.world.input.set("jump", false);
        }
        run(t, 2000 + lag);
        cs.forEach((c, i) => assert.equal(c.world.stats.fixes - before[i], 0, `s${i + 1} was corrected`));
      });
    }
  }
});

describe("team deaths", () => {
  function dies(t: Game, sid: string, cause: string) {
    assert.equal(t.game.state.phase, PHASE.dead, `${cause}: the pack dies`);
    assert.equal(t.game.state.who, sid);
    assert.equal(CAUSES[t.game.state.why], cause);
    const tries = t.game.state.tries;
    t.advance(DEATH_MS + 200);
    assert.equal(t.game.state.phase, PHASE.play);
    assert.equal(t.game.state.tries, tries + 1, "and the level starts over");
  }

  it("the don't-press button kills everyone, and walking past it doesn't", () => {
    const t = park(2);
    const c = t.client("s1");
    c.world.input.set("move", -1);
    run(t, 1200);
    c.world.input.set("move", 0);
    run(t, 300);
    assert.equal(t.game.state.phase, PHASE.play, "bumping the stand is fine");
    t.game.world.set(dogOf(t, "s1"), { x: 1.75, y: 23.25 });
    run(t, 200);
    dies(t, "s1", "button");
  });

  it("a hop under the beehive kills everyone, and walking under it doesn't", () => {
    const t = park(2);
    skipTo(t, 1);
    const c = t.client("s2");
    t.game.world.set(dogOf(t, "s2"), { x: 12, y: 26 });
    run(t, 300);
    c.world.input.set("move", 1);
    run(t, 500);
    c.world.input.set("move", 0);
    run(t, 300);
    assert.equal(t.game.state.phase, PHASE.play, "walking under is fine");
    t.game.world.set(dogOf(t, "s2"), { x: 14, y: 26, vx: 0 });
    run(t, 300);
    c.world.input.hold("jump", true, 300);
    run(t, 500);
    dies(t, "s2", "hive");
  });

  it("the sleeping cat wakes when anyone jumps near it", () => {
    const t = park(1, "pier");
    const c = t.client("s1");
    t.game.world.set(dogOf(t, "s1"), { x: 36, y: 22 });
    run(t, 300);
    c.world.input.set("move", 1);
    run(t, 400);
    c.world.input.set("move", 0);
    run(t, 300);
    assert.equal(t.game.state.phase, PHASE.play, "tiptoeing is fine");
    c.world.input.hold("jump", true, 200);
    run(t, 300);
    dies(t, "s1", "cat");
  });

  it("the rotten plank is no bridge", () => {
    const t = park(1, "pier");
    skipTo(t, 5);
    t.game.world.set(dogOf(t, "s1"), { x: 12.5, y: 30 });
    run(t, 300);
    t.client("s1").world.input.set("move", 1);
    run(t, 600);
    dies(t, "s1", "rotten");
  });

  it("a holder who walks off squashes the dog under the gate", () => {
    const t = park(3);
    skipTo(t, 3);
    const L = levelOf(t.game.world.data);
    assert.ok(L);
    const plate = L.plates[0];
    const gate = L.gates[0];
    t.game.world.set(dogOf(t, "s1"), { x: plate.x + 1, y: 24 });
    t.game.world.set(dogOf(t, "s2"), { x: plate.x + 2.6, y: 24 });
    run(t, 600);
    t.game.world.set(dogOf(t, "s3"), { x: gate.x + 0.75, y: 24 });
    run(t, 600);
    assert.equal(t.game.state.phase, PHASE.play, "the runner stands safe under the open gate");
    t.client("s1").world.input.set("move", -1);
    run(t, 600);
    dies(t, "s3", "gate");
  });

  it("restarting takes a majority, and a solo player restarts at once", () => {
    const t = park(3);
    t.input("s1", "restart");
    t.advance(300);
    assert.deepEqual(t.game.state.redo, ["s1"]);
    t.input("s2", "restart");
    t.advance(DEATH_MS + 300);
    assert.equal(t.game.state.tries, 1);
    assert.equal(t.game.state.deaths, 0, "a restart is no death");
    const solo = park(1);
    solo.input("s1", "restart");
    solo.advance(DEATH_MS + 300);
    assert.equal(solo.game.state.tries, 1);
  });

});

describe("ghosts", () => {
  it("creeps toward the nearest dog while nobody looks, and freezes while someone does", () => {
    const t = park(1, "night");
    const g = t.game.world.all("ghost")[0];
    assert.ok(g, "a ghost");
    const c = t.client("s1");
    lagged(c, 300, 40);
    run(t, 1000);
    const d = dogOf(t, "s1");
    t.game.world.set(g, { x: d.x - 10, y: d.y - 2 });
    const x0 = d.x - 10;
    const fixes = c.world.stats.fixes;
    run(t, 1000);
    assert.ok(g.x > x0 + GHOST.speed * 0.6, `it crept from ${x0} to ${g.x}`);
    c.world.input.set("move", -1);
    run(t, 50);
    c.world.input.set("move", 0);
    run(t, 700);
    const x2 = g.x;
    run(t, 1500);
    assert.ok(Math.abs(g.x - x2) < 0.001, "a dog facing it freezes it");
    const seen = c.world.entities.find((e) => e.kind === "ghost");
    assert.ok(seen && Math.hypot(seen.x - g.x, seen.y - g.y) < 0.6, "and shows the ghost where it is");
    c.world.input.set("move", 1);
    run(t, 50);
    c.world.input.set("move", 0);
    run(t, 1000);
    assert.ok(g.x > x2 + 0.5, "and it creeps again once everyone looks away");
    assert.equal(c.world.stats.fixes - fixes, 0, "the own screen predicts it all");
  });

  it("can't be watched through a wall", () => {
    const t = park(1, "night");
    skipTo(t, 10);
    const L = levelOf(t.game.world.data);
    const g = t.game.world.all("ghost")[0];
    assert.ok(L && g);
    const wall = L.solids.find((s) => s.y + s.h < L.h && s.w >= 8 && s.h > 3);
    assert.ok(wall);
    const floor = wall.y + wall.h;
    t.game.world.set(dogOf(t, "s1"), { x: wall.x - 3, y: floor, l: 0 });
    t.game.world.set(g, { x: wall.x + 6, y: floor - 1.5 });
    const x0 = wall.x + 6;
    run(t, 1000);
    assert.ok(g.x < x0 - 1, "it slipped closer behind the wall");
  });

  it("catches a dog and the whole pack starts over", () => {
    const t = park(3, "night");
    const g = t.game.world.all("ghost")[0];
    assert.ok(g, "a ghost");
    const d = dogOf(t, "s2");
    t.game.world.set(g, { x: d.x + 0.2, y: d.y - 0.9 });
    run(t, 200);
    assert.equal(t.game.state.phase, PHASE.dead);
    assert.equal(CAUSES[t.game.state.why], "ghost");
    t.advance(DEATH_MS + 200);
    const fresh = t.game.world.all("ghost")[0];
    const L = levelOf(t.game.world.data);
    assert.ok(L && fresh && Math.hypot(fresh.x - L.ghosts[0].x, fresh.y - L.ghosts[0].y) < 1, "the ghost goes back too");
  });
});

describe("playing", () => {
  it("a dog walks and jumps with no corrections at 300 ms", () => {
    const t = park(1);
    const c = t.client("s1");
    lagged(c, 300, 40);
    run(t, 1000);
    const x0 = dogOf(t, "s1").x;
    c.world.input.set("move", 1);
    run(t, 600);
    c.world.input.set("move", 0);
    run(t, 800);
    assert.ok(dogOf(t, "s1").x > x0 + 2, "walked right");
    const y0 = dogOf(t, "s1").y;
    c.world.input.hold("jump", true, 200);
    run(t, 150);
    const mine = c.world.mine;
    assert.ok(mine && mine.y < y0 - 1, "the jump shows at once on the own screen");
    run(t, 1500);
    assert.ok(Math.abs(dogOf(t, "s1").y - y0) < 0.05, "landed back");
    assert.equal(c.world.stats.fixes, 0);
  });

  it("a dog stands on another and rides along", () => {
    const t = park(2);
    skipTo(t, 1);
    const a = t.client("s1");
    const b = t.client("s2");
    const da = dogOf(t, "s1");
    const db = dogOf(t, "s2");
    t.game.world.set(db, { x: da.x, y: da.y - DOG_H - 1 });
    run(t, 800);
    assert.equal(dogOf(t, "s2").parent, da.id, "b rests on a");
    const fixes = b.world.stats.fixes;
    a.world.input.set("move", 1);
    run(t, 500);
    a.world.input.set("move", 0);
    run(t, 800);
    const ma = a.world.entities.find((e) => e.owner === "s1");
    const mb = a.world.entities.find((e) => e.owner === "s2");
    assert.ok(ma && mb);
    assert.ok(Math.abs(mb.x - ma.x) < 0.05, "the rider stays on top on a's screen");
    assert.ok(Math.abs(mb.y - (ma.y - DOG_H)) < 0.05);
    assert.equal(b.world.stats.fixes, fixes, "riding never corrects the rider");
  });

  it("one dog can't move a crate the whole team must push", () => {
    const t = park(2);
    skipTo(t, 2);
    const x0 = t.game.world.all("crate")[0].x;
    t.game.world.set(dogOf(t, "s1"), { x: 1 });
    t.client("s2").world.input.set("move", 1);
    run(t, 4000);
    assert.ok(Math.abs(t.game.world.all("crate")[0].x - x0) < 0.01, "one dog can't move it");
    t.game.world.set(dogOf(t, "s1"), { x: dogOf(t, "s2").x - 2 });
    t.client("s1").world.input.set("move", 1);
    run(t, 3000);
    assert.ok(t.game.world.all("crate")[0].x > x0 + 2, "two dogs push it");
  });

  it("a teammate still walking up doesn't count toward a crate's weight until it reaches the line", () => {
    for (const lag of [0, 300]) {
      const t = park(3);
      skipTo(t, 2);
      const L = levelOf(t.game.world.data);
      assert.equal(L?.crates[0].weight, 3);
      if (lag) for (const sid of ["s1", "s2", "s3"]) lagged(t.client(sid), lag, 40);
      const x0 = t.game.world.all("crate")[0].x;
      t.game.world.set(dogOf(t, "s1"), { x: x0 - DOG_W / 2 - 0.01 });
      t.game.world.set(dogOf(t, "s2"), { x: x0 - DOG_W * 1.5 - 0.05 });
      t.game.world.set(dogOf(t, "s3"), { x: x0 - DOG_W * 2.5 - 3 });
      run(t, 600);
      for (const sid of ["s1", "s2", "s3"]) t.client(sid).world.input.set("move", 1);
      let gap = Infinity;
      for (let ms = 0; ms < 4000 && t.game.world.all("crate")[0].x < x0 + 0.01; ms += 16) {
        gap = dogOf(t, "s2").x - dogOf(t, "s3").x - DOG_W;
        t.advance(16);
      }
      assert.ok(gap < 0.7, `with ${lag} ms lag the crate waited for the third dog, which was ${gap.toFixed(2)} tiles back when it moved`);
      run(t, 3000);
      assert.ok(t.game.world.all("crate")[0].x > x0 + 2, `with ${lag} ms lag the three push it once the line is full`);
    }
  });

  it("a full push line moves a heavy crate whatever order the dogs lined up in", () => {
    for (const order of [["s1", "s2", "s3"], ["s3", "s2", "s1"], ["s2", "s3", "s1"]]) {
      const t = park(3);
      skipTo(t, 2);
      const x0 = t.game.world.all("crate")[0].x;
      order.forEach((sid, k) => t.game.world.set(dogOf(t, sid), { x: x0 - DOG_W / 2 - 0.02 - k * (DOG_W + 0.05) }));
      run(t, 600);
      for (const sid of order) t.client(sid).world.input.set("move", 1);
      run(t, 2000);
      assert.ok(t.game.world.all("crate")[0].x > x0 + 2, `line ${order.join(", ")} moves it`);
    }
  });
  it("a solo step crate pushed into a pit comes back to where it started", () => {
    const t = park(1, "night");
    skipTo(t, 9);
    for (const g of t.game.world.all("ghost")) t.game.world.remove(g);
    const L = levelOf(t.game.world.data);
    const spec = L?.crates[0];
    assert.ok(spec?.home);
    t.game.world.set(dogOf(t, "s1"), { x: spec.x + spec.w + DOG_W / 2 + 0.01, y: spec.y + spec.h });
    run(t, 300);
    t.client("s1").world.input.set("move", -1);
    let low = Infinity;
    for (let ms = 0; ms < 8000; ms += 16) {
      t.advance(16);
      const c = t.game.world.all("crate")[0];
      if (c.y > spec.y + spec.h + 0.01 || (low < spec.x - 5 && c.x > spec.x - 0.01)) break;
      low = Math.min(low, c.x);
    }
    t.client("s1").world.input.set("move", 0);
    run(t, 300);
    const c = t.game.world.all("crate")[0];
    assert.ok(low < spec.x - 8, "the crate was pushed all the way to the pit");
    assert.equal(c.x, spec.x);
    assert.equal(c.y, spec.y + spec.h);
  });


  it("a plate holds its gate open only while enough dogs stand on it", () => {
    const t = park(3);
    skipTo(t, 3);
    const L = levelOf(t.game.world.data);
    assert.ok(L);
    const plate = L.plates[0];
    assert.equal(plate.need, 2);
    const gate = L.gates[0];
    const runner = dogOf(t, "s3");
    t.game.world.set(runner, { x: gate.x - 1.5, y: 24 });
    t.client("s3").world.input.set("move", 1);
    run(t, 1500);
    assert.ok(dogOf(t, "s3").x < gate.x, "the closed gate stops the runner");
    t.game.world.set(dogOf(t, "s1"), { x: plate.x + 1, y: 24 });
    t.game.world.set(dogOf(t, "s2"), { x: plate.x + 2.6, y: 24 });
    run(t, 1500);
    assert.ok(dogOf(t, "s3").x > gate.x + 2, "two dogs on the plate open it");
  });

  it("carrying the key opens the door and everyone inside clears the level", () => {
    const t = park(1);
    const L = levelOf(t.game.world.data);
    assert.ok(L && L.key && L.door);
    const dog = dogOf(t, "s1");
    t.game.world.set(dog, { x: L.key.x + 0.5, y: L.key.y + 1.5 });
    run(t, 500);
    const key = t.game.world.all("key")[0];
    assert.equal(key.parent, dog.id, "picked up the key");
    t.game.world.set(dog, { x: L.door.x + 1, y: L.door.y + L.door.h });
    run(t, 500);
    assert.equal(t.game.world.all("door")[0].op, 1, "the door opened");
    run(t, 400);
    assert.equal(dogOf(t, "s1").in, 1);
    run(t, 400);
    assert.equal(t.game.state.phase, PHASE.clear);
    t.advance(4000);
    assert.equal(t.game.state.lv, 1);
    assert.equal(t.game.state.pts.s1, LEVEL_PTS);
  });

  it("a chapter trip ends with everyone winning, ranked by points", async () => {
    const t = park(2, "pier");
    assert.equal(t.game.state.lv, PER_CHAPTER);
    for (let i = 0; i < PER_CHAPTER; i++) {
      for (const d of t.game.world.all("dog")) t.game.world.set(d, { in: 1 });
      t.advance(7000);
    }
    await t.settle();
    const result = t.result;
    assert.ok(result && result !== "aborted");
    assert.equal(result.outcome, "win");
    assert.deepEqual([...result.ranking].sort(), ["s1", "s2"]);
    assert.equal(result.scores?.s1, PER_CHAPTER * LEVEL_PTS);
  });

  it("skipping a level takes a majority", () => {
    const t = park(3);
    t.input("s1", "skip");
    t.advance(300);
    assert.deepEqual(t.game.state.skip, ["s1"]);
    t.input("s1", "skip");
    t.advance(300);
    assert.deepEqual(t.game.state.skip, []);
    t.input("s1", "skip");
    t.input("s2", "skip");
    t.advance(300);
    assert.equal(t.game.state.phase, PHASE.clear);
    t.advance(4000);
    assert.equal(t.game.state.lv, 1);
    assert.equal(t.game.state.pts.s1, 0, "a skipped level gives no points");
  });

  it("a late joiner gets a dog and a leaver's level is rebuilt for fewer players", () => {
    const t = park(2);
    skipTo(t, 2);
    assert.equal(t.game.world.all("crate")[0].x, 15);
    const p = t.join({ name: "Late" });
    t.advance(200);
    assert.ok(t.game.world.all("dog").some((d) => d.owner === p.sid));
    t.leave("s2");
    t.advance(200);
    assert.equal(t.game.state.n, 2);
    assert.equal(t.game.world.all("dog").length, 2);
    assert.equal(levelOf(t.game.world.data)?.crates[0].weight, 2);
  });
});

describe("found in play", () => {
  it("two dogs landing on each other never make a loop that lasts", () => {
    const t = park(3);
    const a = dogOf(t, "s1");
    const b = dogOf(t, "s2");
    t.game.world.set(a, { parent: b.id, x: 0, y: -DOG_H });
    t.game.world.set(b, { parent: a.id, x: 0, y: -DOG_H });
    run(t, 400);
    const get = (id: number) => t.game.world.get(id);
    for (const d of t.game.world.all("dog")) {
      let p = d.parent;
      for (let i = 0; i < 10 && p !== null; i++) {
        assert.notEqual(p, d.id, "a dog still carries itself");
        p = get(p)?.parent ?? null;
      }
      assert.ok(Number.isFinite(d.x) && Math.abs(d.y) < 100, `sane position ${d.x}, ${d.y}`);
    }
    played.pop();
    assert.equal(t.errors.length, 1, "only the loop set by hand is refused");
  });

  it("a rider carried into a wall is knocked off and never ends up inside it", () => {
    for (const [lv, trip] of [[1, "meadow"], [10, "night"]] as const) {
      const t = park(2, trip);
      skipTo(t, lv);
      const L = levelOf(t.game.world.data);
      assert.ok(L);
      const wall = L.solids.find((s) => !s.ground && s.h >= DOG_H * 2 && L.solids.some((g) => g.ground && Math.abs(g.y - (s.y + s.h)) < 0.01 && g.x <= s.x - 4 && g.x + g.w >= s.x));
      assert.ok(wall);
      const base = dogOf(t, "s1");
      t.game.world.set(base, { x: wall.x - 4, y: wall.y + wall.h });
      run(t, 300);
      t.game.world.set(dogOf(t, "s2"), { parent: base.id, x: 0, y: -DOG_H });
      run(t, 300);
      const a = t.client("s1");
      const b = t.client("s2");
      lagged(a, 300, 40);
      lagged(b, 300, 40);
      a.world.input.set("move", 1);
      b.world.input.set("move", 1);
      run(t, 150);
      b.world.input.set("move", 0);
      let worst = 0;
      let end = 0;
      for (let i = 0; i < 160; i++) {
        run(t, 16);
        if (i === 30) b.world.input.set("move", 1);
        if (i === 100) {
          a.world.input.set("move", 0);
          b.world.input.set("move", 0);
        }
        end = 0;
        for (const d of t.game.world.all("dog")) {
          let x = d.x;
          let y = d.y;
          if (d.parent !== null) {
            const q = t.game.world.get(d.parent);
            if (q) {
              x += q.x;
              y += q.y;
            }
          }
          for (const s of L.solids) {
            const ox = Math.min(x + 0.75, s.x + s.w) - Math.max(x - 0.75, s.x);
            const oy = Math.min(y, s.y + s.h) - Math.max(y - DOG_H, s.y);
            if (ox > 0.05 && oy > 0.05) {
              worst = Math.max(worst, Math.min(ox, oy));
              end = Math.max(end, Math.min(ox, oy));
            }
          }
        }
      }
      assert.ok(worst < DOG_W, `level ${lv}: a dog sank ${worst} into a wall`);
      assert.ok(end < 0.05, `level ${lv}: a dog stayed ${end} inside a wall`);
      assert.equal(t.game.state.phase, PHASE.play, `level ${lv}: nobody fell through the floor`);
    }
  });

  it("a rider can't jump off its carrier in mid-air, so towers stay a team job", () => {
    const t = park(2);
    skipTo(t, 1);
    const a = dogOf(t, "s1");
    t.game.world.set(dogOf(t, "s2"), { parent: a.id, x: 0, y: -DOG_H });
    run(t, 400);
    const y0 = a.y;
    t.client("s1").world.input.hold("jump", true, 300);
    run(t, 200);
    t.client("s2").world.input.hold("jump", true, 300);
    let top = 0;
    for (let i = 0; i < 60; i++) {
      run(t, 16);
      const b = dogOf(t, "s2");
      const by = b.parent !== null ? (t.game.world.get(b.parent)?.y ?? 0) + b.y : b.y;
      top = Math.max(top, y0 - by);
    }
    assert.ok(top < JUMP + DOG_H + 0.2, `the rider got ${top} high`);
  });

  it("a pair hops onto a third dog to build a tower of three", () => {
    const t = park(3);
    skipTo(t, 1);
    const L = levelOf(t.game.world.data);
    assert.ok(L);
    const a = dogOf(t, "s1");
    const b = dogOf(t, "s2");
    const c = dogOf(t, "s3");
    t.game.world.set(a, { x: 10, y: 26 });
    t.game.world.set(b, { x: 7.5, y: 26 });
    run(t, 300);
    t.game.world.set(c, { parent: b.id, x: 0, y: -DOG_H });
    run(t, 400);
    const cb = t.client("s2");
    cb.world.input.set("move", 1);
    cb.world.input.hold("jump", true, 250);
    for (let i = 0; i < 40; i++) {
      run(t, 16);
      if (dogOf(t, "s2").parent === a.id) cb.world.input.set("move", 0);
    }
    cb.world.input.set("move", 0);
    run(t, 500);
    assert.equal(dogOf(t, "s2").parent, a.id, "the pair landed on the bottom dog");
    assert.equal(dogOf(t, "s3").parent, b.id, "and the top dog rode along");
  });

  it("a solo crate pushed past its plate stops before the gate, on the plate", () => {
    for (const [lv, trip] of [[3, "meadow"], [7, "pier"]] as const) {
      const t = park(1, trip);
      skipTo(t, lv);
      const L = levelOf(t.game.world.data);
      assert.ok(L);
      const gate = L.gates[0];
      const crates = t.game.world.all("crate");
      const last = crates[crates.length - 1];
      t.game.world.set(dogOf(t, "s1"), { x: last.x - 1, y: L.spawn.y });
      run(t, 300);
      t.client("s1").world.input.set("move", 1);
      run(t, 6000);
      const cw = L.crates[Number(last.i)].w;
      assert.ok(last.x + cw <= gate.x + 0.02, `level ${lv}: the crate entered the gate at ${last.x}`);
      assert.ok(L.plates.some((p) => last.x + cw > p.x + 0.1 && last.x < p.x + p.w - 0.1), `level ${lv}: and rests on a plate`);
    }
  });

  it("when the last dog outside leaves, the pack inside clears the level", () => {
    const t = park(3);
    t.game.world.set(dogOf(t, "s1"), { in: 1 });
    t.game.world.set(dogOf(t, "s2"), { in: 1 });
    run(t, 300);
    t.leave("s3");
    t.advance(300);
    assert.equal(t.game.state.phase, PHASE.clear);
  });
});

describe("the doghouse", () => {
  function openDoor(t: Game) {
    const L = levelOf(t.game.world.data);
    assert.ok(L && L.door);
    t.game.world.set(t.game.world.all("door")[0], { op: 1 });
    for (const k of t.game.world.all("key")) t.game.world.remove(k);
    return L.door;
  }
  function walkIn(t: Game, sid: string, door: { x: number; y: number; w: number; h: number }) {
    t.game.world.set(dogOf(t, sid), { x: door.x - 1.5, y: door.y + door.h });
    run(t, 300);
    t.client(sid).world.input.set("move", 1);
    for (let i = 0; i < 40 && dogOf(t, sid).in !== 1; i++) run(t, 16);
    t.client(sid).world.input.set("move", 0);
    run(t, 100);
  }

  it("lets a dog step back out and in again while the others are on their way", () => {
    const t = park(2);
    const door = openDoor(t);
    walkIn(t, "s1", door);
    assert.equal(dogOf(t, "s1").in, 1, "in");
    assert.equal(t.game.state.phase, PHASE.play, "one of two inside isn't enough");
    t.client("s1").world.input.set("move", -1);
    run(t, 100);
    t.client("s1").world.input.set("move", 0);
    run(t, 200);
    assert.equal(dogOf(t, "s1").in, 0, "stepped back out");
    assert.ok(dogOf(t, "s1").x < door.x + door.w / 2 - 0.5, "beside the door");
    walkIn(t, "s1", door);
    assert.equal(dogOf(t, "s1").in, 1, "and back in");
  });

  it("holding a key while walking in doesn't pop the dog straight back out", () => {
    const t = park(2);
    const door = openDoor(t);
    t.game.world.set(dogOf(t, "s1"), { x: door.x - 1.5, y: door.y + door.h });
    run(t, 300);
    t.client("s1").world.input.set("move", 1);
    run(t, 800);
    assert.equal(dogOf(t, "s1").in, 1, "still inside while the key is held");
  });

  it("clears the moment the last dog is in, with a late joiner counted", () => {
    const t = park(2);
    const door = openDoor(t);
    walkIn(t, "s1", door);
    const p = t.join({ name: "Late" });
    t.advance(200);
    walkIn(t, "s2", door);
    assert.equal(t.game.state.phase, PHASE.play, "the late joiner is still outside");
    walkIn(t, p.sid, door);
    assert.equal(t.game.state.phase, PHASE.clear, "everyone is in");
  });

  it("a spectator doesn't count, and the pack inside clears when the last outsider leaves to watch", () => {
    const t = park(3);
    const door = openDoor(t);
    walkIn(t, "s1", door);
    walkIn(t, "s2", door);
    assert.equal(t.game.state.phase, PHASE.play);
    t.change("s3", { spectating: true });
    t.advance(300);
    assert.equal(t.game.state.phase, PHASE.clear);
  });
});

describe("the leaderboards", () => {
  const board = (id: string) => boards.find((b) => b.id === id);

  function clear(t: Game, ms: number) {
    for (const g of t.game.world.all("ghost")) t.game.world.remove(g);
    const left = t.game.state.at + ms - t.game.now();
    t.advance(left - 100);
    for (const d of t.game.world.all("dog")) t.game.world.set(d, { in: 1 });
    t.advance(300);
    assert.notEqual(t.game.state.phase, PHASE.play, "the level cleared");
  }

  function next(t: Game) {
    for (let ms = 0; ms < 6000 && t.game.state.phase !== PHASE.play; ms += 100) t.advance(100);
    assert.equal(t.game.state.phase, PHASE.play, "the next level started");
  }

  it("saves one time for each player when the pack clears a whole chapter, deaths included and pauses left out", () => {
    const saved: Saved[] = [];
    const t = park(3, "pier", saved);
    clear(t, 20_000);
    next(t);
    t.input("s1", "restart");
    t.input("s2", "restart");
    clear(t, 30_000);
    next(t);
    clear(t, 10_000);
    next(t);
    assert.equal(saved.length, 0, "nothing before the chapter is done");
    clear(t, 15_000);
    assert.deepEqual(saved.map((s) => [s.board, s.variant, s.user]), [["pack", "pier-3", "u1"], ["pack", "pier-3", "u2"], ["pack", "pier-3", "u3"]]);
    for (const s of saved) assert.ok(Math.abs(s.ms - 75_000) <= 800, `${s.ms} ms is what the level clocks add up to`);
    t.advance(10_000);
    assert.equal(saved.length, 3, "and nothing more once the match ends");
  });

  it("gives every chapter of the whole park its own time, on a variant that exists for every pack size", () => {
    for (let n = 1; n <= 8; n++) {
      const saved: Saved[] = [];
      const t = park(n, "all", saved);
      for (let lv = 0; lv < LEVEL_COUNT; lv++) {
        clear(t, 5000);
        if (lv < LEVEL_COUNT - 1) next(t);
      }
      assert.equal(saved.length, n * CHAPTERS.length);
      for (const s of saved) {
        assert.equal(s.board, n === 1 ? "solo" : "pack");
        assert.ok(board(s.board)?.variants?.some((v) => v.id === s.variant), `${s.board} has ${s.variant}`);
        assert.ok(Math.abs(s.ms - PER_CHAPTER * 5000) <= 800, `${s.ms} ms for one chapter only`);
      }
      assert.equal(new Set(saved.map((s) => s.variant)).size, CHAPTERS.length);
    }
  });

  it("saves nothing for a chapter with a skipped level, and times the next chapter again", () => {
    const saved: Saved[] = [];
    const t = park(1, "all", saved);
    t.input("s1", "skip");
    next(t);
    for (let lv = 1; lv < PER_CHAPTER; lv++) {
      clear(t, 5000);
      next(t);
    }
    assert.equal(saved.length, 0);
    for (let lv = 0; lv < PER_CHAPTER; lv++) {
      clear(t, 5000);
      next(t);
    }
    assert.deepEqual(saved.map((s) => s.variant), ["pier"]);
  });

  it("saves nothing for a chapter the pack changed in", () => {
    for (const change of [(t: Game) => t.join({ name: "Late" }), (t: Game) => t.leave("s2"), (t: Game) => t.change("s2", { spectating: true })]) {
      const saved: Saved[] = [];
      const t = park(2, "meadow", saved);
      clear(t, 5000);
      next(t);
      change(t);
      t.advance(300);
      for (let lv = 1; lv < PER_CHAPTER; lv++) {
        clear(t, 5000);
        if (lv < PER_CHAPTER - 1) next(t);
      }
      assert.equal(saved.length, 0);
    }
  });

  it("starts the chapter over for whoever is left when a player leaves on its first level", () => {
    const saved: Saved[] = [];
    const t = park(3, "meadow", saved);
    t.advance(20_000);
    t.leave("s3");
    for (let lv = 0; lv < PER_CHAPTER; lv++) {
      clear(t, 5000);
      if (lv < PER_CHAPTER - 1) next(t);
    }
    assert.deepEqual(saved.map((s) => [s.variant, s.user]), [["meadow-2", "u1"], ["meadow-2", "u2"]]);
    for (const s of saved) assert.ok(Math.abs(s.ms - PER_CHAPTER * 5000) <= 800, `${s.ms} ms counts from the fresh start`);
  });
});
