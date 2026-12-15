import { levelOf, spawnSpot } from "./client/world.js";

export default (world, wb) => {
  const lv = Number(new URLSearchParams(location.search).get("lv") || 0);
  world.data = { lv, n: 1 };
  const L = levelOf(world.data);
  L.crates.forEach((c, i) => world.spawn("crate", { i, x: c.x, y: c.y + c.h }));
  L.movers.forEach((_, i) => world.spawn("lift", { i }));
  L.treats.forEach((_, i) => world.spawn("treat", { i }));
  L.ghosts.forEach((g, i) => world.spawn("ghost", { i, x: g.x, y: g.y }));
  world.spawn("key", { x: L.key.x, y: L.key.y });
  world.spawn("door", { op: 0 });
  const at = spawnSpot(L, 0);
  world.spawn("dog", { owner: wb.me.sid, c: 0, x: at.x, y: at.y });
};
