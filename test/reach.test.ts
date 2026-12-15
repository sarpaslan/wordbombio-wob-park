import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildLevel, DOG_H, DOG_W, LEVEL_COUNT } from "../client/levels.js";
import { solve } from "./reach.js";

describe("every level can be finished", () => {
  for (let lv = 0; lv < LEVEL_COUNT; lv++) {
    const name = buildLevel(lv, 1).name;
    it(`${buildLevel(lv, 1).stage} ${name} for 1 to 8 dogs, walking past every trap`, () => {
      for (let n = 1; n <= 8; n++) {
        const v = solve(buildLevel(lv, n), n);
        assert.ok(v.key && v.door && v.all, `${name} with ${n}: ${v.why}`);
      }
    });
  }

  it("catches a key a solo dog can't jump to", () => {
    const L = buildLevel(4, 1);
    const block = L.solids.find((s) => L.key && Math.abs(s.y - (L.key.y + 1.5)) < 0.01 && s.x < L.key.x && s.x + s.w > L.key.x);
    assert.ok(block && L.key);
    block.y -= 1.25;
    block.h += 1.25;
    L.key.y -= 1.25;
    assert.equal(solve(L, 1).key, false);
    const two = buildLevel(4, 2);
    const b2 = two.solids.find((s) => two.key && Math.abs(s.y - (two.key.y + 1.5)) < 0.01 && s.x < two.key.x && s.x + s.w > two.key.x);
    assert.ok(b2 && two.key);
    b2.y -= 1.25;
    b2.h += 1.25;
    two.key.y -= 1.25;
    assert.equal(solve(two, 2).key, true);
  });

  it("needs the team crate: no single dog jumps a crate pit", () => {
    for (const lv of [2, 5, 8, 11]) {
      for (const n of [1, 2, 4, 8]) {
        const L = buildLevel(lv, n);
        const heavy = L.crates.filter((c) => c.h >= 3);
        assert.ok(heavy.length > 0);
        L.crates = L.crates.filter((c) => c.h < 3);
        assert.equal(solve(L, 1).all, false, `${L.name} built for ${n} can be crossed by one dog without its crate`);
      }
    }
  });

  it("catches a trap that blocks the only way", () => {
    const L = buildLevel(0, 2);
    L.traps.push({ kind: "button", x: 16, y: 18, w: 1, h: 6 });
    assert.equal(solve(L, 2).key, false);
  });
});

describe("spawn spots", () => {
  it("stand every dog on solid ground, clear of walls, traps and each other", () => {
    for (let lv = 0; lv < LEVEL_COUNT; lv++) {
      for (let n = 1; n <= 8; n++) {
        const L = buildLevel(lv, n);
        const spots = L.spots.slice(0, n);
        for (const [i, s] of spots.entries()) {
          const body = { x: s.x - DOG_W / 2, y: s.y - DOG_H, w: DOG_W, h: DOG_H };
          const on = (b: { x: number; y: number; w: number; h: number }) => body.x < b.x + b.w && body.x + body.w > b.x && body.y < b.y + b.h && body.y + body.h > b.y;
          const where = `${L.name} n=${n} slot ${i}`;
          assert.ok(!L.solids.some(on) && !L.gates.some(on) && !L.traps.some(on) && !L.crates.some(on), `${where} overlaps something`);
          for (let j = 0; j < i; j++) {
            const o = spots[j];
            assert.ok(Math.abs(o.x - s.x) >= DOG_W - 0.01 || Math.abs(o.y - s.y) >= DOG_H, `${where} overlaps slot ${j}`);
          }
          if (s.y !== L.spawn.y) continue;
          const under = L.solids.filter((b) => Math.abs(b.y - s.y) < 0.01 && body.x < b.x + b.w && body.x + body.w > b.x);
          const held = under.reduce((sum, b) => sum + Math.min(body.x + body.w, b.x + b.w) - Math.max(body.x, b.x), 0);
          assert.ok(held >= DOG_W - 0.01, `${where} is not fully on the ground`);
          assert.ok(!L.water.some((w) => s.x > w.x && s.x < w.x + w.w) && !L.spikes.some(on), `${where} is in a hazard`);
        }
      }
    }
  });
});
