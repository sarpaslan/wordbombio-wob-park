import { clockAt, dress, dropIn, levelOf, runX, spawnSpot } from "./client/world.js";

export default (world, wb) => {
  const asked = new URLSearchParams(location.search);
  const lv = Number(asked.get("lv") || 0);
  const n = Math.max(1, Math.min(8, Number(asked.get("n")) || wb.players.length));
  world.data = { lv, n, run: 0, at: world.tick, was: world.tick };
  const L = levelOf(world.data);
  if (L.song && asked.has("beat")) world.data = { ...world.data, at: world.tick - Math.max(0, Math.round(clockAt(L, Number(asked.get("beat"))))) };
  dress(L, (kind, init) => world.spawn(kind, init));
  const clock = world.tick - world.data.at;
  wb.players.slice(0, n).forEach((p, i) => {
    const at = spawnSpot(L, i);
    const x = i === 0 && asked.has("x") ? Number(asked.get("x")) : at.x;
    const y = i === 0 && asked.has("y") ? Number(asked.get("y")) : at.y;
    const late = clock > 0 && dropIn(L, clock, { y: 0, ticks: 0 });
    world.spawn("dog", { owner: p.sid, c: i, s: i, rs: 0, ...(late ? { x: runX(L, clock), y: late.y, bb: world.tick + late.ticks } : { x, y }) });
  });
};
