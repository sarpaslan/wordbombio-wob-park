import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOG_H, DOG_W, level, type Level } from "../client/levels.js";
import { flat, lab, noErrors, Pack, type Game, where } from "./play.js";

afterEach(noErrors);

const LAGS = [[100, 30], [300, 40]] as const;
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
    for (const n of [2, 8]) {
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
        const tail = p.bots.filter((b) => b.e.lt).map((b) => where(t, b.e).x).sort((a, z) => z - a);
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
});

describe("dogs and dogs", () => {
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

  for (const lag of [0, 300]) {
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

  for (const [n, lag, most] of [[4, 150, 1600]] as const) {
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
  for (const [lag, jitter] of [[300, 40]] as const) {
    for (const n of [2, 8]) it(`${n - 1} push nose to tail on every screen at ${lag} ms`, () => shove(n, { lag, jitter }));
  }
});
