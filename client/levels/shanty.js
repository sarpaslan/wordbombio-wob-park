import { wave } from "../sim/motion.js";
import { beatX } from "../sim/runner.js";
import { score } from "./score.js";

const LEAP = 2.9;
const ROAD = 1.6;
const THIRD = 1 / 3;
const SEA = 32;
const HEAD = { x: 544.5, up: 7, half: 13, tall: 15 };

const domeUp = (x) => {
  const u = Math.min(1, Math.abs((x - HEAD.x) / HEAD.half));
  return HEAD.up - HEAD.tall * u * u * (0.06 + 0.42 * u);
};

function shanty() {
  const s = score("shanty", "Kraken Shanty", { w: 772, h: 46, zero: SEA });
  const { kit, L } = s;
  Object.assign(L, { zero: SEA, head: HEAD, hulks: [], ships: [], arms: [], masts: [], crew: [], cooks: [], things: [], waves: [], hops: [] });
  kit.spawn(beatX(-0.9), s.top(3));

  const end = (cut) => s.at(cut[0]);
  const ship = (kind, look, ...cuts) => {
    s.land(...cuts);
    L.ships.push({ kind, look, x0: end(cuts[0]), x1: end(cuts[cuts.length - 1]) });
  };
  const curve = (x0, x1, up) => {
    let from = x0;
    let was = null;
    for (let x = x0; x <= x1; x += 0.5) {
      const y = x < x1 ? s.top(Math.round(up(x + 0.25) * 8) / 8) : null;
      if (y === was) continue;
      if (was !== null) kit.ground(from, x, was);
      from = x;
      was = y;
    }
  };
  const arm = (b0, b1, up, more) => {
    const [x0, x1] = span(b0, b1);
    curve(x0, x1, up);
    L.arms.push({ x0, x1, ...more });
  };
  const span = (b0, b1) => [s.at(b0), s.at(b1)];
  const hop = (b, hold, up, kind, over = 0.75) => {
    s.leap([b, hold]);
    if (kind) L.hops.push({ x: beatX(b + over), up, kind });
  };
  const ease = (u) => u * u * (3 - 2 * u);

  ship("jetty", 0, [-3.4, 3], [10, 3.25], [10.34, 3.5], [10.67, 3.75], [11, 4], [11.01, null]);
  ship("sloop", 0, [11, 4], [25, null]);
  ship("brig", 0, [26, 4], [33, null]);
  ship("sloop", 0, [33.67, 4], [41, 4.5], [41.67, 5], [48.67, null]);
  s.leap([16.87, LEAP], [24.87, LEAP], [32.87, LEAP], [36.87, 0.6], [40.87, 0.6], [44.87, 0.8]);
  s.leap([4.87, 0.6], [8.87, 0.5], [12.87, ROAD]);
  hop(19.87, 0.5, 7, "coil");
  hop(28.3, 0.3, 6.75, "crab", 0.6);
  hop(47.6, 0.4, 5, "post", 0.6);
  for (const [b, up, kind] of [[37.6, 7.5, "bucket"], [41.6, 7.5, "coil"]]) L.hops.push({ x: beatX(b), up, kind });
  const roof = (b0, b1, up, kind) => {
    s.rack(b0, b1, up);
    L.things.push({ kind, x0: s.at(b0), x1: s.at(b1), up });
  };
  roof(18, 21.34, 7, "cabin");
  roof(27.34, 29.67, 6.75, "awning");
  roof(35, 45.34, 7.5, "bridge");
  roof(61.34, 62.5, 7, "stall");
  roof(74, 76.67, 8, "awning");
  roof(90, 91.34, 7, "stall");
  roof(221.67, 223.34, 8, "awning");

  s.ride("wave", 49, 2, 5, 6.5, 2.4);
  ship("galleon", 0, [51, 6.5], [53, 4], [56.67, null]);
  s.leap([52.87, 3.2]);
  s.ride("wave", 57, 2, 4, 4, [3.4, 7.2]);
  ship("brig", 0, [59, 4], [64.67, null]);
  s.leap([60.87, ROAD]);
  hop(63.6, 0.4, 4, "post", 0.6);
  s.ride("wave", 65, 2, 4, 8, [6.2, 9.4]);
  ship("galleon", 0, [67, 8], [69, 7.5], [70, 7], [71, 6.5], [72, 6], [73, 5.5], [74, 5], [75, 4.5], [76, 4], [83.67, null]);
  s.leap([68.87, 1.2], [72.87, ROAD], [80.87, ROAD]);
  hop(70.87, 0.4, 6.5, "bucket", 0.6);

  s.look({ drum: "barrel" });
  for (const b of [84, 85, 86, 87]) s.drum(b, 4);
  ship("brig", 0, [87.67, 4], [91.67, null]);
  s.leap([88.87, ROAD]);
  for (const [i, b] of [92, 93, 94, 95].entries()) s.drum(b, 4 + i * 0.5, 1, 0.5);
  ship("cargo", 0, [95.67, 6], [96.34, 5.5], [97.67, 8.25], [99.84, 7.5], [102, 10.5], [109.34, null]);
  s.steps("stair", 96, [6.375, 6.75, 7.125, 7.5, 7.875, 8.25], THIRD);
  s.steps("stair", 98, [8.25, 8.25], 1, 2);
  s.steps("rung", 100, [8.625, 9, 9.375, 9.75, 10.125, 10.5], THIRD);
  s.steps("rung", 102, [10.5, 10.5], 1, 2);
  hop(98.5, 0.3);
  hop(102.5, 0.3);
  hop(107.4, 0.4, 10.5, "coil", 0.7);
  s.burst(104, 10.5, "oranges").burst(105, 10.5, "oranges").burst(106, 10.5, "oranges");

  s.ride("crane", 109, 3, 10.5, 3.5, [13, 13.2, 8.4], { pose: "sit" });
  s.look({ slam: "arm", span: "bridge", shove: "cannon" });
  const drop = s.shove(112, 116, 3.5);
  s.land([112, 3.5], [112.01, null]);
  kit.ground(s.at(112), drop, s.top(3.5)).ground(drop, drop + 3, s.top(0.5));
  L.ships.push({ kind: "gunner", look: 1, x0: s.at(112), x1: drop + 3 });
  s.leap([116.87, 1.9]);

  ship("wreck", 1, [118.25, 3.5], [126, null]);
  s.slam(3.5, 120, 124);
  hop(119.5, 0.4);
  hop(121.2, 0.4, 3.5, "stave");
  hop(122.87, 0.4, 3.5, "stave", 0.6);
  s.ride("arm", 126, 2, 3.5, 3.5, [7.2, 8, 7.2]);
  ship("wreck", 1, [128, 3.5], [134, null]);
  s.slam(3.5, 128, 132);
  hop(128.54, 0.5, 3.5, "stave");
  hop(130.54, 0.5, 3.5, "stave", 0.7);
  s.ride("arm", 134, 2, 3.5, 4, [7.8, 9, 8]);
  ship("wreck", 1, [136, 4], [137, null]);
  s.slam(4, 136);
  s.leap([136.87, LEAP], [140.87, LEAP]);
  ship("wreck", 1, [138, 3.5], [141, null]);
  s.span(140, 141, 142, 3.5);
  ship("wreck", 1, [142, 3.5], [149.84, null]);
  s.burst(144, 3.5, "mast", 5, 1).burst(145, 3.5, "mast", 5, 1).burst(146, 3.5, "mast", 5, 1).burst(149, 3.5, "hull", 7, 3);
  hop(147.2, 0.4, 3.5, "stave");

  s.land([149.84, 1], [172, null]);
  L.raft = { from: 149.84, to: 176, up: 1 };
  s.leap([153.2, 1], [156.8, 1], [159.87, LEAP], [163.87, LEAP], [168.9, 0.6]);
  s.ride("raft", 172, 2, 1, 2, [1.5, 1.9]);
  s.ride("raft", 174, 2, 2, domeUp(beatX(176)), [2.9, 4.75]);

  curve(538.5, 553, domeUp);
  arm(181, 185, (x) => 5 + 0.5 * wave((x - 553) / 24), { from: "head" });
  s.leap([176.87, LEAP], [180.5, 0.4], [184.87, LEAP], [192.87, LEAP], [196.87, ROAD], [204.87, 0.7]);
  curve(...span(186, 187.67), (x) => 4.6 + 0.5 * wave((x - s.at(186)) / 10));
  s.land([187.67, 4.25], [191.67, null]);
  curve(...span(191.67, 193), () => 4.875);
  L.arms.push({ x0: s.at(186), x1: s.at(193) });
  s.look({ drum: "sucker" });
  for (const b of [188, 189, 190, 191]) s.drum(b, 4.875);
  arm(194, 199.34, (x) => 4.4 + wave((x - s.at(194)) / 32));
  s.land([199.34, 4.5], [201.67, 7.25], [204.67, null]);
  arm(204.67, 209, (x) => 7.25 - 2.25 * ease(Math.min(1, Math.max(0, (x - 625) / 5))), { from: "face" });
  s.steps("tooth", 200, [4.875, 5.25, 5.75, 6.25, 6.75, 7.25], THIRD);
  s.steps("tooth", 202, [7.25, 7.25], 1, 2);
  s.leap([202.5, 0.3]);
  L.face = { x: beatX(202), up: 7.25, x0: s.at(199.34), x1: s.at(204.67) };

  s.ride("arm", 209, 2, 5, 6.5, [9, 10.4, 9.8]);
  ship("saved", 3, [211, 6.5], [213, 5], [216.67, null]);
  s.leap([212.87, 3.1], [216.2, 0.3]);
  s.ride("arm", 217, 2, 5, 5, [9.4, 11, 9.4]);
  ship("saved", 3, [219, 5], [228, null]);
  s.leap([220.54, 1.8], [226.5, 0.4]);
  s.burst(224, 5, "rockets").burst(225, 5, "rockets").burst(226, 5, "rockets");
  s.ride("lift", 228, 3, 5, 15, [9, 14, 16]);
  arm(231, 236, (x) => 15 - 11 * ease(Math.min(1, (x - 703) / 15)), { from: "lift", to: "quay" });
  s.land([236, 4], [254, null]);
  L.ships.push({ kind: "quay", look: 3, x0: s.at(236), x1: s.at(254) });
  s.leap([232.87, 0.6]);
  s.burst(240, 4, "oranges", 4, 3);

  const crew = (b, deck, n, look, ...beats) => L.crew.push({ x: beatX(b), up: deck + 2, deck, n, look, beats });
  const mast = (b, up, sail, look, more) => L.masts.push({ x: beatX(b), up, sail, look, ...more });
  L.hulks.push({ x0: s.at(-1.6), x1: s.at(9.6), up: 6 });
  L.bells = [{ x: beatX(0.9), up: 3 }, { x: beatX(238), up: 4, look: 3 }];
  mast(2.4, 6, 9, 0, { color: 1 });
  mast(6.8, 6, 8, 0);
  crew(7.9, 6, 4, 0, 6, 7, 11);
  mast(14.6, 4, 9, 0);
  crew(16.1, 4, 2, 0, 15);
  mast(22.2, 4, 7, 0, { furled: 1 });
  crew(23.7, 4, 3, 0, 22, 23);
  mast(30.4, 4, 9, 0, { color: 1 });
  crew(31.9, 4, 2, 0, 30, 31);
  mast(34.4, 4, 6, 0, { furled: 1 });
  mast(46.5, 5, 8, 0);
  crew(47.7, 5, 2, 0, 47);
  mast(54.1, 4, 8, 0, { color: 1 });
  crew(55.6, 4, 2, 0, 55);
  mast(60.6, 4, 8, 0);
  crew(64.05, 4, 1, 0, 62, 63);
  mast(70.6, 6.5, 8, 0, { high: 170 });
  mast(77.6, 4, 9, 0, { color: 1 });
  crew(79.8, 4, 3, 0, 78, 79);
  mast(82.2, 4, 7, 0, { furled: 1 });
  crew(88.5, 4, 2, 0, 87);
  crew(107.5, 10.5, 2, 0, 103, 104, 105, 106, 107);
  mast(113.4, 3.5, 7, 1, { furled: 1 });
  mast(130.8, 3.5, 7, 1, { furled: 1 });
  mast(147.9, 3.5, 7, 1, { furled: 1 });
  crew(147.4, 3.5, 3, 1, 143, 144, 145, 146, 148);
  mast(214.2, 5, 8, 3, { color: 1 });
  crew(215.7, 5, 2, 3, 215);
  mast(220.6, 5, 8, 3);
  crew(219.8, 5, 1, 3, 219);
  mast(227.4, 5, 7, 3, { color: 1 });
  crew(227.3, 5, 2, 3, 223, 224, 225, 226, 227);
  crew(247, 4, 5, 3, 236, 240);
  for (const [b, up, ...beats] of [[122.6, 3.5, 120, 124], [130, 3.5, 128, 132], [139.4, 3.5, 136, 140]]) L.cooks.push({ x: beatX(b), up, beats });
  L.waves.push({ b: 183.3, beats: [182, 183] }, { b: 185.6, beats: [183] }, { b: 193.4, beats: [191, 192] }, { b: 207.2, beats: [207, 208] });

  for (const [theme, b] of [[23, 116.1], [33, 150.3], [43, 175.7]]) L.backs.push({ x: beatX(b) + 5.33, theme });
  return s.finish("KRAKEN", 240, 4);
}

let made = null;

export default {
  id: "shanty",
  name: "Kraken Shanty",
  theme: 13,
  bonus: 1,
  levels: [() => ({ ...(made ??= shanty()) })],
};
