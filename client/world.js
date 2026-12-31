import { PHYS } from "./levels/kit.js";
import { stepDog } from "./sim/dog.js";
import { levelOf } from "./sim/level.js";
import { clockOf, pathAt, vineAt } from "./sim/motion.js";
import { tickBalloon, tickBomb, tickCannon, tickCrate, tickCrumb, tickGhost, tickPan, tickRaft, tickSkip, tickSnack, tickTotem } from "./sim/things.js";
import { VINE } from "./levels/kit.js";

export { PHYS, PUSH, BOMB, LIGHT, POUNCE, VINE, BARREL, BUBBLE, SKIP, SIZES, GIANT, LONG } from "./levels/kit.js";
export { gatesOpen, lettersDone, plateCount, strength, won } from "./sim/boxes.js";
export { ANIM, GHOST_SIZE, spawnSpot } from "./sim/dog.js";
export { WAYS } from "./sim/gear.js";
export { bend, holderOf, ROPE, stands } from "./sim/rope.js";
export { levelOf } from "./sim/level.js";
export { beatAt, beatX, clockAt, dropIn, itemsOf, pipeAt, rideOn, rideV, rideY, RUN, runX, shoveAt, slamAt, stepRunner } from "./sim/runner.js";
export { aimAt, beatLeft, bubbleAt, chaseAt, clockOf, eyesAt, frostAt, gustAt, lastBubble, napAt, openFor, PASSES, pathAt, sees, sideAt, stompAt, stompPhase, vineAt, wave } from "./sim/motion.js";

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
  ["barrels", "cannon", (b) => (b.need > 1 ? { x: b.x, y: b.y } : null)],
  ["totems", "totem", (t) => ({ x: t.x, y: t.y })],
  ["vents", "vent", (v) => ({ x: v.x, y: v.y, k: Math.ceil(v.at) - 1 })],
  ["bones", "bone", (b) => ({ x: b.x, y: b.y })],
  ["skips", "skip", (s) => ({ x: s.x0, y: s.y })],
];

export const knotsOf = (v) => Math.max(1, Math.min(VINE.MOST, Math.floor(v.len / VINE.KNOT)));

export function dress(L, spawn) {
  for (const [list, kind, init] of PROPS) {
    L[list].forEach((spec, i) => {
      const at = init(spec);
      if (at) spawn(kind, { i, ...at });
    });
  }
  L.vines.forEach((v, i) => {
    for (let k = 0; k < knotsOf(v); k++) spawn("knot", { i, k });
  });
  if (L.snack) spawn("snack", { x: L.snack.x, y: L.snack.y });
  if (L.balloon) spawn("balloon", { x: L.balloon.x, y: L.balloon.y });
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
      fields: { c: "u8", s: "u8", a: "u8", l: "flag", in: "flag", ps: "u8", lt: "int", jc: "u8", dd: "u8", dt: "int", kx: "num", ky: "num", rs: "u8", mv: "num", nw: "u8", wk: "int", fz: "u8", nc: "int", ni: "int", nm: "int", bb: "int", hg: "u8", sz: "u8", up: "flag", br: "u8", fl: "u8", zp: "int" },
      own: { vx: "num", vy: "num", gr: "flag", co: "u8", bu: "u8", bo: "flag", ex: "flag", jh: "flag", pc: "flag", fg: "u8", bk: "u8", pp: "int", wx: "num", wy: "num", nt: "int", th: "u8", hv: "u8", cv: "u8", dr: "num", bg: "num", rt: "u8", ov: "int", po: "u8", vc: "u8", bt: "int", lb: "u8", hk: "int", et: "flag" },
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
    door: { fields: { op: "flag", rs: "u8" } },
    cannon: { fields: { i: "u8", go: "int" }, own: { hot: "flag" }, awake: true, tick: tickCannon },
    totem: { fields: { i: "u8", ok: "flag" }, own: { t: "int" }, awake: true, tick: tickTotem },
    skip: { fields: { i: "u8", t0: "int", n: "u8" }, own: { t: "int" }, awake: true, tick: tickSkip },
    vent: { fields: { i: "u8", k: "int" } },
    bone: { fields: { i: "u8", on: "flag" } },
    snack: { fields: { on: "flag", by: "int" }, awake: true, tick: tickSnack },
    balloon: { fields: { st: "u8", hot: "flag" }, own: { vx: "num", vy: "num", t: "int" }, speed: 40, awake: true, tick: tickBalloon },
    knot: {
      fields: { i: "u8", k: "u8" },
      at(me, tick, w) {
        const L = levelOf(w.data);
        const v = L && L.vines[me.i];
        if (v) vineAt(v, clockOf(w.data, tick), v.len - me.k * VINE.KNOT, me);
      },
    },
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
