const cache = new WeakMap();
const STEP = 1;
const DEEP = 5;
const DEEPEST = 16;

const over = (list, x, y0, y1) => list.some((q) => x > q.x && x < q.x + q.w && q.y < y1 + 0.1 && q.y + q.h > y0);

function solid(s) {
  return s.team === undefined && s.flip === undefined && !s.pillar && !s.pedestal;
}

export function dropsOf(L) {
  const known = cache.get(L);
  if (known) return known;
  const floors = L.solids.filter(solid);
  const out = [];
  for (const s of floors) {
    for (const dir of [-1, 1]) {
      const edge = dir < 0 ? s.x : s.x + s.w;
      const x = edge + dir * 1.2;
      if (x < 0.75 || x > L.w - 0.75) continue;
      if (floors.some((q) => q !== s && x > q.x && x < q.x + q.w && q.y < s.y + STEP && q.y + q.h > s.y - 1.5)) continue;
      let y = Infinity;
      for (const q of floors) if (x > q.x && x < q.x + q.w && q.y > s.y) y = Math.min(y, q.y);
      if (y - s.y < DEEP || y - s.y > DEEPEST) continue;
      if (over(L.water, x, s.y, y) || over(L.spikes, x, s.y, y)) continue;
      out.push({ x: edge, y: s.y, to: y });
    }
  }
  cache.set(L, out);
  return out;
}
