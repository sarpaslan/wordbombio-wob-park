import { beatX } from "../sim/runner.js";
import { score } from "./score.js";

const SWING = 0.6667;
const ROAD = 8;
const STACK = 11;
const HOP = 0.12;
const LEAP = 1.6;
const SOAR = 2.6;

function parade() {
  const s = score("parade", "Barnyard Parade", { w: 744, h: 34, zero: 32 });
  const { kit, L } = s;
  kit.spawn(beatX(-0.96), s.top(ROAD));

  const own = (b0, b1, up, look) => kit.ground(s.at(b0), s.at(b1), s.top(up), { look });
  const rope = (b0, b1, up) => kit.plank(s.at(b0), s.top(up), s.at(b1) - s.at(b0), { look: "rope" });
  const stairs = (kind, b, ups) => {
    s.steps(kind, b, ups.filter((_, i) => i % 2 === 0), 1);
    s.steps(kind, b + SWING, ups.filter((_, i) => i % 2), 1);
  };

  s.land(
    [-3.4, ROAD], [20.9, null], [21.9, ROAD], [28.9, null], [29.9, ROAD], [36.9, null], [37.9, ROAD], [44.9, null], [45.9, ROAD],
    [51.6, 6.5], [55.4, ROAD], [64.9, null], [65.9, ROAD], [76.9, null], [77.9, ROAD], [78.7, null],
  );
  s.leap([8.4, 1.1], [12.4, 1.1], [16.4, 1.1], [20.4, LEAP], [24.4, 1.1], [28.4, LEAP], [32.4, LEAP], [36.4, LEAP], [40.4, LEAP], [44.4, LEAP], [48.4, LEAP]);

  s.look({ drum: "hen" });
  s.drum(52, ROAD).drum(53, ROAD).drum(54, ROAD, 2);
  s.leap([56.4, LEAP]);
  s.ride("cow", 60, 3, 9.75, 9.75, [10.75, 11, 10.5, 11, 10.75]);
  s.leap([64.4, LEAP]);
  stairs("bale", 68, [8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12]);
  kit.block(s.at(71.9), s.top(12), 4, 12 - ROAD, { look: "hay" });
  s.leap([72.4, LEAP], [76.4, LEAP]);

  own(78.7, 79, 8.75, "hay");
  own(79, 79.3, 9.5, "hay");
  own(79.3, 79.65, 10.25, "hay");
  own(79.65, 81.2, STACK, "hay");
  rope(81.2, 82.6, STACK);
  own(82.6, 84.8, STACK, "hay");
  own(85.8, 89, STACK, "hay");
  rope(89, 90.6, STACK);
  own(90.6, 92.8, STACK, "hay");
  own(93.8, 97, STACK, "hay");
  rope(97, 98.6, STACK);
  own(98.6, 100.8, STACK, "hay");
  own(101.8, 104.7, STACK, "hay");
  s.leap([80.3, SOAR], [84.3, SOAR], [88.3, SOAR], [92.3, SOAR], [96.3, SOAR], [100.3, SOAR], [104.3, 2]);

  s.land([104.7, ROAD], [116.9, null], [117.9, ROAD], [124.9, null], [125.9, ROAD], [131.6, 6.5], [135.5, ROAD], [180.9, null], [181.9, ROAD], [188.9, null], [189.9, ROAD], [195.6, 6.5], [199.5, ROAD], [225.4, 7.5], [227.4, ROAD], [246, null]);
  s.burst(108, ROAD, "gate").burst(109, ROAD, "gate").burst(110, ROAD, "cans").burst(112, ROAD, "barn", 9);
  s.leap([112.4, LEAP], [116.4, LEAP], [120.4, LEAP], [124.4, LEAP], [128.75, 1.1]);
  s.look({ drum: "tuba", slam: "door" });
  for (const b of [132, 133, 134, 135]) s.drum(b, ROAD);
  s.leap([136.4, LEAP], [140.4, LEAP]);
  s.slam(ROAD, 143);

  s.leap([144.4, HOP], [148.4, HOP], [152.4, HOP], [156.4, HOP]);
  s.block(ROAD, 160, 162, 164, 166);
  s.ride("hay", 167, 7, ROAD, ROAD);
  s.ride("snort", 174, 2, ROAD, ROAD, 5.5, { pose: "roll" });

  s.burst(176, ROAD, "gate").burst(192, ROAD, "gate");
  s.leap([176.4, 1], [180.4, LEAP], [184.4, LEAP], [188.4, LEAP], [192.4, LEAP]);
  s.look({ drum: "sheep" });
  for (const b of [196, 197, 198, 199]) s.drum(b, ROAD);
  s.leap([200.4, LEAP], [204.4, LEAP]);
  stairs("pumpkin", 208, [8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12]);
  stairs("pumpkin", 212, [12, 11.5, 11, 10.5, 10, 9.5, 9, 8.5]);
  s.leap([211.8, 1.1], [216.4, 1.1]);
  s.burst(216, ROAD, "front", 4).burst(217, ROAD, "stove", 4).burst(218, ROAD, "back", 4);
  s.ride("toss", 220, 3.5, ROAD, 13, [13, 16.5, 18.5, 18.5, 17]);
  s.leap([222.9, 3.1]);
  s.look({ drum: "boom" });
  s.drum(226, ROAD).drum(227, ROAD);
  s.burst(228, ROAD, "picket", 2);

  L.backs.push({ x: 388, theme: 22 }, { x: 538.6, theme: 32 }, { x: s.at(221.5) + 5, theme: 42 });
  L.hunter = { kind: "bull", from: 174, to: 220 };
  s.finish("~", 228, ROAD);
  for (const q of [1393, 1406, 1407]) L.line[q] = L.line[1384];
  return L;
}

let made = null;

export default {
  id: "parade",
  name: "Barnyard Parade",
  theme: 12,
  bonus: 1,
  levels: [() => ({ ...(made ??= parade()) })],
};
