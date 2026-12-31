import { beatX, rideY } from "../sim/runner.js";
import { score } from "./score.js";

const LEAP = 2.9;
const ROAD = 1.6;
const LATE = 0.4;
const THIRD = 1 / 3;

const climb = (from, rise, n) => Array.from({ length: n }, (_, i) => from + rise * (i + 1));

function circus() {
  const s = score("circus", "Circus Gallop", { w: 836, h: 58, zero: 58 });
  const { kit, L } = s;
  const at = (b) => Math.round(beatX(b) * 2) / 2;
  const curb = (b, up, h = 0.75) => kit.block(Math.round(beatX(b + 1.27) * 2) / 2 - 0.5, s.top(up) - h, 1, h, { curb: 1 });
  const road = (b0, b1, up, more) => kit.ground(at(b0), at(b1), s.top(up), more);
  kit.spawn(beatX(-0.9333), 46);

  road(-3.3334, 51.667, 12);
  s.leap([7.6, 0.6]);
  for (const b of [12, 16, 24, 32, 40, 44]) s.leap([b + LATE, ROAD]);
  for (const b of [20, 28, 36]) s.leap([b + LATE, LEAP]);
  curb(16, 12);
  curb(24, 12);
  curb(32, 12);
  curb(40, 12, 1);
  s.rack(37, 38.9, 15).rack(45, 46.7, 15);

  s.burst(48, 12, "paper", 5, 2);
  s.leap([48 + LATE, ROAD]);
  road(51.667, 55.5, 6.5);
  s.drum(52, 12).drum(53, 12).drum(54, 12).drum(55, 12);
  road(55.5, 59.5, 12);
  s.leap([56 + LATE, ROAD]);
  curb(56, 12);
  road(59.5, 63.667, 6.25);
  s.drum(60, 12, 2, 0).drum(62, 12, 2, 1);
  road(63.667, 67.667, 13);
  s.leap([64 + LATE, ROAD]);
  curb(64, 13);
  road(67.667, 71.667, 7.5);
  s.drum(68, 13, 1, 0.5).drum(69, 13.5, 1, 0.5).drum(70, 14, 1, 0.5).drum(71, 14.5, 1, 0.5);
  road(71.667, 75.2, 15);
  road(75.2, 75.8, 14.25);
  road(75.8, 76.4, 13.5);
  road(76.4, 77, 12.75);
  s.leap([72 + LATE, ROAD], [76 + LATE, ROAD]);
  curb(72, 15);

  road(77, 122.667, 12);
  s.steps("rung", 80, climb(12, 0.5, 12), THIRD);
  s.leap([82 + LATE, 0.6]);
  s.ride("sway", 84, 1.5, 18, 18, [18.3, 17.8, 18.35]);
  s.ride("slide", 85.5, 1.5, 18, 12, [17.1, 14.9, 12.9]);
  s.burst(87, 12, "plates", 3, 2);
  s.steps("rung", 88, climb(12, 0.625, 12), THIRD);
  s.leap([90 + LATE, 0.6]);
  s.ride("sway", 92, 1.5, 19.5, 19.5, [19.95, 19.2, 20]);
  s.ride("slide", 93.5, 1.5, 19.5, 12, [18.4, 15.6, 13.1]);
  s.burst(95, 12, "plates", 4, 2);
  s.steps("rung", 96, climb(12, 0.75, 6), THIRD);
  s.leap([96 + LATE, 0.6]);
  s.ride("sway", 98, 2, 16.5, 16.5, [17, 16.1, 17.05, 16.1, 16.9]);
  s.rack(100, 110.5, 16.5);
  s.block(16.5, 101, 103);
  s.leap([104 + LATE, ROAD]);
  s.burst(108, 16.5, "stack", 5.5, 1.5).burst(109, 16.5, "stack", 6.5, 1.5).burst(110, 16.5, "stack", 7.5, 1.5);
  s.ride("spring", 110.5, 1.5, 16.5, 13.5, [19.6, 21.6, 19.8]);

  s.ride("shot", 112, 3, 13.5, 36, [24.5, 31, 34.7]);
  kit.plank(at(115.8), s.top(29.5), at(119.8) - at(115.8), { wire: 1 });
  s.leap([115.2, 3.6]);
  s.ride("again", 120, 3, 28.75, 38.5, [34.2, 36.9, 38.2]);
  s.leap([123.2, 3.7]);
  road(123.5, 135.667, 28);
  s.ride("saw", 128, 2, 28, 28, 4.5).ride("saw", 130, 2, 28, 28, 5.5).ride("saw", 132, 2, 28, 28, 6.5).ride("saw", 134, 2, 28, 28, 8);
  s.steps("stair", 136, climb(28.5, -0.5, 12), THIRD);
  s.leap([137 + LATE, 0.4]);
  s.leap([140, 2.3]);

  road(140.1667, 224, 18);
  s.block(18, 144, 148, 152, 156);
  s.leap([160 + LATE, 0.6], [164 + LATE, 0.6], [174.5, 0.6]);

  s.burst(176, 18, "box", 6, 2);
  for (const b of [176, 180, 184, 192, 196, 200]) s.leap([b + LATE, ROAD]);
  for (const b of [188, 204]) s.leap([b + LATE, LEAP]);
  s.leap([198.5, 0.6]);
  curb(180, 18);
  curb(188, 18, 1);
  curb(196, 18);
  curb(204, 18);
  s.rack(185, 186.9, 21).rack(193, 194.9, 21.5).rack(201, 202.9, 21.5);
  s.burst(192, 18, "plates", 4, 2);

  s.steps("fiddler", 208, climb(18, 0.75, 8));
  s.leap([209 + LATE, 0.4]);
  s.ride("trunk", 212, 2, 24, 24, 4).ride("trunk", 214, 2, 24, 22, 4.5);
  s.drum(216, 22, 1, 0.5).drum(217, 22.5, 1, 0.5).drum(218, 23, 1, 0.5).drum(219, 23.5, 1, 0.5);
  s.steps("piper", 220, climb(24.75, -0.75, 8));
  s.leap([221 + LATE, 0.4]);
  s.burst(224, 18, "tubs", 4, 2).burst(225, 18, "tubs", 5, 2).burst(226, 18, "tubs", 6, 2);
  road(224, 278.6667, 18);

  s.leap([225 + LATE, 0.4], [227.6, 2.2]);
  s.burst(231, 18, "plates", 6, 2);
  s.leap([232 + LATE, ROAD], [234.5, 0.6], [236 + LATE, LEAP]);
  s.leap([240 + LATE, 0.4], [242, 1.9]);
  curb(240, 18);
  s.burst(244, 18, "ribbon", 4, 1);
  s.leap([248 + LATE, ROAD], [250.5, 0.6], [252 + LATE, ROAD], [254.5, 0.6]);
  curb(252, 18, 1);
  s.ride("dive", 256, 3.75, 18, 22, [28.5, 35, 38, 34]);
  s.burst(260, 18, "roof", 4, 2);

  L.backs.push({ x: beatX(114.9), theme: 25 }, { x: beatX(144.7), theme: 35 }, { x: beatX(177), theme: 45 });
  L.tunnels.push({ x: beatX(114), w: 28 });
  L.scene = {
    slides: L.rides.filter((r) => r.kind === "slide").map((r) => [Math.round(beatX(r.b) * 8), Array.from({ length: Math.round(r.len * 24) + 1 }, (_, i) => Math.round(rideY(r, r.b + i / 24) * 8))]),
    pits: [[51.667, 55.5, 12, 6.5], [59.5, 63.667, 12, 6.25], [67.667, 71.667, 13, 7.5]],
    racks: [[37, 38.9, 15], [45, 46.7, 15], [185, 186.9, 21], [193, 194.9, 21.5], [201, 202.9, 21.5]],
  };
  L.hunter = { kind: "pile", from: 176, to: 257 };
  return s.finish("OKHONK", 260, 18);
}

let made = null;

export default {
  id: "circus",
  name: "Circus Gallop",
  theme: 15,
  bonus: 1,
  levels: [() => ({ ...(made ??= circus()) })],
};
