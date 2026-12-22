import { dress, levelOf, spawnSpot } from "./client/world.js";

export default (world, wb) => {
  const lv = Number(new URLSearchParams(location.search).get("lv") || 0);
  const n = Math.max(1, Math.min(8, wb.players.length));
  world.data = { lv, n, run: 0, at: world.tick, was: world.tick };
  const L = levelOf(world.data);
  dress(L, (kind, init) => world.spawn(kind, init));
  wb.players.slice(0, 8).forEach((p, i) => {
    const at = spawnSpot(L, i);
    world.spawn("dog", { owner: p.sid, c: i, s: i, x: at.x, y: at.y, rs: 0 });
  });
};
