import { TILE, frames, has, partsOf, sprite } from "../art.js";
import { TICK } from "../world.js";
import { V, blit, g } from "../view.js";
import { R, beatOf, bonk, pathY } from "../runner.js";
import * as fx from "../fx.js";

const TRACK = 330;
const SOFT = 0.89;
const A = {};
let L = null;

function track() {
  const w = A.track.width;
  const y = L.rail * TILE;
  const off = ((R.clock / TICK) * TRACK) % w;
  for (let x = Math.floor((V.camX + off) / w) * w - off; x < V.camX + V.w; x += w) blit(A.track, x, y);
}

function wheels() {
  const f = Math.floor((R.clock / TICK) * 15);
  const q = ((f % 8) + 8) % 8;
  let pair = -1;
  for (let i = 0; i < A.spin.length; i++) {
    const x = A.spin[i][0];
    const y = A.spin[i][1];
    if (x < V.camX - 40 || x > V.camX + V.w + 40) {
      pair = -1;
      continue;
    }
    if (!A.spin[i][2]) {
      blit(A.wheels[((f % 4) + 4) % 4], x - 7, y - 7);
      continue;
    }
    blit(A.drive[q], x - 13, y - 13);
    if (pair >= 0) {
      const a = (q / 8) * Math.PI * 2;
      blit(A.rod, (x + pair) / 2 - 22 + Math.cos(a) * 7, y - 4 + Math.sin(a) * 7);
    }
    pair = pair >= 0 ? -1 : x;
  }
}

function steam() {
  for (let i = 0; i < A.steam.length; i++) {
    const x = A.steam[i][0];
    const y = A.steam[i][1];
    if (x < V.camX - 80 || x > V.camX + V.w + 80) continue;
    for (let k = 0; k < 6; k++) {
      const t = (R.beat + 8 - k * 0.5) % 3;
      const id = Math.floor((R.beat + 8 - k * 0.5) / 3);
      g.globalAlpha = 0.85 - t * 0.22;
      blit(A.smoke[Math.min(3, Math.floor((t / 3) * 4))], x - 12 - t * 26, y - 12 - t * (14 + ((id * 7 + k * 5) % 5)));
    }
    g.globalAlpha = 1;
  }
}

export default {
  rush: 92,
  side: [0.14, 0.08],
  tone: (s) => (Math.floor(s.b / 4) === 17 ? SOFT : 1),
  set(level) {
    L = level;
    const parts = partsOf(L.index);
    A.wheels = frames("trainwheel", 4);
    A.drive = frames("drivewheel", 8);
    A.rod = sprite("rod");
    A.smoke = frames("smoke", 4);
    A.track = has(`track:${L.theme}`) ? sprite(`track:${L.theme}`) : null;
    A.spin = parts.wheels || [];
    A.steam = parts.smoke || [];
    A.creep = frames("big:creep", 4);
    A.shy = frames("big:shy", 2);
  },
  back() {
    if (A.track) track();
    wheels();
    steam();
  },
  hunter(t, k) {
    const base = Math.min(R.room, 56) * (0.45 + 0.3 * R.mood) - 22;
    const reach = -40 + (40 + base + (38 - base) * R.peek) * k;
    const b = beatOf((V.camX + reach + 30) / TILE);
    const hit = bonk(b);
    const back = hit < 1 ? Math.sin(hit * Math.PI) * 16 : 0;
    const x = V.camX + reach - back;
    const y = (pathY(b) - 4.4) * TILE + Math.sin(R.beat * Math.PI) * 4 + back * 0.4;
    if (hit < 0.06) fx.emit(x + 26, y - 6, 3, fx.STARS);
    const img = hit < 0.8 ? A.shy[Math.floor(R.beat * 3) & 1] : A.creep[Math.floor(R.beat * 2) & 3];
    if (hit < 0.12) g.drawImage(img, Math.round((x - 30) * V.S) - V.px, Math.round((y - 40) * V.S) - V.py, 60 * V.S, 80 * V.S);
    else blit(img, x - 38, y - 36);
  },
};
