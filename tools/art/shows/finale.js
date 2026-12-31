import { THEMES } from "../themes.js";
import { cast } from "./finale-cast.js";
import { DH, DROPS, DW, FH, FLATS, FW, POPS, hills, layerOf } from "./finale-sets.js";
import { props } from "./finale-props.js";
import { behind, ground, hides, plank, stage, under, zone } from "./finale-stage.js";

const NIGHT = {
  ...THEMES[0],
  sky: ["#0f1638", "#172048", "#202c5e", "#2f3f78"],
  sun: "#f4f0d2",
  sunEdge: "#8f98c8",
  sunR: 8,
  sunDrop: 0,
  cloud: "#2a3a70",
  cloudShade: "#202e5e",
  far: "#2a4070",
  farShade: "#233765",
  mid: "#1f4458",
  midShade: "#19374a",
  leaf: ["#24584e", "#2f6e56", "#4a9068"],
  top: ["#a8e0a0", "#58a878", "#357c64", "#235650"],
  soil: ["#5c4a5c", "#483a50", "#342a40", "#705c6c"],
  stone: ["#7c86a8", "#565f86"],
  glow: "#fff3c0",
  mote: ["#c8ffb0", "#fff3a3"],
};
const MORNING = {
  ...THEMES[0],
  sky: ["#7cb4ee", "#a8c8f4", "#f0cede", "#ffe0b0"],
  sun: "#fffbe0",
  sunEdge: "#ffd890",
  sunR: 20,
  sunDrop: 0.16,
  cloud: "#fff2ea",
  cloudShade: "#f4ccc8",
  far: "#b4d8c4",
  farShade: "#9ccab8",
  mid: "#8cc886",
  midShade: "#6cae72",
};
const blade = (T) => (g, x, y, h) => {
  if (zone(x) !== "grass" || h % 5) return;
  g.fillStyle = T.top[h % 2];
  g.fillRect(x, y - 1 - (h % 3 ? 0 : 1), 1, h % 3 ? 1 : 2);
};

export default {
  base: 0,
  theme: NIGHT,
  ...hills(NIGHT),
  ground: ground(NIGHT),
  plank,
  grass: blade(NIGHT),
  hides,
  behind,
  under,
  looks: [{ theme: MORNING, ...hills(MORNING), ground: ground(MORNING), grass: blade(MORNING) }],
  sprites(kit) {
    const { add } = kit;
    for (const k of Object.keys(DROPS)) add(`finale/drop:${k}`, layerOf(DROPS, k, DW, DH));
    for (const k of Object.keys(FLATS)) add(`finale/flats:${k}`, layerOf(FLATS, k, FW, FH));
    for (const k of Object.keys(POPS)) add(`finale/pop:${k}`, POPS[k]);
    stage(kit);
    props(kit);
    cast(kit);
  },
};
