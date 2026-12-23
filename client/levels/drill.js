import { beatX } from "../sim/runner.js";
import { score } from "./score.js";

const LEAP = 2.9;
const ROAD = 1.6;
const HOP = 0.12;

function drill() {
  const s = score("drill", "The Big Drill", { w: 596, h: 40, zero: 40 });
  const { kit, L } = s;
  kit.spawn(beatX(-0.8), 26);

  s.land(
    [-3.4, 14], [12, null], [13, 14], [22.9, 13.5], [23.25, 13], [23.6, 12.5], [23.95, 12],
    [28, null], [29, 12], [32, null],
    [36, 12], [40, null], [44, 12.5], [48, null], [52, 13], [56, null],
    [58.4, 13], [76, null], [77, 13], [80, 13.5], [85, null], [89, 13.5], [92, null], [93, 13.5], [95.75, null],
  );
  s.leap([6, HOP], [8, HOP], [9.5, HOP], [12, LEAP], [16, 0.8], [17.5, 1.9], [24, ROAD], [28, LEAP]);
  s.steps("crystal", 17, [16.5, 16.5]);

  s.steps("crystal", 32, [12, 12.25, 12.5, 12, 12, 12, 12.5, 12]);
  s.block(12, 36, 38);
  s.steps("crystal", 25.5, [15, 15], 0.75, 2);
  s.leap([32, LEAP], [40, LEAP], [48, LEAP]);
  s.steps("crystal", 40, [12, 12.25, 12.5, 12, 12, 12, 12.5, 12.5]);
  s.block(12.5, 44, 46);
  s.steps("crystal", 48, [12.5, 12.75, 13, 12.5, 12.5, 12.5, 13, 13]);
  s.block(13, 52, 54);
  s.steps("crystal", 56, [13, 13.5, 14, 14.5, 14.5]);
  s.leap([56, LEAP]);
  s.block(13, 60, 62);

  s.burst(64, 13, "rock", 4);
  s.slam(13, 64, 68, 69.5, 71, 72, 73.5, 75, 76, 77.5).slam(13.5, 79, 80, 81.5, 83, 89.5, 91, 92, 93.5);
  s.leap([72, LEAP], [76, LEAP], [80, LEAP], [88, LEAP], [92, LEAP]);
  const tune = [84, 84.75, 85.5, 86.25, 87, 87.5];
  const cuts = [85, 85.67, 86.34, 87, 87.67, 88.34, 89];
  tune.forEach((b, i) => s.span(b, cuts[i], cuts[i + 1], 13.5));

  const pipes = [96, 97.5, 99, 100.5, 102, 103, 104, 105.5, 107, 108.5, 110, 111, 112, 113.5, 115, 116.5, 118, 119, 120];
  const ups = [14, 14.5, 15, 14.5, 14, 14.5, 15, 15.5, 16, 15.5, 15, 15.5, 16, 16.5, 17, 16.5, 16, 16.5];
  ups.forEach((up, i) => (pipes[i] % 8 ? s.pipe(pipes[i], pipes[i + 1], up) : s.pillar(pipes[i], pipes[i + 1], up)));
  for (const b of [96, 99, 102, 104, 107, 110, 112, 115, 118]) s.leap([b, b % 8 === 6 ? 0.3 : 2.4]);
  s.burst(96, 14, "rock").burst(104, 15, "rock").burst(112, 16, "rock").burst(120, 17, "rock");

  s.land([119.75, 17], [132.3, 16], [140, null], [141, 15], [143.7, 14.5], [148, 14.5], [153, null]);
  s.leap([120, ROAD], [124, 0.8], [125.5, ROAD], [128, ROAD], [132, 3.7], [136, ROAD], [140, 3.7]);
  s.burst(124, 17, "rock").burst(125.5, 17, "planks").burst(127, 17, "rock").burst(128, 17, "planks").burst(136, 16, "rock");
  for (const [b, up] of [[121.5, 20], [129.5, 20], [137.5, 19]]) s.steps("crystal", b, [up, up], 0.75, 2).steps("crystal", b + 1.5, [up]);
  for (const b of [144, 145, 146, 147]) s.drum(b, 15);
  s.drum(148, 15, 2).drum(150, 15, 2, -0.5);

  const drop = s.shove(152, 156, 14.5);
  kit.ground(s.at(153), drop, s.top(14.5)).ground(drop + 3, s.at(157.5), s.top(14.5));
  s.land([157.5, 15.25], [158.5, 16], [159.5, 16.5], [164, null], [165, 16.5], [180, null], [181, 16.5], [183.7, null]);
  s.burst(160, 16.5, "rock", 5, 3).burst(168, 16.5, "crates").burst(176, 16.5, "planks");
  s.leap([157, 2.4], [160, ROAD], [164, LEAP], [168, 0.8]);
  s.steps("key", 161.5, [19.5]).steps("key", 162.25, [19.5], 0.75, 2);
  s.drum(169.5, 17, 1.5, 2.5);
  s.steps("key", 171, [19.5, 19.5, 19.5, 19.5]);
  s.leap([172, 1.5], [176, ROAD], [180, LEAP], [184, 2]);
  s.steps("key", 177.5, [19.5, 19.5], 0.75, 2);
  s.steps("key", 184, [16.5, 17, 17.5, 18, 18.5, 19, 19.5, 19.5]);
  kit.ground(s.at(187.4), 596, s.top(19.5));

  s.decor(
    [-1.9, 14, "pitprop"], [0, 14, "gems"], [1.6, 14, "minecart"], [4.1, 14, "pitprop"],
    [18.75, 14, "pickaxe"], [20.2, 14, "minecart"], [21.95, 14, "organ"],
    [37.05, 12, "pickaxe"], [39.1, 12, "lamp"], [45, 12.5, "lamp"], [47.1, 12.5, "dynamite"], [53, 13, "pickaxe"], [55.1, 13, "lamp"],
    [58.9, 13, "lamp"], [61, 13, "pickaxe"], [63.2, 13, "dynamite"], [67.4, 13, "pitprop"], [70.35, 13, "lamp"],
    [133, 16, "gems"], [135, 16, "minecart"], [141.35, 15, "lamp"], [142.9, 15, "dynamite"], [151.3, 14.5, "pickaxe"],
    [173.4, 16.5, "dynamite"],
    [189.9, 19.5, "minecart"], [191.4, 19.5, "gems"], [192.9, 19.5, "fence"], [194.5, 19.5, "pickaxe"],
  );
  L.tunnels.push({ x: s.at(146), w: s.at(160.4) - s.at(146) });
  L.backs.push({ x: s.at(153), theme: 9 });
  L.hunter = { kind: "drill", from: 64, to: 160 };
  return s.finish("BIGDRILL", 188, 19.5);
}

let made = null;

export default {
  id: "drill",
  name: "The Big Drill",
  theme: 7,
  bonus: 1,
  levels: [() => ({ ...(made ??= drill()) })],
};
