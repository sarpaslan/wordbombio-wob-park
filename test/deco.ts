import { FOOTPRINT, HANGS, STANDS, type Level } from "../client/levels.js";

export function decoProblems(L: Level): string[] {
  const out: string[] = [];
  const items = [
    ...L.deco.map((d) => ({ name: d.kind, x: d.x, y: d.y, w: FOOTPRINT[d.kind] ?? 2, h: STANDS[d.kind] ?? 2, down: HANGS[d.kind] ?? 0 })),
    ...L.signs.map((s) => ({ name: `${s.kind} sign`, x: s.x, y: s.y, w: s.kind === "dont" ? FOOTPRINT.dont : FOOTPRINT.sign, h: s.kind === "dont" ? STANDS.dont : STANDS.sign, down: 0 })),
  ];
  for (const d of items) {
    const x0 = d.x - d.w / 2;
    const x1 = d.x + d.w / 2;
    const under = L.solids.filter((s) => Math.abs((d.down ? s.y + s.h : s.y) - d.y) < 0.01 && s.x < x1 && s.x + s.w > x0);
    let covered = x0;
    for (const s of [...under].sort((a, b) => a.x - b.x)) if (s.x <= covered + 0.001) covered = Math.max(covered, s.x + s.w);
    if (covered < x1 - 0.001) out.push(`${d.name} at ${d.x} hangs off the ${d.down ? "ceiling" : "ground"} (${(x1 - covered).toFixed(2)} out)`);
    const box = { x: x0 + 0.05, y: d.down ? d.y + 0.05 : d.y - d.h, w: d.w - 0.1, h: (d.down || d.h) - 0.05 };
    const hits = (b: { x: number; y: number; w: number; h: number }) => box.x < b.x + b.w && box.x + box.w > b.x && box.y < b.y + b.h && box.y + box.h > b.y;
    if (L.solids.some(hits)) out.push(`${d.name} at ${d.x} sticks into a wall`);
    if (L.spikes.some(hits) || L.water.some(hits)) out.push(`${d.name} at ${d.x} sits in a hazard`);
  }
  return out;
}
