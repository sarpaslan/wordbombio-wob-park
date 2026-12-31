import { THEMES } from "../themes.js";
import { doorArt } from "../art.js";
import * as C from "./circus-cast.js";
import * as G from "./circus-gear.js";
import * as S from "./circus-scene.js";

const dim = { ...THEMES[11], sky: ["#220a20", "#2e0e28", "#3a122e", "#451330"], stars: false, glow: "#ffd98a", mote: ["#ffd98a", "#ff9aa8"] };
const night = { ...dim, sky: ["#151640", "#1f1f54", "#302a6a", "#4a3672"], stars: true, cloud: "#3c3574", cloudShade: "#322c66", sunDrop: 0.02, mote: ["#ffe9a0", "#8fd8f0"] };
const box = { ...dim, sky: ["#0e1230", "#121838", "#141c42", "#18204a"], mote: ["#8fb4ec", "#cfe0ff"] };
const full = { ...dim, sky: ["#401030", "#4e1434", "#5c1838", "#6c1c3c"], mote: ["#ffe9a0", "#ffb0a0"] };

const none = () => S.empty(1);
const dark = () => [S.empty(3), S.empty(3), S.empty(3)];

export default {
  base: 11,
  theme: dim,
  far: S.tentFar("dim"),
  mid: S.tentMid("dim"),
  cloud: none,
  sun: dark,
  ground: S.ring(false),
  grass: false,
  plank: S.plank,
  looks: [
    { theme: night, far: S.nightFar, mid: S.nightMid, cloud: undefined, sun: S.moon, ground: S.chest },
    { theme: box, far: S.boxFar, mid: S.boxMid, ground: S.deck },
    { theme: full, far: S.tentFar("full"), mid: S.tentMid("full"), ground: S.ring(true) },
  ],
  hides: S.hidden,
  under: S.paint,
  over: S.finish,
  sprites({ add, frames }) {
    for (const [name, n, make] of C.CLOWN) frames(`circus/clown-${name}`, n, make);
    add("circus/clown-drum", C.drumStuck);
    for (const kind of Object.keys(C.BANDSMEN)) frames(`circus/${kind}`, 3, C.BANDSMEN[kind]);
    add("circus/stand", C.stand);
    frames("circus/pitman", 2, C.pitman);
    frames("circus/fiddler", 2, C.fiddler);
    frames("circus/piper", 2, C.piper);
    frames("circus/master", 4, C.ringmaster);
    add("circus/tophat", C.topHat);
    frames("circus/horse", 3, C.horse);
    frames("circus/elephant", 1, C.elephant);
    frames("circus/marcher", 2, C.marcher);
    frames("circus/jumbo", 2, G.jumbo);
    add("circus/below", G.below);
    frames("circus/awning", 2, (f) => G.awning(f ? ["#7c2040", "#96444f"] : ["#4a1330", "#5c2638"]));
    add("circus/lamp", G.lamp);
    frames("circus/trunk", 2, C.trunk);
    frames("circus/seal", 3, C.sealArt);
    frames("circus/strong", 2, C.strongman);
    add("circus/barbell", C.barbell);
    frames("circus/ballerina", 3, C.ballerina);
    frames("circus/cannon", 3, G.cannon);
    frames("circus/puff", 4, G.puff);
    frames("circus/hoop", 2, G.hoop);
    frames("circus/paper", 2, G.paperHoop);
    for (const n of [3, 4, 5]) add(`circus/tubs:${n}`, () => G.tubTower(n));
    for (const h of [44, 52, 60]) add(`circus/stack:${h}`, () => G.stack(h));
    for (const h of [24, 32, 48]) add(`circus/heap:${h}`, () => G.heap(h));
    add("circus/pot", G.pot);
    frames("circus/plate", 3, G.plate);
    add("circus/lid", G.lid);
    frames("circus/bit", 4, G.bit);
    frames("circus/scrap", 4, G.scrap);
    frames("circus/chip", 4, G.chip);
    add("circus/drape", G.drape);
    add("circus/fringe", G.fringe);
    add("circus/pole", G.pole);
    add("circus/patch", () => G.patch((g, i) => {
      const x = S.HOLE[0] - 6 + i;
      S.roofSlice(g, x, i, 14 - Math.round((S.roofUp(x) - S.roofUp(S.HOLE[0])) * 8));
    }));
    frames("circus/flap", 2, G.flap);
    add("circus/crowd", G.crowd);
    frames("circus/eyes", 6, G.eyes);
    add("circus/cone", G.cone);
    add("circus/mask", G.mask);
    frames("circus/seesaw", 2, G.seesaw);
    for (const [i, r] of [20, 27, 34].entries()) frames(`circus/pile${i}`, 3, (f) => G.pile(r, (f * Math.PI) / 6));
    frames("circus/key", 3, G.keyHoles);
    frames("circus/roller", 2, G.roller);
    add("circus/pin", G.pin);
    frames("circus/comb", 2, G.comb);
    frames("circus/cog", 3, G.cog);
    frames("circus/hook", 3, G.hook);
    frames("circus/wheel", 2, G.wheel);
    add("circus/balloons", G.balloons);
    add("circus/podium", () => G.podium(140));
    add("circus/drum", G.drum);
    add("circus/banana", G.banana);
    add("circus/slide", G.slide);
    add("circus/board", G.board);
    add("circus/house", () => doorArt(11, 0));
    frames("circus/rung", 2, G.rung);
    frames("circus/stair", 2, G.stair);
    frames("circus/tape", 2, G.tape);
  },
};
