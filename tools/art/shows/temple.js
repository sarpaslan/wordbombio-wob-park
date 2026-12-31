import { hash } from "../core.js";
import { backstage, bridges, far, mid, open } from "./temple-scene.js";
import * as G from "./temple-gear.js";

const COLORS = {
  sun: "#fff3d0",
  sunEdge: "#ffd9a0",
  sunR: 17,
  sunDrop: 0.12,
  cloud: "#f4cdb8",
  cloudShade: "#cf9fa6",
  far: "#7f8fa4",
  farShade: "#6b7c96",
  mid: "#2f5a5c",
  midShade: "#3f7068",
  leaf: ["#2f7a58", "#4fa050", "#a4d85c"],
  bark: "#5c4a44",
  top: ["#e9f6a8", "#a6d85a", "#5da646", "#2f7a4a"],
  soil: ["#55788a", "#456678", "#2b4356", "#7199a6"],
  stone: ["#7199a6", "#456678"],
  accent: ["#ff6f61", "#ffc53d", "#ffffff", "#ff8a3d"],
  wood: ["#cf9455", "#9a6238", "#efc27e", "#643c30"],
  sign: ["#cf9455", "#9a6238", "#efc27e"],
  plank: ["#efc27e", "#cf9455", "#643c30"],
  wall: ["#cf9455", "#9a6238", "#efc27e"],
  roof: ["#377a45", "#a8d85c"],
  bar: ["#efc27e", "#9a6238", "#ffe6ae"],
  lift: ["#ff9045", "#c85f28", "#ffc88e"],
  spike: ["#ff7a4c", "#ffe0b4", "#b83a34"],
  water: ["#1d5a74", "#7fd8d8", "#f2ffff"],
  glow: "#ffe0a0",
  mote: ["#f6ffc0", "#ffd9a0"],
};

const DAWN = { ...COLORS, sky: ["#33507e", "#5d6c9a", "#94789a", "#f2b48c"] };
const DUSK = {
  ...COLORS,
  sky: ["#4b2f66", "#8a3c66", "#c9584e", "#ffbe5c"],
  sun: "#fff0b4",
  sunEdge: "#ffc65a",
  sunR: 24,
  sunDrop: 0.2,
  cloud: "#ffb070",
  cloudShade: "#d86a5c",
  far: "#a04a5c",
  mid: "#4c2a4c",
  top: ["#fff0a0", "#e6c84c", "#9a9a3c", "#5c6a3c"],
  soil: ["#6c5a78", "#594a68", "#3a2f4c", "#8a7690"],
};

const COURSE = 16;
const FOOT = 432;

const courseOf = (y) => (y < FOOT ? Math.floor(y / COURSE) : FOOT / COURSE + Math.floor((y - FOOT) / 8));

function blocks(tones, x, y, d) {
  const [base, side, joint, lit] = tones;
  const deep = y >= FOOT;
  const row = courseOf(y);
  const high = deep ? 8 : COURSE;
  const px = (((x + (row % 2) * 13) % 26) + 26) % 26;
  const py = y % high;
  if (px === 0 || py === 0) return joint;
  if (d > 7 && (px === 1 || py === 1)) return lit;
  if (px === 25 || py === high - 1) return side;
  const id = hash(Math.floor((x + (row % 2) * 13) / 26) * 37 + row * 101);
  return !deep && id % 5 === 0 ? side : base;
}

const slate = ([top, green, dark], [base, side, joint, lit]) => (x, y, d) => {
  if (d <= 2) return top;
  if (d === 3 || (d === 4 && x % 7 < 4)) return d === 3 ? green : dark;
  if (d >= 7) return joint;
  return x % 22 === 0 ? joint : x % 22 === 1 ? lit : d === 6 ? side : base;
};

const TURN = [3640, 3930];

function ground(x, y, d, near) {
  const row = courseOf(y);
  const col = Math.floor((x + (row % 2) * 13) / 26);
  const turned = (px) => (px - TURN[0]) / (TURN[1] - TURN[0]);
  const { soil } = turned(col * 26) * 100 > (y < FOOT ? hash(col * 91 + row * 57) % 100 : 50) ? DUSK : DAWN;
  const { top } = turned(x) * 16 > (x * 7 + d * 5) % 16 ? DUSK : DAWN;
  const lip = 6 + Math.round(Math.sin(x / 5) * 1.2 + Math.sin(x / 11 + 1) * 1.8);
  if (d <= 3) return top[0];
  if (d < lip - 1) return top[1];
  if (d < lip + 1) return top[2];
  if (d === lip + 1) return x % 3 === 0 ? top[2] : top[3];
  return near ? soil[1] : blocks(soil, x, y, d);
}

export default {
  base: 10,
  theme: DAWN,
  ground,
  plank: slate(DAWN.top, DAWN.soil),
  far: far("dawn"),
  mid: mid("dawn"),
  looks: [{ theme: DUSK, ground, plank: slate(DUSK.top, DUSK.soil), far: far("dusk"), mid: mid("dusk") }],
  hides: open,
  behind(g, L, kit) {
    if (!L.scene) return;
    backstage(g, L, kit);
    bridges(g, L, kit, ground);
  },
  sprites({ L, frames, add }) {
    frames("temple/ball", G.BALL_FRAMES, (f) => G.ballArt(G.ballTurn(f)));
    for (const mood of ["sleep", "happy", "oops"]) add(`temple/${mood}`, () => G.ballArt(0, mood));
    for (let k = 0; k < 3; k++) frames(`temple/slab:${k}`, 2, (f) => G.slabArt(k, f));
    for (const w of new Set([2, 3, ...L.drums.map((s) => s.w)])) frames(`temple/drum:${w}`, 2, (f) => G.drumArt(w, f));
    add("temple/paw", G.pawArt);
    add("temple/arm", G.armArt);
    frames("temple/wall", 2, G.rockWallArt);
    frames("temple/chip", 4, G.chipArt);
    frames("temple/pillar", 2, G.pillarArt);
    add("temple/shaft", G.shaftArt);
    frames("temple/vine", G.VINES, G.vineArt);
    ["sleep", "wink", "shout", "stare"].forEach((mood) => add(`temple/face:${mood}`, () => G.faceArt(mood)));
    frames("temple/toucan", 4, G.toucanArt);
    for (let k = 0; k < 3; k++) frames(`temple/macaw:${k}`, 4, (f) => G.macawArt(k, f));
    frames("temple/door", 5, G.doorArt);
    frames("temple/frog", 2, (f) => G.frogArt(f));
    add("temple/nap", () => G.frogArt(0, true));
    add("temple/root", G.rootArt);
    frames("temple/shard", 2, G.shardArt);
    add("temple/stump", G.stumpArt);
    frames("temple/flame", 3, G.flameArt);
    frames("temple/ring", 3, G.ringArt);
    add("temple/gate", G.gateArt);
    frames("temple/boulder", 3, G.boulderArt);
    frames("temple/plate", 2, G.plateArt);
    add("temple/cover", G.coverArt);
    frames("temple/snore", 3, G.snoreArt);
    add("temple/lily", G.lilyArt);
    add("temple/beam", G.beamArt);
    add("temple/clump", G.clumpArt);
    frames("temple/brick", 2, G.brickArt);
    add("temple/mural", () => G.muralArt(true));
    add("temple/drop", G.dropArt);
    frames("temple/sprig", 2, G.sprigArt);
    if (L.scene) L.scene.shrooms.forEach(([, , k, c], i) => add(`temple/shroom:${i}`, () => G.shroomArt(k, c)));
  },
};
