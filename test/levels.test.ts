import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildLevel, CHAPTERS, DOG_H, DOG_W, LEVEL_COUNT, placeOf, startOf, type Level, type Rect } from "../client/levels.js";
import def, { dress } from "../client/world.js";
import { decoProblems } from "./deco.js";

const every = (check: (L: Level, n: number, at: string) => void) => {
  for (let lv = 0; lv < LEVEL_COUNT; lv++) {
    for (let n = 1; n <= 8; n++) {
      const L = buildLevel(lv, n);
      check(L, n, `${L.stage} ${L.name} for ${n}`);
    }
  }
};

const ORDER = ["meadow", "parade", "pier", "shanty", "vines", "temple", "night", "express", "peaks", "drill", "fair", "circus", "works", "clock", "stars", "finale"];

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w - 0.01 && a.x + a.w > b.x + 0.01 && a.y < b.y + b.h - 0.01 && a.y + a.h > b.y + 0.01;

describe("levels", () => {
  it("come in worlds of five with a song after each", () => {
    const ids = CHAPTERS.map((c) => c.id);
    assert.deepEqual(ids, ORDER.filter((id) => ids.includes(id)));
    assert.ok(CHAPTERS.every((c) => c.levels.length === (c.bonus ? 1 : 5)));
    assert.deepEqual(CHAPTERS.map((c) => Boolean(c.bonus)), ids.map((id) => ORDER.indexOf(id) % 2 === 1));
    assert.equal(new Set(CHAPTERS.map((c) => c.theme)).size, CHAPTERS.length);
    assert.equal(buildLevel(startOf("express"), 4).stage, "BONUS");
    assert.equal(buildLevel(startOf("pier"), 4).stage, "2-1");
    for (let lv = 0; lv < LEVEL_COUNT; lv++) assert.equal(Boolean(buildLevel(lv, 4).song), Boolean(CHAPTERS[placeOf(lv).chapter].bonus));
    assert.equal(new Set(Array.from({ length: LEVEL_COUNT }, (_, lv) => buildLevel(lv, 4).name)).size, LEVEL_COUNT, "every name is its own");
  });

  it("have a spawn, a key and a door inside the level", () => {
    every((L, _, at) => {
      assert.ok(L.spawn && (L.key || L.song) && L.door, `${at} misses something`);
      assert.ok(L.w <= (L.song ? 1000 : 240) && L.h <= 60, `${at} is ${L.w} x ${L.h}`);
      assert.ok(L.door.x >= 0 && L.door.x + L.door.w <= L.w && (!L.key || (L.key.x >= 0 && L.key.x + 1 <= L.w)), `${at} keeps the key and door inside`);
      const { door } = L;
      assert.ok(L.solids.some((s) => Math.abs(s.y - (door.y + door.h)) < 0.01 && s.x <= door.x && s.x + s.w >= door.x + door.w), `${at} stands its door on the ground`);
    });
  });

  it("never ask for more dogs than there are", () => {
    every((L, n, at) => {
      for (const c of L.crates) assert.ok(c.weight >= 1 && c.weight <= n, `${at} crate weight ${c.weight}`);
      const light = L.crates.filter((c) => c.weight <= n).length;
      for (const p of L.plates) {
        assert.ok(L.gates[p.gate], `${at} plate opens gate ${p.gate}`);
        assert.ok(p.need <= n + light, `${at} plate needs ${p.need}`);
      }
      const opens = [L.plates, L.words, L.bones, L.totems, L.skips].flatMap((list) => list.map((q) => q.gate));
      for (const [g] of L.gates.entries()) assert.ok(opens.includes(g), `${at} gate ${g} never opens`);
      for (const g of opens) assert.ok(g === -1 || L.gates[g], `${at} opens gate ${g}`);
      for (const b of L.barrels) assert.ok(b.need <= n, `${at} barrel waits for ${b.need}`);
      for (const t of L.totems) {
        assert.ok(t.order.length <= 4 && t.order.every((s) => s < n), `${at} totem wants ${t.order.join(", ")}`);
        assert.equal(new Set(t.order).size, t.order.length, `${at} totem asks for one dog twice`);
      }
      for (const w of L.words) assert.ok(w.text.length === w.blocks.length && w.text === w.text.toUpperCase() && w.text.length <= 7, `${at} word ${w.text}`);
      for (const p of L.portals) assert.ok(L.portals[p.to] && L.portals[L.portals[p.to].to] === p, `${at} portal pairs`);
      if (L.walls.length) assert.ok(L.bombs.length || L.snack || L.curtains.some((c) => c.size === 1), `${at} walls need a bomb or a giant`);
      if (L.rope && n === 1) assert.ok(L.posts.length, `${at} ties a lone dog to nothing`);
    });
  });

  it("stand crates, plates, springs and bombs on something", () => {
    every((L, _, at) => {
      const floor = (x: number, w: number, y: number) =>
        L.solids.filter((s) => Math.abs(s.y - y) < 0.01).reduce((sum, s) => sum + Math.max(0, Math.min(x + w, s.x + s.w) - Math.max(x, s.x)), 0) >= w - 0.01 ||
        L.crates.some((c) => Math.abs(c.y - y) < 0.01 && c.x <= x + 0.01 && c.x + c.w >= x + w - 0.01);
      for (const c of L.crates) assert.ok(floor(c.x, c.w, c.y + c.h), `${at} crate at ${c.x}`);
      for (const p of [...L.plates, ...L.springs]) assert.ok(floor(p.x, p.w, p.y + p.h), `${at} plate or spring at ${p.x}`);
      for (const b of L.bombs) assert.ok(floor(b.x - 0.5, 1, b.y), `${at} bomb at ${b.x}`);
      for (const t of L.totems) assert.ok(floor(t.x - 1.5, 3, t.y), `${at} totem at ${t.x}`);
      for (const p of L.posts) assert.ok(floor(p.x - 0.4, 0.8, p.y), `${at} post at ${p.x}`);
      for (const c of L.curtains) assert.ok(floor(c.x - 0.75, 1.5, c.y + c.h), `${at} curtain at ${c.x}`);
      for (const s of L.skips) assert.ok(floor(s.x0, s.x1 - s.x0, s.y) && s.x1 - s.x0 >= 6, `${at} skipping rope at ${s.x0}`);
      for (const s of L.idols) assert.ok(floor(s.back - 0.75, 1.5, s.y), `${at} stone face sends back to ${s.back}`);
      if (L.snack) assert.ok(floor(L.snack.x - 1, 2, L.snack.y), `${at} snack`);
      for (const b of [...L.bones, ...L.vines, ...L.barrels, ...L.vents]) assert.ok(b.x > 0 && b.x < L.w && b.y > 0 && b.y < L.h, `${at} keeps the thing at ${b.x}, ${b.y} inside`);
      for (const c of L.crates) for (const s of L.solids) if (s.flip === undefined && s.team === undefined) assert.ok(!overlap(c, s), `${at} crate at ${c.x} is stuck in a wall`);
    });
  });

  it("sit every tree, bush, fence, lamp and sign on solid ground", () => {
    every((L, _, at) => assert.deepEqual(decoProblems(L), [], at));
  });

  it("start every dog on solid ground, clear of everything and each other", () => {
    every((L, n, at) => {
      const spots = L.spots.slice(0, L.song ? 1 : n);
      for (const [i, s] of spots.entries()) {
        const body = { x: s.x - DOG_W / 2, y: s.y - DOG_H, w: DOG_W, h: DOG_H };
        const where = `${at} slot ${i}`;
        for (const list of [L.solids, L.gates, L.traps, L.crates, L.spikes, L.walls]) assert.ok(!list.some((b) => overlap(body, b)), `${where} overlaps something`);
        for (let j = 0; j < i; j++) assert.ok(Math.abs(spots[j].x - s.x) >= DOG_W - 0.01 || Math.abs(spots[j].y - s.y) >= DOG_H, `${where} overlaps slot ${j}`);
        if (s.y !== L.spawn.y) continue;
        const held = L.solids.filter((b) => Math.abs(b.y - s.y) < 0.01).reduce((sum, b) => sum + Math.max(0, Math.min(body.x + body.w, b.x + b.w) - Math.max(body.x, b.x)), 0);
        assert.ok(held >= DOG_W - 0.01, `${where} is not fully on the ground`);
      }
    });
  });

  it("fit the world the SDK can carry", () => {
    every((L, n, at) => {
      let count = n;
      dress(L, (kind, init) => {
        assert.ok(def.kinds[kind], `${at} spawns a ${kind}`);
        for (const v of Object.values(init)) assert.ok(Math.abs(v) < 250, `${at} ${kind} at ${v}`);
        count++;
      });
      assert.ok(count < 90, `${at} has ${count} entities`);
    });
  });
});
