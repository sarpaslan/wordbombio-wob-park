import { DOG_H, level } from "./kit.js";
import { SONGS } from "./songs.js";
import { beatAt, beatX, move, RUN } from "../sim/runner.js";

const FINE = 48;
const SLAM_HIGH = 7;

export function score(id, name, { w, h, zero }) {
  const song = SONGS[id];
  const kit = level(name, w, h);
  const { L } = kit;
  const at = (b) => Math.round(beatX(b));
  const top = (up) => zero - up;
  const way = [];
  const blocks = new Set();
  const looks = {};
  const kindOf = (piece) => (looks[piece] ? { kind: looks[piece] } : null);
  Object.assign(L, { song: id, way });

  const s = {
    L, kit, at, top,
    look(kinds) {
      Object.assign(looks, kinds);
      return s;
    },
    ride(kind, b, len, up0, up1, high = 0, more = null) {
      L.rides.push({ b, len, kind, y0: top(up0), y1: top(up1), high: Array.isArray(high) ? high.map(top) : high, pose: "sit", ...more });
      return s;
    },
    mirror(b0, b1, up, kind, [a0, a1], [c0, c1], len = 2) {
      const y = top(up);
      for (const [b, from, to] of [[b0, a0, a1], [b1, c0, c1]]) {
        L.rides.push({ b: b - len / 2, len, kind, y0: top(from), y1: top(to), high: 0, pose: "roll", tip: { b, y: y + DOG_H / 2 } });
      }
      L.mirrors.push({ b0, b1, x0: beatX(b0), x1: beatX(b1), y });
      return s;
    },
    train(...cuts) {
      cuts.forEach(([b, up, kind], i) => {
        const next = cuts[i + 1];
        if (up === null || !next) return;
        const x = at(b);
        const end = at(next[0]) - (next[1] === null ? 0 : 1);
        L.solids.push({ x, y: top(up), w: end - x, h: up, ground: 1 });
        L.cars.push({ x, y: top(up), w: end - x, kind });
      });
      return s;
    },
    land(...cuts) {
      cuts.forEach(([b, up], i) => {
        const next = cuts[i + 1];
        if (up === null || !next) return;
        kit.ground(at(b), at(next[0]), top(up));
      });
      return s;
    },
    rack(b0, b1, up) {
      kit.plank(at(b0), top(up), at(b1) - at(b0));
      return s;
    },
    drum(b, up, len = 1, rise = 0, dw = len > 1 ? 3 : 2) {
      const g = len > 1 ? RUN.GRAVITY : RUN.HOP;
      const v = rise / len + (g * len) / 2;
      L.drums.push({ b, x: beatX(b) - dw / 2, y: top(up), w: dw, up: (v * v) / (2 * g), len, rise, ...kindOf("drum") });
      return s;
    },
    steps(kind, b0, ups, gap = 0.5, sw = 1) {
      ups.forEach((up, i) => {
        const b = b0 + i * gap;
        const n = song.lead.find((q) => q[0] === b);
        const under = n || song.lead.reduce((a, q) => (Math.abs(q[0] - b) < Math.abs(a[0] - b) ? q : a));
        L.steps.push({ b, x: beatX(b) - sw / 2, y: top(up), w: sw, kind, midi: under[2] });
      });
      return s;
    },
    block(up, ...beats) {
      for (const at of beats) {
        const n = song.lead.find((q) => Math.abs(q[0] - at) < 0.02);
        if (!n) continue;
        const b = n[0];
        blocks.add(b);
        L.tiles.push({ b, x: beatX(b) - 1, y: top(up) - 5, ch: "", midi: n[2], len: n[1], i: 0 });
        way.push([b - 0.19, 0.12]);
      }
      return s;
    },
    burst(b, up, kind, bh = 3, bw = 2) {
      L.bursts.push({ b, x: beatX(b) + 0.75, y: top(up) - bh, w: bw, h: bh, kind });
      return s;
    },
    slam(up, ...beats) {
      for (const b of beats) L.slams.push({ x: at(b) + 3, y: top(up) - 3 - SLAM_HIGH, w: 3, h: 3, drop: SLAM_HIGH, beats: [b], hold: 0.25, ...kindOf("slam") });
      return s;
    },
    span(b, b0, b1, up) {
      L.slams.push({ x: at(b0), y: top(up) - SLAM_HIGH, w: at(b1) - at(b0), h: 3, drop: SLAM_HIGH, beats: [b], hold: b1 - b + 0.6, ...kindOf("span") });
      return s;
    },
    pillar(b, b1, up) {
      const x = beatX(b) - 0.75;
      const last = L.solids.find((q) => q.ground && q.x + q.w <= x && q.x + q.w > x - 1);
      kit.ground(last ? last.x + last.w : x, beatX(b1) - 0.75, top(up));
      return s;
    },
    pipe(b, b1, up, rise = 3) {
      L.pipes.push({ x: beatX(b) - 0.75, y: top(up) + rise, w: (b1 - b) * RUN.V, h: up - rise, up: rise, beats: [b - 0.5], hold: b1 - b + 1.25, ...kindOf("pipe") });
      return s;
    },
    shove(b0, b1, up, ch = 3, cw = 3) {
      const x = beatX(b0) + 0.75;
      L.shoves.push({ b0, b1, x, y: top(up) - ch, w: cw, h: ch, ...kindOf("shove") });
      return beatX(b1) + 0.75;
    },
    decor(...list) {
      for (const [b, up, kind] of list) kit.deco(kind, beatX(b), top(up));
      return s;
    },
    leap(...list) {
      for (const [b, hold] of list) way.push([b, hold]);
      return s;
    },
    finish(letters, out, deck) {
      way.sort((a, b) => a[0] - b[0]);
      L.rides.sort((a, b) => a.b - b.b);
      L.tiles.sort((a, b) => a.b - b.b);
      L.tiles.forEach((t, i) => {
        t.ch = letters[i % letters.length];
      });
      L.out = out;
      kit.door(beatX(out) - 1, top(deck));
      const lead = song.lead.filter((n) => !blocks.has(n[0]));
      const start = beatAt(L, 0);
      const me = { y: L.spawn.y, vy: 0, gr: 1, co: 0, bu: 0, bo: 0, bg: 0, ni: 0 };
      const line = [];
      const notes = [];
      let k = 0;
      let next = 0;
      for (let q = Math.floor(start * FINE) + 1; q <= out * FINE; q++) {
        const beat = q / FINE;
        while (k < way.length && way[k][0] + way[k][1] <= beat) k++;
        const held = k < way.length && way[k][0] <= beat;
        const press = held && way[k][0] > beat - 1 / FINE;
        move(me, held, press, L, beat, 1 / FINE);
        if (q % (FINE / 8) === 0 && q >= 0) line.push(me.y - DOG_H / 2);
        while (next < lead.length && lead[next][0] <= beat) {
          const [b, len, midi] = lead[next++];
          notes.push({ b, x: beatX(b), y: Math.round((me.y - DOG_H / 2) * 8) / 8, len, midi, i: 0 });
        }
      }
      let i = 0;
      for (const n of [...notes, ...L.tiles].sort((a, b) => a.b - b.b)) n.i = i++;
      L.notes = notes;
      L.line = line;
      return L;
    },
  };
  return s;
}
