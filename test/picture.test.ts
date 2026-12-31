import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { lab, level, noErrors, type Bot, type Moves, type Pack } from "./play.js";

afterEach(noErrors);

interface Drawn {
  owner: string | null;
  x: number;
  y: number;
  e: { x: number; y: number };
  f: Record<string, number>;
  jumped: boolean;
}

interface Picture {
  P: { dogs: (Drawn | null)[] };
  attach(world: unknown): void;
  compose(dt: number, now: number): void;
}

let copies = 0;

async function screens(p: Pack): Promise<Picture[]> {
  return Promise.all(
    p.bots.map(async (b) => {
      const page = (await import(new URL(`../client/picture.js?screen=${copies++}`, import.meta.url).href)) as Picture;
      page.attach(p.t.client(b.sid).world);
      return page;
    }),
  );
}

function* mash(b: Bot, seed: number): Moves {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (;;) {
    const r = rnd();
    b.move(r < 0.25 ? -1 : r < 0.75 ? 1 : 0);
    b.press(rnd() < 0.4);
    yield* b.pause(120 + rnd() * 260);
  }
}

function film(p: Pack, pages: Picture[]) {
  const last = new Map<string, { x: number; y: number; life: string }>();
  const seen = { worst: 0, about: "", ms: 0 };
  p.frames.push(() => {
    seen.ms += 16;
    pages.forEach((page, i) => {
      page.compose(16, seen.ms);
      for (const r of page.P.dogs) {
        if (!r) continue;
        const key = `${i} ${r.owner}`;
        const was = last.get(key);
        const life = `${r.f.rs} ${r.f.dd}`;
        last.set(key, { x: r.x, y: r.y, life });
        if (!was || was.life !== life) continue;
        const far = Math.hypot(r.x - was.x, r.y - was.y);
        if (far <= seen.worst) continue;
        seen.worst = far;
        seen.about = `${r.owner} on the screen of s${i + 1} moved ${far.toFixed(1)} tiles in one frame after ${seen.ms} ms`;
      }
    });
  });
  return seen;
}

const pit = () => level("pit", 40, 40).ground(0, 14, 24).ground(14, 22, 30).ground(22, 40, 24).plank(16, 26, 4).spawn(8, 24).key(36, 24).door(30, 24).L;

describe("the picture", () => {
  for (const [n, lag] of [[4, 300], [6, 500]] as const) {
    it(`never lets a dog leap while ${n} climb over each other at ${lag} ms`, async () => {
      const p = lab(n, pit(), { lag, jitter: lag / 6 });
      const pages = await screens(p);
      p.idle(500);
      const moves = p.bots.map((b) => mash(b, 77 + 131 * b.i));
      const seen = film(p, pages);
      while (seen.ms < 16_000) {
        for (const g of moves) g.next();
        p.frame();
      }
      assert.ok(seen.worst < 1.4, seen.about);
      for (const b of p.bots) {
        b.move(0);
        b.press(false);
      }
      p.idle(2500);
      for (const page of pages) for (const r of page.P.dogs) if (r) assert.ok(Math.hypot(r.x - r.e.x, r.y - r.e.y) < 0.05, `${r.owner} is still drawn beside its place`);
    });
  }

  for (const lag of [300, 500]) {
    it(`swings a chain of dogs on one rope without a leap at ${lag} ms`, async () => {
      const p = lab(4, level("chain", 70, 60).ground(0, 20, 14).ground(30, 70, 14).spawn(12, 14).key(66, 14).door(60, 14).rope().L, { lag, jitter: 40 });
      const [a, ...rest] = p.bots;
      p.bots.forEach((b, i) => p.t.game.world.set(b.e, { x: 15 + i * 1.55, y: 14, parent: null }));
      p.idle(500 + lag * 2);
      const seen = film(p, await screens(p));
      for (const b of rest.reverse()) {
        p.play(b.walk(19.4, 3000, 0.5));
        b.move(1);
        b.press(true);
        p.idle(700);
        b.move(0);
        b.press(false);
        p.idle(1200 + lag * 2);
      }
      a.move(-1);
      p.idle(7000);
      assert.equal(p.deaths, 0);
      assert.ok(seen.worst < 0.8, seen.about);
    });
  }
});
