import { TILE, frames } from "../art.js";
import { V, blit, shake } from "../view.js";
import { R, beatOf, bonk, passed, pathY } from "../runner.js";
import { hum, sfx } from "../sound.js";
import * as fx from "../fx.js";

const FACE = 100;
const AWAY = -24;
const A = {};
let L = null;

export default {
  side: [0.14, 0.2],
  up: 3.7,
  set(level) {
    L = level;
    A.drill = frames("drill", 4);
    A.rocks = frames("burstbit:rock", 4);
  },
  hunter(t, k) {
    const { room } = R;
    if (R.beat < L.hunter.to) hum("rumble", 0.2 + R.mood * 0.3);
    const base = V.portrait ? AWAY : room * (0.76 + 0.12 * R.mood);
    const reach = base + (FACE - base) * R.peek;
    const b = beatOf(R.x - (room - reach) / TILE);
    const hit = bonk(b);
    const back = hit < 1 ? Math.sin(hit * Math.PI) * 14 : 0;
    const x = V.camX - 20 + (reach + 20) * k - back;
    const y = pathY(b - 1) * TILE - 104 - (R.beat - Math.floor(R.beat) < 0.15 ? 1 : 0);
    blit(A.drill[Math.floor(R.beat * (hit < 1 ? 2 : 6)) & 3], x - 127, y);
    if (hit < 0.06) fx.emit(x, y + 56, 3, fx.STARS);
    else if (Math.random() < 0.4) fx.emit(x - 4, y + 56, 1, fx.EMBERS);
    if (!passed(L.hunter.from)) return;
    shake(240);
    sfx("crumble", 1.2, 0.8);
    for (let q = 0; q < 14; q++) fx.toss(A.rocks[q % 4], x - 30 + Math.random() * 40, y + Math.random() * 90, 60 + Math.random() * 190, -60 - Math.random() * 120);
    fx.emit(x, y + 56, 40, fx.POOF);
  },
};
