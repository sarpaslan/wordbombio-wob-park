import { beatX, RUN } from "../sim/runner.js";
import { score } from "./score.js";

const LEAP = 2.9;
const ROAD = 1.6;

function express() {
  const s = score("express", "Night Express", { w: 648, h: 34, zero: 32 });
  const { kit, L } = s;
  L.rail = 32;
  kit.spawn(beatX(-0.96), 26);

  s.train(
    [-3.4, 6, "box"], [4, 6, "box"], [10, 6, "box"], [16, 6, "coal"],
    [20, null], [21, 6, "box"], [26, 6.5, "box"],
    [28, null], [29, 6, "box"], [34, 6, "box"],
    [36, null], [37, 6, "box"], [41, 6.5, "coal"],
    [44, null], [45, 6, "box"],
    [51.7, 5.5, "drum"], [55.7, 6, "box"], [59.7, 5.5, "drum"], [61, 6, "drum"], [62, 6.5, "drum"], [63, 7, "drum"], [64, 7.5, "box"],
    [67.7, 7, "drum"], [71.7, 7.5, "box"], [75.4, 7, "box"], [79.3, 6.5, "box"],
    [80.8, 7.25, "box"], [82.8, 8, "box"], [84.8, 8.75, "box"], [86.8, 9, "box"],
    [88.4, 5, "flat"], [94, 5, "box"], [96.8, 5.75, "box"], [98.8, 6.5, "box"], [100.8, 7.25, "box"], [102.8, 8, "box"],
    [104.4, 4, "flat"], [110, 4, "flat"],
    [116, null], [117, 4, "flat"], [119, null], [120.4, 4, "flat"],
    [124, null], [125, 4, "flat"], [127, 4, "flat"],
  );
  s.leap([8, 0.8], [12, LEAP], [16, ROAD], [20, LEAP], [24, ROAD], [28, LEAP], [32, ROAD], [36, LEAP], [40, 0.8], [41.5, ROAD], [44, LEAP], [48, ROAD]);
  s.rack(16.9, 18.6, 9).rack(24.9, 26.6, 9).rack(32.9, 34.6, 9).rack(48.9, 50.9, 9);

  s.drum(52, 6).drum(53, 6).drum(54, 6).drum(55, 6);
  s.leap([56, ROAD]);
  s.rack(56.9, 58.9, 9);
  s.drum(60, 6, 1, 0.5).drum(61, 6.5, 1, 0.5).drum(62, 7, 1, 0.5).drum(63, 7.5, 1, 0);
  s.leap([64, ROAD]);
  s.rack(64.9, 66.9, 10.5);
  s.drum(68, 7.5, 2).drum(70, 7.5, 2);
  s.leap([72, ROAD]);
  s.rack(72.9, 74.9, 10.5);
  s.burst(76, 7, "crates").burst(77, 7, "planks").burst(78, 7, "crates");

  s.block(6.5, 80).block(7.25, 82).block(8, 84).block(8.75, 86);
  s.leap([88, 6]);
  s.block(5, 96).block(5.75, 98).block(6.5, 100).block(7.25, 102);
  s.leap([104, 6]);
  L.tunnels.push({ x: s.at(78.6), w: s.at(110.6) - s.at(78.6) });
  L.backs.push({ x: s.at(95), theme: 8 });

  s.leap([112, 1.5], [116, 1.5], [120, 1.5], [124, 1.5]);
  s.slam(4, 112, 114, 116, 122, 124, 126);
  s.span(118, 119, 120.4, 4);

  const drop = s.shove(128, 132, 4);
  const x = s.at(127);
  for (const [x0, x1, up, kind] of [[x, drop, 4, "flat"], [drop + 3, s.at(142) - 1, 4.5, "box"]]) {
    L.solids.push({ x: x0, y: s.top(up), w: x1 - x0, h: up, ground: 1 });
    L.cars.push({ x: x0, y: s.top(up), w: x1 - x0, kind });
  }
  s.train(
    [142, 6, "box"], [148, null], [149, 6, "box"],
    [153, 5.5, "drum"], [154.2, 6, "box"], [158, 6, "box"],
    [164, null], [165, 6, "box"], [168.8, 5.5, "piano"], [171.7, 6, "box"],
    [175.8, 5, "xylo"], [180.3, null],
  );
  s.steps("xylo", 133.75, [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9, 9], 0.5);
  s.rack(139, 142.5, 9);
  for (const b of [134, 136, 138]) s.slam(Math.min(9, b - 126.75), b);
  s.burst(140, 9, "planks").burst(140.75, 9, "crates").burst(141.5, 9, "planks");
  s.drum(141.5, 9.5, 2.5, -3.5);

  s.leap([134, 1.4], [136, 1.4], [144, ROAD], [148, LEAP], [152, 0.8]);
  s.drum(153.5, 6, 1.5, 3);
  s.rack(144.9, 146.6, 9).rack(154.6, 156.6, 9).rack(160.9, 162.6, 9);
  s.leap([156, 2.2], [160, ROAD], [164, LEAP], [168, 0.8], [169.5, ROAD], [172, LEAP], [176, LEAP]);
  s.rack(172.9, 174.6, 9);
  s.steps("key", 169, [6, 6, 6, 6, 6, 6], 0.5);
  s.steps("xylo", 176, [6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10], 0.5);
  s.train(
    [180, null], [181, 10, "box"], [183.7, 5, "xylo"], [187.4, 6, "box"],
    [192, null], [193, 6, "box"], [197, 6, "coal"], [199, 5.5, "drum"], [201, 6, "coal"], [204.34, null],
  );
  s.leap([180, LEAP], [184, LEAP]);
  s.steps("xylo", 184, [9.5, 9, 8.5, 8, 7.5, 7, 6.5], 0.5);
  s.leap([188, 0.8]);
  s.drum(189.5, 6.5, 1.5, 2.5);
  s.rack(190.6, 193.6, 9);
  s.leap([192, 1.5], [196, 0.8], [197.5, ROAD]);
  s.drum(200, 6, 2.24, 0, 4);
  s.leap([200.5, 5.6]);

  const cab = beatX(206) - 4;
  L.solids.push({ x: cab, y: s.top(6), w: 22, h: 6, ground: 1 });
  L.cars.push({ x: cab, y: s.top(6), w: 22, kind: "engine" });

  for (const [b, up] of [[16, 6], [32, 6], [48, 6], [56, 6], [64, 7.5], [72, 7.5], [144, 6], [160, 6], [192, 9]]) s.burst(b, up, b % 32 ? "crates" : "planks");
  s.decor(
    [-2.3, 6, "stationclock"], [-0.9, 6, "luggage"],
    [10.9, 6, "luggage"], [14.7, 6, "stationclock"], [24.6, 6, "stovepipe"], [29.5, 6, "stovepipe"],
    [42.2, 6.5, "stovepipe"], [45.5, 6, "stovepipe"], [79.98, 6.5, "stovepipe"],
    [89.2, 5, "stationclock"], [90.6, 5, "gramophone"], [92.9, 5, "lamp"], [94.8, 5, "tuba"],
    [104.95, 4, "lamp"], [106.4, 4, "luggage"], [114.5, 4, "stationclock"], [118.5, 4, "stovepipe"], [122.4, 4, "gramophone"],
    [126.35, 4, "lamp"], [140, 4.5, "luggage"], [143.2, 6, "semaphore"], [146.96, 6, "stovepipe"],
    [156.96, 6, "stationclock"], [158.4, 6, "stovepipe"], [172.6, 6, "stovepipe"], [174.96, 6, "stovepipe"], [188.54, 6, "stovepipe"],
  );
  L.hunter = { kind: "ghost", from: 112, to: 200 };
  kit.sign(16, 26, "hop").sign(28.5, 26, "glide");
  return s.finish("WORDBOMB", 206, 6);
}

let made = null;

export default {
  id: "express",
  name: "Night Express",
  theme: 6,
  bonus: 1,
  levels: [() => ({ ...(made ??= express()) })],
};
