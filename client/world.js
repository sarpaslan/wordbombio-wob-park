import { PHYS } from "./levels/kit.js";
import { stepDog } from "./sim/dog.js";
import { levelOf } from "./sim/level.js";
import { clockOf, pathAt } from "./sim/motion.js";
import { tickBomb, tickCrate, tickCrumb, tickGhost, tickPan, tickRaft } from "./sim/things.js";

export { PHYS, PUSH, BOMB, LIGHT, POUNCE } from "./levels/kit.js";
export { gatesOpen, lettersDone, plateCount } from "./sim/boxes.js";
export { ANIM, GHOST_SIZE, spawnSpot } from "./sim/dog.js";
export { levelOf } from "./sim/level.js";
export { beatAt, beatX, clockAt, dropIn, itemsOf, pipeAt, RUN, runX, shoveAt, slamAt, stepRunner } from "./sim/runner.js";
export { chaseAt, clockOf, frostAt, gustAt, napAt, pathAt, sees, stompAt, stompPhase } from "./sim/motion.js";

export const TICK = PHYS.TICK;

export const PROPS = [
  ["crates", "crate", (c) => ({ x: c.x, y: c.y + c.h })],
  ["movers", "lift", () => ({})],
  ["rafts", "raft", (r) => ({ x: r.x, y: r.y })],
  ["crumbs", "crumb", (c) => ({ x: c.x, y: c.y })],
  ["ghosts", "ghost", (g) => ({ x: g.x, y: g.y, g: g.g })],
  ["walls", "wall", (c) => ({ x: c.x, y: c.y })],
  ["bombs", "bomb", (b) => ({ x: b.x, y: b.y })],
  ["words", "spell", (s) => ({ x: s.blocks[0].x, y: s.blocks[0].y })],
  ["lamps", "lamp", (l) => ({ x: l.x, y: l.y })],
];

export function dress(L, spawn) {
  for (const [list, kind, init] of PROPS) L[list].forEach((spec, i) => spawn(kind, { i, ...init(spec) }));
  L.scales.forEach((s, i) => {
    spawn("pan", { i, s: 0, x: s.a.x, y: s.y });
    spawn("pan", { i, s: 1, x: s.b.x, y: s.y });
  });
  if (L.lantern) spawn("lantern", { x: L.lantern.x, y: L.lantern.y });
  if (L.key) spawn("key", { x: L.key.x, y: L.key.y });
  if (L.door) spawn("door", { op: L.song ? 1 : 0 });
}

export default {
  axes: "xy",
  tick: TICK,
  rate: 30,
  size: 1024,
  up: 30,
  input: { move: "axis", jump: "button" },
  cues: ["jump", "land", "boop", "key", "open", "enter", "out", "spring", "drop", "back", "die", "latch", "heave", "crumble", "letter", "word", "pass", "plant", "blast", "lamp", "portal", "wake", "lost", "hiss", "freeze", "chip", "thaw", "note", "miss", "drum", "bubble", "pop"],
  kinds: {
    dog: {
      fields: { c: "u8", s: "u8", a: "u8", l: "flag", in: "flag", ps: "u8", lt: "int", jc: "u8", dd: "u8", dt: "int", kx: "num", ky: "num", rs: "u8", mv: "num", nw: "u8", wk: "int", fz: "u8", nc: "int", ni: "int", nm: "int", bb: "int" },
      own: { vx: "num", vy: "num", gr: "flag", co: "u8", bu: "u8", bo: "flag", ex: "flag", jh: "flag", pc: "flag", fg: "u8", bk: "u8", pp: "int", wx: "num", wy: "num", nt: "int", th: "u8", hv: "u8", cv: "flag", bg: "num" },
      speed: 40,
      slack: 0.4,
      awake: true,
      step: stepDog,
    },
    crate: { fields: { i: "u8", st: "u8" }, own: { hv: "u8", vx: "num", vy: "num", tx: "num" }, speed: 40, awake: true, tick: tickCrate },
    pan: { fields: { i: "u8", s: "u8" }, own: { vy: "num" }, awake: true, tick: tickPan },
    raft: { fields: { i: "u8" }, awake: true, tick: tickRaft },
    crumb: { fields: { i: "u8", st: "u8" }, own: { t: "int" }, awake: true, tick: tickCrumb },
    ghost: { fields: { i: "u8", g: "u8", st: "u8", l: "flag" }, own: { t: "int", sp: "num", who: "int" }, speed: 40, awake: true, tick: tickGhost },
    bomb: { fields: { i: "u8", st: "u8", fu: "int", pt: "int", hm: "u8" }, speed: 40, awake: true, tick: tickBomb },
    wall: { fields: { i: "u8", br: "flag" } },
    spell: { fields: { i: "u8", m: "int", lb: "u8", bt: "int" } },
    lamp: { fields: { i: "u8", on: "flag" } },
    lantern: { speed: 40 },
    key: { speed: 40 },
    door: { fields: { op: "flag" } },
    lift: {
      fields: { i: "u8" },
      at(me, tick, w) {
        const L = levelOf(w.data);
        const m = L && L.movers[me.i];
        if (m) pathAt(m, clockOf(w.data, tick), me);
      },
    },
  },
};
