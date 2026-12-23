import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { startOf, DOG_H, DOG_W, level, type Level } from "../client/levels.js";
import { flat, lab, noErrors, Pack, park, type Bot, type Game } from "./play.js";

afterEach(noErrors);

const LAGS = [[100, 30], [300, 40], [500, 80]] as const;
const heavy = (weight: number): Level => level("heavy", 90, 32).ground(0, 26, 24).ground(26, 32, 27).ground(32, 90, 24).crate(15, 24, 6, 3, weight).spawn(1, 24).key(80, 24).door(86, 24).L;

function screens(t: Game, p: Pack, long: number, crateIndex = 0) {
  const out = { gap: 0, over: 0, wall: 0, frames: 0, jump: 0, shown: new Set<string>() };
  const last = new Map<string, { x: number; y: number }>();
  p.frames.push(() => {
    for (const b of p.bots) {
      const seen = t.client(b.sid).world.entities;
      const crate = seen.find((e) => e.kind === "crate" && e.fields.i === crateIndex);
      const dogs = seen.filter((e) => e.kind === "dog");
      for (const d of dogs) {
        const key = `${b.sid}:${d.id}`;
        const was = last.get(key);
        if (was) out.jump = Math.max(out.jump, Math.hypot(d.x - was.x, d.y - was.y));
        last.set(key, { x: d.x, y: d.y });
      }
      if (!crate || crate.fields.st !== 1) continue;
      const line = dogs.filter((d) => d.parent === crate.id && Number(d.fields.lt) > 0 && d.fields.ps === 1).sort((a, z) => z.x - a.x);
      if (line.length < long) continue;
      out.frames++;
      out.shown.add(b.sid);
      let edge = crate.x;
      for (const [k, d] of line.slice(0, long).entries()) {
        const gap = edge - (d.x + DOG_W / 2);
        if (k === 0) out.wall = Math.max(out.wall, Math.abs(gap));
        out.gap = Math.max(out.gap, gap);
        out.over = Math.max(out.over, -gap);
        edge = d.x - DOG_W / 2;
      }
    }
  });
  return out;
}

const fixes = (t: Game, p: Pack) => p.bots.map((b) => t.client(b.sid).world.stats.fixes);

describe("pushing a crate", () => {
  for (const [lag, jitter] of LAGS) {
    for (const n of [1, 2, 4, 8]) {
      it(`${n} ${n === 1 ? "dog touches" : "dogs touch"} nose to tail on every screen at ${lag} ms, ${jitter} ms jitter`, () => {
        const line = Math.min(n, 7);
        const p = lab(n, heavy(line), { lag, jitter });
        const { t } = p;
        const crate = p.all("crate")[0];
        const spec = p.level.crates[0];
        for (const b of p.bots) b.move(1);
        const before = fixes(t, p);
        p.play(p.bots[0].wait(() => p.bots.filter((b) => b.e.lt).length >= line, 8000, "the whole line"));
        p.idle(400 + lag * 2);
        const seen = screens(t, p, line);
        for (let ms = 0; ms < 9000 && Number(crate.st) !== 3; ms += 16) p.frame();
        assert.equal(seen.shown.size, n, "every screen saw the whole line push");
        assert.ok(seen.frames > 60 * n, `watched ${seen.frames} frames`);
        assert.ok(seen.gap < 0.08 && seen.over < 0.08, `gap ${seen.gap.toFixed(3)}, overlap ${seen.over.toFixed(3)}`);
        assert.ok(seen.jump < 0.45, `a dog moved ${seen.jump.toFixed(2)} in one frame`);
        const tail = p.bots.filter((b) => b.e.lt).map((b) => b.x).sort((a, z) => z - a);
        for (let i = 1; i < tail.length; i++) assert.ok(Math.abs(tail[i - 1] - tail[i] - DOG_W) < 0.02, `dog ${i + 1} stands ${(tail[i - 1] - tail[i]).toFixed(2)} behind the next`);
        assert.deepEqual(fixes(t, p), before, "nobody was corrected");
        for (const b of p.bots) b.move(0);
        p.idle(1500 + lag);
        assert.equal(crate.y, spec.y + spec.h + 3, "and the crate fell into the pit");
        assert.equal(p.deaths, 0);
      });
    }
  }

  it("does not move for a pack that is one dog short, and shows who is pushing", () => {
    const p = lab(4, heavy(4), { lag: 100 });
    const { t } = p;
    const crate = p.all("crate")[0];
    t.game.world.set(p.bots[3].e, { parent: null, pp: 0, x: 30, y: 27 });
    for (const b of p.bots.slice(0, 3)) b.move(1);
    p.idle(4000);
    assert.equal(crate.x, p.level.crates[0].x);
    const line = t.client("s4").world.entities.filter((e) => e.kind === "dog" && e.parent === crate.id);
    assert.equal(line.length, 3, "the fourth dog sees the three that are pushing");
  });

  for (const lag of [0, 150]) {
    it(`lets a dog join the line that overlaps the one in front while a friend presses from behind, at ${lag} ms`, () => {
      const never: number[] = [];
      for (const over of [0.05, 0.1, 0.2, 0.25, 0.3, 0.35, 0.39, 0.45, 0.6, 0.9]) {
        const p = lab(3, heavy(9), { lag, jitter: lag / 6 });
        const { world } = p.t.game;
        const [first, second, third] = p.bots;
        const put = (b: Bot, x: number) => world.set(b.e, { parent: null, pp: 0, vx: 0, vy: 0, x, y: 24 });
        put(first, 13);
        put(second, 5);
        put(third, 3);
        p.idle(300 + lag);
        first.move(1);
        p.idle(800 + lag);
        assert.ok(first.e.lt, "the first dog pushes");
        put(second, first.x - 1.5 + over);
        put(third, first.x - 3 + over);
        second.move(1);
        third.move(1);
        for (let ms = 0; ms < 3000 && !p.bots.every((b) => b.e.lt); ms += 16) p.frame();
        if (!p.bots.every((b) => b.e.lt)) never.push(over);
      }
      assert.deepEqual(never, []);
    });
  }

  it("holds still when both sides push equally", () => {
    const p = lab(2, heavy(1));
    const { t } = p;
    const crate = p.all("crate")[0];
    const [a, b] = p.bots;
    t.game.world.set(b.e, { x: crate.x + 5, y: 24 });
    a.move(1);
    p.play(a.wait(() => Boolean(a.e.lt), 4000, "a grip"));
    b.move(-1);
    p.play(b.wait(() => Boolean(b.e.lt), 4000, "a grip"));
    p.idle(400);
    const x = crate.x;
    p.idle(2000);
    assert.equal(crate.x, x);
    a.move(0);
    p.idle(1500);
    assert.ok(crate.x < x - 1, "and moves once one lets go");
  });

  it("carries a rider without a wobble on any screen at 300 ms", () => {
    const p = lab(2, heavy(1), { lag: 300, jitter: 40 });
    const { t } = p;
    const [a, b] = p.bots;
    const crate = p.all("crate")[0];
    const h = p.level.crates[0].h;
    t.game.world.set(b.e, { parent: crate.id, x: 1.5, y: -h, gr: 1, pp: crate.id + 1 });
    p.idle(1500);
    let off = 0;
    p.frames.push(() => {
      for (const sid of ["s1", "s2"]) {
        const seen = t.client(sid).world.entities;
        const c = seen.find((e) => e.kind === "crate");
        const d = seen.find((e) => e.kind === "dog" && e.owner === "s2");
        if (c && d) off = Math.max(off, Math.abs(d.x - c.x - 1.5) + Math.abs(d.y - (c.y - h)));
      }
    });
    const x = crate.x;
    a.move(1);
    p.idle(3500);
    a.move(0);
    p.idle(800);
    assert.ok(crate.x > x + 3);
    assert.ok(off < 0.05, `the rider slid ${off.toFixed(3)}`);
  });

  it("lets go the moment a dog turns, jumps or stops", () => {
    for (const [name, act] of [["turn", (b: Bot) => b.move(-1)], ["jump", (b: Bot) => b.press(true)], ["stop", (b: Bot) => b.move(0)]] as const) {
      const p = lab(1, heavy(1));
      const [a] = p.bots;
      a.move(1);
      p.play(a.wait(() => Boolean(a.e.lt), 4000, "a grip"));
      p.idle(600);
      act(a);
      p.idle(100);
      assert.ok(!a.e.lt || name === "jump", `${name} lets go`);
      const crate = p.all("crate")[0];
      a.move(0);
      p.idle(500);
      const x = crate.x;
      p.idle(500);
      assert.equal(crate.x, x, `the crate stops after a ${name}`);
    }
  });
});

describe("dogs and dogs", () => {
  for (const [lag, jitter] of [[0, 0], [140, 30], [300, 40]] as const) {
    it(`do not walk through each other after their crate drops off a ledge, at ${lag} ms`, () => {
      const p = lab(4, heavy(4), { lag, jitter });
      const { t } = p;
      const crate = p.all("crate")[0];
      p.bots.forEach((b, i) => t.game.world.set(b.e, { parent: null, pp: 0, x: 13.5 - i * 1.6, y: 24 }));
      p.idle(500);
      const inside = new Map<string, number>();
      p.frames.push(() => {
        const host = p.bots.map((b) => ({ x: b.x, y: b.y }));
        const mine = t.client("s1").world.entities.filter((e) => e.kind === "dog");
        for (const [view, dogs] of [["host", host], ["screen", mine]] as const) {
          for (let i = 0; i < dogs.length; i++) {
            for (let j = i + 1; j < dogs.length; j++) {
              const deep = DOG_W - Math.abs(dogs[i].x - dogs[j].x) > 0.3 && Math.abs(dogs[i].y - dogs[j].y) < DOG_H - 0.3;
              if (deep) inside.set(view, (inside.get(view) ?? 0) + 16);
            }
          }
        }
      });
      for (const b of p.bots) b.move(1);
      p.idle(9000);
      assert.ok(crate.y > 24, "the crate dropped");
      assert.ok(p.bots.every((b) => b.x > 27), "and they all walked on over it");
      assert.ok((inside.get("host") ?? 0) <= (lag ? 150 : 50), `inside each other for ${inside.get("host")} ms on the host`);
      assert.ok((inside.get("screen") ?? 0) <= 200, `and for ${inside.get("screen")} ms on a screen`);
    });
  }

  const pair = (lag: number, apart: number) => {
    const p = lab(2, flat("run", 400).L, { lag, jitter: lag / 6 });
    const [a, b] = p.bots;
    p.t.game.world.set(a.e, { parent: null, pp: 0, x: 200, y: 24 });
    p.t.game.world.set(b.e, { parent: null, pp: 0, x: 200 - apart, y: 24 });
    const inside = { ms: 0 };
    p.frames.push(() => {
      if (Math.abs(a.y - b.y) < 0.5 && Math.abs(a.x - b.x) < DOG_W - 0.3) inside.ms += 16;
    });
    return { p, a, b, inside };
  };

  for (const lag of [0, 60, 150, 300]) {
    for (const apart of [0.3, 0.6, 1]) {
      it(`come apart while they run the same way, ${apart} tiles apart at ${lag} ms`, () => {
        const { p, a, b, inside } = pair(lag, apart);
        a.move(1);
        b.move(1);
        p.idle(4000);
        assert.ok(inside.ms <= 520 + lag * 1.5, `inside each other for ${inside.ms} ms`);
        assert.ok(Math.abs(a.x - b.x) > DOG_W - 0.1);
      });
    }

    it(`stop where they meet head-on at ${lag} ms`, () => {
      const { p, a, b, inside } = pair(lag, 9);
      p.idle(400 + lag);
      const before = fixes(p.t, p);
      a.move(-1);
      b.move(1);
      p.idle(3000);
      assert.equal(inside.ms, 0);
      assert.ok(a.x - b.x > DOG_W - 0.25 && a.x - b.x < DOG_W + 0.3, `${(a.x - b.x).toFixed(2)} apart`);
      assert.deepEqual(fixes(p.t, p), before, "nobody was corrected");
    });
  }

  for (const [lag, own, host] of [[0, 60, 140], [80, 180, 200], [150, 320, 330]] as const) {
    it(`come apart quickly when they run into each other from close by, at ${lag} ms`, () => {
      let mine = 0;
      let real = 0;
      let runs = 0;
      for (const gap of [2.2, 3, 4]) {
        for (let k = 0; k < 8; k++) {
          const p = lab(2, flat().L, { lag, jitter: lag / 4 });
          const [a, b] = k % 2 ? p.bots : [...p.bots].reverse();
          p.t.game.world.set(a.e, { parent: null, pp: 0, x: 20, y: 24 });
          p.t.game.world.set(b.e, { parent: null, pp: 0, x: 20 + gap, y: 24 });
          p.idle(500 + lag + k * 37);
          let longest = 0;
          let since = 0;
          a.move(1);
          for (let ms = 0; ms < 2500; ms += 16) {
            if (ms >= Math.max(0, k - 4) * 16) b.move(-1);
            p.frame();
            const seen = p.bots.some((q) => {
              const { mine: me, entities } = p.t.client(q.sid).world;
              return entities.some((e) => e.kind === "dog" && !e.mine && DOG_W - Math.abs(e.x - me!.x) > 0.4);
            });
            if (seen) mine += 16;
            since = DOG_W - Math.abs(a.x - b.x) > 0.4 ? since + 16 : 0;
            if (since) real += 16;
            longest = Math.max(longest, since);
          }
          runs++;
          assert.ok(longest < 260 + lag * 1.5, `inside each other for ${longest} ms`);
          assert.ok(Math.abs(a.x - b.x) > DOG_W - 0.25, `${Math.abs(a.x - b.x).toFixed(2)} apart at the end`);
        }
      }
      assert.ok(mine / runs < own, `${(mine / runs).toFixed(0)} ms on their own screens`);
      assert.ok(real / runs < host, `${(real / runs).toFixed(0)} ms on the host`);
    });
  }

  for (const lag of [80, 200, 300]) {
    it(`do not carry a friend along who fell off their head and turned around, at ${lag} ms`, () => {
      let most = 0;
      for (const [later, walk, wait] of [[120, 900, 0], [120, 900, 80], [120, 1050, 200], [120, 1200, 0], [160, 900, 0], [160, 1050, 0]]) {
        const p = new Pack(park(2, { lv: startOf("works") + 4, lag }), 2);
        const [a, b] = p.bots;
        p.idle(1500);
        p.t.game.world.set(a.e, { parent: null, pp: 0, x: 3 });
        p.t.game.world.set(b.e, { parent: null, pp: 0, x: 3, y: 22.4 });
        p.idle(1200);
        b.move(1);
        p.idle(later);
        a.move(1);
        p.idle(walk);
        b.move(0);
        p.idle(wait);
        b.move(-1);
        const x = () => p.t.client(b.sid).world.mine!.x;
        const from = x();
        for (let ms = 0; ms < 1300; ms += 16) {
          p.frame();
          most = Math.max(most, x() - from);
        }
      }
      assert.ok(most < 5, `carried ${most.toFixed(1)} tiles the wrong way`);
    });
  }

  for (const [n, lag, most] of [[2, 0, 900], [4, 0, 900], [4, 150, 1600], [6, 100, 2200]] as const) {
    it(`${n} lean on a wall side by side, whoever hopped on the way, at ${lag} ms`, () => {
      const over: string[] = [];
      for (let seed = 1; seed <= 12; seed++) {
        const L = flat("wall");
        L.block(40, 10, 2, 14);
        const p = lab(n, L.L, { lag, jitter: lag / 6 });
        for (const b of p.bots) p.t.game.world.set(b.e, { parent: null, pp: 0, x: 30 - b.i * 1.6, y: 24 });
        p.idle(300 + lag);
        const hop = p.bots.map((_, i) => ((seed * 7919 + i * 4001) % 1800));
        let since = -1;
        let longest = 0;
        for (let ms = 0; ms < 5000; ms += 16) {
          for (const [i, b] of p.bots.entries()) {
            b.move(1);
            b.press(ms > hop[i] && ms < hop[i] + 260);
          }
          p.frame();
          const inside = p.bots.some((a, i) => p.bots.some((b, j) => j < i && Math.abs(a.y - b.y) < 0.3 && Math.abs(a.x - b.x) < DOG_W - 0.45));
          if (!inside) since = -1;
          else if (since < 0) since = ms;
          if (inside) longest = Math.max(longest, ms - since);
        }
        if (longest > most) over.push(`${longest} ms: ${p.bots.map((b) => `${b.x.toFixed(2)},${b.y.toFixed(1)}`).join(" ")}`);
      }
      assert.deepEqual(over, []);
    });
  }

  const covered = (p: Pack) => {
    let most = 0;
    for (const [i, a] of p.bots.entries()) {
      for (const b of p.bots.slice(0, i)) if (a.e.rs === b.e.rs && Math.abs(a.y - b.y) < 0.7) most = Math.max(most, DOG_W - Math.abs(a.x - b.x));
    }
    return most;
  };

  for (const lag of [0, 100]) {
    it(`come back from a restart next to each other while everyone holds right, at ${lag} ms`, () => {
      for (const n of [2, 4]) {
        const p = lab(n, flat().L, { lag, jitter: lag / 6 });
        const { world } = p.t.game;
        for (const b of p.bots) b.move(1);
        p.idle(1200);
        assert.ok(world.data);
        world.data = { ...world.data, run: world.data.run + 1, at: world.tick + 90, was: world.data.at };
        let most = 0;
        for (let ms = 0; ms < 5000; ms += 16) {
          p.frame();
          most = Math.max(most, covered(p));
        }
        assert.ok(p.bots.every((b) => b.e.rs === world.data?.run && b.x > 15), "everyone came back and walked on");
        assert.ok(most < 0.4, `${n} dogs covered ${most.toFixed(2)}`);
      }
    });
  }

  it("stay next to each other in the wind", () => {
    for (const lag of [0, 140]) {
      const p = lab(4, flat().wind(5, 0, 50, 24, 9, 0, 2, 1).L, { lag, jitter: lag / 6 });
      let most = 0;
      for (const b of p.bots) p.t.game.world.set(b.e, { parent: null, pp: 0, x: 12 + b.i * 1.7, y: 24 });
      for (let ms = 0; ms < 6000; ms += 16) {
        for (const b of p.bots) b.move(ms % 2400 < 1500 ? 1 : 0);
        p.frame();
        most = Math.max(most, covered(p));
      }
      assert.ok(most < 0.65, `covered ${most.toFixed(2)} at ${lag} ms`);
    }
  });

  for (const [lag, share, longest] of [[0, 2, 1300], [60, 3.5, 1000]] as const) {
    it(`rarely cover each other when everyone hops around, at ${lag} ms`, () => {
      const n = 4;
      const since = new Map<number, number>();
      let total = 0;
      let inside = 0;
      let worst = 0;
      for (let seed = 1; seed <= 8; seed++) {
        let r = seed * 7919;
        const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
        const p = lab(n, flat().L, { lag, jitter: lag / 7 });
        for (const b of p.bots) p.t.game.world.set(b.e, { parent: null, pp: 0, x: 20 + b.i * 2.2, y: 24 });
        p.idle(300 + lag);
        const plan = p.bots.map(() => ({ dir: 1, turn: 0, hop: 0 }));
        since.clear();
        for (let ms = 0; ms < 7000; ms += 16) {
          for (const [i, b] of p.bots.entries()) {
            const s = plan[i];
            s.turn -= 16;
            s.hop -= 16;
            if (s.turn <= 0) {
              s.dir = [1, 1, -1, -1, 0][Math.floor(rnd() * 5)];
              s.turn = 300 + rnd() * 1500;
            }
            if (b.x > 32) s.dir = -1;
            if (b.x < 16) s.dir = 1;
            if (s.hop < -200 && rnd() < 0.012) s.hop = 60 + rnd() * 340;
            b.move(s.dir);
            b.press(s.hop > 0);
          }
          p.frame();
          const at = p.bots.map((b) => ({ x: b.x, y: b.y }));
          for (let i = 0; i < n; i++) {
            for (let j = 0; j < i; j++) {
              total++;
              if (Math.abs(at[i].y - at[j].y) < 0.7 && Math.abs(at[i].x - at[j].x) < 0.9) {
                inside++;
                if (!since.has(i * n + j)) since.set(i * n + j, ms);
                worst = Math.max(worst, ms - since.get(i * n + j)!);
              } else since.delete(i * n + j);
            }
          }
        }
      }
      assert.ok((inside / total) * 100 < share, `${((inside / total) * 100).toFixed(2)}% of the time`);
      assert.ok(worst < longest, `${worst} ms`);
    });
  }

  it("slide apart in a tight row at the edge of a pit, and nobody falls in", () => {
    const pit = () => level("pit", 60, 34).ground(0, 22, 24).ground(22, 34, 30).ground(34, 60, 24).spawn(1, 24).key(50, 24).door(55, 24).L;
    for (const xs of [[21.98, 21.44, 19.94, 18.45], [18.45, 19.94, 21.44, 21.98], [21.9, 21.9, 21.9], [20.4, 21.9, 20.6, 19.1]]) {
      const p = lab(xs.length, pit());
      for (const [i, b] of p.bots.entries()) p.t.game.world.set(b.e, { parent: null, pp: 0, x: xs[i], y: 24, vx: 0, vy: 0 });
      p.idle(4000);
      const at = p.bots.map((b) => b.x).sort((a, b) => a - b);
      for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] > DOG_W - 0.12, `from ${xs.join(", ")} to ${at.map((x) => x.toFixed(2)).join(", ")}`);
      assert.ok(p.bots.every((b) => Math.abs(b.y - 24) < 0.01), "nobody fell");
    }
  });

  for (const lag of [0, 300]) {
    it(`come apart where they are when nobody presses a key, at ${lag} ms`, () => {
      for (let seed = 1; seed <= 16; seed++) {
        const n = 6;
        let r = seed * 7919;
        const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
        const p = lab(n, flat("s", 90).L, { lag, jitter: lag / 7 });
        const dirs = p.bots.map(() => (rnd() < 0.5 ? 1 : -1));
        for (const b of p.bots) p.t.game.world.set(b.e, { parent: null, pp: 0, x: 45 + (rnd() - 0.5) * n, y: 24, vx: 0, vy: 0 });
        p.idle(300 + lag);
        for (const [i, b] of p.bots.entries()) b.move(dirs[i]);
        p.idle(150 + rnd() * 200);
        for (const b of p.bots) b.move(0);
        p.idle(lag + 200);
        const middle = () => p.bots.reduce((sum, b) => sum + b.x, 0) / n;
        const from = middle();
        p.idle(4000);
        assert.ok(Math.abs(middle() - from) < 1, `the pack slid ${Math.abs(middle() - from).toFixed(1)} tiles, seed ${seed}`);
      }
    });
  }

  it("do not drag a friend along who turned around in front of them, at 200 ms", () => {
    const over: string[] = [];
    for (const k of [74, 84, 86, 92, 212]) {
      const p = lab(2, flat("h", 200).L, { lag: 200, jitter: 40 });
      const [left, right] = p.bots;
      p.t.game.world.set(right.e, { parent: null, pp: 0, vx: 0, vy: 0, x: 100, y: 24 });
      p.t.game.world.set(left.e, { parent: null, pp: 0, vx: 0, vy: 0, x: 101.5 + (k % 5) * 0.3, y: 24 });
      p.idle(900 + k * 23);
      const turn = 200 + (k % 14) * 30;
      let far = 0;
      for (let ms = 0; ms < turn + 4000; ms += 16) {
        right.move(1);
        left.move(ms < turn ? 1 : -1);
        p.frame();
        if (ms > turn + 960) far = Math.max(far, right.x);
      }
      if (far - right.x > 3) over.push(`run ${k}: ${(far - right.x).toFixed(1)} tiles`);
    }
    assert.deepEqual(over, []);
  });

  it("slide apart when they end up inside each other", () => {
    const p = lab(4, flat().L);
    const { t } = p;
    for (const b of p.bots) t.game.world.set(b.e, { parent: null, x: 10, y: 24 });
    p.idle(2500);
    const xs = p.bots.map((b) => b.x).sort((a, b) => a - b);
    for (let i = 1; i < 4; i++) assert.ok(xs[i] - xs[i - 1] > DOG_W - 0.1, `dogs at ${xs.map((x) => x.toFixed(2)).join(", ")}`);
  });

  for (const [lag, jitter] of LAGS) {
    it(`never sit inside each other for long on any screen at ${lag} ms`, () => {
      const n = 4;
      const p = lab(n, flat().L, { lag, jitter });
      const { t } = p;
      const before = fixes(t, p);
      const stuck = new Map<string, number>();
      const crossed = new Set<string>();
      let worst = 0;
      p.frames.push(() => {
        for (const b of p.bots) {
          const { mine } = t.client(b.sid).world;
          const under = mine?.parent ? t.game.world.get(mine.parent) : null;
          if (under?.kind === "dog" && under.parent === mine!.id) crossed.add(b.sid);
          const dogs = t.client(b.sid).world.entities.filter((e) => e.kind === "dog");
          for (const a of dogs) {
            for (const z of dogs) {
              if (a.id >= z.id) continue;
              const key = `${b.sid}:${a.id}:${z.id}`;
              const deep = Math.abs(a.x - z.x) < DOG_W - 0.5 && Math.abs(a.y - z.y) < DOG_H - 0.5;
              stuck.set(key, deep ? (stuck.get(key) ?? 0) + 16 : 0);
              worst = Math.max(worst, stuck.get(key) ?? 0);
            }
          }
        }
      });
      p.each(function* (b) {
        for (let k = 0; k < 6; k++) {
          b.move((k + b.i) % 2 ? 1 : -1);
          yield* b.pause(420 + b.i * 60);
          if (k % 3 === b.i % 3) yield* b.jump(200);
        }
        b.move(0);
        yield* b.pause(1500);
      });
      const fixed = fixes(t, p).flatMap((v, i) => (v > before[i] ? [p.bots[i].sid] : []));
      assert.deepEqual(fixed.filter((sid) => !crossed.has(sid)), [], "only a dog on a friend who stands on it is corrected");
      assert.ok(worst < 700 + lag, `two dogs overlapped for ${worst} ms`);
    });
  }
});

const snow = (): Level => level("snow", 160, 34).ground(0, 160, 24).spawn(1, 24).key(150, 24).door(155, 24).L;

function cubes(p: Pack, cold: number) {
  const out = { gap: 0, over: 0, frames: 0, shown: new Set<string>() };
  const cube = p.bots[cold].e.id;
  p.frames.push(() => {
    for (const b of p.bots) {
      const seen = p.t.client(b.sid).world.entities.filter((e) => e.kind === "dog");
      const ice = seen.find((e) => e.id === cube)!;
      const line = seen.filter((d) => d.parent === cube && Number(d.fields.lt) > 0).sort((a, z) => z.x - a.x);
      if (line.length < p.n - 1) continue;
      out.frames++;
      out.shown.add(b.sid);
      let edge = ice.x - DOG_W / 2;
      for (const d of line) {
        const gap = edge - (d.x + DOG_W / 2);
        out.gap = Math.max(out.gap, gap);
        out.over = Math.max(out.over, -gap);
        edge = d.x - DOG_W / 2;
      }
    }
  });
  return out;
}

function shove(n: number, setup: { lag: number; jitter: number; early?: number }) {
  const p = lab(n, snow(), setup);
  const { world } = p.t.game;
  for (const [i, b] of p.bots.entries()) world.set(b.e, { parent: null, pp: 0, x: i ? 30 - i * 1.6 : 32, y: 24, vx: 0, vy: 0, fz: i ? 0 : 5 });
  p.idle(500 + setup.lag * 2);
  const before = fixes(p.t, p);
  for (const b of p.bots.slice(1)) b.move(1);
  p.play(p.bots[1].wait(() => p.bots.slice(1).every((b) => b.e.lt), 8000, "the whole line"));
  p.idle(400 + setup.lag * 2);
  const seen = cubes(p, 0);
  const x = p.bots[0].x;
  p.idle(2000);
  const label = JSON.stringify(setup);
  assert.ok(p.bots[0].x > x + 5, `${label} moved ${p.bots[0].x - x}`);
  assert.equal(seen.shown.size, n, `${label} every screen saw the whole line push`);
  assert.ok(seen.gap < 0.08 && seen.over < 0.08, `${label} gap ${seen.gap.toFixed(3)}, overlap ${seen.over.toFixed(3)}`);
  assert.deepEqual(fixes(p.t, p), before, `${label} nobody was corrected`);
  for (const b of p.bots.slice(1)) b.move(0);
  p.idle(2500 + setup.lag * 2);
  assert.equal(p.bots[0].e.fz, 5);
  const xs = p.bots.map((b) => b.x).sort((a, z) => a - z);
  for (let i = 1; i < n; i++) assert.ok(xs[i] - xs[i - 1] > DOG_W - 0.05, `${label} overlap ${(DOG_W - xs[i] + xs[i - 1]).toFixed(2)}`);
  assert.equal(p.deaths, 0);
}

describe("pushing a frozen friend", () => {
  for (const [lag, jitter] of [[0, 0], [100, 30], [300, 40]] as const) {
    for (const n of [2, 4, 8]) it(`${n - 1} push nose to tail on every screen at ${lag} ms`, () => shove(n, { lag, jitter }));
  }

  for (const lag of [0, 150, 300]) {
    it(`works from every moment a level can start at, ${lag} ms`, () => {
      for (let early = 1; early <= 20; early++) shove(3, { lag, jitter: lag / 6, early });
    });
  }

  it("lets the pushers go where they stand when the cube bursts", () => {
    for (const lag of [0, 150, 300]) for (let early = 0; early <= 20; early += 4) {
      const p = lab(3, snow(), { lag, jitter: lag / 6, early });
      const [a, b, c] = p.bots;
      for (const [i, d] of p.bots.entries()) p.t.game.world.set(d.e, { parent: null, pp: 0, x: 32 - i * 1.6, y: 24, vx: 0, vy: 0, fz: i ? 0 : 5 });
      p.idle(500 + lag * 2);
      b.move(1);
      c.move(1);
      p.idle(1500 + lag);
      let high = 24;
      p.frames.push(() => { for (const d of [b, c]) high = Math.min(high, p.t.client(d.sid).world.mine!.y); });
      a.move(1);
      for (let i = 0; i < 5; i++) p.play(a.jump(48));
      p.idle(1200 + lag * 2);
      assert.equal(a.e.fz, 0);
      assert.ok(high > 23, `${lag} ms, ${early} early: a pusher flew to ${high}`);
      assert.equal(p.deaths, 0);
      assert.equal(b.e.lt, 0);
    }
  });
});
